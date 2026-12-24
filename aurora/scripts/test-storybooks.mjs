// Tests the stories of a Storybook build: the Aurora app's, alone or with
// the Volto app's composed in it.
//
//   node scripts/test-storybooks.mjs [folder] [--book aurora|volto]
//                                    [--globals theme:none] [--json file]
//
// The folder is a build of this app's Storybook, `.storybook-build` by
// default. With the repository's `make storybook-build`, it's the
// repository's `.storybook-build`, which has the Volto app's Storybook in
// `volto/`. The script serves the folder, checks that this Storybook loads
// the Volto app's as a reference, when the build has it, then opens every
// story of each Storybook, alone, and fails when:
// - the story doesn't render, or throws;
// - its play function throws, or an assertion in it fails;
// - the page logs an error (third-party frames, such as a Gist's, aren't
//   checked);
// - axe finds an accessibility violation in it, with the rules the story sets
//   in its `a11y` parameter.
//
// It reads only what every Storybook version publishes: `index.json`, the
// story frames (`iframe.html?id=…`), the `sb-show-*` classes, and the
// preview's channel events. So it tests both Storybooks, whatever their
// versions, and keeps working when one of them is upgraded.

import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, normalize, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    book: { type: 'string' },
    globals: { type: 'string' },
    json: { type: 'string' },
  },
});

const ROOT = resolve(positionals[0] ?? '.storybook-build');
const BOOKS = [
  { name: 'aurora', path: '' },
  { name: 'volto', path: 'volto' },
].filter(
  (book) =>
    existsSync(join(ROOT, book.path, 'index.json')) &&
    (!options.book || options.book === book.name),
);
// How long a story may take to render and play.
const STORY_TIMEOUT = 20_000;

if (!BOOKS.length) {
  console.error(`No Storybook build in ${ROOT}: run \`make storybook-build\`.`);
  process.exit(1);
}

// A static server for the build: this Storybook finds the Volto app's at
// ./volto, so one origin serves both.
const TYPES = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.mjs': 'text/javascript',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};
const server = createServer((request, response) => {
  const url = new URL(request.url, 'http://localhost');
  let file = normalize(join(ROOT, decodeURIComponent(url.pathname)));
  if (!file.startsWith(ROOT)) {
    response.writeHead(403).end();
    return;
  }
  if (existsSync(file) && statSync(file).isDirectory()) {
    file = join(file, 'index.html');
  }
  if (!existsSync(file)) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, {
    'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
  });
  createReadStream(file).pipe(response);
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const BASE = `http://127.0.0.1:${server.address().port}`;

// Installed in every story frame: listens to the preview's channel, which
// tells when the story rendered and its play function ended, or why it
// failed.
function listenToStorybook() {
  const run = { listening: false, done: false, errors: [] };
  window.__storyRun = run;
  const fail = (event) => (error) => {
    const detail = error?.message ?? error?.title ?? String(error ?? '');
    run.errors.push(`${event}: ${detail}`.slice(0, 500));
    run.done = true;
  };
  const listen = () => {
    const channel = window.__STORYBOOK_ADDONS_CHANNEL__;
    if (!channel) {
      setTimeout(listen, 5);
      return;
    }
    run.listening = true;
    channel.on('storyRendered', () => {
      run.done = true;
    });
    for (const event of [
      'playFunctionThrewException',
      'storyThrewException',
      'storyErrored',
      'storyMissing',
    ]) {
      channel.on(event, fail(event));
    }
  };
  listen();
}

// The story's own axe settings, from its `a11y` parameter, as the
// Accessibility panel reads them.
function readA11yParameter() {
  const preview = window.__STORYBOOK_PREVIEW__;
  const a11y = preview?.currentRender?.story?.parameters?.a11y ?? {};
  const rules = Object.fromEntries(
    (a11y.config?.rules ?? []).map(({ id, ...rule }) => [id, rule]),
  );
  return {
    skip: Boolean(a11y.disable) || a11y.test === 'off',
    context: a11y.context ?? '#storybook-root',
    options: { ...a11y.options, rules: { ...a11y.options?.rules, ...rules } },
  };
}

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1280, height: 900 },
});
await context.addInitScript(listenToStorybook);

const failures = [];
const report = { composition: {}, books: {} };

// 1. This Storybook loads the Volto app's as a reference
const refs = BOOKS.filter((book) => book.path);
if (BOOKS.some((book) => !book.path) && refs.length) {
  const page = await context.newPage();
  await page.goto(`${BASE}/`);
  for (const ref of refs) {
    const entries = page.locator(`[data-ref-id="${ref.path}"]`);
    await entries
      .first()
      .waitFor({ timeout: STORY_TIMEOUT })
      .catch(() => {});
    const count = await entries.count();
    report.composition[ref.name] = count;
    if (!count)
      failures.push(`composition: the ${ref.name} reference didn't load`);
  }
  await page.close();
}

// 2. Every story of each Storybook
for (const book of BOOKS) {
  const root = book.path ? `${BASE}/${book.path}` : BASE;
  const index = await (await fetch(`${root}/index.json`)).json();
  const stories = Object.values(index.entries).filter(
    (entry) => entry.type === 'story',
  );
  const page = await context.newPage();
  const results = [];

  for (const story of stories) {
    const errors = [];
    const ownError = (message) => {
      const url = message.location().url;
      return !url || url.startsWith(BASE);
    };
    const onConsole = (message) => {
      if (message.type() === 'error' && ownError(message)) {
        errors.push(message.text().slice(0, 500));
      }
    };
    const onPageError = (error) => errors.push(String(error).slice(0, 500));
    page.on('console', onConsole);
    page.on('pageerror', onPageError);

    const globals = options.globals ? `&globals=${options.globals}` : '';
    await page.goto(
      `${root}/iframe.html?id=${story.id}&viewMode=story${globals}`,
    );
    await page
      .waitForFunction(() => window.__storyRun?.done, null, {
        timeout: STORY_TIMEOUT,
      })
      .catch(() => errors.push('The story did not finish rendering in time.'));
    const state = await page.evaluate(() => ({
      shown: document.body.className.match(/sb-show-\w+/)?.[0] ?? 'none',
      empty: !document.querySelector('#storybook-root')?.children.length,
      channel: window.__storyRun.errors,
    }));
    errors.push(...state.channel);

    let violations = [];
    if (state.shown === 'sb-show-main' && !state.empty) {
      const a11y = await page.evaluate(readA11yParameter);
      if (!a11y.skip) {
        await page.addScriptTag({ content: AXE });
        // A Storybook with the Accessibility add-on runs axe itself after the
        // story renders, with the same global: wait for that run to end.
        const result = await page.evaluate(async ({ context, options }) => {
          for (let attempt = 0; ; attempt++) {
            try {
              const { violations } = await window.axe.run(context, options);
              return {
                violations: violations.map(
                  (violation) => `${violation.id} (${violation.nodes.length})`,
                ),
              };
            } catch (error) {
              if (!/already running/.test(error.message) || attempt === 50) {
                return { error: `axe: ${error.message}` };
              }
              await new Promise((wait) => setTimeout(wait, 200));
            }
          }
        }, a11y);
        violations = result.violations ?? [];
        if (result.error) errors.push(result.error);
      }
    } else if (state.shown !== 'sb-show-main') {
      errors.push(`The story shows ${state.shown}, not the story.`);
    }

    page.off('console', onConsole);
    page.off('pageerror', onPageError);
    results.push({ id: story.id, errors, violations });
  }

  await page.close();
  report.books[book.name] = results;
  const failed = results.filter(
    (result) => result.errors.length || result.violations.length,
  );
  console.log(
    `${book.name}: ${results.length} stories, ${results.length - failed.length} passed`,
  );
  for (const result of failed) {
    console.log(`  ✗ ${result.id}`);
    for (const error of result.errors) console.log(`      ${error}`);
    if (result.violations.length) {
      console.log(`      axe: ${result.violations.join(', ')}`);
    }
    failures.push(`${book.name}: ${result.id}`);
  }
}

await browser.close();
server.close();
if (options.json) {
  await writeFile(options.json, JSON.stringify(report, null, 2));
}
for (const failure of failures.filter((f) => f.startsWith('composition'))) {
  console.log(`✗ ${failure}`);
}
process.exit(failures.length ? 1 : 0);

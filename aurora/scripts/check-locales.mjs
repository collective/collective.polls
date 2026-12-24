// Checks the translations of an Aurora add-on.
//
// Plone Aurora has no message extraction: an add-on keeps one
// `locales/<language>/common.json` per language by hand. This checks that
//
// - every catalog is valid JSON,
// - every key the source uses with `t('<key>'...)` is in the English catalog,
// - every other language has the same keys as English, no more, no fewer.
//
// A plural key, such as `layers_one` and `layers_other`, counts as its base
// key, `layers`: each language has the plural forms of its own grammar
// (Spanish adds `_many`), so only the base keys are compared, and each
// plural needs an `_other` form, i18next's fallback.
//
// Usage: node scripts/check-locales.mjs <add-on folder>
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const [addonDir] = process.argv.slice(2);
if (!addonDir) {
  console.error('Usage: node scripts/check-locales.mjs <add-on folder>');
  process.exit(2);
}
const localesDir = join(addonDir, 'locales');
const SOURCE = /\.(js|jsx|ts|tsx)$/;
const SKIP = new Set(['node_modules', 'dist', 'build', 'locales']);
// `t('imageEditor.edit'` or `t("imageEditor.edit"`, with an optional `i18n.` prefix.
const T_CALL = /\bt\(\s*['"]([\w.-]+)['"]/g;

/** The dotted keys of the strings in a catalog. */
function keysOf(value, prefix = '') {
  if (value === null || typeof value !== 'object') return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    keysOf(child, prefix ? `${prefix}.${key}` : key),
  );
}

/** The source files of the add-on, outside tests. */
function sourceFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (SKIP.has(name)) return [];
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return SOURCE.test(name) && !/\.(test|stories)\./.test(name) ? [path] : [];
  });
}

// The plural forms of i18next, from the CLDR plural categories.
const PLURAL = /_(zero|one|two|few|many|other)$/;

/** The base keys of a catalog, with the plural keys in their base. */
function baseKeysOf(keys) {
  return new Set([...keys].map((key) => key.replace(PLURAL, '')));
}

const problems = [];
const catalogs = {};
for (const language of readdirSync(localesDir).sort()) {
  const file = join(localesDir, language, 'common.json');
  try {
    catalogs[language] = new Set(
      keysOf(JSON.parse(readFileSync(file, 'utf-8'))),
    );
  } catch (error) {
    problems.push(`${relative(addonDir, file)}: ${error.message}`);
  }
}

const english = catalogs.en;
if (!english) {
  problems.push('locales/en/common.json: missing');
} else {
  const used = new Map();
  for (const file of sourceFiles(addonDir)) {
    for (const [, key] of readFileSync(file, 'utf-8').matchAll(T_CALL)) {
      if (!used.has(key)) used.set(key, relative(addonDir, file));
    }
  }
  for (const [key, file] of [...used].sort()) {
    if (!english.has(key) && !english.has(`${key}_other`)) {
      problems.push(`en: missing "${key}" (used in ${file})`);
    }
  }
  const englishBases = baseKeysOf(english);
  for (const [language, keys] of Object.entries(catalogs)) {
    const bases = baseKeysOf(keys);
    for (const key of keys) {
      const base = key.replace(PLURAL, '');
      if (base !== key && !keys.has(`${base}_other`)) {
        problems.push(`${language}: "${base}" has no "${base}_other" form`);
      }
    }
    if (language === 'en') continue;
    for (const key of englishBases) {
      if (!bases.has(key)) problems.push(`${language}: missing "${key}"`);
    }
    for (const key of bases) {
      if (!englishBases.has(key))
        problems.push(`${language}: "${key}" is not in en`);
    }
  }
}

// Each plural form of a key without `_other` reports it once.
const report = [...new Set(problems)];
if (report.length) {
  console.error(report.join('\n'));
  console.error(`\n${report.length} translation problems`);
  process.exit(1);
}
console.log(
  `Translations in sync: ${Object.keys(catalogs).length} languages, ${baseKeysOf(english).size} keys`,
);

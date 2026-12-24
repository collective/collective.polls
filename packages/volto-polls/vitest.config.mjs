import { defineConfig } from 'vitest/config';
import voltoVitestConfig from '@plone/volto/vitest.config.mjs';
import path from 'path';
import { fileURLToPath } from 'url';

const packageDir = path.dirname(fileURLToPath(import.meta.url));

const addonAlias = {
  '@plone-collective/volto-polls': path.resolve(packageDir, 'src'),
  '@plone-collective/polls': path.resolve(packageDir, '../polls/src'),
  '@plone-collective/polls-fixtures': path.resolve(packageDir, '../polls/src/__fixtures__'),
  '@plone/volto': path.resolve(packageDir, '../../volto/core/packages/volto/src'),
};

// `test.projects` each carry their own `resolve`, and a project's aliases win
// over the top-level ones -- so the add-on alias has to be merged into every
// project, not just the root config.
// Vitest reads the setup files of Volto from the root of each project, which
// must hold them: the root is Volto's core, and the tests are found in this
// package (`dir`).
const voltoCore = path.resolve(packageDir, '../../volto/core/packages/volto');

const projects = (voltoVitestConfig.test?.projects ?? []).map((project) => ({
  ...project,
  test: {
    ...project.test,
    root: voltoCore,
    dir: packageDir,
  },
  resolve: {
    ...project.resolve,
    alias: {
      ...(project.resolve?.alias ?? {}),
      ...addonAlias,
    },
  },
}));

// This package lives in `packages/`, outside the Volto app in `volto/`: allow
// the whole repository, where Volto's setup files and `node_modules` are.
const server = {
  fs: {
    allow: [path.resolve(packageDir, '../..')],
  },
};

export default defineConfig({
  ...voltoVitestConfig,
  root: voltoCore,
  server,
  resolve: {
    alias: {
      ...(voltoVitestConfig.resolve?.alias ?? {}),
      ...addonAlias,
    },
  },
  test: {
    ...voltoVitestConfig.test,
    root: voltoCore,
    dir: packageDir,
    projects,
  },
});

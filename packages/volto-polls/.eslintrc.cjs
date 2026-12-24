// The ESLint configuration of the Volto app in `volto/`. ESLint applies its
// globs relative to this file, so they match the files of this package.
const base = require('../../volto/.eslintrc.js');

module.exports = {
  ...base,
  rules: {
    ...base.rules,
    // The fixtures are an alias of the core's source (tsconfig paths), which
    // the import resolver of the Volto app does not know.
    'import/no-unresolved': [
      'error',
      { ignore: ['^@plone-collective/polls-fixtures/'] },
    ],
  },
};

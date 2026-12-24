// @ts-check
import tseslint from 'typescript-eslint';
import reactPlugin from 'eslint-plugin-react';
import reactHooksPlugin from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import prettierConfig from 'eslint-config-prettier';
import globals from 'globals';

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/',
      '**/build/',
      '**/dist/',
      '.react-router/',
      '.plone/',
      'core/',
    ],
  },
  tseslint.configs.recommended,
  reactPlugin.configs.flat.recommended,
  reactPlugin.configs.flat['jsx-runtime'],
  jsxA11y.flatConfigs.recommended,
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: {
      'react-hooks': reactHooksPlugin,
    },
    rules: {
      ...reactHooksPlugin.configs.recommended.rules,
      '@typescript-eslint/no-unused-vars': ['error', { args: 'none' }],
      '@typescript-eslint/no-empty-object-type': 'off',
      'jsx-a11y/no-autofocus': 'off',
      'react/jsx-key': ['error', { checkFragmentShorthand: true }],
      'react/no-children-prop': 'off',
      'no-alert': 'warn',
      'no-debugger': 'warn',
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
  },
  {
    // Stories import Storybook's test helpers from their package's
    // `.storybook/test` module only, so their play functions survive a
    // Storybook upgrade: see "Working on this Storybook" in the guides of
    // the Storybook.
    files: ['**/*.stories.{js,jsx,ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            'storybook/test',
            '@storybook/test',
            '@storybook/jest',
            '@storybook/testing-library',
            '@testing-library/dom',
            '@testing-library/react',
            '@testing-library/user-event',
          ].map((name) => ({
            name,
            message:
              "Import `expect`, `fn` and `within` from the package's `.storybook/test` module, and take `canvas` and `userEvent` from the play function's context.",
          })),
        },
      ],
    },
  },
  // Turns off the rules that Prettier takes care of: run Prettier on its own.
  prettierConfig,
);

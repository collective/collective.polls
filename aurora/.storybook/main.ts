import type { StorybookConfig } from '@storybook/react-vite';

/**
 * The Storybook of the Aurora app: the stories of the Aurora add-on, which
 * follows Plone Aurora's Storybook setup: Vite, React 19, and Tailwind. The
 * Volto add-on's stories are in the Volto app's Storybook, which builds with
 * Volto's webpack configuration and React 18. This one shows it as a
 * reference when `VOLTO_STORYBOOK_URL` gives its address: the repository's
 * `make storybook-start` and `make storybook-build` set it.
 */
const VOLTO_STORYBOOK_URL = process.env.VOLTO_STORYBOOK_URL;

const config: StorybookConfig = {
  stories: [
    {
      directory: '../../packages/aurora-polls/components',
      files: '**/*.stories.@(ts|tsx)',
      titlePrefix: 'Aurora add-on',
    },
  ],
  addons: ['@storybook/addon-a11y'],
  framework: {
    name: '@storybook/react-vite',
    options: {
      builder: { viteConfigPath: '.storybook/vite.config.ts' },
    },
  },
  refs: VOLTO_STORYBOOK_URL
    ? { volto: { title: 'Volto add-on', url: VOLTO_STORYBOOK_URL } }
    : {},
};

export default config;

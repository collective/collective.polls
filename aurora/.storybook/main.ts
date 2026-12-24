import type { StorybookConfig } from '@storybook/react-vite';

/**
 * The Storybook of the Aurora app: the stories of the Aurora add-on, which
 * follows Plone Aurora's Storybook setup: Vite, React 19, and Tailwind. The
 * Volto add-on's stories are in the Volto app's Storybook.
 */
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
};

export default config;

import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

/**
 * The Vite configuration of the Storybook, instead of the app's
 * `vite.config.ts`: the app's plugins build a React Router app, which a
 * Storybook isn't.
 *
 * The add-on's stories import its source, so Vite compiles them with it, and
 * the Plone packages they use are pre-bundled as the app pre-bundles them.
 */
const ADDON = '@plone-collective/aurora-polls';

/** The dependencies of Plone packages, which the app's Vite plugin lists. */
const PLONE_LIBRARY_DEPS = [
  '@plone/quanta > @internationalized/date',
  '@plone/quanta > clsx',
  '@plone/quanta > react-aria-components',
  '@plone/quanta > react-aria-components/DropZone',
  '@plone/quanta > react-aria-components/Form',
  '@plone/quanta > react-aria-components/Group',
  '@plone/quanta > react-aria-components/Modal',
  '@plone/quanta > react-aria-components/Table',
  '@plone/quanta > react-aria-components/Tooltip',
  '@plone/quanta > react-aria-components/composeRenderProps',
  '@plone/quanta > tailwind-merge',
  '@plone/quanta > tailwind-variants',
  '@plone/quanta > usehooks-ts',
];

export default defineConfig({
  plugins: [tailwindcss()],
  optimizeDeps: {
    include: [
      ...PLONE_LIBRARY_DEPS.map((entry) => `${ADDON} > ${entry}`),
      `${ADDON} > @plone/registry`,
    ],
  },
  resolve: {
    // Resolve these from this app, wherever the importing file is: the
    // packages in `../packages` don't install Storybook, and
    // `../packages/polls` is shared with the Volto app, so its `node_modules`
    // holds the React of the last app installed. Always use the React of this
    // app, as the app's `vite.config.ts` does.
    dedupe: ['react', 'react-dom', 'storybook', '@storybook/addon-docs'],
  },
});

import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';
import { PloneAuroraVitePlugin } from '@plone/aurora/vite';

export default defineConfig({
  // `PloneAuroraVitePlugin()` goes before `reactRouter()`.
  plugins: [PloneAuroraVitePlugin(), reactRouter()],
  resolve: {
    tsconfigPaths: true,
    // `../packages/polls` is shared with the Volto app in `../volto`, and its
    // `node_modules` holds the React of the last app installed. Always use the
    // React of this app.
    dedupe: ['react', 'react-dom'],
  },
  server: {
    port: 3100,
    watch: {
      // The reports and traces of the acceptance tests: a change there is no
      // reason to reload the page under test.
      ignored: ['**/acceptance/**', '**/playwright-report/**'],
    },
  },
});

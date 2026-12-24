import type { UserConfig } from 'vite';

/**
 * Pre-bundles the Quanta components the polls use, in development, so that
 * the first poll rendered doesn't make Vite find them and reload the page.
 */
export default function extendViteConfig(config: UserConfig): UserConfig {
  return {
    ...config,
    optimizeDeps: {
      ...config.optimizeDeps,
      include: [...(config.optimizeDeps?.include ?? []), '@plone/quanta'],
    },
  };
}

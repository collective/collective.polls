import type { UserConfig } from 'vite';

/**
 * Pre-bundles the editor's core, and what its dialog imports, in development,
 * so that opening the editor the first time doesn't make Vite reload the page.
 */
export default function extendViteConfig(config: UserConfig): UserConfig {
  return {
    ...config,
    optimizeDeps: {
      ...config.optimizeDeps,
      include: [
        ...(config.optimizeDeps?.include ?? []),
        '@plone-collective/aurora-image-editor > @plone-collective/image-editor-core',
        // The editor's dialog reads the settings from the registry: without
        // it here, Vite finds it only when the editor opens, and reloads.
        '@plone/registry',
      ],
    },
  };
}

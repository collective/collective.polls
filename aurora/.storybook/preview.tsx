import type { Decorator, Preview } from '@storybook/react-vite';
import agaveContent from '@plone/agave/styles/content.css?inline';
import agavePublicUI from '@plone/agave/styles/publicui.css?raw';
import agaveTokens from '@plone/agave/styles/tokens.css?inline';
import '../../packages/aurora-polls/.storybook/setup';
import './preview.css';

const THEME_STYLE_ID = 'polls-storybook-theme';

/**
 * Agave, Plone Aurora's default theme, as Aurora's styles loader loads it:
 * its tokens in the `theme` layer, after the contract, its content styles in
 * `plone-content`, before the add-on's, and its Public UI styles, which paint
 * the page on `.app-slot` and declare their own layer. The style element goes
 * first in the page, so it repeats the layer order.
 *
 * The Public UI styles come raw: their first line imports Tailwind, which
 * `preview.css` loads already, so it's left out.
 */
const AGAVE_CSS = `
@layer theme, base, components, plone-components, plone-content, plone-layout, utilities, custom;
@layer theme {
${agaveTokens}
}
@layer plone-content {
${agaveContent}
}
${agavePublicUI.replace(/^@import [^;]+;/m, '')}
`;

/**
 * Applies the toolbar's Theme and Mode menus as Aurora does, on `<html>`:
 * Agave, Agave with its Nieve skin (`data-skin`), or no theme, with the token
 * contract's defaults only; and the light or dark colours (`data-mode`).
 *
 * The polls and their widgets belong to the CMS UI: Quanta styles them, and
 * the editor takes Quanta's colours in Aurora. The site's theme sets its
 * tokens on `.app-slot` and `.content-area`, so it doesn't reach them, as in
 * a site: switch the theme to check that it doesn't.
 */
const withTheme: Decorator = (Story, { globals }) => {
  const theme = (globals.theme as string) ?? 'agave';
  const html = document.documentElement;
  let style = document.getElementById(THEME_STYLE_ID);
  if (theme === 'none') {
    style?.remove();
  } else if (!style) {
    style = document.createElement('style');
    style.id = THEME_STYLE_ID;
    style.textContent = AGAVE_CSS;
    document.head.prepend(style);
  }
  if (theme === 'nieve') {
    html.dataset.skin = 'nieve';
  } else {
    delete html.dataset.skin;
  }
  if (globals.mode === 'dark') {
    html.dataset.mode = 'dark';
  } else {
    delete html.dataset.mode;
  }
  return <Story />;
};

const preview: Preview = {
  parameters: {
    layout: 'centered',
    a11y: { test: 'error' },
    options: {
      storySort: {
        order: [
          'Aurora add-on',
        ],
      },
    },
  },
  globalTypes: {
    theme: {
      description: 'The theme of the stories',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: [
          { value: 'agave', title: 'Agave' },
          { value: 'nieve', title: 'Agave, Nieve skin' },
          { value: 'none', title: 'No theme: the token contract only' },
        ],
        dynamicTitle: true,
      },
    },
    mode: {
      description: 'The colour mode of the theme',
      toolbar: {
        title: 'Mode',
        icon: 'contrast',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'agave',
    mode: 'light',
  },
  decorators: [withTheme],
};

export default preview;

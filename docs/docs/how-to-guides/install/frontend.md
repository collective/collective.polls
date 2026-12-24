---
myst:
  html_meta:
    "description": "Add the Volto or Aurora frontend add-on of collective.polls to a project."
    "property=og:description": "Add the Volto or Aurora frontend add-on of collective.polls to a project."
    "property=og:title": "Install the frontend"
    "keywords": "Plone, Volto, Aurora, polls, install, frontend, pnpm"
---

(how-to-install-frontend)=

# Install the frontend

Add the frontend add-on of your choice to the project: `@plone-collective/volto-polls` for Volto, or `@plone-collective/aurora-polls` for Plone Aurora.

Without it the backend stores polls, but nobody can see or vote in them: the poll view, the Poll block, and the options widget all come from the frontend add-on.

Do {doc}`backend` first.

## Requirements

| | Volto | Aurora |
| --- | --- | --- |
| Frontend | Volto 19 | Plone Aurora 1.0.0-alpha.39 or later |
| Package manager | pnpm | pnpm |
| Package | `@plone-collective/volto-polls` | `@plone-collective/aurora-polls` |

## Add the add-on

Both add-ons are installed with pnpm, and then listed in the project's configuration.
The steps differ only in the file where the add-on is listed.

::::{tab-set}

:::{tab-item} Volto

1.  Install the package in your Volto project.

    ```shell
    pnpm add @plone-collective/volto-polls
    ```

2.  List it in the `addons` of `volto.config.js`.

    ```javascript
    const addons = ['@plone-collective/volto-polls'];
    ```

    Volto loads the add-ons in this order, so an add-on that replaces a component of the poll goes after this one.

3.  Start the frontend, then edit a page, and check that **Poll** is in the list of blocks.

:::

:::{tab-item} Aurora

1.  Install the package in your Aurora project.

    ```shell
    pnpm add @plone-collective/aurora-polls
    ```

2.  Register it in `registry.config.ts`, after the Aurora addons.

    ```typescript
    import { addons } from '@plone/aurora/registry.config';

    addons.push('@plone-collective/aurora-polls');

    export { addons };
    ```

3.  Start the frontend, then edit a page, and check that **Poll** is in the list of blocks.

:::

::::

## Verify

Open any poll on the frontend.
It shows its options, and a **Vote** button while it is open.

If the page shows no options and no **Vote** button, the add-on is not registered.
Check the list of add-ons in the configuration file above, then restart the frontend.

## Side by side

The Volto and Aurora add-ons offer the same features.
This table shows where each one is provided, and where it differs.

| Feature | Volto | Aurora |
| --- | --- | --- |
| Poll view | Yes, the default view of the poll type | Yes, the default view of the poll type |
| Poll block | Yes, in pages and Grid blocks | Yes, in pages |
| Poll options widget | Yes, `poll_options` | Yes, `poll_options` |
| Results as bars, pie, or numbers | Yes | Yes |
| Replace the `Poll` component | Yes, from the registry | Yes, from the registry |
| Replace the results chart | Yes, `PollResultsGraph` in the registry | No, the chart is chosen by the add-on |
| Content icon for polls | Yes | No |
| Translations | Nine languages, and English | English only |
| Registered in | `volto.config.js` | `registry.config.ts` |

The full surface of each add-on is in {doc}`/reference/frontend`.

## Next steps

1.  {doc}`/tutorials/first-poll`: create, open, and close a poll.
2.  {doc}`/how-to-guides/show-a-poll-in-a-page`: show polls with the Poll block.
3.  {doc}`/how-to-guides/customize-the-frontend`: replace how polls look.

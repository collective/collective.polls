---
myst:
  html_meta:
    "description": "The frontend pieces of the Volto and Aurora add-ons of collective.polls that a project can replace or reuse."
    "property=og:description": "The frontend pieces of the Volto and Aurora add-ons of collective.polls that a project can replace or reuse."
    "property=og:title": "Frontend components"
    "keywords": "Plone, Volto, Aurora, polls, components, registry"
---

# Frontend components

The Volto add-on, `@plone-collective/volto-polls`, and the Aurora add-on, `@plone-collective/aurora-polls`, register the same components under the same names.
The Volto add-on registers them in Volto's component registry, and the Aurora add-on in Plone Aurora's.
See {doc}`/how-to-guides/customize-the-frontend` to replace them.

## Side by side

| Name | Volto | Aurora |
| --- | --- | --- |
| `Poll` | Registered, replaceable | Registered, replaceable |
| `PollResultsGraph` | Registered for `bar`, `pie`, and `numbers` | Not registered: the chart is chosen inside the add-on |
| Poll view | The default view of `collective.polls.poll` | The default view of `collective.polls.poll` |
| Poll block, `poll` | Registered | Registered |
| `poll_options` widget | Registered | Registered |
| Content icon | Set in `contentIcons` | Not set |

## `Poll`

The properties are the same in both add-ons.

| Property | Type | Description |
|---|---|---|
| `path` | string | The poll's path, relative to the site. Required. |
| `title` | string | The question, shown as a heading. The poll view leaves it out, because the page title already says it. |
| `header` | string | A heading above the poll. |
| `showTotal` | boolean | Show the number of votes so far, when the user may see the results. |
| `linkToPoll` | boolean | Link the question to the poll. |
| `interactive` | boolean | `false` shows the poll without letting anyone vote, as in the block editor. |
| `fallbackOptions` | list | Options to show until the poll's state arrives, such as when rendering on the server. |
| `fallbackMaxChoices` | number | How many options a voter can pick, until the poll's state arrives. |
| `fallbackLegend` | string or `null` | The legend, until the poll's state arrives. |
| `display` | `poll` or `results` | `results` shows only the results, once the user may see them, and otherwise says when they will show. Defaults to `poll`. |

## `PollResultsGraph`

Volto only.
The Volto add-on registers one component per graph type, with the graph type as its dependency.

| Property | Type | Description |
|---|---|---|
| `results` | list | The results, in the poll's option order, as the `results` of the `@poll` service. |

A graph type without a registered component is drawn as `numbers`.

## Shared types

The types of the poll API, such as `PollResult`, come from the core package `@plone-collective/polls`, which both add-ons use.
The core has no React UI.

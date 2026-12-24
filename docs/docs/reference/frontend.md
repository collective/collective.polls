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
| `PollResultsGraph` | Registered for `bar`, `pie`, and `numbers` | Registered for `bar`, `pie`, and `numbers` |
| Poll view | The default view of `collective.polls.poll` | The default view of `collective.polls.poll` |
| Poll block, `poll` | Registered | Registered |
| `poll_options` widget | Registered | Registered |
| Content icon | Set in `contentIcons` | Set in `contentIcons` |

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

The Volto and Aurora add-ons register one component per graph type, with the graph type as its dependency.

| Property | Type | Description |
|---|---|---|
| `results` | list | The results, in the poll's option order, as the `results` of the `@poll` service. |

A graph type without a registered component is drawn as `numbers`.

## Shared types

The types of the poll API, such as `PollResult`, come from the core package `@plone-collective/polls`, which both add-ons use.
The core has no React UI.

## Components side by side

Each picture shows the same component in Volto and in Aurora. The Volto picture comes first, then the Aurora one, and the last picture puts the two side by side.
Both frontends show the same poll data, so a poll is the same poll in either picture.

### Poll block: Voting

An open poll asks visitors for their vote.

::::{grid} 2
:gutter: 3

:::{grid-item}
```{image} /_static/screens/poll-block-voting-volto.png
:alt: The Poll component of Volto with an open poll: its options and the vote button
```
:::

:::{grid-item}
```{image} /_static/screens/poll-block-voting-aurora.png
:alt: The Poll component of Aurora with an open poll: its options and the vote button
```
:::
::::

```{image} /_static/screens/poll-block-voting.png
:alt: An open poll in Volto and in Aurora, side by side
```

### Poll block: Results

A poll whose results show without its options.

::::{grid} 2
:gutter: 3

:::{grid-item}
```{image} /_static/screens/poll-block-results-volto.png
:alt: The Poll component of Volto, showing only the results of a poll
```
:::

:::{grid-item}
```{image} /_static/screens/poll-block-results-aurora.png
:alt: The Poll component of Aurora, showing only the results of a poll
```
:::
::::

```{image} /_static/screens/poll-block-results.png
:alt: The results-only poll in Volto and in Aurora, side by side
```

### Poll block: Closed

A closed poll shows its final results and no options.

::::{grid} 2
:gutter: 3

:::{grid-item}
```{image} /_static/screens/poll-block-closed-volto.png
:alt: The Poll component of Volto with a closed poll, and its results
```
:::

:::{grid-item}
```{image} /_static/screens/poll-block-closed-aurora.png
:alt: The Poll component of Aurora with a closed poll, and its results
```
:::
::::

```{image} /_static/screens/poll-block-closed.png
:alt: A closed poll in Volto and in Aurora, side by side
```

### Poll block: Multiple choice

A multiple choice poll shows checkboxes, and its legend says how many options to pick.

::::{grid} 2
:gutter: 3

:::{grid-item}
```{image} /_static/screens/poll-block-multiple-choice-volto.png
:alt: The Poll component of Volto with a multiple choice poll: checkboxes and the legend
```
:::

:::{grid-item}
```{image} /_static/screens/poll-block-multiple-choice-aurora.png
:alt: The poll form of Aurora with a multiple choice poll: checkboxes and the legend
```
:::
::::

```{image} /_static/screens/poll-block-multiple-choice.png
:alt: A multiple choice poll in Volto and in Aurora, side by side
```

### Poll view

The page of a poll, with its title, description, options and vote button.

::::{grid} 2
:gutter: 3

:::{grid-item}
```{image} /_static/screens/poll-voting-volto.png
:alt: The page of an open poll in Volto, Favorite Ship, with its options and the vote button
```
:::

:::{grid-item}
```{image} /_static/screens/poll-voting-aurora.png
:alt: The page of an open poll in Aurora, Favorite Ship, with its options and the vote button
```
:::
::::

```{image} /_static/screens/poll-voting.png
:alt: The page of an open poll, Favorite Ship, in Volto and in Aurora, side by side
```

### `PollResults`: Bars

The results of a poll whose graph is `bar`, under the heading of the results.

::::{grid} 2
:gutter: 3

:::{grid-item}
```{image} /_static/screens/poll-results-bar-volto.png
:alt: The results of a poll drawn as bars in Volto
```
:::

:::{grid-item}
```{image} /_static/screens/poll-results-bar-aurora.png
:alt: The results of a poll drawn as bars in Aurora
```
:::
::::

```{image} /_static/screens/poll-results-bar.png
:alt: The results of a poll drawn as bars, in Volto and in Aurora, side by side
```

### `PollResults`: Pie

The results of a poll whose graph is `pie`.

::::{grid} 2
:gutter: 3

:::{grid-item}
```{image} /_static/screens/poll-results-pie-volto.png
:alt: The results of a poll drawn as a pie in Volto
```
:::

:::{grid-item}
```{image} /_static/screens/poll-results-pie-aurora.png
:alt: The results of a poll drawn as a pie in Aurora
```
:::
::::

```{image} /_static/screens/poll-results-pie.png
:alt: The results of a poll drawn as a pie, in Volto and in Aurora, side by side
```

### `PollResults`: Numbers

The results of a poll whose graph is `numbers`, as a table of votes and percentages.

::::{grid} 2
:gutter: 3

:::{grid-item}
```{image} /_static/screens/poll-results-numbers-volto.png
:alt: The results of a poll as numbers in Volto
```
:::

:::{grid-item}
```{image} /_static/screens/poll-results-numbers-aurora.png
:alt: The results of a poll as numbers in Aurora
```
:::
::::

```{image} /_static/screens/poll-results-numbers.png
:alt: The results of a poll as numbers, in Volto and in Aurora, side by side
```

### `ResultsBar`

The bars of one set of results, each with its value, and the same numbers for assistive technology.

::::{grid} 2
:gutter: 3

:::{grid-item}
```{image} /_static/screens/results-bar-volto.png
:alt: The bar graph of several options in Volto
```
:::

:::{grid-item}
```{image} /_static/screens/results-bar-aurora.png
:alt: The bar graph of several options in Aurora
```
:::
::::

```{image} /_static/screens/results-bar.png
:alt: The bar graph of several options, in Volto and in Aurora, side by side
```

### `ResultsPie`

One slice per option with votes, the same set of results.

::::{grid} 2
:gutter: 3

:::{grid-item}
```{image} /_static/screens/results-pie-volto.png
:alt: The pie graph of several options in Volto
```
:::

:::{grid-item}
```{image} /_static/screens/results-pie-aurora.png
:alt: The pie graph of several options in Aurora
```
:::
::::

```{image} /_static/screens/results-pie.png
:alt: The pie graph of several options, in Volto and in Aurora, side by side
```

### `ResultsNumbers`

The votes and the percentage of each option, as a table.

::::{grid} 2
:gutter: 3

:::{grid-item}
```{image} /_static/screens/results-numbers-volto.png
:alt: The numbers of several options in Volto
```
:::

:::{grid-item}
```{image} /_static/screens/results-numbers-aurora.png
:alt: The numbers of several options in Aurora
```
:::
::::

```{image} /_static/screens/results-numbers.png
:alt: The numbers of several options, in Volto and in Aurora, side by side
```

### `TotalVotes`

The number of votes a poll has received, shown next to the results.

::::{grid} 2
:gutter: 3

:::{grid-item}
```{image} /_static/screens/total-votes-volto.png
:alt: The total of votes of a poll with many votes in Volto
```
:::

:::{grid-item}
```{image} /_static/screens/total-votes-aurora.png
:alt: The total of votes of a poll with many votes in Aurora
```
:::
::::

```{image} /_static/screens/total-votes.png
:alt: The total of votes of a poll with many votes, in Volto and in Aurora, side by side
```

### `PollStatus`

The message a visitor sees after voting.

::::{grid} 2
:gutter: 3

:::{grid-item}
```{image} /_static/screens/poll-status-volto.png
:alt: The thanks message after a vote in Volto
```
:::

:::{grid-item}
```{image} /_static/screens/poll-status-aurora.png
:alt: The thanks message after a vote in Aurora
```
:::
::::

```{image} /_static/screens/poll-status.png
:alt: The thanks message after a vote, in Volto and in Aurora, side by side
```

### `PollDeadline`

The date on which a poll closes.

::::{grid} 2
:gutter: 3

:::{grid-item}
```{image} /_static/screens/poll-deadline-volto.png
:alt: The closing date of a poll in Volto
```
:::

:::{grid-item}
```{image} /_static/screens/poll-deadline-aurora.png
:alt: The closing date of a poll in Aurora
```
:::
::::

```{image} /_static/screens/poll-deadline.png
:alt: The closing date of a poll, in Volto and in Aurora, side by side
```

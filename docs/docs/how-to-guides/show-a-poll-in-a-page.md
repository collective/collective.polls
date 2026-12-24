---
myst:
  html_meta:
    "description": "Show a poll in any page with the Poll block: the latest open poll of the site, or a poll you pick."
    "property=og:description": "Show a poll in any page with the Poll block: the latest open poll of the site, or a poll you pick."
    "property=og:title": "Show a poll in a page"
    "keywords": "Plone, Volto, polls, Poll block, grid"
---

# Show a poll in a page

The Poll block shows a poll in any page, and visitors can vote in it without leaving the page.
It works as a top-level block and inside a Grid block.

## Show the latest open poll

Use this to keep a page showing whatever poll is current.

1.  Edit the page, and add a **Poll** block.
2.  In the block's settings, keep **Which poll** at **Latest opened poll**.
3.  Optionally, check **Show closed polls**, so that the block shows the results of the latest closed poll while no poll is open.
4.  Save the page.

The block searches the whole site, or the whole language folder in a multilingual site, and shows the newest poll by creation date.
It shows nothing to visitors when there is no poll to show.

::::{grid} 2
:gutter: 3

:::{grid-item}
```{image} /_static/screens/poll-block-settings-volto.png
:alt: The settings of a Poll block in Volto, in the sidebar: Which poll, Show closed polls, Header, Show total votes, and Add a link to the poll
```
:::

:::{grid-item}
```{image} /_static/screens/poll-block-settings-aurora.png
:alt: The Poll block in Aurora's editor, with its poll. Aurora edits the settings in its own block editor, which this picture does not show
```
:::
::::

```{image} /_static/screens/poll-block-settings.png
:alt: The settings of a Poll block in Volto, and the Poll block in Aurora's editor, side by side
```

## Show a chosen poll

1.  Edit the page, and add a **Poll** block.
2.  Set **Which poll** to **A chosen poll**.
3.  In **Chosen poll**, browse to the poll and select it.
4.  Save the page.

The block keeps showing that poll in any state the visitor can see: its options while it is not open yet, the vote form while it is open, and its results once it is closed.

## Show the results apart from the vote

Use this to show the vote in one place and its results in another, such as the poll on one page and its results on the home page.

1.  Edit the poll, and in its **Results** fieldset set **Show partial results** to **Always, even before voting**.
    With **After voting**, visitors see the results only once they voted.
2.  Edit the page, and add a **Poll** block.
3.  Pick the poll, as above, or keep **Latest opened poll**.
4.  Set **Show** to **Only the results**.
5.  Save the page.

The block shows no vote form.
Before visitors may see the results, it says when they will show.

## Adjust what the block shows

| Setting | Effect |
|---|---|
| **Header** | A heading above the poll. Leave it empty for none. |
| **Show total votes** | Show how many votes the poll collected, when the visitor may see the results. |
| **Add a link to the poll** | Link the poll's question to the poll itself. |

See {doc}`/reference/poll-block` for the stored values.

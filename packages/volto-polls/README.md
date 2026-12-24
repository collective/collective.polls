# @plone-collective/volto-polls

The Volto add-on of collective.polls.
It shows polls in Plone 6 sites with the Volto frontend, and lets visitors vote in them.

A site needs the backend add-on too: [`collective.polls`](https://github.com/collective/collective.polls/blob/main/packages/collective-polls/README.md) stores the polls and their votes.
For the Plone Aurora frontend, use the counterpart package, [`@plone-collective/aurora-polls`](https://github.com/collective/collective.polls/blob/main/packages/aurora-polls/README.md), which offers the same features.
Both build on the framework-independent [`@plone-collective/polls`](https://github.com/collective/collective.polls/blob/main/packages/polls/README.md) core.

![The home page of a Volto site with three Poll blocks, as a visitor sees them](https://raw.githubusercontent.com/collective/collective.polls/main/docs/docs/_static/screens/home-poll-blocks-volto.png)

## Features

- **Poll view.** The default view of a poll: its question, its options, the vote form while it is open, and its results.
- **Poll block.** Shows the latest open poll, or a poll the editor picks, in any page or Grid block.
- **Poll options widget.** Edits the options of a poll, with the `poll_options` widget.
- **Results graphs.** Draws the results as bars, a pie, or plain numbers.
- **Content icon.** A bar chart icon for the Poll content type.
- **Translations** in Catalan, Czech, German, Spanish, Finnish, French, Dutch, Brazilian Portuguese, and Traditional Chinese.

## Requirements

- Volto 19.
- The backend add-on `collective.polls` on a Plone 6.2 site.
- React 18 and React Redux, which Volto already provides.

## Install

Run the following commands in the Volto project.

```shell
pnpm add @plone-collective/volto-polls
```

Then add the package to the `addons` list of the project's `volto.config.js`.

```javascript
const addons = ['@plone-collective/volto-polls'];
```

Restart the frontend.
Open a page in edit mode, and check that **Poll** appears in the list of blocks.

## Replace a component

A project can replace the components the add-on registers, from its own add-on, listed after this one in `addons`.

| Component | Replaces |
| --- | --- |
| `Poll` | The poll view and the Poll block alike. |
| `PollResultsGraph` | The chart for one graph type: `bar`, `pie`, or `numbers`. |

See the [customize the frontend guide](https://collective.github.io/collective.polls/how-to-guides/customize-the-frontend.html) for an example.

## Develop

The Volto app of this repository runs the add-on.
From the root of the repository, install and start it.

```shell
make install
make volto-start
```

Run the tests from the root of the repository.

```shell
make volto-test
```

## License

The project is licensed under GPLv2.

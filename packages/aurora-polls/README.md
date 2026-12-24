# @plone-collective/aurora-polls

The Plone Aurora add-on of collective.polls.
It shows polls in Plone sites with the Aurora frontend, and lets visitors vote in them.

A site needs the backend add-on too: [`collective.polls`](https://github.com/collective/collective.polls/blob/main/packages/collective-polls/README.md) stores the polls and their votes.
For the Volto frontend, use the counterpart package, [`@plone-collective/volto-polls`](https://github.com/collective/collective.polls/blob/main/packages/volto-polls/README.md), which offers the same features.
Both build on the framework-independent [`@plone-collective/polls`](https://github.com/collective/collective.polls/blob/main/packages/polls/README.md) core.

![The home page of an Aurora site with its Poll blocks, as a visitor sees them](https://raw.githubusercontent.com/collective/collective.polls/main/docs/docs/_static/screens/home-poll-blocks-aurora.png)

## Features

- **Poll view.** The default view of a poll: its question, its options, the vote form while it is open, and its results.
- **Poll block.** Shows the latest open poll, or a poll the editor picks, in any page.
- **Poll options widget.** Edits the options of a poll, with the `poll_options` widget.
- **Results graphs.** Draws the results as bars, a pie, or plain numbers.

## Requirements

- Plone Aurora 1.0.0-alpha.39 or later.
- The backend add-on `collective.polls` on a Plone 6.2 site.

## Install

Run the following commands in the Aurora project.

```shell
pnpm add @plone-collective/aurora-polls
```

Then register the add-on in the project's `registry.config.ts`, after the Aurora addons.

```typescript
import { addons } from '@plone/aurora/registry.config';

addons.push('@plone-collective/aurora-polls');

export { addons };
```

Restart the frontend.
Open a page in edit mode, and check that **Poll** appears in the list of blocks.

## Replace a component

A project can replace the `Poll` component, which the add-on registers, from its own add-on listed after this one.
The chart of a result is chosen inside the add-on, so it cannot be replaced from the registry.

## Develop

The Aurora app of this repository runs the add-on.
From the root of the repository, install and start it.

```shell
make install
make aurora-start
```

Run the tests from the root of the repository.

```shell
make aurora-test
```

## License

The project is licensed under GPLv2.

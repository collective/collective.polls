# @plone-collective/polls

The framework-independent core of collective.polls.
It holds the poll logic that the Volto and Aurora frontends share, and nothing that draws on the screen.

This package has no React UI.
Install it for a frontend that is not Volto or Aurora, or to read poll data in plain TypeScript.
A Volto or Aurora site gets it through its add-on, so most projects never install it by hand.

The counterparts of this package are:

- [`@plone-collective/volto-polls`](https://github.com/collective/collective.polls/blob/main/packages/volto-polls/README.md), the Volto add-on, which renders polls with React.
- [`@plone-collective/aurora-polls`](https://github.com/collective/collective.polls/blob/main/packages/aurora-polls/README.md), the Plone Aurora add-on, which renders the same features.

The backend add-on that serves the polls is [`collective.polls`](https://github.com/collective/collective.polls/blob/main/packages/collective-polls/README.md).

![The page of an open poll in Volto and in Aurora, side by side: both frontends draw it with this core](https://raw.githubusercontent.com/collective/collective.polls/main/docs/docs/_static/screens/poll-voting.png)

## What it contains

- **Types** of the poll API: a poll, its options, its results, and the state a user sees.
- **Constants**: the poll type name and the prefix of the vote cookie.
- **Results**: whether a user may see the results, the whole-number percentages, the number format, and the colour of each option.
- **Status**: which messages a poll shows, such as thanks for voting, closed, not open yet, or unavailable.
- **Shuffle**: the random order of the options, for polls that shuffle them.
- **Cookie**: the check that tells whether a visitor has already voted, from the vote cookie.

## Install

```shell
pnpm add @plone-collective/polls
```

The package builds to `dist` with [tsup](https://tsup.egoist.dev/), as ESM and CommonJS, with type declarations.

```typescript
import { type PollResult } from '@plone-collective/polls';
```

## Develop

Run the tests, and check the types, from this folder.

```shell
pnpm test
pnpm typecheck
pnpm build
```

From the root of the repository, `make install` installs every package, and `make lint` and `make format` check and format the code.

## License

The project is licensed under GPLv2.

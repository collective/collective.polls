<div align="center">

<h1 align="center">collective.polls</h1>

</div>

<div align="center">

[![PyPI](https://img.shields.io/pypi/v/collective.polls)](https://pypi.org/project/collective.polls/)
[![npm](https://img.shields.io/npm/v/@plone-collective/volto-polls)](https://www.npmjs.com/package/@plone-collective/volto-polls)

[![Built with Cookieplone](https://img.shields.io/badge/built%20with-Cookieplone-0083be.svg?logo=cookiecutter)](https://github.com/plone/cookieplone-templates/)
[![Documentation](https://img.shields.io/badge/docs-collective.github.io-0083be)](https://collective.github.io/collective.polls/)

[![CI](https://github.com/collective/collective.polls/actions/workflows/main.yml/badge.svg)](https://github.com/collective/collective.polls/actions/workflows/main.yml)

</div>

A content type, workflow, and Volto block for conducting online polls in Plone, for anonymous and logged-in users.
The same features are available in two frontends: Volto and Plone Aurora.

📖 **[Read the documentation](https://collective.github.io/collective.polls/)**

## What it does 📋

- **Polls as content.** A Poll asks one question with two or more options, and can hold the images it shows.
- **Single or multiple choice.** Editors set how many options a voter can pick, the legend shown above the options, and whether the options appear in a random order.
- **Anonymous or members only.** An open poll accepts votes from anonymous visitors when it allows them, and when visitors can see its parent folder: publish the folder before opening the poll. A cookie keeps an anonymous visitor from voting twice.
- **Results the editors choose.** Voters can see partial results after voting, and the results show as bars, a pie, or plain numbers. In a multiple choice poll, each percentage is the share of voters who picked the option, so a pie shows as bars.
- **A poll block.** The Poll block shows the latest open poll of the site section, the latest closed one when none is open, or a poll the editor picks.
- **A REST API.** `GET @poll` answers the state of a poll for the current user, and `POST @vote` records a vote.
- **Export and import.** With `plone.exportimport`, a closed poll's votes go out with its content and come back on import. The REST API never reads or writes them.
- **An upgrade from 2.x.** The upgrade step moves the stored votes to the new storage, and removes the voting portlets, which the Poll block replaces.

## Workflow 🔄

Polls have their own workflow, with the states *Private*, *Pending review*, *Open*, and *Closed*.

- A new poll is *Private*. Its owner, editors, managers, and site administrators can change it.
- From *Private*, a poll goes to *Pending review*, or straight to *Open* for someone who can review content.
- While *Pending review*, managers, reviewers, and site administrators can change it. A reviewer opens it, or sends it back to *Private*.
- An *Open* poll collects votes, and nobody can change it.
- Reviewers, managers, and site administrators close an *Open* poll, or send it back to *Private*. Sending it back removes all of its votes.
- A *Closed* poll shows its final results. Nobody can change it or vote in it, and it can be opened again.

## Packages 📦

The repository publishes four packages.
A site needs the backend package, and one frontend package.

| Package | Registry | Is |
| --- | --- | --- |
| [`collective.polls`](https://github.com/collective/collective.polls/blob/main/packages/collective-polls/README.md) | PyPI | The Plone backend add-on. |
| [`@plone-collective/volto-polls`](https://github.com/collective/collective.polls/blob/main/packages/volto-polls/README.md) | npm | The Volto frontend add-on. |
| [`@plone-collective/aurora-polls`](https://github.com/collective/collective.polls/blob/main/packages/aurora-polls/README.md) | npm | The Plone Aurora frontend add-on. |
| [`@plone-collective/polls`](https://github.com/collective/collective.polls/blob/main/packages/polls/README.md) | npm | The framework-independent core that both frontend add-ons share. It has no React UI. |

## Apps 🧪

The apps run the packages in a development site, with example content.

| App | Folder | Is | Port |
| --- | --- | --- | --- |
| Backend | [`backend/`](https://github.com/collective/collective.polls/tree/main/backend) | A Plone 6.2.4 site, with the `demo` package that holds the example content of both frontends. | 8080 |
| Volto | [`volto/`](https://github.com/collective/collective.polls/tree/main/volto) | A Volto app that runs `volto-polls`. | 3000 |
| Aurora | [`aurora/`](https://github.com/collective/collective.polls/tree/main/aurora) | A Plone Aurora app that runs `aurora-polls`. | 3100 |

## Install in your project 🔧

### Backend

Add `collective.polls` to your project's dependencies, and install it in your Plone site from the **Add-ons** control panel.

```shell
uv add collective.polls
```

### Frontend

For Volto, add `@plone-collective/volto-polls`, then list it in the `addons` of your `volto.config.js`.

```shell
pnpm add @plone-collective/volto-polls
```

For Plone Aurora, add `@plone-collective/aurora-polls`, then register it in your `registry.config.ts`.

```shell
pnpm add @plone-collective/aurora-polls
```

The [installation guides](https://collective.github.io/collective.polls/how-to-guides/install/index.html) show each step.

## Quick Start 🏁

### Prerequisites ✅

-   An [operating system](https://6.docs.plone.org/install/create-project-cookieplone.html#prerequisites-for-installation) that runs all the requirements mentioned.
-   [uv](https://6.docs.plone.org/install/create-project-cookieplone.html#uv)
-   [nvm](https://6.docs.plone.org/install/create-project-cookieplone.html#nvm)
-   [Node.js](https://nodejs.org/en/download) 24, and [pnpm](https://pnpm.io/installation)
-   [Make](https://6.docs.plone.org/install/create-project-cookieplone.html#make)
-   [Git](https://6.docs.plone.org/install/create-project-cookieplone.html#git)
-   [Docker](https://docs.docker.com/get-started/get-docker/) (optional)

### Installation 🔧

1.  Clone this repository, then change your working directory.

    ```shell
    git clone git@github.com:collective/collective.polls.git
    cd collective.polls
    ```

2.  Install the backend and both frontends.

    ```shell
    make install
    ```

    `make install` also creates a Plone site with the Volto example content.

### Start the Volto site 🔥

1.  Start the backend at http://localhost:8080/.

    ```shell
    make backend-start
    ```

2.  In a new shell session, start the Volto frontend at http://localhost:3000/.

    ```shell
    make volto-start
    ```

Log in as `admin`, with the password `admin`.

### Start the Aurora site 🌅

The Aurora site has its own example content, so it replaces the Volto site in the same backend.

1.  Create the Aurora site. `DELETE_EXISTING=1` replaces the site that `make install` created: without it, the command leaves an existing site as it is.

    ```shell
    FRONTEND=aurora DELETE_EXISTING=1 make backend-create-site
    ```

2.  Start the backend at http://localhost:8080/.

    ```shell
    make backend-start
    ```

3.  In a new shell session, start the Aurora frontend at http://localhost:3100/.

    ```shell
    make aurora-start
    ```

To go back to the Volto site, run `DELETE_EXISTING=1 make backend-create-site` again, and start the Volto frontend.

### Local Stack Deployment 📦

Deploy a local Docker Compose environment that includes the following.

- Docker images for the backend and the frontends 🖼️
- A stack with a Traefik router and a PostgreSQL database 🗃️
- Accessible at [http://collective.polls.localhost](http://collective.polls.localhost) for Volto, and at `aurora.collective.polls.localhost` for Aurora 🌐

Run the following commands in a shell session.

```shell
make stack-build
make stack-create-site
make stack-start
```

## Project structure 🏗️

This monorepo consists of the following sections.

- **backend**: The Plone 6.2.4 development site, and the `demo` package that holds its example content.
- **packages**: The four published packages listed above.
- **volto** and **aurora**: The frontend apps that run the frontend add-ons.
- **docs**: The documentation, built with Sphinx and the Plone Sphinx Theme.

### Why this structure? 🤔

- Everything needed to run a site with the add-ons is in the repository.
- The backend and each frontend have their own GitHub workflows, which run only when their folder changes (see `.github/workflows`).
- It makes building a Docker image for each app simple.

## Testing 🧪

Run the tests of the backend and both frontends.

```shell
make test
```

Or run one part at a time: `make backend-test`, `make volto-test`, or `make aurora-test`.

The acceptance tests run with [Playwright](https://playwright.dev/) against an acceptance backend.
Start the acceptance backend, then the frontend of the app under test, in two shell sessions, and run its tests in the interactive UI.

```shell
make acceptance-backend-start
make acceptance-volto-dev-start
make acceptance-volto-test
```

For Aurora, use `make acceptance-backend-start-aurora`, `make acceptance-aurora-dev-start`, and `make acceptance-aurora-test`.

## Code quality assurance 🧐

To check your code against quality standards, run the following shell command.

```shell
make check
```

`make check` runs `make format` and `make lint`.
`make format` rewrites the code to match the standards, and `make lint` checks it without changing it.

## Documentation 📚

The documentation lives at [collective.github.io/collective.polls](https://collective.github.io/collective.polls/), and its sources in [`docs/`](https://github.com/collective/collective.polls/tree/main/docs).

To build it locally, run the following commands.

```shell
make docs-install
make docs-build
```

`make docs-build` treats warnings as errors, as CI does.
`make docs-livehtml` rebuilds the pages as you edit them.

## Internationalization 🌐

Update the translation files of the backend and the frontends with the following command.

```shell
make i18n
```

Got an idea? Found a bug? Let us know by [opening an issue](https://github.com/collective/collective.polls/issues).

## Credits and acknowledgements 🙏

Generated using [Cookieplone (2.0.0)](https://github.com/plone/cookieplone) and [cookieplone-templates (99c2201)](https://github.com/plone/cookieplone-templates/commit/99c2201962371b182499a0d71f45ed878da0c33d) on 2026-10-04 22:40:50.366931. A special thanks to all contributors and supporters!

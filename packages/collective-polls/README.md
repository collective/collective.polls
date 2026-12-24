# collective.polls

A content type, workflow, and Volto block for conducting online polls in Plone, for anonymous and logged-in users.

This is the Plone backend add-on.
Its frontends are [`@plone-collective/volto-polls`](https://github.com/collective/collective.polls/blob/main/packages/volto-polls/README.md) for Volto and [`@plone-collective/aurora-polls`](https://github.com/collective/collective.polls/blob/main/packages/aurora-polls/README.md) for Plone Aurora.
A site needs this backend add-on and one of the frontend add-ons.

![The options of a poll in its form, in Volto and in Aurora, side by side](https://raw.githubusercontent.com/collective/collective.polls/main/docs/docs/_static/screens/poll-options-widget.png)

## Features

- **The Poll content type.** A question with two or more options, which can hold the images it shows.
- **Single or multiple choice.** How many options a voter can pick, the legend shown above them, and whether they appear in a random order.
- **Anonymous voting.** An open poll accepts anonymous votes when it allows them and visitors can see its parent folder. A cookie keeps an anonymous visitor from voting twice.
- **A workflow of its own.** *Private*, *Pending review*, *Open*, and *Closed*. Votes are collected only while open, and sending an open poll back to *Private* removes them.
- **A REST API.** `GET @poll` answers the state of a poll for the current user, and `POST @vote` records a vote, as `{"option_id": 0}` or `{"option_ids": [0, 2]}`.
- **Export and import.** With `plone.exportimport`, a closed poll's votes go out with its content and come back on import. The REST API never reads or writes them.
- **An upgrade from 2.x.** The upgrade step moves the stored votes to the new storage and removes the voting portlets.
- **Translations** in Catalan, Czech, German, Spanish, Finnish, French, Italian, Dutch, Brazilian Portuguese, and Traditional Chinese.

## Requirements

- Plone 6.2.
- Python 3.11 to 3.14.

## Install

Add the package to your project's dependencies, with uv.

```shell
uv add collective.polls
```

Or with pip, in the environment of your Plone instance.

```shell
pip install collective.polls
```

Then load its ZCML in your package, and apply its profile.

- In a site that already exists, open **Site Setup**, then **Add-ons**, and install **collective.polls**.
- In a new site, make your package's default profile depend on `profile-collective.polls:default`, so that the site comes with polls.

Restart the instance after changing the ZCML.

### Profiles

| Profile | Use |
| --- | --- |
| `profile-collective.polls:default` | Installs the content type, workflow, permissions, catalog indexes, and the REST services. |
| `profile-collective.polls:uninstall` | Removes the browser layer, which removes the REST services. Polls and their votes stay in place. |

### Content type

The Poll content type is `collective.polls.poll`.
Add it inside a folder, from the **Add** menu.

## Upgrading from 2.x

Version 3 requires Plone 6.2 and a Volto or Aurora frontend.
Back up your database, then update the package, restart the instance, and open **Site Setup**, then **Add-ons**.
**collective.polls** is listed under **Updates available**: choose **Update**.

The [upgrade guide](https://collective.github.io/collective.polls/how-to-guides/install/upgrade.html) explains the changes, and how to replace the voting portlets with Poll blocks.

## Documentation

Read the documentation at [collective.github.io/collective.polls](https://collective.github.io/collective.polls/).

## Develop

The Python sources are in `src/collective/polls`.
The development site with example content is the `backend` folder of this repository.
From the root of the repository, run the following commands.

```shell
make backend-install
make backend-create-site
make backend-start
make backend-test
make lint
```

## Contribute

- [Issue tracker](https://github.com/collective/collective.polls/issues)
- [Source code](https://github.com/collective/collective.polls/)

## License

The project is licensed under GPLv2.

## Credits and acknowledgements 🙏

Generated using [Cookieplone (2.0.0)](https://github.com/plone/cookieplone) and [cookieplone-templates (99c2201)](https://github.com/plone/cookieplone-templates/commit/99c2201962371b182499a0d71f45ed878da0c33d) on 2026-10-04 22:40:50.366931. A special thanks to all contributors and supporters!

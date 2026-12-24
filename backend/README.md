# Polls for Plone: demo site

The demo project of [collective.polls](https://github.com/collective/collective.polls): a Plone 6.2 site, with the add-on installed and example content, to develop and try the polls.

It is not published. The add-on is in [`packages/collective-polls`](https://github.com/collective/collective.polls/tree/main/packages/collective-polls).

## Example content

The example content lives here, not in the public packages. Two profiles install it, one for each frontend:

- `demo:volto`: the content for the Volto app in [`volto/`](https://github.com/collective/collective.polls/tree/main/volto).
- `demo:aurora`: the content for the Aurora app in [`aurora/`](https://github.com/collective/collective.polls/tree/main/aurora).

Both profiles depend on `demo:default`, which installs the add-on.

## Development

From the root of the repository:

```shell
make -C backend install
make -C backend create-site
make -C backend start
```

`make -C backend create-site` creates a site with the Volto example content. Set `FRONTEND=aurora` to create it with the Aurora example content instead.

The virtual environment is `.venv`, at the root of the repository. `make -C backend test` runs the tests of the add-on and of the demo.

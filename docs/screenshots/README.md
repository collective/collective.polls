# Capturing the documentation's screenshots

The screenshots in this documentation are not captured by hand.
Scripts drive a browser with [Playwright](https://playwright.dev/python/), in both frontends, and write each screen into `docs/_static/screens/`, under the name the Markdown references.
Every component is photographed twice, once in Volto and once in Aurora, and a third picture places the two side by side.
When Volto, Aurora or the add-ons change how a poll looks, one run brings every image up to date.

## Prepare

Install the documentation toolchain into the root virtual environment, then the browser, from the repository root.

```shell
make docs-install
make -C docs screenshots-install
```

The scripts photograph two sites of the same development backend, and the composed Storybook of both apps.
Start them first.

```shell
make backend-create-site
SITE_ID=Aurora FRONTEND=aurora make -C backend create-site
make backend-start
make volto-start
PLONE_API_PATH=http://localhost:8080/Aurora make aurora-start
make storybook-build
python3 -m http.server 6200 --directory .storybook-build
```

The first `make backend-create-site` creates the Volto site, `Plone`, with the `volto` example content.
The second creates the Aurora site, `Aurora`, with the `aurora` example content, in the same database.
Both are created once; `make backend-create-site` and the second command do nothing when their site exists.

The defaults are the ports of the Makefiles: Volto on `http://localhost:3000`, Aurora on `http://localhost:3100` and the Storybook on `http://localhost:6200`.
When another copy runs on other ports, give its addresses in the environment: `VOLTO_URL`, `AURORA_URL` and `STORYBOOK_URL`.

If any server is not answering, the run skips with a message that says which one.

## Run

```shell
make docs-screenshots
```

The run captures every picture, then composes each Volto and Aurora pair into the side-by-side comparison.
The scripts only read: they open the add form without saving, and nobody votes.
Running them leaves the sites as they were.

## The pictures

For a component `poll-voting`, the run writes three files:

-   `poll-voting-volto.png`, the Volto picture;
-   `poll-voting-aurora.png`, the Aurora picture;
-   `poll-voting.png`, the two side by side, drawn by `screenshots/compose.py` from the first two.

The page that shows a component references all three.

Some components are only in one frontend.
The add form belongs to Volto, so `poll-add-results.png` has no Aurora pair and no comparison.

### Live pages and stories

The poll pages and the home page are photographed on the live sites, with the same polls of the example content in each.
A component state that the example content does not have is a story in each Storybook: a closed poll, the results only, multiple choice, the block settings, and the options widget.
`screenshots/test_stories.py` lists them.
Each Storybook has its own data, so the two pictures of a story show the same state, not the same words.

## The list lives in the Markdown

Which screenshots exist is read from the `image` directives under `/_static/screens/` in the documentation.
A capture under a name no page references fails, and three checks keep the two in step:

-   every image in `docs/_static/screens/` is referenced by a page;
-   every referenced image exists;
-   every referenced image has `:alt:` text.

## Writing a script

Add the `image` directives to the page first, then a script.
A live page is photographed in both frontends with the same test:

```python
@pytest.mark.parametrize(("frontend", "base"), [("volto", VOLTO), ("aurora", AURORA)])
def test_poll_closed_results(frontend, base, anonymous_page, shot) -> None:
    """A closed poll's final results, which every visitor sees."""
    anonymous_page.goto(f"{base}{CHOOSE_A_CAPTAIN}")
    anonymous_page.wait_for_selector(
        f".poll-view {RESULTS[frontend]}", state="attached"
    )
    shot.capture(
        f"poll-closed-results-{frontend}", element=anonymous_page.locator(".poll-view")
    )
```

Use `anonymous_page` for what a visitor sees, and `page_as_admin` for editing screens of Volto.
`page_as_admin` signs in by setting the token the REST API returns as Volto's `auth_token` cookie, and checks that the sign in took.

### Framing

`shot.capture` photographs the whole window, or one element with `element=`.
An element smaller than 300 by 150 pixels is refused, which means the selector matched the wrong element, such as the search box in the header.
A component that is small by nature sets its own `minimum=`.

### Stability

Before each capture, the page's animations, transitions, and blinking caret are turned off, the focus is cleared, and the network is left to settle.
Run the captures twice and compare the files: a capture that changes when nothing changed makes every pull request show a diff.
Crop to an element when the page's scroll position varies between runs, as it does in the block editor.

## Credentials

The development sites' `admin` user, with the password `admin`.
Never point these scripts at a real site.

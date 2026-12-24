"""Place each Volto capture beside its Aurora capture, for the documentation.

``<name>-volto.png`` and ``<name>-aurora.png`` become ``<name>.png``: the
side-by-side comparison the pages show. It is drawn by a browser, from the two
captures, so it needs nothing beyond Playwright. Run it after the captures:
``make screenshots`` does both.

The captures of one name must be of the same content, which the tests in
``test_polls.py`` and ``test_stories.py`` arrange.
"""

import sys
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

from .discovery import SCREENS, on_disk

#: Widest a capture is drawn in the comparison, in pixels. A wider capture is
#: scaled down to it; a smaller one keeps its size, so nothing is enlarged.
COLUMN = 640

#: The page the comparison is drawn on, with the two captures and their labels.
TEMPLATE = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  body {{ margin: 0; background: #ffffff; font-family: system-ui, sans-serif; }}
  #board {{
    display: grid;
    grid-template-columns: auto auto;
    gap: 32px;
    padding: 32px;
    align-items: start;
    width: max-content;
  }}
  figure {{ margin: 0; }}
  figcaption {{ margin: 0 0 12px; font-size: 22px; font-weight: 600; color: #1f2933; }}
  img {{
    display: block;
    max-width: {column}px;
    height: auto;
    border: 1px solid #d9dee3;
    border-radius: 6px;
  }}
</style>
</head>
<body>
<div id="board">
  <figure><figcaption>Volto</figcaption><img src="{volto}" alt=""></figure>
  <figure><figcaption>Aurora</figcaption><img src="{aurora}" alt=""></figure>
</div>
</body>
</html>
"""


def pairs() -> list[str]:
    """List the names that have both a Volto and an Aurora capture.

    :returns: The names, without the frontend suffix, sorted.
    """
    names = on_disk()
    return sorted(
        name[: -len("-volto")]
        for name in names
        if name.endswith("-volto") and f"{name[: -len('-volto')]}-aurora" in names
    )


def page_for(name: str) -> str:
    """Draw the page of one comparison.

    :param name: The comparison's name, without the frontend suffix.
    :returns: The HTML, which refers to the two captures by their file URLs.
    """
    return TEMPLATE.format(
        column=COLUMN,
        volto=(SCREENS / f"{name}-volto.png").as_uri(),
        aurora=(SCREENS / f"{name}-aurora.png").as_uri(),
    )


def main() -> int:
    """Write every comparison.

    :returns: The exit status: zero when there was something to compose.
    """
    names = pairs()
    if not names:
        print("No Volto and Aurora captures to compose.", file=sys.stderr)
        return 1
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        page = browser.new_page(viewport={"width": 1400, "height": 900})
        with tempfile.TemporaryDirectory() as scratch:
            board = Path(scratch) / "board.html"
            for name in names:
                board.write_text(page_for(name), encoding="utf-8")
                page.goto(board.as_uri())
                page.wait_for_load_state("load")
                page.locator("#board").screenshot(path=SCREENS / f"{name}.png")
                print(f"composed {name}.png")
        browser.close()
    print(f"{len(names)} comparisons written to {SCREENS}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

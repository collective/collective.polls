"""Capture the component states the example content does not show.

A poll that is closed, one with several choices, and the block settings are
each a story in both Storybooks, with the same data. The stories are served by
the composed Storybook of both apps, built by ``make storybook-build`` and
served from ``.storybook-build``; see ``README.md``.

Only the story's own element is photographed, so the page around it, which
differs between the two design systems, stays out of the comparison.
"""

import pytest

from .conftest import STORYBOOK
from .shot import Shot

#: The element of a story that holds its component.
STORY_ROOT = "#storybook-root"

#: The stories of each capture, per frontend: the Volto story and the Aurora
#: story with the same state. The Volto stories are in their own Storybook,
#: under ``volto/``.
CAPTURES = [
    pytest.param(
        "poll-block-voting",
        "polls-poll--open",
        "aurora-add-on-aurora-add-on-poll--open",
        id="poll-block-voting",
    ),
    pytest.param(
        "poll-block-results",
        "polls-poll--results-only",
        "aurora-add-on-aurora-add-on-poll--results-only",
        id="poll-block-results",
    ),
    pytest.param(
        "poll-block-closed",
        "polls-poll--closed",
        "aurora-add-on-aurora-add-on-poll--closed",
        id="poll-block-closed",
    ),
    pytest.param(
        "poll-block-multiple-choice",
        "polls-poll--multiple-choice",
        "aurora-add-on-aurora-add-on-pollform--multiple-choice",
        id="poll-block-multiple-choice",
    ),
    pytest.param(
        "poll-block-settings",
        "polls-blocks-poll-settings--chosen-poll",
        "aurora-add-on-aurora-add-on-poll-block--edit",
        id="poll-block-settings",
    ),
    pytest.param(
        "poll-options-widget",
        "polls-polloptionswidget--with-options",
        "aurora-add-on-aurora-add-on-polloptionswidget--default",
        id="poll-options-widget",
    ),
    pytest.param(
        "poll-results-bar",
        "polls-results-pollresults--bar-open",
        "aurora-add-on-aurora-add-on-pollresults--bars",
        id="poll-results-bar",
    ),
    pytest.param(
        "poll-results-pie",
        "polls-results-pollresults--pie-open",
        "aurora-add-on-aurora-add-on-pollresults--pie",
        id="poll-results-pie",
    ),
    pytest.param(
        "poll-results-numbers",
        "polls-results-pollresults--numbers-open",
        "aurora-add-on-aurora-add-on-pollresults--numbers",
        id="poll-results-numbers",
    ),
    pytest.param(
        "results-bar",
        "polls-results-resultsbar--several-options",
        "aurora-add-on-aurora-add-on-resultsbar--default",
        id="results-bar",
    ),
    pytest.param(
        "results-pie",
        "polls-results-resultspie--several-options",
        "aurora-add-on-aurora-add-on-resultspie--default",
        id="results-pie",
    ),
    pytest.param(
        "results-numbers",
        "polls-results-resultsnumbers--several-options",
        "aurora-add-on-aurora-add-on-resultsnumbers--default",
        id="results-numbers",
    ),
    pytest.param(
        "total-votes",
        "polls-results-totalvotes--many-votes",
        "aurora-add-on-aurora-add-on-totalvotes--default",
        id="total-votes",
    ),
    pytest.param(
        "poll-status",
        "polls-pollstatus--thanks",
        "aurora-add-on-aurora-add-on-pollstatus--thanks",
        id="poll-status",
    ),
    pytest.param(
        "poll-deadline",
        "polls-polldeadline--closes-on",
        "aurora-add-on-aurora-add-on-polldeadline--default",
        id="poll-deadline",
    ),
]


def _story_url(frontend: str, story: str) -> str:
    """Address of one story in the composed Storybook.

    :param frontend: ``volto`` or ``aurora``.
    :param story: The story's id.
    :returns: The address of the story, in its own iframe.
    """
    folder = "volto/" if frontend == "volto" else ""
    return f"{STORYBOOK}/{folder}iframe.html?id={story}&viewMode=story"


@pytest.mark.parametrize(
    ("name", "volto_story", "aurora_story"),
    CAPTURES,
)
@pytest.mark.parametrize("frontend", ["volto", "aurora"])
def test_story(
    name, volto_story, aurora_story, frontend, anonymous_page, shot: Shot
) -> None:
    """Photograph one component state of one frontend's story.

    :param name: The capture's name, without the frontend.
    :param volto_story: The Volto story's id.
    :param aurora_story: The Aurora story's id.
    :param frontend: ``volto`` or ``aurora``.
    """
    story = volto_story if frontend == "volto" else aurora_story
    anonymous_page.goto(_story_url(frontend, story))
    anonymous_page.wait_for_selector(f"{STORY_ROOT} > *", state="attached")
    # A single form is small by nature: the Aurora multiple choice form is
    # about 160 pixels wide. The guard still refuses a selector that matches
    # nothing, which has no box at all.
    shot.capture(
        f"{name}-{frontend}",
        element=anonymous_page.locator(STORY_ROOT),
        minimum=(120, 120),
    )

"""Capture polls as visitors and editors see them in the example content.

Each capture is written twice, once per frontend, as ``<name>-volto.png`` and
``<name>-aurora.png``; ``compose.py`` then places the two side by side. The
pages here are the live pages of the two sites, with the same polls. The
states the example content does not have are in ``test_stories.py``.

Every script only reads: the add form is photographed and left without saving,
and nobody votes.
"""

import pytest

from .conftest import AURORA, VOLTO

#: The example content's polls, in both sites.
FAVORITE_SHIP = "/all-polls/favorite-ship"
AWAY_TEAM = "/all-polls/away-team"
CHOOSE_A_CAPTAIN = "/all-polls/choose-a-captain"

#: The add form of a poll, inside the example content's folder of polls.
ADD_POLL = "/all-polls/add?type=collective.polls.poll"

#: The add form itself; a bare ``form`` would match the header's search box.
ADD_FORM = "#page-add .ui.raised.segments"

#: Each frontend, with the element that shows its poll is ready to photograph.
#: The Volto and Aurora markup differ where the results are drawn.
FRONTENDS = [
    pytest.param("volto", VOLTO, ".poll-results-pie", id="volto"),
    pytest.param("aurora", AURORA, ".poll-block .poll", id="aurora"),
]


#: What shows a closed poll's results, inside its view, per frontend.
RESULTS = {"volto": ".poll-results-pie", "aurora": "table"}


def _open_tab(page, title: str) -> None:
    """Switch the add form to one of its fieldset tabs.

    :param page: The page showing the add form.
    :param title: The tab's title.
    """
    page.locator(".menu .item").filter(has_text=title).first.click()


@pytest.mark.parametrize(("frontend", "base", "ready"), FRONTENDS)
def test_home_poll_blocks(frontend, base, ready, anonymous_page, shot) -> None:
    """The home page: its Poll blocks, as a visitor sees them.

    :param frontend: ``volto`` or ``aurora``, for the file name.
    :param base: The frontend's address.
    :param ready: An element that shows the poll blocks have loaded.
    """
    anonymous_page.goto(base)
    anonymous_page.wait_for_selector(ready, state="attached")
    shot.capture(f"home-poll-blocks-{frontend}")


@pytest.mark.parametrize(("frontend", "base", "ready"), FRONTENDS)
def test_poll_voting(frontend, base, ready, anonymous_page, shot) -> None:
    """An open single choice poll's page: the choices and the vote button.

    :param frontend: ``volto`` or ``aurora``, for the file name.
    :param base: The frontend's address.
    :param ready: Unused here: the page is ready when its choices are.
    """
    anonymous_page.goto(f"{base}{FAVORITE_SHIP}")
    anonymous_page.wait_for_selector(".poll-view input[type=radio]", state="attached")
    shot.capture(
        f"poll-voting-{frontend}", element=anonymous_page.locator(".poll-view")
    )


@pytest.mark.parametrize(("frontend", "base", "ready"), FRONTENDS)
def test_poll_multiple_choice(frontend, base, ready, anonymous_page, shot) -> None:
    """A multiple choice poll's page, with its checkboxes.

    :param frontend: ``volto`` or ``aurora``, for the file name.
    :param base: The frontend's address.
    :param ready: Unused here: the page is ready when its choices are.
    """
    anonymous_page.goto(f"{base}{AWAY_TEAM}")
    anonymous_page.wait_for_selector(
        ".poll-view input[type=checkbox]", state="attached"
    )
    shot.capture(
        f"poll-multiple-choice-{frontend}", element=anonymous_page.locator(".poll-view")
    )


@pytest.mark.parametrize(("frontend", "base", "ready"), FRONTENDS)
def test_poll_closed_results(frontend, base, ready, anonymous_page, shot) -> None:
    """A closed poll's final results, which every visitor sees.

    :param frontend: ``volto`` or ``aurora``, for the file name.
    :param base: The frontend's address.
    :param ready: An element that shows the results have loaded.
    """
    anonymous_page.goto(f"{base}{CHOOSE_A_CAPTAIN}")
    anonymous_page.wait_for_selector(
        f".poll-view {RESULTS[frontend]}", state="attached"
    )
    shot.capture(
        f"poll-closed-results-{frontend}", element=anonymous_page.locator(".poll-view")
    )


def test_poll_add_results(page_as_admin, shot) -> None:
    """The Results tab of the add form. Volto only: Aurora has no add form."""
    page_as_admin.goto(f"{VOLTO}{ADD_POLL}")
    _open_tab(page_as_admin, "Results")
    page_as_admin.wait_for_selector("text=Show partial results")
    shot.capture("poll-add-results", element=page_as_admin.locator(ADD_FORM))

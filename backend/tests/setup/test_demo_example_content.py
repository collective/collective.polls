"""The ``volto`` and ``aurora`` profiles import the example content."""

from plone import api
from plone.exportimport.importers.base import BaseImporter

import pytest


@pytest.mark.parametrize(
    "profile", ["profile-demo:volto", "profile-demo:aurora"]
)
class TestExampleContent:
    @pytest.fixture(autouse=True)
    def _setup(self, portal, setup_tool, monkeypatch, profile: str) -> None:
        self.portal = portal
        # The importers commit along the way, which would leak the example
        # content into the layer, and from there into every later test.
        monkeypatch.setattr(BaseImporter, "intermediate_commits", False)
        with api.env.adopt_roles(["Manager"]):
            setup_tool.runAllImportStepsFromProfile(profile)

    @pytest.mark.parametrize(
        "path,portal_type",
        [
            ("all-polls", "Document"),
            ("all-polls/away-team", "collective.polls.poll"),
            ("images", "Document"),
            ("images/plone-foundation.png", "Image"),
        ],
    )
    def test_example_content(self, path: str, portal_type: str):
        """The example content exists after applying the profile."""
        content = self.portal.unrestrictedTraverse(path)
        assert content.portal_type == portal_type

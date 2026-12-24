"""The site that the acceptance tests of the Volto and Aurora apps run on."""

from plone.base.utils import get_installer
from typing import Any

import pytest


@pytest.mark.parametrize("package", ["plone.volto", "collective.polls"])
def test_package_installed(acceptance: dict[str, Any], package: str) -> None:
    """The site is a Volto site with the add-on installed."""
    portal = acceptance["portal"]
    installer = get_installer(portal, acceptance["request"])
    assert installer.is_product_installed(package) is True


def test_documents_have_blocks(acceptance: dict[str, Any]) -> None:
    """Volto's profile gives pages blocks, as on a real Volto site."""
    portal = acceptance["portal"]
    assert "volto.blocks" in portal.portal_types["Document"].behaviors


def test_virtual_hosting(acceptance: dict[str, Any]) -> None:
    """The frontends' proxy rewrites URLs through the virtual host monster."""
    assert "virtual_hosting" in acceptance["app"].objectIds()

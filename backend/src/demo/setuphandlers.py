"""Import the example content of the demo's frontend profiles."""

from demo import logger
from pathlib import Path
from plone import api

# plone-stubs does not cover plone.exportimport.importers yet.
from plone.exportimport import importers  # type: ignore[attr-defined]
from Products.GenericSetup.tool import SetupTool
from zope.globalrequest import getRequest
from zope.globalrequest import setRequest


PROFILES = Path(__file__).parent / "profiles"


def import_example_content(profile: str) -> None:
    """Import the content of a profile's ``examplecontent`` folder.

    :param profile: The name of the profile folder, ``volto`` or ``aurora``.
    """
    portal = api.portal.get()
    # The importer takes the request from the global one, which a test layer
    # does not set up: it is the portal's request then.
    if getRequest() is None:
        setRequest(portal.REQUEST)
    importer = importers.get_importer(portal)
    folder = PROFILES / profile / "examplecontent"
    for line in importer.import_site(folder):
        logger.info(line)


def create_volto_example_content(portal_setup: SetupTool) -> None:
    """Import the example content of the ``volto`` profile.

    :param portal_setup: The setup tool that applies the profile.
    """
    import_example_content("volto")


def create_aurora_example_content(portal_setup: SetupTool) -> None:
    """Import the example content of the ``aurora`` profile.

    :param portal_setup: The setup tool that applies the profile.
    """
    import_example_content("aurora")

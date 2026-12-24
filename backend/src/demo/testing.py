"""Test layers of the demo site, and the acceptance site of the frontends."""

from OFS.Application import AppInitializer
from plone.app.contenttypes.testing import PLONE_APP_CONTENTTYPES_FIXTURE
from plone.app.robotframework.testing import REMOTE_LIBRARY_BUNDLE_FIXTURE
from plone.app.testing import applyProfile
from plone.app.testing import FunctionalTesting
from plone.app.testing import IntegrationTesting
from plone.app.testing import PloneSandboxLayer
from plone.testing.zope import WSGI_SERVER_FIXTURE
from typing import Any

import demo


class Layer(PloneSandboxLayer):
    defaultBases = (PLONE_APP_CONTENTTYPES_FIXTURE,)

    def setUpZope(self, app: Any, configurationContext: Any) -> None:
        # Load any other ZCML that is required for your tests.
        # The z3c.autoinclude feature is disabled in the Plone fixture base
        # layer.
        import plone.restapi

        self.loadZCML(package=plone.restapi)
        self.loadZCML(package=demo)

    def setUpPloneSite(self, portal: Any) -> None:
        applyProfile(portal, "demo:default")


FIXTURE = Layer()

INTEGRATION_TESTING = IntegrationTesting(
    bases=(FIXTURE,),
    name="DemoLayer:IntegrationTesting",
)


FUNCTIONAL_TESTING = FunctionalTesting(
    bases=(FIXTURE, WSGI_SERVER_FIXTURE),
    name="DemoLayer:FunctionalTesting",
)


class AcceptanceLayer(PloneSandboxLayer):
    """Site used by the acceptance tests of one frontend.

    It is a Volto site, with blocks, and collective.polls installed, with the
    example content of the frontend. The frontends run in seamless mode, as in
    production, so the test Zope needs a virtual host monster.
    """

    defaultBases = (FIXTURE,)
    #: The example-content profile of the frontend: ``volto`` or ``aurora``.
    frontend = "volto"

    def setUpZope(self, app: Any, configurationContext: Any) -> None:
        """Add the virtual host monster that the frontends' proxy relies on.

        :param app: The Zope application root.
        :param configurationContext: The ZCML configuration context.
        """
        AppInitializer(app).install_virtual_hosting()

    def setUpPloneSite(self, portal: Any) -> None:
        """Apply Volto's profile, then the example content of the frontend.

        :param portal: The Plone site.
        """
        applyProfile(portal, "plone.volto:default")
        applyProfile(portal, f"demo:{self.frontend}")


class VoltoAcceptanceLayer(AcceptanceLayer):
    """The acceptance site of the Volto app."""

    frontend = "volto"


class AuroraAcceptanceLayer(AcceptanceLayer):
    """The acceptance site of the Aurora app."""

    frontend = "aurora"


VOLTO_ACCEPTANCE_FIXTURE = VoltoAcceptanceLayer()
AURORA_ACCEPTANCE_FIXTURE = AuroraAcceptanceLayer()

# The Volto acceptance site without the servers, so pytest checks what the
# layer sets up (tests/acceptance).
ACCEPTANCE_INTEGRATION_TESTING = IntegrationTesting(
    bases=(VOLTO_ACCEPTANCE_FIXTURE,),
    name="DemoLayer:AcceptanceIntegrationTesting",
)

# Not listed in the pytest fixtures (tests/conftest.py): only the robot server
# loads them, and the settings its tests change must not reach the other tests.
VOLTO_ACCEPTANCE_TESTING = FunctionalTesting(
    bases=(
        VOLTO_ACCEPTANCE_FIXTURE,
        REMOTE_LIBRARY_BUNDLE_FIXTURE,
        WSGI_SERVER_FIXTURE,
    ),
    name="DemoLayer:VoltoAcceptanceTesting",
)

AURORA_ACCEPTANCE_TESTING = FunctionalTesting(
    bases=(
        AURORA_ACCEPTANCE_FIXTURE,
        REMOTE_LIBRARY_BUNDLE_FIXTURE,
        WSGI_SERVER_FIXTURE,
    ),
    name="DemoLayer:AuroraAcceptanceTesting",
)

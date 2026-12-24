from demo.testing import FUNCTIONAL_TESTING
from demo.testing import INTEGRATION_TESTING
from pytest_plone import fixtures_factory


pytest_plugins = ["pytest_plone"]


# ACCEPTANCE_TESTING is left out on purpose: only the robot server loads it.
globals().update(
    fixtures_factory((
        (FUNCTIONAL_TESTING, "functional"),
        (INTEGRATION_TESTING, "integration"),
    ))
)

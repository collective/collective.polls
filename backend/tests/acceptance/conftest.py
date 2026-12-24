from demo.testing import ACCEPTANCE_INTEGRATION_TESTING
from pytest_plone import fixtures_factory


# Set up only for these tests, and torn down after them: the settings the
# acceptance site applies must not reach the other tests.
globals().update(
    fixtures_factory(
        ((ACCEPTANCE_INTEGRATION_TESTING, "acceptance"),), keep_session=False
    )
)

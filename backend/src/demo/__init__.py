"""Demo project of collective.polls: a Plone site to develop and try the polls.

The site has two example-content profiles, ``volto`` and ``aurora``, one for
each frontend. Neither is shipped in the public packages.
"""

from zope.i18nmessageid import MessageFactory

import logging


__version__ = "1.0.0a0"

PACKAGE_NAME = "demo"

_ = MessageFactory(PACKAGE_NAME)

logger = logging.getLogger(PACKAGE_NAME)

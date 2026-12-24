import type { ConfigType } from '@plone/registry';
import { LATEST_ROUTE, POLL_ROUTE, VOTE_ROUTE } from '../constants';

/**
 * The resource routes the poll calls from the browser. They use the Plone
 * client of the request, so the browser never calls the REST API itself.
 * Resources take a single `@`: Aurora doesn't load the content for them.
 */
export default function install(config: ConfigType) {
  config.registerRoute({
    type: 'prefix',
    path: POLL_ROUTE,
    children: [
      {
        type: 'route',
        path: '*',
        file: '@plone-collective/aurora-polls/routes/poll.ts',
      },
    ],
  });
  config.registerRoute({
    type: 'prefix',
    path: VOTE_ROUTE,
    children: [
      {
        type: 'route',
        path: '*',
        file: '@plone-collective/aurora-polls/routes/vote.ts',
      },
    ],
  });
  config.registerRoute({
    type: 'route',
    path: LATEST_ROUTE,
    file: '@plone-collective/aurora-polls/routes/latest.ts',
    options: { id: 'poll-latest' },
  });
  return config;
}

/**
 * Values of the Aurora add-on: the names it registers things under, and the
 * values it shares with the Volto add-on and the backend.
 * @module constants
 */

export { POLL_TYPE } from '@plone-collective/polls';

/** The block the poll is registered and stored under, as in Volto. */
export const POLL_BLOCK = 'poll';

/** The widget the backend asks for on a poll's `options` field. */
export const OPTIONS_WIDGET = 'poll_options';

/** The name the poll component is registered under, as in Volto. */
export const POLL_COMPONENT = 'Poll';

/**
 * The name the graph of a poll's results is registered under, with the graph
 * type as dependency, as in Volto.
 */
export const GRAPH_COMPONENT = 'PollResultsGraph';

/** The resource routes the browser calls: the state of a poll, its vote and the newest poll. */
export const POLL_ROUTE = '@poll';
export const VOTE_ROUTE = '@vote';
export const LATEST_ROUTE = '@poll-latest';

/**
 * The browser's side of the poll API. The browser never calls the Plone REST
 * API: it calls the resource routes of this add-on (see `config/routes.ts`),
 * which use the Plone client of the request, with the user's credentials.
 * @module helpers/api
 */

import type { PollError, PollState } from '@plone-collective/polls';
import { LATEST_ROUTE, POLL_ROUTE, VOTE_ROUTE } from '../constants';
import { pollPath } from './url';

/** The newest poll a search found: its path and title, or `null`. */
export interface LatestPoll {
  path: string;
  title: string;
}

/** The route that answers the state of a poll for the current user. */
export const pollUrl = (path: string) => `/${POLL_ROUTE}${pollPath(path)}`;

/** The route that records a vote in a poll. */
export const voteUrl = (path: string) => `/${VOTE_ROUTE}${pollPath(path)}`;

/**
 * The route that finds the newest poll of a state, below the navigation root
 * of the content at `context`.
 */
export const latestUrl = (context: string, state: 'open' | 'closed') =>
  `/${LATEST_ROUTE}?${new URLSearchParams({ context: pollPath(context), state })}`;

/** Why a request failed: the status, and the `type` of the error body. */
export async function failure(response: Response): Promise<PollError> {
  const body = (await response.json().catch(() => ({}))) as {
    type?: string;
    message?: string;
  };
  return {
    status: response.status,
    type: body.type,
    message: body.message,
  };
}

const JSON_HEADERS = { Accept: 'application/json' };

/** The state of a poll for the current user. */
export async function fetchPollState(
  path: string,
  signal?: AbortSignal,
): Promise<PollState> {
  const response = await fetch(pollUrl(path), {
    credentials: 'include',
    headers: JSON_HEADERS,
    signal,
  });
  if (!response.ok) throw await failure(response);
  return (await response.json()) as PollState;
}

/** Vote in a poll. The answer is the new state of the poll. */
export async function postVote(
  path: string,
  optionIds: number[],
  signal?: AbortSignal,
): Promise<PollState> {
  const response = await fetch(voteUrl(path), {
    method: 'POST',
    credentials: 'include',
    headers: { ...JSON_HEADERS, 'Content-Type': 'application/json' },
    body: JSON.stringify({ option_ids: optionIds }),
    signal,
  });
  if (!response.ok) throw await failure(response);
  return (await response.json()) as PollState;
}

/** The newest poll of a state below the navigation root, or `null` when there is none. */
export async function fetchLatestPoll(
  context: string,
  state: 'open' | 'closed',
  signal?: AbortSignal,
): Promise<LatestPoll | null> {
  const response = await fetch(latestUrl(context, state), {
    credentials: 'include',
    headers: JSON_HEADERS,
    signal,
  });
  if (!response.ok) throw await failure(response);
  return (await response.json()) as LatestPoll | null;
}

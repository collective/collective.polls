/**
 * The state of one poll, and voting in it.
 * @module hooks/usePoll
 */

import { useCallback, useEffect, useState } from 'react';
import {
  hasVotedCookie,
  type PollError,
  type PollState,
} from '@plone-collective/polls';
import { fetchPollState, postVote } from '../helpers/api';

export interface UsePollResult {
  poll: PollState | null;
  loaded: boolean;
  error: PollError | null;
  /** Vote for options; resolves once the vote is answered either way. */
  vote: (optionIds: number[]) => Promise<void>;
  voting: boolean;
  voteError: PollError | null;
  /** From the backend for members, from the cookie for anonymous visitors. */
  hasVoted: boolean;
  /** Open and not expired, the user may vote, and has not voted yet. */
  canVoteNow: boolean;
}

interface Loaded {
  poll: PollState | null;
  error: PollError | null;
  loaded: boolean;
}

/**
 * Fetch a poll and expose its state.
 *
 * The fetch happens in an effect, never while rendering on the server: the
 * answer depends on who asks, and on a cookie only the browser has.
 *
 * @param path The poll's path, relative to the site; empty for none.
 */
export function usePoll(path: string): UsePollResult {
  const [loaded, setLoaded] = useState<Loaded>({
    poll: null,
    error: null,
    loaded: false,
  });
  const [voting, setVoting] = useState(false);
  const [voteError, setVoteError] = useState<PollError | null>(null);
  const [cookieVoted, setCookieVoted] = useState(false);
  const { poll } = loaded;

  useEffect(() => {
    if (!path) return undefined;
    const controller = new AbortController();
    setLoaded({ poll: null, error: null, loaded: false });
    fetchPollState(path, controller.signal).then(
      (found) => setLoaded({ poll: found, error: null, loaded: true }),
      (error: PollError) => {
        if (controller.signal.aborted) return;
        setLoaded({ poll: null, error, loaded: true });
      },
    );
    return () => controller.abort();
  }, [path]);

  // Read again whenever the poll changes: a vote sets the cookie.
  useEffect(() => {
    setCookieVoted(poll ? hasVotedCookie(poll.uid) : false);
  }, [poll]);

  const vote = useCallback(
    async (optionIds: number[]) => {
      setVoting(true);
      setVoteError(null);
      try {
        const found = await postVote(path, optionIds);
        setLoaded({ poll: found, error: null, loaded: true });
      } catch (error) {
        setVoteError(error as PollError);
      } finally {
        setVoting(false);
      }
    },
    [path],
  );

  const hasVoted =
    typeof poll?.has_voted === 'boolean' ? poll.has_voted : cookieVoted;
  const canVoteNow = Boolean(
    poll &&
    poll.can_vote &&
    !hasVoted &&
    poll.state === 'open' &&
    !poll.expired,
  );

  return {
    poll,
    loaded: loaded.loaded,
    error: loaded.error,
    vote,
    voting,
    voteError,
    hasVoted,
    canVoteNow,
  };
}

export default usePoll;

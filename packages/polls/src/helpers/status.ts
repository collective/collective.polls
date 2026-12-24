/**
 * What a poll shows about its state: its messages, and when voting has ended.
 * The same rules in both frontends, so a poll says the same thing in each.
 * @module helpers/status
 */

import type { PollError, PollState } from '../types/poll';

/** Every message a poll can show. */
export type PollStatusKind =
  | 'thanks'
  | 'closed'
  | 'notOpen'
  | 'alreadyVoted'
  | 'notAllowed'
  | 'anonymousBlocked'
  | 'voteFailed'
  | 'unavailable'
  | 'resultsAfterVote'
  | 'resultsWhenClosed';

/**
 * Whether voting in a poll has ended: it is closed, or past its closing date.
 *
 * @param poll The poll's state.
 */
export function votingEnded(poll: PollState): boolean {
  return poll.state === 'closed' || (poll.state === 'open' && poll.expired);
}

/**
 * Which messages a poll shows.
 *
 * @param poll The poll's state.
 * @param hasVoted The user has voted, by the backend or the cookie.
 * @param justVoted The user voted on this page, and the vote went through.
 * @param voteError Why the last vote failed, if it did.
 */
export function statusKinds(
  poll: PollState,
  hasVoted: boolean,
  justVoted: boolean,
  voteError: PollError | null = null,
): PollStatusKind[] {
  const kinds: PollStatusKind[] = [];
  // A vote refused because the closing date passed after the poll was
  // fetched: the poll is closed, which says it all.
  const refusedAsClosed = voteError?.type === 'PollClosed';
  const ended = votingEnded(poll) || refusedAsClosed;
  if (voteError) {
    if (!refusedAsClosed)
      kinds.push(
        voteError.type === 'AlreadyVoted' ? 'alreadyVoted' : 'voteFailed',
      );
  } else if (justVoted) {
    kinds.push('thanks');
  } else if (hasVoted && !ended && poll.state === 'open') {
    kinds.push('alreadyVoted');
  }
  if (ended) kinds.push('closed');
  if (poll.state === 'private' || poll.state === 'pending')
    kinds.push('notOpen');
  if (poll.state === 'open' && !ended && !poll.can_vote && !hasVoted)
    kinds.push('notAllowed');
  if (poll.anonymous_blocked) kinds.push('anonymousBlocked');
  return kinds;
}

/**
 * Which messages a poll shows when it displays only its results.
 *
 * @param poll The poll's state.
 * @param shown The results are on display.
 */
export function resultsStatusKinds(
  poll: PollState,
  shown: boolean,
): PollStatusKind[] {
  if (votingEnded(poll)) return ['closed'];
  if (poll.state === 'private' || poll.state === 'pending') return ['notOpen'];
  if (shown) return [];
  return [
    poll.show_results === 'after_vote'
      ? 'resultsAfterVote'
      : 'resultsWhenClosed',
  ];
}

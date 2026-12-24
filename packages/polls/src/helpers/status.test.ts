import { describe, expect, it } from 'vitest';
import { resultsStatusKinds, statusKinds, votingEnded } from './status';
import type { PollState } from '../types/poll';

const base: PollState = {
  '@id': 'http://localhost/news/poll',
  uid: 'abc',
  state: 'open',
  allow_anonymous: false,
  anonymous_blocked: false,
  show_results: 'after_vote',
  results_graph: 'bar',
  options: [
    { option_id: 0, description: 'Yes' },
    { option_id: 1, description: 'No' },
  ],
  max_choices: 1,
  legend: null,
  shuffle_options: false,
  close_date: null,
  expired: false,
  can_vote: true,
  has_voted: false,
  total_votes: null,
  results: null,
};

describe('votingEnded', () => {
  it('ends when the poll is closed, or open past its closing date', () => {
    expect(votingEnded({ ...base, state: 'closed' })).toBe(true);
    expect(votingEnded({ ...base, expired: true })).toBe(true);
    expect(votingEnded(base)).toBe(false);
  });
});

describe('statusKinds', () => {
  it('says thanks right after a vote', () => {
    expect(statusKinds(base, true, true)).toEqual(['thanks']);
  });

  it('says the poll is closed once voting has ended', () => {
    expect(statusKinds({ ...base, state: 'closed' }, false, false)).toEqual([
      'closed',
    ]);
  });

  it('says the poll is not open yet, in a private or pending state', () => {
    expect(statusKinds({ ...base, state: 'private' }, false, false)).toEqual([
      'notOpen',
    ]);
  });

  it('says a refused vote failed, or was already cast', () => {
    expect(
      statusKinds(base, false, false, { type: 'AlreadyVoted', status: 403 }),
    ).toEqual(['alreadyVoted']);
    expect(statusKinds(base, false, false, { status: 500 })).toEqual([
      'voteFailed',
    ]);
  });

  it('does not show a failed vote as failed when the poll closed meanwhile', () => {
    expect(
      statusKinds({ ...base, state: 'closed' }, false, false, {
        type: 'PollClosed',
      }),
    ).toEqual(['closed']);
  });

  it('says a member who may not vote is not authorized', () => {
    expect(statusKinds({ ...base, can_vote: false }, false, false)).toEqual([
      'notAllowed',
    ]);
  });
});

describe('resultsStatusKinds', () => {
  it('says when the results will show', () => {
    expect(resultsStatusKinds(base, false)).toEqual(['resultsAfterVote']);
    expect(
      resultsStatusKinds({ ...base, show_results: 'never' }, false),
    ).toEqual(['resultsWhenClosed']);
  });

  it('shows nothing while the results are on display', () => {
    expect(resultsStatusKinds(base, true)).toEqual([]);
  });
});

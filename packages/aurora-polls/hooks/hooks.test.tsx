import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { usePoll } from './usePoll';
import { useLatestPoll } from './useLatestPoll';
import { useOptionOrder } from './useOptionOrder';
import type { PollState } from '@plone-collective/polls';

const poll: PollState = {
  '@id': 'http://localhost/news/poll',
  uid: 'uid-2',
  state: 'open',
  allow_anonymous: false,
  anonymous_blocked: false,
  show_results: 'after_vote',
  results_graph: 'bar',
  options: [{ option_id: 0, description: 'Yes' }],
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

const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

describe('usePoll', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.cookie = 'collective.poll.uid-2=; max-age=0; path=/';
  });

  it('loads the poll and tells when the visitor can vote', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => reply(poll)),
    );
    const { result } = renderHook(() => usePoll('/news/poll'));
    await waitFor(() => expect(result.current.loaded).toBe(true));
    expect(result.current.canVoteNow).toBe(true);
    expect(result.current.error).toBeNull();
  });

  it('keeps the error of a poll that cannot be loaded', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => reply({ type: 'NotFound' }, 404)),
    );
    const { result } = renderHook(() => usePoll('/news/missing'));
    await waitFor(() =>
      expect(result.current.error).toEqual({
        status: 404,
        type: 'NotFound',
        message: undefined,
      }),
    );
    expect(result.current.poll).toBeNull();
  });

  it('votes, and takes the answer as the new state', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(reply(poll))
      .mockResolvedValueOnce(reply({ ...poll, has_voted: true }));
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => usePoll('/news/poll'));
    await waitFor(() => expect(result.current.loaded).toBe(true));
    await act(async () => {
      await result.current.vote([0]);
    });
    expect(result.current.hasVoted).toBe(true);
    expect(result.current.canVoteNow).toBe(false);
  });

  it('keeps the error of a vote that failed', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(reply(poll))
      .mockResolvedValueOnce(reply({ type: 'AlreadyVoted' }, 403));
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => usePoll('/news/poll'));
    await waitFor(() => expect(result.current.loaded).toBe(true));
    await act(async () => {
      await result.current.vote([0]);
    });
    expect(result.current.voteError?.type).toBe('AlreadyVoted');
    expect(result.current.voting).toBe(false);
  });

  it('reads that the visitor voted from the cookie when the answer has no verdict', async () => {
    document.cookie = 'collective.poll.uid-2=yes; path=/';
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => reply({ ...poll, has_voted: null })),
    );
    const { result } = renderHook(() => usePoll('/news/poll'));
    await waitFor(() => expect(result.current.loaded).toBe(true));
    expect(result.current.hasVoted).toBe(true);
  });

  it('does nothing without a path', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => usePoll(''));
    expect(result.current.loaded).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('useLatestPoll', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('finds the newest open poll', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => reply({ path: '/news/poll', title: 'Q' })),
    );
    const { result } = renderHook(() => useLatestPoll('', false, true));
    await waitFor(() => expect(result.current.loaded).toBe(true));
    expect(result.current).toEqual({
      path: '/news/poll',
      title: 'Q',
      loaded: true,
    });
  });

  it('falls back to the newest closed poll when asked to', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(reply(null))
      .mockResolvedValueOnce(reply({ path: '/news/old', title: 'Old' }));
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => useLatestPoll('', true, true));
    await waitFor(() => expect(result.current.path).toBe('/news/old'));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('finds nothing without a search', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => useLatestPoll('', false, false));
    expect(result.current).toEqual({ path: null, title: null, loaded: false });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('says there is no poll when the search fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => reply(null, 502)),
    );
    const { result } = renderHook(() => useLatestPoll('', false, true));
    await waitFor(() => expect(result.current.loaded).toBe(true));
    expect(result.current.path).toBeNull();
  });
});

describe('useOptionOrder', () => {
  const options = [
    { option_id: 0, description: 'A' },
    { option_id: 1, description: 'B' },
    { option_id: 2, description: 'C' },
  ];

  it('keeps the order of the poll when it does not shuffle', () => {
    const { result } = renderHook(() => useOptionOrder(options, false));
    expect(result.current).toEqual(options);
  });

  it('shuffles the options of a poll that asks for it, keeping all of them', async () => {
    const { result } = renderHook(() => useOptionOrder(options, true));
    await waitFor(() => expect(result.current).not.toBe(options));
    expect([...result.current].map((o) => o.option_id).sort()).toEqual([
      0, 1, 2,
    ]);
  });
});

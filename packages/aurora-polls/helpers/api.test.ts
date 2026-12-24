import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  failure,
  fetchLatestPoll,
  fetchPollState,
  latestUrl,
  pollUrl,
  postVote,
  voteUrl,
} from './api';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

describe('routes of the browser', () => {
  it('names the resource routes after the poll path', () => {
    expect(pollUrl('/news/poll')).toBe('/@poll/news/poll');
    expect(voteUrl('http://x/news/poll/@poll')).toBe('/@vote/news/poll');
    expect(latestUrl('', 'open')).toBe('/@poll-latest?context=&state=open');
  });
});

describe('the API calls', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fetches the state of a poll with the credentials of the visitor', async () => {
    const fetchMock = vi.fn(async () => json({ state: 'open' }));
    vi.stubGlobal('fetch', fetchMock);
    await expect(fetchPollState('/news/poll')).resolves.toEqual({
      state: 'open',
    });
    expect(fetchMock).toHaveBeenCalledWith(
      '/@poll/news/poll',
      expect.objectContaining({ credentials: 'include' }),
    );
  });

  it('posts the chosen options as JSON', async () => {
    const fetchMock = vi.fn(async () =>
      json({ state: 'open', has_voted: true }),
    );
    vi.stubGlobal('fetch', fetchMock);
    await postVote('/news/poll', [1, 2]);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe('/@vote/news/poll');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({ option_ids: [1, 2] });
  });

  it('rejects with the status and the type of the error body', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => json({ type: 'AlreadyVoted' }, 403)),
    );
    await expect(postVote('/news/poll', [0])).rejects.toEqual({
      status: 403,
      type: 'AlreadyVoted',
      message: undefined,
    });
  });

  it('keeps going when an error body is not JSON', async () => {
    const response = new Response('<html>', { status: 500 });
    await expect(failure(response)).resolves.toEqual({
      status: 500,
      type: undefined,
      message: undefined,
    });
  });

  it('gives the newest poll, or null', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => json({ path: '/news/poll', title: 'Q' })),
    );
    await expect(fetchLatestPoll('', 'open')).resolves.toEqual({
      path: '/news/poll',
      title: 'Q',
    });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => json(null)),
    );
    await expect(fetchLatestPoll('', 'open')).resolves.toBeNull();
  });
});

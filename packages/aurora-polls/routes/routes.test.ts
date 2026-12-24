import { afterEach, describe, expect, it, vi } from 'vitest';
import { RouterContextProvider } from 'react-router';
import { ploneClientContext } from '@plone/aurora/app/middleware.server';
import { loader as pollLoader } from './poll';
import { action as voteAction } from './vote';
import { loader as latestLoader } from './latest';
import { contentPath } from './backend';

// The root middleware of the app sets the client; here, a fake one.
vi.mock('@plone/aurora/app/middleware.server', async () => {
  const { createContext } = await import('react-router');
  return { ploneClientContext: createContext() };
});

const API = 'http://backend/plone';

const contextWith = () => {
  const context = new RouterContextProvider();
  context.set(ploneClientContext, {
    config: { apiPath: API, token: 'abc' },
  } as never);
  return context;
};

const args = (request: Request, splat?: string) =>
  ({
    request,
    context: contextWith(),
    params: { '*': splat },
  }) as never;

describe('contentPath', () => {
  it.each([
    [undefined, ''],
    ['news/poll', '/news/poll'],
    ['news/poll/', '/news/poll'],
  ])('accepts %s', (splat, expected) => {
    expect(contentPath(splat)).toBe(expected);
  });

  it.each(['news/../secret', 'news/@poll', 'news/a b', 'news/a?b'])(
    'refuses %s',
    (splat) => {
      expect(contentPath(splat)).toBeNull();
    },
  );
});

describe('the poll route', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('answers the state of the poll from the backend, with the credentials', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response('{"state":"open"}', {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const response = await pollLoader(
      args(new Request('http://front/@poll/news/poll'), 'news/poll'),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('private, no-store');
    expect(await response.json()).toEqual({ state: 'open' });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe(`${API}/news/poll/@poll`);
    expect((init.headers as Headers).get('Authorization')).toBe('Bearer abc');
  });

  it('refuses paths that are not content', async () => {
    const response = await pollLoader(
      args(new Request('http://front/@poll/x'), 'x/@poll'),
    );
    expect(response.status).toBe(404);
  });
});

describe('the vote route', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('posts the vote, and passes on the cookie it sets', async () => {
    const upstream = new Response('{"state":"open","has_voted":true}', {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
    upstream.headers.append('Set-Cookie', 'collective.poll.uid=yes; Path=/');
    const fetchMock = vi.fn(async () => upstream);
    vi.stubGlobal('fetch', fetchMock);
    const request = new Request('http://front/@vote/news/poll', {
      method: 'POST',
      body: '{"option_ids":[0]}',
    });
    const response = await voteAction(args(request, 'news/poll'));
    expect(response.status).toBe(200);
    expect(response.headers.get('Set-Cookie')).toContain(
      'collective.poll.uid=yes',
    );
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe(`${API}/news/poll/@vote`);
    expect(init.body).toBe('{"option_ids":[0]}');
  });

  it('only accepts POST', async () => {
    const response = await voteAction(
      args(new Request('http://front/@vote/news/poll'), 'news/poll'),
    );
    expect(response.status).toBe(405);
    expect(response.headers.get('Allow')).toBe('POST');
  });
});

describe('the latest poll route', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const json = (body: unknown) =>
    new Response(JSON.stringify(body), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  it('finds the newest open poll and gives its app path and title', async () => {
    const fetchMock = vi.fn(async (url: string) =>
      url.includes('@navroot')
        ? json({ '@id': API })
        : json({ items: [{ '@id': `${API}/news/poll`, title: 'Q' }] }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const response = await latestLoader({
      request: new Request('http://front/@poll-latest?context=&state=open'),
      context: contextWith(),
    } as never);
    expect(await response.json()).toEqual({ path: '/news/poll', title: 'Q' });
    const [url] = fetchMock.mock.calls[1] as unknown as [string];
    expect(url).toContain(`${API}/@search?`);
    expect(url).toContain('review_state=open');
  });

  it('searches from the navigation root of the given content', async () => {
    const fetchMock = vi.fn(async (url: string) =>
      url.includes('@navroot')
        ? json({ '@id': `${API}/news` })
        : json({ items: [] }),
    );
    vi.stubGlobal('fetch', fetchMock);
    await latestLoader({
      request: new Request(
        'http://front/@poll-latest?context=/news/article&state=open',
      ),
      context: contextWith(),
    } as never);
    const urls = fetchMock.mock.calls.map(
      (call) => (call as unknown as [string])[0],
    );
    expect(urls[0]).toBe(`${API}/news/article/@navroot`);
    expect(urls[1]).toContain(`${API}/news/@search?`);
  });

  it('gives null when there is no poll', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response('{"items":[]}', {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          }),
      ),
    );
    const response = await latestLoader({
      request: new Request('http://front/@poll-latest?context=&state=closed'),
      context: contextWith(),
    } as never);
    expect(await response.json()).toBeNull();
  });

  it('refuses a state it does not search for', async () => {
    const response = await latestLoader({
      request: new Request('http://front/@poll-latest?context=&state=private'),
      context: contextWith(),
    } as never);
    expect(response.status).toBe(400);
  });

  it('reports a failed search as a bad gateway', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status: 500 })),
    );
    const response = await latestLoader({
      request: new Request('http://front/@poll-latest?context=&state=open'),
      context: contextWith(),
    } as never);
    expect(response.status).toBe(502);
  });
});

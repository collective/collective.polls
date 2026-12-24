import { RouterContextProvider, type LoaderFunctionArgs } from 'react-router';
import { ploneClientContext } from '@plone/aurora/app/middleware.server';
import { POLL_TYPE } from '@plone-collective/polls';
import { contentPath } from './backend';

/** The states a search for the newest poll can look for. */
const STATES = ['open', 'closed'];

/**
 * The navigation root of a content item, as `@navroot` gives it, or the site
 * root when the item has none. The same rule as the Volto add-on's.
 */
async function navigationRoot(
  cli: { config: { apiPath: string; token?: string } },
  path: string,
  signal: AbortSignal,
): Promise<string> {
  const headers = new Headers({ Accept: 'application/json' });
  if (cli.config.token)
    headers.set('Authorization', `Bearer ${cli.config.token}`);
  const response = await fetch(`${cli.config.apiPath}${path}/@navroot`, {
    headers,
    signal,
  });
  if (!response.ok) {
    await response.body?.cancel();
    return '';
  }
  const navroot = (await response.json()) as { '@id'?: string };
  const id = navroot['@id'] ?? '';
  const flat = id.startsWith(cli.config.apiPath)
    ? id.slice(cli.config.apiPath.length)
    : '';
  return contentPath(flat.replace(/^\/+/, '')) ?? '';
}

/**
 * `/@poll-latest?context=<content path>&state=open|closed`: the newest poll of
 * a state below the navigation root of the content, as `{ path, title }`, or
 * `null` when there is none. Searching from the navigation root is what the
 * Volto block does.
 */
export async function loader({
  request,
  context,
}: LoaderFunctionArgs<RouterContextProvider>) {
  const url = new URL(request.url);
  const given = contentPath(
    (url.searchParams.get('context') ?? '').replace(/^\/+/, ''),
  );
  const state = url.searchParams.get('state') ?? '';
  if (given === null || !STATES.includes(state)) {
    return new Response('Bad Request', { status: 400 });
  }
  const cli = context.get(ploneClientContext);
  const root = await navigationRoot(cli, given, request.signal);
  const query = new URLSearchParams({
    portal_type: POLL_TYPE,
    review_state: state,
    sort_on: 'created',
    sort_order: 'descending',
    b_size: '1',
    fullobjects: '0',
  });
  const headers = new Headers({ Accept: 'application/json' });
  if (cli.config.token)
    headers.set('Authorization', `Bearer ${cli.config.token}`);
  const upstream = await fetch(
    `${cli.config.apiPath}${root}/@search?${query}`,
    {
      headers,
      signal: request.signal,
    },
  );
  if (!upstream.ok) {
    await upstream.body?.cancel();
    return new Response(null, { status: upstream.status === 404 ? 404 : 502 });
  }
  const found = (await upstream.json()) as {
    items?: { '@id': string; title?: string }[];
  };
  const item = found.items?.[0];
  // The `@id` of an item is the API URL of the item: the app path is what
  // follows the API root.
  const latest = item
    ? {
        path: item['@id'].startsWith(cli.config.apiPath)
          ? item['@id'].slice(cli.config.apiPath.length)
          : new URL(item['@id']).pathname,
        title: item.title ?? '',
      }
    : null;
  return Response.json(latest, {
    headers: { 'Cache-Control': 'private, no-store' },
  });
}

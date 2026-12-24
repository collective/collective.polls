import { RouterContextProvider, type LoaderFunctionArgs } from 'react-router';
import { ploneClientContext } from '@plone/aurora/app/middleware.server';
import { POLL_TYPE } from '@plone-collective/polls';
import { contentPath } from './backend';

/** The states a search for the newest poll can look for. */
const STATES = ['open', 'closed'];

/**
 * `/@poll-latest?root=<folder>&state=open|closed`: the newest poll of a state
 * below a folder, as `{ path, title }`, or `null` when there is none.
 */
export async function loader({
  request,
  context,
}: LoaderFunctionArgs<RouterContextProvider>) {
  const url = new URL(request.url);
  const root = contentPath(url.searchParams.get('root') ?? '');
  const state = url.searchParams.get('state') ?? '';
  if (root === null || !STATES.includes(state)) {
    return new Response('Bad Request', { status: 400 });
  }
  const cli = context.get(ploneClientContext);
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

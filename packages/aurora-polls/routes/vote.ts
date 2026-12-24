import { RouterContextProvider, type ActionFunctionArgs } from 'react-router';
import { ploneClientContext } from '@plone/aurora/app/middleware.server';
import { backend, contentPath } from './backend';

/**
 * `POST /@vote/<poll path>`: a vote, sent to `POST <poll path>/@vote` with
 * the body of the request. The answer is the new state of the poll, and the
 * cookie of an anonymous vote.
 */
export async function action({
  params,
  request,
  context,
}: ActionFunctionArgs<RouterContextProvider>) {
  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: { Allow: 'POST' },
    });
  }
  const path = contentPath(params['*']);
  if (!path) return new Response('Not Found', { status: 404 });
  const cli = context.get(ploneClientContext);
  return backend(cli, `${path}/@vote`, {
    method: 'POST',
    body: await request.text(),
    signal: request.signal,
  });
}

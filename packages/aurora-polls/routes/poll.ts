import { RouterContextProvider, type LoaderFunctionArgs } from 'react-router';
import { ploneClientContext } from '@plone/aurora/app/middleware.server';
import { backend, contentPath } from './backend';

/**
 * `/@poll/<poll path>`: the state of a poll for the user of the request, as
 * `GET <poll path>/@poll` answers it.
 */
export async function loader({
  params,
  request,
  context,
}: LoaderFunctionArgs<RouterContextProvider>) {
  const path = contentPath(params['*']);
  if (!path) return new Response('Not Found', { status: 404 });
  const cli = context.get(ploneClientContext);
  return backend(cli, `${path}/@poll`, {
    method: 'GET',
    signal: request.signal,
  });
}

/**
 * The server side of the poll routes: calls to the Plone REST API, made with
 * the credentials of the request. Shared by the routes of this add-on.
 * @module routes/backend
 */

import type PloneClient from '@plone/client';

/** The response headers worth passing on to the browser. */
const PASSED_HEADERS = ['content-type', 'content-language'];

/**
 * The path of a content item, from the splat of a resource route. Anything
 * but plain path segments, and any segment that starts with `@`, is refused.
 *
 * @param splat The part of the route after the resource name.
 * @returns The path, starting with `/`; `null` when it is not a path.
 */
export function contentPath(splat: string | undefined): string | null {
  const path = `/${splat ?? ''}`.replace(/\/+$/, '');
  const segments = path.split('/').slice(1);
  const plain = segments.every(
    (segment) => segment === '' || /^[A-Za-z0-9_.~-]+$/.test(segment),
  );
  if (
    !plain ||
    segments.some((segment) => segment === '..' || segment.startsWith('@'))
  ) {
    return null;
  }
  return path;
}

/**
 * Call the REST API at a path, with the credentials of the request, and give
 * its answer to the browser: the status, the body, and the cookies it sets,
 * such as the cookie of an anonymous vote. Answers are never cached.
 *
 * @param cli The Plone client of the request.
 * @param path The API path, after the API root.
 * @param init The method, the JSON body and the request whose signal ends the call.
 */
export async function backend(
  cli: PloneClient,
  path: string,
  init: { method: 'GET' | 'POST'; body?: string; signal?: AbortSignal },
): Promise<Response> {
  const headers = new Headers({ Accept: 'application/json' });
  if (init.body !== undefined) headers.set('Content-Type', 'application/json');
  if (cli.config.token)
    headers.set('Authorization', `Bearer ${cli.config.token}`);
  const upstream = await fetch(`${cli.config.apiPath}${path}`, {
    method: init.method,
    headers,
    body: init.body,
    signal: init.signal,
  });
  const passed = new Headers({ 'Cache-Control': 'private, no-store' });
  for (const name of PASSED_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) passed.set(name, value);
  }
  for (const cookie of upstream.headers.getSetCookie()) {
    passed.append('Set-Cookie', cookie);
  }
  return new Response(upstream.body, {
    status: upstream.status,
    headers: passed,
  });
}

/**
 * Paths of polls, as Aurora gives them: content `@id` values, or the `@id`
 * of a `@poll` answer.
 * @module helpers/url
 */

/**
 * Turn a poll's URL into the path its state is fetched under.
 *
 * Accepts an app path or an absolute URL, with or without the `@poll` suffix,
 * and gives the same path for all of them.
 *
 * @param url A URL or path of the poll.
 * @returns The path relative to the site, without a trailing slash; `''` for the site root.
 */
export function pollPath(url: string): string {
  const path = /^https?:\/\//i.test(url) ? new URL(url).pathname : url;
  return path
    .replace(/\/@poll$/, '')
    .replace(/\/+$/, '')
    .replace(/^(?!\/)/, '/')
    .replace(/^\/$/, '');
}

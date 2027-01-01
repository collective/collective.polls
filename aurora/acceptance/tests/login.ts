import type { Page } from '@playwright/test';
import { setAuthOnResponse } from '@plone/react-router';

export type LoginOptions = {
  apiURL?: string;
  frontendURL?: string;
  username?: string;
  password?: string;
};

const DEFAULT_PLONE_AUTH: [string, string] = ['admin', 'secret'];

function getDefaults(options: LoginOptions) {
  const hostname = process.env.BACKEND_HOST || '127.0.0.1';
  const siteId = process.env.SITE_ID || 'plone';

  const apiURL =
    options.apiURL ||
    process.env.API_PATH ||
    `http://${hostname}:55001/${siteId}`;

  const username = options.username || DEFAULT_PLONE_AUTH[0];
  const password = options.password || DEFAULT_PLONE_AUTH[1];

  const frontendURL =
    options.frontendURL || process.env.FRONTEND_URL || 'http://localhost:3100';

  return { apiURL, username, password, frontendURL };
}

function normalizeSameSite(value: string): 'Lax' | 'Strict' | 'None' {
  switch (value.toLowerCase()) {
    case 'none':
      return 'None';
    case 'strict':
      return 'Strict';
    default:
      return 'Lax';
  }
}

/**
 * Logs in by POSTing to `${apiURL}/@login` and setting the signed cookies of
 * Plone Aurora in the current browser context.
 *
 * `setAuthOnResponse()` gives the cookies that the app sets after a login,
 * whatever their names and number are in the installed version. It signs them
 * with `process.env.COOKIE_SECRET`, as the app does: both must use the same
 * secret.
 */
export async function login(page: Page, options: LoginOptions = {}) {
  const { apiURL, username, password, frontendURL } = getDefaults(options);

  const response = await page.request.post(`${apiURL}/@login`, {
    headers: { Accept: 'application/json' },
    data: { login: username, password },
  });

  if (!response.ok()) {
    throw new Error(
      `Login failed: POST ${apiURL}/@login returned ${response.status()} ${response.statusText()}`,
    );
  }

  const body = (await response.json()) as { token?: string };
  if (!body.token) {
    throw new Error('Login failed: response did not include body.token');
  }

  const { headers } = await setAuthOnResponse(new Response(), body.token);
  await page.context().addCookies(
    headers.getSetCookie().map((header) => {
      const [, name, value] = header.match(/^([^=]+)=([^;]*)/)!;
      return {
        name,
        value,
        url: frontendURL,
        httpOnly: /; ?HttpOnly/i.test(header),
        secure: /; ?Secure/i.test(header),
        sameSite: normalizeSameSite(
          /; ?SameSite=([^;]+)/i.exec(header)?.[1] || 'lax',
        ),
      };
    }),
  );

  return { token: body.token };
}

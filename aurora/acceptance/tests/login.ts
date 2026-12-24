import type { Page } from '@playwright/test';
import { createCookie } from 'react-router';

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

/**
 * The session cookie of Plone Aurora, as `@plone/react-router` creates it: the
 * token is signed with COOKIE_SECRET, which must match the app's secret.
 */
const authCookie = createCookie('auth_seven', {
  secrets: [process.env.COOKIE_SECRET || 'default'],
  httpOnly: true,
  sameSite: 'lax',
});

/**
 * Logs in by POSTing to `${apiURL}/@login` and setting the signed
 * `auth_seven` cookie in the current browser context.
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

  const serialized = await authCookie.serialize(body.token);
  const signedToken = serialized.match(/^auth_seven=([^;]+)/)?.[1];
  if (!signedToken) {
    throw new Error('Login failed: could not sign the auth cookie');
  }

  await page.context().addCookies([
    {
      name: 'auth_seven',
      value: signedToken,
      url: frontendURL,
      httpOnly: true,
      sameSite: 'Lax',
    },
  ]);

  return { token: body.token };
}

/**
 * What this add-on uses of Aurora's root middleware
 * (`@plone/aurora/app/middleware.server`), for the type check only: the app
 * module itself only type checks inside the app (see `tsconfig.check.json`).
 */
import type { RouterContext } from 'react-router';
import type PloneClient from '@plone/client';

/** The Plone client of the request, with the user's credentials. */
export declare const ploneClientContext: RouterContext<PloneClient>;

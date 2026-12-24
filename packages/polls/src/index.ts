/**
 * The poll logic that the Volto and Aurora frontends share: the types of the
 * poll API, the arithmetic of the results, the random order of the options,
 * and the vote cookie. Nothing here renders anything.
 * @module @plone-collective/polls
 */
export * from './constants/poll';
export * from './helpers/cookie';
export * from './helpers/results';
export * from './helpers/status';
export * from './helpers/shuffle';
export type * from './types/poll';

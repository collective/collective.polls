/**
 * The one module the stories import Storybook's test helpers from.
 *
 * A play function takes `canvas` and `userEvent` from its context, and only
 * imports `expect`, `fn` and `within`, from here: `within` for what opens
 * outside the story, such as the editor's dialog, in `document.body`.
 * Storybook moved its test helpers between major versions (`@storybook/jest`
 * and `@storybook/testing-library` in 7, `@storybook/test` in 8,
 * `storybook/test` from 9): when it moves them again, this file changes, and
 * the stories don't. ESLint forbids importing them anywhere else in a story.
 */
// Import, then export: Storybook replaces `storybook/test` imports with the
// preview's own copy of the module, and its rewrite breaks on a re-export
// (`export … from`).
import { expect, fn, within } from 'storybook/test';

export { expect, fn, within };

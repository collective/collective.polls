import { expect, test } from './test';
import { expectNoAccessibilityViolations } from './accessibility';

// The example content of the `aurora` profile (backend/src/demo): the poll
// "Favorite Ship" is open, "Choose a Captain" is closed, and "All Polls" shows
// poll blocks.
const OPEN_POLL = '/all-polls/favorite-ship';
const CLOSED_POLL = '/all-polls/choose-a-captain';
const POLL_PAGE = '/all-polls';

test.describe('poll view', () => {
  test('an open poll asks for a vote, and thanks the visitor for it', async ({
    page,
  }) => {
    await page.goto(OPEN_POLL);
    await expect(page.getByRole('heading', { name: 'Favorite Ship' })).toBeVisible();
    const choices = page.getByRole('radiogroup');
    await expect(choices).toBeVisible();
    await choices.getByRole('radio').first().check();
    await page.getByRole('button', { name: 'Vote' }).click();
    await expect(page.getByText('Thanks for your vote')).toBeVisible();
  });

  test('a closed poll shows its results', async ({ page }) => {
    await page.goto(CLOSED_POLL);
    await expect(page.getByRole('heading', { name: 'Choose a Captain' })).toBeVisible();
    await expect(page.getByText('This poll is closed.')).toBeVisible();
    await expect(page.getByRole('table').first()).toBeAttached();
  });

  test('the poll view has no accessibility violations', async ({ page }) => {
    await page.goto(OPEN_POLL);
    await expect(page.getByRole('radiogroup')).toBeVisible();
    await expectNoAccessibilityViolations(page);
  });
});

test.describe('poll block', () => {
  test('a page shows its poll blocks, and each poll in them', async ({ page }) => {
    await page.goto(POLL_PAGE);
    await expect(page.locator('.poll-block').first()).toBeVisible();
    await expect(page.locator('.poll-block .poll').first()).toBeVisible();
  });

  test('the page with poll blocks has no accessibility violations', async ({ page }) => {
    await page.goto(POLL_PAGE);
    await expect(page.locator('.poll-block .poll').first()).toBeVisible();
    await expectNoAccessibilityViolations(page);
  });
});

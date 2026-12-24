import { expect, test } from './test';
import { expectNoAccessibilityViolations } from './accessibility';

// The example content of the `volto` profile (backend/src/demo): the poll
// "Favorite Ship" is open, "Choose a Captain" is closed, and the site root
// shows poll blocks.
const OPEN_POLL = '/all-polls/favorite-ship';
const CLOSED_POLL = '/all-polls/choose-a-captain';
const POLL_PAGE = '/';

test.describe('poll view', () => {
  test('an open poll asks for a vote, and thanks the visitor for it', async ({
    page,
  }) => {
    await page.goto(OPEN_POLL);
    await expect(
      page.getByRole('heading', { name: 'Favorite Ship' }),
    ).toBeVisible();
    const form = page.locator('.poll-form');
    await expect(form).toBeVisible();
    // The radio input is visually hidden: a user clicks its label.
    await form.locator('label').first().click();
    await page.locator('.poll-form__submit').click();
    await expect(page.getByText('Thanks for your vote')).toBeVisible();
  });

  test('a closed poll shows its results', async ({ page }) => {
    await page.goto(CLOSED_POLL);
    await expect(
      page.getByRole('heading', { name: 'Choose a Captain' }),
    ).toBeVisible();
    await expect(page.getByText('This poll is closed.')).toBeVisible();
    await expect(page.locator('.poll-results').first()).toBeAttached();
  });

  test('the poll view has no accessibility violations', async ({ page }) => {
    await page.goto(OPEN_POLL);
    await expect(page.locator('.poll-form')).toBeVisible();
    // The site's header and footer are Volto's: the poll is checked in `main`.
    await expectNoAccessibilityViolations(page, { include: ['main'] });
  });
});

test.describe('poll block', () => {
  test('a page shows its poll blocks, and each poll in them', async ({
    page,
  }) => {
    await page.goto(POLL_PAGE);
    await expect(page.locator('.poll-block').first()).toBeVisible();
    await expect(page.locator('.poll-block .poll').first()).toBeVisible();
  });

  test('the page with poll blocks has no accessibility violations', async ({
    page,
  }) => {
    await page.goto(POLL_PAGE);
    await expect(page.locator('.poll-block .poll').first()).toBeVisible();
    await expectNoAccessibilityViolations(page, { include: ['main'] });
  });
});

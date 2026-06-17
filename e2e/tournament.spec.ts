import { test, expect, type Page } from '@playwright/test';

/** Wait until the app shell and the 12 group cards have rendered. */
async function waitForApp(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.getByTestId('app-title')).toHaveText(/World Cup 2026 Simulator/);
  await expect(page.getByTestId('group-card-A')).toBeVisible();
}

test.describe('World Cup 2026 Simulator', () => {
  test('loads the app with all 12 groups and 48 teams', async ({ page }) => {
    await waitForApp(page);

    const groups = page.locator('[data-testid^="group-card-"]');
    await expect(groups).toHaveCount(12);

    const teamRows = page.locator('[data-testid^="group-A-team-"]');
    await expect(teamRows).toHaveCount(4);
  });

  test('simulates a tournament and crowns a champion', async ({ page }) => {
    await waitForApp(page);

    await page.getByTestId('seed-input').fill('2026');
    await page.getByTestId('simulate-button').click();

    const banner = page.getByTestId('champion-banner');
    await expect(banner).toBeVisible();
    await expect(page.getByTestId('champion-name')).not.toBeEmpty();

    // The knockout bracket should render with the Final round.
    await expect(page.getByTestId('bracket')).toBeVisible();
    await expect(page.getByTestId('round-final')).toBeVisible();
  });

  test('is reproducible for a fixed seed', async ({ page }) => {
    await waitForApp(page);

    await page.getByTestId('seed-input').fill('1234');
    await page.getByTestId('simulate-button').click();
    await expect(page.getByTestId('champion-name')).toBeVisible();
    const first = await page.getByTestId('champion-name').innerText();

    await page.getByTestId('simulate-button').click();
    await expect(page.getByTestId('champion-name')).toBeVisible();
    const second = await page.getByTestId('champion-name').innerText();

    expect(first).toBe(second);
  });
});

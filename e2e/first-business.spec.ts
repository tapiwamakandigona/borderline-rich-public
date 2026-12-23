import { test, expect } from '@playwright/test';
import { freshStart, watchErrors, type BR } from './helpers';

test('the first goal leads to a real lot without buying it for the player', async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await freshStart(page, 'redmesa');
  await page.evaluate(() => (window as unknown as { __BR: BR }).__BR.quiet());
  for (let i = 0; i < 10; i++) await page.getByTestId('hustle').tap();
  const visit = page.getByTestId('first-site');
  await expect(visit).toContainText('Save');
  await expect(visit).toBeInViewport({ ratio: 1 });
  await expect(page.getByTestId('goal')).toContainText('Fuel Pump + land');
  await page.evaluate(() => (window as unknown as { __BR: BR }).__BR.give(500));
  await expect(visit).toContainText('Ready to build');
  await expect(visit).toHaveClass(/funded/);
  await visit.tap();
  await expect(page.getByTestId('lot-card')).toHaveAttribute('data-owner', 'vacant');
  const build = page.getByTestId('build-fuelpump');
  await expect(build).toBeEnabled({ timeout: 60_000 });
  await build.tap();
  await expect(page.getByTestId('lot-card')).toHaveAttribute('data-owner', 'player');
  await page.getByRole('button', { name: 'Close', exact: true }).tap();
  await expect(visit).toHaveCount(0);
  expect(errors).toEqual([]);
});

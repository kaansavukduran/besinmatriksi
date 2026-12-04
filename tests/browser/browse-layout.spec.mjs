import { expect, test } from '@playwright/test';
import { category, filters, tab } from './navigation.mjs';

test('B283 mobile browse opens one panel and restores focus when clearing a filter', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await filters(page);
  await page.locator('#ex-diet-pattern').selectOption('vegan');
  await page.locator('[aria-controls="ex-categories"]').click();
  await expect(page.locator('#ex-filters')).toBeHidden();
  expect((await page.locator('#ex-categories').boundingBox()).height).toBeLessThan(390);
  await category(page, 'meyve');
  await expect(page.locator('#ex-categories')).toBeHidden();
  await expect(page.locator('[aria-controls="ex-filters"]')).toContainText('Vegan');
  await page.locator('#q').fill('bulunmayanbesin');
  const reset = page.locator('#foodlist [data-action="diet-reset"]');
  await reset.focus();
  const clear = page.locator('#foodlist [data-action="ex-clear"]');
  const footer = await page.locator('.top .tabs').boundingBox();
  const clearBox = await clear.boundingBox();
  expect(clearBox.y + clearBox.height).toBeLessThanOrEqual(footer.y);
  await reset.press('Enter');
  await expect(page.locator('#q')).toBeFocused();
  await expect(page.locator('#q')).toHaveValue('bulunmayanbesin');
});

test('B283 mobile opens the active recipe before its archive and offers total for multiple recipes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await tab(page, 'tarif');
  const active = page.locator('#active-recipe-title');
  const recipes = page.locator('#recipe-list-toggle');
  expect((await active.boundingBox()).y).toBeLessThan((await recipes.boundingBox()).y);
  await expect(page.locator('[data-action="rc-daily-total"]')).toHaveCount(0);
  await page.locator('[data-action="rc-new"]').click();
  await expect(active).toBeFocused();
  await page.locator('[data-action="rc-daily-total"]').click();
  await expect(page.locator('.meal-table tbody tr')).toHaveCount(2);
});

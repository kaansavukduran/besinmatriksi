import { test, expect } from '@playwright/test';

for (const language of ['tr', 'en']) test('CNF, MEXT and USDA recipe values · ' + language, async ({ page }) => {
  await page.addInitScript(language => {
    localStorage.setItem('bm.settings.v2', JSON.stringify({ version: 2, settings: { language, showSource: true, showAnimal: true } }));
  }, language);
  const row = key => page.locator('#matrix [data-nutrient=' + key + '] .val').first();
  await page.goto('/#/food/pizza_pepperoni/0');
  await expect(row('his')).toContainText('340');
  await expect(row('lys')).toContainText('730');
  await page.locator('.quick-amount [data-val="50"]').click();
  await expect(row('his')).toContainText('170');
  await page.goto('/#/food/kudret_nari/0');
  await expect(row('his')).toContainText('≈26');
  await page.goto('/#/food/dal_tereyagli/0');
  await expect(row('his')).toContainText('≈242');
});

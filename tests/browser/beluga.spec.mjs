import { test, expect } from '@playwright/test';
import { reveal, tab } from './navigation.mjs';

for (const language of ['tr', 'en']) test('Beluga · ' + language, async ({ page }) => {
  await page.addInitScript(language => {
    localStorage.setItem('bm.settings.v2', JSON.stringify({ version: 2, settings: { language, showSource: true } }));
  }, language);
  await page.goto('/#/food/yesil_mercimek/0');
  for (const id of ['yesil_mercimek', 'siyah_mercimek']) {
    if (id === 'siyah_mercimek') {
      await page.goto('/#/food/siyah_mercimek/0');
      await expect(page.locator('#food-title')).toContainText(/beluga/i);
      await expect(page.locator('#matrix .estimate-note')).toContainText(language === 'tr' ? 'Triptofan' : 'Tryptophan');
      await expect(page.locator('#matrix [data-nutrient=his] .val').first()).toContainText('565');
      await page.locator('[data-action="ex-add-recipe"]').click();
    }
    await reveal(page, '.food-tools');
    await page.locator('[data-action="ex-add-compare"]').click();
  }
  await tab(page, 'karsilastir');
  await reveal(page, '.compare-details');
  await page.locator('[data-action=cmp-sec][data-s=protein]').click();
  const table = page.locator('.compare-details');
  await expect(table.locator('[data-component=his] td')).toHaveText(['693', '≈565']);
  await expect(table.locator('[data-component=trp] td')).toHaveText(['221', '≈202']);
  await expect(table.locator('td:last-child').filter({ hasText: '≈' })).toHaveCount(18);
  await page.locator('[data-action=cmp-same][data-g="50"]').click();
  await expect(table.locator('[data-component=his] td').last()).toHaveText('≈283');
  await tab(page, 'tarif');
  await reveal(page, '#recipe-sources .recipe-sources');
  await page.locator('#recipe-source-nutrient').selectOption('trp');
  await expect(page.locator('#recipe-source-rows')).toContainText('NDB 16069');
  await page.locator('#recipe-source-nutrient').selectOption('his');
  await expect(page.locator('#recipe-source-rows')).toContainText('10.3389/fpls.2021.754287');
});

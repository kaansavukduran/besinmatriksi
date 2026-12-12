import { test, expect } from '@playwright/test';
import { reveal, tab } from './navigation.mjs';

for (const language of ['tr', 'en']) test('B294 · recipe estimates, limits and label zeros · ' + language, async ({ page }) => {
  await page.addInitScript(language => {
    localStorage.setItem('bm.settings.v2', JSON.stringify({ version: 2, settings: { language, showSource: true, showAnimal: true } }));
  }, language);
  const row = key => page.locator('#matrix [data-nutrient=' + key + '] .val').first();
  await page.goto('/#/food/latte_sutlu/0');
  await expect(row('his')).toContainText(/≈(79|80)/);
  await page.locator('.quick-amount [data-val="50"]').click();
  await expect(row('his')).toContainText(/≈(39|40)/);
  await page.goto('/#/food/kuru_dut/0');
  await expect(page.locator('#matrix [data-nutrient=fat] .flag').first()).toContainText(language === 'tr' ? 'Etikette 0' : 'Label reports 0');
  await page.goto('/#/food/su_kefiri/0');
  const trace = language === 'tr' ? 'Eser miktar' : 'Trace';
  await expect(row('fiber')).toHaveText(trace);
  await expect(row('fat')).toHaveText(/< 0[.,]5 g/);
  await page.locator('.quick-amount [data-val="50"]').click();
  await expect(row('fat')).toHaveText(/< 0[.,]25 g/);
  await reveal(page, '.food-tools');
  await page.locator('[data-action="ex-add-compare"]').click();
  await page.goto('/#/food/elma/0');
  await reveal(page, '.food-tools');
  await page.locator('[data-action="ex-add-compare"]').click();
  await tab(page, 'karsilastir');
  await reveal(page, '.compare-details');
  await expect(page.locator('[data-component=fiber] td').first()).toHaveText(trace);
});

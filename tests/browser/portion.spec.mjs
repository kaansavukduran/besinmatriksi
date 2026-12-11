import { test, expect } from '@playwright/test';

for (const language of ['tr', 'en']) {
  test(`B291 ${language} portion, form comparison and diary use one selection`, async ({ page }) => {
    await page.addInitScript(language => {
      localStorage.setItem('bm.settings.v2', JSON.stringify({ version: 2, settings: { language } }));
    }, language);
    await page.goto('/#/food/nohut/1');
    const entries = () => page.evaluate(() => JSON.parse(localStorage.getItem('bm.personal.v1')).entries);
    const energy = page.locator('[data-overview="energy"]');
    const folate = page.locator('[data-portion-micro="folate"]');
    const compare = page.locator('.portion-compare');
    await page.locator('.quick-amount [data-val="150"]').click();
    await expect(energy).toContainText('246');
    await expect(folate).toContainText('258 µg');
    await expect(folate.locator('b')).toHaveText(language === 'tr' ? '%129' : '129%');
    await expect(folate.locator('i')).toHaveAttribute('style', 'width:100%');
    await compare.locator('summary').click();
    const cells = compare.locator('[data-form-nutrient="energy"] td');
    await expect(cells).toHaveText(['567', '246', '209']);
    await page.locator('.amount-primary [data-delta="-25"]').click();
    await expect(cells.nth(1)).toHaveText('205');
    await compare.locator('[data-f="2"]').click();
    await expect(compare).toHaveAttribute('open', '');
    await expect(page.locator('#explore-form')).toHaveValue('2');
    await expect(page.locator('#amount-ex')).toHaveValue('125');
    await expect(energy).toContainText('174');
    await page.locator('#explore-entry-type').selectOption('consumed');
    await page.locator('[data-action="ex-add-day"]').click();
    expect(await entries()).toMatchObject([{ g: 125, ref: { id: 'nohut', f: 2 }, consumed: true }]);
    await page.locator('#food-day-feedback [data-action="personal-undo"]').click();
    expect(await entries()).toEqual([]);
    await page.reload();
    await expect(page.locator('#explore-entry-type')).toHaveValue('plan');
  });
}

test('B291 portion respects hidden percentages and single forms', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('bm.settings.v2', JSON.stringify({ version:2, settings:{language:'tr', showNrv:false} })));
  await page.goto('/#/food/muz');
  await expect(page.locator('.portion-compare')).toHaveCount(0);
  await expect(page.locator('.portion-micros')).toBeVisible();
  await expect(page.locator('.portion-track')).toHaveCount(0);
  await expect(page.locator('.portion-micros')).not.toContainText('%');
});

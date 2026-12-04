import { test, expect } from '@playwright/test';
import { tab } from './navigation.mjs';

async function openFood(page) {
  await page.locator('#q').fill('nohut');
  await page.locator('#foodlist [data-id="nohut"]').click();
}

for (const language of ['tr', 'en']) {
  const tr = language === 'tr';
  test(`B281 ${language} diary destination is visible and editable before saving`, async ({ page }) => {
    await page.addInitScript(language => {
      localStorage.setItem('bm.settings.v2', JSON.stringify({ version: 2, settings: { language } }));
    }, language);
    await page.goto('/#/diary');
    await page.locator('#personal-day').fill('2026-01-10');
    await tab(page, 'kesfet');
    await openFood(page);

    const date = page.getByLabel(tr ? 'Günlük tarihi' : 'Diary date', { exact: true });
    const add = page.locator('[data-action="ex-add-day"]');
    await expect(page.locator('#explore-day-date')).toHaveAttribute('datetime', '2026-01-10');
    await expect(add).toHaveAccessibleDescription(tr ? /10 Ocak 2026.*Plan/ : /10 January 2026.*planned/);
    await page.locator('#explore-day-toggle').click();
    await expect(date).toHaveValue('2026-01-10');
    await date.fill('');
    await add.click();
    await expect(date).toBeFocused();
    await expect(page.locator('#explore-day-error')).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('bm.personal.v1'))).toBeNull();
    await date.fill('2026-01-11');
    await add.click();
    await expect(page.locator('#food-day-feedback')).toContainText(tr ? '11 Ocak 2026' : '11 January 2026');
    const [entry] = await page.evaluate(() => JSON.parse(localStorage.getItem('bm.personal.v1')).entries);
    expect(entry).toMatchObject({ day: '2026-01-11', consumed: false, g: 100 });
    await page.locator('[data-action="personal-show-added"]').click();
    await expect(page.locator('#personal-day')).toHaveValue('2026-01-11');
  });

  test(`B281 ${language} recipe destination, exact grams, durable feedback and undo`, async ({ page }) => {
    await page.addInitScript(language => {
      localStorage.setItem('bm.settings.v2', JSON.stringify({ version: 2, settings: { language, decimalSeparator: 'auto' } }));
      if (!localStorage.getItem('bm.recipes.v1')) {
        localStorage.setItem('bm.recipes.v1', JSON.stringify([
          { id: 'first', name: 'Morning', servings: 1, items: [] },
          { id: 'second', name: 'Evening', servings: 1, items: [] },
        ]));
      }
      const setItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (window.failRecipeSave && key === 'bm.recipes.v1') throw new Error('storage full');
        return setItem.call(this, key, value);
      };
    }, language);
    await page.goto('/');
    await openFood(page);

    const recipes = () => page.evaluate(() => JSON.parse(localStorage.getItem('bm.recipes.v1')));
    const target = page.getByLabel(tr ? 'Hedef tarif' : 'Target recipe', { exact: true });
    const add = page.locator('[data-action="ex-add-recipe"]');
    const undo = page.locator('[data-action="ex-recipe-undo"]');
    const feedback = page.locator('#food-recipe-feedback');
    const grams = tr ? '145,5' : '145.5';
    await expect(add).toHaveAccessibleDescription('Morning');
    await page.locator('#explore-recipe-toggle').click();
    await target.selectOption('second');
    await expect(add).toHaveAccessibleDescription('Evening');
    await page.locator('[data-amtinput="ex"]').fill(grams);
    await add.click();
    await expect(feedback).toContainText(`${grams} g`);
    await expect(feedback).toContainText('Evening');
    await expect(page.locator('#record-announcement')).toContainText(`${grams} g`);
    expect((await recipes())[0].items).toEqual([]);
    expect((await recipes())[1].items[0].g).toBe(145.5);

    await add.click();
    expect((await recipes())[1].items[0].g).toBe(291);
    await page.evaluate(() => { window.failRecipeSave = true; });
    await undo.click();
    await expect(undo).toBeVisible();
    expect((await recipes())[1].items[0].g).toBe(291);
    await page.evaluate(() => { window.failRecipeSave = false; });
    await undo.click();
    await expect(add).toBeFocused();
    expect((await recipes())[1].items[0].g).toBe(145.5);

    await page.locator('[data-amtinput="ex"]').fill('20');
    await add.click();
    await expect(feedback).toContainText(tr ? '165,5 g' : '165.5 g');
    await expect(page.locator('.toast')).not.toBeVisible();
    await page.locator('[data-action="ex-recipe-open"]').click();
    await expect(page.locator('#active-recipe-title')).toBeFocused();
    await expect(page.locator('#rc-name')).toHaveValue('Evening');
    await expect(page.locator('.ingredient-amount')).toHaveText(tr ? '165,5 g' : '165.5 g');
  });
}

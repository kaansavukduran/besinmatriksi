import { expect, test } from '@playwright/test';
import { category, tab } from './navigation.mjs';

test('B285 frozen Kayseri mantı and dry Osmancık rice keep their package labels', async ({ page }) => {
  await page.goto('/');
  await page.locator('#q').fill('kayseri mantısı');
  const manti = page.locator('#foodlist [data-id="kayseri_mantisi"]');
  await expect(manti).toContainText('263 kcal');
  await manti.click();
  await expect(page.locator('#food-title')).toHaveText('Kayseri mantısı (dondurulmuş)');
  await expect(page.locator('.overview-basis')).toContainText('SuperFresh · 100 g');
  await page.locator('[data-action="ex-back"]').click();
  await page.locator('#q').fill('osmancık');
  await page.locator('#foodlist [data-id="osmancik_pirinc"]').click();
  await expect(page.locator('.overview-basis')).toContainText('Yayla · 100 g');
  await expect(page.locator('[data-overview="fiber"]')).toContainText('3,5 g');
});

test('B284 shows distinct seabream forms and keeps salep on its retail volume basis', async ({ page }) => {
  await page.goto('/');
  await page.locator('#q').fill('çipura');
  const seabream = page.locator('#foodlist [data-id="cipura"]');
  await expect(seabream).toContainText('129 kcal');
  await seabream.click();
  await expect(page.locator('#explore-form')).toHaveValue('0');
  await page.locator('#explore-form').selectOption('1');
  await expect(page.locator('#food-title')).toContainText('Çipura');
  await expect(page.locator('.overview-basis')).toContainText('Yabani, çiğ');
  await page.locator('[data-action="ex-add-recipe"]').click();
  await page.locator('[data-action="ex-back"]').click();
  await page.locator('#q').fill('salep');
  const salep = page.locator('#foodlist [data-id="salep"]');
  await expect(salep).toContainText('100 mL');
  await salep.click();
  await expect(page.locator('#measure-volume-title')).toContainText('100 mL');
  await expect(page.locator('[data-volume-nutrient="energy"]')).toContainText('84 kcal');
  await page.locator('[data-action="ex-add-recipe"]').click();
  await tab(page, 'tarif');
  await expect(page.locator('.ingredient-info')).toHaveCount(2);
  await expect(page.locator('#recipe-summary [data-basic="energy"]')).toContainText('≥ 95,6');
});

test('B282 cards identify the opening form and the same energy basis', async ({ page }) => {
  await page.goto('/');
  for (const [query, id] of [['gün kurusu', 'gun_kurusu_kayisi'], ['isot', 'isot'], ['üzüm pekmezi', 'uzum_pekmezi']]) {
    await page.locator('#q').fill(query);
    const card = page.locator(`#foodlist [data-id="${id}"]`);
    await expect(card).toContainText('100 g');
    if (id === 'gun_kurusu_kayisi') await expect(card).toContainText('≈273 kcal');
    else await expect(card).not.toContainText(/\d kcal/);
    await card.click();
    await expect(page.locator('[data-overview="energy"]')).toContainText(id === 'gun_kurusu_kayisi' ? '≈273' : 'veri yok');
    await expect(page.locator('.overview-basis')).toContainText('100 g');
    await page.locator('[data-action="ex-back"]').click();
  }
});

test('B282 juice cards reuse their fruit form in browse, search and recipe picker', async ({ page }) => {
  await page.goto('/');
  await category(page, 'icecek');
  const section = page.locator('#foodlist [data-catalog-group="icecek_meyvesuyu"]');
  const orange = section.locator('[data-id="portakal"]');
  await expect(orange).toContainText('Portakal suyu');
  await expect(orange).toContainText('45 kcal');
  await orange.click();
  await expect(page.locator('#food-title')).toHaveText('Portakal suyu');
  await expect(page.locator('.forms [data-f="1"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-action="ex-add-recipe"]').click();
  await tab(page, 'tarif');
  await page.locator('[data-action="rc-add"]').click();
  await page.locator('#pq').fill('portakal suyu');
  await page.locator('.pk-list [data-id="portakal"]').click();
  await page.locator('[data-action="pk-confirm"]').click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('bm.recipes.v1')));
  expect(saved[0].items).toHaveLength(1);
  expect(saved[0].items[0]).toMatchObject({ ref: { t: 'c', id: 'portakal', f: 1 }, g: 200 });
});

test('B282 a curated SR28 record still opens via an old Full Catalogue recipe reference', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('bm.recipes.v1')) localStorage.setItem('bm.recipes.v1', JSON.stringify([
      { id: 'old', name: 'Eski tarif', servings: 1, items: [{ id: 'loquat', ref: { t: 'x', n: '09174' }, g: 100 }] },
    ]));
  });
  await page.goto('/#/recipes');
  await expect(page.locator('.ingredient-info')).toContainText('Malta eriği');
  await expect(page.locator('.ingredient-amount')).toHaveText('100 g');
});

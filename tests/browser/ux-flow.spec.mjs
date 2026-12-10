import { category, filters } from './navigation.mjs';
import { test, expect } from '@playwright/test';

// B247: boş sonuçta nedeni ve tek dokunuşluk çıkışlar
test('B247 boş arama: temizle, kategoriyi genişlet ve beslenme filtresini sıfırla', async ({ page }) => {
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.locator('#q').fill('xyzqq');
  await expect(page.locator('#foodlist .empty-state')).toBeVisible();
  await page.locator('#foodlist .empty-state [data-action="ex-clear"]').click();
  await expect(page.locator('#q')).toHaveValue('');
  await expect(page.locator('#foodlist [data-action="ex-pick"]').first()).toBeVisible();

  // kategori daraltıyorsa: tüm kategorilerde ara (arama korunur)
  await category(page, 'meyve');
  await page.locator('#q').fill('mercimek');
  await page.locator('#foodlist .empty-state [data-action="ex-cat"]').click();
  await expect(page.locator('#q')).toHaveValue('mercimek');
  await expect(page.locator('#foodlist [data-id="kirmizi_mercimek"]')).toBeVisible();

  // beslenme filtresi gizliyorsa: neden + sıfırla
  await filters(page); await page.locator('#ex-diet-pattern').selectOption('vegan');
  await page.locator('#q').fill('simit');
  await expect(page.locator('#foodlist .empty-state')).toContainText('Beslenme filtresi açık');
  await page.locator('#foodlist .empty-state [data-action="diet-reset"]').click();
  await expect(page.locator('#ex-diet-pattern')).toHaveValue('omnivore');
  await expect(page.locator('#foodlist [data-id="simit"]')).toBeVisible();
  expect(errors).toEqual([]);
});

// B248: telefonda ana sayfanın ilk ekranında en az bir besin görünür (alt menünün üstünde)
test('B248 telefon ilk ekran: ilk besin alt menünün üstünde, yatay taşma yok', async ({ page }) => {
  for (const vp of [{ width: 390, height: 844 }, { width: 360, height: 740 }]) {
    await page.setViewportSize(vp);
    await page.goto('/');
    const food = page.locator('#foodlist [data-action="ex-pick"]').first();
    await expect(food).toBeVisible();
    const top = (await food.boundingBox()).y;
    const nav = await page.locator('nav.tabs').boundingBox();
    const limit = nav && nav.y > vp.height / 2 ? nav.y : vp.height; // masaüstünde menü üstte
    expect(top + 40, `${vp.width}×${vp.height}`).toBeLessThan(limit);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
});

// B287: yeni kurulum cihaz temasını izler; kayıtlı açık tema koyu cihazda da açık kalır ve açılış ekranı ona uyar
test('B287 cihaz teması: yeni kurulum koyu cihazda koyu; kayıtlı açık tema korunur; Ayarlar düğmesi', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.goto('/#/settings');
  await expect(page.locator('[data-k="theme"][data-v=\'"system"\']')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-k="theme"][data-v=\'"light"\']').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('html')).toHaveAttribute('data-boot-theme', 'light');
  await page.locator('[data-k="theme"][data-v=\'"system"\']').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

// B289: Günlük'te günün en düşük kalan besinleri ve onları içeren besinler; öneriye dokununca besin Keşfet'te açılır
test('B289 Günlük "Bugün neyim eksik?": kayıt varken görünür, öneri besini açar; boş günde yok', async ({ page }) => {
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/#/diary');
  await expect(page.locator('.diary-gaps')).toHaveCount(0);
  await page.goto('/#/food/muz');
  await page.locator('[data-action="ex-add-day"]').click();
  await page.goto('/#/diary');
  const gaps = page.locator('.diary-gaps');
  await expect(gaps.locator('summary')).toHaveText('Bugün neyim eksik?');
  await gaps.locator('summary').click();
  await expect(gaps.locator('.gaps li')).toHaveCount(3);
  const first = gaps.locator('[data-action="gap-open"]').first();
  const id = await first.getAttribute('data-id');
  await first.click();
  await expect(page).toHaveURL(new RegExp(`#/food/${id}`));
  await expect(page.locator('#food-title')).toBeVisible();
  expect(errors).toEqual([]);
});

// B290: Ayarlar çok sütunlu düzeninde ilk öğe, tüm sütunlara yayılan arama bloğu olmalı (başlık onun içinde);
// önüne ayrı öğe konunca WebKit sonraki kartları gizliyordu
test('B290 Ayarlar: ilk öğe arama bloğu, başlık içinde; arama sırasında başlık görünür kalır', async ({ page }) => {
  await page.goto('/#/settings');
  expect(await page.evaluate(() => document.querySelector('.settings').firstElementChild.className)).toContain('settings-search');
  await expect(page.locator('.settings-search h1')).toHaveText('Ayarlar');
  await page.locator('#settings-q').fill('aion');
  await expect(page.locator('.settings-search h1')).toBeVisible();
  await expect(page.locator('.aion-settings')).toBeVisible();
});

// B291: Ayarlar kaydırıcısı iki satır (etiket+sıfırla / kaydırıcı+sayı); telefonda kısayollar iki sütun, dar ekranda taşma yok
test('B291 Ayarlar kaydırıcıları ve kısayollar telefonda sıkı, taşmasız', async ({ page }) => {
  await page.goto('/#/settings');
  const box = async (sel) => page.locator(sel).first().boundingBox();
  const range = await box('[data-setting-range="radius"]'), num = await box('[data-setting-number="radius"]'), reset = await box('[data-action="setting-reset"][data-key="radius"]');
  expect(Math.abs((range.y + range.height / 2) - (num.y + num.height / 2))).toBeLessThan(12);
  expect(range.width).toBeGreaterThan(90);
  expect(reset.y + reset.height).toBeLessThanOrEqual(range.y + 2);
  const vw = await page.evaluate(() => document.documentElement.clientWidth);
  expect(await page.evaluate((w) => [...document.querySelectorAll('.setting-slider *, .shortcut-grid *')].filter(e => e.getBoundingClientRect().right > w + 1).length, vw)).toBe(0);
  if (vw < 500) {
    const a = await box('[data-shortcut="kesfet"]'), b = await box('[data-shortcut="tarif"]');
    expect(Math.abs(a.y - b.y)).toBeLessThan(4);
  }
  await page.locator('[data-setting-number="radius"]').fill('10');
  await expect(page.locator('[data-setting-output="radius"]')).toContainText('10');
  await page.locator('[data-action="setting-reset"][data-key="radius"]').click();
  await expect(page.locator('[data-setting-number="radius"]')).toHaveValue('6');
});

// B294: Ayar kartları daraltılabilir; tercih cihazda kalır; arama ve bölüm düğmesi içeriği gösterir
test('B294 Ayar kartları daralt/aç, tümünü daralt, kalıcılık, arama ve bölüm düğmesi', async ({ page }) => {
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/#/settings');
  const height = () => page.evaluate(() => document.documentElement.scrollHeight);
  const open = await height();
  const fold = page.locator('#set-4 > .card-fold');
  await expect(fold).toHaveAttribute('aria-expanded', 'true');
  await fold.click();
  await expect(fold).toHaveAttribute('aria-expanded', 'false'); await expect(fold).toBeFocused();
  await expect(page.locator('#set-4 .themes')).toBeHidden();
  await page.locator('[data-action="settings-fold-all"]').click();
  await expect(page.locator('.settings .card.folded')).toHaveCount(await page.locator('.settings .card[id^="set-"]').count());
  expect(await height()).toBeLessThan(open * 0.5);
  await page.reload();
  await expect(page.locator('#set-4')).toHaveClass(/folded/);
  await page.locator('#settings-q').fill('yedek');
  await expect(page.locator('[data-action="imp-paste"]')).toBeVisible();
  await page.locator('#settings-q').fill('');
  await expect(page.locator('[data-action="imp-paste"]')).toBeHidden();
  const chip = page.locator('.settings-toc [data-action="settings-jump"][data-id="set-4"]');
  await chip.click();
  await expect(page.locator('#set-4')).not.toHaveClass(/folded/); await expect(page.locator('#set-4 h2')).toBeFocused();
  await page.locator('[data-action="settings-fold-all"]').click(); // bazıları açık → hepsini daralt
  await page.locator('[data-action="settings-fold-all"]').click(); // hepsi kapalı → hepsini aç
  await expect(page.locator('.settings .card.folded')).toHaveCount(0);
  expect(errors).toEqual([]);
});

// B295: bilinmeyen besin bağlantısı sessizce kaybolmaz; ad aramaya konur ve bildirilir
test('B295 bilinmeyen besin bağlantısı aramaya dönüşür', async ({ page }) => {
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/#/food/mercimek');
  await expect(page.locator('#q')).toHaveValue('mercimek');
  await expect(page.locator('.toast')).toContainText('mercimek');
  await expect(page.locator('#foodlist [data-id="kirmizi_mercimek"]')).toBeVisible();
  await page.locator('#foodlist [data-id="kirmizi_mercimek"]').click();
  await expect(page).toHaveURL(/#\/food\/kirmizi_mercimek$/);
  await page.goto('/#/food/nohut');
  await expect(page.locator('#food-title')).toContainText('Nohut');
  expect(errors).toEqual([]);
});

// B297: iyot açığında 100 g'a göre tuz önerilmez; iyotlu tuz ve yosun uyarısı not olarak verilir
test('B297 Günlük iyot açığı: tuz öneri değil, güvenli kaynak notu görünür', async ({ page }) => {
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  for (const id of ['muz', 'elma', 'nohut']) { await page.goto('/#/food/' + id); await page.locator('[data-action="ex-add-day"]').click(); }
  await page.goto('/#/diary');
  const gaps = page.locator('.diary-gaps');
  await gaps.locator('summary').click();
  const iodine = gaps.locator('.gaps li').filter({ hasText: /İyot/ });
  await expect(iodine).toHaveCount(1);
  await expect(iodine).toContainText('iyotlu tuz');
  await expect(iodine).toContainText('Deniz yosunlarında');
  await expect(gaps.locator('[data-action="gap-open"][data-id="tuz"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

// B298: çok yoğun kaynaklarda referansı karşılayan yaklaşık gram ve açıklama
test('B298 Günlük açıkları: yoğun kaynakta yaklaşık gram ve açıklama görünür', async ({ page }) => {
  for (const id of ['muz', 'elma', 'nohut']) { await page.goto('/#/food/' + id); await page.locator('[data-action="ex-add-day"]').click(); }
  await page.goto('/#/diary');
  const gaps = page.locator('.diary-gaps');
  await gaps.locator('summary').click();
  const b12 = gaps.locator('.gaps li').filter({ hasText: 'B12' });
  await expect(b12.locator('.dense-g').first()).toContainText(/≈ \d+ g referansı karşılar/);
  await expect(b12.locator('.dense-hint')).toContainText('büyük porsiyon gerekmez');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});

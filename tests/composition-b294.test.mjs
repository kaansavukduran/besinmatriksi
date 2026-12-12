import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { decodeDB } from '../src/foods-codec.js';
import { scaleItem, aggregate, isEstimate } from '../src/calc.js';
import { matrixCSV } from '../src/export.js';
import { recipeContributions } from '../src/recipe-sources.js';
import { compatible } from '../scripts/nutrient-supplements.mjs';

const { foods } = decodeDB(JSON.parse(readFileSync(new URL('../src/data/foods.json', import.meta.url))));
const form = (id, index = 0) => foods.find(food => food.id === id).forms[index];

test('Censored Ciqual values scale separately and do not count as measurements', () => {
  const kefir = form('su_kefiri');
  const half = scaleItem(kefir, 50);
  assert.equal(half.limits.fat, 0.25);
  assert.equal(half.limits.fiber, 'trace');
  assert.equal(half.v.fat, undefined);
  assert.match(matrixCSV(half, 'Kefir'), /< 0[.,]25;g;;Anses–Ciqual/);
  const total = aggregate([half, scaleItem(form('elma'), 100)]);
  assert.equal(total.cov.fat, 1);
  assert.equal(total.cov.fiber, 1);
  const [row] = recipeContributions({ items: [{ g: 50 }] }, () => kefir, 'fat', 0.5);
  assert.match(row.limit, /^< 0[.,]125 g$/);
  assert.equal(row.value, null);
  assert.equal(row.source, 'A');
  for (const f of foods.flatMap(food => food.forms)) {
    for (const key of Object.keys(f.limits ?? {})) assert.equal(scaleItem(f, 100).v[key], undefined);
  }
});

test('Label rounding and drink volume stay distinct from absent measurements', () => {
  const mulberry = form('kuru_dut');
  assert.ok(mulberry.labelRecord.declaredZero.includes('fat'));
  assert.equal(mulberry.v.fat, 0);
  assert.equal(mulberry.s.fat, 'T');
  const drink = form('salgam_suyu');
  assert.equal(drink.volumeMeasurement.values.fat, 0);
  assert.equal(scaleItem(drink, 100).v.fat, undefined);
});

test('Recipe profiles are estimates with known protein coverage and no cooking losses', () => {
  const latte = scaleItem(form('latte_sutlu'), 50);
  assert.equal(latte.v.lys, 110.85);
  assert.ok(isEstimate(latte, 'lys'));
  for (const food of foods) for (const f of food.forms) {
    for (const [key, pct] of Object.entries(f.aminoCoverage || {})) {
      assert.ok(f.recipeOf && !f.recipeYield && pct >= 95 && pct <= 100);
      assert.ok(f.v[key] > 0 && f.s[key] === 'r');
    }
  }
});

test('Study-specific difference and energy calculations stay separate from raw measurements', () => {
  const apricot = form('gun_kurusu_kayisi');
  const scaled = scaleItem(apricot, 50);
  assert.equal(apricot.v.energy, undefined);
  assert.ok(Math.abs(scaled.v.carb - 36.02) < 1e-8);
  assert.ok(Math.abs(scaled.v.energy - (1.22 * 3.36 + 0.33 * 8.37 + 36.02 * 3.6)) < 1e-8);
  assert.ok(isEstimate(scaled, 'energy_kj'));
  assert.equal(scaled.v.fiber, undefined);
  assert.equal(scaled.v.carb_avail, undefined);
  assert.equal(scaleItem(form('gun_kurusu_kayisi', 1), 100).v.energy, 280);
  const sumac = scaleItem(form('sumak'), 100);
  assert.equal(sumac.v.se, 6.5);
  assert.equal(sumac.v.ca, 21.553);
  assert.equal(sumac.v.energy, undefined);
});

test('Position-specific fatty acids stay within chain and MUFA totals', () => {
  assert.ok(!compatible({ mufa: 0.5, f20d1_total: 11 }, { f18d1: 490 }));
  assert.ok(compatible({ mufa: 0.5, f18d1_c: 490 }, { f18d1: 480 }));
  assert.ok(!compatible({ mufa: 0.5, f18d1_c: 490 }, { f18d1: 491 }));
  assert.equal(form('tempeh', 3).v.carb, 15.4);
  assert.equal(form('tempeh', 1).v.lys, undefined);
});

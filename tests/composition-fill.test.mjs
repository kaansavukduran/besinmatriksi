import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { decodeDB } from '../src/foods-codec.js';
import { aggregate, assessAmino, isEstimate, scaleItem } from '../src/calc.js';
import { matrixCSV } from '../src/export.js';
import { fillBls, fillBeluga } from '../scripts/composition-fill.mjs';
import { NUTRIENTS } from '../src/nutrients.js';
import { sourceRecordId } from '../src/matrix.js';

const { foods } = decodeDB(JSON.parse(readFileSync(new URL('../src/data/foods.json', import.meta.url))));
const form = id => foods.find(food => food.id === id).forms[0];
const aa = NUTRIENTS.filter(n => n.aa).map(n => n.key);
const beluga = form('siyah_mercimek');
const lentil = form('yesil_mercimek');

test('Beluga uses the BL 0 h distribution, with a separate tryptophan proxy', () => {
  assert.equal(aa.length, 18);
  const ratio = 22.5 / 24.63;
  const pool = aa.filter(k => k !== 'trp').reduce((s,k) => s + lentil.v[k], 0);
  for (const k of aa) {
    assert.ok(beluga.v[k] > 0);
    assert.equal(beluga.s[k], k === 'trp' ? 'W' : 'Q');
  }
  assert.ok(Math.abs(beluga.v.his - ratio * pool * 2.76 / 100.02) < 1e-6);
  assert.equal(beluga.v.trp, ratio * 221);
  assert.equal(beluga.v.protein, 22.5);
  assert.equal(beluga.v.b12, undefined);
  const half = scaleItem(beluga, 50);
  assert.equal(half.v.lys, beluga.v.lys / 2);
  const total = aggregate([half, scaleItem(lentil, 100)]);
  assert.equal(total.v.lys, half.v.lys + 1720);
  assert.ok(assessAmino(total).complete && assessAmino(total).estimated);
  assert.ok(isEstimate(total, 'trp') && !isEstimate(total, 'protein'));
  assert.match(matrixCSV(half, 'Beluga'), /Mercimek tahmini/);
  assert.match(matrixCSV(total, 'Tarif'), /Karma · Tahmin/);
  assert.throws(() => fillBeluga({ ...beluga, key: 'haslanmis' }, lentil.v, aa));
});

test('BLS and Frida unit conversions, source records and guards', () => {
  const flour = form('nohut_unu');
  assert.equal(flour.s.lys, 'R');
  assert.equal(flour.bls.code, 'H720400');
  assert.equal(Math.round(flour.v.lys), 1453);
  const apple = form('elma_suyu');
  assert.equal(apple.fridaAmino, 194);
  assert.equal(apple.s.lys, 'J');
  assert.ok(Math.abs(apple.v.lys - 3 * 0.1 / 0.0625) < 1e-6);
  const protectedForm = { usda: flour.usda, v: { protein: 22, lys: 0 }, s: { lys: 'u' } };
  fillBls(protectedForm, aa);
  assert.equal(protectedForm.v.lys, 0);
  assert.equal(protectedForm.s.lys, 'u');
  for (const f of foods.flatMap(f => f.forms)) {
    for (const [k, s] of Object.entries(f.s)) {
      if (!['R', 'G', 'Q', 'W', 'J'].includes(s)) continue;
      assert.ok(f.v[k] > 0 && Number.isFinite(f.v[k]));
      assert.ok(sourceRecordId(s, f));
      assert.ok(!f.volumeMeasurement);
    }
  }
});

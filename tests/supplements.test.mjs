import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { decodeDB, decodeExt } from '../src/foods-codec.js';
import { aggregate, isEstimate, scaleItem } from '../src/calc.js';
import { sourceRecordId } from '../src/matrix.js';
import { supplement } from '../scripts/nutrient-supplements.mjs';
import { NUTRIENTS } from '../src/nutrients.js';

const read = file => JSON.parse(readFileSync(new URL('../src/data/' + file + '.json', import.meta.url)));
const { foods } = decodeDB(read('foods'));
const form = id => foods.find(f => f.id === id).forms[0];
const amino = NUTRIENTS.filter(n => n.aa).map(n => n.key);

test('CNF and MEXT keep per-food evidence in both catalogs and distinguish estimates', () => {
  const pizza = form('pizza_pepperoni');
  assert.deepEqual([pizza.v.his, pizza.v.lys, pizza.s.his, pizza.cnf], [340, 730, 'H', '6429']);
  assert.equal(scaleItem(pizza, 50).v.lys, 365);
  const gourd = form('kudret_nari');
  assert.equal(gourd.s.his, 'X');
  assert.equal(sourceRecordId('X', gourd), 'MEXT 06205');
  const mix = aggregate([pizza, gourd].map(r => scaleItem(r, 100)));
  assert.equal(mix.v.his, 366);
  assert.ok(isEstimate(mix, 'his'));
  for (const f of [...foods.flatMap(f => f.forms), ...decodeExt(read('foods-ext')).foods]) {
    for (const [k, tag] of Object.entries(f.s ?? f.fs ?? {})) {
      if (!['H', 'K', 'V', 'X'].includes(tag)) continue;
      assert.ok(f.v[k] > 0 && Number.isFinite(f.v[k]));
      assert.ok(sourceRecordId(tag, f));
      assert.equal(isEstimate({ s: { [k]: tag } }, k), ['K', 'X'].includes(tag));
      assert.ok(!f.volumeMeasurement);
    }
  }
});

test('supplement preserves existing zeros, explicit exclusions and parent limits', () => {
  const v = { protein: 1, pufa: 0, his: 0 }, s = { his: 'u' };
  supplement(form('pizza_pepperoni').usda.ndb, v, s, ['toc_b']);
  assert.equal(v.his, 0);
  assert.equal(s.his, 'u');
  for (const k of ['toc_b', 'lys', 'n3', 'n6']) assert.equal(v[k], undefined);
  assert.equal(form('nohut').v.mn, undefined);
});

test('FNDDS uses all protein contributors and does not infer profiles for heated recipes', () => {
  const dal = form('dal_tereyagli');
  assert.equal(dal.usda.aminoInputs.length, 3);
  assert.equal(dal.v.his, 242.2);
  assert.ok(amino.every(k => dal.s[k] === 'N' && dal.v[k] > 0));
  assert.equal(form('pad_thai').v.his, undefined);
  assert.equal(form('ceviche').v.his, undefined);
  assert.ok(isEstimate(scaleItem(form('semizotu'), 50), 'carb_avail'));
});

test('beta carotene equivalents require three compatible inputs and scale once', () => {
  const v = { bcarotene: 8, acarotene: 2, bcrypto: 6 };
  const s = { bcarotene: 'u', acarotene: 'u', bcrypto: 'u' };
  assert.equal(scaleItem({ v, s }, 50).v.bcar_eq, 6);
  assert.equal(scaleItem({ v: { ...v, bcrypto: undefined }, s }, 50).v.bcar_eq, undefined);
  assert.equal(scaleItem({ v, s: { ...s, bcrypto: 'V' } }, 50).v.bcar_eq, undefined);
  assert.equal(scaleItem({ v: { ...v, bcar_eq: 0 }, s }, 50).v.bcar_eq, 0);
});

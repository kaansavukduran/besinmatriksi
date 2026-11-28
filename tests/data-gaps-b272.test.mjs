import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { decodeDB } from '../src/foods-codec.js';
import { aggregate, scaleItem } from '../src/calc.js';
import { matrixCSV } from '../src/export.js';
import { sourceRecordId } from '../src/matrix.js';
import { recipeContributions } from '../src/recipe-sources.js';

const read = path => JSON.parse(fs.readFileSync(new URL('../' + path, import.meta.url), 'utf8'));
const { foods } = decodeDB(read('src/data/foods.json'));
function find(id, key = 'cig') {
  const food = foods.find(food => food.id === id);
  return { ...food.forms.find(form => form.key === key), name: food.tr };
}

test('B272 imports approved Frida cells with correct units and separate provenance', () => {
  const raw = read('data/raw/FRIDA_55_SUBSET.json');
  for (const row of raw.records) {
    const [id, formKey] = row.form.split('/');
    const item = find(id, formKey);
    for (const [key, { amount }] of Object.entries(row.values)) {
      assert.equal(item.v[key], amount, row.form + '/' + key);
      assert.equal(item.s[key], 'D');
    }
    assert.equal(sourceRecordId('D', item), 'Frida ' + row.id);
  }
  const chickpea = find('nohut', 'kuru');
  assert.equal(chickpea.v.mo, 190);
  assert.equal(chickpea.s.protein, 'u');
  assert.equal(find('nohut', 'haslanmis').s.mo === 'D', false);
  const amount = scaleItem(chickpea, 50);
  assert.equal(amount.v.mo, 95);
  assert.match(matrixCSV(amount, 'Nohut'), /95;µg;[^;]*;Frida 5\.5/u);
  const rows = recipeContributions({ items: [{ ref: {}, g: 50 }] }, () => chickpea, 'mo');
  assert.deepEqual(rows.map(row => [row.source, row.frida.id, row.value]), [['D', 1803, 95]]);
});

test('B272 keeps Ciqual total K2 and MK-4 distinct', () => {
  const rawEgg = find('yumurta');
  assert.equal(rawEgg.v.k2, 5.6);
  assert.equal(rawEgg.s.k2, 'A');
  assert.notEqual(rawEgg.s.mk4, 'A');
  assert.equal(sourceRecordId('A', rawEgg), 'Ciqual 22000');
  assert.equal(find('marul').v.chloride, 48);
  assert.equal(find('marul').v.iodine, 1.25);
});

test('B272 records the study and aggregates only measured fields', () => {
  const pekmez = find('uzum_pekmezi', 'kuru');
  const sumac = find('sumak', 'kuru');
  const mushroom = find('kanlica');
  assert.equal(pekmez.v.sugars, 43.84);
  assert.equal(pekmez.v.vitc, 2.368);
  assert.equal(pekmez.study.id, 'PT8');
  assert.equal(sumac.v.fiber, undefined);
  assert.equal(sumac.v.energy, undefined);
  assert.equal(mushroom.v.energy, 38);
  assert.equal(mushroom.v.protein, 2.35);
  const total = aggregate([scaleItem(pekmez, 25), scaleItem(mushroom, 50)]);
  assert.equal(total.v.sugars, 10.96);
  assert.equal(total.v.energy, 19);
  assert.equal(total.cov.energy, 1);
});

test('B273 matches dried reishi and preserves available carbohydrate as reported', () => {
  const reishi = find('reishi', 'kurutulmus');
  assert.equal(reishi.study.id, 'GL-YU-2020');
  assert.equal(reishi.study.url, 'https://doi.org/10.1155/2020/8821315');
  assert.equal(reishi.v.energy_kj, 751);
  assert.equal(reishi.v.energy, 179.49);
  assert.equal(reishi.v.carb_avail, 0.54);
  assert.equal(reishi.v.carb, undefined);
  assert.equal(reishi.v.fiber, 70.2);
  assert.equal(reishi.s.fiber, 'S');
  assert.equal(scaleItem(reishi, 50).v.fiber, 35.1);
});

test('B274 matches brewed peppermint and rooibos to their own measured BLS minerals', () => {
  for (const [foodId, recordId, potassium, manganese] of [
    ['nane_cayi', 'BLS-N721000', 14.4, 0.0182],
    ['rooibos_cayi', 'BLS-N601000', 1.81, 0.0271],
  ]) {
    const tea = find(foodId, 'demleme');
    assert.equal(tea.study.id, recordId);
    assert.equal(tea.usda, null);
    assert.equal(tea.v.k, potassium);
    assert.equal(tea.v.mn, manganese);
    assert.equal(tea.s.mn, 'S');
    assert.equal(tea.v.iodine, undefined);
    assert.equal(tea.v.energy, undefined);
    assert.equal(Object.keys(tea.v).length, 8);
  }
});

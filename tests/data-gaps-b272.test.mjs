import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { decodeDB } from '../src/foods-codec.js';
import { aggregate, scaleItem } from '../src/calc.js';
import { matrixCSV, volumeMeasurementCSV } from '../src/export.js';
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

test('B275 keeps label identity, declared gram basis and unknown values across food and recipe', () => {
  const labels = read('data/raw/LABEL_PROFILES_2026.json');
  for (const label of labels) {
    const matches = foods.flatMap(food => food.forms).filter(form => form.labelRecord?.id === label.id);
    assert.equal(matches.length, 1, label.id);
    assert.equal(matches[0].label, label.brand);
    assert.equal(matches[0].usda, null);
    if (label.servingMl != null) {
      assert.equal(matches[0].volumeMeasurement.ml, label.servingMl);
      assert.deepEqual(matches[0].volumeMeasurement.values, label.amounts);
      assert.deepEqual(matches[0].v, {});
      continue;
    }
    assert.deepEqual(Object.keys(matches[0].v).sort(), Object.keys(label.amounts).sort());
    const amount = scaleItem(matches[0], label.servingGrams);
    for (const [key, declared] of Object.entries(label.amounts)) {
      assert.ok(Math.abs(amount.v[key] - declared) < 1e-9, `${label.id}/${key}`);
      assert.equal(amount.s[key], 'T');
    }
  }
  const pea = find('bezelye_proteini', 'toz');
  const amounts = scaleItem(pea, 33);
  assert.ok(Math.abs(amounts.v.protein - 24) < 1e-9);
  assert.equal(amounts.v.vitd, undefined);
  assert.equal(sourceRecordId('T', pea), 'NOW Sports · DSLD-314493');
  assert.match(matrixCSV(amounts, 'Bezelye proteini'), /24;g;[^;]*;Ürün etiketi/u);
  const [row] = recipeContributions({ items: [{ ref: {}, g: 33 }] }, () => pea, 'protein');
  assert.equal(row.labelRecord.id, 'DSLD-314493');
  assert.ok(Math.abs(row.value - 24) < 1e-9);
});

test('B275 preserves beverage volume and omits it from gram-based totals', () => {
  const coffee = find('turk_kahvesi_sade', 'demleme');
  const sage = find('adacayi_demleme', 'demleme');
  const linden = find('ihlamur_cayi', 'demleme');
  assert.equal(coffee.volumeMeasurement.values.caffeine, 129.6);
  assert.equal(sage.volumeMeasurement.values.vitc, 0.665);
  assert.equal(linden.volumeMeasurement.values.fe, 0.0023);
  for (const item of [coffee, sage, linden]) assert.equal(item.volumeMeasurement.ml, 100);
  const sum = aggregate([scaleItem(coffee, 200), scaleItem(sage, 140), scaleItem(linden, 180)]);
  assert.deepEqual(sum.v, {});
  assert.match(volumeMeasurementCSV(coffee.volumeMeasurement, coffee.name), /129,6;mg;100 mL;BAWAZEER-TURKISH/u);
});

test('B277 keeps new K2 profiles, Frida records and label amino values traceable', () => {
  const mozzarella = find('mozzarella_inek');
  assert.equal(mozzarella.v.k2, 3.6);
  assert.equal(mozzarella.v.mk4, undefined);
  assert.equal(find('mozzarella').v.k2, undefined);
  assert.equal(foods.find(food => food.id === 'tempeh').forms[2].v.fiber, 6.2);
  assert.equal(find('tempeh', 'pismis').v.his, undefined);
  const pea = find('bezelye_proteini', 'toz');
  const amount = scaleItem(pea, 33);
  for (const key of ['his', 'ile', 'leu', 'lys', 'met', 'phe', 'thr', 'trp', 'val']) assert.ok(amount.v[key] > 0, key);
  assert.equal(Math.round(amount.v.lys), 1798);
  const total = aggregate([amount, scaleItem(find('tempeh', 'pismis'), 100)]);
  assert.equal(total.cov.lys, 1);
  assert.match(matrixCSV(total, 'Tarif'), /1798;mg;[^;]*;Ürün etiketi;1\/2/u);
});

test('B278 keeps different retail forms traceable and soft drinks on the declared basis', () => {
  const byId = id => foods.find(food => food.id === id);
  const [sample, dovido] = byId('gun_kurusu_kayisi').forms;
  assert.equal(sample.v.energy, undefined);
  assert.equal(dovido.v.energy, 280);
  assert.equal(dovido.v.fiber, 8.4);
  assert.equal(find('mercimek_filizi', 'filiz').v.fiber, 3.1);
  assert.deepEqual(byId('suzme_yogurt_tr').forms.map(form => form.v.fat), [2, 5.5]);
  const drink = find('salgam_suyu', 'icecek');
  const boza = find('boza', 'icecek');
  assert.match(volumeMeasurementCSV(drink.volumeMeasurement, drink.name), /1,5;g;100 mL;TR-DOGANAY-SALGAM/);
  const sum = aggregate([scaleItem(drink, 100), scaleItem(boza, 100)]);
  assert.equal(sum.v.energy, 90);
  assert.equal(sum.cov.energy, 1);
});

test('B279 distinguishes estimates from measured research data and preserves cooked-form gaps', () => {
  const mushroom = find('yumurta_mantari');
  assert.equal(mushroom.v.energy, 23);
  assert.equal(mushroom.s.energy, 'E');
  assert.equal(mushroom.v.fiber, 3);
  assert.equal(mushroom.s.fiber, 'E');
  assert.equal(mushroom.s.protein, 'S');
  const [row] = recipeContributions({ items: [{ ref: {}, g: 50 }] }, () => mushroom, 'energy');
  assert.equal(row.value, 11.5);
  assert.equal(row.study.id, 'CREA-006020');
  assert.equal(row.source, 'E');
  assert.match(matrixCSV(scaleItem(mushroom, 50), mushroom.name), /11,5;kcal;[^;]*;Kaynak tahmini/u);
  const tempeh = foods.find(food => food.id === 'tempeh').forms;
  assert.equal(tempeh[1].v.trp, undefined);
  assert.equal(tempeh[3].v.fiber, 10.2);
  assert.equal(tempeh[3].v.trp, 150);
  assert.equal(tempeh[3].s.trp, 'E');
  assert.equal(tempeh[3].s.fiber, 'S');
  const physalis = foods.find(food => food.id === 'altin_cilek').forms;
  assert.equal(physalis[0].v.fiber, undefined);
  assert.equal(physalis[1].v.fiber, 5.16);
  assert.equal(physalis[1].v.vite, 0.579);
  assert.equal(physalis[1].v.f18d1, 43.3);
  assert.equal(physalis[1].s.f18d1, 'E');
  assert.equal(physalis[1].v.f18d1_c, undefined);
});

test('B280 preserves alternate form identity, preparation and amino acid provenance', () => {
  const [usdaOkara, fresh, dry] = foods.find(food => food.id === 'okara').forms;
  assert.equal(usdaOkara.usda.ndb, '16130');
  assert.equal(usdaOkara.v.fiber, undefined);
  assert.equal(fresh.v.fiber, 11.5);
  assert.equal(dry.v.fiber, 43.6);
  const keys = ['his', 'ile', 'leu', 'lys', 'met', 'phe', 'thr', 'trp', 'val'];
  for (const key of keys) {
    assert.ok(fresh.v[key] > 0 && dry.v[key] > 0);
    assert.equal(fresh.s[key], 'S');
    assert.equal(dry.s[key], 'E');
  }
  const rows = recipeContributions({ items: [{ ref: 0, g: 100 }, { ref: 1, g: 20 }] }, i => [fresh, dry][i], 'trp');
  assert.deepEqual(rows.map(row => [row.value, row.source, row.study.id]), [[83, 'S', 'MEXT-04051'], [62, 'E', 'MEXT-04089']]);
  const pea = foods.find(food => food.id === 'bezelye_filizi').forms;
  assert.deepEqual(pea.slice(0, 2).map(form => form.usda.ndb), ['11316', '11317']);
  assert.equal(pea[2].v.fiber, 2.2);
});

test('B284 keeps food forms, composition and serving bases traceable', () => {
  const byId = id => foods.find(food => food.id === id);
  const seabream = byId('cipura').forms;
  assert.deepEqual(seabream.map(form => [form.ciqual.id, form.v.energy, form.v.iodine]), [
    ['26088', 129, 5], ['26080', 95.6, 40], ['27031', 148, undefined],
  ]);
  assert.equal(byId('yumurta').forms[1].usda.ndb, '01129');
  assert.equal(byId('yumurta').forms[2].v.iodine, 49.7);
  assert.equal(byId('yumurta_pismis').forms[2].usda.ndb, '01131');
  assert.equal(byId('yumurta_pismis').forms[4].v.iodine, 52);
  assert.equal(byId('taze_kasar').forms[0].v.ca, 785);
  assert.equal(byId('dana_pastirma').forms[0].labelRecord.id, 'TR-APIKOGLU-DANA-PASTIRMA');
  const [salep] = byId('salep').forms;
  assert.match(volumeMeasurementCSV(salep.volumeMeasurement, 'Salep'), /84;kcal;100 mL;TR-SEK-SALEP/u);
  const meal = aggregate([scaleItem(salep, 100), scaleItem(seabream[0], 100)]);
  assert.equal(meal.v.energy, 129);
  assert.equal(meal.cov.energy, 1);
});

test('B284 preserves MEXT amino acid estimates and measurements by source form', () => {
  const item = id => foods.find(food => food.id === id).forms.at(-1);
  const [matcha, isolate, tvp] = ['matcha', 'soya_izolat', 'tvp'].map(item);
  assert.deepEqual([matcha, isolate, tvp].map(form => [form.study.id, form.v.leu, form.s.leu]), [
    ['MEXT-16035', 2100, 'S'], ['MEXT-04057', 7000, 'S'], ['MEXT-04058', 5200, 'E'],
  ]);
  for (const acid of ['his', 'ile', 'leu', 'lys', 'met', 'phe', 'thr', 'trp', 'val']) {
    assert.ok(matcha.v[acid] > 0);
    assert.equal(tvp.s[acid], 'E');
  }
  assert.equal(matcha.v.carb_avail, undefined);
});

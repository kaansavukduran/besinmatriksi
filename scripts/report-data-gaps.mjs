// node scripts/report-data-gaps.mjs [--summary] [--extended]
import fs from 'node:fs';
import { decodeDB, decodeExt } from '../src/foods-codec.js';
import { isEstimate, scaleItem } from '../src/calc.js';
import { NUTRIENTS } from '../src/nutrients.js';

const args = new Set(process.argv.slice(2));
const read = file => JSON.parse(fs.readFileSync(new URL('../src/data/' + file, import.meta.url), 'utf8'));
const curated = decodeDB(read('foods.json')).foods.flatMap(food => food.forms.map((form, index) => ({
  id: food.id, category: food.cat, name: food.tr, form: form.label, index, v: form.v, s: form.s, limits: form.limits, study: form.study, volumeMeasurement: form.volumeMeasurement,
})));
const forms = args.has('--extended')
  ? (decodeExt(read('foods-ext.json')).foods ?? []).map(food => ({
      id: food.n, name: food.en, form: 'USDA SR28', index: 0, v: food.v, s: food.fs || {},
    }))
  : curated;

const rows = forms.map(form => ({ form, app: scaleItem(form, 100) }));
if (args.has('--summary')) {
  const grams = rows.filter(({ form }) => !form.volumeMeasurement);
  const byCategory = Map.groupBy(rows, ({ form }) => form.category ?? 'SR28');
  const nutrients = NUTRIENTS.map(nutrient => {
    const counts = { available: 0, missing: 0, upperBound: 0, trace: 0, assumedZero: 0, estimated: 0, calculated: 0, volumeReported: 0 };
    for (const { app } of grams) {
      if (app.v[nutrient.key] == null) {
        counts.missing++;
        const bound = app.limits?.[nutrient.key];
        if (bound === 'trace') counts.trace++;
        else if (bound != null) counts.upperBound++;
      } else {
        counts.available++;
        const source = app.s[nutrient.key];
        if (source === 'z') counts.assumedZero++;
        if (isEstimate(app, nutrient.key)) counts.estimated++;
        if (source === 'd') counts.calculated++;
      }
    }
    counts.volumeReported = forms.filter(form => form.volumeMeasurement?.values[nutrient.key] != null).length;
    return { key: nutrient.key, label: nutrient.label, unit: nutrient.unit, ...counts };
  });
  const unavailable = forms.filter(form => !form.volumeMeasurement && Object.keys(form.v).length === 0).map(({ id, index, name, form }) => ({ id, index, name, form }));
  const volumeOnly = forms.filter(form => form.volumeMeasurement).map(({ id, index, name, volumeMeasurement }) => ({ id, index, name, volumeMeasurement }));
  const categories = Array.from(byCategory, ([id, entries]) => {
    const gramEntries = entries.filter(({ form }) => !form.volumeMeasurement);
    return {
      id, gramForms: gramEntries.length,
      missingEnergy: gramEntries.filter(({ app }) => app.v.energy == null).length,
      missingFiber: gramEntries.filter(({ app }) => app.v.fiber == null).length,
      volumeOnlyForms: entries.length - gramEntries.length,
    };
  });
  console.log(JSON.stringify({ forms: forms.length, gramForms: grams.length, nutrientRows: NUTRIENTS.length, unavailable, volumeOnly, categories, nutrients }, null, 2));
} else {
  const csvCell = value => {
    let text = String(value ?? '');
    if (/^[=+\-@\t\r]/u.test(text)) text = "'" + text;
    return /[;"\r\n]/u.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text;
  };
  const header = ['Besin kimliği', 'Besin', 'Tüketim biçimi', 'Biçim indeksi', 'Kayıtlı sayısal alan', 'Görünen sayısal alan', 'Sayısal miktarı olmayan alan', 'Sayısal miktarı olmayan bileşenler (anahtar: ad)', 'Hacim ölçümü (gram dışında)'];
  const lines = rows.map(({ form, app }) => {
    if (form.volumeMeasurement) {
      const { ml, values, id } = form.volumeMeasurement;
      return [form.id, form.name, form.form, form.index, '', '', '', '', `${ml} mL · ${Object.keys(values).join(', ')} · ${id}`];
    }
    const missing = NUTRIENTS.filter(nutrient => app.v[nutrient.key] == null);
    return [form.id, form.name, form.form, form.index, Object.keys(form.v).length, NUTRIENTS.length - missing.length,
      missing.length, missing.map(nutrient => {
        const bound = app.limits?.[nutrient.key];
        const note = bound === 'trace' ? ' (eser)' : bound != null ? ` (< ${bound} ${nutrient.unit})` : '';
        return `${nutrient.key}: ${nutrient.label}${note}`;
      }).join(' | '), ''];
  });
  process.stdout.write('\ufeff' + [header, ...lines].map(row => row.map(csvCell).join(';')).join('\r\n') + '\r\n');
}

import { compatible } from './nutrient-supplements.mjs';
import frida from '../data/raw/FRIDA_55_AMINO.json' with { type: 'json' };
import bls from '../data/raw/BLS_4_SUBSET.json' with { type: 'json' };
import beluga from '../data/raw/BELUGA_AA.json' with { type: 'json' };
import { NUTRIENT_BY_KEY } from '../src/nutrients.js';
import { unitFactor } from '../data/usda-nutrients.mjs';

const records = new Map(bls.records.map(row => [row.ndb, row]));
if (records.size !== bls.records.length) throw Error('BLS eşlemesi yineleniyor');
const published = new Set(['Analyse', 'Literatur', 'Nährstoffdatenbank', 'Aggregation']);
const estimates = new Set(['Rezeptberechnung', 'Formelberechnung', 'Übernommener Wert', 'Musterberechnung', 'Reskalierung']);
const units = {
  'µg': 'vita_rae biotin cr mo fluoride vitk k2 b12 d3 d2 folate bcarotene cu mn',
  mg: 'chloride b6 vitc panto vite toc_b toc_g toc_d t3_a niacin thiamin riboflavin zn ca fe mg p k na',
  g: 'lactose sfa mufa pufa f4d0 f6d0 f8d0 f10d0 f12d0 f14d0 f15d0 f16d0 f18d0 f20d0 f22d0 f24d0 f14d1 f16d1 f18d1 f20d1 f22d1 fiber fiber_hmw fiber_lmw n3 n6 epa dpa dha aa_fa f20d2 f20d3 citric malic tartaric starch glucose fructose galactose maltose sucrose sugars fiber_sol fiber_insol la ala_fa',
};
const from = Object.fromEntries(Object.entries(units).flatMap(([unit, keys]) => keys.split(' ').map(k => [k, unit])));
const positive = n => Number.isFinite(n) && n > 0;
const sum = values => values.reduce((a, b) => a + b, 0);

// Scale only missing amino acids. Keep existing measurements, including zero.
export function fillBls(form, aa, aminoOnly = false) {
  const row = records.get(form.usda?.ndb);
  if (!row) return;
  const { v, s } = form;
  const added = {};
  if (!aminoOnly) {
    for (const [k, [amount, method]] of Object.entries(row.values)) {
      if (!positive(amount) || !from[k] || !(published.has(method) || estimates.has(method))) throw Error(row.code + '/' + k);
      if (v[k] == null) added[k] = amount * unitFactor(from[k], NUTRIENT_BY_KEY[k].unit);
    }
    // Do not discard a previously published component to fit a new sub-total.
    const limit = (cap, keys, factor = 1) => {
      if (cap == null || sum(keys.map(k => v[k] ?? added[k] ?? 0)) <= cap * factor + 1e-8) return;
      for (const k of keys) delete added[k];
    };
    limit(v.fiber, ['fiber_sol', 'fiber_insol']);
    limit(v.carb_avail ?? (v.carb != null && v.fiber != null ? v.carb - v.fiber : null), ['sugars', 'starch']);
    limit(v.sugars ?? added.sugars, ['glucose', 'fructose', 'sucrose', 'galactose', 'maltose', 'lactose']);
    limit(v.f18d2_t, ['la']);
    limit(v.f18d3_t, ['ala_fa']);
    limit(v.pufa, ['la', 'ala_fa', 'f20d2', 'f20d3', 'aa_fa', 'epa', 'dpa', 'dha', 'f22d2'], 1000);
    for (const [k, value] of Object.entries(added)) {
      // An assumed zero for total D does not refute a separately reported D2 result.
      if (!(k === 'd2' && s.vitd === 'z') && !compatible(v, { [k]: value })) continue;
      v[k] = value;
      s[k] = estimates.has(row.values[k][1]) ? 'R' : 'G';
    }
  }
  if (row.amino && positive(v.protein) && aa.some(k => v[k] == null)) {
    if (!positive(row.protein) || sum(Object.values(row.amino)) > 1.2 * row.protein) throw Error(row.code);
    const combined = sum(aa.map(k => v[k] ?? (row.amino[k] || 0) * 1000 * v.protein / row.protein));
    for (const [k, g] of Object.entries(row.amino)) {
      if (v[k] != null || combined > v.protein * 1200) continue;
      if (!aa.includes(k) || !positive(g)) throw Error(row.code + '/' + k);
      v[k] = g * 1000 * v.protein / row.protein;
      s[k] = 'R';
    }
  }
  if (Object.values(s).some(tag => tag === 'G' || tag === 'R')) return { code: row.code, name: row.name };
}

export function fillFridaAmino({ usda, v, s }, aa) {
  const record = frida.records.find(r => r.ndb === usda?.ndb);
  if (!record || !positive(v.protein) || aa.some(k => v[k] != null)) return;
  if (!positive(record.protein) || sum(Object.values(record.amino)) > 1200 * record.protein) throw Error(record.ndb);
  for (const [k, mg] of Object.entries(record.amino)) {
    if (!aa.includes(k) || !positive(mg)) throw Error(record.ndb + '/' + k);
    v[k] = mg * v.protein / record.protein;
    s[k] = 'J';
  }
  return record.id;
}

export function fillBeluga(form, lentil, aa) {
  const { v, s } = form;
  if (form.matvaretabellen?.id !== '06.256' || form.key !== 'kuru' || !positive(v.protein)) throw Error('Beluga kaydı');
  const keys = aa.filter(k => k !== 'trp');
  const total = sum(Object.values(beluga.percent));
  if (Math.abs(total - 100) > 0.05 || !keys.every(k => positive(beluga.percent[k])) ||
      ![...aa, 'protein'].every(k => positive(lentil[k]))) throw Error('Beluga profili');
  // Table 2 is % of 17 recovered AAs. Use the corresponding SR28 pool per g
  // of protein, never total protein as the pool. Trp is a separate proxy.
  const ratio = v.protein / lentil.protein;
  const pool = ratio * sum(keys.map(k => lentil[k]));
  for (const k of keys) if (v[k] == null) {
    v[k] = pool * beluga.percent[k] / total;
    s[k] = 'Q';
  }
  if (v.trp == null) {
    v.trp = ratio * lentil.trp;
    s.trp = 'W';
  }
}

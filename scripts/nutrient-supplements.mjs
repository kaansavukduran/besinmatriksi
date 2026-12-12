import canada from '../data/raw/CNF_2015_SUBSET.json' with { type: 'json' };
import japan from '../data/raw/MEXT_2023_SUBSET.json' with { type: 'json' };
import { NUTRIENT_BY_KEY } from '../src/nutrients.js';

const sources = [
  ['cnf', canada, 'H', 'K', [2, 4, 102, 107]],
  ['mext', japan, 'V', 'X', [1]],
].map(([id, data, reported, estimated, estimates]) => {
  const byNdb = new Map(data.records.map(r => [r.ndb, r]));
  if (byNdb.size !== data.records.length) throw Error(id + ' duplicate NDB');
  return { id, byNdb, reported, estimated, estimates };
});

const aminoKeys = Object.values(japan.columns['04']);
const groups = [
  ['protein', aminoKeys, 1200],
  ['fat', ['sfa', 'mufa', 'pufa'], 1],
  ['sfa', 'f4d0 f6d0 f8d0 f10d0 f12d0 f14d0 f15d0 f16d0 f18d0 f20d0 f22d0 f24d0'.split(' '), 1000],
  ['mufa', ['f14d1_total', 'f16d1_c', 'f18d1_c', 'f20d1_total', 'f22d1_c', 'f24d1_c'], 1000],
  ['pufa', ['la', 'ala_fa', 'f20d2', 'f20d3', 'aa_fa', 'epa', 'dpa', 'dha', 'f22d2'], 1000],
  ['pufa', ['n3', 'n6'], 1],
  ['n3', ['ala_fa', 'epa', 'dha', 'dpa'], 1000],
  ['n6', ['la', 'aa_fa', 'f20d2', 'f20d3'], 1000],
  ['f18d2_t', ['la'], 1], ['f18d3_t', ['ala_fa'], 1],
  ['trans', ['f18d1_trans'], 1000],
  ['fiber', ['fiber_hmw', 'fiber_lmw'], 1],
  ['fiber', ['fiber_sol', 'fiber_insol'], 1],
  ['carb', ['sugars', 'fiber', 'starch'], 1],
  ['sugars', ['fructose', 'glucose', 'sucrose', 'maltose', 'lactose', 'galactose'], 1],
  ['folate', ['food_folate', 'folic_acid'], 1],
  ['vitd', ['d2', 'd3'], 1],
  ['phytosterols', ['sitosterol', 'campesterol', 'stigmasterol'], 1],
];

// Reject only the proposed supplement when samples disagree. Never alter an earlier source.
export function compatible(v, additions) {
  const t = { ...v, ...additions };
  // Cis subsets overlap chain totals. Count each chain once, including other known chains.
  if (t.mufa != null && Object.keys(additions).some(k => /^f(14|16|18|20|22|24)d1$/.test(k))) {
    let total = 0;
    for (const length of [14, 16, 18, 20, 22, 24]) {
      const k = 'f' + length + 'd1';
      const cap = t[k + '_total'] ?? t[k + '_c'];
      if (cap != null && additions[k] > cap) return false;
      total += Math.max(t[k] ?? 0, cap ?? 0);
    }
    if (total > t.mufa * 1000 + 1e-6) return false;
  }
  for (const [parent, children, factor] of groups) {
    if (t[parent] == null || !(parent in additions || children.some(k => k in additions))) continue;
    const sum = children.reduce((a, k) => a + (t[k] ?? 0), 0);
    if (sum > t[parent] * factor + 1e-6) return false;
  }
  return true;
}

export function supplement(ndb, v, s, excluded = []) {
  const meta = {};
  for (const { id, byNdb, reported, estimated, estimates } of sources) {
    const row = byNdb.get(ndb);
    if (!row) continue;
    const amino = {};
    for (const [k, [value, flag]] of Object.entries(row.values)) {
      if (!NUTRIENT_BY_KEY[k] || !Number.isFinite(value) || value <= 0) throw Error(id + '/' + ndb + '/' + k);
      if (v[k] != null || excluded.includes(k)) continue;
      if (aminoKeys.includes(k)) {
        if (v.protein > 0) amino[k] = id === 'mext' ? value * v.protein / row.protein : value;
        continue;
      }
      if (!compatible(v, { [k]: value })) continue;
      v[k] = value;
      s[k] = estimates.includes(flag) ? estimated : reported;
      meta[id] = row.code;
    }
    if (Object.keys(amino).length && compatible(v, amino)) for (const [k, value] of Object.entries(amino)) {
      if (!Number.isFinite(value) || value <= 0) throw Error(ndb + '/' + k);
      v[k] = value;
      s[k] = id === 'mext' || estimates.includes(row.values[k][1]) ? estimated : reported;
      meta[id] = row.code;
    }
  }
  return meta;
}

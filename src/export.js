import { reportedLimit } from './limits.js';
// Matriksi Türkçe Excel uyumlu CSV'ye çevirir (; ayraç, ondalık virgül, UTF-8 BOM)
import { NUTRIENTS, NUTRIENT_BY_KEY, SECTIONS, SOURCES } from './nutrients.js';
import { referenceFor, normalizeSettings } from './settings.js';
import { derive } from './calc.js';
import { referenceLabel, percentColumnLabel } from './references.js';
import { L } from './i18n.js';
import { nutrientLabel } from './i18n-nutrients.js';

export const SRC = { u: 'USDA SR28', N: 'USDA FNDDS', F: 'USDA FDC', f: 'USDA Flavonoid', y: 'USDA İzoflavon', L: 'USDA SR Legacy', I: 'USDA İyot', C: 'USDA Kolin', P: 'USDA Proantosiyanidin', U: 'USDA Pürin', B: 'UK CoFID 2021', H: SOURCES.H.short, K: SOURCES.K.short, V: SOURCES.V.short, X: SOURCES.X.short, G: SOURCES.G.short, R: SOURCES.R.short, J: SOURCES.J.short, Q: SOURCES.Q.short, W: SOURCES.W.short, M: SOURCES.M.short, A: SOURCES.A.short, D: SOURCES.D.short, S: SOURCES.S.short, E: SOURCES.E.short, T: SOURCES.T.short, z: 'Varsayılan 0', r: 'Tahmin (tarif)', i: 'IFCT 2017', e: 'Tahmin', d: 'Hesap', m: 'Karma', k: 'Etiket' };
// CSV formül enjeksiyonunu önle (=, +, -, @ ile başlayan metin hücreleri)
const text = (s) => (/^[=+\-@\t\r]/.test(String(s)) ? "'" + s : s);
const num = (x) => (x == null ? '' : String(Number(x.toPrecision(6))).replace('.', ','));
const cell = (s) => (/[;"\n]/.test(s) ? `"${String(s).replace(/"/g, '""')}"` : String(s));

export function volumeMeasurementCSV(measurement, title) {
  const { ml, values, id, url } = measurement;
  const rows = [[text(title)], [], [L('Bileşen'), L('Miktar'), L('Birim'), L('Ölçüm temeli'), L('Kaynak')]];
  for (const [key, value] of Object.entries(values)) {
    const nutrient = NUTRIENT_BY_KEY[key];
    rows.push([nutrientLabel(nutrient), num(value), nutrient.unit, `${ml} mL`, `${id} · ${url}`]);
  }
  return '\ufeff' + rows.map(row => row.map(cell).join(';')).join('\r\n');
}

export function matrixCSV(r, title, settings = {}) {
  settings = normalizeSettings(settings);
  const efsa = settings.referenceMode === 'efsa';
  const rows = [[text(title)], [], [L('Bölüm'), L('Bileşen'), L('Miktar'), L('Birim'), percentColumnLabel(settings), L('Kaynak'), L('Kapsam'), ...(efsa ? [L('Referans türü'), L('Referans miktarı'), L('Referans birimi'), L('Referans yılı'), L('Referans kaynak/grup')] : [])]];
  for (const sec of SECTIONS) {
    for (const n of NUTRIENTS.filter((x) => x.section === sec.id)) {
      const x = r.v[n.key];
      const cov = r.cov && r.n > 1 ? `${r.cov[n.key] || 0}/${r.n}` : '';
      const ref = referenceFor(n, settings);
      rows.push([L(sec.title), nutrientLabel(n), x == null ? reportedLimit(r, n, false) || L('veri yok') : num(x), n.unit, x != null && ref.value ? num((x / ref.value) * 100) : '', x == null ? (r.limits?.[n.key] != null ? L(SRC.A) : '') : L(SRC[r.s[n.key]] || '') + (r.mixedEstimates?.[n.key] ? ' · ' + L('Tahmin') : ''), cov, ...(efsa ? [ref.type || '', ref.value == null ? '' : num(ref.value), ref.value == null ? '' : n.unit + '/' + L('gün'), ref.year || '', ref.title] : [])]);
    }
  }
  const d = derive(r);
  rows.push([], [L('Hesaplanan göstergeler')]);
  const add = (l, v) => v != null && rows.push([L('Gösterge'), L(l), num(v)]);
  add('PRAL (mEq)', d.pral); add('Omega-6 : Omega-3', d.n6n3); add('Na : K (molar)', d.naK);
  add('Fitat : Zn (molar)', d.phyZn); add('Fitat : Fe (molar)', d.phyFe); add('Fitat : Ca (molar)', d.phyCa); add('Oksalat : Ca (molar)', d.oxCa);
  if (d.aas) {
    const a = d.aas;
    const label = a.complete ? L("Amino asit skoru (sınırlayıcı: {a})", { a: L(a.limiting) })
      : a.raw != null ? L("Amino asit skoru (alt sınır, kısmi ölçüm)") : L("Amino asit skoru hesaplanamıyor");
    rows.push([L('Gösterge'), label + (a.estimated ? ' · ' + L('Tahmin') : ''), a.raw == null ? L('veri yok') : num(a.raw), '%']);
  }
  if (efsa) rows.push([], [L('Yüzde referansı'), referenceLabel(settings)]);
  return '﻿' + rows.map((r) => r.map((c) => cell(c ?? '')).join(';')).join('\r\n');
}

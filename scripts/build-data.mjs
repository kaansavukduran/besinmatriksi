import { supplement, compatible } from './nutrient-supplements.mjs';
import { fillBls, fillBeluga, fillFridaAmino } from './composition-fill.mjs';
import { curatedDietProfile } from '../data/diet-profiles.mjs';
// Ham kaynaklardan (data/raw) uygulamanın çevrimdışı veri dosyalarını üretir.
//   src/data/foods.json      küratörlü Türkçe katalog (USDA SR28 tam bileşim)
//   src/data/foods-ext.json  kayıpsız USDA SR28 geniş katalog (İngilizce özgün adlar)
// Kullanım: node scripts/build-data.mjs
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { USDA_NUTRIENTS, unitFactor } from '../data/usda-nutrients.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NUTRIENTS, NUTRIENT_BY_KEY } from '../src/nutrients.js';
import { FOODS, CATEGORIES, FORM_LABELS, ANIMAL_CATS } from '../data/catalog.mjs';
import { POPULAR, NICHE } from '../data/popularity.mjs';
import { COFID_MAP, COFID_KEYS, COFID_SUGARS, COFID_PRIMARY } from '../data/cofid-map.mjs';
import { encodeDB, decodeDB, encodeExt, decodeExt } from '../src/foods-codec.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const raw = (f) => fs.readFileSync(path.join(root, 'data/raw', f), 'utf8');

// ---------- USDA SR28 ----------
const unq = (s) => s.replace(/^~|~$/g, '');
const des = new Map();
for (const line of raw('FOOD_DES.txt').split(/\r?\n/)) {
  if (!line.trim()) continue;
  const f = line.split('^').map(unq);
  des.set(f[0], { grp: f[1], long: f[2], refDesc: f[7], refuse: f[8] === '' ? null : Number(f[8]), sci: f[9] });
}
const abbrev = new Map();
for (const line of raw('ABBREV.txt').split(/\r?\n/)) {
  if (!line.trim()) continue;
  const f = line.split('^').map(unq);
  if (f.length !== 53) throw new Error('ABBREV sütun sayısı beklenmedik: ' + f.length);
  abbrev.set(f[0], f);
}

// ---------- USDA tam bileşen tablosu ----------
const definitions = new Map(raw('NUTR_DEF.txt').split(/\r?\n/).filter(Boolean).map(line => {
  const fields = line.split('^').map(unq); return [fields[0], { unit: fields[1], description: fields[3] }];
}));
const mappings = new Map();
for (const n of NUTRIENTS) {
  const id = USDA_NUTRIENTS[n.key];
  if (id) {
    if (!definitions.has(id)) throw new Error('USDA bileşen tanımı yok: ' + id);
    mappings.set(id, { key: n.key, factor: unitFactor(definitions.get(id).unit, n.unit) });
  }
}
const fullValues = new Map();
// USDA Src_Cd 7 = "assumed zero": ölçülmeden 0 kabul edilmiş (ör. bitkide kolesterol, ette lif). Ölçülmüş 0'dan ayrı etiketlenir ('z').
const assumedZero = new Map();
const nutrientText = gunzipSync(fs.readFileSync(path.join(root, 'data/raw/NUT_DATA.txt.gz'))).toString('utf8');
for (const line of nutrientText.split('\n')) {
  if (!line) continue;
  const fields = line.split('^').map(unq);
  const mapping = mappings.get(fields[1]);
  if (!mapping || fields[2] === '') continue;
  const value = Number(fields[2]);
  if (!Number.isFinite(value) || value < 0) throw new Error('USDA miktarı geçersiz: ' + fields[0] + '/' + fields[1]);
  if (!fullValues.has(fields[0])) fullValues.set(fields[0], {});
  fullValues.get(fields[0])[mapping.key] = Number((value * mapping.factor).toPrecision(12));
  if (fields[5] === '7' && value === 0) { if (!assumedZero.has(fields[0])) assumedZero.set(fields[0], new Set()); assumedZero.get(fields[0]).add(mapping.key); }
}

// ---------- USDA flavonoid (3.3) ve izoflavon (2.1) veri tabanları (aynı NDB numaraları) ----------
// Kaynak/lisans: data/raw/USDA_FLAVONOID_SOURCES.json. Ölçülmeyen bileşen yazılmaz ("veri yok" ≠ 0).
const FLAV_MAP = { 749: 'catechin', 750: 'egc', 751: 'epicatechin', 752: 'ecg', 753: 'egcg', 794: 'gc', 756: 'thearubigins',
  758: 'eriodictyol', 759: 'hesperetin', 762: 'naringenin', 770: 'apigenin', 773: 'luteolin',
  785: 'isorhamnetin', 786: 'kaempferol', 788: 'myricetin', 789: 'quercetin',
  731: 'cyanidin', 741: 'delphinidin', 742: 'malvidin', 743: 'pelargonidin', 745: 'peonidin', 740: 'petunidin' };
const THEAFLAVINS = ['755', '791', '792', '793'];
const ISFL_MAP = { 710: 'daidzein', 711: 'genistein', 712: 'glycitein' };
function readCsvGz(file) {
  const text = gunzipSync(fs.readFileSync(path.join(root, 'data/raw', file))).toString('utf8');
  const [head, ...lines] = text.split(/\r?\n/).filter(Boolean);
  const cols = head.split(',');
  return lines.map((line) => { const f = line.split(',').map((x) => x.replace(/^"|"$/g, '')); return Object.fromEntries(cols.map((c, i) => [c, f[i]])); });
}
const flavValues = new Map(); // ndb -> { v: {key: mg}, s: 'f'|'y' }
function putFlav(ndb, key, val, tag) {
  const x = Number(val);
  if (val === '' || val == null || !Number.isFinite(x) || x < 0) return;
  if (!flavValues.has(ndb)) flavValues.set(ndb, { v: {}, s: {} });
  const e = flavValues.get(ndb); e.v[key] = Number(x.toPrecision(6)); e.s[key] = tag;
}
const theaf = new Map();
for (const r of readCsvGz('USDA_FLAV_R3.3_FLAV_DAT.csv.gz')) {
  if (FLAV_MAP[r.Nutr_no]) putFlav(r.NDB_No, FLAV_MAP[r.Nutr_no], r.Flav_Val, 'f');
  if (THEAFLAVINS.includes(r.Nutr_no) && r.Flav_Val !== '') { if (!theaf.has(r.NDB_No)) theaf.set(r.NDB_No, {}); theaf.get(r.NDB_No)[r.Nutr_no] = Number(r.Flav_Val); }
}
// Toplam teaflavin yalnız dört bileşenin hepsi ölçülmüşse (eksik toplam yazılmaz)
for (const [ndb, o] of theaf) if (THEAFLAVINS.every((k) => Number.isFinite(o[k]))) putFlav(ndb, 'theaflavins', String(THEAFLAVINS.reduce((a, k) => a + o[k], 0)), 'f');
for (const r of readCsvGz('USDA_ISOFLAV_R2.1_ISFL_DAT.csv.gz')) if (ISFL_MAP[r.Nutr_No]) putFlav(r.NDB_No, ISFL_MAP[r.Nutr_No], r.Isfl_Val, 'y');

// ---------- USDA FoodData Central Foundation Foods (2026-10-29, CC0) ----------
// Yalnız SR28'de ölçümü olmayan bileşenleri aynı NDB kaydının daha yeni analiziyle doldurur (SR28'i asla ezmez); etiket 'F'.
const FF_EXTRA = { '416': 'biotin', '316': 'mo', '314': 'iodine', '269.3': 'sugars', '526': 'cys', '236': 'citric', '243': 'malic',
  '248': 'quinic', '245': 'oxalate', '295': 'fiber_sol', '297': 'fiber_insol', '283': 'resistant_starch', '293.3': 'fiber_hmw', '293.4': 'fiber_lmw', '338.1': 'lutein', '338.2': 'zeaxanthin', '332': 'gcarotene', '288': 'raffinose', '289': 'stachyose' };
const FF_NAME = { 'Beta-glucan': 'beta_glucan', Verbascose: 'verbascose' }; // FDC'de numarasız bileşenler
const FF_UNIT = { G: 'g', MG: 'mg', UG: 'µg', 'µg': 'µg', g: 'g', mg: 'mg', KCAL: 'kcal', kcal: 'kcal', KJ: 'kJ', kJ: 'kJ' };
const ffByNdb = new Map();
{
  const numToKey = new Map(Object.entries(USDA_NUTRIENTS).map(([k, v]) => [v, k]));
  for (const [num, key] of Object.entries(FF_EXTRA)) numToKey.set(num, key);
  const unitOf = new Map(NUTRIENTS.map((n) => [n.key, n.unit]));
  const ff = JSON.parse(gunzipSync(fs.readFileSync(path.join(root, 'data/raw/USDA_FDC_FOUNDATION_2026-10-29.min.json.gz'))).toString('utf8'));
  for (const f of ff) {
    const v = {};
    for (const [num, name, unit, amount] of f.n) {
      const key = numToKey.get(num) || FF_NAME[name];
      if (!key || !unitOf.has(key) || !Number.isFinite(amount) || amount < 0) continue;
      const u = FF_UNIT[unit]; if (!u) continue;
      v[key] = Number((amount * unitFactor(u, unitOf.get(key))).toPrecision(8));
    }
    // Enerji: 208 yoksa Atwater genel faktörleri (957), o da yoksa özgül faktörler (958)
    if (v.energy == null) { for (const num of ['957', '958']) { const e = f.n.find((x) => x[0] === num && Number.isFinite(x[3])); if (e) { v.energy = e[3]; break; } } }
    if (Object.keys(v).length) ffByNdb.set(f.ndb, { v, fdcId: f.fdcId, desc: f.desc });
  }
}
// B211: tarif malzemelerinin hepsi bitkisel mi? SR28 besin grubu + açıklama (yağ grubunda hayvansal yağlar, tahıllarda yumurtalı erişte,
// tatlandırıcılarda bal/jelatin, içeceklerde süt elenir). Unlu mamuller (1800) içerik belirsiz olduğu için kabul edilmez.
const PLANT_GRPS = new Set(['0200', '0400', '0900', '1100', '1200', '1400', '1600', '1900', '2000']);
// B241: yağlı tohum/kuruyemiş ezmeleri (peanut/almond/cashew/sesame/sunflower/nut/seed/cocoa butter) bitkiseldir; yalın "butter" tereyağıdır
const NOT_PLANT = /\b(lard|tallow|(?<!(peanut|almond|cashew|sesame|sunflower seed|nut|seed|cocoa) )butter|ghee|chicken fat|fish oil|egg|eggs|honey|gelatin|whey|milk chocolate|cheese|cream|yogurt|animal)\b|(?<!(almond|soy|coconut|oat|rice) )\bmilk\b/i;
const LEAVENING = new Set(['18369', '18371', '18372']); // kabartma tozu / karbonat (mineral)
function recipeAllPlant(food) {
  if (!food.recipe || food.animal) return false;
  return food.recipe.every(([code]) => { const d = des.get(code); return !!d && (LEAVENING.has(code) || PLANT_GRPS.has(d.grp)) && !NOT_PLANT.test(d.long); });
}
// ---------- USDA FNDDS 2021-2023 (CC0): SR28'de kaydı olmayan hazır içecekler (Türk kahvesi, bitkisel sütlü latte...) ----------
const fndds = new Map(JSON.parse(gunzipSync(fs.readFileSync(path.join(root, 'data/raw/USDA_FNDDS_2021-2023_SUBSET.json.gz'))).toString('utf8')).map((f) => [f.code, f]));
const surveyInputs = JSON.parse(raw('USDA_FNDDS_AMINO_INPUTS.json')).records;

// FNDDS ingredient weights are for the whole recipe. Use only unheated, fully linked
// formulations, with SR28 amino acids for every protein contributor.
function surveyAmino(code, v, s) {
  const input = surveyInputs[code];
  if (!input || !v.protein || AA_KEYS.some(k => v[k] != null)) return;
  const parts = input.map(([ndb, g]) => ({ g, row: usdaValues(ndb) }));
  if (parts.some(({ g, row }) => !(g > 0) || row.protein == null)) throw Error(code);
  const sum = k => parts.reduce((a, { row, g }) => a + (row.protein > 0 ? g * row[k] : 0), 0);
  const protein = sum('protein');
  if (!protein || Math.abs(protein / parts.reduce((a, p) => a + p.g, 0) - v.protein) > 0.1 * v.protein) return;
  const mg = AA_KEYS.map(k => sum(k) * v.protein / protein);
  if (!mg.every(x => x > 0) || mg.reduce((a, x) => a + x, 0) > 1200 * v.protein) return;
  AA_KEYS.forEach((k, i) => { v[k] = round(mg[i]); s[k] = 'N'; });
  return input;
}
function fnddsForm(code) {
  const f = fndds.get(code);
  if (!f) throw new Error('FNDDS kodu yok: ' + code);
  const numToKey = new Map(Object.entries(USDA_NUTRIENTS).map(([k, v]) => [v, k]));
  const unitOf = new Map(NUTRIENTS.map((n) => [n.key, n.unit]));
  const v = {}, s = {};
  for (const [num, , unit, amount] of f.n) {
    const key = numToKey.get(num);
    if (!key || !unitOf.has(key) || !Number.isFinite(amount) || amount < 0) continue;
    const u = FF_UNIT[unit] || unit; if (!['g', 'mg', 'µg', 'kcal', 'kJ'].includes(u)) continue;
    v[key] = u === unitOf.get(key) ? amount : Number((amount * unitFactor(u, unitOf.get(key))).toPrecision(8));
    s[key] = 'N';
  }
  const aminoInputs = surveyAmino(code, v, s);
  const base = f.p.filter(([d, g]) => d && g > 0 && g <= 1000 && !/not specified/i.test(d)).map(([d, g]) => ({ g, label: trPortion(d), en: d }));
  return { v, s, portions: [...turkishMeasures(base), ...base], usda: { fndds: code, fdc: f.fdcId, desc: f.desc, ingredients: f.in, ...(aminoInputs ? { aminoInputs } : {}) } };
}

// ---------- USDA özel veri tabanları (kamu malı / CC0): SR Legacy 2018, İyot 4.0, Kolin 2, Proantosiyanidin 2.1 ----------
// Kaynak/lisans: data/raw/USDA_SPECIAL_DB_SOURCES.json. Yalnız boş hücreleri doldurur (SR28 > Flavonoid/İzoflavon > FDC > bunlar).
// Sıra önceliktir: L (SR Legacy, aynı kaydın 2016-18 analitik verisi) > I > C > P > U (Pürin; ad eşlemesi, incelendi). Satırlar analitik ölçümdür; 0 = ölçüldü, saptanmadı.
const INERT_NOT_ZERO = new Set(['iodine']);
// Fırınlamada korunduğu kabul edilen bileşenler (kütle korunumu; Maillard/oksidasyonla değişenler hariç)
const HEAT_STABLE = new Set(['energy', 'energy_kj', 'ash', 'protein', 'fat', 'sfa', 'mufa', 'pufa', 'carb', 'fiber', 'na', 'salt', 'k', 'ca', 'p', 'mg', 'fe', 'zn', 'cu', 'mn', 'se']);
const EXTRA_DBS = [['USDA_SR_LEGACY_2018_FILL.csv.gz', 'L'], ['USDA_SR_LEGACY_2018_B146_FILL.csv.gz', 'L'], ['USDA_IODINE_R4.csv.gz', 'I'], ['USDA_CHOLINE_R2.csv.gz', 'C'], ['USDA_PA_R2.1.csv.gz', 'P'], ['USDA_PURINE_R3.csv.gz', 'U']];
const extraByNdb = new Map(); // ndb ('F'+6 hane = yalnız Foundation) -> [[key, value, tag]]
{
  const unitOf = new Map(NUTRIENTS.map((n) => [n.key, n.unit]));
  for (const [file, tag] of EXTRA_DBS) for (const r of readCsvGz(file)) {
    if (!unitOf.has(r.nutrient_key)) throw new Error(`${file}: bilinmeyen bileşen ${r.nutrient_key}`);
    if (unitOf.get(r.nutrient_key) !== r.unit) throw new Error(`${file}: birim uyuşmuyor ${r.nutrient_key} ${r.unit}`);
    const x = Number(r.amount_per_100g); if (r.amount_per_100g === '' || !Number.isFinite(x) || x < 0) continue;
    if (!extraByNdb.has(r.ndb)) extraByNdb.set(r.ndb, []);
    extraByNdb.get(r.ndb).push([r.nutrient_key, Number(x.toPrecision(6)), tag]);
  }
}
function fillFromExtra(ndb, v, s) {
  let n = 0;
  for (const [k, x, tag] of extraByNdb.get(ndb) || []) if (v[k] == null) { v[k] = x; if (s) s[k] = tag; n++; }
  return n;
}


// ---------- UK CoFID 2021 (B191): yalnız elle eşlenmiş besinlerde, yalnız boş hücreler ----------
const cofid = JSON.parse(gunzipSync(fs.readFileSync(path.join(root, 'data/raw/CoFID_2021_SUBSET.json.gz'))).toString('utf8'));
const matvaretabellenData = JSON.parse(fs.readFileSync(path.join(root, 'data/raw/MATVARETABELLEN_SUBSET.json'), 'utf8'));
const matvaretabellen = new Map(matvaretabellenData.records.map(row => [row.id, row]));
const matvaretabellenIodine = new Map(matvaretabellenData.iodineRecords.map(row => [row.form, row]));
const ciqualData = JSON.parse(fs.readFileSync(path.join(root, 'data/raw/CIQUAL_2025_SUBSET.json'), 'utf8'));
const ciqual = new Map(ciqualData.records.filter(row => !row.form).map(row => [row.id, row]));
const ciqualMatches = new Map(ciqualData.records.filter(row => row.form).map(row => [row.form, row]));
const fridaMatches = new Map(JSON.parse(raw('FRIDA_55_SUBSET.json')).records.map(row => [row.form, row]));
const research = new Map([JSON.parse(raw('APRICOT_KUUS_TR_2026.json')), ...JSON.parse(raw('FOOD_STUDIES_2026.json'))]
  .map(record => [record.id, record]));
const labels = new Map(JSON.parse(raw('LABEL_PROFILES_2026.json')).map(record => [record.id, record]));
function appendCiqual(foodId, f) {
  const row = f.usda?.ndb ? ciqualMatches.get(`${foodId}/${f.key}`) : ciqual.get(f.ciqual.id);
  if (row.id !== f.ciqual.id) throw Error('Ciqual kimliği uyuşmuyor: ' + foodId);
  for (const [k, value] of Object.entries(row.extra ?? {})) {
    if (!NUTRIENT_BY_KEY[k] || !Number.isFinite(value) || value < 0 || (row.form && value === 0)) {
      throw Error(`Ciqual alanı geçersiz: ${foodId}/${k}`);
    }
    if (f.v[k] != null || !compatible(f.v, { [k]: value })) continue;
    f.v[k] = value;
    f.s[k] = 'A';
  }
  for (const [k, limit] of Object.entries(row.limits ?? {})) {
    if (row.form || !NUTRIENT_BY_KEY[k] || f.v[k] != null ||
        !(limit === 'trace' || (Number.isFinite(limit) && limit > 0))) throw Error(`Ciqual sınırı geçersiz: ${foodId}/${k}`);
    (f.limits ??= {})[k] = limit;
  }
}

function fillFromCiqual(foodId, key, v, s) {
  const row = ciqualMatches.get(`${foodId}/${key}`);
  if (!row) return null;
  const other = row.values;
  const missing = (row.nutrients ?? ['chloride']).filter(nutrient => v[nutrient] == null);
  if (!missing.length) return null;
  const compatible = (nutrient, tolerance) => Math.abs(v[nutrient] - other[nutrient]) <= tolerance;
  if (!compatible('water', 3) || !compatible('protein', 1) || !compatible('fat', 1) ||
      missing.includes('chloride') && !compatibleSodium(v, other)) {
    throw new Error(`Ciqual bileşim karşılaştırması geçersiz: ${row.form} (${row.id})`);
  }
  for (const nutrient of missing) {
    if (!['chloride', 'iodine', 'k2', 'fiber'].includes(nutrient) || !Number.isFinite(other[nutrient]) || other[nutrient] <= 0) {
      throw new Error(`Ciqual değeri geçersiz: ${row.form}/${nutrient}`);
    }
    v[nutrient] = other[nutrient];
    s[nutrient] = 'A';
  }
  return { id: row.id, name: row.name };
}
function fillFromFrida(foodId, key, v, s) {
  const row = fridaMatches.get(`${foodId}/${key}`);
  if (!row) return null;
  const other = row.comparison;
  const missing = Object.entries(row.values).filter(([nutrient]) => v[nutrient] == null);
  if (!missing.length) return null;
  const within = (nutrient, rel, abs) => Number.isFinite(v[nutrient]) && Number.isFinite(other[nutrient]) &&
    Math.abs(v[nutrient] - other[nutrient]) <= Math.max(abs, rel * v[nutrient]);
  if (!within('water', 0, 5) || !within('protein', 0.25, 1) || !within('fat', 0.3, 1.5) ||
      missing.some(([nutrient]) => nutrient === 'chloride') && !compatibleSodium(v, other)) {
    throw new Error(`Frida bileşim karşılaştırması geçersiz: ${row.form} (${row.id})`);
  }
  for (const [nutrient, { amount, unit, analyses }] of missing) {
    if (!['biotin', 'mo', 'iodine', 'chloride'].includes(nutrient) || NUTRIENT_BY_KEY[nutrient].unit !== unit ||
        !Number.isFinite(amount) || amount <= 0 || !Number.isInteger(analyses) || analyses < 1) {
      throw new Error(`Frida değeri veya birimi geçersiz: ${row.form}/${nutrient}`);
    }
    v[nutrient] = amount;
    s[nutrient] = 'D';
  }
  return { id: row.id, name: row.name };
}
function fillMatvaretabellenIodine(foodId, key, v, s) {
  const row = matvaretabellenIodine.get(`${foodId}/${key}`);
  if (!row || v.iodine != null) return null;
  const within = (nutrient, limit) => Math.abs(v[nutrient] - row[nutrient]) <= limit;
  if (new URL(row.url).origin !== 'https://www.matvaretabellen.no' || row.iodine.unit !== 'µg' ||
      !Number.isFinite(row.iodine.amount) || row.iodine.amount <= 0 || !within('water', 5) ||
      !within('protein', Math.max(1, 0.25 * v.protein)) || !within('fat', Math.max(1.5, 0.30 * v.fat))) {
    throw new Error(`Matvaretabellen iyot karşılaştırması geçersiz: ${row.form} (${row.id})`);
  }
  v.iodine = row.iodine.amount;
  s.iodine = 'M';
  return { id: row.id, name: row.name, url: row.url };
}
const cofNum = (x) => (typeof x === 'number' ? x : typeof x === 'string' && /^-?\d+(\.\d+)?$/.test(x.trim()) ? Number(x) : null);
let cofidFills = 0;
function fillFromCofid(foodId, formKey, v, s) {
  const code = COFID_MAP[foodId]?.[formKey];
  if (!code) return 0;
  const c = cofid[code];
  if (!c) throw new Error('CoFID kodu yok: ' + code + ' (' + foodId + ')');
  let n = 0;
  for (const [ck, key] of Object.entries(COFID_KEYS)) { const x = cofNum(c.v[ck]); if (x != null && v[key] == null) { v[key] = x; s[key] = 'B'; n++; } }
  if (Object.values(COFID_SUGARS).every((k) => v[k] == null)) for (const [ck, key] of Object.entries(COFID_SUGARS)) { const x = cofNum(c.v[ck]); if (x != null) { v[key] = x; s[key] = 'B'; n++; } }
  // Klorür tuzlama ve salamuraya duyarlı. Sodyum yalnız eşleşme kontrolünde kullanılır.
  const chloride = cofNum(c.v.chloride), sodium = cofNum(c.v.na);
  if (chloride != null && chloride >= 0 && sodium != null && v.na != null && v.chloride == null && !deviates(sodium, v.na, 0.25, 5)) {
    v.chloride = chloride; s.chloride = 'B'; n++;
  }
  cofidFills += n;
  return n;
}

// ---------- Veri tutarlılık kapıları (B157, veri denetimi) ----------
// 1) FDC dolgusu: aynı NDB'nin FDC numunesi ana bileşimde SR28'den belirgin sapıyorsa (farklı ürün/numune) boş hücre doldurulmaz.
const deviates = (a, b, rel, abs) => a != null && b != null && Math.abs(a - b) > Math.max(abs, rel * Math.max(a, b));
const compatibleSodium = (a, b) => Number.isFinite(a.na) && Number.isFinite(b.na) && !deviates(a.na, b.na, 0.25, 5);
const ffMismatch = (ff, v) => deviates(v.fat, ff.v.fat, 0.25, 1) || deviates(v.protein, ff.v.protein, 0.25, 1) || deviates(v.water, ff.v.water, 0, 5);
// 2) Alt bileşenler üst toplamı aşıyorsa başka kaynaktan (farklı numune) doldurulan alt bileşenler atılır; üstle aynı kaynaktakiler kalır.
const AA_KEYS = ['his', 'ile', 'leu', 'lys', 'met', 'phe', 'thr', 'trp', 'val', 'cys', 'tyr', 'arg', 'gly', 'pro', 'ala', 'asp', 'glu', 'ser'];
const EAA = ['his', 'ile', 'leu', 'lys', 'met', 'phe', 'thr', 'trp', 'val'];
const pairMax = (v, a, b) => Math.max(v[a] ?? 0, v[b] ?? 0);
const CHILD_GROUPS = [
  { parent: 'sfa', k: 1000, kids: ['f4d0', 'f6d0', 'f8d0', 'f10d0', 'f11d0', 'f12d0', 'f14d0', 'f15d0', 'f16d0', 'f18d0', 'f20d0', 'f22d0', 'f24d0'] },
  { parent: 'mufa', k: 1000, kids: ['f14d1', 'f14d1_total', 'f16d1', 'f16d1_c', 'f18d1', 'f18d1_c', 'f20d1', 'f20d1_total', 'f22d1', 'f22d1_c', 'f24d1', 'f24d1_c'],
    sum: (v) => pairMax(v, 'f14d1', 'f14d1_total') + pairMax(v, 'f16d1', 'f16d1_c') + pairMax(v, 'f18d1', 'f18d1_c') + pairMax(v, 'f20d1', 'f20d1_total') + pairMax(v, 'f22d1', 'f22d1_c') + pairMax(v, 'f24d1', 'f24d1_c') },
  { parent: 'pufa', k: 1000, kids: ['la', 'ala_fa', 'f20d2', 'f20d3', 'aa_fa', 'epa', 'dpa', 'dha', 'f22d2'] },
  { parent: 'sugars', k: 1, kids: ['fructose', 'glucose', 'sucrose', 'maltose', 'lactose', 'galactose'] },
  { parent: 'fiber', k: 1, kids: ['fiber_hmw', 'fiber_lmw'] },
  { parent: 'fiber', k: 1, kids: ['beta_glucan'] },
  { parent: 'choline', k: 1, kids: ['choline_free', 'choline_gpc', 'choline_pc', 'choline_ptdcho', 'choline_sm'] },
];
let gateDrops = 0;
function sanitize(v, s, base = 'u') {
  // Alkol: USDA'da alkolsüz besinlerin çoğunda ölçülmeden 0 yazılmış (varsayılan sıfır) → yalnız pozitif ölçümler gösterilir
  if (v.alcohol === 0) { delete v.alcohol; if (s) delete s.alcohol; }
  const tag = (k) => (s && s[k]) || base;
  // Esansiyel amino asitler proteinin %120'sinden fazlaysa (ör. kuru madde bazlı FDC mantar kayıtları) amino asitler gösterilmez
  const eaa = EAA.reduce((a, k) => a + (v[k] ?? 0), 0) / 1000;
  if (v.protein != null && eaa > 1.2 * v.protein + 0.05) for (const k of AA_KEYS) if (v[k] != null) { delete v[k]; if (s) delete s[k]; gateDrops++; }
  for (const g of CHILD_GROUPS) {
    if (v[g.parent] == null) continue;
    const sum = (g.sum ? g.sum(v) : g.kids.reduce((a, k) => a + (v[k] ?? 0), 0)) / g.k;
    if (sum <= v[g.parent] * 1.1 + 0.05) continue;
    for (const k of g.kids) if (v[k] != null && tag(k) !== tag(g.parent)) { delete v[k]; if (s) delete s[k]; gateDrops++; }
  }
}
// Only estimate missing amino acids when the known profile represents ≥95% of recipe protein.
function estimateRecipeAmino(parts, v, s) {
  if (!(v.protein > 0) || parts.some(x => !x.inert && x.v.protein == null)) return {};
  const contributors = parts.filter(x => x.v.protein > 0);
  const protein = xs => xs.reduce((a, x) => a + x.g * x.v.protein, 0);
  const total = protein(contributors);
  const additions = {}, coverage = {};
  for (const k of AA_KEYS) {
    if (v[k] != null) continue;
    const known = contributors.filter(x => x.v[k] != null);
    const covered = protein(known);
    if (!covered || covered < total * 0.95) continue;
    const value = round(v.protein * known.reduce((a, x) => a + x.g * x.v[k], 0) / covered);
    if (value > 0) {
      additions[k] = value;
      coverage[k] = Math.floor(covered / total * 100);
    }
  }
  if (!Object.keys(additions).length || !compatible(v, additions)) return {};
  Object.assign(v, additions);
  for (const k of Object.keys(additions)) s[k] = 'r';
  return { aminoCoverage: coverage };
}

function fillFromFoundation(ndb, v, s) {
  const ff = ffByNdb.get(ndb);
  if (!ff) return null;
  if (ffMismatch(ff, v)) return null;
  let n = 0;
  for (const [k, x] of Object.entries(ff.v)) if (v[k] == null) { v[k] = x; if (s) s[k] = 'F'; n++; }
  return n ? ff.fdcId : null;
}

// ---------- yardımcılar ----------
const round = (x) => {
  if (x === 0) return 0;
  const a = Math.abs(x);
  const digits = a >= 100 ? 1 : a >= 1 ? 3 : a >= 0.01 ? 4 : 6;
  return Number(x.toFixed(digits));
};

function usdaValues(ndb) {
  const row = abbrev.get(ndb);
  if (!row) throw new Error('USDA kodu bulunamadı: ' + ndb);
  const v = {};
  for (const n of NUTRIENTS) {
    if (n.u == null) continue;
    const s = row[n.u];
    if (s === '' || s == null) continue;
    v[n.key] = Number(s);
  }
  Object.assign(v, fullValues.get(ndb) || {});
  return v;
}

// Porsiyon açıklamalarını Türkçeleştir (bilinmeyen kısım İngilizce kalır).
const PORTION_WORDS = [
  [/\bNLEA serving\b/g, 'NLEA porsiyonu'],
  [/\bcups?\b/g, 'su bardağı (ABD cup)'],
  [/\btbsp\b|\btablespoons?\b/g, 'yemek kaşığı'],
  [/\btsp\b|\bteaspoons?\b/g, 'çay kaşığı'],
  [/\bfl oz\b/g, 'sıvı ons'],
  [/\boz\b/g, 'ons'],
  [/\blbs?\b/g, 'libre'],
  [/\bextra large\b/g, 'çok büyük'],
  [/\blarge\b/g, 'büyük'],
  [/\bmedium\b/g, 'orta'],
  [/\bsmall\b/g, 'küçük'],
  [/\bfruits?\b/g, 'meyve'],
  [/\bslices?\b/g, 'dilim'],
  [/\bpieces?\b/g, 'parça'],
  [/\bcloves?\b/g, 'diş'],
  [/\bleaf\b|\bleaves\b/g, 'yaprak'],
  [/\bstalks?\b/g, 'sap'],
  [/\bspears?\b/g, 'filiz'],
  [/\bpods?\b/g, 'kabuk/bakla'],
  [/\bnuts?\b/g, 'tane'],
  [/\bkernels?\b/g, 'tane'],
  [/\bseeds?\b/g, 'tohum'],
  [/\bberr(y|ies)\b/g, 'tane'],
  [/\bear\b/g, 'koçan'],
  [/\bhead\b/g, 'baş'],
  [/\bbunch\b/g, 'demet'],
  [/\bsprigs?\b/g, 'dal'],
  [/\bpackages?\b/g, 'paket'],
  [/\bcan\b/g, 'kutu'],
  [/\bbottle\b/g, 'şişe'],
  [/\bservings?\b/g, 'porsiyon'],
  [/\bchopped\b/g, 'doğranmış'],
  [/\bsliced\b/g, 'dilimlenmiş'],
  [/\bdiced\b/g, 'küp doğranmış'],
  [/\bshredded\b/g, 'rendelenmiş'],
  [/\bcubes\b/g, 'küp'],
  [/\bwhole\b/g, 'bütün'],
  [/\bpacked\b/g, 'bastırılmış'],
  [/\bground\b/g, 'öğütülmüş'],
  [/\bpitted\b/g, 'çekirdeksiz'],
  [/\bhalves\b/g, 'yarım'],
  [/\bmashed\b/g, 'ezilmiş'],
  [/\bpuree\b/g, 'püre'],
  [/\bjuice\b/g, 'suyu'],
  [/\bwedge\b/g, 'dilim'],
  [/\bstick\b/g, 'çubuk'],
  [/\bbar\b/g, 'tablet'],
  [/\bsquare\b/g, 'kare'],
  [/\bcontainer\b/g, 'kap'],
  [/\bblock\b/g, 'kalıp'],
  [/\bitem\b/g, 'adet'],
  [/\bsheets?\b/g, 'yaprak'],
  [/\bpeppers?\b/g, 'biber'],
  [/\bpotato\b/g, 'patates'],
  [/\bwithout\b/g, 'olmadan'],
  [/\bwith\b/g, 'ile'],
  [/\bskin\b/g, 'kabuk'],
  [/\bdia\b/g, 'çap'],
  [/\blong\b/g, 'uzun'],
  [/\bor\b/g, 'veya'],
  [/\band\b/g, 've'],
  [/\braw\b/g, 'çiğ'],
  [/\bcooked\b/g, 'pişmiş'],
  [/\bdrained\b/g, 'süzülmüş'],
  [/\bunprepared\b/g, 'hazırlanmamış'],
];
function trPortion(desc) {
  let s = desc.replace(/^\./, '0.').replace(/(\d)\.(\d)/g, '$1,$2');
  for (const [re, t] of PORTION_WORDS) s = s.replace(re, t);
  return s;
}
function usdaPortions(ndb) {
  const f = abbrev.get(ndb);
  const out = [];
  for (const [w, d] of [[f[48], f[49]], [f[50], f[51]]]) {
    if (!w || !d) continue;
    const g = Number(w);
    if (!(g > 0) || g > 1000) continue;
    out.push({ g: round(g), label: trPortion(d), en: d });
  }
  return [...turkishMeasures(out), ...out];
}
// Türk mutfak ölçüleri: USDA hacim ölçüsünden (cup 236,6 ml, tbsp 14,79 ml, tsp 4,93 ml) ml başına gram bulunup
// su bardağı 200 ml, yemek kaşığı 15 ml, çay kaşığı 5 ml için hesaplanır. Yaklaşıktır (d: 1 ile işaretli).
export function turkishMeasures(portions) {
  const ML = { cup: 236.6, tbsp: 14.79, tablespoon: 14.79, tsp: 4.93, teaspoon: 4.93, 'fl oz': 29.57 };
  let perMl = null, from = null;
  for (const p of portions) {
    const m = /^(\d*\.?\d+)\s*(cup|tbsp|tablespoon|tsp|teaspoon|fl oz)s?\b/i.exec(String(p.en).trim());
    if (!m) continue;
    const qty = Number(m[1]), unit = m[2].toLowerCase();
    if (!(qty > 0)) continue;
    perMl = p.g / (qty * ML[unit]); from = m[0];
    if (unit === 'cup') break; // en güvenilir: bardak ölçüsü
  }
  if (!(perMl > 0)) return [];
  const make = (ml, label, en) => ({ g: Math.round(perMl * ml * 10) / 10, label, en, d: 1, src: from });
  const out = [make(200, '1 su bardağı (200 ml)', '1 Turkish cup (200 ml)'), make(15, '1 yemek kaşığı (15 ml)', '1 tablespoon (15 ml)'), make(5, '1 çay kaşığı (5 ml)', '1 teaspoon (5 ml)')];
  return out.filter((p) => p.g > 0 && p.g <= 1000);
}


// ---------- küratörlü katalog ----------
const catIds = new Set(CATEGORIES.map((c) => c[0]));
const ids = new Set();
const foods = [];
let ifctLinked = 0, estimated = 0;
for (const food of FOODS) {
  if (ids.has(food.id)) throw new Error('Yinelenen id: ' + food.id);
  ids.add(food.id);
  if (!catIds.has(food.cat)) throw new Error('Bilinmeyen kategori: ' + food.cat);
  const forms = food.forms.map(([key, ndb, ifc, custom]) => {
    if (!FORM_LABELS[key]) throw new Error('Bilinmeyen form: ' + key);
    const v = {}, s = {}, alt = {}, sd = {};
    let usda = null, ic = null, cofidCode = null, iodineSource = null, ciqualSource = null, fridaSource = null;
    if (ndb?.startsWith('T')) {
      const record = labels.get(ndb.slice(1));
      if (!record) throw new Error('Ürün etiketi yok: ' + ndb);
      const { id, brand, url, servingGrams, servingMl, amounts } = record;
      const basis = servingGrams ?? servingMl;
      const zeros = record.declaredZero ?? [];
      if (zeros.some(k => amounts[k] !== 0)) throw Error('Etiket sıfırı geçersiz: ' + id);
      if (new URL(url).protocol !== 'https:' || !brand || !(basis > 0) || !Number.isFinite(basis) ||
          (servingMl != null && (servingGrams != null || key !== 'icecek'))) {
        throw new Error('Ürün etiketi geçersiz: ' + ndb);
      }
      for (const [nutrient, amount] of Object.entries(amounts)) {
        if (!NUTRIENT_BY_KEY[nutrient] || !Number.isFinite(amount) || amount < 0 || (amount === 0) !== zeros.includes(nutrient)) {
          throw new Error(`Ürün etiketi değeri geçersiz: ${id}/${nutrient}`);
        }
        v[nutrient] = amount / basis * 100;
        s[nutrient] = 'T';
      }
      const labelRecord = { id, brand, url, ...(zeros.length && { declaredZero: zeros }) };
      if (servingMl != null) {
        const volumeMeasurement = { ...labelRecord, ml: servingMl, values: amounts };
        return { key, label: custom || FORM_LABELS[key], usda: null, labelRecord, ifct: null, estFrom: null, portions: [], v: {}, s: {}, volumeMeasurement };
      }
      return { key, label: custom || FORM_LABELS[key], usda: null, labelRecord, ifct: null, estFrom: null, portions: [], v, s };
    }
    if (ndb?.startsWith('S')) {
      const record = research.get(ndb.slice(1));
      if (!record) throw new Error('Araştırma kaydı yok: ' + ndb);
      const reference = new URL(record.url);
      const isBlsRecord = reference.origin === 'https://www.blsdb.de' && reference.pathname === '/food' && /^\d+$/.test(reference.searchParams.get('foodId') ?? '');
      const isCreaRecord = reference.origin === 'https://www.alimentinutrizione.it' && /^\/tabelle-nutrizionali\/\d+$/.test(reference.pathname);
      const isBahceArticle = reference.origin === 'https://dergipark.org.tr' && /^\/en\/pub\/bahce\/article\/\d+$/.test(reference.pathname);
      const isMextRecord = reference.origin === 'https://fooddb.mext.go.jp' && reference.pathname === '/details/details.pl' && /^\d+_\d{5}_\d+$/.test(reference.searchParams.get('ITEM_NO') ?? '');
      if (reference.origin !== 'https://doi.org' && !isBlsRecord && !isCreaRecord && !isBahceArticle && !isMextRecord) throw new Error('Araştırma kaynağı geçersiz: ' + ndb);
      const { id, author, year, url, values, basisMl, estimated = [] } = record;
      if (estimated.some(key => !Object.hasOwn(values, key)) || (basisMl != null && estimated.length)) {
        throw new Error('Tahmini araştırma alanı geçersiz: ' + id);
      }
      for (const [nutrient, amount] of Object.entries(values)) {
        if (!NUTRIENT_BY_KEY[nutrient] || !Number.isFinite(amount) || amount <= 0) {
          throw new Error(`Araştırma değeri geçersiz: ${id}/${nutrient}`);
        }
        v[nutrient] = amount;
        s[nutrient] = estimated.includes(nutrient) ? 'E' : 'S';
      }
      if (basisMl != null) {
        if (!Number.isFinite(basisMl) || basisMl <= 0 || !['demleme', 'icecek'].includes(key)) throw new Error('Hacim temeli geçersiz: ' + ndb);
        const volumeMeasurement = { id, author, year, url, ml: basisMl, values };
        return { key, label: custom || FORM_LABELS[key], usda: null, ifct: null, estFrom: null, portions: [], v: {}, s: {}, volumeMeasurement };
      }
      return { key, label: custom || FORM_LABELS[key], usda: null, study: { id, author, year, url }, ifct: null, estFrom: null, portions: [], v, s };
    }
    if (ndb?.startsWith('A')) {
      const row = ciqual.get(ndb.slice(1));
      if (!row || row.values.energy == null || row.values.protein == null) throw new Error('Ciqual profili eksik: ' + ndb);
      for (const [nutrient, amount] of Object.entries(row.values)) {
        if (!NUTRIENT_BY_KEY[nutrient] || !Number.isFinite(amount) || amount < 0 || (amount === 0 && nutrient !== 'fiber')) {
          throw new Error(`Ciqual birim/değer uyuşmuyor: ${row.id}/${nutrient}`);
        }
        v[nutrient] = amount;
        s[nutrient] = 'A';
      }
      return { key, label: custom || FORM_LABELS[key], usda: null, ciqual: { id: row.id, name: row.name }, ifct: null, estFrom: null, portions: [], v, s };
    }
    if (ndb?.startsWith('M')) {
      const row = matvaretabellen.get(ndb.slice(1));
      if (!row || new URL(row.url).origin !== 'https://www.matvaretabellen.no') throw new Error('Matvaretabellen kaydı yok: ' + ndb);
      for (const [nutrient, { amount, unit }] of Object.entries(row.values)) {
        if (NUTRIENT_BY_KEY[nutrient]?.unit !== unit || !Number.isFinite(amount) || amount < 0) {
          throw new Error(`Matvaretabellen birim/değer uyuşmuyor: ${row.id}/${nutrient}`);
        }
        v[nutrient] = amount; s[nutrient] = 'M';
      }
      return { key, label: custom || FORM_LABELS[key], usda: null, matvaretabellen: { id: row.id, name: row.name, url: row.url }, ifct: null, estFrom: null, portions: [], v, s };
    }
    if (ndb?.startsWith('B')) {
      const code = ndb.slice(1), profile = COFID_PRIMARY[code], record = cofid[code];
      if (!profile || !record) throw new Error('CoFID birincil kaynak kaydı yok: ' + code);
      for (const [column, nutrient] of Object.entries(profile.keys)) {
        const value = cofNum(record.v[column]);
        if (value != null && value >= 0) { v[nutrient] = value; s[nutrient] = 'B'; }
      }
      if (v.energy == null || v.carb_avail == null) throw new Error('CoFID temel bileşim eksik: ' + code);
      return { key, label: custom || FORM_LABELS[key], usda: null, cofid: code, cofidCalculated: profile.calculated, ifct: null, estFrom: null, portions: [], v, s };
    }
    if (ndb && ndb.startsWith('F')) {
      // Yalnız FDC Foundation'da olan besin (ör. aslan yelesi mantarı): tüm değerler FDC'den, etiket 'F'
      const ff = ffByNdb.get(ndb.slice(1));
      if (!ff) throw new Error('FDC Foundation kaydı yok: ' + ndb);
      const fs2 = Object.fromEntries(Object.keys(ff.v).map((k) => [k, 'F']));
      const fv = { ...ff.v }; fillFromExtra(ndb, fv, fs2);
      return { key, label: custom || FORM_LABELS[key], usda: { fdc: ff.fdcId, ffNdb: ndb.slice(1), desc: ff.desc }, ifct: null, estFrom: null, portions: [], v: fv, s: fs2 };
    }
    if (ndb && ndb.startsWith('N')) {
      const r = fnddsForm(ndb.slice(1));
      return { key, label: custom || FORM_LABELS[key], usda: r.usda, ifct: null, estFrom: null, portions: r.portions, v: r.v, s: r.s };
    }
    if (ndb) {
      const d = des.get(ndb);
      if (!d) throw new Error('FOOD_DES kodu yok: ' + ndb);
      Object.assign(v, usdaValues(ndb));
      for (const k of Object.keys(v)) s[k] = assumedZero.get(ndb)?.has(k) && v[k] === 0 ? 'z' : 'u';
      const fl = flavValues.get(ndb);
      if (fl) { Object.assign(v, fl.v); Object.assign(s, fl.s); }
      const ffId = fillFromFoundation(ndb, v, s);
      fillFromExtra(ndb, v, s);
      if (fillFromCofid(food.id, key, v, s) > 0) cofidCode = COFID_MAP[food.id][key];
      iodineSource = fillMatvaretabellenIodine(food.id, key, v, s);
      ciqualSource = fillFromCiqual(food.id, key, v, s);
      fridaSource = fillFromFrida(food.id, key, v, s);
      usda = { ndb, desc: d.long, refuse: d.refuse, refDesc: d.refDesc || null, sci: d.sci || null, ...(ffId ? { fdc: ffId } : {}) };
    }
    if (!ndb && food.recipe) {
      // Bileşik besin (ör. ayran): USDA malzemelerinden tarif oranıyla HESAPLANAN TAHMİN (etiket 'r'); ölçüm değildir.
      // Bir bileşen yalnız tüm malzemelerde ölçülmüşse yazılır. 'inert' malzemede (içme suyu, sofra tuzu) ölçülmemiş
      // organik bileşenler kimyasal olarak bulunmadığından 0 alınır; mineralleri USDA ölçümünden gelir.
      const parts = food.recipe.map(([code, g, inert]) => {
        if (code.startsWith('F')) {
          const ff = ffByNdb.get(code.slice(1)); if (!ff) throw new Error('Tarif Foundation kaydı yok: ' + code);
          const values = { ...ff.v }; fillFromExtra(code, values, null);
          return { code, g, inert: false, v: values, desc: ff.desc, fdc: ff.fdcId };
        }
        const d = des.get(code); if (!d) throw new Error('Tarif malzemesi yok: ' + code);
        const pv = usdaValues(code); const fl = flavValues.get(code); if (fl) Object.assign(pv, fl.v); fillFromFoundation(code, pv, null); fillFromExtra(code, pv, null);
        const bls = fillBls({ usda: { ndb: code }, v: pv, s: {} }, AA_KEYS, true);
        return { code, g, inert: !!inert, v: pv, desc: d.long, bls };
      });
      const total = parts.reduce((a, x) => a + x.g, 0);
      if (food.recipePortion != null && (!Number.isFinite(food.recipePortion) || food.recipePortion <= 0 || food.recipePortion > 1000)) throw new Error('Geçersiz tarif porsiyonu: ' + food.id);
      const v = {}, s = {};
      // Pişme verimi (ör. fırın): kayıp yalnız su sayılır; yalnız ısıya dayanıklı bileşenler yazılır (vitaminler, şeker türleri,
      // amino asitler, yağ asidi ayrıntısı ısıyla değişir → "veri yok"). yld = pişmiş ağırlık / çiğ toplam.
      const yld = food.recipeYield ? food.recipeYield / 100 : 1;
      if (!(yld > 0.3 && yld <= 1)) throw new Error('Geçersiz pişme verimi: ' + food.id);
      for (const n of NUTRIENTS) {
        if (yld < 1 && !HEAT_STABLE.has(n.key) && n.key !== 'water') continue;
        // İyot organik değil: sofra tuzu iyotlu olabilir, inert malzemede ölçülmemiş iyot 0 sayılmaz
        if (!parts.every((x) => x.v[n.key] != null || (x.inert && !INERT_NOT_ZERO.has(n.key))) || !parts.some((x) => x.v[n.key] != null)) continue;
        const sum = parts.reduce((a, x) => a + (x.v[n.key] ?? 0) * x.g, 0);
        const val = n.key === 'water' ? (sum - 100 * total * (1 - yld)) / (total * yld) : sum / (total * yld);
        if (val < 0) throw new Error('Pişme verimi suyu aşıyor: ' + food.id);
        v[n.key] = round(val); s[n.key] = 'r';
      }
      return { key, label: custom || FORM_LABELS[key], usda: null, ifct: null, estFrom: null,
        ...(yld === 1 && estimateRecipeAmino(parts, v, s)),
        recipeOf: parts.map((x) => ({ ...(x.fdc ? { fdc: x.fdc } : { ndb: x.code }), ...(x.bls && AA_KEYS.some(k => v[k] != null) ? { bls: x.bls.code } : {}), desc: x.desc, pct: Math.round((x.g / total) * 1000) / 10 })), ...(yld < 1 ? { recipeYield: food.recipeYield } : {}),
        portions: food.recipePortion ? [{ g: food.recipePortion, label: '1 fincan (tarif)', en: '1 cup (recipe)', r: 1 }] : key === 'icecek' ? [{ g: 200, label: '1 su bardağı (≈200 g)', en: '1 glass (≈200 g)' }] : [], v, s };
    }
    if (!ndb && food.fixed) {
      // Kimyasal formülden hesaplanan değer (ör. kreatin monohidrattaki kreatin); kaynak 'd' (hesap)
      const v = { ...food.fixed.v }, s = Object.fromEntries(Object.keys(v).map((k) => [k, 'd']));
      return { key, label: custom || FORM_LABELS[key], usda: null, ifct: null, estFrom: null, computed: true, portions: [{ g: 5, label: '1 ölçek (5 g)', en: '1 scoop (5 g)' }], v, s };
    }
    const unavailable = !ndb ? food.unavailable || 'Bu besin için dağıtıma uygun doğrulanmış bileşim kaydı henüz yok. Önceki IFCT verileri NIN yazılı izni doğrulanmadığı için bu sürüme dahil edilmedi.' : null;
    const portions = ndb ? usdaPortions(ndb) : [];
    return {
      key,
      label: custom || FORM_LABELS[key],
      usda,
      ...(cofidCode ? { cofid: cofidCode } : {}),
      ...(iodineSource ? { matvaretabellen: iodineSource } : {}),
      ...(ciqualSource ? { ciqual: ciqualSource } : {}),
      ...(fridaSource ? { frida: fridaSource } : {}),
      ifct: ic,
      estFrom: null,
      ...(unavailable ? { unavailable } : {}),
      portions,
      v, s,
      ...(Object.keys(alt).length ? { alt } : {}),
      ...(Object.keys(sd).length ? { sd } : {}),
    };
  });
  for (const f of forms) {
    if (f.v && f.s) sanitize(f.v, f.s, f.s && Object.values(f.s)[0] === 'r' ? 'r' : 'u');
    const bls = fillBls(f, AA_KEYS);
    if (bls) f.bls = bls;
    const fridaAmino = fillFridaAmino(f, AA_KEYS);
    if (fridaAmino) f.fridaAmino = fridaAmino;
    if (f.usda?.ndb) Object.assign(f, supplement(f.usda.ndb, f.v, f.s, food.drop?.[f.key]));
    if (f.ciqual) appendCiqual(food.id, f);
    if (food.id === 'siyah_mercimek' && f.key === 'kuru') fillBeluga(f, usdaValues('16069'), AA_KEYS);
    // Ham USDA ortalamasında aykırı numune (ör. kuru nohutta 329 mg Mn içeren tek örnek) → katalogda açıkça belirtilen bileşen gösterilmez
    for (const k of food.drop?.[f.key] || []) { if (f.v) delete f.v[k]; if (f.s) delete f.s[k]; }
  }
  foods.push({
    id: food.id, tr: food.tr, en: food.en, cat: food.cat,
    sci: forms.find((f) => f.usda?.sci)?.usda.sci || forms.find((f) => f.ifct?.sci)?.ifct.sci || null,
    allergens: food.allergens || [],
    dietary: curatedDietProfile(food, { recipePlant: recipeAllPlant(food) }),
    animal: !!food.animal || ANIMAL_CATS.includes(food.cat),
    ...(NICHE.has(food.id) ? { niche: true } : {}),
    note: food.note || null,
    forms,
  });
}

// Kategori içi yaygınlık sırası (data/popularity.mjs); listede olmayanlar katalog sırasıyla sona
{
  const catIdx = Object.fromEntries(CATEGORIES.map(([id], i) => [id, i]));
  const pos = new Map(foods.map((f, i) => [f.id, i]));
  const rank = (f) => { const r = (POPULAR[f.cat] || []).indexOf(f.id); return r < 0 ? 1e6 + pos.get(f.id) : r; };
  for (const [cat, ids] of Object.entries(POPULAR)) for (const id of ids) if (!foods.some((f) => f.id === id && f.cat === cat)) throw new Error('popularity: bilinmeyen/yanlış kategori ' + cat + '/' + id);
  foods.sort((a, b) => catIdx[a.cat] - catIdx[b.cat] || rank(a) - rank(b));
}

// ---------- geniş katalog: USDA SR28'in bütün grupları ----------
// SR28'in 8.789 kaynak kaydı, küratörlü NDB bağlantıları ve geniş katalog arasında
// kayıpsız bölünür. Marka / kesim / hazırlama / kalite farkı başka gıdayla eşitlenmez.
// Ürün adları kaynak yılındaki özgün tanımlardır; güncel ürün etiketi veya veganlık garantisi değildir.
const EXT_GROUPS = {
  '0100': 'Süt ürünleri ve yumurta (hayvansal)',
  '0200': 'Baharat ve otlar',
  '0300': 'Bebek ve çocuk gıdaları',
  '0400': 'Yağlar',
  '0500': 'Kümes hayvanları (hayvansal)',
  '0600': 'Çorbalar, soslar ve et suları',
  '0700': 'Sosis, salam ve işlenmiş et ürünleri',
  '0800': 'Kahvaltılık tahıllar',
  '0900': 'Meyveler ve meyve suları',
  '1000': 'Domuz eti (hayvansal)',
  '1100': 'Sebzeler ve sebze ürünleri',
  '1200': 'Kuruyemiş ve tohumlar',
  '1300': 'Sığır eti (hayvansal)',
  '1400': 'İçecekler',
  '1500': 'Balık ve kabuklular (hayvansal)',
  '1600': 'Baklagiller ve ürünleri',
  '1700': 'Kuzu, dana ve av eti (hayvansal)',
  '1800': 'Ekmek, hamur işleri ve unlu mamuller',
  '1900': 'Tatlılar ve şekerlemeler',
  '2000': 'Tahıllar ve makarna',
  '2100': 'Fast food',
  '2200': 'Hazır yemekler ve garnitürler',
  '2500': 'Atıştırmalıklar',
  '3500': 'Yerel ve geleneksel gıdalar (ABD)',
  '3600': 'Restoran ürünleri',
};
const ANIMAL_GROUPS = new Set(['0100', '0500', '1300', '1700', '1000', '1500']);
const PLANT_GROUPS = new Set(['0200', '0900', '1100', '1200', '1600', '2000', '0400']);
const ANIMAL = /\b(milk|cheese|butter|eggs?|chicken|beef|pork|ham|bacon|fish|tuna|salmon|shrimp|crab|lard|tallow|gelatin|honey|whey|casein|cream|creamed|yogurt|meat|turkey|lamb|veal|anchov\w*|clam|sardine|cod|oyster|ghee|sausage|frankfurters?|franks|bologna|cod liver|herring|menhaden|whale|seal|mutton|goose|duck|poultry|buttermilk|lactose|nonfat dry milk|sour cream|dairy)\b/i;
const PLANT_OK = /\b(soymilk|soy milk|almond milk|rice milk|coconut milk|coconut cream|oat milk|peanut butter|sesame butter|cashew butter|almond butter|nut butter|butternut|butterhead|butterbur|cocoa butter|shea|butter beans|milk substitute|coconut water|cream of wheat|cream of rice|cream[- ]style|vegetable broth|vegetable stock)\b/gi;
const AMBIGUOUS = /\b(meatless|meat[- ]free|non[- ]dairy|nondairy|imitation|egg substitute|vegetarian|vegan)\b/i;
const MIXED_PRODUCT = /\b(formula|meal replacement|whitener|souffle|pudding|pancakes?|salad|mayonnaise|margarine|dressing|veggie burgers?|prepared from recipe)\b/i;
// SR28 2015 katalogda bilinen marka tanımları; bu bayrak tüm ticari adları tespit ettiği iddiası taşımaz.
const KNOWN_BRAND = /\b(Clif|McDonald|Burger King|Dunkin|Red Bull|SlimFast|Slim-Fast|Carnation|Stouffer|Kellogg|Campbell|Gerber|Heinz|Kraft|Nestle|Nestlé|Quaker|Hershey|Toblerone|Subway|Wendy|Denny|Applebee|Cracker Barrel|Boston Market|Kentucky Fried|Pizza Hut|Taco Bell|Sbarro|Panera|Chick-fil-A|ZonePerfect|Vitasoy|Nasoya|Mori-Nu|Monster)\b/i;
const isBranded = (name) => /[A-Z]{4,}/.test(name.replace(/\bUSDA(?: Commodity)?\b/g, '')) || KNOWN_BRAND.test(name) || /\bAMP\b/.test(name);
function dietOf(group, name, branded, values) {
  if (ANIMAL_GROUPS.has(group)) return 'animal';
  if (AMBIGUOUS.test(name)) return 'unknown';
  if (ANIMAL.test(name.replace(PLANT_OK, ''))) return 'animal';
  // İz veya pozitif kolesterol bitkisel uygunluğu kanıtlamaz; içerik belirsizliğini koru.
  if (values.cholesterol > 0 || MIXED_PRODUCT.test(name) || /pasta.*fresh|fresh.*pasta/i.test(name)) return 'unknown';
  if (!branded && PLANT_GROUPS.has(group)) return 'plant';
  if (!branded && group === '1400' && /^(Water|Beverages, (tea|coffee|coconut water|almond milk|rice milk|soy))/i.test(name)) return 'plant';
  return 'unknown';
}
const curatedNdb = new Set(FOODS.flatMap((f) => f.forms.map((fm) => fm[1]).filter(Boolean)));
const ext = [];
for (const [ndb, d] of des) {
  if (!EXT_GROUPS[d.grp]) throw new Error('Geniş katalogda tanımsız USDA grubu: ' + d.grp);
  if (curatedNdb.has(ndb)) continue;
  const name = d.long;
  const branded = isBranded(name);
  const v = usdaValues(ndb);
  const fl = flavValues.get(ndb);
  if (fl) Object.assign(v, fl.v);
  const fsTags = fl ? { ...fl.s } : {};
  for (const k of assumedZero.get(ndb) || []) if (v[k] === 0 && !fsTags[k]) fsTags[k] = 'z';
  fillFromFoundation(ndb, v, fsTags);
  fillFromExtra(ndb, v, fsTags);
  sanitize(v, fsTags);
  const extra = supplement(ndb, v, fsTags);
  const diet = dietOf(d.grp, name, branded, v);
  ext.push({ ...extra, n: ndb, g: d.grp, en: name, sci: d.sci || null, r: d.refuse, rd: d.refDesc || null, p: usdaPortions(ndb), v,
    diet, ...(Object.keys(fsTags).length ? { fs: fsTags } : {}), ...(diet === 'animal' ? { a: 1 } : {}), ...(branded ? { branded: true } : {}) });
}
ext.sort((a, b) => a.en.localeCompare(b.en, 'en'));
const curatedSourceRecords = [...curatedNdb].filter((ndb) => des.has(ndb)).length;
const extMeta = { dataset: 'USDA SR28', sourceYear: 2015, sourceRecords: des.size, curatedSourceRecords,
  extendedRecords: ext.length, coveredSourceRecords: curatedSourceRecords + ext.length, excludedSourceRecords: 0,
  groups: Object.keys(EXT_GROUPS).length, brandedRecords: ext.filter((f) => f.branded).length,
  uncertainDietRecords: ext.filter((f) => f.diet === 'unknown').length };
if (extMeta.coveredSourceRecords !== extMeta.sourceRecords) throw new Error('USDA SR28 katalog kapsamı eksik veya yinelenmiş');

const outDir = path.join(root, 'src/data');
fs.mkdirSync(outDir, { recursive: true });
const allForms = foods.flatMap((f) => f.forms);
let recipeEstimatedForms = 0, recipeEstimatedCells = 0, assumedZeroCells = 0, foundationForms = 0, fnddsForms = 0;
for (const fm of allForms) {
  const vals = Object.values(fm.s || {});
  const rCount = vals.filter((x) => x === 'r').length;
  if (rCount) { recipeEstimatedForms++; recipeEstimatedCells += rCount; }
  assumedZeroCells += vals.filter((x) => x === 'z').length;
  if (fm.usda?.fdc && !fm.usda?.ndb && !fm.usda?.fndds) foundationForms++;
  if (fm.usda?.fndds) fnddsForms++;
}
const meta = {
  sources: 'USDA SR28 (2015) tam ASCII; USDA FoodData Central Foundation Foods (2026); USDA Flavonoid 3.3 (2018); USDA İzoflavon 2.1 (2015); USDA SR Legacy (2018); USDA İyot 4.0 (2024); USDA Kolin 2 (2008); USDA Proantosiyanidin 2.1 (2018); USDA Pürin 3 (2026); UK CoFID 2021 (boşluk doldurma); Matvaretabellen, Anses–Ciqual 2025, DTU Frida 5.5 ve BLS 4.0 (CC BY 4.0); Health Canada CNF 2015, MEXT 2023',
  sourcesEn: 'USDA SR28 (2015) full ASCII; USDA FoodData Central Foundation Foods (2026); USDA Flavonoid 3.3 (2018); USDA Isoflavone 2.1 (2015); USDA SR Legacy (2018); USDA Iodine 4.0 (2024); USDA Choline 2 (2008); USDA Proanthocyanidin 2.1 (2018); USDA Purine 3 (2026); UK CoFID 2021 (gap filling); Matvaretabellen, Anses–Ciqual 2025, DTU Frida 5.5 and BLS 4.0 (CC BY 4.0); Health Canada CNF 2015, MEXT 2023',
  dataPolicy: 'USDA public domain / CC0; IFCT ve IFCT tabanlı tahminler dağıtıma dahil değil',
  unavailableForms: allForms.filter((f) => f.unavailable).length,
  volumeOnlyForms: allForms.filter((f) => f.volumeMeasurement).length,
  curated: foods.length,
  forms: allForms.length,
  ifctLinked, estimated,
  recipeEstimatedForms, recipeEstimatedCells, assumedZeroCells, cofidFilledCells: cofidFills, foundationForms, fnddsForms,
  ext: ext.length,
};
// B245: kayıpsız sıkıştırılmış yazılır (src/foods-codec.js); yazmadan önce gidiş-dönüş eşitliği doğrulanır
{
  const plain = { meta, categories: CATEGORIES, animalCategories: ANIMAL_CATS, foods };
  const plainText = JSON.stringify(plain), packed = JSON.stringify(encodeDB(JSON.parse(plainText)));
  if (JSON.stringify(decodeDB(JSON.parse(packed))) !== plainText) throw new Error('foods.json sıkıştırma gidiş-dönüşü eşit değil');
  fs.writeFileSync(path.join(outDir, 'foods.json'), packed);
}
{
  const plainText = JSON.stringify({ meta: extMeta, groups: EXT_GROUPS, foods: ext }), packed = JSON.stringify(encodeExt(JSON.parse(plainText)));
  if (JSON.stringify(decodeExt(JSON.parse(packed))) !== plainText) throw new Error('foods-ext.json sıkıştırma gidiş-dönüşü eşit değil');
  fs.writeFileSync(path.join(outDir, 'foods-ext.json'), packed);
}
console.log('CoFID doldurulan hücre', cofidFills); console.log('tutarlılık kapısı: atılan hücre', gateDrops); console.log(meta, 'foods.json', (fs.statSync(path.join(outDir, 'foods.json')).size / 1024).toFixed(0) + ' KB', 'ext', (fs.statSync(path.join(outDir, 'foods-ext.json')).size / 1024).toFixed(0) + ' KB');

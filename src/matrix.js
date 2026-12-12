import { reportedLimit } from './limits.js';
// Besin matriksi görünümü (HTML üretimi)
import { NUTRIENTS, NUTRIENT_BY_KEY, SECTIONS, SOURCES, ALLERGENS } from './nutrients.js';
import { derive, assessAmino, isEstimate } from './calc.js';
import { esc, fmtNum, fmtAmount, fmtPct, pctText } from './util.js';
import { normalizeSettings, referenceFor } from './settings.js';
import { referenceLabel } from './references.js';
import { L, getLanguage } from './i18n.js';
import { dailyRefs, refKind } from './daily-ref.js';
import { nutrientLabel } from './i18n-nutrients.js';
import { renderMicronutrients } from './micronutrients.js';
import { aminoReference, aminoNote } from './amino-daily.js';
// B167: ölçüm kaynağı 0 bildirdiyse "kaynak 0" işareti (tüm ölçüm kaynakları; tahmin/hesap ve "Varsayılan 0" hariç)
const MEASURED_ZERO_SRC = new Set(['u', 'i', 'k', 'f', 'F', 'N', 'y', 'L', 'I', 'C', 'P', 'U', 'B', 'A']);

const nl = nutrientLabel;

const SRC_LABEL = { r: 'Tahmin (tarif)', u: 'USDA', N: 'USDA FNDDS', F: 'USDA FDC', f: 'USDA Flavonoid', y: 'USDA İzoflavon', L: 'USDA SR Legacy', I: 'USDA İyot', C: 'USDA Kolin', P: 'USDA Proantosiyanidin', U: 'USDA Pürin', B: 'UK CoFID 2021', H: SOURCES.H.short, K: SOURCES.K.short, V: SOURCES.V.short, X: SOURCES.X.short, G: SOURCES.G.short, R: SOURCES.R.short, J: SOURCES.J.short, Q: SOURCES.Q.short, W: SOURCES.W.short, M: SOURCES.M.short, A: SOURCES.A.short, D: SOURCES.D.short, S: SOURCES.S.short, E: SOURCES.E.short, T: SOURCES.T.short, z: 'Varsayılan 0', i: 'IFCT', e: 'Tahmin', d: 'Hesap', m: 'Karma', k: 'Etiket' };
const SRC_TITLE = {
  r: SOURCES.r.long, u: SOURCES.u.long, N: SOURCES.N.long, F: SOURCES.F.long, f: SOURCES.f.long, y: SOURCES.y.long, L: SOURCES.L.long, I: SOURCES.I.long, C: SOURCES.C.long, P: SOURCES.P.long, B: SOURCES.B.long, U: SOURCES.U.long, z: SOURCES.z.long, i: SOURCES.i.long, e: SOURCES.e.long,
  d: 'Diğer ölçülmüş değerlerden hesaplandı (ör. tuz = sodyum × 2,5)', m: 'Tarifteki malzemeler farklı kaynaklardan', k: 'Kullanıcının ürün etiketinden girdiği değer',
  H: SOURCES.H.long, K: SOURCES.K.long, V: SOURCES.V.long, X: SOURCES.X.long, G: SOURCES.G.long, R: SOURCES.R.long, J: SOURCES.J.long, Q: SOURCES.Q.long, W: SOURCES.W.long, M: SOURCES.M.long, A: SOURCES.A.long, D: SOURCES.D.long, S: SOURCES.S.long, E: SOURCES.E.long, T: SOURCES.T.long,
};

export function estimateNote(results) {
  const beluga = results.some(r => r.s.trp === 'W' || r.s.his === 'Q');
  return `<p class="hint estimate-note">${L("≈ Tahmini değer.")} ${beluga ? L("Beluga için 17 amino asidin dağılımı çimlendirilmemiş tohum çalışmasından alındı. Miktarlar protein ve genel kuru mercimek verileriyle hesaplandı. Triptofan yalnızca genel mercimek oranına dayanır.") : ''}</p>`;
}

export function dominantSource(sources) {
  const counts = {}; let total = 0;
  for (const t of Object.values(sources || {})) { counts[t] = (counts[t] || 0) + 1; total++; }
  const [best, n] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0] || [];
  return total >= 4 && n / total >= 0.5 ? best : null;
}

export function sourceRecordId(s, item) {
  if (!s || !item) return '';
  if (s === 'N' && item.usda?.fndds) return `FNDDS ${item.usda.fndds}`;
  if (s === 'F' && item.usda?.fdc) return `FDC ${item.usda.fdc}` + (item.usda.ndb ? ` (NDB ${item.usda.ndb})` : '');
  if ((s === 'u' || s === 'f' || s === 'y' || s === 'L' || s === 'I' || s === 'C' || s === 'P' || s === 'U' || s === 'z') && item.usda?.ndb) return `NDB ${item.usda.ndb}`;
  if (s === 'B' && item.cofid) return `CoFID ${item.cofid}`;
  if (s === 'M' && item.matvaretabellen) return `Matvaretabellen ${item.matvaretabellen.id}`;
  if (s === 'A' && item.ciqual) return `Ciqual ${item.ciqual.id}`;
  if ((s === 'H' || s === 'K') && item.cnf) return 'CNF ' + item.cnf;
  if ((s === 'V' || s === 'X') && item.mext) return 'MEXT ' + item.mext;
  if ((s === 'G' || s === 'R') && item.bls) return 'BLS ' + item.bls.code;
  if (s === 'J' && item.fridaAmino) return 'Frida ' + item.fridaAmino;
  if (s === 'Q') return '10.3389/fpls.2021.754287 · 06.256 · NDB 16069';
  if (s === 'W') return 'NDB 16069 · 06.256';
  if (s === 'D' && item.frida) return `Frida ${item.frida.id}`;
  if ((s === 'S' || s === 'E') && item.study) return `${L(item.study.author)} (${item.study.year}) · ${item.study.id}`;
  if (s === 'T' && item.labelRecord) return `${item.labelRecord.brand} · ${item.labelRecord.id}`;
  if (s === 'i' && item.ifct?.code) return `IFCT ${item.ifct.code}`;
  return '';
}

function srcChip(s, item) {
  if (!s) return '';
  const id = sourceRecordId(s, item);
  let record = '';
  if (s === 'N' && item?.usda?.fndds) record = ` · FNDDS ${item.usda.fndds} · ${item.usda.desc}`;
  else if (s === 'F' && item?.usda?.fdc) record = ` · FDC ${item.usda.fdc}${item.usda.ndb ? ` (NDB ${item.usda.ndb})` : ''}${item.usda.desc ? ` · ${item.usda.desc}` : ''}`;
  else if ((s === 'u' || s === 'f' || s === 'y') && item?.usda?.ndb) record = (s === 'u' ? ' · USDA SR28 (2015), NDB ' : ' · NDB ') + `${item.usda.ndb} · ${item.usda.desc}`;
  else if (s === 'B' && item?.cofid) record = ` · UK CoFID 2021, ${item.cofid}`;
  else if (s === 'i' && item?.ifct) record = ` · IFCT 2017, ${item.ifct.code} · ${item.ifct.name}`;
  else if (s === 'e' && item?.estFrom) record = ' · ' + L("IFCT 2017 çiğ kaynak kaydı: {r}; protein/yağ oranı ile tahmin", { r: item.estFrom });
  else if (id) record = ` · ${id}`;
  return `<span class="src src-${s}" title="${esc(L(SRC_TITLE[s]) + record)}">${L(SRC_LABEL[s])}</span>`;
}

function valueCell(n, x, cfg) {
  const { n: num, u } = fmtAmount(x, n.unit, cfg.precision);
  return `<span class="num">${num}</span> <span class="unit">${esc(u)}</span>`;
}

function row(n, r, cfg) {
  const x = r.v[n.key];
  const s = r.s[n.key];
  if (x == null) {
    const limit = reportedLimit(r, n);
    if (!limit) return { missing: true, html: '' };
    return { missing: false, html: `<div class="row" role="row" data-nutrient="${n.key}">
      <span class="lbl" role="cell">${esc(nl(n))}</span>
      <span class="val" role="cell">${esc(limit)}</span>
      <span class="pctc" role="cell"></span>
      <span class="meta" role="cell">${cfg.showSource ? srcChip('A', cfg.sourceItem) : ''}</span></div>` };
  }
  let pct = '';
  const aa = cfg.referenceMode !== 'custom' ? aminoReference(n.key, cfg.aminoProfile) : null;
  const ref = aa ? { value: aa.value, title: aa.title, label: L("Günlük ortalama ihtiyaç") } : referenceFor(n, cfg);
  if (cfg.showNrv && ref.value) {
    const p = (x / ref.value) * 100;
    pct = `<span class="nrv" title="${esc(ref.title)}; ${ref.label}: ${fmtNum(ref.value)} ${esc(n.unit)}">
      <span class="bar"><i style="width:${Math.min(100, p).toFixed(1)}%"></i>${p > 100 ? '<b class="over"></b>' : ''}</span>
      <span class="pct">${aa && r.cov && r.n > 1 && r.cov[n.key] < r.n ? '≥' : ''}${fmtPct(p)}${ref.type ? `<small class="ref-kind">${ref.type}</small>` : ''}</span></span>${aa?.joint ? `<small class="aa-joint">${esc(aa.joint)}</small>` : ''}`;
  }
  const extra = [];
  if (x === 0 && s === 'T') extra.push(`<span class="flag" title="${L('Etiketteki sıfır yuvarlamadan kaynaklanabilir.')}">${L('Etikette 0')}</span>`);
  if (x === 0 && MEASURED_ZERO_SRC.has(s)) extra.push(`<span class="flag" title="${L("Kaynak bu değeri 0 olarak bildiriyor (tespit sınırının altında olabilir)")}">${L("kaynak 0")}</span>`);
  if (cfg.showSd && r.sd?.[n.key] != null) extra.push(`<span class="sd" title="${L("IFCT standart sapması")}">± ${fmtAmount(r.sd[n.key], n.unit, cfg.precision).n}</span>`);
  if (cfg.showAlt && r.alt?.[n.key] != null) {
    const a = fmtAmount(r.alt[n.key], n.unit, cfg.precision);
    extra.push(`<span class="alt" title="${L("Aynı besinin IFCT 2017 ölçümü (farklı örnek). İki kaynak birlikte olası aralığı gösterir.")}">IFCT: ${a.n} ${esc(a.u)}</span>`);
  }
  if (r.cov && r.n > 1 && (r.cov[n.key] || 0) < r.n) {
    extra.push(`<span class="flag partial" title="${L("Bu bileşen yalnızca bazı malzemelerde ölçülmüş; toplam eksik olabilir")}">${L("kısmi {a}/{b}", { a: r.cov[n.key], b: r.n })}</span>`);
  }
  return {
    missing: false,
    html: `<div class="row" role="row" data-nutrient="${n.key}">
      <span class="lbl" role="cell">${esc(nl(n))}</span>
      <span class="val" role="cell">${isEstimate(r, n.key) ? '<span title="' + esc(L("Tahmin")) + '">≈</span>' : ''}${valueCell(n, x, cfg)}</span>
      ${pct ? `<span class="pctc" role="cell">${pct}</span>` : '<span class="pctc" role="cell"></span>'}
      <span class="meta" role="cell">${cfg.showSource && s !== cfg.baseSrc ? srcChip(s, cfg.sourceItem) : ''}${extra.join('')}</span>
    </div>`,
  };
}

function section(sec, r, cfg, open) {
  const list = NUTRIENTS.filter((n) => n.section === sec.id && !['energy_kj', 'ash', 'water'].includes(n.key));
  let html = '', sub = undefined, have = 0;
  const missing = [];
  for (const n of list) {
    if (n.key === 'energy') {
      if (r.v.energy == null) { missing.push(nl(n)); continue; }
      have++;
      const kj = r.v.energy_kj;
      const ref = referenceFor(n, cfg);
      const p = ref.value ? (r.v.energy / ref.value) * 100 : null;
      const kcalTxt = `${fmtNum(r.v.energy, cfg.precision)} <span class="unit">kcal</span>`;
      const kjTxt = kj != null ? `${fmtNum(kj, cfg.precision)} <span class="unit">kJ</span>` : '';
      // "ikisi" (varsayılan): kcal + kJ birlikte (B163); kJ ölçülmemişse yalnız kcal
      const amount = cfg.energyUnit === 'kj' && kjTxt ? kjTxt : cfg.energyUnit === 'both' && kjTxt ? `${kcalTxt} <span class="kj-alt">· ${kjTxt}</span>` : kcalTxt;
      html += `<div class="row" role="row"><span class="lbl" role="cell">${L("Kalori")}</span>
        <span class="val" role="cell"><span class="num">${isEstimate(r, "energy") ? "≈" : ""}${amount}</span></span>
        <span class="pctc" role="cell">${cfg.showNrv && p != null ? `<span class="nrv" title="${esc(ref.title)}; ${ref.label} ${fmtNum(ref.value)} kcal"><span class="bar"><i style="width:${Math.min(100, p).toFixed(1)}%"></i></span><span class="pct">${fmtPct(p)}</span></span>` : ''}</span>
        <span class="meta" role="cell">${cfg.showSource && r.s.energy !== cfg.baseSrc ? srcChip(r.s.energy, cfg.sourceItem) : ''}${r.cov && r.cov.energy < r.n ? `<span class="flag partial">${L("kısmi {a}/{b}", { a: r.cov.energy, b: r.n })}</span>` : ''}</span></div>`;
      continue;
    }
    const rr = row(n, r, cfg);
    if (rr.missing) {
      missing.push(nl(n));
      if (cfg.showMissing) {
        if (n.sub !== sub) { sub = n.sub; if (sub) html += `<div class="sub">${esc(L(sub))}</div>`; }
        html += `<div class="row miss" role="row"><span class="lbl" role="cell">${esc(nl(n))}</span><span class="val" role="cell">${L("veri yok")}</span><span class="pctc" role="cell"></span><span class="meta" role="cell"></span></div>`;
      }
      continue;
    }
    have++;
    if (n.sub !== sub) { sub = n.sub; if (sub) html += `<div class="sub">${esc(L(sub))}</div>`; }
    html += rr.html;
  }
  const total = have + missing.length;
  const missNote = missing.length && !cfg.showMissing
    ? `<button class="linkish miss-note" data-action="toggle-missing" title="${esc(missing.join(', '))}">${L("Veri yok: {n} bileşen · göster", { n: missing.length })}</button>`
    : '';
  const body = have
    ? `<div class="rows" role="table" aria-label="${esc(L(sec.title))}">${html}</div>${missNote}`
    : `<p class="empty">${L("Bu form için bu başlıkta ölçüm verisi yok.")} ${missing.length ? L("({n} bileşen tanımlı, hiçbiri ölçülmemiş.)", { n: missing.length }) : ''}</p>${cfg.showMissing ? `<div class="rows">${html}</div>` : ''}`;
  return `<details class="sec" data-sec="${sec.id}" ${open ? 'open' : ''}>
    <summary><span class="ico" aria-hidden="true">${cfg.emoji ? sec.icon : ''}</span><span class="st">${esc(L(sec.title))}</span>
    <span class="cov ${have ? '' : 'none'}" title="${L("Verisi olan bileşen / tanımlı bileşen")}">${have}/${total}</span></summary>
    ${sec.id === 'protein' && cfg.showNrv && cfg.referenceMode !== 'custom' ? `<p class="hint aa-reference">${esc(aminoNote(cfg.aminoProfile))}</p>` : ''}${body}</details>`;
}

// Kalori kutusunun üstünde: kalorinin protein / karbonhidrat / yağ / lif paylarını gösteren pasta (halka) grafik
export function macroPie(r, cfg, opts = {}) {
  const e = derive(r).energySplit;
  if (!e) return opts.compact ? `<div class="macro-pie mini none"><h4>${esc(opts.title || '')}</h4><p class="hint">${L("Makro verisi eksik; pasta çizilmedi.")}</p></div>` : '';
  const parts = [['p', L("Protein"), e.p, r.v.protein], ['c', L("Karbonhidrat"), e.c, r.v.carb_avail], ['f', L("Yağ"), e.f, r.v.fat], ['fib', L("Lif"), e.fib, r.v.fiber]];
  const R = 15.9155; // çevre = 100
  let off = 25, arcs = '';
  for (const [k, , pct] of parts) {
    if (pct <= 0) continue;
    arcs += `<circle r="${R}" cx="21" cy="21" fill="none" stroke="var(--sp-${k})" stroke-width="7" stroke-dasharray="${pct.toFixed(2)} ${(100 - pct).toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" data-part="${k}"/>`;
    off -= pct;
  }
  const label = parts.map(([, n, pct]) => `${n} ${fmtPct(pct)}`).join(', ');
  if (opts.compact) return `<div class="macro-pie mini" aria-label="${esc((opts.title || '') + ': ' + label)}"><h4>${esc(opts.title || '')}</h4>
    <svg viewBox="0 0 42 42" class="pie" role="img" aria-label="${esc(label)}"><circle r="${R}" cx="21" cy="21" fill="none" stroke="var(--line)" stroke-width="7"/>${arcs}</svg>
    <ul class="pie-legend">${parts.map(([k, n, pct]) => `<li data-part="${k}"><b class="sp-${k}"></b><span>${n}</span><strong>${fmtPct(pct)}</strong></li>`).join('')}</ul></div>`;
  if (opts.inline) return `<div class="macro-pie inline" data-sec="pasta" aria-label="${esc(L("Kalori dağılımı") + ': ' + label)}"><h4>${L("Kalori nereden geliyor?")}</h4>
    <svg viewBox="0 0 42 42" class="pie" role="img" aria-label="${esc(label)}"><circle r="${R}" cx="21" cy="21" fill="none" stroke="var(--line)" stroke-width="7"/>${arcs}</svg>
    <ul class="pie-legend">${parts.map(([k, n, pct]) => `<li data-part="${k}"><b class="sp-${k}"></b><span>${n}</span><strong>${fmtPct(pct)}</strong></li>`).join('')}</ul></div>`;
  return `<section class="card macro-pie" data-sec="pasta" aria-label="${esc(L("Kalori dağılımı") + ': ' + label)}">
    <h3>${L("Kalori nereden geliyor?")}</h3>
    <div class="pie-wrap"><svg viewBox="0 0 42 42" class="pie" role="img" aria-label="${esc(label)}"><circle r="${R}" cx="21" cy="21" fill="none" stroke="var(--line)" stroke-width="7"/>${arcs}</svg>
    <ul class="pie-legend">${parts.map(([k, n, pct, g]) => `<li data-part="${k}"><b class="sp-${k}"></b><span>${n}</span><strong>${fmtPct(pct)}</strong>${g != null ? `<small>${fmtAmount(g, 'g', cfg.precision).n} g</small>` : ''}</li>`).join('')}</ul></div>
    <p class="hint">${L("Kalorinin yüzde kaçının protein, karbonhidrat, yağ ve liften geldiği (Atwater genel faktörleri 4 / 4 / 9 / 2 kcal/g; yaklaşık).")}</p></section>`;
}

function ratioRow(label, val, fmt, verdict, help) {
  label = L(label); help = L(help); if (verdict) verdict = [verdict[0], L(verdict[1])];
  return `<div class="row"><span class="lbl">${label}</span><span class="val"><span class="num">${fmt}</span></span>
    <span class="pctc">${verdict ? `<span class="chip ${verdict[0]}">${verdict[1]}</span>` : ''}</span>
    <span class="meta"><span class="help" title="${esc(help)}">?</span></span></div>`;
}

function derivedCard(r, cfg, open) {
  const d = derive(r);
  let h = '';
  // Enerji dağılımı artık temel değer kartındaki pastada gösterilir (tekrar yok)
  const rows = [];
  if (d.protDensity != null) rows.push(ratioRow('Protein yoğunluğu', d.protDensity, `${fmtNum(d.protDensity)} g / 100 kcal`, null, '100 kcal enerji başına protein gramı.'));
  if (d.pral != null) rows.push(ratioRow('PRAL (seçilen miktar)', d.pral, `${fmtNum(d.pral)} mEq`, d.pral < 0 ? ['ok', 'alkali yönlü'] : ['warn', 'asit yönlü'],
    'Potansiyel böbrek asit yükü, Remer & Manz (1995): 0,49×protein + 0,037×P − 0,021×K − 0,026×Mg − 0,013×Ca. Tahmini bir göstergedir; sağlık sonucu değildir.'));
  if (d.n6n3 != null) rows.push(ratioRow('Omega-6 : Omega-3', d.n6n3, `${fmtNum(d.n6n3)} : 1`, null, 'Toplam n-6 / toplam n-3 (yoksa LA / ALA). Tek başına bir sağlık hedefi olarak kanıtı sınırlıdır; mutlak ALA ve LA miktarları daha anlamlıdır.'));
  if (d.naK != null) rows.push(ratioRow('Na : K (molar)', d.naK, fmtNum(d.naK), d.naK < 1 ? ['ok', '< 1'] : ['warn', '≥ 1'], 'WHO yetişkinler için Na:K molar oranının ≈ 1 veya altında olmasını önerir (2012 rehberlerinden türetilir).'));
  if (d.phyZn != null) rows.push(ratioRow('Fitat : Çinko (molar)', d.phyZn, fmtNum(d.phyZn), d.phyZn > 15 ? ['bad', '> 15 düşük emilim'] : d.phyZn > 5 ? ['warn', '5–15 orta'] : ['ok', '< 5'], 'WHO/FAO (2004) eşikleri: >15 düşük, 5–15 orta, <5 yüksek çinko biyoyararlanımı. Tek besine değil öğüne uygulanır.'));
  if (d.phyFe != null) rows.push(ratioRow('Fitat : Demir (molar)', d.phyFe, fmtNum(d.phyFe), d.phyFe > 1 ? ['bad', '> 1 emilim baskılanır'] : d.phyFe > 0.4 ? ['warn', '0,4–1'] : ['ok', '< 0,4'], 'Hurrell & Egli (2010): >1 demir emilimini belirgin baskılar; ideal <0,4 (C vitamini yoksa). Fermentasyon, ıslatma, filizlendirme fitatı azaltır.'));
  if (d.phyCa != null) rows.push(ratioRow('Fitat : Kalsiyum (molar)', d.phyCa, fmtNum(d.phyCa), d.phyCa > 0.24 ? ['warn', '> 0,24'] : ['ok', '≤ 0,24'], '>0,24 kalsiyum biyoyararlanımının azaldığına işaret eden eşik olarak kullanılır (Umeta ve ark. 2005).'));
  if (d.oxCa != null) rows.push(ratioRow('Oksalat : Kalsiyum (molar)', d.oxCa, fmtNum(d.oxCa), d.oxCa >= 1 ? ['warn', '≥ 1 molar oran'] : ['ok', '< 1'], 'Oksalat/kalsiyum molar oranı; bağlanmayı veya kişideki gerçek emilimi doğrudan ölçmez. Hazırlama biçimi ve oksalatın çözünürlüğü önemlidir.'));
  let aas = '';
  if (r.n > 0) {
    const a = d.aas || assessAmino(r);
    const score = a.raw == null ? L("Amino asit skoru hesaplanamıyor") : L("Amino asit skoru: {s}", { s: (a.complete ? '' : '≥') + pctText(fmtNum(a.raw)) });
    const reason = !a.proteinComplete ? L("Toplam protein ölçümü eksik; amino asit/protein oranı hesaplanamaz.") : a.basis === 0 ? L("Toplam protein 0; amino asit/protein oranı tanımsız.") : !a.complete ? L("Ölçümler kısmi. ≥ bilinen toplamın alt sınırıdır; eksik ölçüm, besin yetersizliği demek değildir.") : '';
    aas = `<div class="aas" data-aa-status="${a.complete ? 'complete' : a.raw == null ? 'unknown' : 'partial'}"><div class="aas-head"><b>${score}${a.estimated && a.raw != null ? ' · ' + L("Tahmin") : ''}</b>
      ${a.complete ? `<span class="chip ${a.raw >= 100 ? 'ok' : a.raw >= 75 ? 'warn' : 'bad'}">${L("Sınırlayıcı: {a}", { a: esc(L(a.limiting)) })}</span>` : `<span class="chip">${L("Sınırlayıcı amino asit belirlenemiyor")}</span>`}
      <span class="help" title="${L("WHO/FAO/UNU 2007 yetişkin referans örüntüsüne göre (mg/g protein). Sindirilebilirlik düzeltmesi YOK; PDCAAS/DIAAS değildir.")}${a.complete ? '' : ' ' + L("Bazı amino asitler ölçülmemiş.")}">?</span></div>
      ${reason ? `<p class="hint aa-reason">${reason}</p>` : ''}
      <div class="aabars">${a.rows.map((x) => `<div class="aabar" data-aa="${x.id}" title="${esc(L(x.label))}: ${x.mgPerG == null ? L("veri yok") : (x.complete ? '' : '≥') + fmtNum(x.mgPerG) + ' mg/g protein, ' + L("referans") + ' ' + x.ref}">
        <span class="aal">${esc(L(x.label))}${x.amount != null && x.ratio == null ? `<small class="aa-known">${L("Bilinen miktar: {a} mg", { a: fmtNum(x.amount) })}</small>` : ''}</span><span class="aat"><i class="${x.ratio == null ? 'na' : x.ratio >= 1 ? 'ok' : x.complete ? 'low' : 'partial'}" style="width:${x.ratio == null ? 0 : Math.min(150, x.ratio * 100) / 1.5}%"></i><em style="left:${100 / 1.5}%"></em></span>
        <span class="aav">${x.ratio == null ? L("veri yok") : (x.complete ? '' : '≥') + fmtPct(x.ratio * 100)}</span></div>`).join('')}</div>
      ${a.gaps.length ? `<details class="aa-gaps"><summary>${L("Eksik ölçümler: {n} malzeme", { n: a.gaps.length })}</summary><ul>${a.gaps.map(gap => `<li><b>${esc(gap.name || L("Malzeme {n}", { n: gap.index }))}</b>: ${gap.keys.map(k => esc(nl(NUTRIENT_BY_KEY[k]))).join(', ')}</li>`).join('')}</ul></details>` : ''}
      <p class="hint">${L("Çizgi = referans (%100). Çubuklar toplam proteinin amino asit örüntüsünü gösterir; günlük ihtiyaç yüzdesi değildir.")}</p></div>`;
  }
  const body = (h + (rows.length ? `<div class="rows">${rows.join('')}</div>` : '') + aas) || `<p class="empty">${L("Hesaplama için gerekli veriler yok.")}</p>`;
  return `<details class="sec" data-sec="hesap" ${open ? 'open' : ''}><summary><span class="ico">${cfg.emoji ? '🧮' : ''}</span><span class="st">${L("Hesaplanan göstergeler")}</span></summary>${body}</details>`;
}

function preparationNotes(r, item) {
  const v = r.v, d = derive(r), notes = [];
  const cat = item?.cat;
  if (v.fe > 0 && (d.phyFe > 1 || cat === 'baklagil' || cat === 'tahil'))
    notes.push('Bitkisel (hem olmayan) demir: C vitamini içeren bir besinle birlikte tüketmek emilimi artırır; çay/kahve ve yüksek fitat azaltır. Islatma, filizlendirme, ekşi maya/fermentasyon fitatı düşürür.');
  if (d.oxCa >= 1) notes.push('Yüksek oksalat/kalsiyum oranı kalsiyum emilimini azaltabilir; ancak gerçek emilim oksalatın çözünürlüğüne, öğüne ve hazırlama biçimine bağlıdır. Haşlayıp suyunu dökmek çözünür oksalatı azaltabilir.');
  if ((v.bcarotene || 0) + (v.lycopene || 0) + (v.lutzea || 0) + (v.lutein || 0) > 1000)
    notes.push('Karotenoidler yağda çözünür: az miktarda yağ ile ve ezilmiş/pişirilmiş biçimde biyoyararlanım artar.');
  if (cat === 'baklagil') notes.push('Kuru baklagilleri ıslatıp iyice pişirmek lektinleri ve tripsin inhibitörlerini büyük ölçüde etkisizleştirir; ıslatma suyunu dökmek rafinoz ailesi şekerlerini (gaz yapan GOS) azaltır.');
  if (v.vitc > 5 && item && !['cig', 'taze', 'suyu'].includes(item.form?.key))
    notes.push('C vitamini ısı ve suya duyarlıdır; haşlamada suya geçer. Buharda kısa pişirme kaybı azaltır.');
  if (v.ala_fa > 500 || v.n3 > 0.5) notes.push('ALA ışık, ısı ve oksijenle okside olur; serin, karanlık ve kapalı saklayın. Öğütülmüş tohumları kısa sürede tüketin.');
  if (['alg', 'mantar', 'soya'].includes(cat)) notes.push('Alg, mantar ve fermente ürünlerde ölçülen B12 değişken ve çoğu zaman insanlarda aktif olmayan analog biçimdedir; veganlar için güvenilir B12 kaynağı takviye veya zenginleştirilmiş üründür.');
  if (!notes.length) return '';
  return `<ul class="notes">${notes.map((n) => `<li>${esc(L(n))}</li>`).join('')}</ul><p class="hint">${L("Bunlar genel beslenme bilimi kurallarıdır; bu besine özgü ölçüm değildir.")}</p>`;
}

function toleranceCard(r, item, cfg, open) {
  const unknownAllergens = item?.custom || item?.ext;
  const al = (item?.allergens || []).map((a) => `<span class="chip warn">${esc(L(ALLERGENS[a] || a))}</span>`).join('');
  const rfo = ['raffinose', 'stachyose', 'verbascose', 'ajugose'].map((k) => r.v[k]).filter((x) => x != null);
  const rfoSum = rfo.reduce((a, b) => a + b, 0);
  const lines = [];
  lines.push(`<div class="kv"><span>${L("Alerjenler (AB 14 listesi)")}</span><span>${unknownAllergens ? `<span class="muted">${L("Bilgi girilmedi; ürün etiketini kontrol et")}</span>` : al || (item ? `<span class="chip ok">${L("Katalogda bildirilen yok")}</span>` : `<span class="muted">${L("tarif: malzemelere bak")}</span>`)}</span></div>`);
  lines.push(`<div class="kv"><span>Gluten</span><span>${unknownAllergens ? L("veri yok; ürün etiketi ve çapraz bulaşma bilgisi gerekli") : item?.allergens?.includes('gluten') ? L("İçerir") : item ? L("Tahıl kaynaklı gluten beklenmez (çapraz bulaşma ürüne göre)") : '–'}</span></div>`);
  lines.push(`<div class="kv"><span>FODMAP</span><span>${rfo.length === 4 ? L("Rafinoz ailesi (GOS) ölçülmüş: {g} g.", { g: fmtNum(rfoSum) }) + ' ' : rfo.length ? L("Rafinoz ailesi (GOS): en az {g} g ({n}/4 şeker ölçülmüş).", { g: fmtNum(rfoSum), n: rfo.length }) + ' ' : ''}${L("Porsiyon eşikleri: veri yok (Monash / FODMAP Friendly verileri lisanslı, bu uygulamada yok).")}</span></div>`);
  if (r.v.lactose != null) lines.push(`<div class="kv"><span>${L("Laktoz")}</span><span>${fmtNum(r.v.lactose)} g</span></div>`);
  lines.push(`<div class="kv"><span>${L("Histamin / biyojen aminler")}</span><span><b>${L("veri yok")}</b></span></div>`);
  if (item?.note) lines.push(`<div class="note">⚠️ ${esc(L(item.note))}</div>`);
  return `<details class="sec" data-sec="tolerans" ${open ? 'open' : ''}><summary><span class="ico">${cfg.emoji ? '🤧' : ''}</span><span class="st">${L("Alerji, intolerans ve uyarılar")}</span></summary><div class="kvs">${lines.join('')}</div></details>`;
}

function safetyExtra(cfg, open) {
  const items = ['Pestisit kalıntıları', 'Küf toksinleri (aflatoksin, okratoksin)', 'Akrilamid, PAH, nitrozaminler, 3-MCPD', 'Mikrobiyal bulaşma', 'Ambalajdan geçen maddeler'];
  return `<details class="sec" data-sec="kalinti" ${open ? 'open' : ''}><summary><span class="ico">${cfg.emoji ? '🧫' : ''}</span><span class="st">${L("Kalıntılar, bulaşanlar ve kapsam dışı")}</span></summary>
    <p class="empty">${L("Bu başlıklar ürün partisine, bölgeye ve işleme bağlıdır; uygulamadaki açık veri setlerinde ölçüm yok:")}</p>
    <div class="chips">${items.map((x) => `<span class="chip">${L(x)}: ${L("veri yok")}</span>`).join('')}</div>
    <p class="hint">${L("Glisemik indeks / glisemik yük: veri yok (yayımlanmış GI tabloları test koşuluna bağlı ve lisanslı).")}</p></details>`;
}

function identityCard(item, r, cfg, ctx) {
  const rows = [];
  if (ctx.recipe) {
    rows.push(['Tarif', esc(ctx.recipe.name)]);
    rows.push(['Malzeme sayısı', String(r.n)]);
    rows.push(['Ölçüm temeli', esc(ctx.basisLabel)]);
  } else {
    rows.push(['Besin', `${esc(item.name)}${item.sci ? ` <i class="sci">${esc(item.sci)}</i>` : ''}`]);
    rows.push(['Tüketim biçimi', esc(item.formLabel)]);
    const basis = item.custom && item.customLiquid
      ? `${fmtNum(r.grams)} mL · ${L("kaynak değerleri 100 mL başına")}`
      : item.density?.gPerMl > 0
        ? `${fmtNum(r.grams)} g (≈ ${fmtNum(r.grams / item.density.gPerMl, 'low')} mL; ${L("USDA “{u}” ölçüsünden yoğunluk {d} g/mL", { u: item.density.src, d: fmtNum(item.density.gPerMl) })}) · ${L("kaynak değerleri 100 g başına")}`
        : `${fmtNum(r.grams)} ${L("g yenebilir kısım")} · ${L("kaynak değerleri 100 g başına")}`;
    rows.push(['Ölçüm temeli', basis]);
    if (item.custom) rows.push(['Kaynak', L("Ürün etiketinden elle girildi; girilmeyen bileşenler “veri yok” sayılır.")]);
    if (item.usda) {
      let part = L('Yenebilir kısım');
      if (item.usda.refuse) part += ' · ' + L("satın alınan ağırlığın %{p}'i atılır", { p: item.usda.refuse }) + (item.usda.refDesc ? ` (${esc(item.usda.refDesc)})` : '');
      rows.push(['İncelenen kısım', part]);
      const idTag = item.usda.ndb ? 'NDB ' + esc(item.usda.ndb) : item.usda.fndds ? 'FNDDS ' + esc(item.usda.fndds) : 'FDC ' + esc(item.usda.fdc);
      rows.push(['USDA kaydı', `${esc(item.usda.desc)} <span class="muted">· ${idTag}</span>`]);
    }
    if (item.cofid) {
      const detail = item.cofidCalculated ? L('CoFID tarafından hesaplanan profil') : L("yalnız USDA'da eksik ölçümler için");
      rows.push(['UK CoFID 2021', `<span class="muted">CoFID ${esc(item.cofid)}</span> · ${detail}`]);
    }
    if (item.matvaretabellen) {
      const row = item.matvaretabellen;
      rows.push(['Matvaretabellen', `<a href="${esc(row.url)}" target="_blank" rel="noopener">${esc(row.name)}</a> · ${esc(row.id)}`]);
    }
    if (item.ciqual) {
      const row = item.ciqual;
      const onlyChloride = item.s.chloride === 'A' && Object.values(item.s).filter(source => source === 'A').length === 1;
      const detail = item.usda ? ` · ${onlyChloride ? L('Klorür kaynağı') : L("yalnız USDA'da eksik ölçümler için")}` : '';
      rows.push([SOURCES.A.short, `<span lang="en">${esc(row.name)}</span> · ${esc(row.id)}${detail}`]);
    }
    if (item.usda?.aminoInputs) rows.push([L('Amino asit tahmini'), L('USDA tarifindeki malzemelerin amino asit dağılımı, toplam proteine göre ölçeklendi.') + ' ' + item.usda.aminoInputs.map(([ndb, g]) => 'NDB ' + esc(ndb) + ' · ' + fmtNum(g, 'high') + ' g').join(', ')]);
    if (item.cnf) rows.push(['CNF 2015', 'Health Canada · ' + esc(item.cnf)]);
    if (item.mext) rows.push(['MEXT 2023', '<a href="https://www.mext.go.jp/a_menu/syokuhinseibun/mext_00001.html" target="_blank" rel="noopener">MEXT · ' + esc(item.mext) + '</a>']);
    if (item.bls) rows.push(['BLS 4.0', `<a href="https://doi.org/10.25826/Data20251217-134202-0" target="_blank" rel="noopener" lang="en">${esc(item.bls.name)}</a> · ${esc(item.bls.code)}`]);
    if (item.fridaAmino) rows.push([SOURCES.J.short, `<a href="https://frida.fooddata.dk/food/${item.fridaAmino}?lang=en" target="_blank" rel="noopener">Frida ${item.fridaAmino}</a>`]);
    if (item.s?.his === 'Q') rows.push([SOURCES.Q.short, '<a href="https://doi.org/10.3389/fpls.2021.754287" target="_blank" rel="noopener">Bautista-Expósito et al. (2021) · BL, 0 h</a> · NDB 16069 · 06.256. ' + L("Hidroliz sonrası aspartik asit asparajini, glutamik asit glutamini de içerir. Kükürtlü amino asitlerde ölçüm kaybı skoru etkileyebilir.")]);
    if (item.frida) {
      const { name, id } = item.frida;
      rows.push([SOURCES.D.short, `<a href="https://frida.fooddata.dk/food/${esc(id)}?lang=en" target="_blank" rel="noopener" lang="en">${esc(name)}</a> · ${esc(id)}`]);
    }
    if (item.study) {
      const { id, author, year, url } = item.study;
      if (id === 'KUus-tr') rows.push([L('Tahmin'), L('Enerji, kuru kayısı için USDA Atwater katsayılarıyla hesaplandı. Lif için ayrı ölçüm gerekiyor.')]);
      rows.push([SOURCES.S.short, `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(L(author))} (${year})</a> · ${esc(id)}`]);
    }
    if (item.aminoCoverage) rows.push([L('Amino asit tahmini'), L('Bilinen amino asit profilleri tarifteki proteinin en az %{n} kadarını kapsıyor. Bu oranlar toplam proteine uygulandı.', { n: Math.min(...Object.values(item.aminoCoverage)) })]);
    if (item.limits) rows.push([SOURCES.A.short, L('Eser miktarlar ve üst sınırlar toplamlara ve yüzdelere katılmaz.')]);
    if (item.labelRecord) {
      if (item.labelRecord.declaredZero) rows.push([L('Etikette 0'), L('Etiketteki sıfır yuvarlamadan kaynaklanabilir.')]);
      const { id, brand, url } = item.labelRecord;
      rows.push([SOURCES.T.short, `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(brand)}</a> · ${esc(id)}`]);
    }
    if (item.recipeOf) rows.push(['Tahmin (tarif)', L("Ölçüm değil; USDA malzemelerinden şu oranla hesaplandı:") + ' ' + item.recipeOf.map((x) => `${pctText(fmtNum(x.pct))} ${esc(x.desc)}${x.bls ? " (BLS " + esc(x.bls) + ")" : ""}`).join(' + ')]);
    if (item.recipeYield) rows.push([L('Pişme verimi'), L("Pişmiş ağırlık / çiğ malzeme ağırlığı: %{n}; kayıp su sayıldı. Vitaminler, şeker türleri, amino asitler ve yağ asidi ayrıntısı ısıyla değiştiği için hesaplanmadı (veri yok).", { n: fmtNum(item.recipeYield) })]);
    if (item.ifct) rows.push(['IFCT kaydı', `${esc(item.ifct.name)} <span class="muted">· ${esc(item.ifct.code)}${item.ifct.regions ? ' · ' + L("{n} bölge örneği", { n: item.ifct.regions }) : ''}</span>`]);
    if (item.estFrom) rows.push(['Tahmin', L("Amino asit ve yağ asidi profilleri aynı besinin çiğ/kuru IFCT ölçümünden bu formun protein/yağ değerine oranlandı (“Tahmin” etiketi).")]);
    rows.push(['Değişkenler', L("Çeşit, olgunluk, mevsim, toprak, saklama ve laboratuvar yöntemi değerleri değiştirir; iki kaynak arasındaki fark doğal aralığı gösterir.")]);
  }
  return `<div class="idcard">${rows.map(([k, v]) => `<div class="kv"><span>${L(k)}</span><span>${v}</span></div>`).join('')}</div>`;
}

function volumeMeasurementCard(measurement) {
  const { ml, values, author, year, url, brand } = measurement;
  const nutrients = Object.entries(values).map(([key, value]) => {
    const nutrient = NUTRIENT_BY_KEY[key];
    const amount = fmtAmount(value, nutrient.unit, 'high');
    return `<div class="kv" data-volume-nutrient="${key}"><span>${esc(nl(nutrient))}</span><strong>${amount.n} ${esc(amount.u)}</strong></div>`;
  }).join('');
  return `<section class="idcard" aria-labelledby="measure-volume-title">
    <h2 id="measure-volume-title">${L(brand ? "{n} mL için etiket değerleri" : "{n} mL için ölçülen değerler", { n: fmtNum(ml) })}</h2>
    ${nutrients}
    <p class="hint">${L(brand ? "Etiket hacim başına değer bildiriyor. Bu değerler gram üzerinden hesaplanan tarif ve günlük toplamlarına girmez." : "Çalışma hacim başına ölçüm bildiriyor. Bu değerler gram üzerinden hesaplanan tarif ve günlük toplamlarına girmez.")}</p>
    <p><a href="${esc(url)}" target="_blank" rel="noopener">${brand ? `<span translate="no" data-product-brand>${esc(brand)}</span>` : `${esc(author)} (${year})`}</a></p>
  </section>`;
}

function coverage(r, cfg) {
  const secs = SECTIONS.map((s) => {
    const list = NUTRIENTS.filter((n) => n.section === s.id && n.key !== 'energy_kj');
    const have = list.filter((n) => r.v[n.key] != null).length;
    const partial = r.cov && r.n > 1 ? list.filter(n => r.v[n.key] != null && r.cov[n.key] < r.n).length : 0;
    return { s, have, partial, total: list.length };
  });
  return `<div class="coverage">${secs.map((x) => `<span class="covchip ${x.have === 0 ? 'none' : x.have / x.total > 0.6 && !x.partial ? 'full' : 'part'}" title="${esc(L(x.s.title))}: ${x.have}/${x.total}; ${L("{n} kısmi malzeme kapsamı", { n: x.partial })}">${cfg.emoji ? x.s.icon + ' ' : ''}${x.have}/${x.total}</span>`).join('')}</div>`;
}

// Temel değerler: herkesin ilk baktığı 8 bileşen; ayrıntılar altında kalır. Ölçülmemiş = "veri yok", kısmi kapsam belirtilir.
export const BASIC_KEYS = ['energy', 'protein', 'carb_avail', 'sugars', 'fat', 'sfa', 'fiber', 'salt'];
const BASIC_SHORT = { energy: 'Kalori', protein: 'Protein', carb_avail: 'Karbonhidrat', sugars: 'Şeker', fat: 'Yağ', sfa: 'Doymuş yağ', fiber: 'Lif', salt: 'Tuz' };
const OVERVIEW_KEYS = new Set(['energy', 'protein', 'carb_avail', 'fat', 'fiber']);
// Temel besin değerleri: her karoda günlük referansa göre çubuk ve yüzde.
// Kişisel bilgi yoksa ortalama kadın ve erkek (PHE 2016, 19–64 yaş); elle hedef veya kişisel enerji varsa onlar.
const WHO = { female: "Kadın", male: "Erkek", you: "Sen", both: "Günlük" };
export function basicCard(r, cfg, title = null, opts = {}) {
  cfg = normalizeSettings(cfg);
  const persona = { ...(opts.persona || {}), custom: cfg.referenceMode === 'custom' ? cfg.targets : null };
  if (opts.energyTarget > 0 && !(persona.energy > 0)) persona.energy = opts.energyTarget;
  const overview = [];
  const tiles = BASIC_KEYS.map((k) => {
    const n = NUTRIENT_BY_KEY[k];
    if (!n) return '';
    const x = r.v[k];
    const partial = x != null && r.n > 1 && (r.cov?.[k] || 0) < r.n;
    const kj = k === 'energy' && cfg.energyUnit === 'kj' && r.v.energy_kj != null;
    const kjAlt = k === 'energy' && cfg.energyUnit === 'both' && x != null && r.v.energy_kj != null ? ` <span class="kj-alt">· ${fmtNum(r.v.energy_kj, cfg.precision)} kJ</span>` : '';
    const prefix = (partial ? '≥ ' : '') + (isEstimate(r, k) ? '≈' : '');
    const val = x == null ? `<b class="miss">${esc(reportedLimit(r, n) || L("veri yok"))}</b>` : kj ? `<b>${prefix}${fmtNum(r.v.energy_kj, cfg.precision)} <span class="unit">kJ</span></b>` : `<b>${prefix}${fmtAmount(x, n.unit, cfg.precision).n} <span class="unit">${esc(fmtAmount(x, n.unit).u)}</span>${kjAlt}</b>`;
    if (opts.overview && OVERVIEW_KEYS.has(k)) overview.push(`<div data-overview="${k}"><dt>${L(BASIC_SHORT[k])}</dt><dd>${val}</dd></div>`);
    const refs = x == null || !cfg.showNrv ? [] : dailyRefs(k, persona);
    const kind = refKind(k);
    const bars = refs.map((ref) => {
      const pct = (x / ref.value) * 100;
      const cls = kind === 'limit' && pct > 100 ? 'over' : kind === 'goal' && pct >= 100 ? 'done' : '';
      return `<span class="gref ${cls}" data-who="${ref.who}"><span class="gwho">${L(WHO[ref.who])}</span><span class="gbar" role="img" aria-label="${esc(L(WHO[ref.who]) + ' ' + fmtPct(pct))}"><i style="width:${Math.min(100, pct).toFixed(1)}%"></i></span><span class="gpct">${fmtPct(pct)}</span></span>`;
    }).join('');
    let note = '';
    if (refs.length === 1 && opts.goals) {
      const ref = refs[0], pct = (x / ref.value) * 100, left = ref.value - x;
      note = kind === 'limit' ? (pct > 100 ? L("üst sınırı {p} aştı", { p: fmtPct(pct - 100) }) : L("üst sınırın {p}", { p: fmtPct(pct) }))
        : kind === 'goal' ? (left > 0 ? L("kalan {v}", { v: `${fmtAmount(left, n.unit, cfg.precision).n} ${fmtAmount(left, n.unit).u}` }) : L("hedefe ulaşıldı ✓"))
          : L("referansın {p}", { p: fmtPct(pct) });
    } else if (refs.length && kind === 'limit') note = L("üst sınıra göre");
    // Tüm referanslarda hedefe ulaşıldıysa "done"; herhangi birinde üst sınır aşıldıysa "over"
    const pcts = refs.map((ref) => (x / ref.value) * 100);
    const cls = !pcts.length ? '' : kind === 'limit' && pcts.some((p) => p > 100) ? ' over' : kind === 'goal' && pcts.every((p) => p >= 100) ? ' done' : '';
    return `<div class="basic-tile${refs.length ? ' goal' : ''}${cls}" data-basic="${k}" title="${esc(nl(n))}"><span>${L(BASIC_SHORT[k])}</span>${val}${bars}${note ? `<small>${note}</small>` : ''}</div>`;
  }).join('');
  const who = persona.custom ? L("kendi hedeflerin") : persona.sex === 'female' ? L("ortalama yetişkin kadın") : persona.sex === 'male' ? L("ortalama yetişkin erkek") : L("ortalama yetişkin kadın ve erkek");
  const foot = L("Yüzdeler günlük referansa göredir: {w}{e}. Kaynak: PHE Government Dietary Recommendations (2016, 19–64 yaş); şeker için AB 1169/2011 toplam şeker referansı. Kalori, protein ve lifte hedefe doğru; yağ, doymuş yağ, şeker ve tuzda üst sınıra göre. Kişisel ihtiyaç veya tıbbi öneri değildir.",
    { w: who, e: persona.energy > 0 && !persona.custom ? L("; kalori hedefi profilinden ({k} kcal)", { k: fmtNum(persona.energy) }) : '' });
  // Pasta (kalori nereden geliyor) temel değerlerle aynı kartta: solda pasta, sağda 8 karo
  const pie = opts.pie ? macroPie(r, cfg, { inline: true }) : '';
  const pieNote = pie ? ' ' + L("Pasta: kalorinin protein, karbonhidrat, yağ ve liften gelen payı (Atwater 4 / 4 / 9 / 2 kcal/g; yaklaşık).") : '';
  const full = `<div class="basic-layout">${pie}<div class="basic-tiles"><div class="basic-grid">${tiles}</div></div></div><p class="hint basic-src">${foot}${pieNote}</p>`;
  const content = opts.overview ? `<h2>${title || L("Temel besin değerleri")}${opts.basis ? ` <span class="hint overview-basis">${esc(opts.basis)}</span>` : ''}</h2><dl class="food-overview">${overview.join('')}</dl>
    ${opts.afterOverview || ''}
    <details class="food-reference" data-ux-details="${opts.overviewKey || 'food-reference'}" ${opts.overviewOpen ? 'open' : ''}><summary>${L("Grafik ve günlük referanslar")}</summary>${full}</details>` : `<h3>${title || L("Temel besin değerleri")}</h3>${full}`;
  return `<section class="basic-card${opts.overview ? ' food-overview-card' : ' card'}${opts.goals ? ' goals' : ''}${pie ? ' with-pie' : ''}" aria-label="${L("Temel besin değerleri")}">${content}</section>`;
}

export function renderMatrix(r, cfg, ctx = {}) {
  cfg = normalizeSettings(cfg);
  const item = ctx.item || null;
  if (item?.volumeMeasurement) return volumeMeasurementCard(item.volumeMeasurement);
  cfg.sourceItem = item;
  cfg.aminoProfile = ctx.aminoProfile;
  // Değerlerin çoğu tek kaynaktan geliyorsa o kaynağın etiketi her satırda tekrarlanmaz; bir kez üstte yazılır,
  // satırlarda yalnız farklı kaynaklar (FDC, Flavonoid, tahmin…) etiketlenir.
  cfg.baseSrc = dominantSource(r.s);
  const open = (id) => !ctx.closed?.has(id);
  const d = [ctx.recipe ? '' : basicCard(r, cfg, null, { persona: ctx.persona, pie: true, overview: ctx.overview, overviewOpen: ctx.overviewOpen, basis: ctx.basis, afterOverview: ctx.afterOverview })];
  // Hesaplanan göstergeler temel değer + pasta kartının hemen altında (gizlenmediyse)
  const hesapFirst = cfg.sectionOrder.includes('hesap') && !cfg.hiddenSections.includes('hesap');
  if (hesapFirst) d.push(derivedCard(r, cfg, open('hesap')));
  if (Object.keys(r.s).some(k => isEstimate(r, k))) d.push(estimateNote([r]));
  d.push(renderMicronutrients(r, cfg, { open: r.n > 0 && open('micro'), contributions: ctx.recipe ? 'recipe' : null }));
  if (cfg.showSource && cfg.baseSrc) {
    const recId = sourceRecordId(cfg.baseSrc, item);
    d.push(`<p class="hint src-base">${L("Etiketsiz değerlerin kaynağı:")} ${srcChip(cfg.baseSrc, item)}${recId ? ` <span class="src-id">· ${esc(recId)}</span>` : ''}</p>`);
  }
  const tail = [identityCard(item, r, cfg, ctx), coverage(r, cfg), `<p class="hint reference-label">${esc(referenceLabel(cfg))}</p>`];
  if (cfg.hiddenSections.length) d.push(`<p class="hint">${L("{n} bölüm ayarlarda gizlendi. Kapsam özeti ve CSV tüm bileşenleri içerir.", { n: cfg.hiddenSections.length })}</p>`);
  if (cfg.pinnedNutrients.length) {
    const rows = cfg.pinnedNutrients.map(k => NUTRIENT_BY_KEY[k]).map(n => {
      const result = row(n, r, cfg);
      return result.missing ? `<div class="row miss" role="row"><span class="lbl" role="cell">${esc(nl(n))}</span><span class="val" role="cell">${L("veri yok")}</span></div>` : result.html;
    }).join('');
    d.push(`<section class="pinned card" aria-label="${L("Sabitlenen besin öğeleri")}"><h3>${L("Sabitlenen besin öğeleri")}</h3><div class="rows" role="table" aria-label="${L("Sabitlenen değerler")}">${rows}</div></section>`);
  }
  const prep = preparationNotes(r, item);
  for (const id of cfg.sectionOrder) {
    if (cfg.hiddenSections.includes(id)) continue;
    const sec = SECTIONS.find(s => s.id === id);
    // Kalori temel değer kartında gösterilir; ayrı Kalori kutusu yok (Kaan, 2026-11-12)
    if (sec) { if (sec.id !== 'enerji') d.push(section(sec, r, cfg, open(id))); }
    else if (id === 'hesap' && !hesapFirst) d.push(derivedCard(r, cfg, open(id)));
    else if (id === 'tolerans') d.push(toleranceCard(r, item, cfg, open(id)));
    else if (id === 'kalinti') d.push(safetyExtra(cfg, open(id)));
    else if (id === 'hazirlik' && prep) d.push(`<details class="sec" data-sec="hazirlik" ${open('hazirlik') ? 'open' : ''}><summary><span class="ico">${cfg.emoji ? '🍳' : ''}</span><span class="st">${L("Hazırlama ve emilim")}</span></summary>${prep}</details>`);
  }
  return d.concat(tail).join('');
}

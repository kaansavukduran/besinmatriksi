// Keşfet özeti, tam matriksle aynı gram, eksik veri ve referans kurallarını kullanır.
import { scaleItem } from '../calc.js';
import { formName } from '../data.js';
import { L } from '../i18n.js';
import { micronutrientSummary } from '../micronutrients.js';
import { NUTRIENT_BY_KEY } from '../nutrients.js';
import { esc, fmtAmount, fmtExactAmount, fmtNum, fmtPct } from '../util.js';

const highlights = { folate: 'Folat', fe: 'Demir', mg: 'Magnezyum', k: 'Potasyum' };

export function portionMicros(result, settings) {
  const { groups } = micronutrientSummary(result, settings);
  const rows = groups.flatMap(group => group.rows).filter(row => row.key in highlights && row.value != null);
  if (!rows.length) return '';
  const note = settings.referenceMode === 'custom' ? L("Elle girilen hedeflere göre.")
    : settings.referenceMode === 'efsa' ? L("Seçilen EFSA grubuna göre.") : L("Yetişkin etiket referansına göre.");
  const showBars = rows.some(row => row.percent != null);
  return `<section class="portion-micros">
    <h3>${showBars ? L("Günlük katkı") : L("Vitaminler ve mineraller")}</h3>
    ${rows.map(row => {
      const value = fmtAmount(row.value, row.nutrient.unit, settings.precision);
      return `<div data-portion-micro="${row.key}"><span>${L(highlights[row.key])}</span>
        <span>${row.estimated ? '≈' : ''}${value.n} ${esc(value.u)}</span>
        ${row.percent == null ? '' : `<span class="portion-track" aria-hidden="true"><i style="width:${row.barPercent}%"></i></span>
        <b title="${esc(row.reference.title)}">${fmtPct(row.percent)}</b>`}</div>`;
    }).join('')}
    ${showBars ? `<p class="hint">${note}</p>` : ''}
  </section>`;
}

export function formComparison(item, grams, settings) {
  const forms = item.food?.forms;
  // Yoğunluğu bilinmeyen mL ölçümü gram karşılaştırmasına giremez.
  if (!forms || forms.length < 2 || forms.some(form => form.volumeMeasurement)) return '';
  const values = forms.map(form => scaleItem(form, grams).v);
  const keys = [settings.energyUnit === 'kj' ? 'energy_kj' : 'energy', 'protein', 'carb_avail', 'fat', 'fiber', 'water', 'fe', 'folate'];
  const labels = { energy: L("Enerji"), energy_kj: L("Enerji"), protein: L("Protein"), carb_avail: L("Karbonhidrat"),
    fat: L("Yağ"), fiber: L("Lif"), water: L("Su"), fe: L("Demir"), folate: L("Folat") };
  const short = { kuru: L("Kuru"), haslanmis: L("Haşlanmış"), konserve: L("Konserve") };
  const headings = forms.map(form => (item.food.id === 'nohut' && short[form.key]) || formName(form.label));
  const selected = i => i === item.ref.f ? ' class="current-form"' : '';
  return `<summary>${L("Biçimleri karşılaştır")}</summary>
    <div class="portion-scroll" role="region" tabindex="0" aria-label="${L("Biçimleri karşılaştır")}">
      <table>
        <caption>${L("Her sütun {g} g içindir.", {g:fmtExactAmount(grams)})}</caption>
        <thead><tr><th scope="col">${L("Tüketim biçimi")}</th>${forms.map((form, i) =>
          `<th scope="col"${selected(i)}><button type="button" data-action="portion-form" title="${esc(formName(form.label))}" data-f="${i}" aria-pressed="${i === item.ref.f}">${esc(headings[i])}</button></th>`).join('')}</tr></thead>
        <tbody>${keys.map(key => `<tr data-form-nutrient="${key}"><th scope="row">${labels[key]} <small>${esc(NUTRIENT_BY_KEY[key].unit)}</small></th>${values.map((v, i) =>
          `<td${selected(i)}>${v[key] == null ? `<span aria-label="${L("veri yok")}">—</span>` : fmtNum(v[key], settings.precision)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
    </div>
    ${item.food.id === 'nohut' ? `<p class="hint">${L("Nohut pişerken su çeker. Aynı ağırlıktaki haşlanmış nohutta daha az kuru madde bulunur.")}</p>` : ''}`;
}

// Haşlanmış nohut için önizlemedeki özgün çizim.
const beans = [
  ['translate(49.3 21.4)rotate(2)', '#ffcf77'],
  ['translate(69.7 21.6)rotate(-70)', '#ffcf77'],
  ['translate(86.3 21.6)rotate(91)', '#efb358'],
  ['translate(102.4 21.5)rotate(39)', '#f9bf5e'],
  ['translate(118.0 21.8)rotate(53)', '#efb358'],
  ['translate(33.5 32.9)rotate(5)', '#edaa49'],
  ['translate(50.4 31.2)rotate(-5)', '#ffcf77'],
  ['translate(66.9 30.7)rotate(51)', '#efb358'],
  ['translate(87.7 33.2)rotate(-7)', '#ffcf77'],
  ['translate(99.6 33.2)rotate(-2)', '#efb358'],
  ['translate(115.3 32.0)rotate(14)', '#ffcf77'],
  ['translate(132.4 31.6)rotate(-4)', '#ffcf77'],
  ['translate(26.6 42.0)rotate(25)', '#efb358'],
  ['translate(42.6 39.9)rotate(48)', '#f9bf5e'],
  ['translate(60.3 41.3)rotate(-18)', '#ffcf77'],
  ['translate(79.7 42.7)rotate(-20)', '#ffcf77'],
  ['translate(93.6 42.4)rotate(74)', '#edaa49'],
  ['translate(107.2 39.5)rotate(55)', '#edaa49'],
  ['translate(127.2 39.1)rotate(4)', '#edaa49'],
  ['translate(144.9 41.3)rotate(-48)', '#efb358'],
  ['translate(35.5 50.8)rotate(15)', '#f9bf5e'],
  ['translate(53.9 49.8)rotate(-68)', '#edaa49'],
  ['translate(66.2 51.5)rotate(-68)', '#ffcf77'],
  ['translate(83.2 48.2)rotate(-60)', '#f9bf5e'],
  ['translate(98.7 50.0)rotate(33)', '#edaa49'],
  ['translate(120.0 51.5)rotate(27)', '#efb358'],
  ['translate(136.3 49.5)rotate(87)', '#f9bf5e'],
  ['translate(46.8 59.5)rotate(-33)', '#f9bf5e'],
  ['translate(62.0 60.3)rotate(-9)', '#ffcf77'],
  ['translate(73.9 57.9)rotate(-26)', '#f9bf5e'],
  ['translate(91.3 56.6)rotate(-67)', '#efb358'],
  ['translate(112.1 59.9)rotate(-49)', '#edaa49'],
  ['translate(127.1 58.6)rotate(44)', '#f9bf5e'],
  ['translate(50.6 66.0)rotate(59)', '#f9bf5e'],
  ['translate(67.5 68.5)rotate(-15)', '#ffcf77'],
  ['translate(84.2 67.3)rotate(-10)', '#ffcf77'],
  ['translate(104.1 68.0)rotate(50)', '#ffcf77'],
  ['translate(115.1 67.9)rotate(89)', '#f9bf5e'],
  ['translate(66.8 75.1)rotate(-20)', '#ffcf77'],
  ['translate(84.6 76.9)rotate(40)', '#ffcf77'],
  ['translate(103.9 75.2)rotate(-89)', '#efb358'],
];
export const chickpeaBowl = `<svg class="bowl" viewBox="0 0 170 125" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
<ellipse cx="87" cy="105" rx="58" ry="8" fill="#887344" opacity=".17"/>
<g stroke="#31392a" stroke-width="2"><path d="M10 54Q21 112 85 111T160 54Z" fill="#708554"/><path d="M22 72Q43 111 102 105Q44 120 22 72Z" fill="#465a34" stroke="none"/>
<ellipse cx="85" cy="54" rx="75" ry="34" fill="#fff2d5"/><ellipse cx="85" cy="54" rx="69" ry="28" fill="#87542f"/></g>
${beans.map(([position, fill]) => `<g transform="${position}"><path d="M-9 1Q-9-7-2-8L5-10L6-7Q13 0 6 6Q-4 13-9 1Z" fill="${fill}" stroke="#6d4120" stroke-width="1.3"/><path d="M-6-2Q-5-5-2-5" stroke="#ffebaf" stroke-width="2.7"/><path d="M7-1Q5 6-2 6" stroke="#b86528" stroke-width="1.6"/></g>`).join('')}
<path d="M10 54C15 102 155 102 160 54Q155 105 85 111Q21 111 10 54Z" fill="#708554"/>
<path d="M10 54C15 102 155 102 160 54" stroke="#333c27" stroke-width="2"/>
<path d="M19 75Q81 121 151 75" stroke="#d9dfa6" stroke-width="2.3"/>
<path d="M109 49Q84 33 60 28" stroke="#384421" stroke-width="3"/>
<path d="M88 36Q74 10 42 21Q57 45 88 36ZM91 38Q79 13 111 4Q117 28 91 38ZM82 36Q67 60 48 44Q58 32 82 36Z" stroke="#2d4426" stroke-width="1.8" fill="#528247"/>
<path d="M92 36L106 11M79 33L51 24M76 38L55 44" stroke="#aec37a" stroke-width="2"/>
</svg>`;

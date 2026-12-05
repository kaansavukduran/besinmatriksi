import { NUTRIENTS, NUTRIENT_BY_KEY, SECTIONS } from './nutrients.js';
import { EN_NUTRIENTS } from './i18n-nutrients.js';
import { t, getLanguage, locale, L } from './i18n.js';
import { esc, fmtNum, fmtAmount, fmtExactAmount, fmtPct } from './util.js';
import { PROFILE_RANGES, bodyMetrics, energyEstimate, dayResult, nutrientComparison, weekSeries, localDay, shiftDay } from './personal.js';
import { recipeContributions, LABELS as SRC_LABELS, usdaRecord } from './recipe-sources.js';
import { basicCard } from './matrix.js';
import { renderMicronutrients } from './micronutrients.js';
import { aminoNote } from './amino-daily.js';
const label = n => getLanguage() === 'en' ? EN_NUTRIENTS[n.key] : n.label;
const amount = (value, unit) => { if (value == null) return t('unknown'); const a = fmtAmount(value, unit); return `${a.n} ${esc(a.u)}`; };
export const dateText = day => new Intl.DateTimeFormat(locale(), { dateStyle: 'long' }).format(new Date(day + 'T12:00:00'));
const foodName = item => item.name; // resolve() adı zaten dile göre verir
export function renderEnergy(profile, preview = false) {
  let energy, metrics;
  try { energy = energyEstimate(profile); metrics = bodyMetrics(profile); } catch { return `<p role="status">${t('profile.invalid')}</p>`; }
  const hint = profile.energySource === 'device' ? 'deviceEstimateHint' : 'estimateHint';
  return `<p class="hint">${t(preview ? 'unsaved' : hint)}</p>
    ${energy.status === 'ready' ? `<div class="nutrition-label"><div><span>${t('resting')}</span><b>${fmtNum(energy.resting)} kcal</b></div><div><span>${t('dailyEnergy')}</span><b>${fmtNum(energy.daily)} kcal</b><small>PAL ${fmtNum(energy.activity)}</small></div></div>` : `<p>${t(energy.status)}</p>`}
    <div class="personal-metrics">${['bmi', 'fatKg', 'leanKg'].map(k => `<span>${t(k)}: <b>${metrics[k] == null ? t('unknown') : fmtNum(metrics[k])}</b></span>`).join('')}</div>
    ${preview ? `<p class="hint">${t(hint)}</p>` : ''}`;
}
function profileForm(profile) {
  const numeric = key => { const [min, max] = PROFILE_RANGES[key]; return `<label class="field"><span>${t(key)}</span><input type="number" min="${min}" max="${max}" step="${['age', 'metabolicAge'].includes(key) ? 1 : 'any'}" data-personal-field="${key}" value="${profile[key] ?? ''}" inputmode="decimal"><small>${min}–${max}</small></label>`; };
  const options = (key, values) => `<label class="field"><span>${t(key)}</span><select data-personal-field="${key}">${values.map(([v, keyLabel]) => `<option value="${v}" ${String(profile[key] ?? '') === String(v) ? 'selected' : ''}>${t(keyLabel)}</option>`).join('')}</select></label>`;
  return `<div class="personal-profile">
    <div class="cu-grid profile-basic">${['age', 'height', 'weight'].map(numeric).join('')}${options('sex', [['unspecified', 'unspecified'], ['male', 'male'], ['female', 'female']])}${options('activity', [['', 'unspecified'], ['1.4', 'pal14'], ['1.6', 'pal16'], ['1.8', 'pal18'], ['2', 'pal20']])}</div>
    <details><summary>${t('tanita')}</summary><p class="hint">${t('deviceHint')}</p><div class="cu-grid">${['bodyFat', 'waterPct', 'muscleKg', 'boneKg', 'visceralLevel', 'metabolicAge', 'deviceRmr'].map(numeric).join('')}<label class="field"><span>${t('measuredOn')}</span><input type="date" data-personal-field="measuredOn" value="${profile.measuredOn}"></label></div><label class="field"><span>${t('note')}</span><textarea data-personal-field="note" maxlength="1000">${esc(profile.note)}</textarea></label></details>
    ${options('energySource', [['equation', 'equation'], ['device', 'device']])}
    <label class="toggle"><input type="checkbox" data-personal-field="specialContext" ${profile.specialContext ? 'checked' : ''}><span class="sw" aria-hidden="true"></span><span>${t('specialContext')}</span></label>
    <div id="personal-preview">${renderEnergy(profile, true)}</div>
    <div class="presets"><button class="btn primary" data-action="personal-save">${t('saveProfile')}</button><button class="btn" data-action="personal-clear">${t('clearProfile')}</button><button class="btn" data-action="personal-efsa">${t('applyEfsa')}</button></div><p class="hint">${t('efsaHint')}</p>
    <p id="personal-save-status" role="status"></p>
  </div>`;
}
export function renderDaySources(entries, resolve, key) {
  const n = NUTRIENT_BY_KEY[key];
  const rows = recipeContributions({ items: entries }, resolve, key);
  return `<p class="hint">${t('sourceHint')}</p><ul class="source-ingredients">${rows.map((row, i) => {
    const item = resolve(entries[i].ref);
    const code = row.source ? L(SRC_LABELS[row.source] || 'Kaynak belirtilmemiş') : '';
    return `<li><b>${item ? esc(foodName(item)) : t('missingRecord')}</b> · ${fmtNum(row.grams)} g · ${amount(row.value, n.unit)}<p>${esc(code)} ${row.usda && row.value != null ? `${esc(usdaRecord(row.usda))} · ${esc(row.usda.desc)}` : ''}</p>${row.inputs.length ? `<ul>${row.inputs.map(input => { const nn = NUTRIENT_BY_KEY[input.key]; return `<li>${esc(label(nn))}: ${amount(input.value, nn.unit)}</li>`; }).join('')}</ul>` : ''}</li>`;
  }).join('')}</ul>`;
}
// B200: telefonda yalnız Enerji açık gelir (sayfa kısa kalır); kullanıcının açıp kapattığı bölüm hatırlanır
export const daySectionOpen = (id, secOpen = {}, phone = false) => secOpen[id] ?? (phone ? id === 'enerji' : ['enerji', 'protein', 'mineral'].includes(id));
function renderNutrients(result, settings, energyTarget, profile, secOpen = {}, phone = false) {
  return `<h2>${t('nutrientTitle')}</h2><p class="hint">${t('compareHint')}</p>${SECTIONS.map(sec => {
    const ns = NUTRIENTS.filter(n => n.section === sec.id);
    return `<details class="personal-section" data-psec="${sec.id}" ${daySectionOpen(sec.id, secOpen, phone) ? 'open' : ''}><summary>${t('sec_' + sec.id)}</summary>${sec.id === 'protein' && settings.referenceMode !== 'custom' ? `<p class="hint aa-reference">${esc(aminoNote(profile))}</p>` : ''}<div class="personal-table-scroll" tabindex="0" role="region" aria-label="${t('sec_' + sec.id)}"><table class="personal-table"><thead><tr><th>${t('nutrient')}</th><th>${t('amount')}</th><th>${t('reference')}</th><th>${t('difference')}</th></tr></thead><tbody>${ns.map(n => {
      const c = nutrientComparison(n, result, settings, energyTarget, profile), ref = c.reference;
      const pct = ref.amino && ref.value > 0 && c.value != null && settings.showNrv ? 100 * c.value / ref.value : null;
      const bar = pct == null ? '' : `<span class="nrv" title="${esc(ref.title)}"><span class="bar"><i style="width:${Math.min(100, pct).toFixed(1)}%"></i></span><span class="pct">${!c.complete ? '≥' : ''}${fmtPct(pct)}</span></span>${ref.joint ? `<small>${esc(ref.joint)}</small>` : ''}`;
      return `<tr data-daily-nutrient="${n.key}"><th scope="row">${esc(label(n))}</th><td>${amount(c.value, n.unit)}<small>${t('coverage', { known: result.cov[n.key] || 0, total: result.n })}${!c.complete && c.value != null ? ' · ' + t('partial') : ''}</small></td><td>${ref.value == null ? t('noReference') : `${amount(ref.value, n.unit)} · ${ref.personalKind ? t(ref.personalKind === 'manual' ? 'energyRefManual' : 'energyRefEstimate') : esc(ref.amino ? L("Günlük ortalama ihtiyaç") : ref.type || t(settings.referenceMode === 'custom' ? 'refManual' : 'refEU'))}`}${bar}</td><td>${c.difference == null ? '—' : `${c.difference > 0 ? '+' : ''}${amount(c.difference, n.unit)}<small>${t(c.difference > 0 ? 'above' : c.difference < 0 ? 'below' : 'equal')}</small>`}</td></tr>`;
    }).join('')}</tbody></table></div></details>`;
  }).join('')}`;
}
// Son 7 gün enerji: kayıtsız gün çubuksuz "—", kısmi kapsam "≥" ve açık renkli; çubuğa dokununca o gün açılır
// B201: grafikte gösterilecek besin seçilebilir (enerji, protein, lif); kayıtsız/ölçümsüz gün çubuksuz "—"
import { WEEK_KEYS } from './history.js';
import { renderHistory } from './history-view.js';
export { WEEK_KEYS };
export function renderWeek(state, day, resolve, consumedOnly, weekKey = 'energy') {
  // Seçili gün son 7 gün içindeyse pencere bugünde biter (çubuğa dokununca grafik kaymaz)
  const today = localDay(), end = day <= today && day > shiftDay(today, -7) ? today : day;
  const [key, unit, title] = WEEK_KEYS.find((k) => k[0] === weekKey) || WEEK_KEYS[0];
  const s = weekSeries(state, end, resolve, key, consumedOnly);
  if (!s.some((x) => x.n)) return '';
  const max = Math.max(1, ...s.map((x) => x.v ?? 0));
  const wd = new Intl.DateTimeFormat(locale(), { weekday: 'short' });
  const chips = WEEK_KEYS.map(([k, , t]) => `<button class="pchip ${k === key ? 'on' : ''}" aria-pressed="${k === key}" data-action="week-key" data-key="${k}">${L(t)}</button>`).join('');
  const caption = L("Son 7 gün {n} ({u})", { n: L(title).toLocaleLowerCase(locale()), u: unit });
  return `<div class="week" role="group" aria-label="${esc(caption)}" data-week-key="${key}"><div class="week-head"><p class="hint">${esc(caption)}</p><div class="presets week-keys" role="group" aria-label="${L("Grafikte gösterilecek değer")}">${chips}</div></div><div class="week-bars">${s.map((x) => {
    const h = x.v == null ? 0 : Math.max(4, (x.v / max) * 100);
    const label = x.v == null ? '—' : `${x.partial ? '≥' : ''}${fmtNum(x.v)}`;
    const name = wd.format(new Date(x.day + 'T12:00:00'));
    return `<button class="wk ${x.day === day ? 'on' : ''} ${x.partial ? 'partial' : ''}" data-action="personal-goto-day" data-day="${x.day}" aria-label="${esc(name + ' ' + x.day + ': ' + (x.v == null ? (x.n ? L("veri yok") : L("kayıt yok")) : label + ' ' + unit))}" ${x.day === day ? 'aria-current="date"' : ''}>
      <span class="wk-v">${label}</span><span class="wk-bar"><i style="height:${h.toFixed(1)}%"></i></span><span class="wk-d">${esc(name)}</span></button>`;
  }).join('')}</div>${s.some((x) => x.partial) ? `<p class="hint">${L("≥: bazı kayıtlarda bu değerin verisi yok; gerçek değer daha yüksek olabilir.")}</p>` : ''}</div>`;
}
export function diaryAddedText(entry, resolve) {
  const item = resolve(entry.ref);
  return L("{n} · {g} {u} · {d} günlüğüne eklendi", {
    n: item?.name || t('missingRecord'), g: fmtExactAmount(entry.g), u: item?.customLiquid ? 'mL' : 'g', d: dateText(entry.day),
  });
}

export function renderPersonal(state, draft, day, consumedOnly, settings, resolve, sourceKey, sourceOpen, undo, readError, microOpen = true, secOpen = {}, phone = false, weekKey = 'energy', hist = {}, ui = {}) {
  const { entries, result } = dayResult(state, day, resolve, consumedOnly);
  // Boş durum yalnız günde hiç kayıt yokken; "yalnız tüketilenler" süzgeci matrisi gizlemez (Veri yok satırları anlamlıdır)
  const dayHasEntries = state.entries.some((e) => e.day === day);
  let estimate; try { estimate = energyEstimate(state.profile); } catch { estimate = {}; }
  const manual = settings.referenceMode === 'custom' && settings.targets.energy > 0;
  const target = manual ? settings.targets.energy : estimate.daily;
  const complete = result.n > 0 && result.cov.energy === result.n;
  const difference = complete && target > 0 && result.v.energy != null ? result.v.energy - target : null;
  const done = Object.values(state.milestones).filter(Boolean).length;
  const disclosure = (key, title, content) => `<details class="diary-disclosure" data-ux-details="${key}" ${ui.open?.[key] ? 'open' : ''}><summary>${title}</summary>${content}</details>`;
  const feedback = ui.feedback?.day === day && entries.some(e => e.id === ui.feedback.id) ? ui.feedback : null;
  return `<div class="personal diary"><header class="diary-heading"><h1 id="diary-title" tabindex="-1">${L("Günlük")}</h1>
      <button class="btn primary" data-action="personal-add-food">${L("Besin ekle")}</button></header>
    ${readError ? `<p role="alert">${t('corruptPersonal')} <button class="btn" data-action="personal-raw">${t('rawBackup')}</button></p>` : ''}
    <section class="diary-day" aria-label="${t('date')}">
      <div class="diary-date"><label class="field" for="personal-day"><span>${t('date')} · ${esc(dateText(day))}</span><input id="personal-day" type="date" value="${day}"></label>
        <div class="presets" role="group" aria-label="${L("Gösterilen kayıtlar")}"><button class="pchip ${!consumedOnly ? 'on' : ''}" type="button" aria-pressed="${!consumedOnly}" data-action="personal-mode" data-mode="plan">${L("Tüm kayıtlar")}</button><button class="pchip ${consumedOnly ? 'on' : ''}" type="button" aria-pressed="${consumedOnly}" data-action="personal-mode" data-mode="consumed">${t('consumed')}</button></div>
      </div>
      <div class="day-feedback">${feedback ? `<p role="status">${esc(diaryAddedText(feedback, resolve))}</p>` : ''}${undo ? `<button class="linkish" data-action="personal-undo">${t('undo')}</button>` : ''}</div>
      ${entries.length ? `<ul class="source-ingredients diary-entries">${entries.map(entry => {
        const item = resolve(entry.ref);
        return `<li><span><b>${item ? esc(foodName(item)) : t('missingRecord')}</b> · ${fmtExactAmount(entry.g)} ${item?.customLiquid ? 'mL' : 'g'}</span><div class="presets"><button class="btn" data-action="personal-consumed" data-id="${entry.id}" aria-pressed="${entry.consumed}">${t(entry.consumed ? 'markPlanned' : 'markConsumed')}</button><button class="btn" data-action="personal-remove" data-id="${entry.id}">${t('remove')}</button></div></li>`;
      }).join('')}</ul>` : `<p class="empty day-empty">${dayHasEntries ? L("Bu gün tüketildi olarak işaretlenmiş kayıt yok.") : L("Bu güne henüz besin eklenmedi.")}</p>`}
      ${entries.length ? basicCard(result, settings, L("Günün temel besin değerleri"), { goals: true, pie: true, overview: true, overviewOpen: ui.open?.['diary-reference'], overviewKey: 'diary-reference', energyTarget: target, persona: { sex: ['female', 'male'].includes(state.profile?.sex) ? state.profile.sex : null } }) : ''}
      ${dayHasEntries ? `<div class="presets day-actions"><button class="btn" data-action="personal-to-recipe">${L("Bu günü tarif olarak kaydet")}</button>${day !== localDay() ? `<button class="btn" data-action="personal-copy-day">${L("Bu günü bugüne kopyala")}</button>` : ''}</div>` : ''}
      ${dayHasEntries && ui.gaps ? `<details class="diary-gaps" data-ux-details="diary-gaps" ${ui.open?.['diary-gaps'] ? 'open' : ''}><summary>${day === localDay() ? L("Bugün neyim eksik?") : L("Bu günde ne eksik kaldı?")}</summary>${ui.gaps}</details>` : ''}
    </section>
    ${dayHasEntries ? disclosure('diary-nutrients', L("Ayrıntılı besin değerleri"), `
      ${entries.length ? renderMicronutrients(result, settings, { open: microOpen, contributions: 'day' }) : ''}
      ${renderNutrients(result, settings, target > 0 ? { value: target, kind: manual ? 'manual' : 'estimate' } : null, state.profile, secOpen, phone)}`) : ''}
    ${dayHasEntries ? `<details class="personal-sources diary-disclosure" ${sourceOpen ? 'open' : ''}><summary>${t('source')}</summary><label class="field"><span>${t('nutrient')}</span><select id="personal-source-key">${NUTRIENTS.map(n => `<option value="${n.key}" ${n.key === sourceKey ? 'selected' : ''}>${esc(label(n))}</option>`).join('')}</select></label><div id="personal-sources-content">${renderDaySources(entries, resolve, sourceKey)}</div></details>` : ''}
    ${disclosure('diary-profile', L("Profil ve enerji hedefi"), `
      ${profileForm(draft)}
      <p>${t('loggedEnergy')}: <b>${amount(result.v.energy, 'kcal')}</b> · ${t('coverage', { known: result.cov.energy || 0, total: result.n })}</p><p>${t('dailyEnergy')}: <b>${target == null ? t('unknown') : amount(target, 'kcal')}</b> · ${t('energyGap')}: <b>${difference == null ? t(target == null ? 'noReference' : 'partial') : (difference > 0 ? '+' : '') + amount(difference, 'kcal')}</b></p><p class="hint">${t(manual ? 'manualEnergyHint' : state.profile.energySource === 'device' ? 'deviceEstimateHint' : 'estimateHint')}</p>`)}
    ${disclosure('diary-history', L("Geçmiş"), renderHistory(state, day, resolve, consumedOnly, { mode: hist.mode, month: hist.month, key: weekKey, displayHeading: false }))}
    ${settings.progressEnabled ? `<section class="exploration-progress ${settings.progressAnimations ? 'progress-animated' : ''}" aria-label="${t('progressTitle')}"><h2>${t('progressTitle')}</h2><progress value="${done}" max="3" aria-label="${t('progressCount', { done })}"></progress><p>${t('progressCount', { done })}</p><p class="hint">${t('progressHint')}</p></section>` : ''}
    ${disclosure('diary-backup', L("Yedekleme"), `<div class="presets"><button class="btn" data-action="personal-export">${t('exportPersonal')}</button><button class="btn" data-action="open-file" data-id="personal-file">${t('importPersonal')}</button><input type="file" accept="application/json,.json" id="personal-file" hidden></div><p class="hint">${t('privacy')}</p>`)}
  </div>`;
}

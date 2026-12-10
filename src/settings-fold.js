// B294: Ayar kartlarını daraltma. Yalnız bu cihazın görünüm tercihi (ayar dışa aktarımına girmez); varsayılan hepsi açık.
const KEY = 'bm.settingsFold.v1';
export function loadFolded(storage = globalThis.localStorage) {
  try { const v = JSON.parse(storage?.getItem(KEY) || '[]'); return new Set(Array.isArray(v) ? v.filter((x) => typeof x === 'string' && /^set-\d+$/.test(x)) : []); } catch { return new Set(); }
}
export function saveFolded(set, storage = globalThis.localStorage) {
  try { storage.setItem(KEY, JSON.stringify([...set].sort())); return true; } catch { return false; }
}
export function toggleFolded(set, id, fold = !set.has(id)) {
  const next = new Set(set); if (fold) next.add(id); else next.delete(id); return next;
}

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadFolded, saveFolded, toggleFolded } from '../src/settings-fold.js';

const mem = (init = {}) => { const m = new Map(Object.entries(init)); return { getItem: (k) => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)) }; };

test('B294 daraltılmış ayar kartları cihazda saklanır; bozuk veya yabancı kayıt yok sayılır', () => {
  const st = mem();
  assert.deepEqual([...loadFolded(st)], []);
  let s = toggleFolded(new Set(), 'set-3'); s = toggleFolded(s, 'set-1', true); s = toggleFolded(s, 'set-3');
  assert.deepEqual([...s], ['set-1']);
  assert.equal(saveFolded(new Set(['set-2', 'set-10']), st), true);
  assert.deepEqual([...loadFolded(st)].sort(), ['set-10', 'set-2']);
  assert.deepEqual([...loadFolded(mem({ 'bm.settingsFold.v1': '{bad' }))], []);
  assert.deepEqual([...loadFolded(mem({ 'bm.settingsFold.v1': '["set-1","<x>",5]' }))], ['set-1']);
  assert.equal(saveFolded(new Set(['set-1']), { setItem() { throw new Error('quota'); } }), false);
});

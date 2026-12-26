// What the speed work must never change: the finished picture, what is remembered, and what is let go.
import { test, before, after } from 'node:test'; import assert from 'node:assert/strict';
import { serve, launch, open } from './helpers.mjs';
let s, b, p;
before(async () => { s = await serve(); b = await launch(); p = await open(await b.newContext({ viewport: { width: 1100, height: 760 } }), s.origin); await p.evaluate(() => {
  const T = __T; window.pic = (k, sc = 1) => { T.S = T.presetApply(k, JSON.parse(JSON.stringify(T.S))); T.S.kind = 'formula'; T.S.seed = '5dcec8'; T.S.rver = T.RVER; const c = document.createElement('canvas'); c.width = 900 * sc; c.height = 650 * sc; const x = c.getContext('2d'); T.draw(x, 900, 650, sc); const d = x.getImageData(0, 0, c.width, c.height).data; let h = 7; for (let i = 0; i < d.length; i++) h = Math.imul(h, 31) + d[i] | 0; return h; }; }); });
after(async () => { await b?.close(); s?.close(); });

test('Formula: remembered lines draw exactly the picture that new ones do, also after a preview', async () => {
  const r = await p.evaluate(() => { const FM = __T.FM, bad = []; for (const k of ['fs0', 'fs3', 'fs5', 'fs8', 'fs11']) { FM.clear(); const a = pic(k); FM.draft = true; pic(k); FM.draft = false; const b = pic(k); FM.clear(); const c = pic(k); if (a !== b || a !== c) bad.push(k); } return bad; });
  assert.deepEqual(r, []);
});
test('Formula: the memory for lines has a ceiling, the piece you return to is still there, and the background keeps nothing', async () => {
  const r = await p.evaluate(() => { const FM = __T.FM, S = () => __T.S; FM.clear(); pic('fs0'); const one = FM.kept[0]; let top = 0;
    for (let i = 0; i < 40; i++) { const c = document.createElement('canvas'); c.width = 90; c.height = 65; __T.presetApply('fs8'); S().fmP = JSON.parse(JSON.stringify(S().fmP || {})); const q = S().fmP[S().fmS] || (S().fmP[S().fmS] = {}); q.a = 1 + i * .01; q.k = 2 + i * .01; __T.draw(c.getContext('2d'), 900, 650, .1); pic('fs0', .1); top = Math.max(top, FM.kept[1]); }
    const n = FM.kept[0]; pic('fs0', .1); const again = FM.kept[0] === n;
    Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); const bg = FM.kept[1]; delete document.hidden; return { one, top, cap: FM.kept[2], again, bg }; });
  assert.ok(r.one > 10); assert.ok(r.top <= r.cap, `${r.top} of ${r.cap}`); assert.ok(r.again); assert.equal(r.bg, 0);
});

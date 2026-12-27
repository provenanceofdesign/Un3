/* Playing is light, and it never changes the art (audit 12-27): same pixels from what is kept, one sharpness while it plays, full quality on pause, nothing drawn while covered. */
import { test, after } from 'node:test'; import assert from 'node:assert/strict'; import { serve, launch, open } from './helpers.mjs';
const srv = await serve(), br = await launch(); after(async () => { await br.close(); await srv.close(); });
const start = async (dpr = 1) => { const c = await br.newContext({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: dpr }), p = await open(c, srv.origin, 'test.html', { editor: true }); await p.waitForTimeout(800);
  await p.evaluate(() => { __SM.go('medium'); window.wait = t => new Promise(r => setTimeout(r, t)); window.cv_ = document.getElementById('cv');
    window.pic = () => { const d = cv_.getContext('2d').getImageData(0, 0, cv_.width, cv_.height).data; let h = 7; for (let i = 0; i < d.length; i++) h = Math.imul(h, 31) + d[i] | 0; return h; };
    window.put = async (kind, k) => { if (__T.S.drift) document.getElementById('drift').click(); __T.presetApply(k); Object.assign(__T.S, { kind, seed: '5dcec8', move: 'drift' }); __T.sync(); __T.req(); await wait(900); };
    window.play = () => document.getElementById('drift').click(); }); return p; };
test('what is kept while playing gives the pixels a fresh drawing gives, also after a setting changes', async () => {
  const p = await start(); const bad = await p.evaluate(async () => { const bad = []; for (const [kd, k] of [['flow', 'flow3'], ['flow', 'flow4'], ['diagram', 'dia5'], ['diagram', 'dia4'], ['glyphs', 'babel'], ['score', 'score20'], ['city', 'city1']]) { await put(kd, k); uwPlay.drop(); __T.S.drift = true;
      const at = (sg, fresh) => { if (fresh) uwPlay.drop(); __SIG.SG = sg; __SIG.render(); return pic(); };
      at(1); for (const sg of [2.3, 5.1]) if (at(sg) !== at(sg, 1)) bad.push(k + ' at ' + sg);
      at(3); __T.S.seed = 'a1b2c3'; if (at(3.4) !== at(3.4, 1)) bad.push(k + ' after a change'); __T.S.drift = false; } return bad; });
  assert.deepEqual(bad, []); assert.deepEqual(p.errors, []); await p.context().close(); });
test('on a sharp screen the playing picture keeps at least 1.5 pixels a point, never gets sharper and softer in turn, and pausing brings the full picture back', async () => {
  const p = await start(2); for (const [kd, k] of [['chart', 'chart0'], ['aurora', 'aur1'], ['flow', 'flow3']]) { const r = await p.evaluate(async ([kd, k]) => { await put(kd, k); const a = pic(), K = [], o = uwPlay.k; uwPlay.k = pp => { const v = o(pp); K.push(v); return v; }; play(); await wait(2500); const outside = uwLive.on(); play(); uwPlay.k = o; await wait(1500); /* Pause keeps the moment it stopped on: compare with a fresh full drawing of that moment, and with the still for the still moment */ const shown = pic(); uwPlay.drop(); __SIG.render(); const full = pic(); __SIG.SG = 0; __SIG.render(); return { same: shown === full, still: pic() === a, K, outside }; }, [kd, k]);
    if (kd !== 'flow') assert.ok(r.K.length > 1); assert.ok(Math.min(...r.K) >= 1.5, k + ' ' + r.K); assert.ok(r.K.every((v, i) => !i || v <= r.K[i - 1]), k + ' ' + r.K); assert.ok(r.same, k + ' after pause'); assert.ok(r.still, k + ' at its still'); assert.equal(r.outside, false, 'saving while it plays is drawn in full'); }
  assert.deepEqual(p.errors, []); await p.context().close(); });
test('nothing is drawn while the art is covered, and playing goes on afterwards', async () => {
  const p = await start(); const r = await p.evaluate(async () => { await put('flow', 'flow3'); play(); await wait(500); const n = async () => { const a = __SIG.SG; await wait(700); return __SIG.SG - a; }; const a = await n(); __SM.go('mediums'); await wait(200); const b = await n(); __SM.go('medium'); await wait(300); return [a > 0, b, await n() > 0]; });
  assert.deepEqual(r, [true, 0, true]); await p.context().close(); });

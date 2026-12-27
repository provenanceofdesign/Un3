// The four distances of Surprise me (Rin 12-25 22:06 UTC): same settings, a variation, another composition, another medium. And: whatever a surprise makes can be rebuilt by hand.
import { test, before, after } from 'node:test'; import assert from 'node:assert/strict';
import { serve, launch, open } from './helpers.mjs';
let srv, browser; before(async () => { srv = await serve(); browser = await launch(); }); after(async () => { await browser?.close(); await srv?.close(); });
const page = async () => open(await browser.newContext({ viewport: { width: 1360, height: 900 } }), srv.origin);
const START = { glyphs: 'babel', burst: 'bx12', formula: 'fs11', chart: 'chart8', contours: 'cont1', flow: 'flow3' };

test('each action changes what it says and nothing more', async () => {
  const p = await page(); const r = await p.evaluate(START => { const out = [], N = JSON.stringify, LOOK = ['palette', 'pwBase', 'mono', 'contrast', 'bloom', 'sparks'];
    for (const kd in START) { const k = __T.PRESETS[START[kd]] ? START[kd] : Object.keys(__T.PRESETS).find(k => (__T.PRESETS[k].kind || 'glyphs') === kd); __UNO.startFrom(k, 'q'); __T.record(); const now = () => __WS.now(), a = now();
      if (__WS.version()) { const b = now(); for (const q in b) if (q !== 'seed' && N(a[q]) !== N(b[q])) out.push(kd + ' draw again changed ' + q); }
      for (let i = 0; i < 4; i++) { const c = now(), h = __T.hist.length, l = __VARY.look(__T.S); __WS.vary(); const d = now(); if (d.kind !== kd) out.push(kd + ' variation left the medium'); for (const q of LOOK) if (N(c[q]) !== N(d[q])) out.push(kd + ' variation changed ' + q); if (__T.hist.length !== h + 1) out.push(kd + ' variation took ' + (__T.hist.length - h) + ' steps'); const m = __VARY.look(__T.S); if (m.px === l.px) out.push(kd + ' variation is the same picture'); if (m.seen < .003) out.push(kd + ' variation is empty'); }
      __WS.piece(); if (__T.S.kind !== kd) out.push(kd + ' piece left the medium'); __WS.medium(); if (__T.S.kind === kd) out.push(kd + ' medium stayed'); }
    return out; }, START);
  assert.deepEqual(r, []); assert.deepEqual(p.errors, []); await p.context().close(); });

test('the menu names all four, nearest first, and works by keyboard', async () => {
  const p = await page(); await p.evaluate(() => __UNO.startFrom('fs11', 'q')); await p.click('.wsNew'); assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.wsMi')].map(b => b.dataset.f)), ['version', 'vary', 'piece', 'medium']);
  const names = await p.evaluate(() => [...document.querySelectorAll('.wsMi b')].map(b => b.textContent)); assert.equal(names[1], 'A variation'); assert.equal(names[2], 'Another Formula piece'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); assert.equal(await p.evaluate(() => __T.S.kind + '/' + __T.S.palette), 'formula/' + await p.evaluate(() => __T.PRESETS.fs11.palette)); await p.context().close(); });

for (const kd of ['burst', 'chart']) test(`${kd}: what surprises and variations make sits where the visible controls can stop`, async () => {
  const p = await page(); const r = await p.evaluate(async kd => { const out = new Set(), wait = t => new Promise(r => setTimeout(r, t)), S = () => __T.S, deep = (o, k) => k.split('.').reduce((a, q) => a == null ? a : a[q], o);
    __UNO.startFrom(Object.keys(__T.PRESETS).find(k => __T.PRESETS[k].kind === kd), 'q');
    for (let i = 0; i < 40; i++) { i % 3 === 2 ? __WS.vary() : __WS.piece(); await wait(30); __WS.rows();
      for (const e of document.querySelectorAll(`.wsSec[data-k=${kd}] input[type=range][data-key], .wsSec[data-k=${kd}] input[type=range][id]`)) { const k = e.dataset.key || e.id, v = deep(S(), k); if (typeof v !== 'number' || e.hidden || e.dataset.inv != null || e.closest('.crow,.grp').hidden) continue; if (v < +e.min - 1e-9 || v > +e.max + 1e-9) out.add(`${k}: ${v} is outside ${e.min} to ${e.max}`); else { const st = +e.step || .01, q = (v - +e.min) / st; if (Math.abs(q - Math.round(q)) > 1e-4) out.add(`${k}: ${v} is between stops of ${st}`); } } }
    return [...out]; }, kd);
  assert.deepEqual(r, []); await p.context().close(); });
/* Rin 12-27: Illuminated letters should vary more on phones. The largest letter used to fill the width, so there was one place for it */
test('Illuminated letters moves its largest letter about on a phone, and a wide frame keeps its own settings', async () => {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await open(c, srv.origin); await p.waitForTimeout(900);
  const see = () => p.evaluate(async () => { const st = document.getElementById('stage'), o = []; for (let i = 0; i < 24; i++) { __UNO.startFrom('illumined', ((i * 7919 + 12345) * 2654435761 >>> 0).toString(16).slice(0, 6)); if (!i) await new Promise(r => setTimeout(r, 1500)); const b = (__T.compute(st.clientWidth, st.clientHeight, 0).B || []).slice().sort((a, b) => b[2] - a[2])[0]; o.push([b[3], b[0], b[1], b[2] * __T.S.cell / st.clientWidth]); } return { n: __T.S.gBigN, spots: new Set(o.map(x => x[1] + ',' + x[2])).size, left: o.filter(x => !x[1]).length, letters: new Set(o.map(x => x[0])).size, size: Math.min(...o.map(x => x[3])) }; });
  const r = await see(); assert.ok(r.n < 20 && r.spots >= 16 && r.left <= 12 && r.letters >= 12 && r.size > .35, JSON.stringify(r));
  const big = await p.evaluate(() => { const o = []; for (let i = 0; i < 40; i++) o.push(UW_FAM.illumined(Math.random)); return Math.max(...o.map(q => q.gBigN * q.cell / document.getElementById('stage').clientWidth)); }); assert.ok(big < .8, 'Surprise: ' + big);
  await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(500); assert.equal((await see()).n, 24); assert.deepEqual(p.errors, []); await c.close();
});
/* Rin 12-27: "Centre, and crop on purpose". Letters stand in the middle of their place; very large ones near an edge run off it, at any edge. Pieces made before keep their picture */
test('Glyphs letters are centred, very large ones run off any edge, and placed letters and older pieces stay as they were', async () => {
  const p = await page(); const r = await p.evaluate(() => { const T = __T, W = 1096, H = 793, o = { edges: new Set(), share: [], lost: 0, old: 0, small: 0 }, S = T.S; __UNO.startFrom('illumined', 'q');
    const draw = f => { const c = document.createElement('canvas'), g = T.G; c.width = W; c.height = H; const x = c.getContext('2d'), al = new Set(), t = x.fillText; x.fillText = function () { al.add(x.textAlign); return t.apply(x, arguments); }; T.G = T.compute(W, H, 0); T.draw(x, W, H, 1); T.G = g; return [...al].join(); };
    o.now = draw(); const ids = B => B.map(b => b[3]).sort().join();
    for (let i = 0; i < 20; i++) { S.seed = 'e' + i; S.sdPin = null; const g = T.compute(W, H, 0), A = g.B, D = Math.sqrt(g.cols * g.cw * g.rows * g.ch); for (const b of A) if (b[7]) { o.edges.add(b[7][0] + ',' + b[7][1]); o.share.push(b[7][2]); if (Math.min(b[2] * g.cw, b[2] * g.ch) < D * .27) o.small++; } S.sdPin = [S.seed, 'r' + i, '', 2]; if (ids(T.compute(W, H, 0).B) !== ids(A)) o.lost++; }
    S.sdPin = null; const keep = S.rver; S.rver = '2026-12-26.read'; o.before = draw(); for (let i = 0; i < 6; i++) { S.seed = 'e' + i; o.old += T.compute(W, H, 0).B.filter(b => b[7]).length; } S.rver = keep;
    S.gBig = 0; S.gPut = [['large', .1, .1, .5, 1]]; const P = T.compute(W, H, 0).B; o.placed = P.length > 0; o.pushed = P.filter(b => b[7]).length; return { ...o, edges: o.edges.size, min: Math.min(...o.share), max: Math.max(...o.share) }; });
  assert.equal(r.now, 'left'); assert.equal(r.before, 'center'); assert.equal(r.edges, 4); assert.ok(r.min >= .12 && r.max <= .38, r.min + ' ' + r.max); assert.deepEqual([r.lost, r.old, r.small, r.placed, r.pushed], [0, 0, 0, true, 0]); assert.deepEqual(p.errors, []); await p.context().close(); });

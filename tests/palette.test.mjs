// Aurora and Diagram have to work on every palette (creative review, 12-25): nothing washes out, words can be read,
// the background stays the colour that was chosen, and a piece from an earlier version still draws the way it did.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { needBuild, serve, launch, open } from './helpers.mjs';
import { loadFonts } from './render.mjs';

let srv, browser, page;
before(async () => { needBuild(); srv = await serve(); browser = await launch(); page = await open(await browser.newContext(), srv.origin); await loadFonts(page);
  await page.evaluate(() => { window.__one = (preset, palette, { seed = '5dcec8', rver, ...ov } = {}) => { const T = __T, s0 = T.S, g0 = T.G, W = 1000, H = 750, k = .24;
    try { const A = T.presetApply(preset, JSON.parse(JSON.stringify(s0))); Object.assign(A, { kind: T.PRESETS[preset].kind, mono: false, seed, bloom: .6, palette, rver: rver || T.RVER }, ov); T.S = A;
      const c = document.createElement('canvas'); c.width = W * k; c.height = H * k; const x = c.getContext('2d', { willReadFrequently: true }); T.G = T.compute(W, H, 0); T.draw(x, W, H, k);
      const lab = (r, g, b) => { const f = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }; r = f(r); g = f(g); b = f(b); const l = Math.cbrt(.4122 * r + .5363 * g + .0514 * b), m = Math.cbrt(.2119 * r + .6807 * g + .1074 * b), s = Math.cbrt(.0883 * r + .2817 * g + .63 * b); return [.2105 * l + .7936 * m - .0041 * s, 1.978 * l - 2.4286 * m + .4506 * s, .0259 * l + .7828 * m - .8087 * s] };
      const bg = T.PALE().bg, B = lab(...[1, 3, 5].map(i => parseInt(bg.slice(i, i + 2), 16))), d = x.getImageData(0, 0, c.width, c.height).data, gap = [];
      for (let i = 0; i < d.length; i += 4) { const q = lab(d[i], d[i + 1], d[i + 2]); gap.push(Math.hypot(q[0] - B[0], q[1] - B[1], q[2] - B[2])) }
      const half = gap.slice(0, gap.length / 2 | 0).sort((a, b) => a - b), all = [...gap].sort((a, b) => a - b), at = (L, p) => L[Math.min(L.length - 1, L.length * p | 0)];
      return { sky: at(half, .1), strong: at(half, .97), marks: at(all, .995), ground: at(all, .5) } } finally { T.S = s0; T.G = g0 } } }) });
after(async () => { await browser?.close(); await srv?.close() });
const pals = () => page.evaluate(() => Object.keys(__T.PAL).filter(k => !k.startsWith('_') && !__T.PAL[k].custom));
const all = (preset, list, ov) => page.evaluate(([p, L, o]) => L.map(k => [k, __one(p, k, o)]), [preset, list, ov || {}]);

// what is tested is the painting, not the starting point: one plain arrangement with open sky, whatever the starts become
const HANGS = { auCur: null, auHz: 0, auRef: 'off', auRay: 1, auW: 1, auGap: .5, sparsity: .45 };

test('Aurora stands out from its sky on every palette, and the sky keeps its colour', async () => {
  const L = await pals(); assert.ok(L.length > 50); /* light adds up on a dark sky, so a little of it reaches everywhere */
  const dark = await page.evaluate(() => Object.keys(__T.PAL).filter(k => __T.tone.cRatio(__T.tone.hex(__T.PAL[k].bg), [0, 0, 0]) < 2));
  for (const seed of ['5dcec8', 'b2']) for (const [k, r] of await all('aur0', L, { seed, ...HANGS })) {
    assert.ok(r.strong > .1, `${k} ${seed}: the light is ${r.strong.toFixed(3)} from the sky`);
    assert.ok(r.sky < (dark.includes(k) ? .08 : .05), `${k} ${seed}: the sky moved ${r.sky.toFixed(3)} from the chosen background`) } });

test('Diagram stands out on every palette, and glow does not tint the background', async () => {
  for (const preset of ['dia3', 'dia4']) for (const [k, r] of await all(preset, await pals())) {
    assert.ok(r.marks > .12, `${preset} ${k}: marks are ${r.marks.toFixed(3)} from the background`);
    assert.ok(r.ground < .03, `${preset} ${k}: background moved ${r.ground.toFixed(3)}`) } });

test('Diagram words can be read on every palette, and palette colours are kept when they already work', async () => {
  const bad = await page.evaluate(() => { const T = __T, { dgTones, tnHold, cRatio, hex } = T.tone, out = []; for (const k in T.PAL) { const p = T.PAL[k]; if (k.startsWith('_')) continue; const t = dgTones(p, false, 7, [3, 1, 2, 1]), r = h => cRatio(hex(h), hex(p.bg));
    if (r(t.C.ink) < 4.4 && r(t.C.ink) < Math.max(r('#ffffff'), r('#000000')) * .9) out.push(`${k} words ${r(t.C.ink).toFixed(2)}`); for (let i = 0; i < 4; i++) if (r(t.edge(t.node(i))) < 1.75) out.push(`${k} line ${r(t.edge(t.node(i))).toFixed(2)}`);
    const own = [...p.s, p.a].find(h => r(h) >= 4.6); if (own && t.C.ink !== tnHold(t.C.ink, p.bg, 4.6)) out.push(k + ' changed a colour that worked') } return out });
  assert.deepEqual(bad, []) });

test('a piece saved by v141 is not redrawn; choosing a palette for it brings the new rendering, and undo takes it back', async () => {
  const old = '2026-12-21.sems', [[, before]] = await all('aur0', ['pastel'], { rver: old }), [[, now]] = await all('aur0', ['pastel']);
  assert.ok(before.strong < now.strong * .8, 'the old version should still be the old, paler drawing');
  const r = await page.evaluate(async v => { const T = __T; T.presetApply('aur0'); T.S.kind = 'aurora'; T.S.rver = v; T.record(); T.pickMood('pastel'); const a = T.S.rver; document.getElementById('back').click(); await new Promise(f => setTimeout(f, 100)); return [a, T.S.rver] }, old);
  assert.deepEqual(r, ['2026-12-25.palette', old]) }); /* no newer than it needs: Diagram's words keep the size they had */

test('on a dark background the lightest colour leads, the rest of the palette can be followed, and mono stays mono', async () => {
  const r = await page.evaluate(() => { const T = __T, { dgTones, cRatio, hex } = T.tone, bad = [], one = []; let n = 0;
    for (const k in T.PAL) { const p = T.PAL[k], R = h => cRatio(hex(h), hex(p.bg)); if (k.startsWith('_') || cRatio(hex(p.bg), [0, 0, 0]) * .05 - .05 >= .18) continue; n++;
      const deg = [6, 5, 1, 2, 1, 2, 1, 1, 1, 1, 1, 1], t = dgTones(p, false, 7, deg), rest = [...Array(400)].map((_, i) => t.line(2 + i % 9, 2, i / 400)), light = [...p.s, p.a].sort((a, b) => R(b) - R(a))[0];
      if (t.C.ink !== light && R(light) >= 4.6) bad.push(k + ' leads with ' + t.C.ink); for (const h of new Set(rest)) if (R(h) < Math.max(2.6, Math.min(4.2, R('#ffffff') * .36)) - .05) bad.push(`${k} ${h} ${R(h).toFixed(2)}`); if (rest.every(h => h === '#ffffff')) bad.push(k + ' all white');
      if (new Set([...Array(200)].map((_, i) => { const q = dgTones(p, false, i, deg); return q.line(3, 4, .1) })).size < 2) bad.push(k + ' has one colour for the rest');
      const m = dgTones(p, true, 7, deg); if (new Set([m.node(0), m.node(3), m.acc, m.C.back]).size > 1) one.push(k) } return { n, bad, one } });
  assert.ok(r.n > 35); assert.deepEqual(r.bad, []); assert.deepEqual(r.one, []) });

test('Aurora changes a little when the background changes a little, through both ranges where two ways of painting are mixed', async () => {
  const worst = await page.evaluate(() => { const T = __T, P = T.PAL.klein, own = P.bg, s0 = T.S, g0 = T.G, out = []; try { let prev = null; for (let v = 40; v <= 200; v += 2) { P.bg = '#' + v.toString(16).padStart(2, '0').repeat(3);
      const A = T.presetApply('aur1', JSON.parse(JSON.stringify(s0))); Object.assign(A, { kind: 'aurora', mono: false, seed: '5dcec8', bloom: .6, palette: 'klein', rver: T.RVER }); T.S = A; const c = document.createElement('canvas'); c.width = 120; c.height = 90; const x = c.getContext('2d', { willReadFrequently: true }); T.G = T.compute(1000, 750, 0); T.draw(x, 1000, 750, .12);
      const d = x.getImageData(0, 0, 120, 90).data; if (prev) { let s = 0; for (let i = 0; i < d.length; i++) s += Math.abs(d[i] - prev[i]); out.push([+(s / (d.length * .75)).toFixed(2), P.bg]) } prev = d } } finally { P.bg = own; T.S = s0; T.G = g0 } return out.sort((a, b) => b[0] - a[0]).slice(0, 5) });
  assert.ok(worst[0][0] < 7, JSON.stringify(worst)) });

test('Redo brings the new palette and its rendering back', async () => {
  for (const kind of ['aur0', 'dia3']) { const r = await page.evaluate(async kind => { const T = __T, wait = f => new Promise(q => setTimeout(q, f)), pic = () => { const c = document.createElement('canvas'); c.width = 200; c.height = 150; const x = c.getContext('2d', { willReadFrequently: true }); T.G = T.compute(1000, 750, 0); T.draw(x, 1000, 750, .2); return x.getImageData(0, 0, 200, 150).data.join() };
      T.presetApply(kind); T.S.kind = T.PRESETS[kind].kind; T.S.rver = '2026-12-21.sems'; T.record(); const a = pic(), pa = T.S.palette; T.pickMood('sakura'); await wait(50); const b = pic(), vb = T.S.rver;
      document.getElementById('back').click(); await wait(100); const u = pic(), pu = T.S.palette; document.getElementById('fwd').click(); await wait(100); return { changed: a !== b, undo: u === a && pu === pa, redo: pic() === b && T.S.palette === 'sakura' && T.S.rver === vb } }, kind);
    assert.deepEqual(r, { changed: true, undo: true, redo: true }, kind) } });

test('Diagram keeps its proportions at every canvas size, and a saved one keeps its sizes', async () => {
  const at = (w, h, rver) => page.evaluate(([w, h, rver]) => { const T = __T, s0 = T.S, g0 = T.G; try { const A = T.presetApply('dia4', JSON.parse(JSON.stringify(s0))); Object.assign(A, { kind: 'diagram', seed: '5dcec8', rver: rver || T.RVER }); T.S = A;
      const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); T.G = T.compute(w, h, 0); T.draw(x, w, h, 1); const g = window.__dgGeo; return g.R.slice(0, g.n).reduce((s, r) => s + r[3], 0) / g.n / Math.sqrt(w * h) } finally { T.S = s0; T.G = g0 } }, [w, h, rver]);
  const [phone, desk, big] = [await at(390, 650), await at(780, 1300), await at(1560, 2600)]; for (const v of [desk, big]) assert.ok(Math.abs(v / phone - 1) < .06, `${v} against ${phone}`);
  assert.ok(await at(1560, 2600, '2026-12-25.palette') < phone * .4, 'an older piece keeps its fixed sizes') });

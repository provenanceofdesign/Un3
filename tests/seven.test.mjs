/* The other seven mediums (Rin's v160 brief, section 6): one check for each thing that was wrong */
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve, launch, open } from './helpers.mjs';
const srv = await serve(), br = await launch();
after(async () => { await br.close(); await srv.close(); });
const phone = async () => { const c = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); return open(c, srv.origin); };
const go = async (p, k, sec) => { await p.evaluate(k => __UNO.startFrom(k, 'q'), k); /* a new piece closes the drawer: open it once that is done */ await p.waitForFunction(() => !document.body.classList.contains('shOpen')); await p.waitForTimeout(700); await p.evaluate(sec => UWWS.go(sec, true), sec); await p.waitForTimeout(900); };
const done = async p => { assert.deepEqual(p.errors, []); await p.context().close(); };
const picked = p => p.evaluate(() => UWOBJ.reg.filter(E => E.CM && E.CM.sel.length).map(E => E.cfg.id + ' ' + E.CM.sel.join()));
/* what a row on screen says: its name, then the names of its controls */
const row = (p, r) => p.evaluate(r => { const e = [...document.querySelectorAll(`.crow[data-row=${r}]`)].find(e => e.getClientRects().length); return e ? e.textContent.replace(/\s+/g, ' ') : ''; }, r);

test('Aurora: a tap anywhere in a curtain\'s light picks that curtain, a tap on dark sky lets go', async () => {
  const p = await phone(); await go(p, 'aur1', 'subject'); await p.evaluate(() => UWOBJ.reg.forEach(E => E.CM && E.CM.select([], -1)));
  /* a lit place well away from the stems, and a dark one, found on the picture itself */
  const at = await p.evaluate(() => { const L = {}, r = document.getElementById('cv').getBoundingClientRect(); let dark; for (let y = 120; y < 340; y += 10) for (let x = 12; x < 380; x += 8) { const h = UWOBJ.at(x, y, true, true, true), s = UWOBJ.at(x, y, true, true, false); if (h && !s) (L[h.i] ||= []).push([x, y]); if (!h && !dark) dark = [x, y]; } return { L, dark }; });
  const [i, spots] = Object.entries(at.L).sort((a, b) => b[1].length - a[1].length)[0]; assert.ok(spots.length > 20, 'places away from the stem: ' + spots.length);
  await p.touchscreen.tap(...spots[spots.length >> 1]); await p.waitForTimeout(400); assert.deepEqual(await picked(p), ['auCur ' + i]);
  await p.touchscreen.tap(...at.dark); await p.waitForTimeout(400); assert.deepEqual(await picked(p), []); await done(p);
});
test('Aurora: width sits with the curtains; the horizon has a handle only when there is a horizon', async () => {
  const p = await phone(); await go(p, 'aur1', 'subject'); assert.match(await row(p, 'kr_auCur'), /Width of every curtain/);
  const seen = v => p.evaluate(async v => { __T.S.auHz = v; __T.sync(); __T.req(); await new Promise(r => setTimeout(r, 500)); const E = UWOBJ.reg.find(E => /hz|horizon/i.test(E.cfg.id)); return E.cfg.off ? !E.cfg.off() : true; }, v);
  assert.equal(await seen(0), false); assert.equal(await seen(.3), true); await done(p);
});
test('Contours: the closed Map section says what is on the map, and changing labels leaves the land alone', async () => {
  const p = await phone(); await go(p, 'cont1', 'map');
  const say = () => p.evaluate(() => UWCLEAR.inside('contours', 'map')), pick = n => p.evaluate(n => [...document.querySelectorAll('.crow[data-row=kr_ctLab] .chip, .crow[data-row=kr_ctLab] button')].find(b => b.textContent.trim() === n).click(), n);
  const a0 = await say(), shot = async () => { await p.waitForTimeout(900); return p.evaluate(() => { const T = __T, S0 = T.S, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 390; c.height = 390; T.S = { ...S0 }; T.G = T.compute(390, 390, 0); T.draw(x, 390, 390, 1); T.S = S0; T.req(); return [...x.getImageData(0, 0, 390, 390).data].reduce((h, v) => (h * 33 ^ v) | 0, 5381); }); };
  await pick('None'); const land = await shot(), a1 = await say(); assert.notEqual(a1, a0); assert.doesNotMatch(String(a1), /Elevation/);
  await pick('Elevation numbers'); assert.match(String(await say()), /Elevation numbers/);
  await p.evaluate(() => { for (const i of document.querySelectorAll('.crow[data-row=kr_ctLab] input[type=range]')) { i.value = i.max; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); } });
  assert.notEqual(await shot(), land); await pick('None'); assert.equal(await shot(), land, 'the same land'); await done(p);
});
test('City: Scale is beside the camera and changes both a city and a miniature; the low view is Street level', async () => {
  const p = await phone(); await go(p, 'city0', 'composition'); const t = await row(p, 'kr_cyView'); assert.match(t, /Scale/); assert.match(t, /Street level/);
  const r = await p.evaluate(() => { const T = __T, S0 = T.S, go = o => { T.S = { ...S0, ...o }; const c = document.createElement('canvas'); c.width = 300; c.height = 300; T.G = T.compute(300, 300, 0); T.draw(c.getContext('2d'), 300, 300, 1); return c.toDataURL(); }; const o = ['city', 'miniature'].map(w => go({ cyWorld: w, cell: 12 }) !== go({ cyWorld: w, cell: 30 })); T.S = S0; return o; });
  assert.deepEqual(r, [true, true]); await done(p);
});
test('Flow, Chart, Diagram: no two controls share a name', async () => {
  const p = await phone(); await go(p, 'flow3', 'subject'); const f = await row(p, 'kr_flField'); assert.match(f, /Turbulent/); assert.match(f, /Turbulence strength/);
  /* the slider inside the centre's own box keeps its own name, and no slider's end words hang under the pad */
  assert.deepEqual(await p.evaluate(() => [[...document.querySelectorAll('.crow[data-row=kr_flField] .tuner')].filter(t => t.getAttribute('aria-label') === 'Turbulence strength').length, [...document.querySelectorAll('.crow[data-row=kr_flField] .wsPad+.clE')].some(e => e.checkVisibility())]), [1, false]);
  await go(p, 'dia5', 'words'); assert.match(await row(p, 'kr_dgAnn'), /Size of the words/); await go(p, 'dia5', 'size'); assert.match(await row(p, 'kr_dgNodes'), /Size of everything/);
  const all = await p.evaluate(() => document.body.textContent); for (const n of ['How many connections', 'Shape of connections', 'Space between paths']) assert.ok(all.includes(n), n); await done(p);
});
test('Burst: Opacity fades weak dots and keeps their size', async () => {
  const p = await phone(); const r = await p.evaluate(() => {
    const T = __T, S0 = T.S, C = CanvasRenderingContext2D.prototype, P = Path2D.prototype, d = Object.getOwnPropertyDescriptor(C, 'globalAlpha');
    const go = m => { const A = T.presetApply('bx0', JSON.parse(JSON.stringify(S0))); Object.assign(A, { kind: 'burst', bxMod: m, bloom: 0 }); T.S = A; const R = new Set(), al = new Set(), was = [];
      for (const [o, k] of [[C, 'arc'], [C, 'ellipse'], [P, 'arc'], [P, 'ellipse']]) { const f = o[k]; was.push([o, k, f]); o[k] = function (a, b, q) { R.add(q.toFixed(1)); return f.apply(this, arguments); }; }
      Object.defineProperty(C, 'globalAlpha', { ...d, set(v) { al.add((+v).toFixed(2)); d.set.call(this, v); } });
      const c = document.createElement('canvas'); c.width = 600; c.height = 600; T.G = T.compute(600, 600, 0); T.draw(c.getContext('2d'), 600, 600, 1);
      for (const [o, k, f] of was) o[k] = f; Object.defineProperty(C, 'globalAlpha', d); return { sizes: R.size, tones: al.size }; };
    const o = { size: go('size'), opacity: go('opacity') }; T.S = S0; return o; });
  assert.ok(r.size.sizes > 10 && r.opacity.sizes <= 2, JSON.stringify(r)); assert.ok(r.opacity.tones > 10 && r.opacity.tones > r.size.tones, JSON.stringify(r)); await done(p);
});
test('Diagram: in a crowded picture every arrow points from its first word to its second', async () => {
  const p = await phone(); const r = await p.evaluate(() => { const T = __T, S0 = T.S, bad = {}; let n = 0; for (const rv of ['2026-12-26.fill', T.RVER]) { bad[rv] = 0; for (const seed of ['a1', 'b2', 'c3', 'd4', 'e5', 'f6']) for (const o of [{ dgNodes: 24, dgN: 40 }, { cell: 26 }]) { const A = T.presetApply('dia5', JSON.parse(JSON.stringify(S0))); Object.assign(A, { kind: 'diagram', seed, rver: rv }, o); T.S = A; const c = document.createElement('canvas'); c.width = 390; c.height = 520; T.G = T.compute(390, 520, 0); T.draw(c.getContext('2d'), 390, 520, 1); const B = __dgGeo.R.map(q => [q[0] + q[2] / 2, q[1] + q[3] / 2]); for (const [a, b, p0, p1] of __dgLast.ends) { n++; if ((p1[0] - p0[0]) * (B[b][0] - B[a][0]) + (p1[1] - p0[1]) * (B[b][1] - B[a][1]) <= 0) bad[rv]++; } } } const v = bad[T.RVER]; T.S = S0; return { v, old: bad['2026-12-26.fill'], n }; });
  assert.ok(r.old > 0, 'it did happen: ' + JSON.stringify(r)); assert.equal(r.v, 0, JSON.stringify(r)); await done(p);
});

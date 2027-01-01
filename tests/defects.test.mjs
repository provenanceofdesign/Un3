// The defects found in v127 (12-22): one test per finding. Each one fails on v127.
import test from 'node:test';
import assert from 'node:assert/strict';
import { launch, open, serve } from './helpers.mjs';

let srv, br;
test.before(async () => { srv = await serve(); br = await launch(); });
test.after(async () => { await br.close(); await srv.close(); });
const page = async (width, height, touch = width < 1200) => { const ctx = await br.newContext({ viewport: { width, height }, hasTouch: touch }); const p = await open(ctx, srv.origin); await wait(p, 500); return p; };
const preset = (p, k) => p.evaluate(async k => { __T.presetApply(k); __T.S.kind = __T.PRESETS[k].kind || 'glyphs'; __T.sync(); __T.record(); __T.req(); await new Promise(r => setTimeout(r, 900)); }, k);
const wait = (p, ms) => p.waitForTimeout(ms);
const S = (p, ...k) => p.evaluate(k => Object.fromEntries(k.map(q => [q, __T.S[q]])), k);
/* open a section and take hold of one of its settings, the way a press does */
const hold = (p, sec, key) => p.evaluate(async ([sec, key]) => { UWWS.go(sec, true); await new Promise(r => setTimeout(r, 500)); const q = UWPROP.list(null, sec).find(q => q.key === key); (q.tuner || q.el.firstElementChild).dispatchEvent(new FocusEvent('focusin', { bubbles: true })); return q.name; }, [sec, key]);
const useCell = async (p, i) => { await p.locator('.hyCells .hyCell').nth(i).click(); await wait(p, 500); };
const putBack = async p => { await p.locator('.hyBack').click(); await wait(p, 500); };

test('Put back undoes only what was tried in that scope; other work stays', async () => {
  const p = await page(1470, 900); await preset(p, 'score0');
  const pal0 = await p.evaluate(() => __WS.palNow()), seed0 = (await S(p, 'seed')).seed;
  await p.evaluate(() => UWTRY.show(true, 'pal')); await wait(p, 600);
  await p.evaluate(() => { __T.S.secret = 'hello'; __T.S.sparsity = .77; __T.sync(); __T.record(); }); await wait(p, 600);
  await useCell(p, 2); await useCell(p, 3); assert.notEqual(await p.evaluate(() => __WS.palNow()), pal0);
  await p.evaluate(() => UWTRY.show(true, 'seed')); await wait(p, 600); await useCell(p, 3); const seed1 = (await S(p, 'seed')).seed; assert.notEqual(seed1, seed0);
  await p.evaluate(() => UWTRY.show(true, 'pal')); await wait(p, 600); await putBack(p);
  assert.equal(await p.evaluate(() => __WS.palNow()), pal0, 'the palette is back');
  assert.deepEqual(await S(p, 'secret', 'sparsity', 'seed'), { secret: 'hello', sparsity: .77, seed: seed1 }, 'message, setting and seed are untouched');
  assert.equal(await p.locator('.hyBack').isDisabled(), true, 'nothing left to put back');
  await p.evaluate(() => UWTRY.show(true, 'seed')); await wait(p, 600); await putBack(p); assert.equal((await S(p, 'seed')).seed, seed0);
  await p.context().close();
});

test('A mix is put back without touching what you changed yourself afterwards', async () => {
  const p = await page(1470, 900); await preset(p, 'city0'); const was = await p.evaluate(() => __WS.now());
  await p.evaluate(() => UWTRY.show(true, 'all')); await wait(p, 900);
  assert.match(await p.locator('.hyCell span').nth(1).textContent(), /\+ \d more/, 'the picture says how many settings change');
  assert.match(await p.locator('.hyCell').nth(1).getAttribute('aria-label'), /, .+, /, 'and names them all');
  await useCell(p, 2); await p.evaluate(() => { __T.S.secret = 'mine'; __T.sync(); __T.record(); }); await wait(p, 900);
  assert.equal(await p.locator('.hyBack').getAttribute('aria-label'), 'Put back what the mixes changed');
  await putBack(p); const now = await p.evaluate(() => __WS.now()); assert.equal(now.secret, 'mine');
  for (const k in was) if (!['secret', 'preset'].includes(k)) assert.deepEqual(now[k], was[k], k);
  await p.context().close();
});

test('This setting is the one you touched, or none: never a guess', async () => {
  const p = await page(1470, 900); await preset(p, 'score0');
  await p.evaluate(() => { UWWS.go('colour', true); UWTRY.show(true, 'set'); }); await wait(p, 700);
  assert.equal(await p.evaluate(() => UWTRY.items.length), 0); assert.equal(await p.locator('.hyHint').isVisible(), true); assert.equal(await p.evaluate(() => UWTRY.prop()), null);
  await preset(p, 'city0'); const sec = await p.evaluate(() => UWWS.secs()[1][0]), key = await p.evaluate(s => UWPROP.list(null, s).find(q => q.kind === 'amount').key, sec), name = await hold(p, sec, key); await wait(p, 700);
  assert.equal(await p.locator('.hySay').textContent(), name); assert.ok(await p.evaluate(() => UWTRY.items.length) > 3);
  await p.evaluate(() => UWWS.go('colour', true)); await wait(p, 900); assert.equal(await p.locator('.hyHint').isVisible(), true, 'another panel: it lets go');
  await p.context().close();
});

for (const [w, h] of [[390, 844], [820, 1180]]) test(`Try things opens with one tap while a panel is open (${w})`, async () => {
  const p = await page(w, h, true); await preset(p, 'city0'); await p.evaluate(() => UWWS.go(UWWS.secs()[1][0], true)); await wait(p, 900);
  await p.tap('.hyOpen'); await wait(p, 1800); assert.equal(await p.evaluate(() => UWTRY.on), true); assert.equal(await p.locator('.hyCell').first().isVisible(), true);
  await p.context().close();
});

for (const [w, h] of [[1470, 900], [1180, 820], [1024, 768], [932, 430], [844, 390], [667, 375], [820, 1180], [390, 844]]) test(`The drawer fits its own space and leaves the art the larger part (${w}×${h})`, async () => {
  const p = await page(w, h); await preset(p, 'city0');
  for (const sc of ['all', 'set', 'pal']) {
    if (sc === 'set') { await p.evaluate(() => UWTRY.show(false)); await hold(p, 'composition', await p.evaluate(() => UWPROP.list(null, 'composition').find(q => q.options && q.options.length === 2).key)); await wait(p, 300); }
    await p.evaluate(s => UWTRY.show(true, s), sc); await wait(p, 1500); await p.waitForFunction(() => document.querySelector('.hyCell canvas')?.getBoundingClientRect().width > 0); /* a busy machine draws them later */
    const r = await p.evaluate(() => { const bad = [], L = [...document.querySelectorAll('.hyBar button,.hyBar .hySay')].filter(e => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden'), q = L.map(e => e.getBoundingClientRect()), name = e => (e.textContent || e.getAttribute('aria-label')).trim();
      L.forEach((e, i) => { const a = q[i]; if (a.left < -1 || a.right > innerWidth + 1 || a.bottom > innerHeight + 1) bad.push(name(e) + ' is off screen'); if (e.scrollWidth > e.clientWidth + 1) bad.push(name(e) + ' is cut'); const t = document.elementFromPoint((a.left + a.right) / 2, (a.top + a.bottom) / 2); if (!(e === t || e.contains(t))) bad.push(name(e) + ' is covered');
        q.slice(i + 1).forEach((b, j) => { if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) bad.push(name(e) + ' over ' + name(L[i + 1 + j])); }); });
      const f = document.getElementById('frame').getBoundingClientRect(), c = document.querySelector('.hyCell canvas').getBoundingClientRect(), d = document.querySelector('.hyDock').getBoundingClientRect(); return { bad, art: [f.width, f.height], cell: [c.width, c.height], under: Math.min(f.right, d.right) - Math.max(f.left, d.left) > 2 && Math.min(f.bottom, d.bottom) - Math.max(f.top, d.top) > 2 }; });
    assert.deepEqual(r.bad, [], sc); assert.equal(r.under, false, sc + ': the art is not under the drawer');
    assert.ok(r.cell[1] <= 124 && r.cell[0] < r.art[0] / 2 && r.cell[1] < r.art[1] / 2 && r.cell[1] >= 28, `${sc}: preview ${r.cell} of art ${r.art}`);
  }
  await p.context().close();
});

test('Compose shows whole values, with and without Larger controls', async () => {
  for (const [w, h] of [[1470, 900], [390, 844]]) { const p = await page(w, h);
    for (const k of ['score0', 'city0', 'babel', 'cont1', 'aur1']) { await preset(p, k);
      const cut = await p.evaluate(async () => { const o = []; UWLAY.set('compose'); for (const b of [1, 0]) { UWLAY.setPref('big', b); for (const [s] of UWWS.secs()) { UWWS.go(s, true); await new Promise(r => setTimeout(r, 260)); for (const e of document.querySelectorAll('.crows .lbl b,.crows .wsStep b,.crows .chip span')) if (e.offsetWidth && e.textContent.trim() && getComputedStyle(e).display !== 'inline' && e.scrollWidth > e.clientWidth + 1) o.push(b + s + ': ' + e.textContent.trim()); } } UWLAY.set('hybrid'); return o; });
      assert.deepEqual(cut, [], `${k} at ${w}`); }
    await p.context().close(); }
});

for (const [w, h] of [[1470, 900], [390, 844]]) test(`Everything that opens over the app keeps the keyboard, closes on Escape and gives focus back (${w})`, async () => {
  const p = await page(w, h, false), wide = w > 999, M = wide ? '.dfwMenu' : '.dfMenu', item = t => `.dfTop :text("${t}")`;
  for (const [name, ...path] of [['.dfTop', M], ['#moreSheet', M, item('Settings')], ['.stDrop', '.dfSave'], ['.wsMenu', '.wsNew'], ['#album', M, item('Collection')], ...(wide ? [] : [['.hp', M, item('History')]])]) {
    for (const s of path) { await p.locator(s).locator('visible=true').first().click(); await wait(p, 450); }
    for (const key of ['Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab', ...Array(22).fill('Tab')]) { await p.keyboard.press(key); assert.equal(await p.evaluate(n => !!document.activeElement.closest(n), name), true, name + ' ' + key); }
    await p.keyboard.press('Escape'); await wait(p, 900);
    assert.deepEqual(await p.evaluate(s => [UWFOCUS.top, document.querySelectorAll('[inert]').length, document.activeElement.matches(s)], path[0]), [null, 0, true], name + ': closed, app awake, focus back');
  }
  await p.context().close();
});

test('Nothing of the opening is left listening after it closes', async () => {
  const p = await page(390, 844, true), q = await p.context().newPage(), errors = []; q.on('pageerror', e => errors.push(e.message));
  await q.addInitScript(() => { window.UW_PLAIN = true; sessionStorage.clear(); }); await q.goto(srv.origin + '/index.html'); await q.waitForSelector('.eqSkip'); await wait(q, 3500); await q.evaluate(() => document.querySelector('.eqSkip').click()); await wait(q, 2500);
  for (let i = 0; i < 3 && await q.evaluate(() => !!document.querySelector('#eq:not(.out):not(.recede)')); i++) { const b = await q.locator('.eqTrack>*').nth(1).boundingBox(); await q.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await wait(q, 700); }
  await q.waitForSelector('#eq', { state: 'detached' }); await q.setViewportSize({ width: 844, height: 390 }); await wait(q, 400); await q.setViewportSize({ width: 390, height: 844 }); await wait(q, 400);
  assert.deepEqual(errors, []); await p.context().close();
});

test('A finger picks a curtain with every panel closed; empty sky lets go again', async () => {
  const p = await page(390, 844, true); await preset(p, 'aur1');
  const at = await p.evaluate(() => { const E = UWOBJ.reg.find(E => E.cfg.id === 'auCur'), r = document.getElementById('cv').getBoundingClientRect(), s = E.cfg.shape(E.L()[2]); return [r.left + s.x * r.width, r.top + (s.y - s.up * .4) * r.height]; });
  const was = await p.evaluate(() => JSON.stringify(__WS.now())); await p.touchscreen.tap(...at); await wait(p, 700);
  assert.equal(await p.evaluate(() => UWOBJ.reg.find(E => E.cfg.id === 'auCur').CM.sel.length), 1); assert.equal(await p.evaluate(() => JSON.stringify(__WS.now())), was, 'picking changes nothing');
  await p.context().close();
});

test('The zoom number is the size you see', async () => {
  const p = await page(1470, 900); await preset(p, 'city0'); const T = () => p.locator('.hyZt').textContent(), W = () => p.evaluate(() => document.getElementById('cv').getBoundingClientRect().width), full = await W();
  assert.equal(await T(), '100%'); await p.evaluate(() => UWTRY.show(true, 'pal')); await wait(p, 1000); assert.equal(await T(), `${Math.round(await W() / full * 100)}%`);
  await p.evaluate(() => UWVIEW.by(2)); await wait(p, 500); assert.ok(Math.abs(parseInt(await T()) - await W() / full * 100) <= 1); await p.context().close();
});

test('A starting point brings its whole look: one colour and glow do not stay from the last piece', async () => {
  const p = await page(1470, 900), chip = async k => { await p.evaluate(k => [...document.querySelectorAll('#presets .chip')].find(e => e.dataset.k === k).click(), k); await wait(p, 300); return S(p, 'mono', 'bloom'); };
  assert.equal((await chip('bx1')).mono, true, 'Newsprint is one colour'); assert.deepEqual(await chip('rain'), { mono: false, bloom: .6 });
  assert.equal((await chip('bx7')).bloom, 1.2, 'Nebula glows more'); assert.deepEqual(await chip('neon'), { mono: false, bloom: .6 });
  await chip('bx1'); await p.evaluate(() => __WS.piece()); const now = await p.evaluate(() => [__T.S.kind, __T.S.mono]); assert.equal(now[0], 'burst'); await p.context().close();
});

test('The big letter in Glyphs stands in the middle; pieces made before v142 keep theirs where it was', async () => {
  const p = await page(1100, 760); const at = rver => p.evaluate(rver => {
    const mid = []; for (const k of ['sigil', 'hymn']) for (let i = 0; i < 8; i++) { __T.presetApply(k); Object.assign(__T.S, { ...(k === 'sigil' ? { scripts: ['runic', 'geo', 'math', 'box'], mix: 'layers', field: 'waves', scale: 2.2, warp: .6, contrast: 1.3, sparsity: .2, cell: 11 } : { scripts: ['latin', 'greek'], mix: 'zones', field: 'rings', scale: 1.8, warp: .9, contrast: 1.7, sparsity: .25, cell: 15 }), mask: 'glyph', gShare: null, gBig: 0, gPick: 'ink', kind: 'glyphs', seed: (i * 7919 + 4096).toString(16).padStart(6, '0'), rver, bloom: 0, palette: 'ink', pwBase: 'ink' });
      const c = document.createElement('canvas'); c.width = 300; c.height = 218; const x = c.getContext('2d', { willReadFrequently: true }); __T.G = __T.compute(1100, 800, 0); __T.draw(x, 1100, 800, 300 / 1100);
      const d = x.getImageData(0, 0, 300, 218).data; let a = 300, b = 0; for (let q = 0; q < d.length; q += 4) if (d[q] > 60) { const X = q / 4 % 300; a = Math.min(a, X); b = Math.max(b, X); } mid.push((a + b) / 600); }
    return mid.sort((a, b) => a - b)[8]; }, rver);
  const now = await at('2026-12-25.glmask'), old = await at('2026-12-21.sems'); assert.ok(Math.abs(now - .5) < .05, `centre ${now}`); assert.ok(old < .4, `old pieces stay at ${old}`); await p.context().close();
});

test('Score: beamed groups have two, three or four notes; pieces from before keep their four', async () => {
  const p = await page(1100, 760); const counts = rver => p.evaluate(rver => { const seen = new Set(), S0 = __T.S; for (let i = 0; i < 12; i++) { __T.presetApply('score5'); Object.assign(__T.S, { kind: 'score', seed: 'b' + i, rver, svNot: ['notes'], svDen: 1, svEmpty: 0 }); const scene = [], x = document.createElement('canvas').getContext('2d'); __T.SV.draw(x, 900, 650, { ink: '#000', acc: '#f00' }, { sid: 1000 + i }, null, { still: 1, scene }); for (const m of scene) if (m.notes) seen.add(m.notes); } return [...seen].sort(); }, rver);
  assert.deepEqual(await counts('2026-12-25.score'), [2, 3, 4]); assert.deepEqual(await counts('2026-12-25.palette'), [4]); await p.context().close();
});

test('Score: motifs, focal marks, Columns and the two seeds change the picture and can be undone by their defaults', async () => {
  const p = await page(1100, 760); const r = await p.evaluate(() => { const pic = ch => { __T.presetApply('score2'); Object.assign(__T.S, { kind: 'score', seed: 'demo', rver: __T.RVER }, ch); const c = document.createElement('canvas'); c.width = 400; c.height = 300; __T.draw(c.getContext('2d'), 400, 300, 1); return c.toDataURL(); };
    const base = pic({}); return { same: pic({ svMot: 0, svDev: .9, svFocus: 0, sdPin: null }) === base, diff: new Set([base, ...[{ svMot: 2 }, { svFocus: 1 }, { svArr: 'columns' }, { sdPin: ['demo', 'x', ''] }, { sdPin: ['demo', '', 'x'] }].map(pic)]).size }; });
  assert.deepEqual(r, { same: true, diff: 6 }); await p.context().close();
});

test('Draw again adds no step when nothing in the piece is random; Randomize is one step and never empty', async () => {
  const p = await page(1470, 900); const go = k => p.evaluate(k => { __UNO.startFrom(k, 'abc123'); const h = __T.hist.length, r = __WS.version(); return [r, __T.hist.length - h, __T.S.seed !== 'abc123']; }, k);
  for (const k of ['bx10', 'bx1', 'fs1']) assert.deepEqual(await go(k), [false, 0, false], k); for (const k of ['rain', 'bx5', 'city0']) assert.deepEqual(await go(k), [true, 1, true], k);
  const r = await p.evaluate(async () => { const o = []; for (let i = 0; i < 12; i++) { __UNO.startFrom(i % 2 ? 'bx5' : 'bx0', 's' + i); const L = UWWS.secs(); UWWS.go(L[i % L.length][0], true); await new Promise(r => setTimeout(r, 40)); const h = __T.hist.length; [...document.querySelectorAll('button')].find(e => e.offsetWidth && e.textContent.trim() === 'Randomize').click(); o.push([__T.hist.length - h, __VARY.seen(__T.S) >= .003]); } return o; });
  for (const [n, ok] of r) { assert.ok(n <= 1, 'one step'); assert.ok(ok, 'something to see'); } await p.context().close();
});

test('A word topic that comes with a starting point leaves with it; one the person picked stays', async () => {
  const p = await page(1470, 900); const r = await p.evaluate(() => { const T = __T, go = k => { T.presetApply(k); return T.S.lex ?? null; }; delete T.S.lex; delete T.S.lexWas; const a = [go('dia8'), go('chart0'), go('dia3'), go('dia8'), go('chart2')]; T.S.lex = 'food'; return [...a, go('chart0'), go('dia8'), go('chart1')]; });
  assert.deepEqual([r[0], r[1], r[4], r[5], r[6], r[7]], ['mood', null, null, 'food', 'mood', 'food']); await p.context().close();
});

test('Formula shows on every palette: light on a pale ground is drawn as ink and the other way round; pieces from before keep theirs', async () => {
  const p = await page(1100, 760); const see = (k, pal, rver) => p.evaluate(([k, pal, rver]) => { __T.presetApply(k); Object.assign(__T.S, { kind: 'formula', palette: pal, pwBase: pal }); if (rver) __T.S.rver = rver; return [__VARY.seen(__T.S), __T.S.fmBlend]; }, [k, pal, rver]);
  for (const [k, pal, blend] of [['fs0', 'paper', 'screen'], ['fs2', 'bauhaus', 'screen'], ['fs3', 'paper', 'screen'], ['fs5', 'ink', 'multiply'], ['fs5', 'neon', 'multiply']]) {
    const now = await see(k, pal), old = await see(k, pal, '2026-12-21.sems'); assert.ok(now[0] >= .003, `${k} on ${pal}: ${now[0]}`); assert.ok(old[0] < .003, `${k} on ${pal} was ${old[0]}`); assert.equal(now[1], blend, 'the choice itself stays'); }
  await p.setViewportSize({ width: 1470, height: 900 }); await p.evaluate(() => { __UNO.startFrom('fs0', 'a1'); __T.S.palette = __T.S.pwBase = 'paper'; __T.sync(); __T.req(); }); await wait(p, 400);
  await p.locator('button:visible', { hasText: /^Flair$/ }).first().click(); await wait(p, 400); assert.equal(await p.locator('.why.fall:visible').textContent(), 'Drawn as Multiply on this light background, so the marks show.');
  await p.context().close();
});

test('Surprise shows every starting point of a medium before one comes back, and never the same one twice in a row', async () => {
  const p = await page(1470, 900); for (const kd of ['chart', 'burst']) { const r = await p.evaluate(kd => { const L = Object.keys(__WS.PRESETS).filter(k => __WS.PRESETS[k].kind === kd), form = S => JSON.stringify(Object.keys(S).filter(k => /^(bx|ch)[A-Z]/.test(k)).sort().map(k => [k, S[k]]));
    __UNO.startFrom(L[0], 'q'); const o = []; for (let i = 0; i < L.length * 2; i++) { __WS.piece(); o.push(form(__T.S)); } return [L.length, o]; }, kd);
    assert.equal(new Set(r[1].slice(0, r[0] - 1)).size, r[0] - 1, kd); for (let i = 1; i < r[1].length; i++) assert.notEqual(r[1][i], r[1][i - 1], kd); }
  await p.context().close();
});

test('Glow leaves the ground in the palette\'s own colour; pieces from before keep the lighter one', async () => {
  const p = await page(1100, 760); const off = (pal, rver) => p.evaluate(([pal, rver]) => { __T.presetApply('rain'); Object.assign(__T.S, { kind: 'glyphs', palette: pal, pwBase: pal, seed: 'a1', bloom: .6, sparsity: .95 }); if (rver) __T.S.rver = rver;
    const c = document.createElement('canvas'); c.width = 220; c.height = 147; const x = c.getContext('2d'); __T.G = __T.compute(1100, 733, 0); __T.draw(x, 1100, 733, .2); const d = x.getImageData(0, 0, 220, 147).data, n = {}; for (let i = 0; i < d.length; i += 4) { const k = [d[i], d[i + 1], d[i + 2]].join(); n[k] = (n[k] || 0) + 1; }
    const top = Object.entries(n).sort((a, b) => b[1] - a[1])[0][0].split(',').map(Number), bg = __T.PAL[pal].bg; return Math.max(...top.map((v, i) => Math.abs(v - parseInt(bg.slice(1 + i * 2, 3 + i * 2), 16)))); }, [pal, rver]);
  for (const pal of ['fog', 'dusk', 'terra', 'neon', 'paper']) assert.ok(await off(pal) <= 2, pal); assert.ok(await off('fog', '2026-12-25.glmask') > 40, 'old pieces keep theirs'); await p.context().close();
});

test('Randomize where the part has no say in the picture changes nothing, adds no step and says so; elsewhere every press shows', async () => {
  const p = await page(1470, 900);
  const r = await p.evaluate(async () => { const o = [], w = t => new Promise(r => setTimeout(r, t)), P = Object.keys(__T.PRESETS), city = P.find(k => __T.PRESETS[k].kind === 'city'); let told = 0; addEventListener('uw:nothingrandom', () => told++);
    for (const [k, extra, n] of [[city, {}, 10], [city, { cyLay: 'abstract' }, 6], ['fs6', {}, 8], ['bx0', {}, 6]]) { __UNO.startFrom(k, 'n1'); Object.assign(__T.S, extra); __T.sync(); __T.record(); await w(60); const L = UWWS.secs();
      for (let i = 0; i < n; i++) { UWWS.go(L[i % L.length][0], true); await w(5); const h = __T.hist.length, was = JSON.parse(JSON.stringify(__T.S)), t0 = told; const b = [...document.querySelectorAll('button')].find(e => e.offsetWidth && e.textContent.trim() === 'Randomize'); if (!b) continue; b.click(); await w(5);
        o.push({ k, s: L[i % L.length][0], step: __T.hist.length - h, same: __VARY.same(was, __T.S), kept: Object.keys({ ...was, ...__T.S }).every(k => JSON.stringify(was[k]) === JSON.stringify(__T.S[k])), told: told - t0 }); } } return o; });
  assert.ok(r.length > 20); for (const e of r) { if (e.same) { assert.equal(e.step, 0, JSON.stringify(e)); assert.ok(e.kept, JSON.stringify(e)); assert.equal(e.told, 1, JSON.stringify(e)); } else { assert.equal(e.step, 1, JSON.stringify(e)); assert.equal(e.told, 0); } }
  await p.context().close();
});

test('Randomize: a change too small to see is rolled again, and never becomes a step', async () => {
  const p = await page(1470, 900);
  const r = await p.evaluate(async () => { const o = [], w = t => new Promise(r => setTimeout(r, t)), same = __VARY.same; let told = 0; addEventListener('uw:nothingrandom', () => told++);
    for (const every of [true, false]) { __UNO.startFrom('fs6', 'n1'); __T.sync(); __T.record(); await w(60); UWWS.go(UWWS.secs().find(l => l[0] === 'drawing')[0], true); await w(5);
      let asked = 0; __VARY.same = () => { asked++; return every || asked === 1; }; const h = __T.hist.length, was = JSON.parse(JSON.stringify(__T.S)), t0 = told;
      [...document.querySelectorAll('button')].find(e => e.offsetWidth && e.textContent.trim() === 'Randomize').click(); await w(5);
      o.push({ asked, step: __T.hist.length - h, told: told - t0, kept: Object.keys({ ...was, ...__T.S }).every(k => JSON.stringify(was[k]) === JSON.stringify(__T.S[k])) }); __VARY.same = same; } return o; });
  assert.ok(r[0].asked > 0); assert.deepEqual([r[0].step, r[0].told, r[0].kept], [0, 1, true]); assert.ok(r[1].asked >= 2); assert.deepEqual([r[1].step, r[1].told, r[1].kept], [1, 0, false]);
  await p.context().close();
});

test('Glow starts off where it only thins the ink: pale grounds and City; dark grounds and Aurora keep it, and a start that brings its own keeps that', async () => {
  const p = await page(1100, 760); const g = await p.evaluate(() => Object.fromEntries(Object.keys(__T.PRESETS).map(k => { __T.S.bloom = .33; __T.presetApply(k); const q = __T.PAL[__T.S.palette].bg; return [k, [__T.PRESETS[k].kind || 'glyphs', __T.S.bloom, __T.PRESETS[k].bloom, relL(hex(q)) > .35]]; })));
  for (const [k, [kind, now, own, pale]] of Object.entries(g)) assert.equal(now, own != null ? own : kind === 'aurora' ? .6 : kind === 'city' || pale ? 0 : .6, k); await p.context().close();
});

test('Formula: a palette close to its ground steps away from it; one that stands off is drawn as before, and so are older pieces', async () => {
  const p = await page(1100, 760); const see = (k, pal, rver) => p.evaluate(([k, pal, rver]) => { __T.presetApply(k); Object.assign(__T.S, { kind: 'formula', palette: pal, pwBase: pal, seed: 'h' }); if (rver) __T.S.rver = rver; const L = __VARY.look(__T.S); return [L.seen, L.px]; }, [k, pal, rver]);
  for (const k of ['fs1', 'fs7']) { const now = await see(k, 'pastel'), old = await see(k, 'pastel', '2026-12-25.palette'); assert.ok(now[0] > old[0] * 2, `${k}: ${old[0]} to ${now[0]}`); }
  for (const [k, pal] of [['fs3', 'ink'], ['fs0', 'neon'], ['fs5', 'paper'], ['fs6', 'pastel']]) assert.equal((await see(k, pal))[1], (await see(k, pal, '2026-12-25.palette'))[1], `${k} on ${pal}`); await p.context().close();
});

test('Surprise me: every medium gives something to see in one step, stays with its starting points\' own identity and does not repeat itself', async () => {
  const p = await page(1100, 760); const r = await p.evaluate(async () => { const P = __T.PRESETS, o = []; for (const kd of [...new Set(Object.values(P).map(q => q.kind || 'glyphs'))]) { __UNO.startFrom(Object.keys(P).find(k => (P[k].kind || 'glyphs') === kd), 'q'); let prev = null; for (let i = 0; i < 5; i++) { const h = __T.hist.length; __WS.piece(); await new Promise(r => setTimeout(r, 5)); const L = __VARY.look(__T.S); o.push([kd, __T.S.kind, __T.hist.length - h, L.seen >= .003, !!prev && prev.px === L.px]); prev = L; } } return o; });
  assert.equal(r.length, 55); for (const [kd, now, n, ok, same] of r) { assert.equal(now, kd); assert.equal(n, 1, kd); assert.ok(ok, kd + ' has something to see'); assert.ok(!same, kd + ' repeats'); } await p.context().close();
});

test('Glow leaves Chart its ground and its panel; a surprise City never scatters the town', async () => {
  const p = await page(1100, 760); const r = await p.evaluate(() => { const T = __T, o = []; for (const [k, q] of [['chart0', 'dusk'], ['chart3', 'klein'], ['chart1', 'terra'], ['chart0', 'fog']]) { if (!T.PRESETS[k] || !T.PAL[q]) continue; const px = b => { T.presetApply(k); Object.assign(T.S, { kind: 'chart', palette: q, pwBase: q, bloom: b, seed: 'g' }); const c = document.createElement('canvas'); c.width = 330; c.height = 220; const g = c.getContext('2d'); T.G = T.compute(1100, 733, 0); T.draw(g, 1100, 733, .3); const d = g.getImageData(0, 0, 330, 220).data, m = {}; for (let i = 0; i < d.length; i += 4) { const z = d[i] + ',' + d[i + 1] + ',' + d[i + 2]; m[z] = (m[z] || 0) + 1; } return [d.slice(110 * 330 * 4 + 16, 110 * 330 * 4 + 19).join(), Object.entries(m).sort((a, b) => b[1] - a[1])[0][0], d]; }; const a = px(0), b = px(.6), v = a[1].split(',').map(Number), at = [0, 1, 2].map(c => { const L = []; for (let i = 0; i < a[2].length; i += 4) if (v.every((x, j) => a[2][i + j] === x)) L.push(b[2][i + c]); return L.sort((x, y) => x - y)[L.length >> 1]; }); /* the same panel pixels, with Glow */ o.push([k, q, a.slice(0, 2), [b[0], at.join()]]); }
    __UNO.startFrom('city0', 'q'); let far = 0; for (let i = 0; i < 25; i++) { __WS.piece(); if (T.S.cyArr === 'scattered' || T.S.cyLay === 'abstract') far++; } return { o, far }; });
  assert.ok(r.o.length >= 3); const near = (a, b) => a.split(',').every((v, i) => Math.abs(v - b.split(',')[i]) <= 3); for (const [k, q, a, b] of r.o) { assert.ok(near(a[0], b[0]), `${k} on ${q}: ground ${a[0]} to ${b[0]}`); assert.ok(near(a[1], b[1]), `${k} on ${q}: panel ${a[1]} to ${b[1]}`); } assert.equal(r.far, 0); await p.context().close();
});

test('Burst: asking for a source the piece does not have changes nothing and is no error', async () => {
  const p = await page(1470, 900); const r = await p.evaluate(async () => {
    const k = Object.keys(__T.PRESETS).find(q => __T.PRESETS[q].kind === 'burst'); __T.presetApply(k); Object.assign(__T.S, { kind: 'burst', preset: k, bxPat: 'rings', bxScr: 'radial', bxOri: 'radial', bxSrc: [[.4, .4, 1, 1, 1], [.6, .6, 1, 1, 2]], bxRc: 'art', bxOref: 'nearest' }); __T.sync(); await new Promise(r => setTimeout(r, 500));
    const out = []; for (const [row, key] of [['bxRc', 'art'], ['bxOref', 'nearest']]) for (const s of ['s7', 's1']) { const b = [...document.querySelectorAll('.chip')].filter(b => b.dataset.k === s && b.parentNode.querySelector(`[data-k=${key}]`))[0]; b.click(); out.push(__T.S[row]); } return out; });
  assert.deepEqual(r, ['art', 'i2', 'nearest', 'i2']); assert.deepEqual(p.errors, []); await p.context().close();
});

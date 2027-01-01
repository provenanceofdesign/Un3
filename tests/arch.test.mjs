// Architecture (tools/src/ar_*.js, arch/): dragging on the art, the title block, saving, and that City is left alone.
import test from 'node:test';
import assert from 'node:assert/strict';
import { launch, open, serve } from './helpers.mjs';

let A, br;
test.before(async () => { A = await serve(); br = await launch(); });
test.after(async () => { await br.close(); await A.close(); });
const wait = (p, ms) => p.waitForTimeout(ms);
const app = async (o = {}, ctx) => { const p = await open(ctx || await br.newContext({ viewport: { width: 900, height: 640 }, ...o }), A.origin, 'test.html', { query: ctx ? '?keep' : '', editor: true }); await p.waitForFunction(() => window.__SM, null, { timeout: 60000 }); return p; };
const begin = async (p, key) => { await p.evaluate(k => { __SM.go('starts', 'arch'); [...document.querySelectorAll('#smPick .smT')].find(t => t._k === k).click(); }, key); await p.waitForFunction(() => window.AR && AR.main && AR.main.at, null, { timeout: 60000 }); await wait(p, 1500); };
const now = (p, ...k) => p.evaluate(k => k.map(q => __T.S[q]), k);
const drag = async (p, a, b) => { await p.mouse.move(...a); await p.mouse.down(); for (let i = 1; i <= 5; i++) { await p.mouse.move(a[0] + (b[0] - a[0]) * i / 5, a[1] + (b[1] - a[1]) * i / 5); await wait(p, 50); } await wait(p, 150); await p.mouse.up(); await wait(p, 900); };
const tool = (p, n) => p.locator('.arPill button', { hasText: n }).click();
const end = async p => { assert.deepEqual(p.errors, []); await p.context().close(); };

test('a drag turns, resizes or slices, changes only what is held, and is one undo step', async () => {
  const p = await app(); await begin(p, 'ar12'); const steps = () => p.evaluate(() => __T.hi), h0 = await steps();
  await drag(p, [260, 380], [330, 360]); const [az, el] = await now(p, 'arAz', 'arEl'); assert.ok(az < 45, `dragging right turns the near side to the right (${az})`); assert.ok(el < 28); assert.equal(await steps(), h0 + 1);
  await p.keyboard.press('Control+z'); await wait(p, 900); assert.deepEqual(await now(p, 'arAz', 'arEl'), [45, 28]);
  await tool(p, 'Resize'); await drag(p, [365, 360], [450, 400]); const [w, d, n] = await now(p, 'arW', 'arD', 'arN'); assert.ok(w > 7, `wider (${w})`); assert.deepEqual([d, n], [5, 6], 'only the held side moves');
  await tool(p, 'Slice'); const was = await now(p, 'arSl', 'arSlA', 'arSlD'); await drag(p, [195, 370], [240, 350]); assert.notDeepEqual(await now(p, 'arSl', 'arSlA', 'arSlD'), was); assert.equal((await now(p, 'arW'))[0], w);
  await end(p);
});

test('only what works is offered: a side that can be pulled grows, the others are left alone, and nothing is shown that does nothing', async () => {
  const p = await app(); await begin(p, 'ar1'); const shown = () => p.locator('.arPill button:visible').allInnerTexts();
  // the cathedral grows along its length only
  assert.deepEqual(await p.evaluate(() => [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, -1]].map(AR.side)), ['', 'arW', '', '']);
  const bad = await p.evaluate(() => { const S = __T.S, out = [], size = () => { const b = AR.mesh(true).bb; return b.hi.map((v, i) => v - b.lo[i]); }; for (const [t, f] of [...['basilica', 'temple', 'arena', 'glasshouse', 'observatory', 'capsule', 'bridge', 'bar', 'court', 'round'].map(f => ['classical', f]), ['hanok', 'bar'], ['palace', 'bar'], ['japan', 'bar'], ['china', 'bar']]) { Object.assign(S, { arT: t, arF: f, arEnv: 'open', arTime: 0, seed: 'a1' }); AR.fresh(); AR.pin(); const a = size(); for (const n of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) { const k = AR.side(n); if (!k) continue; const v = AR.size(k), o = S[k], i = n.indexOf(1), up = v < AR.lim(k)[1] ? 1 : -1; S[k] = v + up; if ((size()[i] - a[i]) * up < .2) out.push([t, f, k]); S[k] = o; } } return out; });
  assert.deepEqual(bad, []);
  const rows = o => p.evaluate(async o => { Object.assign(__T.S, { arT: 'classical', arF: 'bar', arSt: 'model', arB: 0 }, o); __T.sync(); await new Promise(r => setTimeout(r, 500)); return ['arPlace', 'arYard', 'arSlice', 'arLight', 'arLine', 'arD'].filter(k => { const r = document.querySelector(`.crow[data-row="kr_${k}"]`); return !r.hidden && !r.classList.contains('wsEmpty') && r.style.display !== 'none'; }); }, o);
  assert.deepEqual(await rows({}), ['arPlace', 'arSlice', 'arLight', 'arD']); assert.deepEqual(await shown(), ['Turn', 'Resize', 'Slice']);
  assert.deepEqual(await rows({ arF: 'bridge' }), ['arLight']); assert.deepEqual(await shown(), ['Turn', 'Resize'], 'the bridge is solid inside');
  assert.deepEqual(await rows({ arSt: 'blueprint' }), ['arPlace', 'arSlice', 'arLine', 'arD']); assert.deepEqual(await rows({ arT: 'japan' }), ['arPlace', 'arSlice', 'arLight']);
  await end(p);
});

test('the wheel only looks closer, and Escape puts a drag back', async () => {
  const p = await app(); await begin(p, 'ar5'); await p.mouse.move(260, 340); for (let i = 0; i < 3; i++) await p.mouse.wheel(0, -120); await wait(p, 800); assert.ok(await p.evaluate(() => UWVIEW.z) > 1.2); assert.equal((await now(p, 'arZoom'))[0], 1, 'the artwork is left alone'); await p.evaluate(() => UWVIEW.reset());
  const az = await now(p, 'arAz'); await p.mouse.move(260, 340); await p.mouse.down(); await p.mouse.move(340, 340); await wait(p, 100); assert.notDeepEqual(await now(p, 'arAz'), az); await p.keyboard.press('Escape'); await p.mouse.up(); await wait(p, 300); assert.deepEqual(await now(p, 'arAz'), az); await end(p);
});

test('a building comes back after closing and reopening, and City keeps its own settings', async () => {
  const ctx = await br.newContext({ viewport: { width: 900, height: 640 } }), p = await app({}, ctx); await begin(p, 'ar16'); await p.evaluate(() => { __T.S.arTime = .7; __T.req(); __T.record(); }); await wait(p, 900);
  const s = await now(p, 'kind', 'seed', 'arT', 'arF', 'arTime', 'palette'); assert.equal(s[0], 'arch'); await p.close();
  const q = await app({}, ctx); await wait(q, 1500); assert.deepEqual(await now(q, 'kind', 'seed', 'arT', 'arF', 'arTime', 'palette'), s);
  await q.evaluate(() => { __SM.go('starts', 'city'); document.querySelector('#smPick .smT').click(); }); await wait(q, 1200); assert.equal((await now(q, 'kind'))[0], 'city'); assert.equal(await q.locator('.arPill:visible').count(), 0); await end(q);
});

test('Play moves the building through time and puts it back', async () => {
  const p = await app(); await begin(p, 'ar5'); await p.locator('button[aria-label*=Play]:visible').first().click(); await wait(p, 5000); const t = await p.evaluate(() => AR.play); assert.ok(t && Math.abs(t) > .02 || await p.evaluate(() => (AR.main.set.decay || 0) > 0 || AR.main.set.built < 1), JSON.stringify(t));
  await p.evaluate(() => { __T.S.drift = false; __T.sync(); __T.req(); }); assert.equal((await now(p, 'arTime'))[0], 0); await end(p);
});

test('on a phone: one finger turns it, two fingers only look closer', async () => {
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await app({}, ctx); await begin(p, 'ar5'); const c = await ctx.newCDPSession(p), t = (type, ...q) => c.send('Input.dispatchTouchEvent', { type, touchPoints: q.map(([x, y], id) => ({ x, y, id })) });
  const [a] = await now(p, 'arAz'); await t('touchStart', [180, 400]); for (const x of [200, 230, 260]) { await t('touchMove', [x, 400]); await wait(p, 60); } await t('touchEnd'); await wait(p, 900); assert.ok((await now(p, 'arAz'))[0] < a);
  const [z, az] = await now(p, 'arZoom', 'arAz'); await t('touchStart', [170, 400], [220, 400]); for (const d of [10, 30, 50]) { await t('touchMove', [170 - d, 400], [220 + d, 400]); await wait(p, 60); } await t('touchEnd'); await wait(p, 900); assert.deepEqual(await now(p, 'arZoom', 'arAz'), [z, az]); assert.ok(await p.evaluate(() => Math.max(UWVIEW.z, __uwVP.state.usr.z)) > 1.3); await end(p);
});

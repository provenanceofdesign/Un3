// Pre-beta quality pass: everything movable is held on the art itself, in every medium, and the interface says and shows what it is.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { needBuild, serve, launch, open } from './helpers.mjs';

let srv, browser;
before(async () => { needBuild(); srv = await serve(); browser = await launch(); });
after(async () => { await browser?.close(); await srv?.close(); });

const MAC = { viewport: { width: 1470, height: 900 } }, PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
async function app(over, size = MAC) {
  const ctx = await browser.newContext(size), p = await open(ctx, srv.origin);
  await p.evaluate(async o => {
    const T = window.__T;
    if (o.start) T.presetApply(o.start); else T.presetApply(Object.keys(T.PRESETS).find(k => (T.PRESETS[k].kind || 'glyphs') === o.kind));
    Object.assign(T.S, o.set || {}); T.sync(); T.record(); T.req();
    await new Promise(r => setTimeout(r, 900)); UWWS.go('colour'); await new Promise(r => setTimeout(r, 400));
  }, over);
  return p;
}
const BURST = { start: 'bx6' }, SEEDS = { kind: 'formula', set: { fmSys: 'voronoi', fmP: { voronoi: { pl: 'random', n: '9', L: '0', q: '2' } } } }, WAVES = { kind: 'formula', set: { fmSys: 'interference' } };
/* where an object's handle is, on the part of the art that can be pressed */
const spot = (p, id) => p.evaluate(id => { const E = UWOBJ.reg.find(q => q.cfg.id === id); for (let i = 0; i < E.L().length; i++) { const q = E.CM.at(i), t = q && document.elementFromPoint(...q); if (t && t.closest('.stage')) return [...q, i]; } return null; }, id);
const vals = (p, keys) => p.evaluate(k => JSON.stringify(k.map(q => __T.S[q])), keys);
const hi = p => p.evaluate(() => __T.hi);
const press = async (p, k) => { await p.keyboard.press(k); await p.waitForTimeout(500); };

for (const [name, over, id, keys] of [['a Burst source', BURST, 'bxSrc', ['bxSrc']], ['a Formula seed', SEEDS, 'fmPts', ['fmP', 'fmPts']], ['a Formula wave source', WAVES, 'fmPts', ['fmP', 'fmPts']]]) {
  test(`${name} moves on the art with its settings closed: one step, and Undo and Redo are exact`, async () => {
    const p = await app(over), at = await spot(p, id); assert.ok(at, 'it can be reached');
    const a = await vals(p, keys), h = await hi(p);
    await p.mouse.move(at[0], at[1]); await p.mouse.down(); await p.mouse.move(at[0] + 40, at[1] + 30, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(900);
    const b = await vals(p, keys); assert.notEqual(b, a); assert.equal(await hi(p), h + 1);
    await press(p, 'Control+z'); assert.equal(await vals(p, keys), a);
    await press(p, 'Control+Shift+z'); assert.equal(await vals(p, keys), b);
    assert.deepEqual(p.errors, []); await p.context().close();
  });
}

test('Burst sources by keyboard: arrows nudge, Delete removes, and the last one stays', async () => {
  const p = await app(BURST), at = await spot(p, 'bxSrc'), n = () => p.evaluate(() => __T.S.bxSrc.length);
  await p.mouse.click(at[0], at[1]); await p.waitForTimeout(500);
  const a = await vals(p, ['bxSrc']); await p.evaluate(() => document.activeElement.blur()); await press(p, 'ArrowRight'); assert.notEqual(await vals(p, ['bxSrc']), a);
  const n0 = await n(), h = await hi(p); await press(p, 'Delete'); assert.equal(await n(), n0 - 1); assert.equal(await hi(p), h + 1);
  await p.evaluate(() => { const E = UWOBJ.reg.find(q => q.cfg.id === 'bxSrc'); E.CM.select(E.L().map((_, i) => i)); }); await press(p, 'Delete'); assert.equal(await n(), 1);
  assert.deepEqual(p.errors, []); await p.context().close();
});

test('a second finger puts a Formula seed back, and its arrangement too', async () => {
  const p = await app(SEEDS, PHONE), at = await spot(p, 'fmPts'), keys = ['fmP', 'fmPts'], a = await vals(p, keys);
  await p.touchscreen.tap(at[0], at[1]); await p.waitForTimeout(700); const [x, y] = await p.evaluate(i => UWOBJ.reg.find(q => q.cfg.id === 'fmPts').CM.at(i), at[2]);
  const c = await p.context().newCDPSession(p), T = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
  await T('touchStart', [[x, y, 1]]); for (let i = 1; i < 6; i++) await T('touchMove', [[x + i * 6, y + i * 4, 1]]);
  assert.notEqual(await vals(p, keys), a, 'it follows the finger');
  await T('touchStart', [[x + 30, y + 20, 1], [x + 90, y - 40, 2]]); await T('touchMove', [[x + 20, y + 20, 1], [x + 110, y - 60, 2]]); await T('touchEnd', []); await p.waitForTimeout(700);
  assert.equal(await vals(p, keys), a); assert.deepEqual(p.errors, []); await p.context().close();
});

test('a button that floats over the art keeps its own press, even above an object', async () => {
  const p = await app({ kind: 'flow', set: { flField: 'vortex' } });
  const got = await p.evaluate(() => { const E = UWOBJ.reg.find(q => q.cfg.id === 'flCtr'), q = E.CM.at(0), b = document.createElement('button'); let n = 0;
    b.textContent = 'x'; b.style.cssText = `position:fixed;left:${q[0] - 20}px;top:${q[1] - 20}px;width:40px;height:40px;z-index:9`; b.id = 'probe'; b.onclick = () => { b.dataset.n = ++n; }; document.getElementById('stage').append(b); const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  const a = await vals(p, ['flCtr']); await p.mouse.move(...got); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(300);
  assert.equal(await p.evaluate(() => document.getElementById('probe').dataset.n), '1'); assert.equal(await vals(p, ['flCtr']), a); await p.context().close();
});

test('the artwork, the values and the two colour instruments say what they are', async () => {
  const p = await app({ kind: 'aurora' });
  assert.match(await p.getAttribute('#cv', 'aria-label'), /^Aurora artwork/); assert.equal(await p.getAttribute('#cv', 'role'), 'img');
  assert.match(await p.getAttribute('.ctOrb', 'aria-valuetext'), /^hue \d+ degrees, boldness \d+%$/); assert.match(await p.getAttribute('.ctLad', 'aria-valuetext'), /% light$/);
  const bare = await p.evaluate(() => [...document.querySelectorAll('.uwTyB')].filter(e => { const l = (e.getAttribute('aria-labelledby') || '').split(' '); return l.length < 2 || !document.getElementById(l[0])?.getAttribute('aria-label') || !document.getElementById(l[1]); }).map(e => e.parentElement.textContent.trim()));
  assert.deepEqual(bare, []); await p.context().close();
});

for (const dark of [false, true]) test(`a chosen drawing can be seen on a phone, ${dark ? 'dark' : 'light'}`, async () => {
  const p = await app({ kind: 'contours' }, { ...PHONE, colorScheme: dark ? 'dark' : 'light' });
  await p.evaluate(() => UWWS.go('terrain', true)); await p.waitForTimeout(900);
  const [ink, ground] = await p.evaluate(() => { const b = [...document.querySelectorAll('.wsPics>.chip[aria-pressed=true]')].find(e => e.checkVisibility()); return [getComputedStyle(b.querySelector('.wsPx path')).stroke, getComputedStyle(b).backgroundColor]; });
  assert.notEqual(ink, ground); await p.context().close();
});

test('on a phone on its side, Save is in reach when collecting', async () => {
  const p = await app({ kind: 'contours' }, { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  await p.getByRole('button', { name: /^Collect/ }).first().click(); await p.waitForTimeout(700);
  assert.ok(await p.evaluate(() => { const b = document.querySelector('.uwSaveGo'), r = b.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === b && document.elementFromPoint(r.x + 9, r.bottom - 3) === b; })); await p.context().close();
});

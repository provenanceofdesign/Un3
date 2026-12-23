// Looking at other mediums and starting points is a transaction: Cancel restores the exact piece and history, Use this is one step.
import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { launch, open, serve } from './helpers.mjs';

let srv, br, ctx, page;
before(async () => { srv = await serve(); br = await launch(); });
after(async () => { await br.close(); await srv.close(); });
beforeEach(async () => { if (ctx) await ctx.close(); ctx = await br.newContext({ viewport: { width: 1470, height: 900 } }); page = await open(ctx, srv.origin); });

const wait = ms => page.waitForTimeout(ms);
/* a piece with n steps of history behind it */
const steps = n => page.evaluate(n => { __T.presetApply('babel'); __T.sync(); while (__T.hist.length < n) { __T.S.seed = 's' + __T.hist.length; __T.record(); } __T.req(); }, n);
/* everything Cancel must give back: every setting, the whole history, the place in it, what Undo and Redo offer, and what is stored */
const state = () => page.evaluate(() => { const sort = o => Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]])); return JSON.stringify({ S: sort(__T.S), n: __T.hist.length, h: __T.hist.map(h => h.kind + h.seed), hi: __uwShell.hist().hi, back: document.getElementById('back').disabled, fwd: document.getElementById('fwd').disabled, saved: sort(JSON.parse(UWStore.lsGet('glyphloom'))) }); });
const art = () => page.evaluate(() => document.getElementById('cv').toDataURL());
const start = async () => { await page.evaluate(() => UWWS.pickStart()); await wait(200); };
const medium = async k => { await page.evaluate(k => document.querySelector(`#kindk [data-k=${k}]`).click(), k); await wait(250); };
const startingPoint = async i => { await page.evaluate(i => { const L = [...document.querySelectorAll('#presets .chip')].filter(b => !b.hidden); L[i % L.length].click(); }, i); await wait(200); };
const cancel = async () => { await page.evaluate(() => document.querySelector('.wsCancel').click()); await wait(500); };
const use = async () => { await page.evaluate(() => document.querySelector('.wsUse').click()); await wait(500); };
const settled = async () => { await wait(900); return [await state(), await art()]; };
const same = async (was, what) => { await wait(400); const s = await state(); assert.deepEqual(JSON.parse(s), JSON.parse(was[0]), what); let ok; for (let i = 0; i < 25 && !(ok = await art() === was[1]); i++) await wait(200); /* a busy machine draws later */ assert.ok(ok, `${what}: same picture`); };

for (const n of [2, 100, 298, 299, 300]) test(`Cancel gives back the exact piece with ${n} steps of history`, async () => {
  await steps(n); const was = await settled();
  await start(); await medium('city'); await startingPoint(1); await startingPoint(2);
  assert.equal(await page.evaluate(() => __T.S.kind), 'city', 'previews live');
  await cancel(); await same(was, `${n} steps`);
  assert.deepEqual(page.errors, []);
});

test('Full history: looking through all ten mediums again and again uses no history', async () => {
  await steps(300); const was = await settled(), kinds = await page.evaluate(() => Object.keys(__T.KD || {}).length ? Object.keys(__T.KD) : [...document.querySelectorAll('#kindk [data-k]')].map(b => b.dataset.k));
  for (let r = 0; r < 3; r++) { await start(); for (const k of kinds) await medium(k); await startingPoint(r + 1); await cancel(); await same(was, `round ${r + 1}`); }
});

test('Redo survives a look, and Use this is one step beside it', async () => {
  await steps(300); await page.evaluate(() => { for (let i = 0; i < 5; i++) document.getElementById('back').click(); });
  const was = await settled(); assert.equal(JSON.parse(was[0]).fwd, false, 'there is something to redo');
  await start(); await medium('score'); await medium('flow'); await startingPoint(3); await cancel(); await same(was, 'mid-history');
  await page.evaluate(() => { for (let i = 0; i < 5; i++) document.getElementById('fwd').click(); });
  assert.equal(await page.evaluate(() => __T.S.seed), 's299', 'the whole branch is still there');
});

test('Use this is exactly one step, and one Undo brings the piece back', async () => {
  await steps(20); const seed = await page.evaluate(() => __T.S.seed);
  await start(); await medium('score'); await medium('city'); await startingPoint(1); await startingPoint(3); await use();
  assert.deepEqual(await page.evaluate(() => [__T.hist.length, __T.S.kind]), [21, 'city']);
  await page.evaluate(() => document.getElementById('back').click()); await wait(200);
  assert.deepEqual(await page.evaluate(() => [__T.S.seed, __T.S.kind]), [seed, 'glyphs']);
});

test('Use this without changing anything adds no step', async () => { await steps(10); await start(); await use(); assert.equal(await page.evaluate(() => __T.hist.length), 10); });

test('Leaving by another way than Use this puts the piece back: Escape, Undo, a section, the medium button', async () => {
  await steps(30); const was = await settled();
  const ways = { Escape: () => page.keyboard.press('Escape'), Undo: () => page.evaluate(() => document.querySelector('.wsUR button').click()), section: () => page.evaluate(() => UWWS.go('colour')), 'medium button': () => page.evaluate(() => document.querySelector('.wsMed').click()) };
  for (const w in ways) { await start(); await medium('chart'); await ways[w](); await wait(500); assert.equal(await page.evaluate(() => UWWS.picking()), false, w); await same(was, w); }
});

test('Reopening the app while looking keeps the piece, not the look', async () => {
  await page.close(); page = await open(ctx, srv.origin, 'index.html', { query: '?nosplash' });
  await page.evaluate(() => document.querySelector('#presets .chip[data-k="orbit"]').click()); await wait(1500);
  const now = () => page.evaluate(() => [__WS.S.kind, __WS.S.seed, __WS.S.palette, __uwShell.hist()]), was = await now();
  await start(); await medium('burst'); await startingPoint(2); assert.equal((await now())[0], 'burst');
  await page.reload(); await wait(2000); assert.deepEqual(await now(), was);
});

test('Turning the device or resizing while looking keeps the look open; Cancel still gives everything back', async () => {
  await steps(300); const was = JSON.parse((await settled())[0]);
  await start(); await medium('contours');
  for (const [w, h] of [[390, 844], [844, 390], [820, 1180], [1180, 820], [390, 844], [1470, 900]]) {
    await page.setViewportSize({ width: w, height: h }); await wait(900);
    const r = await page.evaluate(() => { const b = document.querySelector('.wsUse').getBoundingClientRect(), c = document.querySelector('#kindk [data-k=contours]').getBoundingClientRect(); return { on: UWWS.picking(), kind: __T.S.kind, use: b.width > 0 && b.bottom <= innerHeight + 1 && b.right <= innerWidth + 1, card: c.width > 0 }; });
    assert.deepEqual(r, { on: true, kind: 'contours', use: true, card: true }, `${w} by ${h}`);
  }
  await medium('flow'); await cancel(); const now = JSON.parse(await state()); assert.deepEqual(now, was);
  assert.deepEqual(page.errors, []);
});

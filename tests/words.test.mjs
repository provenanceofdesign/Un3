// Formula's names and Repeat's promises, Rin's v160 brief (12-26, section 2): one name for one thing, the true count and the number that varies, a predictable Repeat, terms that are kept but not drawn.
import { test, before, after } from 'node:test'; import assert from 'node:assert/strict';
import { serve, launch, open } from './helpers.mjs';
let srv, browser; before(async () => { srv = await serve(); browser = await launch(); }); after(async () => { await browser?.close(); await srv?.close(); });
const start = async (k = 'fs11', sec = 'layers', o = {}) => { const p = await open(await browser.newContext({ viewport: { width: 1300, height: 1200 }, ...o }), srv.origin); await p.evaluate(([k, s]) => { __UNO.startFrom(k, 'q'); UWWS.go(s, true); }, [k, sec]); await p.waitForTimeout(500); return p; };
const go = async (p, s) => { await p.evaluate(s => UWWS.go(s, true), s); await p.waitForTimeout(300); };
/* the names are there before their values: on a slow machine by seconds, so wait for the values, not for a time */
const rows = async p => { await p.waitForFunction(() => { const L = [...document.querySelectorAll('.fkBody .fkH')].filter(e => e.checkVisibility()); return L.length && L.every(e => !e.children[1] || e.children[1].textContent); }, null, { timeout: 60000 }); return p.evaluate(() => [...document.querySelectorAll('.fkBody .fkH')].filter(e => e.checkVisibility()).map(e => [...e.children].map(c => c.textContent))); };

test('Passionflower: Repeat says how many layers there are and which number varies', async () => {
  const p = await start(), R = await rows(p); assert.deepEqual(R, [['How many layers', '55'], ['Size of the third circle', '0.3 → 0.6'], ['Last layer size', '60%']]); assert.deepEqual(p.errors, []); await p.context().close(); });

test('Repeat: going to another kind and back leaves the layers and the size of the last one as they were', async () => {
  const p = await start(), g = () => p.evaluate(() => [__T.S.fmCopies, UWFMPIC.layerOf(__T.S).scale, UWFMPIC.moveOf(__T.S), __T.S.fmEv.fourier && __T.S.fmEv.fourier.A3]), a = await g(); for (const k of ['turn', 'grow', 'drift', 'grow', 'nest', 'grow']) await p.click(`.fkR [data-k=${k}]`); assert.deepEqual(await g(), a);
  /* same size and shrinking would look alike, so Shrinking brings its own */ await p.evaluate(() => { __T.S.fmL = { ...__T.S.fmL, scale: 1 }; __T.sync(); __fmRefresh(); }); await p.click('.fkR [data-k=nest]'); assert.ok((await g())[1] < .5); assert.deepEqual(p.errors, []); await p.context().close(); });

test('the same thing has the same name in Look, Repeat and Exact settings', async () => {
  const p = await start(); const look = async sec => { await go(p, sec); return p.evaluate(() => document.querySelector('.bench .panels').innerText); }; const L = await look('drawing'), E = await look('rest'), R = await look('layers');
  for (const n of ['Line', 'Dots', 'Particles', 'Ribbon', 'Filled']) for (const [w, t] of [['Look', L], ['Exact', E]]) assert.ok(t.includes(n), w + ': ' + n); for (const n of ['How many layers', 'Last layer size']) for (const [w, t] of [['Repeat', R]]) assert.ok(t.includes(n), w + ': ' + n);
  assert.doesNotMatch(L + E, /Dotted|Dust|Zoom/); assert.deepEqual(p.errors, []); await p.context().close(); });

test('Exact settings: how many terms are drawn, a silent one says it is kept, Remove stands apart', async () => {
  const p = await start('fs11', 'rest'); assert.match(await p.textContent('.fmWrap .eqT[data-id=terms] .eqTn'), /Edit 4 terms, 3 drawn/); await p.click('.fmWrap .eqT[data-id=terms]'); await p.waitForTimeout(200); assert.equal(await p.evaluate(() => [...document.querySelectorAll('.fmOff')].filter(e => e.checkVisibility()).length), 1);
  const gap = await p.evaluate(() => { const [u, d, x] = document.querySelectorAll('.fmTa button'), r = e => e.getBoundingClientRect(); return [r(d).left - r(u).right, r(x).left - r(d).right]; }); assert.ok(gap[1] >= gap[0] + 10); assert.deepEqual(p.errors, []); await p.context().close(); });

test('phone: the whole frame is a look; the closeness you had comes back', async () => {
  const p = await start('fs11', 'shape', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), cdp = await p.context().newCDPSession(p); await p.waitForTimeout(1800); const T = (type, a) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: a.map(([x, y], id) => ({ x, y, id })) });
  await T('touchStart', [[170, 200], [220, 200]]); for (let i = 1; i <= 6; i++) { await T('touchMove', [[170 - i * 8, 200], [220 + i * 8, 200]]); await p.waitForTimeout(16); } await T('touchEnd', []); await p.waitForTimeout(500);
  const v = () => p.evaluate(() => ({ ...__uwVP.state.usr, full: __uwVP.state.full, text: document.querySelector('.uwVpLab').textContent })), a = await v(); assert.ok(a.z > 1.3, 'closer: ' + a.z); await p.tap('.uwVpLab'); await p.waitForTimeout(500); assert.equal((await v()).full, true); await p.tap('.uwVpLab'); await p.waitForTimeout(500); assert.deepEqual(await v(), a); assert.deepEqual(p.errors, []); await p.context().close(); });

test('no name of a section is cut off on a small phone', async () => {
  const p = await start('fs11', 'layers', { viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true }); for (const s of ['shape', 'layers', 'drawing', 'rest']) { await go(p, s); await p.waitForTimeout(500); assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.hyPg span,.wsName')].filter(e => e.checkVisibility() && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 3)).map(e => e.textContent)), [], s); } assert.deepEqual(p.errors, []); await p.context().close(); });

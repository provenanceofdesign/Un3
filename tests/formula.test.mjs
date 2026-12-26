// Formula's inputs (Rin 12-26: "make the formula inputs actually make sense and only show what works or changes something"), and its colour formula, the only colour picker it has and the only medium that has it.
import { test, before, after } from 'node:test'; import assert from 'node:assert/strict';
import { serve, launch, open } from './helpers.mjs';
let srv, browser; before(async () => { srv = await serve(); browser = await launch(); }); after(async () => { await browser?.close(); await srv?.close(); });
const wait = (p, t) => p.waitForTimeout(t);
const start = async (k, sec = 'shape') => { const p = await open(await browser.newContext({ viewport: { width: 1400, height: 900 } }), srv.origin); await p.evaluate(([k, s]) => { window.__see = () => { const T = __T, c = window.__c || (window.__c = document.createElement('canvas')); c.width = 220; c.height = 280; const x = c.getContext('2d', { willReadFrequently: true }), P = T.PALE(); x.fillStyle = P.bg; x.fillRect(0, 0, 220, 280); T.FM.draw(x, 220, 280, T.kindCols(P), { sid: T.hash(T.S.seed), t: 0, ph: 0, br: 0, sw: 0, live: false, hl: false }); return x.getImageData(0, 0, 220, 280).data; };
  window.__far = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 6) n++; return n / (a.length / 4) * 100; };
  window.__shown = q => [...document.querySelectorAll(q || '.bench input.tunsrc')].filter(i => i.nextElementSibling?.matches('.tuner') && i.nextElementSibling.checkVisibility());
  window.__move = (i, v) => { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }; __UNO.startFrom(k, 'q'); UWWS.go(s, true); }, [k, sec]); await wait(p, 500); return p; };
/* every slider in view, to both ends: which of them leave the picture as it was? */
const still = (p, secs) => p.evaluate(async secs => { const T = __T, out = [], w = t => new Promise(r => setTimeout(r, t)); let n = 0;
  for (const s of secs) { UWWS.go(s, true); await w(200); const J = JSON.stringify(T.S), a = __see(); for (const i of __shown()) { const name = i.nextElementSibling.getAttribute('aria-label'); if (name === 'Opacity') continue; const v = i.value; let m = 0; for (const q of [i.min, i.max, (+i.min + +i.max) / 2]) { if (+q === +v) continue; __move(i, q); m = Math.max(m, __far(a, __see())); if (s === 'colour') __move(i, v); T.S = JSON.parse(J); if (m > .4) break; } i.value = v; n++; if (m < .4) out.push(s + ' / ' + name); } T.sync(); }
  return [out, n]; }, secs);

for (const [k, n] of [['fs0', 18], ['fs5', 17], ['fs13', 17], ['fs14', 14], ['fs11', 17], ['fs1', 12], ['fs6', 8]]) test(`${k}: every slider that is shown changes the picture`, async () => {
  const p = await start(k), [none, seen] = await still(p, ['eq', 'colour']); assert.deepEqual(none, []); assert.ok(seen >= n, 'sliders looked at: ' + seen); assert.deepEqual(p.errors, []); await p.context().close(); });

test('while a number changes from line to line, another one is drawn at once', async () => {
  const p = await start('fs5'); await p.click('.fkL [data-id=d]'); await p.evaluate(() => { window.__a = __see(); }); await p.fill('.fkIn', '9'); const r = await p.evaluate(() => { const b = __see(); __T.FM.clear(); return [__far(__a, b), __far(b, __see())]; }); assert.ok(r[0] > 5, 'nothing moved: ' + r[0]); assert.equal(r[1], 0, 'an old shape was still in use'); await p.context().close(); });

const parts = p => p.evaluate(() => Object.fromEntries(['.fcBox', '#palette', '.ctPal', '.ctAdjL', '.cmFrom', '#pwHue+.tuner', '.cmTwo', '.crow[data-row=ways]'].map(q => [q, !!document.querySelector(q)?.checkVisibility()])));
test('Formula has its colour formula and nothing else to pick colours with; no other medium has it', async () => {
  const p = await start('fs3', 'colour'), only = await parts(p); assert.ok(only['.fcBox']); assert.deepEqual(Object.entries(only).filter(([k, v]) => v && k !== '.fcBox'), []);
  for (const k of ['rain', 'score0', 'burst0', 'contours0', 'aurora0', 'city0', 'diagram0', 'chart0', 'flow0']) { const ok = await p.evaluate(k => { const q = __T.PRESETS[k] ? k : Object.keys(__T.PRESETS).find(n => (__T.PRESETS[n].kind || 'glyphs') === k.replace(/\d+$/, '')); __UNO.startFrom(q, 'q'); UWWS.go('colour', true); return __T.S.kind; }, k); await wait(p, 500); const s = await parts(p); assert.equal(s['.fcBox'], false, ok); assert.ok(s['#palette'] && s['.cmFrom'], ok); const t = await p.evaluate(() => document.querySelector('.cmWrap').innerText); assert.doesNotMatch(t, /formula|By a wave|By function/i, ok); }
  assert.deepEqual(p.errors, []); await p.context().close(); });

test('a piece keeps the colours it came with until the formula is used; then the formula starts near them', async () => {
  const p = await start('fs3', 'colour'); const a = await p.evaluate(() => [JSON.stringify(__T.S), __T.S.palette]); await wait(p, 700); assert.equal(await p.evaluate(() => JSON.stringify(__T.S)), a[0], 'looking changes nothing'); assert.ok(await p.isVisible('.fcNote'));
  const n = await p.evaluate(() => __T.hist.length), r = await p.evaluate(() => { const i = __shown('.fcBox input.tunsrc')[0]; __move(i, +i.value + 10); return [__T.S.palette, __T.S.mono, __T.PAL.__m.cols.length]; }); assert.deepEqual(r.slice(0, 2), ['__m', false]); await wait(p, 900); assert.equal(await p.isVisible('.fcNote'), false); assert.equal(await p.evaluate(() => __T.hist.length), n + 1);
  /* carried to another medium, the colours come along, and there they are changed like any others */
  const cols = await p.evaluate(() => { const c = __T.PAL.__m.cols.join(); __T.S.kind = 'glyphs'; __T.sync(); return c; }); await wait(p, 700); assert.equal(await p.evaluate(() => [__T.S.palette, __T.PAL.__m.cols.join()].join()), '__m,' + cols); assert.ok(await p.isVisible('#palette')); assert.deepEqual(p.errors, []); await p.context().close(); });

test('saved colours come back in Formula, and in the other mediums as one of your own', async () => {
  const p = await start('fs3', 'colour'); await p.evaluate(() => document.querySelector('.fcBox [data-k=comp]').click()); await wait(p, 300); await p.click('.fcBox .cmActs .pill'); await wait(p, 300); const m = await p.evaluate(() => JSON.stringify(__T.S.mpal));
  await p.evaluate(() => document.querySelector('.fcBox [data-k=sine]').click()); await wait(p, 200); await p.click('.fcOne'); await wait(p, 200); assert.equal(await p.evaluate(() => JSON.stringify(__T.S.mpal)), m); assert.equal(await p.getAttribute('.fcOne', 'aria-pressed'), 'true');
  await p.evaluate(() => { __T.S.kind = 'glyphs'; __T.sync(); }); await wait(p, 700); assert.equal(await p.evaluate(() => document.querySelector('.cmFrom [aria-pressed=true]')?.dataset.k), 'custom'); assert.deepEqual(p.errors, []); await p.context().close(); });

test('the number in hand says what it is, and a tap on the colour formula opens exact typing', async () => {
  const p = await start('fs3', 'eq'); assert.ok(await p.isVisible('.crow[data-row=eq] .eqHd')); assert.ok(!(await p.isVisible('.crow[data-row=eq] .eqKeys'))); await p.focus('.crow[data-row=eq] .eqIn'); assert.ok(await p.isVisible('.crow[data-row=eq] .eqKeys'));
  await p.evaluate(() => UWWS.go('colour', true)); await wait(p, 500); await p.evaluate(() => document.querySelector('.fcBox [data-k=chroma]').click()); await wait(p, 300); assert.equal(await p.isVisible('.fcBox .eqIn'), false); assert.equal(await p.isVisible('.fcBox .eqT[data-id=d]'), false, 'folded under The maths'); await p.click('.fcBox .fkMx summary'); await p.click('.fcBox .eqT[data-id=d]'); assert.equal(await p.textContent('.fcBox .eqHd b'), 'Step to the next colour'); await p.fill('.fcBox .eqIn', '360/φ'); await wait(p, 200); assert.equal(await p.evaluate(() => __T.S.mpal.p.chroma.d), '360/phi'); await p.click('.fcBox .eqT[data-id=d]'); assert.equal(await p.isVisible('.fcBox .eqIn'), false); await p.context().close(); });

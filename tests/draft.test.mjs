/* Glyphs with thousands of letters are drawn lighter while a control or the art is held, and in full the moment it is let go (Rin 12-26: "temporarily simplified rendering during interaction, followed by full-quality rendering upon release") */
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve, launch, open } from './helpers.mjs';
const srv = await serve(), br = await launch();
after(async () => { await br.close(); await srv.close(); });
/* how far the canvas on screen is from a full drawing of the same settings, 0 = the same picture */
const helpers = p => p.evaluate(() => {
  window.__start = async k => { __UNO.startFrom(k, 'c4d009'); __T.S.bloom = 0; __T.S.drift = false; __T.sync(); await new Promise(r => setTimeout(r, 1500)); };
  window.__off = () => { const c = document.getElementById('cv'), st = document.getElementById('stage'), W = st.clientWidth, H = st.clientHeight, k = c.width / W, o = document.createElement('canvas'), g = __T.G; o.width = c.width; o.height = c.height; __T.G = __T.compute(W, H, 0); __T.draw(o.getContext('2d'), W, H, k); __T.G = g;
    const a = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, b = o.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 8) n++; return n; };
  window.__move = async () => { for (let i = 0; i < 4; i++) { __T.S.warp += .02; __T.req(); await new Promise(r => setTimeout(r, 120)); } };
  window.__calls = 0; const f = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function () { if (GLD.on) __calls++; return f.apply(this, arguments); };
});
for (const dpr of [1, 2]) test(`the full picture comes back on release, on cancel and when the window loses focus, screen ${dpr}x`, async () => {
  const c = await br.newContext({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: dpr }), p = await open(c, srv.origin, 'test.html'); await p.waitForTimeout(800); await helpers(p);
  const r = await p.evaluate(async () => {
    const o = [], w = t => new Promise(r => setTimeout(r, t)), ev = (t, x) => (x || document.body).dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 7 }));
    for (const k of ['sirocco', 'caravan', 'biolum']) { await __start(k); if (__off()) o.push(k + ' at rest');
      for (const end of ['pointerup', 'pointercancel', 'blur']) { const n0 = __calls; ev('pointerdown'); await __move(); if (__calls === n0) o.push(k + ' not lighter while held'); if (!__off()) o.push(k + ' no preview'); if (GLD.on) o.push('left on'); if (end === 'blur') dispatchEvent(new Event('blur')); else ev(end); await w(900); const d = __off(); if (d) o.push([k, end, d].join(' ')); }
      window.UW_DRAFT = 1; await __move(); window.UW_DRAFT = 0; await w(900); if (__off()) o.push(k + ' after a control'); }
    return o; });
  assert.deepEqual(r, []); assert.deepEqual(p.errors, []); await c.close();
});
test('a finger: lifted or taken away by the system, the full picture comes back; a picture with few letters is never simplified', async () => {
  const c = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 }), p = await open(c, srv.origin, 'test.html'), cdp = await c.newCDPSession(p); await p.waitForTimeout(800); await helpers(p); await p.evaluate(() => __start('sirocco'));
  const at = await p.evaluate(() => { const r = document.getElementById('cv').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + Math.min(r.height, 500) / 2 }; });
  for (const end of ['touchEnd', 'touchCancel']) { const n0 = await p.evaluate(() => __calls); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at] }); await p.evaluate(() => __move()); assert.ok(await p.evaluate(() => __calls) > n0, 'lighter while held'); await cdp.send('Input.dispatchTouchEvent', { type: end, touchPoints: [] }); await p.waitForTimeout(1000); assert.equal(await p.evaluate(() => __off()), 0, end); }
  const few = await p.evaluate(async () => { await __start('market'); const n = __calls; window.UW_DRAFT = 1; await __move(); window.UW_DRAFT = 0; return __calls - n; }); assert.equal(few, 0); await c.close();
});

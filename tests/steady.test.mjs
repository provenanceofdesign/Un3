/* On a phone nothing blinks or jumps by itself (Rin 12-26: "It's kinda glitchy on my phone.") */
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve, launch, open } from './helpers.mjs';
const srv = await serve(), br = await launch();
after(async () => { await br.close(); await srv.close(); });
const phone = async () => { const c = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await open(c, srv.origin, 'test.html'); await p.waitForTimeout(900); return p; };
test('choosing a starting point keeps every small picture, and the drawer opens with its buttons in place', async () => {
  const p = await phone();
  await p.waitForFunction(() => [...document.querySelectorAll('#kindk canvas')].every(c => c.dataset.pvk), null, { timeout: 20000 });
  await p.evaluate(() => { window.Y = []; window.ON = 1; (function f() { const e = document.querySelector('.wsFoot'); if (e.checkVisibility()) Y.push(Math.round(e.getBoundingClientRect().top)); if (ON) requestAnimationFrame(f); })(); });
  await p.locator('.wsMed:visible').first().tap(); await p.waitForTimeout(1300);
  const y = await p.evaluate(() => { ON = 0; return [...new Set(Y)]; }); assert.equal(y.length, 1, 'the buttons stay at one height: ' + y);
  await p.waitForFunction(() => [...document.querySelectorAll('#presets .chip:not([hidden])')].every(b => b.dataset.dn), null, { timeout: 30000 });
  /* one with another typeface used to redraw them all */
  const r = await p.evaluate(async () => {
    const T = __T, L = [...document.querySelectorAll('#kindk canvas,#presets .chip:not([hidden]) canvas')], was = L.map(c => c.toDataURL()), S0 = T.S.font;
    const b = [...document.querySelectorAll('#presets .chip:not([hidden])')].find(b => { const f = T.PRESETS[b.dataset.k].font; return f && f !== S0; }); b.click();
    let bad = 0; const t0 = performance.now(); while (performance.now() - t0 < 2000) { await new Promise(requestAnimationFrame); const N = [...document.querySelectorAll('#kindk canvas,#presets .chip:not([hidden]) canvas')]; if (N.length !== L.length || N.some((c, i) => c !== L[i])) bad++; }
    return { bad, same: L.every((c, i) => c.toDataURL() === was[i]), font: T.S.font !== S0, on: b.getAttribute('aria-pressed') };
  });
  assert.deepEqual(r, { bad: 0, same: true, font: true, on: 'true' }); assert.deepEqual(p.errors, []); await p.context().close();
});
test('a finger that scrolls over a colour strip changes nothing; along it, the colour follows', async () => {
  const p = await phone(), cdp = await p.context().newCDPSession(p); await p.evaluate(() => UWWS.go('colour', true)); await p.waitForTimeout(900);
  const drag = async (dx, dy) => { const [x, y] = await p.evaluate(async () => { const c = document.querySelector('#pwWarm+.tuner+.cmSee'); c.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 300)); const r = c.getBoundingClientRect(); return [r.x + r.width * .4, r.y + r.height / 2]; });
    const t = (type, L) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: L }); await t('touchStart', [{ x, y }]); for (let i = 1; i <= 10; i++) { await t('touchMove', [{ x: x + dx * i / 10, y: y + dy * i / 10 }]); await p.waitForTimeout(16); } await t('touchEnd', []); await p.waitForTimeout(700);
    return p.evaluate(() => [+__T.S.pwWarm || 0, __T.hist.length]); };
  const h = await p.evaluate(() => __T.hist.length); assert.deepEqual(await drag(4, -130), [0, h]);
  const [w, h2] = await drag(100, 3); assert.ok(w > .1, 'warmer: ' + w); assert.equal(h2, h + 1); await p.context().close();
});

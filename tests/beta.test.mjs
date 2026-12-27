// Shared beta issues from Rin's v160 brief (12-26, section 3): turning the device, the opening on a small phone, handles on the art while something covers it.
import { test, before, after } from 'node:test'; import assert from 'node:assert/strict';
import { serve, launch, open } from './helpers.mjs';
let srv, browser; before(async () => { srv = await serve(); browser = await launch(); }); after(async () => { await browser?.close(); await srv?.close(); });
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const page = async o => { const p = await open(await browser.newContext(o), srv.origin); await p.waitForTimeout(400); return p; };
const go = async (p, s) => { await p.evaluate(s => UWWS.go(s, true), s); await p.waitForTimeout(800); };
const done = p => p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.offsetParent && b.textContent.trim() === 'Done').click());
/* nothing left over on the panel, and its first control is on screen and is what a finger there would press */
const still = p => p.waitForFunction(() => { const b = document.querySelector('.bench'); return ![b, ...b.querySelectorAll(':scope>.panels,:scope>.shbar')].some(e => e.style.transform || e.style.clipPath); }, null, { timeout: 5000 }).catch(() => {});/* a busy computer is still finishing the slide after 800 ms */
const sound = async p => { await still(p); return p.evaluate(() => { const b = document.querySelector('.bench'), r = b.getBoundingClientRect(), left = [b, ...b.querySelectorAll(':scope>.panels,:scope>.shbar')].map(e => e.style.transform + e.style.clipPath + (e === b ? e.style.height : '')).join('');
  const c = [...b.querySelectorAll('.panels button,.panels input')].find(e => { const q = e.getBoundingClientRect(); return e.checkVisibility() && q.width > 20 && q.height > 10 && q.top >= r.top && q.bottom <= Math.min(innerHeight, r.bottom); }), q = c && c.getBoundingClientRect(), hit = c && document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return { left, control: !!c, hit: !!hit && (c.contains(hit) || hit.contains(c) || !!hit.closest('label,.fk,.crow')) }; }); };
const OK = { left: '', control: true, hit: true };

for (const [k, s] of [['fs11', 'drawing'], ['babel', 'characters']]) for (const [how, ms] of [['closed', 900], ['closing', 90], ['open', -1], ['opening', -2]]) test(`${k}: turning a phone with the drawer ${how} leaves the panel in place`, async () => {
  const p = await page(PHONE); await p.evaluate(k => __UNO.startFrom(k, 'q'), k); if (how === 'opening') { await p.evaluate(s => UWWS.go(s, true), s); await p.waitForTimeout(80); } else await go(p, s); if (ms >= 0) { await done(p); await p.waitForTimeout(ms); }
  await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(600); await go(p, 'colour'); assert.deepEqual(await sound(p), OK);
  /* and back: the drawer opens where it should */
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(700); await go(p, s); assert.deepEqual(await sound(p), OK); await done(p); await p.waitForFunction(() => !document.body.dataset.sh, null, { timeout: 15000 }); assert.deepEqual(p.errors, []); await p.context().close(); });

test('reduced motion: the same turn, without animation', async () => {
  const p = await page({ ...PHONE, reducedMotion: 'reduce' }); await p.evaluate(() => __UNO.startFrom('fs11', 'q')); await go(p, 'drawing'); await done(p); await p.waitForTimeout(100); await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(500); await go(p, 'colour'); assert.deepEqual(await sound(p), OK); assert.deepEqual(p.errors, []); await p.context().close(); });

const first = async (o, done = true) => { const c = await browser.newContext(o), p = await c.newPage(); await p.addInitScript(() => { window.UW_PLAIN = true; }); p.errors = []; p.on('pageerror', e => p.errors.push(String(e))); await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: '' })); await p.goto(srv.origin + '/index.html'); await p.waitForSelector('#eq'); if (done) { await p.waitForTimeout(700); await p.evaluate(() => document.querySelector('.eqSkip')?.click()); await p.waitForSelector('.eqT.drawn'); await p.waitForTimeout(500); } return p; };
const where = p => p.evaluate(() => { const a = document.activeElement; return (a.closest('#eq') ? '' : 'OUT ') + (a.className || a.tagName); });

test('the opening on the smallest phone: everything is in view or can be scrolled to, and keys stay inside it', async () => {
  const p = await first({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });
  const r = await p.evaluate(() => { const e = document.querySelector('#eq'), L = [...e.querySelectorAll('.eqId,.eqStrip,.eqNav,.eqQ button')].filter(x => x.offsetParent).map(x => { x.scrollIntoView({ block: 'nearest' }); const q = x.getBoundingClientRect(); return q.top >= -1 && q.bottom <= innerHeight + 1; }); e.scrollTop = 0; return { all: L.every(Boolean), n: L.length, wide: e.scrollWidth <= innerWidth + 1, inert: !!document.querySelector('.bench').closest('[inert]') && !!document.querySelector('.phBar').closest('[inert]'), logo: document.querySelector('.eqS rect').getBoundingClientRect().top >= 0 }; });
  assert.deepEqual(r, { all: true, n: 6, wide: true, inert: true, logo: true });
  for (const k of ['Tab', 'Shift+Tab']) for (let i = 0; i < 9; i++) { await p.keyboard.press(k); assert.doesNotMatch(await where(p), /^OUT/, k + ' ' + i); }
  await p.evaluate(() => document.querySelector('.eqQ [data-w=vague]').focus()); await p.keyboard.press('Space'); assert.equal(await p.getAttribute('.eqQ [data-w=vague]', 'aria-pressed'), 'true'); await p.keyboard.press('Enter'); assert.equal(await p.getAttribute('.eqQ [data-w=vague]', 'aria-pressed'), 'false', 'Enter presses the button in hand, not a tile');
  await p.focus('.eqT'); await p.keyboard.press('Enter'); await p.waitForTimeout(1800); assert.deepEqual(await p.evaluate(() => [!!document.querySelector('#eq'), !!document.querySelector('.bench').closest('[inert]'), document.activeElement !== document.body]), [false, false, true]); assert.deepEqual(p.errors, []); await p.context().close(); });

test('the intro: the editor behind it is out of reach, and Space skips', async () => {
  const p = await first({ viewport: { width: 1100, height: 760 } }, false); await p.waitForTimeout(700); assert.ok(await p.evaluate(() => !!document.querySelector('.bench').closest('[inert]'))); await p.keyboard.press('Tab'); assert.match(await where(p), /eqSkip/); await p.keyboard.press('Space'); await p.waitForSelector('.eqT.drawn'); await p.waitForTimeout(500); assert.match(await where(p), /eqIn/);
  /* letters still being composed (Japanese, Chinese, Korean) are not read as typed */
  await p.evaluate(() => { document.activeElement.blur(); dispatchEvent(new KeyboardEvent('keydown', { key: 'n', keyCode: 229, isComposing: true, bubbles: true, cancelable: true })); }); assert.equal(await p.inputValue('.eqIn'), ''); await p.keyboard.type('sco'); await p.waitForTimeout(100); await p.keyboard.press('Shift+Tab'); assert.doesNotMatch(await where(p), /^OUT/); assert.deepEqual(p.errors, []); await p.context().close(); });

test('the opening gives focus back to what opened it', async () => {
  const p = await page({ viewport: { width: 1100, height: 760 } }); await p.evaluate(() => { document.querySelector('.wsMed').focus(); UN3_OPENING.show(); }); await p.waitForSelector('#eq'); await p.waitForTimeout(700); await p.keyboard.press('Space'); await p.waitForSelector('.eqT.drawn'); await p.waitForTimeout(400); await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter'); await p.waitForTimeout(1900); assert.ok(await p.evaluate(() => document.activeElement.matches('.wsMed'))); assert.deepEqual(p.errors, []); await p.context().close(); });

for (const [n, o] of [['Mac', { viewport: { width: 1440, height: 900 } }], ['phone', PHONE]]) test(`${n}: Aurora's handles are away while the Collection is open, and come back once`, async () => {
  const p = await page(o); await p.evaluate(() => __UNO.startFrom('aur0', 'q')); await go(p, 'subject'); await p.evaluate(() => { const r = document.querySelector('.crow[data-row=kr_auCur]'); if (!r.classList.contains('open')) r.querySelector('.crHead').click(); }); await p.waitForTimeout(400);
  const L = () => p.evaluate(() => [...document.querySelectorAll('.uwsL')].filter(l => l.checkVisibility()).map(l => [l.dataset.cm, [...l.querySelectorAll('button')].filter(b => b.checkVisibility()).length])); const was = await L(); assert.ok(was.length > 0 && was.every(q => q[1] > 0), JSON.stringify(was));
  await p.evaluate(() => __uwShell.album(true)); await p.evaluate(() => document.body.click()); await p.waitForTimeout(700); assert.deepEqual(await L(), []); await p.click('#albumClose'); await p.waitForTimeout(700); assert.deepEqual(await L(), was); assert.deepEqual(p.errors, []); await p.context().close(); });

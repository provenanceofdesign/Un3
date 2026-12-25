// Panels, turning the device, and finding starting points (12-25): what opens, what it closes, where the keyboard goes, and what stays in sight.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve, launch, open } from './helpers.mjs';
let srv, br;
before(async () => { srv = await serve(); br = await launch(); });
after(async () => { await br.close(); await srv.close(); });
const SIZE = { mac: [1470, 900], phone: [390, 844], land: [844, 390], ipad: [820, 1180], ipadl: [1180, 820] };
const wait = (p, ms) => p.waitForTimeout(ms);
async function page(s) {
  const [width, height] = SIZE[s], c = await br.newContext({ viewport: { width, height }, hasTouch: s !== 'mac' }), p = await open(c, srv.origin, 'test.html');
  await wait(p, 700);
  await p.evaluate(async () => { __T.presetApply(Object.keys(__T.PRESETS).find(k => __T.PRESETS[k].kind === 'contours')); __T.sync(); __T.record(); __T.req(); await new Promise(r => setTimeout(r, 700)); });
  return p;
}
const turn = async (p, s) => { await p.setViewportSize({ width: SIZE[s][0], height: SIZE[s][1] }); await wait(p, 1500); };
const has = (p, c) => p.evaluate(c => document.body.classList.contains(c), c);
const btn = (p, n) => p.getByRole('button', { name: n }).filter({ visible: true }).first();
const press = async (p, n) => { await btn(p, n).click(); await wait(p, 800); };
const PICK = /Change medium or starting point/, focus = p => p.evaluate(() => { const a = document.activeElement; return a === document.body ? '' : a.getAttribute('aria-label') || a.textContent.trim(); });
const end = async p => { assert.deepEqual(p.errors, []); await p.context().close(); };

test('the medium picker never opens underneath History: its buttons can be pressed', async () => {
  const p = await page('mac'); await press(p, /^History$/); assert.ok(await has(p, 'histOpen'));
  await press(p, PICK); assert.ok(await has(p, 'wsPicking')); assert.ok(!await has(p, 'histOpen'));
  await press(p, /^Cancel$/); assert.ok(!await has(p, 'wsPicking')); await end(p);
});
test('the Collect card closes with one Escape, gives focus back, and makes way for another panel', async () => {
  const p = await page('mac'); await press(p, /^Collect/); assert.ok(await has(p, 'uwSaving'));
  await p.keyboard.press('Escape'); await wait(p, 300); assert.ok(!await has(p, 'uwSaving')); assert.match(await focus(p), /^Collect/);
  for (const n of [PICK, /^Try things/, /^History$/]) { await press(p, /^Collect/); assert.ok(await has(p, 'uwSaving')); await press(p, n); assert.ok(!await has(p, 'uwSaving'), String(n)); await p.keyboard.press('Escape'); await wait(p, 600); }
  assert.equal(await p.evaluate(() => document.querySelectorAll('#favs .fav').length), 0, 'nothing was collected on the way'); await end(p);
});
test('while choosing, the art stays whole above the medium strip, and the covered bar is out of reach', async () => {
  for (const s of ['mac', 'land', 'ipadl']) {
    const p = await page(s); await press(p, PICK); await wait(p, 300);
    const r = await p.evaluate(() => ({ art: document.getElementById('cv').getBoundingClientRect().bottom, strip: document.querySelector('.wsTray').getBoundingClientRect().top, inert: document.querySelector('.hyDock').inert }));
    assert.ok(r.art <= r.strip + 1, `${s}: art ends at ${r.art}, strip starts at ${r.strip}`); assert.ok(r.inert);
    await press(p, /^Cancel$/); await wait(p, 300); assert.ok(!await p.evaluate(() => document.querySelector('.hyDock').inert)); await end(p);
  }
});
test('from the keyboard the picker opens on a starting point, and Escape goes back', async () => {
  const p = await page('mac'); await btn(p, PICK).focus(); await p.keyboard.press('Enter'); await wait(p, 700);
  assert.ok(await p.evaluate(() => !!document.activeElement.closest('#presets')));
  await p.keyboard.press('Escape'); await wait(p, 500); assert.match(await focus(p), PICK); await end(p);
});
test('starting points are counted, and a phone shows them in rows', async () => {
  const p = await page('phone'); await press(p, PICK);
  const r = await p.evaluate(() => { const L = [...document.querySelectorAll('#presets>.chip')].filter(c => !c.hidden), b = L.map(c => c.getBoundingClientRect()), box = document.querySelector('.wsPs').getBoundingClientRect(); return { n: L.length, said: +document.querySelector('.wsHp em').textContent, inside: b.every(q => q.left >= 0 && q.right <= innerWidth), row: b.filter(q => Math.abs(q.top - b[0].top) < 2).length, next: b[3] ? b[3].top < box.bottom : true }; });
  assert.equal(r.said, r.n); assert.ok(r.inside); assert.equal(r.row, 3); assert.ok(r.next, 'the next row shows that there are more'); await end(p);
});
for (const [a, b] of [['phone', 'land'], ['ipad', 'ipadl']]) test(`turning ${a} to ${b} and back carries the menu and History over`, async () => {
  const p = await page(a), seen = q => p.evaluate(q => [...document.querySelectorAll(q)].some(e => e.checkVisibility() && e.getBoundingClientRect().width > 0), q);
  await press(p, /^Menu$/); await turn(p, b); assert.ok(await seen('.dfwTop')); assert.ok(!await has(p, 'dfTopOpen'));
  await turn(p, a); assert.ok(await seen('.dfTop:not(.dfwTop)')); await press(p, /^History/); assert.ok(await seen('.hp'));
  await turn(p, b); assert.ok(await seen('.hp')); await p.keyboard.press('Escape'); await wait(p, 400); assert.ok(!await has(p, 'histOpen'));
  assert.equal(await p.evaluate(() => document.querySelectorAll('[inert]:not(.hyDock)').length), 0, 'nothing is left locked'); await end(p);
});
test('turning a phone with Try things open fits the art to the drawer again', async () => {
  const p = await page('phone'); await press(p, /^Try things/); const gap = () => p.evaluate(() => Math.round(document.querySelector('.hyDock').getBoundingClientRect().top - document.getElementById('cv').getBoundingClientRect().bottom)); await wait(p, 600); assert.ok(Math.abs(await gap()) <= 3);
  await turn(p, 'land'); await turn(p, 'phone'); await wait(p, 500); const g = await gap(); assert.ok(Math.abs(g) <= 3, `the art ends ${g} from the drawer`); await end(p);
});
test('turning a phone upright with the Collect card open keeps the piece', async () => {
  const p = await page('land'); await press(p, /^Collect/); await turn(p, 'phone'); await wait(p, 800);
  assert.ok(!await has(p, 'uwSaving')); assert.ok(await p.getByRole('button', { name: /^In Collection/ }).first().isVisible()); await end(p);
});
test('Undo and Redo bring back the name of the starting point', async () => {
  const p = await page('phone'), name = () => p.evaluate(() => document.querySelector('.wsMedS').textContent);
  const L = await p.evaluate(() => Object.keys(__T.PRESETS).filter(k => __T.PRESETS[k].kind === 'contours').slice(1, 3).map(k => [k, __T.PRESETS[k].n]));
  for (const [k] of L) { await p.evaluate(k => { __T.presetApply(k); __T.S.preset = k; __T.sync(); __T.record(); UWWS.tidy(); }, k); await wait(p, 300); }
  assert.equal(await name(), L[1][1]); await press(p, /^Undo$/); assert.equal(await name(), L[0][1]); await press(p, /^Redo$/); assert.equal(await name(), L[1][1]); await end(p);
});
test('History by keyboard: Enter on a star only stars, Enter on a version goes there', async () => {
  const p = await page('mac'); await press(p, /^History$/); const at = () => p.evaluate(() => document.querySelector('.hpRow.cur').dataset.i), was = await at();
  const star = p.locator('.hpRow:not(.cur) .hpStar').first(); await star.focus(); await p.keyboard.press('Enter'); await wait(p, 300);
  assert.equal(await at(), was); assert.equal(await p.locator('.hpStar[aria-pressed=true]').count(), 1); assert.match(await focus(p), /^Star /);
  await p.locator('.hpRow:not(.cur) .hpGo').first().focus(); await p.keyboard.press('Space'); await wait(p, 500); assert.notEqual(await at(), was); await end(p);
});
test('View art has a named way back, and the header comes first for the keyboard', async () => {
  const p = await page('phone'); await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Tab'); assert.equal(await focus(p), 'Menu');
  await press(p, /^Menu$/); await press(p, /^View art/); assert.equal(await focus(p), 'Back to editing');
  await p.keyboard.press('Enter'); await wait(p, 700); assert.ok(!await has(p, 'previewing')); await end(p);
});

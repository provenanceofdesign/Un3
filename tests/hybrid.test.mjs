// Hybrid and Compose (approved 12-22): one engine, one set of settings, two ways to show them; and the Try things drawer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { launch, open, serve } from './helpers.mjs';

let srv, br;
test.before(async () => { srv = await serve(); br = await launch(); });
test.after(async () => { await br.close(); await srv.close(); });
const SIZES = { mac: [1470, 900], tablet: [820, 1180], phone: [390, 844] };
const page = async (size = 'mac') => { const [width, height] = SIZES[size], ctx = await br.newContext({ viewport: { width, height } }); const p = await open(ctx, srv.origin); await p.waitForTimeout(500); return p; };
const preset = (p, k) => p.evaluate(async k => { __T.presetApply(k); __T.S.kind = __T.PRESETS[k].kind || 'glyphs'; __T.sync(); __T.record(); __T.req(); await new Promise(r => setTimeout(r, 900)); }, k);
const state = p => p.evaluate(() => JSON.stringify(__WS.now()));
// the whole situation someone is in: the piece, its history, where they are and how closely they are looking
const place = p => p.evaluate(() => { const c = document.getElementById('cv'); return { s: JSON.stringify(__WS.now(), (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(q => [q, v[q]])) : v)/* values, not the order they were written in */, hist: __T.hist.length, hi: __uwShell.hist().hi ?? JSON.stringify(__uwShell.hist()), sec: UWWS.active(), z: UWVIEW.z, w: c.width, h: c.height, art: c.toDataURL().length }; });
const wait = (p, ms) => p.waitForTimeout(ms);

test('Hybrid is the default; Settings > Accessibility offers exactly the two layouts and remembers the choice', async () => {
  const p = await page();
  assert.equal(await p.evaluate(() => UWLAY.layout), 'hybrid');
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('#moreSheet .hyLayB')].map(b => [b.querySelector('b').textContent, b.querySelector('em, span span, small')?.textContent || b.textContent])).then(a => a.map(x => x[0])), ['Hybrid', 'Compose']);
  await p.evaluate(() => document.querySelector('#moreSheet .hyLayB[data-v=compose]').click());
  assert.equal(await p.evaluate(() => document.body.classList.contains('loC')), true);
  const q = await open(p.context(), srv.origin, 'index.html', { query: '?nosplash' }); await wait(q, 500);
  assert.equal(await q.evaluate(() => UWLAY.layout), 'compose', 'kept for the next session');
  await p.context().close();
});

for (const size of Object.keys(SIZES)) test(`Switching layout changes nothing about the work (${size})`, async () => {
  const p = await page(size);
  try {
    for (const [k, sec] of [['city0', 'composition'], ['bx0', 'size'], ['fs2', 'layers'], ['score1', 'composition'], ['aur1', 'subject'], ['babel', 'layout']]) {
      await preset(p, k); await p.evaluate(s => { UWWS.go(s, true); UWVIEW.by && UWVIEW.by(1.5); }, sec); await wait(p, 700);
      const was = await place(p);
      await p.evaluate(() => UWLAY.set('compose')); await wait(p, 600); assert.deepEqual(await place(p), was, k + ' to Compose');
      await p.evaluate(() => UWLAY.set('hybrid')); await wait(p, 600); assert.deepEqual(await place(p), was, k + ' back to Hybrid');
    }
    assert.deepEqual(p.errors, []);
  } finally { await p.context().close(); }
});

test('Both layouts show the same settings: nothing is only in one of them', async () => {
  const p = await page();
  const kinds = ['babel', 'score1', 'bx0', 'cont1', 'city0', 'flow3', 'aur1', 'chart1', 'dia7', 'fs2'];
  for (const k of kinds) {
    await preset(p, k);
    const seen = async l => p.evaluate(async l => { UWLAY.set(l); const out = []; for (const [s] of UWWS.secs()) { UWWS.go(s, true); await new Promise(r => setTimeout(r, 180)); for (const x of UWPROP.list(null, s)) out.push(s + '/' + (x.key || x.name)); } return out; }, l);
    assert.deepEqual(await seen('compose'), await seen('hybrid'), k);
  }
  assert.deepEqual(p.errors, []); await p.context().close();
});

test('An exact number can be typed for every number in Hybrid', async () => {
  const p = await page(); await preset(p, 'city0');
  const bad = await p.evaluate(async () => { const out = []; for (const [s] of UWWS.secs()) { UWWS.go(s, true); await new Promise(r => setTimeout(r, 250)); for (const x of UWPROP.list('city', s)) if (x.tuner) { const l = x.el.previousElementSibling, w = [...(l ? [l] : []), x.tuner, ...[...x.el.parentElement.querySelectorAll('.wsRg, .wsPad, .wsStep')]]; if (!w.some(e => e.matches('.wsStep') || e.querySelector('[role=button], button, input, .tv, b'))) out.push(x.name); } } return out; });
  assert.deepEqual(bad, []); await p.context().close();
});

test('Try things: closed until asked, looking is free, using one is one step', async () => {
  const p = await page(); await preset(p, 'bx0');
  assert.equal(await p.evaluate(() => document.body.classList.contains('hyTry')), false);
  await p.evaluate(() => UWWS.go(UWWS.secs()[0][0], true)); await wait(p, 400); await p.evaluate(() => { const c = UWPROP.list(null, UWWS.active()).find(p => p.kind !== 'onoff' && p.kind !== 'several' && (p.options === undefined || p.options.length > 2)); (c.tuner || c.el.firstElementChild).dispatchEvent(new FocusEvent('focusin', { bubbles: true })); });
  const was = await state(p), n = await p.evaluate(() => __T.hist.length);
  for (const scope of ['set', 'seed', 'pal', 'all']) {
    await p.evaluate(s => UWTRY.show(true, s), scope); await p.waitForFunction(() => __VARY.idle(), null, { timeout: 20000 });
    const cells = await p.evaluate(() => UWTRY.items.length); assert.ok(cells >= 3, `${scope}: ${cells} pictures`);
    await p.evaluate(() => UWTRY.look(UWTRY.items[1])); await wait(p, 250); await p.evaluate(() => UWTRY.look(null)); await wait(p, 100);
    assert.equal(await state(p), was, scope + ': looking changes nothing'); assert.equal(await p.evaluate(() => __T.hist.length), n, scope + ': no step');
  }
  const art = () => p.evaluate(() => document.getElementById('cv').toDataURL()), pic = await art();
  const cell = p.locator('.hyCells .hyCell').nth(3);
  await cell.click(); await wait(p, 500);
  assert.equal(await p.evaluate(() => __T.hist.length), n + 1, 'one step'); assert.notEqual(await state(p), was);
  await p.evaluate(() => document.querySelector('.wsUR button').click()); await wait(p, 500); assert.equal(await art(), pic, 'one undo');
  await p.keyboard.press('Escape'); assert.equal(await p.evaluate(() => document.body.classList.contains('hyTry')), false);
  assert.deepEqual(p.errors, []); await p.context().close();
});

test('After looking at other values the controls still say what the piece is', async () => {
  const p = await page();
  for (const k of ['flow3', 'fs0', 'bx0', 'city0', 'score1', 'babel']) {
    await preset(p, k);
    const off = await p.evaluate(async () => {
      const k = document.body.dataset.kind; for (const [s] of UWWS.secs()) { UWWS.go(s, true); await new Promise(r => setTimeout(r, 120)); }
      const say = () => UWPROP.list(k).map(x => x.section + '/' + (x.key || x.name) + '=' + x.value).join('\n'), a = say(), out = [];
      for (const x of UWPROP.list(k).filter(x => x.kind === 'choice' || x.kind === 'picture').slice(0, 8)) { const o = x.options.find(o => !o.on); if (!o || !x.key) continue; __WS.probe(take => { x.set(o.k); take({}); }); if (say() !== a) out.push(x.key); }
      return out;
    });
    assert.deepEqual(off, [], k);
  }
  await p.context().close();
});

test('Every instrument answers the keyboard and has a name', async () => {
  const p = await page();
  for (const k of ['city0', 'babel', 'bx3', 'aur1', 'fs2']) {
    await preset(p, k);
    const r = await p.evaluate(async () => { const out = []; for (const [s] of UWWS.secs()) { UWWS.go(s, true); await new Promise(r => setTimeout(r, 200)); const box = document.querySelector('.wsSec.on') || document;
      for (const e of box.querySelectorAll('[role=slider], button, input:not(.tunsrc), [tabindex="0"]')) { if (!e.offsetWidth) continue; const n = e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.textContent.trim() || e.title || e.placeholder || (e.labels && e.labels.length); if (!n) out.push(s + ': ' + e.className); if (e.getAttribute('role') === 'slider' && e.tabIndex < 0 && !e.closest('[tabindex="0"]')) out.push(s + ' not focusable: ' + e.className); } } return out; });
    assert.deepEqual(r, [], k);
  }
  await p.context().close();
});

test('The interface asks no outside server for anything', async () => {
  const ctx = await br.newContext(), p = await ctx.newPage(), out = []; p.on('request', r => { if (!r.url().startsWith(srv.origin) && !/^(data|blob):/.test(r.url())) out.push(r.url()); });
  await p.goto(srv.origin + '/index.html?nosplash'); await wait(p, 2500); assert.deepEqual(out, []); await ctx.close();
});

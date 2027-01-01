// The editor (v164) as people get it: tools/src/editor over the workspace. The other files test what lies underneath, with the editor off (see open() in helpers.mjs).
import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { launch, open, serve } from './helpers.mjs';

let A, B, br;
test.before(async () => { [A, B] = [await serve(), await serve()]; br = await launch(); });
test.after(async () => { await br.close(); await A.close(); await B.close(); });
const SIZES = { mac: { viewport: { width: 1440, height: 900 } }, phone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } };
const ready = p => p.waitForFunction(() => window.__SM && document.querySelector('#smPick .smT.on'), null, { timeout: 60000 });
const app = async (size = 'mac', { ctx, srv = A, keep = false } = {}) => { const p = await open(ctx || await br.newContext(SIZES[size]), srv.origin, 'test.html', { query: keep ? '?keep' : '', editor: true }); await ready(p); await p.waitForTimeout(600); return p; };
const wait = (p, ms) => p.waitForTimeout(ms);
const begin = async (p, kind, key) => { await p.evaluate(([k, n]) => { __SM.go('starts', k); const L = [...document.querySelectorAll('#smPick .smT')]; (n ? L.find(t => t._k === n) : L[0]).click(); }, [kind, key]); await wait(p, 1500); };
const sec = async (p, id) => { await p.evaluate(id => __SM.go('sec', id), id); await wait(p, 900); };
/* every setting. The message and Chart's titles are written as empty the first time they are read, so empty and missing are the same there */
const piece = p => p.evaluate(() => { const s = __WS.now(); return JSON.stringify(Object.keys(s).filter(k => s[k] || !/^(secret|secretWeave|wseed|chNames|chXT|chYT)$/.test(k)).sort().map(k => [k, s[k]])); });
/* what is drawn, on a canvas of a fixed size */
const drawn = p => p.evaluate(async () => { const c = UWST.renderTo(__WS.now(), null, 400, 300, 1), h = await crypto.subtle.digest('SHA-256', c.getContext('2d').getImageData(0, 0, 400, 300).data); return [...new Uint8Array(h)].join(); });
const press = (p, name) => p.locator(`#smHead [aria-label=${name}]`).click();
const end = async p => { assert.deepEqual(p.errors, []); await p.context().close(); };

for (const size of Object.keys(SIZES)) test(`${size}: the shipped page starts on the ten mediums, under its cover, and calls no outside server`, async () => {
  const ctx = await br.newContext(SIZES[size]), out = []; ctx.on('request', r => { const h = new URL(r.url()); if (/^http/.test(h.protocol) && h.origin !== A.origin && !/fonts\.(googleapis|gstatic)\.com/.test(h.host)) out.push(r.url()); });
  await ctx.addInitScript(() => { window.__bare = 0; const f = () => { const s = document.querySelector('.studio'); if (s && !document.documentElement.classList.contains('eq-wait') && !document.querySelector('#smPick:not([hidden])')) window.__bare++; if (!window.__SM) requestAnimationFrame(f); }; f(); });
  const p = await open(ctx, A.origin, 'index.html', { editor: true }); await ready(p); await wait(p, 1500);
  const r = await p.evaluate(() => ({ n: document.querySelectorAll('#smPick .smT').length, eq: !!document.querySelector('#eq'), cover: document.documentElement.classList.contains('eq-wait'), bare: window.__bare, wide: document.documentElement.scrollWidth <= innerWidth, back: [...document.querySelectorAll('.smFt button')].map(b => b.textContent) }));
  assert.deepEqual(r, { n: 10, eq: false, cover: false, bare: 0, wide: true, back: ['Surprise me'] }, 'nothing to go back to on a first visit');
  assert.deepEqual(out, []); await end(p);
});

for (const size of Object.keys(SIZES)) test(`${size}: in every medium each section shows something, and looking changes nothing`, { timeout: 180000 }, async () => {
  const p = await app(size), bad = [];
  for (const k of await p.evaluate(() => Object.keys(__UNO.KD))) { await begin(p, k);
    bad.push(...await p.evaluate(async k => { const w = t => new Promise(r => setTimeout(r, t)), out = [], s0 = JSON.stringify(__WS.now()), h = __SM.at(); __SM.go('list'); await w(200);
      const L = [...document.querySelectorAll('.smL button[data-s],.smA')]; if (L.length < 4) out.push(k + ' lists ' + L.length); for (const b of L) if (!b.querySelector('b').textContent.trim()) out.push(k + ' has a nameless section');
      for (const id of L.map(b => b.dataset.s)) { __SM.go('sec', id); await w(450); const n = [...document.querySelectorAll('.bench .crow')].filter(e => e.offsetHeight > 20).length; if (!n) out.push(`${k} ${id} is empty`); }
      if (JSON.stringify(__WS.now()) !== s0 || __SM.at() !== h) out.push(k + ' changed'); return out; }, k)); }
  assert.deepEqual(bad, []); await end(p);
});

test('Formula, Glyphs and Contours: one change is one step, Undo and Redo are exact, and Undo stops at the piece you began with', { timeout: 120000 }, async () => {
  const p = await app(); let first = true;
  for (const [k, key, id, act] of [
    ['formula', 'fs11', 'layers', () => document.querySelector('.crow[data-row=mrepeat] .smSt button[aria-label^=More]').click()],
    ['glyphs', 'gate', 'layout', () => [...document.querySelectorAll('.smAg')].find(b => b.checkVisibility()).click()],
    ['contours', 'cont1', 'peaks', () => [...document.querySelectorAll('.ctSrcAdd .chip')].find(b => /Crater/.test(b.textContent)).click()]]) {
    await begin(p, k, key); if (first) { assert.equal(await p.locator('#smHead [aria-label=Undo]').isDisabled(), true, 'nothing to undo yet'); }
    const s0 = await piece(p), d0 = await drawn(p), h = await p.evaluate(() => __SM.at()); await sec(p, id); await p.evaluate(act); await wait(p, 1500);
    const s1 = await piece(p), d1 = await drawn(p); assert.notEqual(s1, s0, k); assert.notEqual(d1, d0, k); assert.equal(await p.evaluate(() => __SM.at()), h + 1, k + ': one step');
    await press(p, 'Undo'); await wait(p, 900); assert.equal(await piece(p), s0, k + ' undone'); assert.equal(await drawn(p), d0);
    if (first) assert.equal(await p.locator('#smHead [aria-label=Undo]').isDisabled(), true, 'back at the beginning');
    await press(p, 'Redo'); await wait(p, 900); assert.equal(await piece(p), s1, k + ' redone'); assert.equal(await drawn(p), d1); first = false; }
  await end(p);
});

/* work made in the workspace of earlier versions, then opened with the editor */
const old = async ctx => { const p = await open(ctx, A.origin, 'test.html', { query: '?keep&nosplash' }); await p.evaluate(async () => { const w = t => new Promise(r => setTimeout(r, t)); await UWStore.ready;
  for (const [i, k] of ['babel', 'aur1', 'fs11', 'cont1', 'score1'].entries()) { __T.presetApply(k); Object.assign(__T.S, { kind: __T.PRESETS[k].kind || 'glyphs', seed: 'old' + i }); __T.sync(); __T.req(); __T.record(); await w(350); await document.getElementById('saveFav').onclick(); await w(300); }
  __T.presetApply('cont1'); Object.assign(__T.S, { kind: 'contours', seed: 'canvas', ctLv: 9 }); __T.sync(); __T.req(); __T.record(); await w(900); }); return p; };
const kept = p => p.evaluate(async () => { const o = {}; for (const f of UWStore.state.pieces) { const c = UWST.renderTo(f.settings, f.palData || f.palBase, 400, 300, 1); o[f.id] = [JSON.stringify(f.settings), [...new Uint8Array(await crypto.subtle.digest('SHA-256', c.getContext('2d').getImageData(0, 0, 400, 300).data))].join()]; } return o; });

for (const size of Object.keys(SIZES)) test(`${size}: work saved before the editor is all there, unchanged, and opens for editing`, { timeout: 120000 }, async () => {
  const ctx = await br.newContext(SIZES[size]), a = await old(ctx), was = await kept(a), s0 = await piece(a), d0 = await drawn(a); assert.equal(Object.keys(was).length, 5); await a.close();
  const p = await app(size, { ctx, keep: true }); await p.waitForFunction(() => [...document.querySelectorAll('.smFt button')].some(b => /Back to your piece/.test(b.textContent)));
  assert.deepEqual(await kept(p), was, 'the Collection, before anything is touched');
  await p.locator('.smFt button', { hasText: 'Back to your piece' }).click(); await wait(p, 1200); assert.equal(await piece(p), s0); assert.equal(await drawn(p), d0);
  await p.evaluate(() => __SM.go('mediums')); await p.locator('.smFt button', { hasText: 'Collection' }).click(); await wait(p, 1200); await p.locator('#album button[aria-label^=Load]').first().click(); await wait(p, 2000);
  assert.equal(await p.evaluate(() => __SM.view), size === 'mac' ? 'list' : 'art'); const seed = await p.evaluate(() => __WS.now().seed); assert.match(seed, /^old\d$/);
  const f = await p.evaluate(s => JSON.stringify(UWStore.state.pieces.find(f => f.settings.seed === s).settings), seed), now = JSON.parse(await piece(p)), g = JSON.parse(f);
  for (const [k, v] of now) if (k in g) assert.deepEqual(v, g[k], k); assert.deepEqual(await kept(p), was, 'and after opening one'); await end(p);
});

test('Collect keeps an editable piece that is still there after closing, and a backup of it restores on another device', { timeout: 120000 }, async () => {
  const p = await app('phone', { keep: true }); await begin(p, 'contours', 'cont1'); await sec(p, 'peaks'); await p.evaluate(() => [...document.querySelectorAll('.ctSrcAdd .chip')].find(b => /Crater/.test(b.textContent)).click()); await wait(p, 1200); await p.evaluate(() => __SM.go('art')); await wait(p, 600);
  const s0 = await piece(p), d0 = await drawn(p); await p.locator('#smHead button', { hasText: 'Collect' }).click(); await wait(p, 2500); assert.equal(await p.locator('#smHead .smC').textContent(), 'Collected');
  const was = await kept(p); assert.equal(Object.keys(was).length, 1); const text = await p.evaluate(async () => UWStore.backupText(await UWStore.exportData())), ctx = p.context(); await p.close();
  const q = await app('phone', { ctx, keep: true }); assert.deepEqual(await kept(q), was); await q.locator('.smFt button', { hasText: 'Back to your piece' }).click(); await wait(q, 1000); assert.equal(await drawn(q), d0); assert.equal(JSON.parse(await piece(q)).length, JSON.parse(s0).length); await end(q);
  const r = await app('phone', { srv: B, keep: true }); await begin(r, 'glyphs', 'gate'); await r.evaluate(() => __uwStoreUI.build()); await r.setInputFiles('.uwWork input[accept*=json]', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(text) });
  await r.waitForFunction(() => /will be added/.test(document.querySelector('.uwWork .uwBox').textContent)); await r.evaluate(() => [...document.querySelectorAll('.uwWork .uwBox button')].find(b => b.textContent === 'Restore').click()); await r.waitForFunction(() => /Restored/.test(document.querySelector('.uwWork .uwBox').textContent));
  const got = await kept(r); for (const id in was) assert.deepEqual(got[id], was[id]); await end(r);
});

test('More opens the Collection, History and Settings, Compose included, and gives the editor back', async () => {
  const p = await app('phone'); await begin(p, 'glyphs', 'gate'); const s0 = await piece(p);
  const more = async t => { await p.locator('#smHead .smMo').click(); await p.locator('#smMore button', { hasText: t }).click(); await wait(p, 900); };
  assert.deepEqual(await p.locator('#smMore [role=menuitem] b').allTextContents(), ['Collection', 'History', 'Motion', 'Message', 'Send feedback', 'Settings']);
  await more('Collection'); assert.equal(await p.isVisible('#album'), true); await p.locator('#albumClose').click(); await wait(p, 700);
  await more('History'); assert.equal(await p.isVisible('.hp'), true); await p.locator('.hpX').click(); await wait(p, 700);
  await more('Settings'); await p.locator('#moreSheet .hyLayB[data-v=compose]').click(); await wait(p, 500); await p.keyboard.press('Escape'); await wait(p, 700);
  assert.equal(await p.evaluate(() => UWLAY.layout), 'compose'); assert.equal(await p.isVisible('#smHead'), true); await sec(p, 'characters'); assert.ok(await p.evaluate(() => [...document.querySelectorAll('.bench .crow')].filter(e => e.offsetHeight > 20).length) > 1); assert.equal(await piece(p), s0); await end(p);
});

test('On a wide screen the Collection covers the editor, section names included', async () => {
  const p = await app('mac'); await begin(p, 'glyphs', 'gate'); await p.evaluate(() => openAlbum(true)); await wait(p, 600);
  /* what is painted, not what takes the pointer: the editor is inert here and never answers a hit test */
  const shot = () => p.screenshot(), was = await shot(); await p.evaluate(() => document.querySelector('.insp').style.setProperty('display', 'none', 'important')); await wait(p, 200);
  assert.ok(was.equals(await shot()), 'nothing of the editor shows through'); await end(p);
});

test('Turning the phone keeps the open section and the piece; the editor rests when left alone', async () => {
  const p = await app('phone'); await begin(p, 'contours', 'cont1'); await sec(p, 'lines'); const s0 = await piece(p);
  await p.setViewportSize({ width: 844, height: 390 }); await wait(p, 1500); await p.setViewportSize({ width: 390, height: 844 }); await wait(p, 1500);
  assert.deepEqual(await p.evaluate(() => [__SM.view, __SM.sec]), ['sec', 'lines']); assert.equal(await piece(p), s0);
  await p.waitForFunction(() => uwBeat.resting, null, { timeout: 30000 }); await end(p);
});

/* mostly waiting for things to settle, each in a browser window of its own: three at a time */
describe('Navigation', { concurrency: 3 }, () => {
for (const [w, h] of [[320, 568], [375, 667], [390, 844], [430, 932], [820, 1180], [844, 390], [1180, 820], [1470, 900]]) test(`Navigation at ${w} by ${h}: every section is listed, named, in reach and opens`, { timeout: 180000 }, async () => {
  const p = await open(await br.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1000, isMobile: w < 1000 }), A.origin, 'test.html', { editor: true }); await ready(p); await wait(p, 500);
  for (const [k, key] of [['glyphs', 'babel'], ['city', 'city0'], ['aurora', 'aur1'], ['formula', 'fs11']]) { await begin(p, k, key); await p.evaluate(() => __SM.go('list')); await wait(p, 700);
    const Q = '.smL button[data-s],.smA', ids = await p.evaluate(Q => [...document.querySelectorAll(Q)].map(b => b.dataset.s), Q); assert.ok(ids.length >= 5 && ids.includes('colour') && ids.includes('effects'), k + ' ' + ids);
    for (const id of ids) { const b = p.locator('.smL,.panels').locator(`button[data-s=${id}]`).first(); await b.scrollIntoViewIfNeeded(); const r = await b.boundingBox(); assert.ok(r.height >= 40 && r.x >= -1 && r.x + r.width <= w + 1, `${k} ${id} ${JSON.stringify(r)}`);
      if (w < 1000) await b.tap({ timeout: 5000 }); else await b.click({ timeout: 5000 }); await wait(p, 700); assert.deepEqual(await p.evaluate(() => [__SM.view, __SM.sec]), ['sec', id]); await p.evaluate(() => __SM.go('list')); await wait(p, 500); }
    for (const l of ['Undo', 'Export', 'More', 'Collect']) { const r = await p.evaluate(l => { const e = [...document.querySelectorAll('#smHead button')].find(b => (b.getAttribute('aria-label') || b.textContent).startsWith(l)), r = e.getBoundingClientRect(); return r.width > 20 && r.right <= innerWidth + 1 && r.left >= 0; }, l); assert.ok(r, l + ' is on screen'); } }
  await end(p);
});
});

test('Flow: after placing something, the centre of the current still moves on the art', async () => {
  const p = await app(); await begin(p, 'flow', 'flow3'); await sec(p, 'forces'); await p.evaluate(() => { const r = document.querySelector('.crow[data-row=kr_flSrc]'); if (!r.classList.contains('open')) r.querySelector('.crHead').click(); }); await wait(p, 500);
  await p.evaluate(() => [...document.querySelectorAll('[data-row=kr_flSrc] .oAdd .chip')].find(x => /Push/.test(x.textContent)).click()); await wait(p, 700); await sec(p, 'current');
  const b = await p.locator('[data-cm=flCtr] .uwsH').boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2, was = await p.evaluate(() => JSON.stringify(__T.S.flSrc)); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 60, y + 60, { steps: 8 }); await p.mouse.up(); await wait(p, 700);
  const [c, s] = await p.evaluate(() => [__T.S.flCtr, JSON.stringify(__T.S.flSrc)]); assert.ok(c && c[0] > .4); assert.equal(s, was); await end(p);
});

test('Formula: a typed number is the number then shown, percentages too, in one step', async () => {
  const p = await app(); await begin(p, 'formula', 'fs11'); await sec(p, 'layers');
  for (const [tile, row, v, shown] of [['Shrinking', 'Last layer size', '70', '70%'], ['Wobbling', 'Wobble', '20', '20%'], ['Wobbling', 'Last layer size', '35', '35%'], ['Turning', 'How far round', '75', '75°'], ['Turning', 'How many layers', '12', '12']]) {
    await p.evaluate(n => [...document.querySelectorAll('.crow[data-row=mrepeat] button')].find(b => b.textContent.trim() === n || b.getAttribute('aria-label') === n).click(), tile); await wait(p, 700);
    const at = p.locator('.crow[data-row=mrepeat] .fk', { has: p.locator('.fkH b', { hasText: row }) }).filter({ visible: true }), steps = await p.evaluate(() => __T.hist.length);
    await at.locator('.smTy').click(); await at.locator('.smIn').fill(v); await at.locator('.smIn').press('Enter'); await wait(p, 700);
    assert.equal(await at.locator('.smTy').textContent(), shown, `${tile}: ${row}`); assert.equal(await p.evaluate(() => __T.hist.length), steps + 1, `${row}: one step`);
  }
  await end(p);
});

/* the interface review (v169) */
for (const size of Object.keys(SIZES)) test(`${size}: every section opens at its top and names a thing once`, { timeout: 180000 }, async () => {
  const p = await app(size), bad = [];
  for (const k of ['score', 'burst', 'chart', 'glyphs']) { await begin(p, k); if (size === 'phone') await p.evaluate(() => __SM.go('list')); const q = size === 'phone' ? '.smL button' : '.smA';
    for (const id of await p.evaluate(() => [...document.querySelectorAll('.smL button[data-s],.smA')].map(b => b.dataset.s))) { if (size === 'phone') { await p.evaluate(() => __SM.go('list')); await wait(p, 300); }
      await p.locator(`${q}[data-s="${id}"]`).click(); await wait(p, 1600);
      bad.push(...await p.evaluate(([k, id]) => { const P = document.querySelector('.bench .panels'), out = []; if (P.scrollTop > 2) out.push(`${k} ${id} opens at ${P.scrollTop}`);
        for (const r of P.querySelectorAll('.crow.smOpen[data-smn]:not(.smLn)')) { const l = [...r.querySelectorAll('.crBody .lt')].find(e => e.offsetHeight); if (l && l.textContent.trim() === r.dataset.smn) out.push(`${k} ${id} says ${r.dataset.smn} twice`); } return out; }, [k, id])); } }
  assert.deepEqual(bad, []); await end(p);
});

test('phone: Play is whole on the art and beside the drawer, and Motion always has a way out', { timeout: 120000 }, async () => {
  const p = await app('phone'), play = () => p.evaluate(() => { const r = document.querySelector('.sigPill').getBoundingClientRect(), at = y => document.elementFromPoint(r.left + r.width / 2, y)?.closest('.sigPill'); return !!at(r.top + 3) && !!at(r.bottom - 3); });
  for (const k of ['glyphs', 'score', 'formula', 'aurora']) { await begin(p, k); assert.ok(await play(), k + ' on the art');
    await p.locator('.smMo').tap(); await p.locator('#smMore button', { hasText: 'Motion' }).tap(); await wait(p, 1300); assert.ok(await play(), k + ' beside the drawer');
    const H = p.locator('.smH'); assert.ok(await H.locator('.smAll').isVisible(), k + ' has All controls'); assert.equal(await H.locator('h2').textContent(), /formula|aurora/.test(k) ? 'Motion' : 'Effects');
    await p.locator('.smDn:visible,#smBar .smGo:visible').first().tap(); await wait(p, 1300); assert.equal(await p.evaluate(() => __SM.view), 'art'); assert.ok(await play(), k + ' back on the art'); }
  await end(p);
});

for (const size of Object.keys(SIZES)) test(`${size}: Export opens over everything and leaves the rest of the screen as it was`, async () => {
  const p = await app(size); await begin(p, 'score'); const low = () => p.evaluate(() => getComputedStyle(document.querySelector('#smBar')).visibility), b = await low();
  await p.locator('.smX1').click(); await wait(p, 500); assert.equal(await low(), b);
  assert.ok(await p.evaluate(() => [...document.querySelectorAll('.stDrop .stRow')].filter(e => e.offsetHeight).every(e => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); })));
  await p.keyboard.press('Escape'); await wait(p, 400); assert.equal(await p.locator('.stDrop.on').count(), 0); await end(p);
});

for (const size of Object.keys(SIZES)) test(`${size}: a piece that could not be stored is never called kept`, async () => {
  const p = await app(size); await begin(p, 'glyphs'); await p.evaluate(() => { const P = IDBObjectStore.prototype; window.__put = [P.put, P.add]; P.put = P.add = () => { throw new DOMException('full', 'QuotaExceededError'); }; window.__said = []; new MutationObserver(() => { const n = document.querySelector('#smNote'); if (n.classList.contains('on')) __said.push(n.textContent); }).observe(document.querySelector('#smNote'), { attributes: true }); });
  await p.locator('.smC').click(); await wait(p, 2200); assert.deepEqual(await p.evaluate(() => __said), []); assert.match(await p.locator('#uwAlert').textContent(), /Not added to your Collection/); assert.equal(await p.locator('.smC').textContent(), 'Collect');
  await p.evaluate(() => { [IDBObjectStore.prototype.put, IDBObjectStore.prototype.add] = __put; }); await p.locator('#uwAlert button').click(); await p.locator('.smC').click(); await wait(p, 2200); assert.match((await p.evaluate(() => __said)).join(), /Kept in your Collection/); assert.equal(await p.locator('.smC').textContent(), 'Collected'); await p.context().close();
});

test('While choosing, nothing underneath can be reached; while editing, every button and value has a name that says its value', async () => {
  const p = await app('mac'); const under = () => p.evaluate(() => ['.studio', '#smHead', '#smBar'].map(q => document.querySelector(q).inert)); assert.deepEqual(await under(), [true, true, true]);
  await begin(p, 'glyphs'); assert.deepEqual(await under(), [false, false, false]); await sec(p, 'type');
  const bad = await p.evaluate(() => [...document.querySelectorAll('.bench .panels b[role=button],#smHead button,.bench .panels button')].filter(e => e.offsetHeight).filter(e => { const n = (e.getAttribute('aria-labelledby') || '').split(' ').filter(Boolean).map(i => { const q = document.getElementById(i); return q ? q.getAttribute('aria-label') || q.textContent : ''; }).join(' ') || e.getAttribute('aria-label') || e.textContent; return !n.trim() || e.matches('b') && !n.includes(e.textContent.trim()); }).map(e => e.outerHTML.slice(0, 120))); assert.deepEqual(bad, []);
  await p.evaluate(() => __SM.go('mediums')); assert.deepEqual(await under(), [true, true, true]); await end(p);
});

test('a held slider never moves under the finger: what its value brings waits until it lets go', { timeout: 120000 }, async () => {
  const p = await app('mac'); await p.setViewportSize({ width: 1440, height: 1500 });
  for (const [k, sec, row] of [['contours', 'water', 'kr_ctSea'], ['glyphs', 'type', 'gbig']]) {
    await begin(p, k); await p.evaluate(s => __SM.go('sec', s), sec); await wait(p, 900);
    const look = () => p.evaluate(r => { const t = [...document.querySelectorAll(`.crow[data-row=${r}] .tuner`)].find(e => e.offsetWidth), b = t.closest('.crows'); const q = t.getBoundingClientRect(); return { x: q.left, y: q.top + q.height / 2, w: q.width, n: [...b.querySelectorAll('.grp,.tuner,.chips')].filter(e => e.getClientRects().length).length }; }, row);
    const a = await look(); await p.mouse.move(a.x + 3, a.y); await p.mouse.down(); await p.mouse.move(a.x + a.w * .7, a.y, { steps: 4 }); await wait(p, 600); const b = await look(); assert.deepEqual(b, a, k + ' while held');
    await p.mouse.up(); await wait(p, 600); assert.ok((await look()).n > a.n, k + ' shows the rest once let go'); assert.equal(await p.evaluate(() => document.querySelectorAll('.smH0,.smH1').length), 0); }
  await end(p);
});

test('what cannot be used now says why, and one tap brings it back with its settings', { timeout: 120000 }, async () => {
  const p = await app('mac');
  for (const [k, sec, ch, key, name, back] of [['burst', 'sources', { bxPat: 'waves' }, 'bxPat', 'Sources', 'rays'], ['city', 'skyline', { cyLay: 'abstract' }, 'cyLay', 'No buildings', 'grid'], ['diagram', 'connections', { dgLay: 'tree' }, 'dgLay', 'How many connections', 'network']]) {
    await begin(p, k); await p.evaluate(ch => { Object.assign(__T.S, ch); __T.sync(); __T.req(); __T.record(); }, ch); await p.evaluate(s => __SM.go('sec', s), sec); await wait(p, 900);
    const no = p.locator('.smNo:visible', { hasText: name }).first(); assert.ok(await no.isVisible(), k + ' says why'); const was = await p.evaluate(() => JSON.stringify([__T.S.bxSrc, __T.S.cyElev, __T.S.dgN]));
    await no.locator('.smFx').click(); await wait(p, 900); assert.equal(await p.evaluate(q => __T.S[q], key), back, k); assert.ok(!await p.locator('.smNo:visible', { hasText: name }).count(), k + ' is back'); assert.equal(await p.evaluate(() => JSON.stringify([__T.S.bxSrc, __T.S.cyElev, __T.S.dgN])), was, k + ' kept its values'); }
  await end(p);
});

for (const size of Object.keys(SIZES)) test(`${size}: a section that goes on below says so, and stops saying it at its end`, async () => {
  const p = await app(size); if (size === 'mac') await p.setViewportSize({ width: 1280, height: 640 }); await begin(p, 'formula', 'fs11'); await p.evaluate(() => __SM.go('sec', 'shape')); await wait(p, 2200);
  const see = () => p.evaluate(() => { const b = document.querySelector('#smBelow'), P = document.querySelector('.bench .panels'), n = document.querySelector('.fkH b').getBoundingClientRect(), r = b.getBoundingClientRect(); return { on: !b.hidden && !!b.textContent, y: P.scrollTop, number: n.bottom < (b.hidden ? innerHeight : r.top) || b.textContent === document.querySelector('.fkH b').textContent, in: r.bottom <= innerHeight + 1 }; });
  const a = await see(); assert.ok(a.on && a.in && a.number, 'the number under the equation is in sight or named ' + JSON.stringify(a)); await p.locator('#smBelow').click(); await wait(p, 900); assert.ok((await see()).y > a.y + 60);
  await p.evaluate(() => { document.querySelector('.bench .panels').scrollTop = 1e5; }); await wait(p, 700); assert.equal((await see()).on, false); await end(p);
});

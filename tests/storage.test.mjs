// Data integrity: confirmed saves, migration from localStorage, failure behaviour and reopening.
// Every test uses a fresh browser profile. "Reopen" means a new page in the same profile.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { chromium } from 'playwright-core';
import { BUILD, needBuild, serve, launch, launchOpts, open, oldStudio } from './helpers.mjs';

needBuild();
/* the last release before the storage change, straight from git history */
const v117 = () => { const f = path.join(BUILD, 'v117.html'); if (fs.existsSync(f) && fs.statSync(f).size > 1e6) return true; try { fs.writeFileSync(f, execSync('git show e198b47404cb3d723ed24ecc6bf0c23f3ced4243:index.html', { cwd: path.join(BUILD, '..'), maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] })); return true; } catch (_) { return false; } };
const Q = '?keep&nosplash';
let srv, br;
test.before(async () => { srv = await serve(); br = await launch(); });
test.after(async () => { await br.close(); await srv.close(); });

const settle = page => page.evaluate(() => UWStore.ready.then(() => UWStore.flush()).then(() => new Promise(r => setTimeout(r, 50))));
const app = async (ctx, file = 'test.html') => { const p = await open(ctx, srv.origin, file, { query: Q }); if (file !== 'v117.html') await settle(p); return p; };
/** Change the artwork, press the real Collect control and wait for the app's own verdict. */
const collect = (page, seed) => page.evaluate(seed => new Promise(res => {
  const T = window.__T; T.S.seed = seed; T.sync(); T.req();
  const t = setTimeout(() => res({ timeout: true }), 8000);
  addEventListener('uw:collect', e => { clearTimeout(t); res(e.detail); }, { once: true });
  setTimeout(() => document.getElementById('saveFav').click(), 120);
}), seed);
const shown = page => page.evaluate(() => ({ cards: document.querySelectorAll('#favs .fav').length, badge: (document.getElementById('albumBadge').textContent || '').trim(), state: UWStore.state.pieces.length, mode: UWStore.state.mode, alert: (document.querySelector('#uwAlert.on') || {}).textContent || '' }));
const idbAll = (page, store) => page.evaluate(store => new Promise((res, rej) => { const r = indexedDB.open('un3'); r.onsuccess = () => { const d = r.result; if (!d.objectStoreNames.contains(store)) { d.close(); return res(null); } const q = d.transaction(store).objectStore(store).getAll(); q.onsuccess = () => { d.close(); res(q.result); }; q.onerror = () => rej(q.error); }; r.onerror = () => rej(r.error); }), store);
const ls = (page, k) => page.evaluate(k => localStorage.getItem(k), k);
const fresh = () => br.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2 });

/* legacy data in the exact shapes v117 wrote */
const legacy = (n, nh) => {
  const settings = i => ({ seed: (0x100000 + i).toString(16), kind: 'glyphs', palette: 'ember', scripts: ['latin'], cell: 14, font: 'clean' });
  const favs = Array.from({ length: n }, (_, i) => ({ id: 'f' + i.toString(36) + 'x', name: 'Piece ' + i, created: 1765000000000 - i * 1000, thumb: 'data:image/jpeg;base64,' + 'A'.repeat(400), settings: settings(i) }));
  const pals = [{ id: 'p1abc', type: 'palette', name: 'Mine', created: 1765000000001, pal: { bg: '#101010', s: ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#00ffff'], a: '#ffffff' } },
    /* a palette this build's validator rejects (3 colours): it must be carried across and kept, never dropped */
    { id: 'p2odd', type: 'palette', name: 'Odd', created: 1765000000000, pal: { bg: '#101010', s: ['#ff0000', '#00ff00', '#0000ff'], a: '#ffffff' } }];
  const ways = [{ id: 'w1', n: 'Way one', by: '', kind: 'glyphs', pal: {}, map: {}, edge: {}, img: '', t: 1765000000002 }];
  const hist = Array.from({ length: nh }, (_, i) => settings(1000 + i));
  const meta = hist.map((_, i) => ({ t: 1765000000000 + i, p: i - 1, pr: '', sur: 0 }));
  return { 'glyphloom-favs': JSON.stringify(favs), 'glyphloom-pals': JSON.stringify(pals), uwColourways: JSON.stringify(ways), 'glyphloom-hist': JSON.stringify({ hist, hi: nh - 2 }), 'glyphloom-histmeta': JSON.stringify(meta) };
};
const seedLS = async (ctx, data) => { const p = await ctx.newPage(); await p.goto(srv.origin + '/manifest.webmanifest'); await p.evaluate(d => { for (const k in d) localStorage.setItem(k, d[k]); }, data); await p.close(); };

test('a collected piece is confirmed, stored as its own record, and there after reopening', { timeout: 120000 }, async () => {
  const ctx = await fresh(); let page = await app(ctx);
  assert.equal((await shown(page)).mode, 'idb');
  const r = await collect(page, 'aa0001'); assert.equal(r.ok, true, 'the app reports success');
  const rows = await idbAll(page, 'pieces'); assert.equal(rows.length, 1); assert.equal(rows[0].settings.seed, 'aa0001'); assert.equal(rows[0]._v, 1); assert.ok(rows[0]._sum);
  assert.equal(await ls(page, 'glyphloom-favs'), null, 'no new data goes to the old localStorage key');
  await page.close(); page = await app(ctx);
  const s = await shown(page); assert.equal(s.cards, 1); assert.equal(s.badge, '1'); assert.deepEqual(page.errors, []);
  await ctx.close();
});

test('migration copies everything, verifies it, retires only history, and survives reopening', { timeout: 120000 }, async () => {
  const ctx = await fresh(), data = legacy(40, 120); await seedLS(ctx, data);
  let page = await app(ctx);
  const s = await shown(page); assert.equal(s.mode, 'idb'); assert.equal(s.cards, 40, 'all 40 pieces show');
  const rows = await idbAll(page, 'pieces'), src = JSON.parse(data['glyphloom-favs']);
  assert.deepEqual(rows.map(r => r.id).sort(), src.map(r => r.id).sort());
  for (const f of src) { const r = rows.find(x => x.id === f.id); for (const k of Object.keys(f)) assert.deepEqual(r[k], f[k], 'field ' + k + ' of ' + f.id + ' is unchanged'); }
  assert.equal((await idbAll(page, 'palettes')).length, 2, 'both palettes are stored, including the one this build cannot use'); assert.equal((await idbAll(page, 'colourways')).length, 1);
  const h = (await idbAll(page, 'history')).sort((a, b) => a.q - b.q); assert.ok(h.length >= 120 && h.length <= 123, 'stored steps: ' + h.length);
  assert.deepEqual(h.slice(0, 120).map(e => e.s), JSON.parse(data['glyphloom-hist']).hist, 'all 120 legacy steps, in order, unchanged');
  const hs = await page.evaluate(() => ({ n: __T.hist.length, hi: __T.hi, first: __T.hist[0].seed, cur: __T.hist[__T.hi].seed }));
  const hsrc = JSON.parse(data['glyphloom-hist']);
  /* the app records the opening state as one more step when it differs from the stored current step */
  assert.ok(hs.n >= 120 && hs.n <= 123); assert.equal(hs.first, hsrc.hist[0].seed);
  assert.equal(await ls(page, 'glyphloom-hist'), null, 'legacy history is retired after verification');
  assert.equal(await ls(page, 'glyphloom-histmeta'), null);
  assert.equal(await ls(page, 'glyphloom-favs'), data['glyphloom-favs'], 'the legacy Collection copy is left untouched');
  const order = await page.evaluate(() => [...document.querySelectorAll('#favs .fav input')].map(i => i.value)); assert.deepEqual(order.slice(0, 3), ['Piece 0', 'Piece 1', 'Piece 2'], 'newest first, as before');
  /* delete one, reopen: it must not come back from the frozen legacy copy */
  await page.evaluate(async () => { const f = UWStore.state.pieces[5]; window.__gone = f.id; await UWStore.del('pieces', f.id); });
  const gone = await page.evaluate(() => window.__gone);
  await page.close(); page = await app(ctx);
  const s2 = await shown(page); assert.equal(s2.cards, 39); assert.ok(!(await idbAll(page, 'pieces')).some(r => r.id === gone));
  assert.equal((await idbAll(page, 'history')).length >= 120, true); assert.equal((await idbAll(page, 'palettes')).length, 2, 'still both palettes after reopening'); assert.deepEqual(page.errors, []);
  await ctx.close();
});

test('upgrade from the real v117 build keeps what its own Collect button saved', { timeout: 120000 }, async t => {
  if (!v117()) { t.skip('commit e198b47 (v117) is not in this checkout, so the real upgrade path was NOT tested in this run'); return; }
  const ctx = await fresh(); let page = await app(ctx, 'v117.html');
  await page.waitForTimeout(800);
  for (const seed of ['b00001', 'b00002', 'b00003']) { await page.evaluate(seed => { /* v117 has no test hook: drive the real controls */ const el = document.getElementById('seed') || document.querySelector('[data-k=seed] input'); window.__seed = seed; }, seed); await page.evaluate(() => document.getElementById('surprise') && 0); await page.evaluate(() => { const b = document.querySelector('#dice,#newSeed,.seedrow .round'); if (b) b.click(); }); await page.waitForTimeout(250); await page.evaluate(() => document.getElementById('saveFav').click()); await page.waitForTimeout(400); }
  const before = JSON.parse(await ls(page, 'glyphloom-favs') || '[]'); assert.ok(before.length >= 1, 'v117 saved at least one piece to localStorage');
  const histBefore = JSON.parse(await ls(page, 'glyphloom-hist') || '{"hist":[]}').hist.length;
  await page.close(); page = await app(ctx);
  const s = await shown(page); assert.equal(s.cards, before.length);
  const rows = await idbAll(page, 'pieces'); for (const f of before) { const r = rows.find(x => x.id === f.id); assert.ok(r, f.id + ' migrated'); assert.deepEqual(r.settings, f.settings); assert.equal(r.thumb, f.thumb); assert.equal(r.name, f.name); }
  const hn = await page.evaluate(() => __T.hist.length); assert.ok(hn >= histBefore, 'undo history came across (' + histBefore + ' -> ' + hn + ')');
  assert.deepEqual(page.errors, []); await ctx.close();
});

test('storage full (IndexedDB): the save is refused out loud and earlier work is intact', { timeout: 240000 }, async t => {
  /* A real QuotaExceededError needs a really small disk: the browser profile lives on a 48 MB tmpfs. */
  const dir = '/tmp/uw-tinyfs-' + process.pid; fs.mkdirSync(dir, { recursive: true });
  const sh = c => { try { execSync(c, { stdio: 'ignore' }); return true; } catch (_) { return false; } };
  if (!sh(`mount -t tmpfs -o size=48m tmpfs ${dir}`) && !sh(`sudo -n mount -t tmpfs -o size=48m tmpfs ${dir}`)) { t.skip('cannot mount a small tmpfs here, so storage exhaustion was NOT tested in this run'); return; }
  const ctx = await chromium.launchPersistentContext(dir + '/p', { ...launchOpts(), viewport: { width: 402, height: 874 } });
  try {
    let page = await app(ctx);
    assert.equal((await collect(page, 'cc0001')).ok, true);
    /* another database on the same site eats the space, down to the last kilobyte */
    const filled = await page.evaluate(() => new Promise(res => { const r = indexedDB.open('filler', 1); r.onupgradeneeded = () => r.result.createObjectStore('x', { autoIncrement: true }); r.onsuccess = async () => { const d = r.result; let n = 0; const junk = k => Array.from({ length: k }, () => String.fromCharCode(33 + Math.random() * 90 | 0)).join(''); for (const size of [400000, 20000, 1000]) { for (let i = 0; i < 400; i++) { const ok = await new Promise(r2 => { let t; try { t = d.transaction('x', 'readwrite'); t.objectStore('x').add(junk(size)); } catch (_) { return r2(false); } t.oncomplete = () => r2(true); t.onabort = () => r2(false); }); if (!ok) break; n += size; } } d.close(); res(n); }; }));
    assert.ok(filled > 5e6, 'the disk filled up (' + filled + ' bytes written)');
    const r = await collect(page, 'cc0002'); assert.equal(r.ok, false, 'the app reports failure');
    const s = await shown(page); assert.equal(s.cards, 1, 'the failed piece is not listed as collected'); assert.match(s.alert, /Not added to your Collection/); assert.match(s.alert, /full/);
    /* editing goes on: undo history gives way, nothing throws, the Collection is untouched */
    await page.evaluate(() => { for (let i = 0; i < 8; i++) { __T.S.seed = 'cc10' + i.toString().padStart(2, '0'); __T.record(); } }); await settle(page);
    assert.deepEqual(page.errors, []); assert.equal((await idbAll(page, 'pieces')).length, 1);
    await page.evaluate(() => new Promise(res => { const r = indexedDB.deleteDatabase('filler'); r.onsuccess = r.onerror = r.onblocked = () => res(); }));
    const again = await collect(page, 'cc0002'); assert.equal(again.ok, true, 'works again once there is room');
    await page.close(); page = await app(ctx);
    const rows = await idbAll(page, 'pieces'); assert.deepEqual(rows.map(r => r.settings.seed).sort(), ['cc0001', 'cc0002']);
  } finally { await ctx.close(); sh(`umount ${dir}`) || sh(`sudo -n umount ${dir}`); }
});

test('IndexedDB unavailable: falls back to localStorage, still honest when that fills up', { timeout: 120000 }, async () => {
  const ctx = await fresh(); await ctx.addInitScript(() => { Object.defineProperty(window, 'indexedDB', { get() { return undefined; } }); });
  await seedLS(ctx, legacy(3, 10));
  let page = await app(ctx); let s = await shown(page); assert.equal(s.mode, 'ls'); assert.equal(s.cards, 3);
  assert.equal((await collect(page, 'dd0001')).ok, true); assert.equal(JSON.parse(await ls(page, 'glyphloom-favs')).length, 4);
  /* fill localStorage to the brim */
  await page.evaluate(() => { let chunk = 'x'.repeat(1 << 20), i = 0; try { for (;;) localStorage.setItem('fill' + (i++), chunk); } catch (_) {} chunk = 'x'.repeat(1 << 10); try { for (;;) localStorage.setItem('fill' + (i++), chunk); } catch (_) {} });
  const r = await collect(page, 'dd0002'); assert.equal(r.ok, false);
  s = await shown(page); assert.equal(s.cards, 4); assert.match(s.alert, /not being saved|Not added/);
  await page.close(); page = await app(ctx); s = await shown(page); assert.equal(s.cards, 4, 'nothing that was confirmed is lost'); assert.deepEqual(page.errors, []);
  await ctx.close();
});

test('a mild notice never takes the place of "not saved"', async () => {
  const ctx = await fresh(); await ctx.addInitScript(() => { let U; window.__on = {}; Object.defineProperty(window, 'UWStore', { configurable: true, get: () => U, set(v) { const on = v.on; U = { ...v, get state() { return v.state; }, get health() { return v.health; }, on(e, f) { (window.__on[e] = window.__on[e] || []).push(f); return on(e, f); } }; } }); });
  const page = await app(ctx), say = () => page.evaluate(() => (document.querySelector('#uwAlert.on') || {}).textContent || ''), shed = () => page.evaluate(async () => { for (const f of window.__on['history-shed']) f(); await new Promise(r => setTimeout(r, 100)); });
  await page.evaluate(async () => { dispatchEvent(new CustomEvent('uw:savefail', { detail: { what: 'piece', code: 'quota' } })); await new Promise(r => setTimeout(r, 100)); });
  await shed(); assert.match(await say(), /Not added to your Collection/);
  await page.click('#uwAlert button'); await shed(); assert.match(await say(), /Older undo steps/, 'once read, the next notice can show');
  await ctx.close();
});

test('corrupted records: the app starts, shows what is readable and keeps the rest aside', { timeout: 120000 }, async () => {
  const ctx = await fresh(), data = legacy(4, 6);
  data['glyphloom-rows'] = '{not json'; data['glyphloom-svrows'] = '{"a":1}'; data.glyphloom = '{"seed":"abc",,,'; data['glyphloom-typemem'] = 'nope';
  const favs = JSON.parse(data['glyphloom-favs']); favs[1] = { id: 'broken', name: 'no settings' }; favs[2] = null; data['glyphloom-favs'] = JSON.stringify(favs); data.uwColourways = '[[[';
  await seedLS(ctx, data);
  let page = await app(ctx); let s = await shown(page);
  assert.deepEqual(page.errors, [], 'no startup error'); assert.equal(s.cards, 2, 'the two readable pieces show');
  assert.equal(await ls(page, 'un3-broken-glyphloom-rows'), '{not json'); assert.equal(await ls(page, 'un3-broken-glyphloom'), '{"seed":"abc",,,'); assert.equal(await ls(page, 'uwColourways'), '[[[', 'unreadable legacy data is not deleted');
  const q = await idbAll(page, 'quarantine'); assert.ok(q.length >= 3, 'unreadable items are kept aside (' + q.length + ')');
  /* damage inside the durable store: a record with the wrong shape and one whose content changed under its checksum */
  await page.evaluate(() => new Promise(res => { const r = indexedDB.open('un3'); r.onsuccess = () => { const d = r.result, t = d.transaction('pieces', 'readwrite'), st = t.objectStore('pieces'); st.put({ id: 'zz-bad', settings: 'oops' }); st.getAll().onsuccess = e => { const x = e.target.result.find(r => r._sum && r.settings && r.settings.seed); x.name = 'changed behind its back'; st.put(x); }; t.oncomplete = () => { d.close(); res(); }; }; }));
  await page.close(); page = await app(ctx); s = await shown(page);
  assert.deepEqual(page.errors, []); assert.equal(s.cards, 2, 'still two usable pieces');
  const issues = await page.evaluate(() => UWStore.health.issues.map(i => i.why)); assert.ok(issues.includes('shape')); assert.ok(issues.includes('checksum'));
  assert.ok((await idbAll(page, 'quarantine')).some(r => r.raw && r.raw.id === 'zz-bad')); await ctx.close();
});

test('interrupted writes: killing the page mid-save never leaves a half-written piece', { timeout: 120000 }, async () => {
  const ctx = await fresh(); let page = await app(ctx);
  assert.equal((await collect(page, 'ee0001')).ok, true);
  for (let round = 0; round < 6; round++) {
    await page.evaluate(n => { const big = 'data:image/jpeg;base64,' + 'B'.repeat(300000); for (let i = 0; i < 40; i++) UWStore.put('pieces', { id: 'k' + n + '-' + i, name: 'k', created: Date.now() + i, thumb: big, settings: { seed: 'e' + n + i, kind: 'glyphs' } }).catch(() => {}); }, round);
    await page.waitForTimeout(round * 7); /* kill at a different moment each round */
    const cdp = await ctx.newCDPSession(page), dead = page.waitForEvent('crash', { timeout: 5000 }).catch(() => {}); cdp.send('Page.crash').catch(() => {}); await dead; page.close().catch(() => {});
    page = await app(ctx);
    const rows = await idbAll(page, 'pieces'); const sums = await page.evaluate(rows => rows.map(r => UWStore._sumOf(r) === r._sum), rows);
    assert.ok(rows.some(r => r.settings.seed === 'ee0001'), 'the confirmed piece is still there');
    assert.ok(sums.every(Boolean), 'every stored piece is whole (round ' + round + ', ' + rows.length + ' pieces)');
    assert.equal((await shown(page)).cards, rows.length); assert.deepEqual(page.errors, []);
  }
  await ctx.close();
});

test('undo history is saved step by step and comes back after reopening', { timeout: 120000 }, async () => {
  const ctx = await fresh(); let page = await app(ctx);
  const n0 = await page.evaluate(() => __T.hist.length);
  for (let i = 0; i < 12; i++) await page.evaluate(i => { __T.S.seed = 'f000' + i.toString(16).padStart(2, '0'); __T.sync(); __T.req(); __T.record(); }, i);
  await page.evaluate(() => { document.getElementById('back').click(); document.getElementById('back').click(); });
  await settle(page); const a = await page.evaluate(() => ({ n: __T.hist.length, hi: __T.hi, cur: __T.S.seed }));
  assert.equal(a.n, n0 + 12); assert.equal(a.cur, 'f00009');
  await page.close(); page = await app(ctx);
  const b = await page.evaluate(() => ({ n: __T.hist.length, hi: __T.hi, cur: __T.S.seed, at: __T.hist[__T.hi].seed, seeds: __T.hist.map(h => h.seed) }));
  assert.equal(b.cur, 'f00009', 'the artwork reopens where it was left'); assert.equal(b.at, 'f00009');
  assert.deepEqual(b.seeds.slice(0, a.n), [...Array(a.n).keys()].map(i => i < n0 ? b.seeds[i] : 'f000' + (i - n0).toString(16).padStart(2, '0')), 'every step is back, in order');
  /* KNOWN, older than this work (v117 does the same): reopening after an undo records the opening state as a new
     step, because startup fills in default settings the stored step does not carry. So one extra step is accepted here. */
  assert.ok(b.n === a.n || b.n === a.n + 1, 'steps after reopening: ' + b.n + ' (was ' + a.n + ')');
  assert.equal(await ls(page, 'glyphloom-hist'), null, 'history no longer fills localStorage');
  /* the 300-step cap holds in storage too */
  await page.evaluate(() => { for (let i = 0; i < 320; i++) { __T.S.seed = (0x200000 + i).toString(16); __T.record(); } }); await settle(page);
  assert.equal(await page.evaluate(() => __T.hist.length), 300); assert.equal((await idbAll(page, 'history')).length, 300);
  await ctx.close();
});

test('a database from a newer version is left alone', { timeout: 120000 }, async () => {
  const ctx = await fresh(); const p0 = await ctx.newPage(); await p0.goto(srv.origin + '/manifest.webmanifest');
  await p0.evaluate(() => new Promise(res => { const r = indexedDB.open('un3', 7); r.onupgradeneeded = () => { r.result.createObjectStore('pieces', { keyPath: 'id' }).put({ id: 'future', settings: { seed: 'ffffff' }, shape: 'unknown' }); }; r.onsuccess = () => { r.result.close(); res(); }; })); await p0.close();
  const page = await app(ctx); const s = await shown(page); assert.equal(s.mode, 'newer'); assert.match(s.alert, /newer/);
  const r = await collect(page, 'aa0009'); assert.equal(r.ok, false); assert.deepEqual(page.errors, []);
  const v = await page.evaluate(() => new Promise(res => { const r = indexedDB.open('un3'); r.onsuccess = () => { const d = r.result, v = d.version; const q = d.transaction('pieces').objectStore('pieces').getAll(); q.onsuccess = () => { d.close(); res({ v, n: q.result.length }); }; }; }));
  assert.deepEqual(v, { v: 7, n: 1 }, 'the newer database is untouched'); await ctx.close();
});

test('backup and restore: a round trip brings everything back and never deletes', { timeout: 120000 }, async () => {
  const ctx = await fresh(); await seedLS(ctx, legacy(12, 4)); let page = await app(ctx);
  const body = await page.evaluate(() => UWStore.exportData()); assert.equal(body.format, 'un3-backup'); assert.equal(body.schema, 1); assert.deepEqual(body.counts, { pieces: 12, palettes: 2, colourways: 1, studio: 0 });
  const text = JSON.stringify(body); await ctx.close();
  /* a different device: one piece of its own, one that conflicts with the backup */
  const ctx2 = await fresh(); page = await app(ctx2); assert.equal((await collect(page, 'ab0001')).ok, true);
  await page.evaluate(b => UWStore.put('pieces', { ...b.data.pieces[0], name: 'Edited here' }), body);
  const plan = await page.evaluate(async t => { const p = await UWStore.inspectBackup(t); return { fresh: p.fresh, same: p.same, conflict: p.conflict, total: p.total, damaged: p.damaged }; }, text);
  assert.deepEqual(plan, { fresh: 15, same: 0, conflict: 1, total: 16, damaged: false }, 'with the piece that was on the canvas (v134)');
  const res = await page.evaluate(async t => { const r = await UWStore.importData(t); window.__uwData.refresh(); return r; }, text);
  assert.equal(res.added, 15); assert.equal(res.copied, 1); assert.equal(res.failed, 0);
  const s = await shown(page); assert.equal(s.cards, 15, 'own piece + edited piece + 11 new + 1 restored copy + 1 from the canvas');
  const names = await page.evaluate(() => UWStore.state.pieces.map(p => p.name)); assert.ok(names.includes('Edited here'), 'the local edit was not overwritten'); assert.ok(names.some(n => /\(restored\)$/.test(n)));
  assert.equal((await page.evaluate(async t => (await UWStore.inspectBackup(t)).fresh, text)), 0, 'restoring twice adds nothing');
  for (const bad of ['not json', '{"format":"other"}', JSON.stringify({ ...body, schema: 99 })]) assert.equal(await page.evaluate(async t => { try { await UWStore.inspectBackup(t); return 'accepted'; } catch (e) { return 'refused'; } }, bad), 'refused');
  const tampered = JSON.parse(text); tampered.data.pieces[3].name = 'tampered'; assert.equal(await page.evaluate(async t => (await UWStore.inspectBackup(t)).damaged, JSON.stringify(tampered)), true, 'a changed file is flagged');
  await page.close(); page = await app(ctx2); assert.equal((await shown(page)).cards, 15, 'restored pieces are there after reopening'); assert.deepEqual(page.errors, []);
  await ctx2.close();
});

test('Settings shows Your work, and Back up produces a readable file', { timeout: 120000 }, async () => {
  const ctx = await br.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, acceptDownloads: true }); await seedLS(ctx, legacy(5, 4));
  const page = await app(ctx); await page.evaluate(() => window.__uwStoreUI.build());
  const txt = await page.evaluate(() => document.querySelector('#moreSheet .uwWork').textContent); assert.match(txt, /5 pieces, 2 palettes, 1 colour set saved on this device/); assert.match(txt, /Never backed up/);
  await page.evaluate(() => document.body.classList.add('sheet-more'));
  const [dl] = await Promise.all([page.waitForEvent('download'), page.evaluate(() => document.querySelector('.uwWork .uwBtn.pri').click())]);
  const file = path.join(BUILD, 'dl-backup.json'); await dl.saveAs(file); const body = JSON.parse(fs.readFileSync(file, 'utf8')); fs.unlinkSync(file);
  assert.match(dl.suggestedFilename(), /^un3-backup-\d{4}-\d\d-\d\d\.json$/); assert.equal(body.counts.pieces, 5); assert.equal(body.data.pieces.length, 6, 'and the piece on the canvas (v134)');
  await page.waitForFunction(() => /Last backup/.test(document.querySelector('#moreSheet .uwWork').textContent)); await ctx.close();
});

test('Studio pieces are in the backup file and come back, with the words written for their posts', { timeout: 120000 }, async () => {
  const open_ = async ctx => { const p = await app(ctx); await p.evaluate(() => window.__uwStoreUI.build()); return p; }, items = p => p.evaluate(() => UWST.items().map(i => ({ id: i.id, m: i.m, s: i.s })));
  const ctx = await br.newContext({ viewport: { width: 402, height: 874 }, acceptDownloads: true }); let page = await open_(ctx);
  for (const k of ['aur1', 'flow3']) { await page.evaluate(k => document.querySelector(`#presets .chip[data-k="${k}"]`).click(), k); await page.waitForTimeout(700); await oldStudio(page); }
  const was = await items(page); assert.equal(was.length, 2);
  await page.evaluate(id => localStorage.setItem('uwStudioKit', JSON.stringify({ [id]: { n: 0, cn: 0, title: 'My title', cap: 'My caption', tags: '#mine' } })), was[0].id);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.evaluate(() => document.querySelector('.uwWork .uwBtn.pri').click())]);
  const file = path.join(BUILD, 'dl-studio.json'); await dl.saveAs(file); assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).data.studio.length, 2);
  await page.waitForFunction(() => /2 Studio pieces/.test(document.querySelector('.uwWork .uwBox').textContent)); await ctx.close();
  /* another device, with a Studio piece of its own */
  const ctx2 = await br.newContext({ viewport: { width: 402, height: 874 } }); page = await open_(ctx2); await oldStudio(page); const own = (await items(page))[0];
  const restore = async () => { await page.setInputFiles('.uwWork input[type=file]', file); await page.waitForFunction(() => /This backup/.test(document.querySelector('.uwWork .uwBox').textContent)); return page.evaluate(() => document.querySelector('.uwWork .uwBox').textContent); };
  assert.match(await restore(), /3 items will be added/); await page.evaluate(() => [...document.querySelectorAll('.uwWork .uwBox button')].find(b => b.textContent === 'Restore').click());
  await page.waitForFunction(() => /Restored 3 items/.test(document.querySelector('.uwWork .uwBox').textContent)); await page.close();
  page = await open_(ctx2); const now = await items(page); assert.equal(now.length, 3); for (const x of [...was, own]) assert.deepEqual(now.find(n => n.id === x.id), x);
  assert.equal(await page.evaluate(id => JSON.parse(localStorage.getItem('uwStudioKit'))[id].cap, was[0].id), 'My caption');
  await page.evaluate(() => { const d = indexedDB.open('uwStudio'); return new Promise(r => { d.onsuccess = () => { const s = d.result.transaction('items', 'readwrite').objectStore('items'); s.getAll().onsuccess = e => { for (const i of e.target.result) s.put({ ...i, seen: true }); }; s.transaction.oncomplete = () => { d.result.close(); r(); }; }; }); });
  assert.match(await restore(), /There is nothing to add/, 'restoring twice adds nothing, also after a piece was looked at');
  assert.deepEqual(page.errors, []); fs.unlinkSync(file); await ctx2.close();
});

test('Pieces kept in Studio before it left the app can be added to the Collection, once, and the originals stay', { timeout: 120000 }, async () => {
  const ctx = await br.newContext({ viewport: { width: 402, height: 874 } }); let page = await app(ctx); const old = () => page.evaluate(() => { const o = document.querySelector('.uwOld'); return o.hidden ? '' : o.textContent; });
  await page.evaluate(() => __uwStoreUI.build()); await page.waitForTimeout(300); assert.equal(await old(), '', 'nobody else hears about it');
  await page.evaluate(() => { __T.PAL.c_mine = { n: 'Mine', bg: '#101820', s: ['#ff0055', '#ffcc00', '#00ddaa', '#3355ff', '#eeeeee'], a: '#ff8800', custom: true }; });
  for (const k of ['aur1', 'flow3']) { await page.evaluate(k => { __T.presetApply(k); __T.S.kind = __T.PRESETS[k].kind; if (k === 'aur1') Object.assign(__T.S, { palette: 'c_mine', pwBase: 'c_mine' }); __T.sync(); __T.req(); __T.record(); }, k); await page.waitForTimeout(700); await oldStudio(page); }
  const drawn = f => page.evaluate('(' + f + ')()'), studio = `() => UWST.items().map(i => [i.id, UWST.renderTo(i.s, i.palData, 300, 400, 1).toDataURL()]).sort()`;
  await page.close(); page = await app(ctx); await page.evaluate(async () => { await UWST.reload(); __uwStoreUI.build(); }); const was = await drawn(studio); assert.equal(was.length, 2);
  await page.waitForFunction(() => /2 pieces you kept in Studio are still saved/.test(document.querySelector('.uwOld').textContent));
  /* storage refuses: say so, lose nothing */
  await page.evaluate(() => { window.put0 = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError'); }; document.querySelector('.uwOld button').click(); });
  await page.waitForFunction(() => /2 pieces could not be added\. Storage on this device is full/.test(document.querySelector('.uwWork .uwBox').textContent)); await page.evaluate(() => { IDBObjectStore.prototype.put = window.put0; });
  await page.waitForFunction(() => !document.querySelector('.uwOld').hidden && !document.querySelector('.uwOld button').disabled); await page.evaluate(() => document.querySelector('.uwOld button').click());
  await page.waitForFunction(() => /Added 2 pieces to your Collection/.test(document.querySelector('.uwWork .uwBox').textContent)); await page.close();
  page = await app(ctx); await page.evaluate(async () => { await UWST.reload(); __uwStoreUI.build(); }); await page.waitForTimeout(300); assert.equal(await old(), ''); assert.deepEqual(await drawn(studio), was, 'the Studio copies are as they were');
  const got = await page.evaluate(() => UWStore.state.pieces.map(f => [f.id.replace(/^st-/, ''), UWST.renderTo(f.settings, f.palData || f.palBase, 300, 400, 1).toDataURL()]).sort()); assert.deepEqual(got, was, 'and look the same in the Collection');
  assert.equal(await page.evaluate(async () => (await UWST.adopt()).added), 0); assert.deepEqual(page.errors, []); await ctx.close();
});

test('Send to Studio is gone from every place it was in', { timeout: 120000 }, async () => {
  for (const [width, height] of [[402, 874], [1470, 900]]) {
    const ctx = await br.newContext({ viewport: { width, height } }), page = await app(ctx), r = await page.evaluate(async () => {
      __uwStoreUI.build(); UWST.saveMenu(document.querySelector('.dfSave')); const m = [...document.querySelectorAll('.stDrop .stRow b')].map(b => b.textContent); UWST.saveMenu(document.querySelector('.dfSave')); await document.getElementById('saveFav').onclick(); openAlbum(true);
      return [m, document.querySelectorAll('.stSw, .stHost, .stPanel').length, document.getElementById('album').innerText, !!document.querySelector('#album .fav, #album img, #album canvas')]; });
    assert.deepEqual(r[0], ['Save to Photos', 'Export file', 'Export picture only']); assert.equal(r[1], 0); assert.doesNotMatch(r[2], /studio/i); assert.ok(r[3], 'the Collection shows its pieces');
    assert.doesNotMatch(await page.evaluate(() => { const c = document.body.cloneNode(true); c.querySelectorAll('script,style').forEach(e => e.remove()); return c.textContent; }), /to Studio|Part of the Studio/); assert.deepEqual(page.errors, []); await ctx.close();
  }
});

test('wide layout: Collect goes through the naming step and is still confirmed', { timeout: 120000 }, async () => {
  const ctx = await br.newContext({ viewport: { width: 1470, height: 900 }, deviceScaleFactor: 2 }); let page = await app(ctx);
  const r = await page.evaluate(() => new Promise(res => {
    __T.S.seed = 'ad0001'; __T.sync(); __T.req(); const t = setTimeout(() => res({ timeout: true }), 8000);
    addEventListener('uw:collect', e => { clearTimeout(t); res(e.detail); }, { once: true });
    setTimeout(() => { document.querySelector('.dfCollect') ? document.querySelector('.dfCollect').click() : document.getElementById('saveFav').click(); setTimeout(() => { const t = document.getElementById('pTitle'); if (t) { t.value = 'Named on the Mac'; t.dispatchEvent(new Event('input', { bubbles: true })); } const go = document.querySelector('.uwSaveGo'); if (go) go.click(); }, 500); }, 150);
  }));
  assert.equal(r.ok, true, JSON.stringify(r));
  await page.waitForFunction(() => /Added to Collection/.test((document.querySelector('.dfNote.on') || {}).textContent || ''), null, { timeout: 4000 });
  await settle(page); await page.close(); page = await app(ctx);
  const rows = await idbAll(page, 'pieces'); assert.equal(rows.length, 1); assert.equal(rows[0].settings.seed, 'ad0001'); assert.deepEqual(page.errors, []);
  await ctx.close();
});

test('Copy a report: version, device and errors are in it, the message and names are not, and nothing is sent', { timeout: 60000 }, async () => {
  const ctx = await br.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true }); await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: srv.origin });
  const p = await open(ctx, srv.origin), asked = []; p.on('request', r => { if (/^https?:/.test(r.url())) asked.push(r.url()); });
  await p.evaluate(() => { __T.S.secret = 'a private line'; __T.S.seed = 'abc123'; __T.sync(); __T.record(); window.dispatchEvent(new ErrorEvent('error', { message: 'made up fault', lineno: 7 })); __uwStoreUI.build(); });
  await p.evaluate(() => { [...document.querySelectorAll('.uwWork .uwBtn')].find(b => b.textContent === 'Copy a report').click(); }); await p.waitForTimeout(600);
  const t = await p.evaluate(() => navigator.clipboard.readText());
  for (const x of [/^Un³ problem report/, /What I did:/, /Version: v\d+/, /402 x 874/, /touch/, /glyphs/, /seed abc123/, /Storage: idb, 0 collected, \d+ undo steps/, /made up fault @7/]) assert.match(t, x);
  assert.doesNotMatch(t, /private line|undefined/); assert.deepEqual(asked, []);
  await p.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('no')) } }); [...document.querySelectorAll('.uwWork .uwBtn')].find(b => b.textContent === 'Copy a report').click(); }); await p.waitForTimeout(500);
  assert.match(await p.evaluate(() => document.querySelector('.uwWork textarea').value), /Un³ problem report/, 'where copying is refused the text is there to select');
  await ctx.close();
});

/* A device whose storage answers late (or never): indexedDB.open('un3') is held back for `ms` (0 = no answer at all). */
const lateOpen = (page, ms) => page.addInitScript(ms => {
  const real = IDBFactory.prototype.open;
  IDBFactory.prototype.open = function (name, ...v) {
    if (name !== 'un3') return real.call(this, name, ...v);
    const f = { result: undefined, error: null }, self = this;
    if (ms) setTimeout(() => { const r = real.call(self, name, ...v); for (const k of ['onupgradeneeded', 'onsuccess', 'onerror', 'onblocked']) r[k] = e => { try { f.result = r.result; } catch (_) {} f.error = r.error; if (f[k]) f[k](e); }; }, ms);
    return f;
  };
}, ms);
const lateApp = async (ctx, ms) => { const p = await ctx.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(String(e))); await lateOpen(p, ms); await p.goto(srv.origin + '/build/test.html' + Q); await p.waitForFunction(() => window.__T && window.UWStore); return p; };
/* one piece from before the storage change (frozen copy in localStorage) and one collected since */
const oldAndNew = async () => { const ctx = await fresh(); await seedLS(ctx, legacy(1, 0)); const page = await app(ctx); assert.equal((await collect(page, 'bb0001')).ok, true); assert.equal((await shown(page)).cards, 2); await page.close(); return ctx; };

test('storage that answers late: the Collection still arrives whole, and says it is on its way', { timeout: 120000 }, async () => {
  const ctx = await oldAndNew(), page = await lateApp(ctx, 6000);
  await page.waitForFunction(() => /still opening/i.test((document.querySelector('#uwAlert.on') || {}).textContent || ''), null, { timeout: 5900 });
  await settle(page);
  const s = await shown(page); assert.equal(s.mode, 'idb'); assert.equal(s.cards, 2, 'the newer piece is there');
  await page.waitForFunction(() => !document.querySelector('#uwAlert.on'), null, { timeout: 3000 });
  assert.deepEqual(page.errors, []); await ctx.close();
});

test('a piece collected while storage is still opening is saved once it does', { timeout: 120000 }, async () => {
  const ctx = await oldAndNew(); let page = await lateApp(ctx, 7000);
  const r = await collect(page, 'bb0002'); assert.equal(r.ok, true); assert.equal((await idbAll(page, 'pieces')).length, 3);
  await page.close(); page = await app(ctx); assert.equal((await shown(page)).cards, 3); await ctx.close();
});

test('storage that never answers: the person is told, and what they make then comes back later', { timeout: 120000 }, async () => {
  const ctx = await oldAndNew(); let page = await lateApp(ctx, 0); await settle(page);
  let s = await shown(page); assert.equal(s.mode, 'ls'); assert.match(s.alert, /could not be opened/i); assert.match(s.alert, /nothing (is|was) (lost|deleted)/i);
  assert.equal((await collect(page, 'bb0003')).ok, true);
  const steps = await page.evaluate(async () => { const T = window.__T; for (const x of ['cc0001', 'cc0002']) { T.S.seed = x; T.sync(); T.req(); await new Promise(r => setTimeout(r, 900)); } await UWStore.flush(); return UWStore.lsGet('glyphloom-hist'); });
  assert.match(steps, /cc0002/, 'its undo steps are kept');
  await page.close(); page = await app(ctx); s = await shown(page);
  assert.equal(s.mode, 'idb'); assert.equal(s.cards, 3, 'old, new and the one made meanwhile');
  const H = await idbAll(page, 'history'); assert.ok(H.some(e => e.s.seed === 'cc0001') && H.some(e => e.s.seed === 'cc0002'), 'undo steps made meanwhile are merged, not wiped');
  assert.equal(new Set(H.map(e => e.q)).size, H.length); const n = H.length;
  await page.close(); page = await app(ctx); assert.equal((await idbAll(page, 'history')).length, n, 'merged once'); await ctx.close();
});

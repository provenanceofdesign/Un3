// Backups hold everything a person made, and are proven by restoring them into a clean, separate app (v134).
import test from 'node:test';
import assert from 'node:assert/strict';
import { launch, open, serve, oldStudio } from './helpers.mjs';

/* two servers on two ports: the second app shares nothing with the first, like another device */
let A, B, br;
test.before(async () => { [A, B] = [await serve(), await serve()]; br = await launch(); });
test.after(async () => { await br.close(); await A.close(); await B.close(); });
const app = async (srv, ctx) => { const p = await open(ctx || await br.newContext({ viewport: { width: 1470, height: 900 } }), srv.origin, 'test.html', { query: '?keep&nosplash' }); await p.evaluate(async () => { await UWStore.ready; __uwStoreUI.build(); }); await p.waitForTimeout(900); return p; };
const box = p => p.evaluate(() => document.querySelector('.uwWork .uwBox').textContent);
const press = (p, t) => p.evaluate(t => [...document.querySelectorAll('.uwWork .uwBox button')].find(b => b.textContent === t).click(), t);
const give = async (p, text) => { await p.evaluate(() => { document.querySelector('.uwWork .uwBox').textContent = ''; document.querySelector('.uwWork input[accept*=json]').value = ''; }); await p.setInputFiles('.uwWork input[accept*=json]', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(text) }); await p.waitForFunction(() => document.querySelector('.uwWork .uwBox').textContent); return box(p); };
const restore = async (p, text) => { const t = await give(p, text); await press(p, 'Restore'); await p.waitForFunction(() => /Restored|Nothing could|did not finish/.test(document.querySelector('.uwWork .uwBox').textContent)); return [t, await box(p)]; };
const make = p => p.evaluate(async () => UWStore.backupText(await UWStore.exportData()));
/* what a person would see: every collected and Studio piece, drawn */
const seen = p => p.evaluate(async () => { const h = async c => [...new Uint8Array(await crypto.subtle.digest('SHA-256', c.getContext('2d').getImageData(0, 0, c.width, c.height).data))].join(), o = {}; for (const f of UWStore.state.pieces) o[(f.name || '') + f.settings.seed] = await h(UWST.renderTo(f.settings, f.palData || f.palBase, 400, 300, 1)); for (const i of UWST.items()) o['studio' + i.s.seed] = await h(UWST.renderTo(i.s, i.palData, 400, 300, 1)); return o; });

const MINE = { n: 'Mine', bg: '#101820', s: ['#ff0055', '#ffcc00', '#00ddaa', '#3355ff', '#eeeeee'], a: '#ff8800' };
/* work of every kind on the first device */
const work = async p => { await p.evaluate(async mine => {
  const T = __T, wait = t => new Promise(r => setTimeout(r, t)), set = async (k, seed, o = {}) => { T.presetApply(k); T.S.kind = T.PRESETS[k].kind || 'glyphs'; Object.assign(T.S, { seed }, o); T.sync(); T.req(); T.record(); await wait(350); };
  await UWStore.put('palettes', { id: 'mine', name: 'Mine', pal: mine }); T.PAL.c_mine = { ...mine, custom: true };
  for (const [i, k] of ['babel', 'aur1', 'flow3', 'city0'].entries()) { await set(k, 'col' + i, i === 1 ? { palette: 'c_mine', pwBase: 'c_mine' } : {}); await document.getElementById('saveFav').onclick(); await wait(300); }
  await set('cont1', 'stu', {}); await wait(300); }, MINE); await oldStudio(p); await p.evaluate(async mine => { const T = __T, wait = t => new Promise(r => setTimeout(r, t)), set = async (k, seed, o = {}) => { T.presetApply(k); T.S.kind = T.PRESETS[k].kind || 'glyphs'; Object.assign(T.S, { seed }, o); T.sync(); T.req(); T.record(); await wait(350); };
  await set('score0', 'starred'); await wait(800); await set('bx3', 'between'); await set('fs0', 'canvas', { palette: 'c_mine', pwBase: 'c_mine' });
  UWStore.lsSet('glyphloom-typemem', JSON.stringify({ flow: { flW: 2, __seed: 'x' } })); UWStore.lsSet('uwLayout', 'compose'); UWStore.lsSet('uwMvSpeed', '2');
}, MINE); };
const star = p => p.evaluate(async () => { const i = __T.hist.findIndex(h => h.seed === 'starred'); [...document.querySelectorAll('button')].find(b => /^History/.test(b.getAttribute('aria-label') || '') && b.offsetWidth).click(); await new Promise(r => setTimeout(r, 300)); document.querySelector(`.hpRow[data-i="${i}"] .hpStar`).click(); document.querySelector('.hpX').click(); });

test('Everything a person made is in the file, and a clean, separate app gets all of it back looking the same', { timeout: 180000 }, async () => {
  const a = await app(A); await work(a); await star(a); await a.waitForTimeout(400); const text = await make(a), body = JSON.parse(text), was = await seen(a);
  assert.deepEqual(body.counts, { pieces: 4, palettes: 1, colourways: 0, studio: 1 }); assert.equal(body.loose, 2, 'the starred step and the canvas');
  assert.deepEqual(a.errors, []); await a.context().close();
  const b = await app(B); assert.equal(await b.evaluate(() => UWStore.state.pieces.length + UWST.items().length), 0, 'clean');
  const [ask, done] = await restore(b, text); assert.match(ask, /8 items will be added/); assert.match(done, /Restored 8 items/); assert.match(done, /Hybrid or Compose, motion speed, last settings/);
  await press(b, 'Use its preferences too'); await b.waitForLoadState(); await b.waitForTimeout(1500); await b.evaluate(() => UWStore.ready);
  assert.deepEqual(await b.evaluate(() => [localStorage.getItem('uwLayout'), JSON.parse(localStorage.getItem('glyphloom-typemem')).flow.flW]), ['compose', 2]);
  const now = await seen(b); for (const k in was) assert.equal(now[k], was[k], k + ' looks the same'); assert.ok(now['Starred stepstarred'] && now['From the canvascanvas'], Object.keys(now).join());
  /* and opens for editing with the person's own colours, after closing the app */
  const ctx = b.context(); await b.close(); const c = await app(B, ctx); assert.deepEqual(await seen(c), now); await c.evaluate(() => __uwStoreUI.build()); assert.match(await give(c, text), /There is nothing to add/); assert.deepEqual(c.errors, []);
  assert.deepEqual((await c.evaluate(() => UWStore.state.palettes.map(q => [q.name, q.pal.bg]))), [['Mine', '#101820']]); await ctx.close();
});

test('Restoring on the same device adds nothing, and a difference is added once however often it is restored', { timeout: 120000 }, async () => {
  const p = await app(A); await work(p); await star(p); await p.waitForTimeout(400); const text = await make(p); assert.match(await give(p, text), /There is nothing to add/);
  await p.evaluate(async () => { const f = UWStore.state.pieces[0]; await UWStore.put('pieces', { ...f, name: 'Changed later' }); }); await restore(p, text); const n = await p.evaluate(() => UWStore.state.pieces.length); assert.equal(n, 5);
  assert.match(await give(p, text), /There is nothing to add/, 'the second time'); assert.ok(await p.evaluate(() => UWStore.state.pieces.some(f => f.name === 'Changed later')), 'the newer work stays'); await p.context().close();
});

test('A restore that is cut off can be done again and ends complete, without doubles', { timeout: 120000 }, async () => {
  const a = await app(A); await work(a); const text = await make(a), ids = JSON.parse(text).data.pieces.map(p => p.id).sort(); await a.context().close();
  const b = await app(B); await give(b, text); /* the app dies while the third piece is being saved */
  await b.evaluate(() => { let n = 0; const put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (...x) { if (this.name === 'pieces' && ++n === 3) { window.cut = 1; return new Promise(() => {}); } return put.apply(this, x); }; }); await press(b, 'Restore'); await b.waitForFunction(() => window.cut); const ctx = b.context(); await b.close();
  const c = await app(B, ctx); const [, done] = await restore(c, text); assert.match(done, /Restored/); assert.deepEqual(await c.evaluate(() => UWStore.state.pieces.map(p => p.id).sort()), ids); assert.equal(await c.evaluate(() => UWST.items().length), 1); await ctx.close();
});

test('What could not be restored is named, and unreadable or changed files are refused or flagged', { timeout: 120000 }, async () => {
  const a = await app(A); await work(a); const text = await make(a); await a.context().close(); const b = await app(B); await give(b, text);
  await b.evaluate(() => { const put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (r) { if (r && r.settings && r.settings.seed === 'col2') throw new DOMException('no', 'DataError'); return put.apply(this, arguments); }; }); await press(b, 'Restore'); await b.waitForFunction(() => /Restored/.test(document.querySelector('.uwWork .uwBox').textContent));
  assert.match(await box(b), /1 item could not be saved.*Not restored: .+Keep the backup file/); assert.match(await give(b, text.slice(0, text.length / 2)), /not a Un3 backup/); const t = JSON.parse(text); t.data.pieces[0].name = 'x'; assert.match(await give(b, JSON.stringify(t)), /changed or damaged/);
  const w = JSON.parse(text); w.data.pieces.push({ id: 5 }, null); assert.match(await give(b, JSON.stringify(w)), /2 cannot be read/); await b.context().close();
});

test('A backup from before v134 still restores, and one from v134 is read by the rules of older versions', { timeout: 120000 }, async () => {
  const a = await app(A); await work(a); const body = JSON.parse(await make(a)); await a.context().close(); const b = await app(B);
  const old = { format: 'un3-backup', schema: 1, app: 'v130', exportedAt: body.exportedAt, counts: body.counts, data: { ...body.data, pieces: body.data.pieces.slice(0, 4) }, local: { glyphloom: '{}' } }; const [, done] = await restore(b, JSON.stringify(old)); assert.match(done, /Restored 6 items/);
  assert.equal(body.schema, 1); assert.ok(body.data.pieces.every(p => typeof p.id === 'string' && p.settings && p.settings.seed), 'starred steps and the canvas are ordinary pieces'); await b.context().close();
});

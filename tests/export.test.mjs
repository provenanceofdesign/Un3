// What an exported picture holds, and that it can be opened and edited again on another device (v133).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { launch, open, serve, BUILD } from './helpers.mjs';

let srv, br;
test.before(async () => { srv = await serve(); br = await launch(); });
test.after(async () => { await br.close(); await srv.close(); });

const device = async (width = 1470, height = 900) => { const ctx = await br.newContext({ viewport: { width, height } }), p = await open(ctx, srv.origin, 'test.html', { query: '?keep&nosplash' }); await p.evaluate(() => UWStore.ready); return p; };
/* the PNG's text chunk, read without the app */
const chunk = png => { let o = 8; while (o < png.length) { const n = png.readUInt32BE(o), t = png.toString('latin1', o + 4, o + 8); if (t === 'tEXt') { const d = png.subarray(o + 8, o + 8 + n), z = d.indexOf(0); return { key: d.toString('latin1', 0, z), json: JSON.parse(Buffer.from(d.toString('latin1', z + 1), 'base64').toString('utf8')) }; } o += 12 + n; } return null; };
const withChunk = (png, json, spoil) => { const body = Buffer.concat([Buffer.from('tEXtGlyphLoom\0'), Buffer.from(typeof json === 'string' ? json : Buffer.from(JSON.stringify(json)).toString('base64'))]), h = Buffer.alloc(4), c = Buffer.alloc(4); h.writeUInt32BE(body.length - 4); c.writeUInt32BE((zlib.crc32(body) ^ (spoil ? 1 : 0)) >>> 0); return Buffer.concat([png.subarray(0, png.length - 12), h, body, c, png.subarray(png.length - 12)]); };
const make = async (p, o) => Buffer.from(await p.evaluate(async o => { const b = new Uint8Array(await (await UWPIC.make(o)).arrayBuffer()); let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s); }, o), 'base64');
const file = (name, png) => { const f = path.join(BUILD, name); fs.writeFileSync(f, png); return f; };
const strip = png => { const parts = [png.subarray(0, 8)]; let o = 8; while (o < png.length) { const n = png.readUInt32BE(o); if (png.toString('latin1', o + 4, o + 8) !== 'tEXt') parts.push(png.subarray(o, o + 12 + n)); o += 12 + n; } return Buffer.concat(parts); };
/* through the real control in Settings, Your work */
const choose = async (p, f) => { await p.evaluate(() => { __uwStoreUI.build(); document.querySelector('.uwWork .uwBox').textContent = ''; }); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.evaluate(() => [...document.querySelectorAll('.uwWork button')].find(b => b.textContent === 'Open an exported picture').click())]); await fc.setFiles(f); await p.waitForFunction(() => document.querySelector('.uwWork .uwBox').textContent); return p.evaluate(() => document.querySelector('.uwWork .uwBox').textContent); };
const press = (p, t) => p.evaluate(t => [...document.querySelectorAll('.uwWork .uwBox button')].find(b => b.textContent === t).click(), t);
/* the drawn picture, and the settings it came from */
const look = async (p, ms = 500) => { await p.waitForTimeout(ms); return p.evaluate(async () => { const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), im = await createImageBitmap(await UWPIC.make({ recipe: false, message: false })); c.width = im.width; c.height = im.height; x.drawImage(im, 0, 0); const h = new Uint8Array(await crypto.subtle.digest('SHA-256', x.getImageData(0, 0, c.width, c.height).data)); return [...h].join(); }); };

const MINE = { n: 'Mine', bg: '#101820', s: ['#ff0055', '#ffcc00', '#00ddaa', '#3355ff', '#eeeeee'], a: '#ff8800', custom: true };
/* starting point, what was changed by hand */
const PIECES = [['babel', { cell: 21, gCase: 'as' }], ['score0', { warp: .9 }], ['fs0', { scale: 3.1 }], ['bx3', { sparsity: .4 }], ['city0', { cySky: 'mixed' }], ['cont1', { ctPatch: .8 }], ['flow3', { warp: 1.4 }], ['dia8', { dgN: 25 }],
  ['aur1', { auCur: '2', auCurP: [[.1, .4, 1.3], null], auMoon: 'on', auMX: .3 }]];

test('A picture without a message keeps its recipe: every medium opens the same on another device, and can be edited and undone', { timeout: 180000 }, async () => {
  const a = await device(), made = [];
  for (const [i, [k, set]] of PIECES.entries()) {
    await a.evaluate(([k, set, i, mine]) => { const T = __T; T.presetApply(k); T.S.kind = T.PRESETS[k].kind || 'glyphs'; T.S.seed = 'rt' + i; Object.assign(T.S, set); T.S.secret = i % 3 === 2 ? 'meet me at midnight' : '';
      if (i % 2) { T.PAL.c_only = { ...mine }; T.S.palette = T.S.pwBase = 'c_only'; if (i % 4 === 3) { T.S.pwHue = .4; T.S.palette = '__w'; } } T.sync(); T.record(); T.req(); }, [k, set, i, MINE]);
    const was = await look(a), png = await make(a), s = await a.evaluate(() => { const o = {}; for (const k of Object.keys(__T.hist[__T.hi])) o[k] = __T.S[k]; return JSON.parse(JSON.stringify(o)); }); made.push({ k, was, png, s, own: i % 2 });
  }
  assert.deepEqual(a.errors, []); await a.context().close();
  const b = await device();
  for (const [i, m] of made.entries()) {
    const c = chunk(m.png); assert.ok(c && c.json.s, m.k + ' holds a recipe'); assert.equal(c.json.v, 2); assert.equal(c.json.m, i % 3 === 2 ? 'meet me at midnight' : undefined);
    const before = await look(b, 100); assert.match(await choose(b, file('rt.png', m.png)), /can be edited again/); await press(b, 'Open to edit');
    assert.equal(await look(b), m.was, m.k + ' looks the same on the other device');
    const s = await b.evaluate(() => JSON.parse(JSON.stringify(__T.S)));
    for (const k of Object.keys(m.s)) if (!(m.own && /^(palette|pwBase|pEd|palMine|palCur)$/.test(k))) assert.deepEqual(s[k], m.s[k], `${m.k}: ${k}`);
    await b.evaluate(() => { __T.S.seed = 'changed'; /* a formula has no seed */ __T.S.palette = __T.S.pwBase = __T.S.palette === 'ember' ? 'paper' : 'ember'; __T.sync(); __T.record(); __T.req(); }); assert.notEqual(await look(b), m.was, m.k + ' can be edited');
    await b.evaluate(() => document.getElementById('back').click()); assert.equal(await look(b), m.was, 'undo goes back to the opened picture');
    await b.evaluate(() => document.getElementById('back').click()); assert.equal(await look(b), before, 'and then to what was there before opening it');
  }
  assert.deepEqual(b.errors, []);
  /* the colours stay after closing and reopening, though this device never had that palette */
  await choose(b, file('rt.png', made[1].png)); await press(b, 'Open to edit'); await b.waitForTimeout(600); const ctx = b.context(); await b.close();
  const c = await open(ctx, srv.origin, 'test.html', { query: '?keep&nosplash' }); assert.equal(await look(c, 1500), made[1].was, 'same after reopening'); await ctx.close(); fs.unlinkSync(path.join(BUILD, 'rt.png'));
});

test('Recipe and message are separate parts of an export, and the menu says what each file holds', { timeout: 120000 }, async () => {
  const p = await device(); await p.evaluate(() => { __T.S.secret = 'hello'; __T.sync(); __T.record(); });
  const h = png => png.readUInt32BE(20), all = await make(p), pic = await make(p, { recipe: false, message: false }), msg = await make(p, { recipe: false }), rec = await make(p, { message: false });
  assert.ok(chunk(all).json.s); assert.equal(chunk(all).json.m, 'hello'); assert.equal(chunk(pic), null, 'picture only holds nothing else'); assert.ok(h(all) > h(pic), 'the code strip comes with the message');
  assert.deepEqual(chunk(msg).json, { m: 'hello' }); assert.equal(h(msg), h(all)); assert.ok(chunk(rec).json.s); assert.doesNotMatch(JSON.stringify(chunk(rec).json), /hello/); assert.equal(h(rec), h(pic));
  await p.evaluate(() => { __T.S.secretWeave = true; __T.sync(); }); assert.equal(chunk(await make(p, { message: false })).json.s.secret, 'hello', 'letters shown in the art are part of the picture');
  const menu = () => p.evaluate(async () => { UWST.saveMenu(document.querySelector('.dfSave')); const t = [...document.querySelectorAll('.stDrop .stRow')].map(r => r.innerText.replace(/\n+/g, ': ')); UWST.saveMenu(document.querySelector('.dfSave')); return t; });
  await p.evaluate(() => { __T.S.secretWeave = false; __T.sync(); }); const m = await menu(); assert.ok(m.includes('Export file: PNG with its recipe and your message inside'), m.join(' | ')); assert.ok(m.includes('Export picture only: No recipe or message inside')); assert.ok(m.includes('Export with message only: PNG with your message, no recipe'));
  await p.evaluate(() => { __T.S.secret = ''; __T.sync(); }); const n = await menu(); assert.ok(n.includes('Export file: PNG with its recipe inside')); assert.ok(n.includes('Export picture only: No recipe inside')); assert.equal(n.length, 4);
  /* private: only the settings of the piece, never what else is on the device */
  const j = chunk(await make(p)).json; assert.deepEqual(Object.keys(j).filter(k => !['v', 'app', 's', 'W', 'H', 'speed', 'at', 'pal', 'palData', 'palBase'].includes(k)), []);
  assert.deepEqual(Object.keys(j.s).filter(k => /fav|hist|skin|name|title|user/i.test(k) && k !== 'chNames'), []); assert.deepEqual(p.errors, []); await p.context().close();
});

test('Pictures from earlier versions open, and files that cannot be opened say why and change nothing', { timeout: 120000 }, async () => {
  const p = await device(), plain = strip(await make(p)), f = png => file('old.png', png), s = await p.evaluate(() => { __T.presetApply('aur1'); __T.S.kind = 'aurora'; __T.S.seed = 'older'; __T.sync(); __T.record(); return JSON.parse(JSON.stringify(__T.hist[__T.hi])); }), was = await look(p);
  await p.evaluate(() => { __T.presetApply('city0'); __T.S.kind = 'city'; __T.sync(); __T.record(); __T.req(); });
  /* v128 to v132: {m, s} */
  assert.match(await choose(p, f(withChunk(plain, { m: 'hi', s }))), /can be edited again/); await press(p, 'Open to edit'); assert.equal(await look(p), was);
  /* the older way in, Reveal a message, still shows it and opens the piece */
  await p.evaluate(() => { document.getElementById('back').click(); document.getElementById('sReveal').click(); }); await p.setInputFiles('#revealFile', f(withChunk(plain, { m: 'hi', s }))); await p.waitForFunction(() => document.getElementById('revealMsg').textContent === 'hi'); await p.evaluate(() => document.getElementById('revealOpen').click()); assert.equal(await look(p), was);
  const seed = () => p.evaluate(() => __T.S.seed + __T.hist.length), at = await seed();
  for (const [png, why] of [[plain, /no recipe inside/], [withChunk(plain, { v: 2, s }, true), /damaged/], [withChunk(plain, '%%%'), /damaged/], [withChunk(plain, { v: 2, s: { ...s, kind: 'nope' } }), /damaged/], [withChunk(plain, { v: 9, s }), /newer version/], [Buffer.from('not a picture'), /isn’t a PNG/]]) assert.match(await choose(p, f(png)), why);
  assert.equal(await seed(), at, 'nothing changed'); fs.unlinkSync(path.join(BUILD, 'old.png'));
  assert.deepEqual(p.errors, []); await p.context().close();
});

test('A picture made on a phone keeps its shape in Studio, and a moving piece opens at the moment it shows', { timeout: 120000 }, async () => {
  const a = await device(390, 844); await a.evaluate(() => { __T.presetApply('aur1'); __T.S.kind = 'aurora'; __T.S.drift = true; __T.S.speed = 2; __T.sync(); __T.req(); document.getElementById('drift').click(); document.getElementById('drift').click(); }); await a.waitForTimeout(900);
  await a.evaluate(() => { if (__T.S.drift) document.getElementById('drift').click(); }); const was = await look(a), png = await make(a), j = chunk(png).json; /* a medium with its own motion moves on its own clock (at[3]) and keeps its layout (at[0] stays) */ assert.ok(j.at[0] > 0 || j.at[3] > 0, 'it had moved'); await a.context().close();
  const same = await device(390, 844); await choose(same, file('ph.png', png)); await press(same, 'Open to edit'); assert.equal(await look(same), was, 'the same moment'); await same.context().close();
  const b = await device(); await choose(b, path.join(BUILD, 'ph.png')); await press(b, 'Add to Studio'); await b.waitForFunction(() => /Added to Studio/.test(document.querySelector('.uwWork .uwBox').textContent));
  const it = await b.evaluate(() => { const i = UWST.items()[0]; return [i.W, i.H, i.s.seed]; }); assert.deepEqual(it, [j.W, j.H, j.s.seed]); fs.unlinkSync(path.join(BUILD, 'ph.png'));
  assert.deepEqual(b.errors, []); await b.context().close();
});

test('A recipe from a stranger cannot run code or break the app', { timeout: 120000 }, async () => {
  const p = await device(), plain = strip(await make(p)), s = await p.evaluate(() => JSON.parse(JSON.stringify(__T.hist[__T.hi]))), evil = '"><img src=x onerror="window.pwned=1">';
  for (const kind of ['glyphs', 'aurora', 'chart', 'diagram', 'score', 'formula', 'burst', 'city', 'contours', 'flow']) {
    const bad = Object.fromEntries(Object.entries(s).map(([k, v]) => [k, k === 'kind' ? kind : typeof v === 'string' ? evil : Array.isArray(v) ? (v.length ? v.map(() => evil) : [evil]) : v])); for (const k of Object.keys(s)) if (s[k] === null) bad[k] = [evil]; bad.palette = '__e'; bad.pEd = { n: evil, bg: evil, s: Array(5).fill(evil), a: evil, cols: [evil], from: evil, link: evil };
    const r = await choose(p, file('evil.png', withChunk(plain, { v: 2, s: { ...bad, seed: evil, skin: 'x', __proto__: null }, pal: { n: evil, bg: evil, s: [], a: '' }, palData: { ...MINE, n: evil }, W: 1e9, H: -4, at: ['x', 1e99] }))); if (/again/.test(r)) await press(p, 'Open to edit'); await p.waitForTimeout(500);
    assert.equal(await p.evaluate(() => window.pwned), undefined, kind + ': nothing ran');
    await p.evaluate(() => { __T.presetApply('babel'); __T.S.kind = 'glyphs'; __T.sync(); __T.req(); __T.record(); }); await p.waitForTimeout(200);
  }
  /* the same through a Studio code, which people share as text */
  const c = 'UN3:' + Buffer.from(JSON.stringify({ v: 1, m: evil, s: { ...s, scMarks: [evil] }, seed: '1', t: evil })).toString('base64'), o = await p.evaluate(c => UWST.uncode(c), c); assert.doesNotMatch(JSON.stringify([o.m, o.t, o.s.scMarks]), /</);
  assert.ok(await look(p), 'the app still draws'); fs.unlinkSync(path.join(BUILD, 'evil.png')); await p.context().close();
});

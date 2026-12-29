// Send feedback: what leaves the app, when it says "sent", and what the Google Sheet script does with it.
// Everything here is local. The script (tools/feedback/Code.gs) is the real one, run against a small stand-in for Google's services,
// behind two local servers that answer the way Apps Script does: a redirect to another origin, readable from anywhere.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import vm from 'node:vm';
import path from 'node:path';
import { ROOT, needBuild, serve, launch, open } from './helpers.mjs';

needBuild();
const CODE = fs.readFileSync(path.join(ROOT, 'tools/feedback/Code.gs'), 'utf8');
const EIGHT = ['When', 'Kind', 'Note', 'From', 'Version', 'Picture', 'Details', 'Id'];

/* ---------- a stand-in for Google ---------- */
function google({ id = 'SHEET_1', rows = null, bound = true } = {}) {
  const w = { props: {}, cache: {}, logs: [], pics: [], busy: false, access: true, writeFails: false, pictureFails: false, opened: [], tab: rows && rows.map(r => r.slice()), maxRows: 1000, maxCols: 26 };
  const cell = v => { if (typeof v !== 'string') return v; if (v.startsWith("'")) return v.slice(1); if (/^[=+]/.test(v)) return { formula: v }; return v; };
  const range = (r, c, n = 1, m = 1) => {
    const o = {}, put = (i, j, v) => { while (w.tab.length < r + i) w.tab.push([]); const t = w.tab[r + i - 1]; while (t.length < c + j) t.push(''); const f = w.fmt?.[(r + i) + ':' + (c + j)]; t[c + j - 1] = f === '@' ? v : typeof v === 'string' && /^\d+$/.test(v) ? Number(v) : cell(v); };
    for (const k of ['setFontWeight', 'setVerticalAlignment', 'setWrap']) o[k] = () => o;
    o.setNumberFormat = f => { (w.fmt ||= {})[r + ':' + c] = f; return o; };
    o.setDataValidation = v => { (w.valid ||= {})[r + ':' + c] = v; return o; };
    o.getValues = () => Array.from({ length: n }, (_, i) => Array.from({ length: m }, (_, j) => w.tab[r + i - 1]?.[c + j - 1] ?? '')); o.getValue = () => o.getValues()[0][0];
    o.setValues = v => { if (w.writeFails) throw new Error('write'); assert.equal(v.length, n); assert.equal(v[0].length, m); v.forEach((x, i) => x.forEach((y, j) => put(i, j, y))); return o; };
    o.setValue = v => { if (w.writeFails) throw new Error('write'); put(0, 0, v); return o; }; o.clearContent = () => { if (w.tab[r - 1]) w.tab[r - 1][c - 1] = ''; return o; };
    return o;
  };
  const filled = () => { let n = w.tab.length; while (n && !w.tab[n - 1].some(v => v !== '')) n--; return n; };
  const sheet = { getRange: range, getLastRow: filled, getLastColumn: () => Math.max(0, ...w.tab.map(r => { let n = r.length; while (n && r[n - 1] === '') n--; return n; })), getMaxRows: () => w.maxRows, getMaxColumns: () => w.maxCols, insertRowAfter: () => { w.maxRows++; }, insertColumnAfter: () => { w.maxCols++; }, setFrozenRows() {}, setColumnWidth() {}, setRowHeight() {}, insertImage: (b, c, r) => { if (w.pictureFails) throw new Error('image'); w.pics.push({ bytes: b, c, r }); const im = { getWidth: () => 1000, getHeight: () => 700, setWidth: () => im, setHeight: () => im }; return im; } };
  const book = { getId: () => id, getSheetByName: () => (w.tab ? sheet : null), insertSheet: () => { w.tab = []; return sheet; } };
  let editor = true;
  const g = {
    console: { error: t => w.logs.push(t) },
    SpreadsheetApp: { getActiveSpreadsheet: () => (editor && bound ? book : null), openById: x => { w.opened.push(x); if (!w.access || x !== id) throw new Error('You do not have permission'); return book; }, flush() {}, newDataValidation: () => { const v = { requireValueInList: l => { v.list = l; return v; }, setAllowInvalid: () => v, build: () => v.list }; return v; } },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => w.props[k] ?? null, setProperty: (k, v) => { w.props[k] = v; } }) },
    ContentService: { createTextOutput: t => ({ t, setMimeType() { return this; } }), MimeType: { JSON: 1 } },
    LockService: { getScriptLock: () => ({ tryLock: () => !w.busy, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: k => w.cache[k] ?? null, put: (k, v) => { w.cache[k] = v; } }) },
    Utilities: { newBlob: b => b, base64Decode: b => Buffer.from(b, 'base64') },
  };
  vm.runInNewContext(CODE, g);
  w.setUp = () => { editor = true; g.setUp(); }; w.post = o => { editor = false; return JSON.parse(g.doPost({ postData: { contents: typeof o === 'string' ? o : JSON.stringify(o) } }).t); }; w.get = () => g.doGet().t;
  w.notes = () => w.tab.slice(1).filter(r => r.some(v => v !== '')).map(r => Object.fromEntries(w.tab[0].map((h, i) => [h, r[i] ?? ''])));
  return w;
}
const JPEG = 'data:image/jpeg;base64,' + Buffer.from([255, 216, 255, 217]).toString('base64');
const note = (o = {}) => ({ id: 'abcdefgh' + Math.random().toString(36).slice(2, 8), text: 'Hello', ...o });

/* ---------- the script ---------- */
test('script: categories, languages, formula-like text, ids and the limit', () => {
  const G = google(); G.setUp(); assert.deepEqual([...G.tab[0]], [...EIGHT, 'Status']); assert.equal(G.props.SPREADSHEET_ID, 'SHEET_1');
  const L = { broke: 'Something broke', confused: 'Something was confusing', idea: 'I wish I could…', love: 'I loved this', other: 'Something else' };
  for (const k in L) { const n = note({ kind: k }); assert.deepEqual(G.post(n), { ok: true, id: n.id, picture: 'none' }); assert.equal(G.notes().at(-1).Kind, L[k]); }
  for (const text of ['색이 예뻐요', '🎨👩‍🎨 wow', '=1+1', '+5', '-x', '@me', "'quoted'", 'x'.repeat(4000)]) { assert.equal(G.post(note({ text })).ok, true); const r = G.notes().at(-1); assert.equal(r.Note, text); assert.equal(r.Kind, '', 'no category'); assert.equal(r.From + r.Version + r.Details + r.Picture, ''); assert.equal(r.Status, 'New'); assert.ok(r.When); }
  const n = G.notes().length; assert.deepEqual(G.post(note({ text: 'x'.repeat(4001) })), { ok: false, why: 'invalid', field: 'text' }); assert.equal(G.notes().length, n, 'an overlong note is refused, not cut');
  assert.equal(G.post(note({ id: '000012345678' })).ok, true); assert.equal(G.notes().at(-1).Id, '000012345678', 'leading zeroes stay'); assert.equal(G.post(note({ id: '000012345678' })).ok, true); assert.equal(G.notes().length, n + 1);
});
test('script: refuses what it should, says which kind of failure, and never takes a destination from a request', () => {
  const G = google(); G.setUp();
  for (const [raw, field] of [['', 'request'], ['no', 'request'], ['[]', 'request'], ['{}', 'id'], [note({ id: '../x' }), 'id'], [note({ text: ' ' }), 'text'], [note({ text: 5 }), 'text'], [note({ kind: 'constructor' }), 'kind'], [note({ name: 'n'.repeat(61) }), 'name'], [note({ picture: 'data:text/html;base64,AAAA' }), 'picture'], [note({ picture: 'data:image/jpeg;base64,' + 'A'.repeat(1500001) }), 'picture'], ['x'.repeat(1600001), 'request']]) assert.deepEqual(G.post(raw), { ok: false, why: 'invalid', field });
  assert.equal(G.opened.length, 1, 'nothing was opened for them'); assert.equal(G.post(note({ SPREADSHEET_ID: 'OTHER', sheet: 'OTHER' })).ok, true); assert.ok(G.opened.every(x => x === 'SHEET_1'));
  G.busy = true; assert.deepEqual(G.post(note()), { ok: false, why: 'busy' }); G.busy = false;
  G.access = false; assert.deepEqual(G.post(note({ text: 'secret words' })), { ok: false, why: 'setup' }); G.access = true;
  G.writeFails = true; assert.deepEqual(G.post(note()), { ok: false, why: 'failed' }); G.writeFails = false; assert.equal(G.notes().length, 1);
  assert.doesNotMatch(G.logs.join(), /secret words/); assert.doesNotMatch(G.get(), /SHEET|note|\d/i);
  const N = google(); assert.deepEqual(N.post(note()), { ok: false, why: 'setup' }, 'never set up'); assert.equal(N.tab, null, 'a request never makes a sheet');
  assert.throws(() => google({ bound: false }).setUp(), /SPREADSHEET_ID/); assert.doesNotMatch(CODE, /@OnlyCurrentDoc/);
});
test('script: a retry adds nothing, reports a lost picture again, and does not use up the limit', () => {
  const G = google(); G.setUp(); const a = note({ picture: JPEG }), b = note({ picture: JPEG });
  assert.equal(G.post(a).picture, 'saved'); assert.equal(G.post(a).picture, 'saved'); assert.equal(G.pics.length, 1); assert.deepEqual([...G.pics[0].bytes.subarray(0, 2)], [255, 216]);
  G.pictureFails = true; assert.deepEqual(G.post(b), { ok: true, id: b.id, picture: 'failed' }); G.pictureFails = false; assert.deepEqual(G.post(b), { ok: true, id: b.id, picture: 'failed' }); assert.equal(G.notes().length, 2);
  let ok = 0; for (let i = 0; i < 130; i++) ok += G.post(note({ id: 'burst000' + i })).ok; assert.equal(ok, 118); assert.equal(G.post(a).ok, true, 'a known note is answered also when the limit is reached');
});
test('script: an existing sheet keeps its rows, formulas and own columns, and setUp can run again', () => {
  const old = ['1 Dec', 'Got confused', 'An older note', '', 'v160', '', 'facts', 'oldnote01'], G = google({ rows: [[...EIGHT, 'My review'], [...old, 'done'], [...old.slice(0, 7), 'oldnote02', { formula: '=A2' }], ['', '', '', '', '', '', '', '', 'todo later']] });
  const before = JSON.stringify(G.tab.map(r => r.slice(0, 9))); G.setUp(); G.setUp(); assert.equal(JSON.stringify(G.tab.map(r => r.slice(0, 9))), before); assert.equal(G.tab[0].filter(h => h === 'Status').length, 1);
  assert.equal(G.post(note({ id: 'oldnote01' })).ok, true); assert.equal(G.notes().length, 3, 'an old id is known'); G.post(note({ text: 'New one' }));
  assert.equal(G.tab[3][2], 'New one', 'the row after the last note'); assert.equal(G.tab[3][8], 'todo later', 'a column of your own is left alone'); assert.deepEqual(G.tab[2][8], { formula: '=A2' });
  const own = google({ rows: [[...EIGHT, 'Status'], [...old, 'mine']] }); own.setUp(); own.post(note()); assert.equal(own.notes().at(-1).Status, '', 'a Status column you made yourself is not filled in');
  const moved = google({ rows: [['Mine', 'Id', ...EIGHT.slice(0, 7)], ['x', 'oldnote01', ...old.slice(0, 7)]] }); moved.setUp(); moved.post(note({ text: 'M' })); assert.equal(moved.notes().at(-1).Note, 'M'); assert.equal(moved.post(note({ id: 'oldnote01' })).ok, true); assert.equal(moved.notes().length, 2);
  const other = google({ rows: [['Something', 'else'], ['a', 'b']] }), o = JSON.stringify(other.tab); assert.throws(() => other.setUp(), /no "When" column/); assert.equal(JSON.stringify(other.tab), o);
});

/* ---------- the app, against the script behind a redirect ---------- */
let srv, br;
test.before(async () => { srv = await serve(); br = await launch(); });
test.after(async () => { await br.close(); await srv.close(); });

async function receiver(G) {
  const R = { sent: [], how: 'ok', delay: 0 }, out = new Map();
  const listen = f => new Promise(r => { const s = http.createServer(f); s.listen(0, '127.0.0.1', () => r(s)); });
  const echo = await listen((q, a) => { const t = out.get(q.url); a.writeHead(200, { 'content-type': 'application/json', ...(R.how === 'unreadable' ? {} : { 'access-control-allow-origin': '*' }) }); a.end(R.how === 'page' ? '<html>Sign in</html>' : R.how === 'wrong' ? '{"ok":true,"id":"someoneelse"}' : t); });
  const exec = await listen((q, a) => { let b = ''; q.setEncoding('utf8'); q.on('data', d => { b += d; }); q.on('end', async () => { if (q.method !== 'POST') { a.writeHead(405); return a.end(); } R.sent.push(b); const t = JSON.stringify(G.post(b)); await new Promise(r => setTimeout(r, R.delay)); if (R.how === 'lost') return q.socket.destroy(); const k = '/echo' + out.size; out.set(k, t); a.writeHead(302, { location: 'http://127.0.0.1:' + echo.address().port + k, 'access-control-allow-origin': '*' }); a.end(); }); });
  R.url = 'http://127.0.0.1:' + exec.address().port + '/exec'; R.close = () => { exec.close(); echo.close(); }; return R;
}
/* the app only accepts https addresses, so the test hands it one and the browser goes to the local server in its place */
const start = async (vp, R) => {
  const ctx = await br.newContext({ viewport: vp, hasTouch: vp.width < 800 });
  await ctx.addInitScript(u => { if (!u) { window.UW_FEEDBACK_TO = ''; return; } window.UW_FEEDBACK_TO = 'https://feedback.test/exec'; const f = window.fetch; window.fetch = (a, b) => f(a === 'https://feedback.test/exec' ? u : a, b); }, R ? R.url : '');
  const p = await open(ctx, srv.origin, 'test.html', { query: '?keep&nosplash' }); await p.waitForFunction(() => window.UWFEED && window.UWStore); await p.waitForTimeout(1500); return p;
};
/* a person's pace: on a phone the panel is still sliding away while the Menu opens */
const enter = async p => { await p.click('button[aria-label="Menu"]:visible'); await p.waitForTimeout(450); await p.click('.dfFb:visible'); await p.waitForFunction(() => uwFb.open); assert.equal(await p.evaluate(() => document.activeElement.tagName), 'TEXTAREA', 'ready to type, every time'); };
const text = p => p.evaluate(() => uwFb.innerText), wait = (p, s) => p.waitForFunction(x => uwFb.innerText.includes(x), s, { timeout: 8000 }), send = p => p.click('#uwFb .fF .fGo');
const box = (p, i) => p.locator('#uwFb .fO input').nth(i);
const PHONE = { width: 390, height: 844 }, WIDE = { width: 1440, height: 900 };

test('a note on its own carries only the note; each choice adds its own fields and takes them away again', { timeout: 90000 }, async () => {
  const G = google(); G.setUp(); const R = await receiver(G), p = await start(PHONE, R);
  await p.evaluate(() => { __T.S.secret = 'a private line'; __T.S.seed = 'abc123'; __T.sync(); __T.req(); });
  await enter(p); assert.equal(await p.evaluate(() => document.activeElement.tagName), 'TEXTAREA'); assert.equal(await box(p, 0).isChecked(), false); assert.equal(await box(p, 1).isChecked(), false);
  const keys = async (steps, want) => { await p.fill('#uwFb textarea', 'One line'); for (const [i, on] of steps) await box(p, i).setChecked(on); const n = R.sent.length; await send(p); await wait(p, 'Feedback sent. Thank you!'); assert.equal(R.sent.length, n + 1); const b = JSON.parse(R.sent[n]); assert.deepEqual(Object.keys(b).sort(), want); await p.click('#uwFb >> text=Write another'); return b; };
  await keys([], ['id', 'text']);
  const d = await keys([[0, true]], ['facts', 'id', 'text', 'version']); assert.match(d.version, /^v\d+$/); assert.match(d.facts, /^Medium: .+\n[\s\S]*Window: 390 × 844\nBrowser: Chrome\nSystem: \w+$/); assert.doesNotMatch(d.facts, /Mozilla|http|abc123|private line/);
  const c = await keys([[1, true]], ['id', 'picture', 'text']); assert.match(c.picture, /^data:image\/jpeg;base64,/); assert.ok(c.picture.length < 1.4e6);
  await keys([[0, true], [1, true]], ['facts', 'id', 'picture', 'text', 'version']);
  await keys([[0, true], [1, true], [0, false], [1, false]], ['id', 'text']);
  await box(p, 1).check(); await p.click('#uwFb >> text=Remove picture'); await keys([], ['id', 'text']);
  assert.equal(G.notes().length, 6); assert.equal(G.pics.length, 2); assert.equal(new Set(R.sent.map(x => JSON.parse(x).id)).size, 6); assert.deepEqual(p.errors, []); await p.context().close(); R.close();
});

test('the picture is the whole artwork and nothing else, and matches its preview', { timeout: 60000 }, async () => {
  const G = google(); G.setUp(); const R = await receiver(G), p = await start(WIDE, R);
  await enter(p); await p.fill('#uwFb textarea', 'x'); await box(p, 1).check(); await p.waitForTimeout(300);
  const r = await p.evaluate(async () => { const im = document.querySelector('#uwFb .fP img'), cv = document.getElementById('cv'), g = s => { const c = document.createElement('canvas'); c.width = 32; c.height = 32; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, 32, 32); return x.getImageData(0, 0, 32, 32).data; }; await im.decode(); const a = g(im), b = g(cv); let t = 0; for (let i = 0; i < a.length; i++) t += Math.abs(a[i] - b[i]); return { diff: t / a.length, ratio: im.naturalWidth / im.naturalHeight - cv.width / cv.height, side: Math.max(im.naturalWidth, im.naturalHeight), src: im.src }; });
  assert.ok(r.diff < 6, 'looks like the canvas: ' + r.diff); assert.ok(Math.abs(r.ratio) < .01, 'not cropped'); assert.ok(r.side <= 1000); await send(p); await wait(p, 'Thank you'); assert.equal(JSON.parse(R.sent[0]).picture, r.src);
  /* a picture that can't be made can be left out */
  await p.click('#uwFb >> text=Write another'); await p.fill('#uwFb textarea', 'y'); await p.evaluate(() => { const o = HTMLCanvasElement.prototype.toDataURL; HTMLCanvasElement.prototype.toDataURL = function () { HTMLCanvasElement.prototype.toDataURL = o; throw new Error('no'); }; }); await box(p, 1).check(); await wait(p, 'couldn’t be made'); await send(p); await wait(p, 'Remove the picture to send'); assert.equal(R.sent.length, 1); await p.click('#uwFb >> text=Remove picture'); await send(p); await wait(p, 'Thank you');
  await p.context().close(); R.close();
});

test('never says sent unless it was: every failure keeps the note, and a retry is the same note', { timeout: 120000 }, async () => {
  const G = google(); G.setUp(); const R = await receiver(G), p = await start(PHONE, R), UNSURE = 'I couldn’t confirm delivery. Your note is still here.';
  await enter(p); await send(p); await wait(p, 'few words'); await p.fill('#uwFb textarea', 'It froze');
  const press = async s => { await send(p); await wait(p, s); assert.equal(await p.inputValue('#uwFb textarea'), 'It froze'); assert.equal(await p.locator('#uwFb .fF button >> text=Try again').isVisible(), true); assert.equal(await p.locator('#uwFb >> text=Copy note').isVisible(), true); };
  G.busy = true; await press('Too many notes at once'); G.busy = false; G.access = false; await press('can’t be received right now'); G.access = true; assert.equal(G.notes().length, 0);
  await p.context().setOffline(true); await press('You’re offline'); await p.context().setOffline(false);
  for (const how of ['lost', 'unreadable', 'page', 'wrong']) { R.how = how; await press(UNSURE); assert.equal(G.notes().length, 1, how); }
  /* closing and opening again keeps it, nothing goes to storage, and the retry is byte for byte the first one */
  await p.keyboard.press('Escape'); assert.doesNotMatch(await p.evaluate(() => JSON.stringify({ ...localStorage })), /It froze/); await enter(p); assert.equal(await p.inputValue('#uwFb textarea'), 'It froze'); assert.match(await text(p), /couldn’t confirm/);
  R.how = 'ok'; await send(p); await wait(p, 'Feedback sent. Thank you!'); assert.equal(G.notes().length, 1); assert.equal(new Set(R.sent).size, 1); assert.equal(await p.inputValue('#uwFb textarea'), '');
  /* a changed note is a new one */
  await p.click('#uwFb >> text=Write another'); await p.fill('#uwFb textarea', 'It froze'); R.how = 'lost'; await press(UNSURE); await p.fill('#uwFb textarea', 'It froze twice'); R.how = 'ok'; await send(p); await wait(p, 'Thank you'); assert.equal(G.notes().length, 3);
  /* the picture is lost: said, also when the first answer went missing */
  await p.click('#uwFb >> text=Write another'); await p.fill('#uwFb textarea', 'It froze'); await box(p, 1).check(); G.pictureFails = true; R.how = 'lost'; await press(UNSURE); R.how = 'ok'; await send(p); await wait(p, 'Your note arrived, but the picture didn’t.'); assert.equal(G.notes().length, 4);
  assert.deepEqual(p.errors, []); await p.context().close(); R.close();
});

test('duplicate taps send once, two testers both arrive, and closing while it sends is safe', { timeout: 90000 }, async () => {
  const G = google(); G.setUp(); const R = await receiver(G), [a, b] = await Promise.all([start(PHONE, R), start(WIDE, R)]); R.delay = 700;
  await enter(a); await enter(b); await a.fill('#uwFb textarea', 'A'); await b.fill('#uwFb textarea', 'B');
  await Promise.all([a, b].map(p => p.evaluate(() => { const g = document.querySelector('#uwFb .fF .fGo'); for (let i = 0; i < 5; i++) g.click(); })));
  await Promise.all([wait(a, 'Thank you'), wait(b, 'Thank you')]); assert.equal(R.sent.length, 2); assert.deepEqual(G.notes().map(n => n.Note).sort(), ['A', 'B']);
  await a.click('#uwFb >> text=Write another'); await a.fill('#uwFb textarea', 'C'); await send(a); await a.keyboard.press('Escape'); await a.waitForSelector('.uwFbN >> text=Feedback sent. Thank you!'); await enter(a); assert.equal(await a.inputValue('#uwFb textarea'), ''); assert.equal(G.notes().length, 3);
  await a.context().close(); await b.context().close(); R.close();
});

test('the limit is shown, nothing is cut, and a note can be discarded', { timeout: 60000 }, async () => {
  const G = google(); G.setUp(); const R = await receiver(G), p = await start(WIDE, R);
  await enter(p); assert.match(await text(p), /Up to 4,000 characters/); await p.fill('#uwFb textarea', 'x'.repeat(4001)); assert.match(await text(p), /4,001 of 4,000/); await send(p); await wait(p, 'Nothing was cut or sent'); assert.equal((await p.inputValue('#uwFb textarea')).length, 4001); assert.equal(R.sent.length, 0);
  await p.fill('#uwFb textarea', '한'.repeat(4000)); await send(p); await wait(p, 'Thank you'); assert.equal(G.notes()[0].Note.length, 4000);
  await p.click('#uwFb >> text=Write another'); await p.fill('#uwFb textarea', 'never mind'); await p.click('#uwFb >> text=Discard note'); assert.equal(await p.inputValue('#uwFb textarea'), ''); await p.keyboard.press('Escape'); await enter(p); assert.equal(await p.inputValue('#uwFb textarea'), ''); assert.equal(R.sent.length, 1); await p.context().close(); R.close();
});

const place = p => p.evaluate(() => { const v = e => e && e.offsetWidth > 0; return JSON.stringify({ S: JSON.stringify(__T.S), history: UWStore.state.history.entries.length, look: document.body.className.split(' ').sort().join(' '), section: [...document.querySelectorAll('.wsName')].filter(v).map(e => e.textContent), number: [...document.querySelectorAll('.fkN[aria-pressed=true]')].filter(v).map(e => e.dataset.id), scroll: document.querySelector('.bench .panels').scrollTop, frame: document.getElementById('frame').style.cssText.split('; ').map(x => x.replace(/;$/, '')).sort().join() }); });
for (const [name, vp, set] of [['phone', PHONE], ['phone on its side', { width: 844, height: 390 }], ['small phone, dark, larger controls', { width: 320, height: 568 }, ['co-big', 'dark']], ['desktop', WIDE], ['desktop, Compose, dark', WIDE, ['loC', 'dark']]]) test('leaves Formula, the number and a second medium exactly as they were: ' + name, { timeout: 90000 }, async () => {
  const G = google(); G.setUp(); const R = await receiver(G), p = await start(vp, R);
  await p.evaluate(s => { for (const c of s) if (c === 'dark') document.documentElement.dataset.dfMode = 'dark'; else { if (c === 'loC') document.body.classList.remove('loH'); document.body.classList.add(c); } }, set || []);
  await p.evaluate(() => { __T.presetApply('fs11'); __T.S.kind = 'formula'; __T.S.preset = 'fs11'; __T.sync(); __T.req(); }); await p.waitForTimeout(900);
  if (!await p.locator('.fkN:visible').count()) { const o = p.locator('.hyPgM:visible, .wsTab[data-s=shape]:visible').first(); if (await o.count()) await o.click(); await p.waitForTimeout(700); }
  const num = p.locator('.fkN:visible').first(); await num.scrollIntoViewIfNeeded(); await num.click(); await p.waitForTimeout(900);
  const round = async want => {
    const was = await place(p), n = R.sent.length; await enter(p); await p.keyboard.type('z x 1 2 '); assert.equal(JSON.parse(await place(p)).S, JSON.parse(was).S, 'typing does not reach the artwork');
    const fits = await p.evaluate(() => { const d = uwFb.getBoundingClientRect(), g = document.querySelector('#uwFb .fF .fGo').getBoundingClientRect(), t = document.querySelector('#uwFb textarea').getBoundingClientRect(); return d.left >= 0 && d.right <= innerWidth && d.bottom <= innerHeight + 1 && g.bottom <= innerHeight && t.top >= d.top && uwFb.scrollWidth <= uwFb.clientWidth; }); assert.ok(fits, 'Send and the text box are on the screen');
    await box(p, 0).check(); await box(p, 1).check(); await send(p); await wait(p, 'Thank you'); assert.match(JSON.parse(R.sent[n]).facts, want); await p.keyboard.press('Enter'); await p.waitForFunction(() => !uwFb.open); await p.waitForTimeout(1000);
    assert.equal(await place(p), was); assert.equal(await p.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Menu', 'focus is back on what opened it');
  };
  await round(/^Medium: Formula\nStarting point: Passionflower\nSection: Shape & equation\n/);
  await p.evaluate(() => { const k = Object.keys(__T.PRESETS).find(q => __T.PRESETS[q].kind === 'burst'); __T.presetApply(k); __T.S.kind = 'burst'; __T.S.preset = ''; __T.sync(); __T.req(); }); /* drawn, not only asked for: a slow machine still shows the last medium's background here */ await p.waitForFunction(() => { const x = document.createElement('i'); x.style.background = __T.PAL[__T.S.palette].bg; return document.getElementById('frame').style.background === x.style.background; }); await p.waitForTimeout(1200); await round(/^Medium: Burst\n(?!Starting)/);
  assert.deepEqual(p.errors, []); await p.context().close(); R.close();
});

test('keyboard only: opens, stays inside, and closes', { timeout: 60000 }, async () => {
  const p = await start(WIDE, null); await p.locator('button[aria-label="Menu"]:visible').focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(400); await p.locator('.dfFb:visible').focus(); await p.keyboard.press('Enter'); await p.waitForFunction(() => uwFb.open);
  for (let i = 0; i < 24; i++) { await p.keyboard.press('Tab'); assert.ok(await p.evaluate(() => document.activeElement === document.body || uwFb.contains(document.activeElement))); }
  assert.deepEqual(await p.evaluate(() => [...uwFb.querySelectorAll('button,input,textarea')].filter(e => e.offsetWidth && !(e.getAttribute('aria-label') || e.textContent.trim() || e.closest('label'))).length), 0); await p.keyboard.press('Escape'); assert.equal(await p.evaluate(() => uwFb.open), false);
  await p.context().close();
});

test('with no address yet the note is only copied, and the form says so', { timeout: 60000 }, async () => {
  const p = await start(WIDE, null);
  await p.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: srv.origin }); const asked = []; p.on('request', r => { if (r.method() === 'POST') asked.push(r.url()); });
  await enter(p); assert.match(await text(p), /isn’t connected[\s\S]*nothing is sent/); await p.fill('#uwFb textarea', 'Hello'); await p.click('#uwFb [data-k=idea]'); await send(p); await wait(p, 'Copied'); assert.equal(await p.evaluate(() => navigator.clipboard.readText()), 'I wish I could…\n\nHello'); assert.deepEqual(asked, []); await p.context().close();
});

test('with a phone keyboard open, the text box and Send stay in the part that is left', { timeout: 60000 }, async () => {
  /* a headless browser has no keyboard: the visible part is made smaller the way iOS reports it */
  const p = await start(PHONE, null); await enter(p);
  for (const [h, top] of [[420, 0], [330, 60]]) { const r = await p.evaluate(([h, top]) => { const v = window.visualViewport; Object.defineProperty(v, 'height', { value: h, configurable: true }); Object.defineProperty(v, 'offsetTop', { value: top, configurable: true }); v.dispatchEvent(new Event('resize')); const q = s => document.querySelector(s).getBoundingClientRect(); return [q('#uwFb').top, q('#uwFb textarea').top, q('#uwFb textarea').bottom, q('#uwFb .fF .fGo').top, q('#uwFb .fF .fGo').bottom]; }, [h, top]); assert.ok(r[0] >= top && r[1] >= top && r[2] <= r[3] && r[4] <= top + h, h + ': ' + r); }
  await p.context().close();
});

/* the editor people get (v164): the form is under More */
for (const [name, vp] of [['phone', PHONE], ['desktop', WIDE]]) test('in the editor: under More, says which section is open, and gives the piece and the focus back: ' + name, { timeout: 90000 }, async () => {
  const G = google(); G.setUp(); const R = await receiver(G), ctx = await br.newContext({ viewport: vp, hasTouch: vp.width < 800 });
  await ctx.addInitScript(u => { window.UW_FEEDBACK_TO = 'https://feedback.test/exec'; const f = window.fetch; window.fetch = (a, b) => f(a === 'https://feedback.test/exec' ? u : a, b); }, R.url);
  const p = await open(ctx, srv.origin, 'test.html', { editor: true }); await p.waitForFunction(() => window.__SM && window.UWFEED && document.querySelector('#smPick .smT.on')); await p.waitForTimeout(600);
  await p.evaluate(() => { __SM.go('starts', 'glyphs'); document.querySelector('#smPick .smT').click(); }); await p.waitForTimeout(1500);
  const state = () => p.evaluate(() => JSON.stringify([__WS.now(), __SM.at(), __SM.view, __SM.sec, document.getElementById('cv').width]));
  const more = async () => { await p.click('#smHead .smMo'); await p.locator('#smMore button', { hasText: 'Send feedback' }).click(); await p.waitForFunction(() => uwFb.open); assert.equal(await p.evaluate(() => document.activeElement.tagName), 'TEXTAREA'); };
  for (const [sec, want] of [['colour', /\nSection: Colour\n/], ['motion', /\nSection: Motion\n/], ['', /^(?![\s\S]*Section)/]]) {
    await p.evaluate(s => __SM.go(s ? 'sec' : 'list', s || undefined), sec); await p.waitForTimeout(1600); const was = await state(), n = R.sent.length;
    await more(); await p.keyboard.type('z x 1 2 '); await box(p, 0).check(); await box(p, 1).check(); await send(p); await wait(p, 'Thank you'); assert.match(JSON.parse(R.sent[n]).facts, want);
    await p.keyboard.press('Enter'); await p.waitForFunction(() => !uwFb.open); await p.waitForTimeout(900); assert.equal(await state(), was, 'nothing moved: ' + sec); assert.equal(await p.evaluate(() => document.activeElement.className), 'smMo', 'focus is back on More');
  }
  await more(); await p.fill('#uwFb textarea', 'Half a thought'); await p.keyboard.press('Escape'); await p.waitForTimeout(400); assert.equal(await p.isVisible('#smHead'), true); await more(); assert.equal(await p.inputValue('#uwFb textarea'), 'Half a thought');
  assert.equal(G.notes().length, 3); assert.equal(G.pics.length, 3); assert.deepEqual(p.errors, []); await ctx.close(); R.close();
});

test('in the editor: Undo and Escape pressed on a button of the form stay in the form', { timeout: 90000 }, async () => {
  const ctx = await br.newContext({ viewport: PHONE, hasTouch: true }); await ctx.addInitScript(() => { window.UW_FEEDBACK_TO = ''; });
  const p = await open(ctx, srv.origin, 'test.html', { editor: true }); await p.waitForFunction(() => window.__SM && window.UWFEED && document.querySelector('#smPick .smT.on')); await p.waitForTimeout(600);
  await p.evaluate(() => { __SM.go('starts', 'glyphs'); document.querySelector('#smPick .smT').click(); }); await p.waitForTimeout(1500);
  await p.evaluate(() => __WS.part('colour')); await p.waitForTimeout(900); await p.evaluate(() => __SM.go('sec', 'colour')); await p.waitForTimeout(1600);
  const state = () => p.evaluate(() => JSON.stringify([__WS.now(), __SM.at(), __SM.view, __SM.sec])), was = await state(); assert.equal(await p.locator('#smHead [aria-label=Undo]').isEnabled(), true, 'there is something to undo');
  await p.click('#smHead .smMo'); await p.locator('#smMore button', { hasText: 'Send feedback' }).click(); await p.waitForFunction(() => uwFb.open);
  for (const key of ['Control+z', 'Meta+z', 'Control+Shift+z', 'Control+y']) { await p.locator('#uwFb [data-k=idea]').focus(); await p.keyboard.press(key); await p.waitForTimeout(250); assert.equal(await state(), was, key); }
  await p.locator('#uwFb [data-k=idea]').focus(); await p.keyboard.press('Escape'); await p.waitForTimeout(700); assert.equal(await p.evaluate(() => uwFb.open), false); assert.equal(await state(), was, 'Escape closes the form only');
  assert.deepEqual(p.errors, []); await ctx.close();
});

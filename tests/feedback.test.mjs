// Send feedback: what leaves the app, when it says "Sent", and what the Google Sheet script does with it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { ROOT, needBuild, serve, launch, open } from './helpers.mjs';

needBuild();
let srv, br;
test.before(async () => { srv = await serve(); br = await launch(); });
test.after(async () => { await br.close(); await srv.close(); });

const TO = 'https://feedback.test/exec';
/* The real Code.gs, run against a small stand-in for Google's services. */
const sheets = () => {
  const rows = [], pics = [], cache = {}; let made = false;
  const range = (r, c, n = 1, m = 1) => { const o = { setFontWeight: () => o, setVerticalAlignment: () => o, setWrap: () => o, setValue: v => { rows[r - 1][c - 1] = v; return o; }, createTextFinder: t => ({ matchEntireCell: () => ({ findNext: () => rows.slice(r - 1, r - 1 + n).some(x => String(x[c - 1]) === t) ? {} : null }) }) }; return o; };
  const s = { appendRow: r => rows.push(r), getRange: range, setFrozenRows() {}, setColumnWidth() {}, setRowHeight() {}, getLastRow: () => rows.length, insertImage: (b, c, r) => { pics.push([b, c, r]); const im = { getWidth: () => 1000, getHeight: () => 700, setWidth: () => im, setHeight: () => im }; return im; } };
  const text = t => ({ t, setMimeType() { return this; } });
  const g = { SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => made ? s : null, insertSheet: () => { made = true; return s; } }), flush() {} }, ContentService: { createTextOutput: text, MimeType: { JSON: 1 } }, LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) }, CacheService: { getScriptCache: () => ({ get: k => cache[k], put: (k, v) => { cache[k] = v; } }) }, Utilities: { newBlob: b => b, base64Decode: b => Buffer.from(b, 'base64') } };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'tools/feedback/Code.gs'), 'utf8'), g);
  return { rows, pics, post: raw => JSON.parse(g.doPost({ postData: { contents: raw } }).t) };
};
const start = async (vp, to = TO) => {
  const ctx = await br.newContext({ viewport: vp, hasTouch: vp.width < 800 }), p = await ctx.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(String(e)));
  await p.addInitScript(t => { window.UW_FEEDBACK_TO = t; }, to); await p.goto(srv.origin + '/build/test.html?keep&nosplash'); await p.waitForFunction(() => window.__T && window.UWFEED && window.UWStore); await p.waitForTimeout(1500); return p;
};
const enter = async p => { await p.click('button[aria-label="Menu"]:visible'); await p.click('.dfFb:visible'); await p.waitForFunction(() => { const g = document.querySelector('#uwFb .fGo'); return g && !g.disabled; }); };
const said = p => p.evaluate(() => document.querySelector('#uwFb .fS').textContent);

for (const vp of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) test('a note reaches the sheet once, with only what was shown, at ' + vp.width, { timeout: 60000 }, async () => {
  const G = sheets(), p = await start(vp), sent = [];
  await p.route(TO, r => { sent.push(r.request().postData()); r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(G.post(r.request().postData())) }); });
  await p.evaluate(() => { __T.S.secret = 'a private line'; __T.S.seed = 'abc123'; __T.sync(); __T.req(); });
  await enter(p); const before = await p.evaluate(() => JSON.stringify(__T.S));
  await p.keyboard.type('=The colours z x 1 2 are lovely'); await p.click('#uwFb [data-k=love]');
  assert.equal(sent.length, 0, 'nothing leaves before Send');
  assert.equal(await p.evaluate(() => JSON.stringify(__T.S)), before, 'typing does not reach the artwork');
  const shown = await p.evaluate(() => document.querySelector('#uwFb pre').textContent);
  await p.click('#uwFb .fGo:visible'); await p.waitForFunction(() => /arrived/.test(document.querySelector('#uwFb').innerText));
  const b = JSON.parse(sent[0]); assert.equal(b.picture, '', 'no picture unless asked'); assert.equal(b.facts, shown); assert.doesNotMatch(sent[0], /private line/);
  assert.equal(G.rows.length, 2); assert.equal(G.rows[1][1], 'Loves it'); assert.equal(G.rows[1][2], "'=The colours z x 1 2 are lovely", 'never a formula'); assert.match(G.rows[1][6], /Version: v\d+/);
  /* a second one, with the picture */
  await p.click('#uwFb >> text=Write another'); await p.fill('#uwFb textarea', 'Second'); await p.check('#uwFb input[type=checkbox]'); await p.click('#uwFb .fGo:visible'); await p.waitForFunction(() => /arrived/.test(document.querySelector('#uwFb').innerText));
  assert.equal(G.rows.length, 3); assert.equal(G.pics.length, 1); assert.deepEqual([...G.pics[0][0].subarray(0, 2)], [0xff, 0xd8], 'a real JPEG'); assert.ok(sent[1].length < 1e6, 'small enough to send');
  await p.keyboard.press('Escape'); assert.equal(await p.evaluate(() => document.querySelector('#uwFb').open), false); assert.deepEqual(p.errors, []); await p.context().close();
});

test('never says Sent unless it was stored: refused, broken, offline and lost answers keep the note', { timeout: 90000 }, async () => {
  const G = sheets(), p = await start({ width: 390, height: 844 }); let how = 'refuse';
  await p.route(TO, r => { const raw = r.request().postData(), cors = { 'access-control-allow-origin': '*' }; if (how === 'refuse') return r.fulfill({ status: 200, headers: cors, body: '{"ok":false,"why":"busy"}' }); if (how === 'page') return r.fulfill({ status: 200, headers: cors, body: '<html>Sign in</html>' }); const a = G.post(raw); if (how === 'lost') return r.abort(); r.fulfill({ status: 200, headers: cors, body: JSON.stringify(a) }); });
  await enter(p); await p.click('#uwFb .fGo:visible'); assert.match(await said(p), /few words/);
  await p.fill('#uwFb textarea', 'It froze');
  const press = async re => { await p.click('#uwFb .fGo:visible'); await p.waitForFunction(s => new RegExp(s).test(document.querySelector('#uwFb').innerText), re, { timeout: 8000 }); };
  await press('Too many notes'); how = 'page'; await press('wasn’t sent'); how = 'lost'; await press('wasn’t sent'); assert.equal(G.rows.length, 2);
  await p.context().setOffline(true); await press('offline'); await p.context().setOffline(false);
  await p.reload(); await p.waitForFunction(() => window.UWFEED); await p.waitForTimeout(1500); await enter(p);
  assert.equal(await p.inputValue('#uwFb textarea'), 'It froze', 'the draft is there after reopening');
  how = 'ok'; await press('arrived'); assert.equal(G.rows.length, 2, 'the note whose answer was lost is not added twice');
  await p.context().close();
});

test('with no address yet, the note is copied, never claimed as sent', { timeout: 60000 }, async () => {
  const p = await start({ width: 1440, height: 900 }, ''); await p.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: srv.origin }); const asked = []; p.on('request', r => { if (r.method() === 'POST') asked.push(r.url()); });
  if (await p.evaluate(() => !!window.UW_FEEDBACK_TO)) return p.context().close(); /* a build with an address built in */
  await enter(p); await p.fill('#uwFb textarea', 'Hello'); assert.equal(await p.textContent('#uwFb .fGo:visible'), 'Copy'); await p.click('#uwFb .fGo:visible'); await p.waitForFunction(() => /Copied/.test(document.querySelector('#uwFb').innerText));
  assert.match(await p.evaluate(() => navigator.clipboard.readText()), /Un³ feedback[\s\S]*Hello[\s\S]*Version: v/); assert.deepEqual(asked, []); await p.context().close();
});

test('the script refuses junk and floods', () => {
  const G = sheets(); for (const raw of ['', 'no', '{}', '{"id":"abcdefgh1","text":" "}', '{"id":"../x","text":"a"}']) assert.equal(G.post(raw).ok, false);
  let ok = 0; for (let i = 0; i < 130; i++) ok += G.post(JSON.stringify({ id: 'abcdefgh' + i, text: 'x' })).ok; assert.equal(ok, 120);
});

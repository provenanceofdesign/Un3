// Glyphs picks its characters from one ink table (tools/src/ink.js) instead of measuring them on each device.
// If a character or a writing system is added without running tools/ink_table.mjs again, it would silently never be drawn.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { BUILD, needBuild, launch, open } from './helpers.mjs';

needBuild();

test('the ink table knows every character in every font, and new pieces do not depend on what the device measures', async t => {
  const src = fs.readFileSync(path.join(BUILD, 'test.html'), 'utf8'), hook = 'const GL={};let ready=false;';
  assert.ok(src.includes(hook));
  const html = src.replace(hook, hook + 'window.__ink={INK:k=>INK(k),GL,TYPES,SETS,all:()=>ALLCH(),ramp:k=>rampOf(k)};');
  const srv = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const br = await launch();
  t.after(async () => { await br.close(); srv.close(); });
  const page = await open(await br.newContext({ viewport: { width: 1280, height: 900 } }), 'http://127.0.0.1:' + srv.address().port, 'test.html');
  const r = await page.evaluate(() => {
    const I = window.__ink, T = window.__T, keep = T.S, missing = [], short = [];
    for (const f of Object.keys(I.TYPES)) for (const c of I.all()) if (!I.INK(f).get(c)) missing.push(f + ' ' + c);
    const piece = (rver, pin) => { const A = T.presetApply('gate', JSON.parse(JSON.stringify(keep))); A.kind = 'glyphs'; A.seed = '5dcec8'; A.rver = rver; if (pin) A.sdPin = ['5dcec8', 'a1b2c3', 'd4e5f6', 2]; T.S = A; return T.compute(800, 600, 0).C.join('|'); };
    T.S = Object.assign(JSON.parse(JSON.stringify(keep)), { kind: 'glyphs', rver: T.RVER });
    for (const s of Object.keys(I.SETS)) if (I.ramp(s).length < 3) short.push(s);
    const kept = piece(T.RVER, 1), now = piece(T.RVER), old = piece('2026-12-26.fill');
    /* another device: every letter measures differently */
    const cov = {}; let i = 0; for (const c in I.GL) { cov[c] = I.GL[c].cov; I.GL[c].cov = ((i++ * 7919) % 997) / 997 + .01; }
    for (const s in I.SETS) I.SETS[s].ramp = I.SETS[s].ramp.slice().sort((a, b) => I.GL[a].cov - I.GL[b].cov);
    const kept2 = piece(T.RVER, 1), now2 = piece(T.RVER), old2 = piece('2026-12-26.fill');
    T.S = keep;
    return { missing: missing.slice(0, 10), short, same: now === now2, kept: kept === kept2 && kept !== now, oldFollowsDevice: old !== old2 };
  });
  assert.deepEqual(r.missing, [], 'run: node tools/ink_table.mjs, then python3 tools/make.py');
  assert.deepEqual(r.short, []);
  assert.ok(r.same, 'a new piece shows the same characters whatever the device measures');
  assert.ok(r.kept, 'and so does one whose letters were set down in new places');
  assert.ok(r.oldFollowsDevice, 'an older piece keeps the order its device measures, as before');
});

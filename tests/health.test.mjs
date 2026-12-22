// The defects found in the v128 health review (12-22). Each test fails on v128.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { launch, open, serve } from './helpers.mjs';

let srv, br;
test.before(async () => { srv = await serve(); br = await launch(); });
test.after(async () => { await br.close(); await srv.close(); });

for (const [width, height] of [[1470, 900], [390, 844]]) test(`Left alone, the panel does nothing (${width})`, async () => {
  const ctx = await br.newContext({ viewport: { width, height } }), p = await open(ctx, srv.origin);
  for (const k of ['babel', 'score0', 'fs0', 'bx0', 'city0', 'aur1', 'cont1', 'flow3', 'dia8']) {
    await p.evaluate(k => { __T.presetApply(k); __T.S.kind = __T.PRESETS[k].kind || 'glyphs'; __T.sync(); __T.record(); __T.req(); }, k);
    await p.waitForTimeout(1500);
    /* a few housekeeping timers are fine, and handles on the art follow it on every frame while they show; a panel rewritten on every frame (60 a second) is a loop */
    const n = await p.evaluate(() => new Promise(r => { let n = 0; const m = new MutationObserver(ms => { if (ms.some(x => x.attributeName === 'hidden')) n++; }); m.observe(document.querySelector('.bench .panels'), { subtree: true, attributes: true, attributeFilter: ['hidden'] }); setTimeout(() => { m.disconnect(); r(n); }, 1000); }));
    assert.ok(n < 15, `${k}: the panel was rewritten ${n} times in a second`);
  }
  await ctx.close();
});

test('Redo survives closing the app after undoing to the very first step', async () => {
  const ctx = await br.newContext({ viewport: { width: 1470, height: 900 } }), start = async () => { const p = await open(ctx, srv.origin, 'index.html', { query: '?nosplash' }); await p.waitForTimeout(1500); return p; };
  let p = await start();
  await p.evaluate(() => document.querySelector('#presets .chip[data-k="city0"]').click()); await p.waitForTimeout(1500);
  await p.evaluate(() => document.getElementById('back').click()); await p.waitForTimeout(1200);
  assert.equal(await p.evaluate(() => document.getElementById('back').disabled), true, 'at the first step');
  await p.close();
  for (let i = 0; i < 2; i++) { p = await start(); assert.equal(await p.evaluate(() => document.getElementById('fwd').disabled), false, `Redo is there after reopening ${i + 1}`); if (!i) await p.close(); }
  await p.evaluate(() => document.getElementById('fwd').click()); await p.waitForTimeout(400);
  assert.equal(await p.evaluate(() => document.body.dataset.kind), 'city');
  await ctx.close();
});

const said = p => p.evaluate(() => [...document.querySelectorAll('.stNote.on')].map(e => e.textContent).join());
for (const [width, height] of [[1470, 900], [390, 844]]) test(`Export file saves the picture and says so, or says that it did not (${width})`, async () => {
  const ctx = await br.newContext({ viewport: { width, height }, acceptDownloads: true }), p = await open(ctx, srv.origin);
  const press = async () => { await p.locator('.dfSave').locator('visible=true').first().click(); await p.waitForTimeout(400); await p.locator('.stDrop :text("Export file")').first().click(); };
  await p.evaluate(() => { __T.S.secret = 'hello'; __T.S.seed = 'abc123'; __T.sync(); __T.record(); }); await p.waitForTimeout(800);
  const [d] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }), press()]);
  assert.equal(d.suggestedFilename(), 'unwritten-abc123.png');
  const png = fs.readFileSync(await d.path());
  assert.equal(png.subarray(1, 4).toString(), 'PNG'); assert.ok(png.readUInt32BE(16) >= 1400, 'full export size, not the size on screen');
  assert.ok(png.includes('GlyphLoom'), 'a piece with a message carries its recipe');
  await p.waitForTimeout(200); assert.equal(await said(p), 'File exported');
  await p.waitForTimeout(2200); await p.evaluate(() => { HTMLCanvasElement.prototype.toBlob = f => f(null); });
  await press(); await p.waitForTimeout(700); assert.match(await said(p), /^Couldn’t save the file/);
  assert.deepEqual(p.errors, []); await ctx.close();
});

// v124 to v128: a Flow piece was not there after closing the app, because the panel asked for the field's centre before that code had loaded.
test('A piece from every medium is the same after closing and reopening', async () => {
  const ctx = await br.newContext({ viewport: { width: 1470, height: 900 } }), start = async () => { const p = await open(ctx, srv.origin, 'index.html', { query: '?nosplash' }); await p.waitForTimeout(1500); return p; }, look = p => p.evaluate(() => document.body.dataset.kind + document.getElementById('cv').toDataURL());
  /* a slow equation can still be drawing: the picture counts once it has stopped changing */
  const art = async p => { let a = await look(p); for (let i = 0; i < 12; i++) { await p.waitForTimeout(400); const b = await look(p); if (a === b) return a; a = b; } return a; };
  const keys = process.env.UW_ALL ? null : ['babel', 'score0', 'fs0', 'bx3', 'city0', 'aur1', 'cont1', 'flow3', 'flow4', 'dia8'];
  let p = await start(); const bad = [];
  for (const k of keys || await p.evaluate(() => [...document.querySelectorAll('#presets .chip[data-k]')].map(b => b.dataset.k))) {
    assert.ok(await p.evaluate(k => { const b = document.querySelector(`#presets .chip[data-k="${k}"]`); if (b) b.click(); return !!b; }, k), k + ' exists');
    await p.waitForTimeout(800); const was = await art(p); await p.close(); p = await start();
    if (p.errors.length) bad.push(k + ': ' + p.errors[0]); else if (await art(p) !== was) bad.push(k + ': drawn differently');
  }
  assert.deepEqual(bad, []); await ctx.close();
});

// Every starting point renders, renders the same twice (seed determinism), and still looks like its stored reference.
// Exact pixel hashes are compared when this machine's Chrome matches the one that wrote the golden file;
// otherwise the 16x12 fingerprint must stay within TOL, because text rasterisation differs between Chrome versions.
// Refresh the references on purpose with: npm run test:golden   (and say why in the commit).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, needBuild, serve, launch, open } from './helpers.mjs';
import { loadFonts, renderOne, keys, smallDiff } from './render.mjs';

needBuild();
const GOLD = path.join(ROOT, 'tests', 'golden', 'render.json');
const TOL = 2.5; // mean difference out of 255 on the 16x12 fingerprint

test('starting points render deterministically and match their references', async t => {
  const srv = await serve(), br = await launch();
  t.after(async () => { await br.close(); await srv.close(); });
  const ctx = await br.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  const page = await open(ctx, srv.origin, 'test.html');
  const fonts = await loadFonts(page);
  assert.equal(fonts.loaded, fonts.faces, 'every bundled font face loads');
  const ks = await keys(page), chrome = br.version(), out = {};
  const errors = [], unstable = [];
  for (const k of ks) {
    const a = await renderOne(page, k), b = await renderOne(page, k);
    if (a.error || b.error) { errors.push(k + ': ' + (a.error || b.error).split('\n')[0]); continue; }
    if (a.hash !== b.hash) unstable.push(k);
    out[k] = { hash: a.hash, small: a.small };
  }
  assert.deepEqual(errors, [], 'no starting point throws while rendering');
  assert.deepEqual(unstable, [], 'same settings and seed give the same pixels twice');
  assert.deepEqual(page.errors, [], 'no uncaught page errors');
  if (process.env.UW_GOLDEN === 'write') {
    fs.writeFileSync(GOLD, JSON.stringify({ chrome, size: '400x300@2', seed: '5dcec8', count: ks.length, renders: out }, null, 1) + '\n');
    t.diagnostic(`wrote ${ks.length} references (Chrome ${chrome})`);
    return;
  }
  const gold = JSON.parse(fs.readFileSync(GOLD, 'utf8'));
  const missing = Object.keys(gold.renders).filter(k => !out[k]), added = ks.filter(k => !gold.renders[k]);
  assert.deepEqual(missing, [], 'no starting point disappeared (remove it from the golden file on purpose if it was retired)');
  assert.deepEqual(added, [], 'new starting points need a reference: npm run test:golden');
  const exact = gold.chrome === chrome, changed = [], drift = [];
  for (const k of ks) {
    const d = smallDiff(out[k].small, gold.renders[k].small);
    if (d > TOL) drift.push(`${k} ${d.toFixed(2)}`);
    if (out[k].hash !== gold.renders[k].hash) changed.push(k);
  }
  assert.deepEqual(drift, [], `renders moved more than ${TOL}/255 from their reference`);
  if (exact) assert.deepEqual(changed, [], 'pixel-exact match with the references (same Chrome build)');
  else t.diagnostic(`Chrome ${chrome} differs from the golden Chrome ${gold.chrome}: ${changed.length} of ${ks.length} hashes differ, all within tolerance`);
});

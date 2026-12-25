// The four starting points refined on 12-25 (Delta, Marbling, Survey map, Night chart) keep their v141 values under UW_RETIRED,
// and with v141's renderer those values still draw what v141 drew.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, needBuild, serve, launch, open } from './helpers.mjs';
import { loadFonts, renderOne, smallDiff } from './render.mjs';

needBuild();
const REF = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests', 'golden', 'starts-v141.json'), 'utf8'));

test('the v141 versions of the refined starting points still draw the same', async t => {
  const srv = await serve(), br = await launch();
  t.after(async () => { await br.close(); await srv.close(); });
  const page = await open(await br.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 }), srv.origin, 'test.html');
  await loadFonts(page);
  await page.evaluate(() => { for (const k in UW_RETIRED) if (k.endsWith('_v141')) __T.PRESETS[k] = UW_RETIRED[k]; });
  for (const k in REF) {
    const a = await renderOne(page, k + '_v141', { rver: '2026-12-21.sems' }), b = await renderOne(page, k);
    assert.ok(!a.error, a.error);
    assert.ok(smallDiff(a.small, REF[k].small) < 0.6, `${k} is unchanged: ${smallDiff(a.small, REF[k].small)}`);
    assert.notEqual(a.hash, b.hash, `${k} was refined`);
    t.diagnostic(`${k} exact ${a.hash === REF[k].hash}`);
  }
});

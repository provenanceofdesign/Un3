// The app boots without errors at phone, tablet and desktop sizes, from an empty profile.
import test from 'node:test';
import assert from 'node:assert/strict';
import { needBuild, serve, launch, open } from './helpers.mjs';

needBuild();
const sizes = { iphone: { width: 402, height: 874 }, 'ipad-portrait': { width: 820, height: 1180 }, mac: { width: 1470, height: 900 } };

test('boots clean at every layout size', async t => {
  const srv = await serve(), br = await launch();
  t.after(async () => { await br.close(); await srv.close(); });
  for (const [name, viewport] of Object.entries(sizes)) {
    await t.test(name, async () => {
      const ctx = await br.newContext({ viewport, deviceScaleFactor: 2 });
      const page = await open(ctx, srv.origin, 'index.html', { query: '?nosplash' });
      await page.waitForTimeout(1500);
      const info = await page.evaluate(() => { const c = document.getElementById('cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = new Set(); for (let i = 0; i < d.length; i += 4 * 997) s.add(d[i] << 16 | d[i + 1] << 8 | d[i + 2]); return { w: c.width, h: c.height, colours: s.size }; });
      assert.deepEqual(page.errors, [], 'no uncaught errors while booting');
      assert.ok(info.w > 100 && info.h > 100, 'art canvas has a size');
      assert.ok(info.colours > 1, 'art canvas is not blank');
      await ctx.close();
    });
  }
});

test('The Collection has one name, on every size', async t => {
  const srv = await serve(), br = await launch(); t.after(async () => { await br.close(); await srv.close(); });
  for (const width of [390, 1470]) { const p = await open(await br.newContext({ viewport: { width, height: 844 } }), srv.origin, 'index.html', { query: '?nosplash' }); assert.match(await p.evaluate(() => document.getElementById('album').textContent), /Collection/); assert.doesNotMatch(await p.evaluate(() => document.getElementById('album').textContent + document.getElementById('album').getAttribute('aria-label')), /masterpiece/i); }
});

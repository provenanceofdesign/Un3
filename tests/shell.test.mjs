// Web app shell: the page links its manifest, starts its service worker, and opens again with no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { needBuild, serve, launch, open } from './helpers.mjs';

needBuild();
test('the web app installs its offline shell and reopens without a network', { timeout: 120000 }, async t => {
  const srv = await serve(), br = await launch();
  t.after(async () => { await br.close(); await srv.close(); });
  const ctx = await br.newContext({ viewport: { width: 402, height: 874 } });
  let page = await open(ctx, srv.origin, 'index.html', { query: '?nosplash' });
  assert.equal(await page.evaluate(() => document.querySelector('link[rel=manifest]').getAttribute('href')), 'manifest.webmanifest');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => caches.keys().then(k => k.length > 0));
  await page.reload({ waitUntil: 'load' }); /* second visit: now controlled, and the shell is cached */
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.waitForTimeout(1500);
  await ctx.setOffline(true);
  await page.close(); page = await open(ctx, srv.origin, 'index.html', { query: '?nosplash' });
  const ok = await page.evaluate(() => UWStore.ready.then(s => s.mode));
  assert.equal(ok, 'idb'); assert.deepEqual(page.errors, []);
  assert.ok(await page.evaluate(() => document.getElementById('cv').width > 100), 'the art canvas is up while offline');
});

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

// Up to v138 the "not found" page of a moved or broken address was stored over the app, and Un³ could not be opened any more, not even offline.
test('An error from the server never replaces the stored app', { timeout: 120000 }, async t => {
  const srv = await serve(), br = await launch(); let broken = false;
  const px = (await import('node:http')).createServer(async (q, r) => { if (broken) { r.writeHead(broken, { 'content-type': 'text/html' }); return r.end('<title>Site not found</title>'); } const a = await fetch(srv.origin + q.url); r.writeHead(a.status, { 'content-type': a.headers.get('content-type') || '', 'cache-control': 'no-store' }); r.end(Buffer.from(await a.arrayBuffer())); });
  await new Promise(r => px.listen(0, '127.0.0.1', r)); const at = `http://127.0.0.1:${px.address().port}`;
  t.after(async () => { await br.close(); await srv.close(); px.close(); });
  const ctx = await br.newContext(); let page = await open(ctx, at, '', { query: '?nosplash' });
  await page.evaluate(() => navigator.serviceWorker.ready); await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => !!navigator.serviceWorker.controller); await page.waitForTimeout(800);
  for (const code of [404, 500]) { broken = code; for (let i = 0; i < 2; i++) { await page.close(); page = await open(ctx, at, '', { query: '?nosplash' }); assert.equal(await page.evaluate(() => UWStore.ready.then(s => s.mode)), 'idb', `${code}, opening ${i + 1}`); } }
  assert.deepEqual(page.errors, []);
});

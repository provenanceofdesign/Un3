// What the user sees when the Google Fonts request for the interface font hangs (bad network, captive portal).
// Measures time to first paint with that request stalled for 8 s. MEASURED in headless Chrome on this machine.
// Usage: node tests/perf/blocked-font.mjs [file ...]   (served from build/)
import { serve, launch } from '../helpers.mjs';
const files = process.argv.slice(2).length ? process.argv.slice(2) : ['index.html'];
const srv = await serve(), br = await launch();
for (const file of files) {
  const ctx = await br.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3 }), page = await ctx.newPage();
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => setTimeout(() => r.abort().catch(() => {}), 8000));
  await page.goto(`${srv.origin}/${file}?nosplash`, { waitUntil: 'commit' });
  await page.waitForFunction(() => performance.getEntriesByType('paint').some(e => e.name === 'first-contentful-paint'), null, { timeout: 30000, polling: 100 });
  const r = await page.evaluate(() => ({ firstPaintMs: Math.round(performance.getEntriesByType('paint').find(e => e.name === 'first-contentful-paint').startTime), artReady: !!(document.getElementById('cv') && document.getElementById('cv').width > 0) }));
  console.log(file.padEnd(16), 'font request stalled 8 s -> first paint at', r.firstPaintMs, 'ms');
  await ctx.close();
}
await br.close(); await srv.close();

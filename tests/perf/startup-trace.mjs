// Where startup time goes: records a Chrome trace of one page load and sums main-thread time by kind of work.
// MEASURED in headless Chrome on this machine. Usage: node tests/perf/startup-trace.mjs [--cpu 4] [file]
import { serve, launch } from '../helpers.mjs';
const argv = process.argv.slice(2); const ci = argv.indexOf('--cpu'); const rate = ci >= 0 ? +argv.splice(ci, 2)[1] : 1; const file = argv[0] || 'index.html';
const srv = await serve(), br = await launch();
const ctx = await br.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3 });
const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
await cdp.send('Emulation.setCPUThrottlingRate', { rate });
await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
await br.startTracing(page, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'v8', 'blink', 'loading'] });
await page.goto(`${srv.origin}/${file}?nosplash`, { waitUntil: 'load' });
await page.waitForTimeout(3000 * Math.sqrt(rate));
const ev = JSON.parse((await br.stopTracing()).toString()).traceEvents;
// main renderer thread = the one with the most ParseHTML time
const X = ev.filter(e => e.ph === 'X' && e.dur);
const byT = {}; for (const e of X) if (e.name === 'ParseHTML') byT[e.pid + ':' + e.tid] = (byT[e.pid + ':' + e.tid] || 0) + e.dur;
const main = Object.entries(byT).sort((a, b) => b[1] - a[1])[0][0];
const M = X.filter(e => e.pid + ':' + e.tid === main).sort((a, b) => a.ts - b.ts || b.dur - a.dur);
// self time per event name (subtract nested children)
const self = {}, stack = [];
for (const e of M) {
  while (stack.length && stack[stack.length - 1].end <= e.ts) stack.pop();
  if (stack.length) stack[stack.length - 1].child += e.dur;
  const f = { e, end: e.ts + e.dur, child: 0 }; stack.push(f); e.__f = f;
}
for (const e of M) { const s = e.dur - Math.min(e.dur, e.__f.child); self[e.name] = (self[e.name] || 0) + s; }
const total = Object.values(self).reduce((a, b) => a + b, 0);
console.log(`\nStartup main-thread work for build/${file}, CPU x${rate} (self time, ms)`);
console.table(Object.entries(self).sort((a, b) => b[1] - a[1]).slice(0, 16).map(([name, us]) => ({ work: name, ms: +(us / 1000).toFixed(1), share: (us / total * 100).toFixed(0) + '%' })));
console.log('total main-thread work', (total / 1000).toFixed(0), 'ms');
await br.close(); await srv.close();

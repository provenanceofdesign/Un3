// Measures the main-thread cost of one undo step being saved, with a full history (300 steps).
// Usage: node tests/perf/history-write.mjs [file ...]   (files are served from build/, default: v117-test.html test.html; both need the __T test hook)
import { serve, launch, open } from '../helpers.mjs';
const files = process.argv.slice(2).length ? process.argv.slice(2) : ['v117-test.html', 'test.html'];
const srv = await serve(), br = await launch();
for (const file of files) for (const rate of [1, 4]) {
  const ctx = await br.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3 });
  const page = await open(ctx, srv.origin, file, { query: '?keep&nosplash' }); await page.waitForTimeout(1500);
  const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  const r = await page.evaluate(async () => {
    const T = window.__T, step = i => { T.S.seed = (0x300000 + i).toString(16); T.record(); };
    for (let i = 0; i < 320; i++) step(i);
    await new Promise(r => setTimeout(r, 1500));
    const ms = []; for (let i = 0; i < 40; i++) { const t = performance.now(); step(1000 + i); ms.push(performance.now() - t); await new Promise(r => setTimeout(r, 20)); }
    ms.sort((a, b) => a - b);
    let ls = 0; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); ls += (k.length + localStorage.getItem(k).length) * 2; }
    const hist = T.hist; return { steps: hist.length, medianMs: +ms[20].toFixed(2), p90Ms: +ms[36].toFixed(2), localStorageBytes: ls, stepBytes: JSON.stringify(hist[hist.length - 1]).length };
  });
  console.log(file.padEnd(12), 'cpu x' + rate, JSON.stringify(r));
  await ctx.close();
}
await br.close(); await srv.close();

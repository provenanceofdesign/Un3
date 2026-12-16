// Performance audit: measures what the page costs to load, to hold in memory and to render.
// Everything printed here is MEASURED in headless Chrome on the machine that runs it. It says nothing
// about a real iPhone, iPad or Mac; use it to compare two builds on the same machine.
//
// Usage: node tests/perf/audit.mjs [--json out.json] [--runs 5] [file]     (file is served from build/, default test.html)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { serve, launch, open, BUILD } from '../helpers.mjs';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); if (i < 0) return d; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const jsonOut = opt('--json', null), RUNS = +opt('--runs', 5), file = argv[0] || 'test.html';
const VIEWS = [
  { name: 'phone 402x874@3', viewport: { width: 402, height: 874 }, deviceScaleFactor: 3 },
  { name: 'tablet 820x1180@2', viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2 },
  { name: 'wide 1470x900@2', viewport: { width: 1470, height: 900 }, deviceScaleFactor: 2 },
];
const med = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
const r1 = v => Math.round(v * 10) / 10;
const out = { file, when: new Date().toISOString(), runs: RUNS };

// ---- 1. the file itself
{
  const src = fs.readFileSync(path.join(BUILD, file));
  const s = src.toString('utf8');
  let fontB64 = 0, faces = 0; s.replace(/url\(data:(?:font|application)\/[^;]+;base64,([A-Za-z0-9+/=]+)\)/g, (m, b) => { fontB64 += b.length; faces++; return m; });
  let img = 0; s.replace(/data:image\/[^;]+;base64,([A-Za-z0-9+/=]+)/g, (m, b) => { img += b.length; return m; });
  let js = 0; s.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/g, (m, b) => { js += b.length; return m; });
  let css = 0; s.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/g, (m, b) => { css += b.length; return m; });
  out.file_bytes = { total: src.length, gzip: zlib.gzipSync(src, { level: 9 }).length, brotli: zlib.brotliCompressSync(src).length, fontBase64: fontB64, fontFacesEmbedded: faces, imageBase64: img, scriptText: js, styleText: css - fontB64 };
}

const srv = await serve(), br = await launch();

// ---- 2. startup, per layout, normal CPU and 4x slower
out.startup = [];
for (const v of VIEWS) for (const rate of [1, 4]) {
  const rows = [];
  for (let i = 0; i < RUNS; i++) {
    const ctx = await br.newContext({ viewport: v.viewport, deviceScaleFactor: v.deviceScaleFactor });
    const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    await page.addInitScript(() => { window.__lt = []; try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true }); } catch (e) {} });
    await page.goto(`${srv.origin}/${file}?nosplash`, { waitUntil: 'load' });
    await page.waitForFunction(() => { const c = document.getElementById('cv'); return c && c.width > 0; }, null, { timeout: 120000 });
    await page.waitForTimeout(2500 * Math.sqrt(rate));
    rows.push(await page.evaluate(() => {
      const n = performance.getEntriesByType('navigation')[0], p = performance.getEntriesByType('paint').find(e => e.name === 'first-contentful-paint');
      const lt = window.__lt || []; let blocked = 0, longest = 0, lastEnd = 0;
      for (const [s, d] of lt) { blocked += Math.max(0, d - 50); longest = Math.max(longest, d); lastEnd = Math.max(lastEnd, s + d); }
      return { domInteractive: n.domInteractive, domContentLoaded: n.domContentLoadedEventEnd, load: n.loadEventEnd, fcp: p ? p.startTime : null, longTasks: lt.length, longest, blocked, quietAt: lastEnd };
    }));
    await ctx.close();
  }
  const m = {}; for (const k of Object.keys(rows[0])) m[k] = Math.round(med(rows.map(r => r[k] || 0)));
  out.startup.push({ view: v.name, cpu: rate, ...m });
}

// ---- 3. what the page holds once it is idle (DOM, canvases, fonts, memory), and after opening the pickers
const inventory = () => {
  const vw = innerWidth, vh = innerHeight, dpr = devicePixelRatio;
  const cs = [...document.querySelectorAll('canvas')]; const groups = {};
  let total = 0, onScreen = 0, shown = 0, nOn = 0, nShown = 0;
  for (const c of cs) {
    const bytes = c.width * c.height * 4, r = c.getBoundingClientRect();
    const rendered = r.width > 0 && r.height > 0 && getComputedStyle(c).visibility !== 'hidden';
    const inView = rendered && r.bottom > 0 && r.right > 0 && r.top < vh && r.left < vw;
    total += bytes; if (rendered) { shown += bytes; nShown++; } if (inView) { onScreen += bytes; nOn++; }
    let k = c.id ? '#' + c.id : (c.className && String(c.className).split(/\s+/)[0] ? '.' + String(c.className).split(/\s+/)[0] : ''); if (!k) { const p = c.closest('[id],[class]'); k = 'in ' + (p ? (p.id ? '#' + p.id : '.' + String(p.className).split(/\s+/)[0]) : '?'); }
    const g = groups[k] || (groups[k] = { n: 0, bytes: 0, inView: 0, w: c.width, h: c.height }); g.n++; g.bytes += bytes; if (inView) g.inView++;
  }
  const top = Object.entries(groups).sort((a, b) => b[1].bytes - a[1].bytes).slice(0, 14).map(([k, g]) => ({ group: k, count: g.n, MB: +(g.bytes / 1048576).toFixed(1), inView: g.inView, size: g.w + 'x' + g.h }));
  const ff = [...document.fonts];
  return { domElements: document.getElementsByTagName('*').length, canvases: cs.length, canvasMB: +(total / 1048576).toFixed(1), canvasesLaidOut: nShown, laidOutMB: +(shown / 1048576).toFixed(1), canvasesInView: nOn, inViewMB: +(onScreen / 1048576).toFixed(1), topGroups: top,
    fontFaces: ff.length, fontFacesLoaded: ff.filter(f => f.status === 'loaded').length, fontFamiliesLoaded: new Set(ff.filter(f => f.status === 'loaded').map(f => f.family)).size, dpr };
};
out.idle = [];
for (const v of VIEWS) {
  const ctx = await br.newContext({ viewport: v.viewport, deviceScaleFactor: v.deviceScaleFactor });
  const page = await open(ctx, srv.origin, file, { query: '?nosplash' }); const cdp = await ctx.newCDPSession(page);
  await page.waitForTimeout(3000);
  await cdp.send('Performance.enable'); const heap = async () => { await cdp.send('HeapProfiler.collectGarbage'); const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value])); return { jsHeapMB: +(m.JSHeapUsedSize / 1048576).toFixed(1), nodes: m.Nodes, listeners: m.JSEventListeners }; };
  const row = { view: v.name, ...(await page.evaluate(inventory)), ...(await heap()) };
  // Visit every medium the way the picker does, then count the canvases that really hold pixels.
  // A canvas only costs memory once it has a drawing context; the probe below finds that out and breaks the page, so it runs last.
  const kinds = await page.evaluate(async () => { const T = window.__T; if (!T) return 0; const ks = [...new Set(Object.values(T.PRESETS).map(p => p.kind || 'glyphs'))]; for (const k of ks) { T.S.kind = k; T.sync(); T.req(); await new Promise(r => setTimeout(r, 700)); } return ks.length; });
  await page.waitForTimeout(1500);
  const live = await page.evaluate(() => { let n = 0, b = 0, total = 0; for (const c of document.querySelectorAll('canvas')) { total++; if (c.getContext('bitmaprenderer') === null) { n++; b += c.width * c.height * 4; } } return { n, MB: +(b / 1048576).toFixed(1), total }; });
  out.idle.push({ ...row, mediumsVisited: kinds, canvasesAfterVisit: live.total, canvasesWithPixels: live.n, withPixelsMB: live.MB, jsHeapAfterMB: (await heap()).jsHeapMB });
  await ctx.close();
}

// ---- 4. render cost of every starting point at phone size (compute + draw, offscreen, median)
{
  const v = VIEWS[0], ctx = await br.newContext({ viewport: v.viewport, deviceScaleFactor: v.deviceScaleFactor });
  const page = await open(ctx, srv.origin, file, { query: '?nosplash' });
  await page.evaluate(async () => { await Promise.allSettled([...document.fonts].map(f => f.load())); });
  out.render = await page.evaluate(async ({ RUNS }) => {
    const T = window.__T; if (!T) return null; const res = [], keepS = T.S, keepG = T.G, W = 402, H = 536, sc = 3;
    const c = document.createElement('canvas'); c.width = W * sc; c.height = H * sc; const x = c.getContext('2d');
    for (const key of Object.keys(T.PRESETS)) {
      const A = T.presetApply(key, JSON.parse(JSON.stringify(keepS))), P = T.PRESETS[key];
      A.kind = P.kind || 'glyphs'; A.mono = !!P.mono; A.seed = '5dcec8'; A.rver = T.RVER; T.S = A;
      const cm = [], dr = [];
      try { for (let i = 0; i < RUNS; i++) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); const t0 = performance.now(); T.G = T.compute(W, H, 0); const t1 = performance.now(); T.draw(x, W, H, sc); x.getImageData(0, 0, 1, 1); const t2 = performance.now(); cm.push(t1 - t0); dr.push(t2 - t1); await new Promise(r => setTimeout(r, 0)); } }
      catch (e) { res.push({ key, kind: A.kind, error: String(e) }); continue; }
      const m = a => a.sort((p, q) => p - q)[a.length >> 1];
      res.push({ key, kind: A.kind, computeMs: +m(cm).toFixed(1), drawMs: +m(dr).toFixed(1), totalMs: +(m(cm) + m(dr)).toFixed(1) });
    }
    T.S = keepS; T.G = keepG; return res;
  }, { RUNS });
  await ctx.close();
}
await br.close(); await srv.close();

// ---- report
const kb = b => (b / 1024).toFixed(0) + ' KB', mb = b => (b / 1048576).toFixed(2) + ' MB';
console.log(`\nPerformance audit of build/${file}  (headless Chrome on this machine, median of ${RUNS})\n`);
const f = out.file_bytes;
console.log(`File: ${mb(f.total)}, gzip ${mb(f.gzip)}, brotli ${mb(f.brotli)}. Embedded fonts ${mb(f.fontBase64)} base64 in ${f.fontFacesEmbedded} faces, images ${kb(f.imageBase64)}, scripts ${mb(f.scriptText)}, styles ${kb(f.styleText)}.\n`);
console.log('Startup (ms)'); console.table(out.startup);
console.log('Idle page'); console.table(out.idle.map(({ topGroups, ...r }) => r));
for (const r of out.idle) { console.log('Largest canvas groups, ' + r.view); console.table(r.topGroups); }
if (out.render) {
  const by = {}; for (const r of out.render) (by[r.kind] || (by[r.kind] = [])).push(r);
  console.log('Render per medium at 402x536@3 (ms: median of its starting points, and the slowest one)');
  console.table(Object.entries(by).map(([kind, a]) => { const ok = a.filter(r => !r.error), w = ok.reduce((p, q) => q.totalMs > p.totalMs ? q : p, ok[0]); return { medium: kind, startingPoints: a.length, medianTotal: r1(med(ok.map(r => r.totalMs))), medianCompute: r1(med(ok.map(r => r.computeMs))), medianDraw: r1(med(ok.map(r => r.drawMs))), slowest: w.key, slowestMs: w.totalMs }; }));
  const slow = out.render.filter(r => r.totalMs > 100).sort((a, b) => b.totalMs - a.totalMs); if (slow.length) { console.log('Starting points over 100 ms'); console.table(slow); }
}
if (jsonOut) { fs.writeFileSync(jsonOut, JSON.stringify(out, null, 1)); console.log('wrote', jsonOut); }

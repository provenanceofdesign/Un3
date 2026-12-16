// Which functions one starting point spends its render in (V8 CPU profile, self + inclusive time).
// MEASURED in headless Chrome on this machine. Usage: node tests/perf/render-profile.mjs <startingPointKey> [runs] [file]
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, open, BUILD } from '../helpers.mjs';
const key = process.argv[2] || 'fs0', runs = +(process.argv[3] || 5), file = process.argv[4] || 'test.html';
const srv = await serve(), br = await launch();
const ctx = await br.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3 });
const page = await open(ctx, srv.origin, file, { query: '?nosplash' }); const cdp = await ctx.newCDPSession(page);
await page.evaluate(async () => { await Promise.allSettled([...document.fonts].map(f => f.load())); }); await page.waitForTimeout(1500);
await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start');
const ms = await page.evaluate(({ key, runs }) => {
  const T = window.__T, keepS = T.S, keepG = T.G, W = 402, H = 536, sc = 3, P = T.PRESETS[key];
  const A = T.presetApply(key, JSON.parse(JSON.stringify(keepS))); A.kind = P.kind || 'glyphs'; A.mono = !!P.mono; A.seed = '5dcec8'; A.rver = T.RVER; T.S = A;
  const c = document.createElement('canvas'); c.width = W * sc; c.height = H * sc; const x = c.getContext('2d'), out = [];
  for (let i = 0; i < runs; i++) { const t = performance.now(); T.G = T.compute(W, H, 0); T.draw(x, W, H, sc); x.getImageData(0, 0, 1, 1); out.push(+(performance.now() - t).toFixed(1)); }
  T.S = keepS; T.G = keepG; return out;
}, { key, runs });
const { profile } = await cdp.send('Profiler.stop');
const dt = profile.timeDeltas, byId = new Map(profile.nodes.map(n => [n.id, n])), self = new Map();
profile.samples.forEach((id, i) => self.set(id, (self.get(id) || 0) + (dt[i] || 0)));
const parent = new Map(); for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
const lines = fs.readFileSync(path.join(BUILD, file), 'utf8').split('\n');
const label = n => { const f = n.callFrame; if (!f.url) return `(${f.functionName || 'native'})`; return `${f.functionName || '(anon)'} @${f.lineNumber + 1}:${f.columnNumber}  ${(lines[f.lineNumber] || '').slice(f.columnNumber, f.columnNumber + 80).replace(/\s+/g, ' ')}`; };
const agg = {}, incl = {};
for (const [id, us] of self) { const k = label(byId.get(id)); agg[k] = (agg[k] || 0) + us; const seen = new Set(); for (let p = id; p; p = parent.get(p)) { const kk = label(byId.get(p)); if (!seen.has(kk)) { seen.add(kk); incl[kk] = (incl[kk] || 0) + us; } } }
console.log(`${key}: ${runs} renders at 402x536@3, ms each: ${ms.join(', ')}`);
const show = (t, o, n) => { console.log('\n' + t + ' (ms per render)'); for (const [k, us] of Object.entries(o).filter(([k]) => !/^\(\((idle|root)\)\)|^\(idle|^\(root/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, n)) console.log(String((us / 1000 / runs).toFixed(1)).padStart(8), k.slice(0, 150)); };
show('Self time', agg, 14); show('Inclusive time', incl, 16);
await br.close(); await srv.close();

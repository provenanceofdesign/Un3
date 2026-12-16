// Which functions the page spends startup in (V8 CPU profile, self time). MEASURED in headless Chrome on this machine.
// Usage: node tests/perf/startup-profile.mjs [file]   (served from build/, default index.html)
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, BUILD } from '../helpers.mjs';
const file = process.argv[2] || 'index.html';
const srv = await serve(), br = await launch();
const ctx = await br.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3 });
const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start');
await page.goto(`${srv.origin}/${file}?nosplash`, { waitUntil: 'load' }); await page.waitForTimeout(3000);
const { profile } = await cdp.send('Profiler.stop');
const dt = profile.timeDeltas, byId = new Map(profile.nodes.map(n => [n.id, n])), self = new Map();
profile.samples.forEach((id, i) => self.set(id, (self.get(id) || 0) + (dt[i] || 0)));
const parent = new Map(); for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
const lines = fs.readFileSync(path.join(BUILD, file), 'utf8').split('\n');
const label = n => { const f = n.callFrame; if (!f.url) return `(${f.functionName || 'native'})`; const src = (lines[f.lineNumber] || '').slice(Math.max(0, f.columnNumber - 0), f.columnNumber + 70).replace(/\s+/g, ' '); return `${f.functionName || '(anon)'} @${f.lineNumber + 1}:${f.columnNumber}  ${src}`; };
const agg = {}, incl = {};
for (const [id, us] of self) { const n = byId.get(id); const k = label(n); agg[k] = (agg[k] || 0) + us; const seen = new Set(); for (let p = id; p; p = parent.get(p)) { const kk = label(byId.get(p)); if (!seen.has(kk)) { seen.add(kk); incl[kk] = (incl[kk] || 0) + us; } } }
const show = (t, o, n) => { console.log('\n' + t); for (const [k, us] of Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n)) console.log(String((us / 1000).toFixed(1)).padStart(8), 'ms ', k.slice(0, 150)); };
show('Self time', agg, 25); show('Inclusive time (function and everything it calls)', incl, 40);
await br.close(); await srv.close();

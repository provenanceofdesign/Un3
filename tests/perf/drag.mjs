// How quickly the art follows a hand on a slider, per medium. Run: node tests/perf/drag.mjs [folder with build/test.html] ...
// This machine at a sixth of its speed, phone size at 3 pixels per point. For comparing builds, not a device number.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { launch, open, ROOT } from '../helpers.mjs';
const br = await launch(), dirs = process.argv.slice(2).length ? process.argv.slice(2) : [ROOT];
const KEYS = { babel: 'scale', score0: 'warp', fs0: 'scale', bx3: 'sparsity', city0: 'warp', cont1: 'scale', flow3: 'warp', dia8: 'warp', aur1: 'warp', ch1: 'warp' };
for (const d of dirs) { const s = http.createServer((q, a) => { const f = path.join(d, 'build', new URL(q.url, 'http://x').pathname); if (!fs.existsSync(f)) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); fs.createReadStream(f).pipe(a); }); await new Promise(r => s.listen(0, '127.0.0.1', r));
  const c = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 }), p = await open(c, 'http://127.0.0.1:' + s.address().port), cd = await c.newCDPSession(p); await p.waitForTimeout(2500); await cd.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  for (const [k, key] of Object.entries(KEYS)) { const r = await p.evaluate(async ([k, key]) => { const T = __T; if (!T.PRESETS[k]) return null; T.presetApply(k); T.S.kind = T.PRESETS[k].kind || 'glyphs'; T.sync(); T.req(); const w = t => new Promise(r => setTimeout(r, t)); await w(1500);
      const x0 = +T.S[key] || 1, D = []; window.UW_SCRUB = 1; window.UW_DRAFT = 1; let last = window.__rd, n = 0; const t0 = performance.now(), seen = new MutationObserver(() => {}); while (performance.now() - t0 < 2500) { T.S[key] = x0 * (.7 + .6 * ((performance.now() - t0) / 2500)); window.__rd = -1; T.req(); const a = performance.now(); while (window.__rd === -1 && performance.now() - a < 1500) await new Promise(r => setTimeout(r, 0)); D.push(performance.now() - a); n++; }
      window.UW_SCRUB = 0; window.UW_DRAFT = 0; T.S[key] = x0; window.__rd = -1; T.req(); while (window.__rd === -1) await w(5); D.sort((a, b) => a - b); return { fps: n / 2.5, worst: D[D.length - 1], full: window.__rd }; }, [k, key]);
    if (r) console.log(path.basename(d).padEnd(10), k.padEnd(7), `${r.fps.toFixed(1)} pictures/s while dragging, slowest ${r.worst.toFixed(0)} ms, full quality ${r.full.toFixed(0)} ms`); }
  await c.close(); s.close(); }
await br.close(); process.exit(0);

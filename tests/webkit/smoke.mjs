// WebKit engine smoke test (WebKitGTK through WebDriver). Chrome is not the engine Un3 ships on: iPhone, iPad and the
// Mac app run WebKit. This runs the storage path and every starting point in a real WebKit build on Linux.
// It is NOT a device test: Apple's WebKit ports differ in storage back end, text rendering and memory limits.
// Needs: apt install webkit2gtk-driver xvfb.   Run: node tests/webkit/smoke.mjs
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { serve, needBuild } from '../helpers.mjs';

needBuild();
const MB = ['/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', '/usr/lib/aarch64-linux-gnu/webkit2gtk-4.1/MiniBrowser'].find(p => fs.existsSync(p));
if (!MB || !fs.existsSync('/usr/bin/WebKitWebDriver')) { console.log('SKIPPED: WebKitGTK driver not installed (apt install webkit2gtk-driver xvfb)'); process.exit(0); }
const port = 4600 + Math.floor(Math.random() * 300), srv = await serve();
const drv = spawn('xvfb-run', ['-a', 'WebKitWebDriver', '--port=' + port], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const wd = async (method, path, body) => { const r = await fetch(`http://127.0.0.1:${port}${path}`, { method, headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }); const j = await r.json(); if (j.value && j.value.error) throw new Error(j.value.error + ': ' + j.value.message); return j.value; };
let sid, fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; };
try {
  for (let i = 0; i < 40; i++) { try { await wd('GET', '/status'); break; } catch (_) { await sleep(250); } }
  const s = await wd('POST', '/session', { capabilities: { alwaysMatch: { browserName: 'MiniBrowser', 'webkitgtk:browserOptions': { binary: MB, args: ['--automation'] } } } });
  sid = s.sessionId; const caps = s.capabilities || {};
  await wd('POST', `/session/${sid}/timeouts`, { script: 120000, pageLoad: 120000 });
  await wd('POST', `/session/${sid}/window/rect`, { width: 420, height: 900 }).catch(() => {}); /* phone layout: Collect saves at once, with no naming dialog */
  const go = u => wd('POST', `/session/${sid}/url`, { url: srv.origin + u });
  const run = (fn, ...args) => wd('POST', `/session/${sid}/execute/async`, { script: `const done=arguments[arguments.length-1];(${fn})(...[].slice.call(arguments,0,-1)).then(v=>done({v}),e=>done({e:String(e&&e.stack||e)}))`, args }).then(r => { if (r && r.e) throw new Error(r.e); return r && r.v; });
  const appReady = async () => { for (let i = 0; i < 120; i++) { const r = await wd('POST', `/session/${sid}/execute/sync`, { script: 'return !!(window.__T&&window.UWStore&&document.readyState==="complete")', args: [] }); if (r) break; await sleep(500); } return run(async () => { await UWStore.ready; await UWStore.flush(); await document.fonts.ready; return { mode: UWStore.state.mode, why: UWStore.health.openError ? UWStore.health.openError.message : UWStore.health.slow ? 'slow start' : '', ua: navigator.userAgent, err: document.documentElement.getAttribute('data-err') }; }); };

  /* 1. legacy data in localStorage, as v117 left it */
  await go('/manifest.webmanifest');
  await wd('POST', `/session/${sid}/execute/sync`, { script: `const st=i=>({seed:(0x100000+i).toString(16),kind:'glyphs',palette:'ember',scripts:['latin'],cell:14,font:'clean'});localStorage.clear();localStorage.setItem('glyphloom-favs',JSON.stringify(Array.from({length:25},(_,i)=>({id:'f'+i,name:'Piece '+i,created:1765000000000-i*1000,thumb:'data:image/jpeg;base64,'+'A'.repeat(4000),settings:st(i)}))));localStorage.setItem('glyphloom-hist',JSON.stringify({hist:Array.from({length:60},(_,i)=>st(500+i)),hi:58}));return 1`, args: [] });
  await go('/test.html?keep&nosplash');
  let a = await appReady();
  console.log('engine:', (a.ua.match(/AppleWebKit\/[\d.]+/) || [''])[0], (a.ua.match(/Version\/[\d.]+/) || [''])[0], '| driver', caps.browserVersion || '');
  ok(!a.err, 'starts without an uncaught error' + (a.err ? ': ' + a.err : ''));
  ok(a.mode === 'idb', 'IndexedDB storage is in use (mode ' + a.mode + (a.why ? ', ' + a.why : '') + ')');
  const m = await run(async () => ({ pieces: UWStore.state.pieces.length, cards: document.querySelectorAll('#favs .fav').length, hist: __T.hist.length, legacyHist: localStorage.getItem('glyphloom-hist'), legacyFavs: (localStorage.getItem('glyphloom-favs') || '').length > 100 }));
  ok(m.pieces === 25 && m.cards === 25, 'migration brought all 25 pieces across (' + m.pieces + ' stored, ' + m.cards + ' shown)');
  ok(m.hist >= 60, 'undo history came across (' + m.hist + ' steps)'); ok(m.legacyHist === null, 'legacy history retired after verification'); ok(m.legacyFavs, 'legacy Collection copy left in place');
  /* 2. collect through the real control, then reopen */
  const c = await run(() => new Promise(res => { __T.S.seed = 'abc123'; __T.sync(); __T.req(); const t = setTimeout(() => res({ timeout: true }), 8000); addEventListener('uw:collect', e => { clearTimeout(t); res(e.detail); }, { once: true }); setTimeout(() => document.getElementById('saveFav').click(), 150); }));
  ok(c && c.ok === true, 'Collect reports a confirmed save' + (c && c.ok === true ? '' : ' -> ' + JSON.stringify(c) + ' ' + JSON.stringify(await run(async () => ({ err: UWStore.health.lastError, alert: (document.querySelector('#uwAlert') || {}).textContent, G: !!__T.G, layout: document.body.className })))));
  await go('/test.html?keep&nosplash&again'); a = await appReady();
  const r2 = await run(async () => ({ pieces: UWStore.state.pieces.length, has: UWStore.state.pieces.some(p => p.settings.seed === 'abc123'), sums: await new Promise(res => { const q = indexedDB.open('un3'); q.onsuccess = () => { const d = q.result, g = d.transaction('pieces').objectStore('pieces').getAll(); g.onsuccess = () => { d.close(); res(g.result.every(r => UWStore._sumOf(r) === r._sum)); }; }; }) }));
  ok(r2.pieces === 26 && r2.has, 'after reopening: 26 pieces, the new one included'); ok(r2.sums, 'every stored piece passes its checksum');
  /* 3. backup round trip in memory */
  const b = await run(async () => { const body = await UWStore.exportData(); const plan = await UWStore.inspectBackup(JSON.stringify(body)); return { n: body.counts.pieces, same: plan.same, fresh: plan.fresh }; });
  ok(b.n === 26 && b.same >= 26 && b.fresh === 0, 'backup holds all 26 and matches what is stored');
  /* 4. every starting point renders, and renders the same twice */
  const rr = await run(async () => {
    const T = __T, keepS = T.S, keepG = T.G, out = { n: 0, errors: [], unstable: [], slow: [] };
    await Promise.allSettled([...document.fonts].map(f => f.load()));
    const one = k => { const A = T.presetApply(k, JSON.parse(JSON.stringify(keepS))), P = T.PRESETS[k]; A.kind = P.kind || 'glyphs'; A.mono = !!P.mono; A.seed = '5dcec8'; A.rver = T.RVER; T.S = A; const c = document.createElement('canvas'); c.width = 800; c.height = 600; const x = c.getContext('2d'), t0 = performance.now(); T.G = T.compute(400, 300, 0); T.draw(x, 400, 300, 2); const d = x.getImageData(0, 0, 800, 600).data, ms = performance.now() - t0; let h = 0x811c9dc5; for (let i = 0; i < d.length; i += 7) { h ^= d[i]; h = Math.imul(h, 0x01000193); } return { h: h >>> 0, ms }; };
    for (const k of Object.keys(T.PRESETS)) { try { const a = one(k), b = one(k); out.n++; if (a.h !== b.h) out.unstable.push(k); if (b.ms > 100) out.slow.push(k + ' ' + Math.round(b.ms) + ' ms'); } catch (e) { out.errors.push(k + ': ' + e); } finally { T.S = keepS; T.G = keepG; } }
    return out;
  });
  ok(rr.errors.length === 0, rr.n + ' starting points render without errors' + (rr.errors.length ? ': ' + rr.errors.join('; ') : ''));
  ok(rr.unstable.length === 0, 'each renders the same twice' + (rr.unstable.length ? ' EXCEPT ' + rr.unstable.join(', ') : ''));
  console.log('info  over 100 ms at 400x300@2 in this WebKit, software-rendered, shared cloud CPU:', rr.slow.join(', ') || 'none');
} catch (e) { console.log('FAIL harness: ' + (e && e.message)); fails++; }
finally { if (sid) await wd('DELETE', `/session/${sid}`).catch(() => {}); drv.kill('SIGTERM'); await srv.close(); }
console.log(fails ? `webkit smoke: ${fails} FAILED` : 'webkit smoke: all passed');
process.exit(fails ? 1 : 0);

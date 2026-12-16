// Runs tests/perf/worker-probe.html in Chrome and, when installed, in WebKitGTK, and prints what each engine supports.
// A feasibility check for moving renders off the main thread. It is NOT a device test.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { serve, launch } from '../helpers.mjs';
const srv = await serve(), url = srv.origin + '/tests/perf/worker-probe.html?app=/index.html';
const show = (name, p) => { const r = v => typeof v === 'number' ? Math.round(v * 10) / 10 : v; const flat = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, r(v)])); console.log('\n' + name + '  ' + ((p.ua.match(/(Chrome|Version)\/[\d.]+/) || [''])[0])); if (p.error) console.log('  ERROR', p.error); console.log('  main  ', JSON.stringify(flat(p.main))); console.log('  worker', JSON.stringify(flat(p.worker))); console.log('  pixels worker vs main', JSON.stringify(p.compare || null), '| font bytes', p.fontBytes); };
{ const br = await launch(), page = await br.newPage(); await page.goto(url); await page.waitForFunction(() => !!window.__probe, null, { timeout: 90000 }); show('Chrome (headless)', await page.evaluate(() => window.__probe)); await br.close(); }
const MB = ['/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', '/usr/lib/aarch64-linux-gnu/webkit2gtk-4.1/MiniBrowser'].find(p => fs.existsSync(p));
if (!MB || !fs.existsSync('/usr/bin/WebKitWebDriver')) console.log('\nWebKitGTK: SKIPPED (apt install webkit2gtk-driver xvfb)');
else {
  const port = 4900 + Math.floor(Math.random() * 90), drv = spawn('xvfb-run', ['-a', 'WebKitWebDriver', '--port=' + port], { stdio: 'ignore' }), sleep = ms => new Promise(r => setTimeout(r, ms));
  const wd = async (m, p, b) => { const r = await fetch(`http://127.0.0.1:${port}${p}`, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (j.value && j.value.error) throw new Error(j.value.message); return j.value; };
  let sid; try {
    for (let i = 0; i < 40; i++) { try { await wd('GET', '/status'); break; } catch (_) { await sleep(250); } }
    sid = (await wd('POST', '/session', { capabilities: { alwaysMatch: { browserName: 'MiniBrowser', 'webkitgtk:browserOptions': { binary: MB, args: ['--automation'] } } } })).sessionId;
    await wd('POST', `/session/${sid}/url`, { url }); let p = null;
    for (let i = 0; i < 180 && !p; i++) { p = await wd('POST', `/session/${sid}/execute/sync`, { script: 'return window.__probe||null', args: [] }); if (!p) await sleep(500); }
    p ? show('WebKitGTK', p) : console.log('\nWebKitGTK: probe did not finish');
  } catch (e) { console.log('\nWebKitGTK: failed:', e.message); } finally { if (sid) await wd('DELETE', `/session/${sid}`).catch(() => {}); drv.kill(); }
}
await srv.close();

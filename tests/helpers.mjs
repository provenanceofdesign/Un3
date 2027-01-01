// Shared test plumbing: a tiny static server over build/ and a headless Chrome.
// Run `python3 tools/make.py` (or --check) first so build/index.html and build/test.html exist.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import { chromium } from 'playwright-core';

export const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
export const BUILD = path.join(ROOT, 'build');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };

export function needBuild() {
  for (const f of ['index.html', 'test.html']) {
    if (!fs.existsSync(path.join(BUILD, f))) throw new Error(`build/${f} is missing. Run: python3 tools/make.py --check`);
  }
}

/** Serve build/ first, then the repo root (icons, manifest, sw.js). */
export async function serve() {
  const srv = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html';
    for (const base of [BUILD, ROOT]) {
      const f = path.join(base, p);
      if (f.startsWith(base) && fs.existsSync(f) && fs.statSync(f).isFile()) {
        res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
        fs.createReadStream(f).pipe(res);
        return;
      }
    }
    res.writeHead(404); res.end('not found');
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  return { origin: `http://127.0.0.1:${srv.address().port}`, close: () => new Promise(r => srv.close(r)) };
}

/** Chrome for Testing from Playwright's cache, newest first. Google Chrome 159 on a Mac quits by itself partway through a headless run. */
const macTesting = () => { const d = path.join(process.env.HOME || '', 'Library/Caches/ms-playwright'); try { return fs.readdirSync(d).filter(n => /^chromium-\d+$/.test(n)).sort((a, b) => b.slice(9) - a.slice(9)).map(n => path.join(d, n, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing')); } catch { return []; } };
export function launchOpts() {
  const exe = process.env.UW_CHROME || [...macTesting(), '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => fs.existsSync(p));
  return exe ? { executablePath: exe, args: ['--no-sandbox'] } : { channel: 'chrome' };
}
export const launch = () => chromium.launch(launchOpts());

/** Open a page of the app and wait until it has booted. Collects page errors in page.errors.
    From v164 the editor (tools/src/editor) lies over the workspace. Most tests are about the workspace, the renderers and storage underneath it, so by default
    it is left off (UW_PLAIN, see shell.js). `editor: true` opens the app as people get it; tests/editor.test.mjs does. */
export async function open(ctx, origin, file = 'test.html', { query = '', viewport, editor = false } = {}) {
  const page = await ctx.newPage();
  // Architecture is drawn by the graphics card; here the processor does it, so it makes a quick rough picture (ar_core.js). No other medium reads this.
  await page.addInitScript(() => { window.UW_ARQ = .5; });
  if (!editor) await page.addInitScript(() => { window.UW_PLAIN = true; });
  else if (file === 'test.html') query += (query ? '&' : '?') + 'editor';
  if (viewport) await page.setViewportSize(viewport);
  page.errors = [];
  // the first lines of the stack, so an error that shows up once in many runs can still be traced
  page.on('pageerror', e => page.errors.push(String(e && (e.stack || e.message) || e).split('\n').slice(0, 5).join('\n')));
  // The UI font is still fetched from Google Fonts; tests must not depend on the network.
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto(`${origin}/${file}${query}`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.readyState === 'complete' && !!document.getElementById('cv') && document.getElementById('cv').width > 0, null, { timeout: 60000 });
  if (file === 'test.html') await page.waitForFunction(() => !!window.__T, null, { timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

/* a piece kept in Studio by v167 or earlier: Send to Studio is gone (v168), what it saved must not be */
export const oldStudio = p => p.evaluate(async () => {
  const T = __T, c = document.getElementById('cv'), s = JSON.parse(JSON.stringify(T.hist[T.hi])), it = { id: 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), v: 1, m: s.kind || 'glyphs', s, palData: T.PAL[s.palette] ? JSON.parse(JSON.stringify(T.PAL[s.palette])) : null, W: c.clientWidth, H: c.clientHeight, preview: 'data:image/jpeg;base64,', sentAt: Date.now(), seen: false };
  const d = await new Promise((y, n) => { const r = indexedDB.open('uwStudio', 1); r.onupgradeneeded = () => r.result.createObjectStore('items', { keyPath: 'id' }); r.onsuccess = () => y(r.result); r.onerror = () => n(r.error); });
  await new Promise((y, n) => { const t = d.transaction('items', 'readwrite'); t.objectStore('items').put(it); t.oncomplete = y; t.onerror = () => n(t.error); }); d.close(); await UWST.reload(); return it.id;
});

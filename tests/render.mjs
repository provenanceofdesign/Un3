// Renders every starting point offscreen in the test build and fingerprints the pixels.
// Used by render.test.mjs and by tools in tests/ that compare two builds on the same machine.
import crypto from 'node:crypto';

/** In-page: load every bundled font face so text never falls back mid-run. */
export async function loadFonts(page) {
  return page.evaluate(async () => { const fs = [...document.fonts]; await Promise.allSettled(fs.map(f => f.load())); await document.fonts.ready; return { faces: fs.length, loaded: fs.filter(f => f.status === 'loaded').length }; });
}

/** Render one starting point. Returns the exact pixel hash and a 16x12 block-average fingerprint (base64, 576 bytes). */
export async function renderOne(page, key, { W = 400, H = 300, sc = 2, seed = '5dcec8', rver } = {}) {
  const r = await page.evaluate(async ({ key, W, H, sc, seed, rver }) => {
    const T = window.__T, keepS = T.S, keepG = T.G;
    try {
      const A = T.presetApply(key, JSON.parse(JSON.stringify(keepS))), P = T.PRESETS[key];
      A.kind = P.kind || 'glyphs'; A.mono = !!P.mono; A.seed = seed; A.rver = rver || T.RVER; T.S = A;
      const c = document.createElement('canvas'); c.width = Math.round(W * sc); c.height = Math.round(H * sc);
      const x = c.getContext('2d'); const t0 = performance.now();
      T.G = T.compute(W, H, 0); T.draw(x, W, H, sc);
      const d = x.getImageData(0, 0, c.width, c.height).data, ms = performance.now() - t0;
      const o = new Float64Array(576), n = new Float64Array(192);
      for (let y = 0; y < c.height; y++) { const by = Math.min(11, (y * 12 / c.height) | 0); for (let xx = 0; xx < c.width; xx++) { const b = by * 16 + Math.min(15, (xx * 16 / c.width) | 0), i = (y * c.width + xx) * 4; o[b * 3] += d[i]; o[b * 3 + 1] += d[i + 1]; o[b * 3 + 2] += d[i + 2]; n[b]++; } }
      let s = ''; for (let b = 0; b < 192; b++) for (let k = 0; k < 3; k++) s += String.fromCharCode(Math.round(o[b * 3 + k] / n[b]));
      const h = new Uint8Array(await crypto.subtle.digest('SHA-256', d));
      return { hash: [...h].map(v => v.toString(16).padStart(2, '0')).join('').slice(0, 24), small: btoa(s), ms };
    } catch (e) { return { error: String(e && e.stack || e) }; }
    finally { T.S = keepS; T.G = keepG; }
  }, { key, W, H, sc, seed, rver });
  return r;
}

export const keys = page => page.evaluate(() => Object.keys(window.__T.PRESETS));

/** Mean absolute difference (0-255) between two base64 fingerprints. */
export function smallDiff(a, b) {
  const x = Buffer.from(a, 'base64'), y = Buffer.from(b, 'base64'); let t = 0;
  for (let i = 0; i < x.length; i++) t += Math.abs(x[i] - y[i]);
  return t / x.length;
}
export const sha = s => crypto.createHash('sha256').update(s).digest('hex');

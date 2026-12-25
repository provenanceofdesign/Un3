// "Draw it again" is grey when a new seed cannot change the picture, and says why.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { serve, launch, open } from './helpers.mjs';
test('Draw it again is grey, with the reason, exactly where nothing is random', async () => {
  const s = await serve(), b = await launch(); try { const p = await open(await b.newContext({ viewport: { width: 1360, height: 860 } }), s.origin);
    const ask = async k => { await p.evaluate(k => __UNO.startFrom(k, 'q'), k); await p.waitForTimeout(1200); await p.waitForFunction(w => [...document.querySelectorAll('.hyStat .hyBt')].find(e => /again/.test(e.textContent)).getAttribute('aria-disabled') === w, String(k === 'fs0'), { timeout: 15000 }); return p.evaluate(() => { const n = document.querySelector('.wsNew'), m = document.querySelector('.wsMenu'); if (m.hidden) n.click(); const v = m.querySelector('[data-f=version]'), r = [v.getAttribute('aria-disabled'), v.querySelector('em').textContent, [...document.querySelectorAll('.hyStat .hyBt')].find(e => /again/.test(e.textContent)).getAttribute('aria-disabled')]; const s0 = __T.S.seed; v.click(); r.push(__T.S.seed !== s0); return r; }); };
    assert.deepEqual(await ask('fs0'), ['true', 'Nothing in this piece is left to chance', 'true', false]);
    assert.deepEqual(await ask('chart0'), ['false', 'Same settings, new chance', 'false', true]); assert.deepEqual(p.errors, []);
  } finally { await b.close(); s.close(); } });

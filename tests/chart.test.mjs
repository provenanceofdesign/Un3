// Chart: Glow lights the marks and leaves the panel as the palette made it; pieces saved before keep the old light.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { serve, launch, open } from './helpers.mjs';
test('Glow leaves a dark chart\'s panel its colour, and an older piece draws as it did', async () => {
  const s = await serve(), b = await launch(); try { const p = await open(await b.newContext({ viewport: { width: 1100, height: 760 } }), s.origin);
    const r = await p.evaluate(() => { const T = __T, top = (g, v) => { T.presetApply('chart0'); T.S.kind = 'chart'; T.S.seed = '5dcec8'; __WS.pal('dusk'); T.S.bloom = g; T.S.rver = v; const c = document.createElement('canvas'); c.width = 440; c.height = 318; T.draw(c.getContext('2d'), 1096, 793, .4); return c.getContext('2d').getImageData(200, 32, 1, 1).data.join(); }; return [top(0, T.RVER), top(.6, T.RVER), top(.6, '2026-12-25.glmask')]; });
    assert.equal(r[1], r[0]); assert.notEqual(r[2], r[0]);
  } finally { await b.close(); s.close(); } });
test('the Text size slider follows the chart on screen, not a smaller copy drawn after it', async () => {
  const s = await serve(), b = await launch(); try { const p = await open(await b.newContext({ viewport: { width: 1360, height: 900 } }), s.origin);
    const r = await p.evaluate(async () => { const T = __T; __UNO.startFrom('chart0', 'q'); await new Promise(r => setTimeout(r, 300)); const max = () => { __WS.rows(); return document.querySelector('.wsSec[data-k=chart] input[data-key=cell]').max; }, a = max(); const c = document.createElement('canvas'); c.width = 700; c.height = 560; T.draw(c.getContext('2d'), 700, 560, 1); return [a, max()]; });
    assert.ok(+r[0] > 19); assert.equal(r[1], r[0]);
  } finally { await b.close(); s.close(); } });

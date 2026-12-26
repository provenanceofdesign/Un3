/* Clear controls: every slider says what its ends do, closed sections say what they hold, Colour starts with ready-made palettes */
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve, launch, open } from './helpers.mjs';
const srv = await serve(), br = await launch();
after(async () => { await br.close(); await srv.close(); });
const wait = (p, ms) => p.waitForTimeout(ms);
const page = async (o = {}) => { const c = await br.newContext({ viewport: { width: 1470, height: 900 }, ...o }), p = await open(c, srv.origin, 'test.html'); await wait(p, 900); return p; };
const kind = (p, k) => p.evaluate(async k => { const q = Object.keys(__T.PRESETS).find(x => (__T.PRESETS[x].kind || 'glyphs') === k); __T.presetApply(q); __T.S.kind = k; __T.sync(); __T.record(); __T.req(); await new Promise(r => setTimeout(r, 500)); }, k);
const go = async (p, s) => { await p.evaluate(s => UWWS.go(s, true), s); await wait(p, 350); };
/* numbers that say everything already, and moves whose direction depends on the picture */
const PLAIN = /^(Seed|Colour seed|Direction|Hatch angle|Hatch spacing|Grid angle|Rotation|Turn|Phase|Position [xy]|Across|Down|Lean|Reach|Scale|First fold|Second fold|Stretch across|Stretch down|Break up|Curl|Evenness|Ends at|Swings.*|.*, last layer)$/;
for (const L of [['glyphs', 'score', 'burst'], ['contours', 'aurora', 'city'], ['flow', 'chart', 'diagram', 'formula']]) test(`${L.join(', ')}: sliders say what their ends do, closed sections what they hold`, async () => {
  const p = await page(), miss = [];
  for (const k of L) { await kind(p, k);
    for (const s of await p.evaluate(() => UWWS.secs().map(s => s[0]))) { await go(p, s);
      miss.push(...await p.evaluate(() => [...document.querySelectorAll('.bench .tuner')].filter(t => t.checkVisibility()).map(t => { const e = t.nextElementSibling, ok = e && e.matches('.clE') && e.checkVisibility() && [...e.children].every(x => x.textContent && x.scrollWidth <= x.clientWidth + 1); return ok ? '' : t.getAttribute('aria-label'); }).filter(Boolean)));
      const said = await p.evaluate(() => [...document.querySelectorAll('.hySec>span')].filter(e => e.checkVisibility()).map(e => [e.textContent, e.scrollWidth <= e.clientWidth + 1])); assert.ok(said.length && said.every(([t, fits]) => t && fits), k + ' ' + JSON.stringify(said)); } }
  assert.deepEqual([...new Set(miss)].filter(n => !PLAIN.test(n)), []); await p.context().close();
});
test('Colour: palettes, then one colour, then all of them, and looking changes nothing', async () => {
  const p = await page(); await kind(p, 'glyphs'); const s0 = await p.evaluate(() => JSON.stringify(__T.S)); await go(p, 'colour');
  const y = await p.evaluate(() => ['#palette', '.clH', '.ctStrip', '.ctAdjL', '#pwHue+.tuner'].map(q => document.querySelector(q).getBoundingClientRect().top));
  assert.deepEqual(y, [...y].sort((a, b) => a - b)); assert.equal(await p.evaluate(() => JSON.stringify(__T.S)), s0); await p.context().close();
});
test('phone: the ends fit in the drawer and hide with their slider', async () => {
  const p = await page({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await kind(p, 'burst'); await go(p, 'pattern');
  const r = await p.evaluate(() => [...document.querySelectorAll('.clE')].filter(e => e.checkVisibility()).map(e => [e.previousElementSibling.checkVisibility(), e.getBoundingClientRect().right <= innerWidth]));
  assert.ok(r.length > 4 && r.every(q => q[0] && q[1]), JSON.stringify(r)); await p.context().close();
});

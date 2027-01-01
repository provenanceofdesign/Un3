// The Un³ = ▏ opening (approved 12-21): when it shows, what picking an artwork does, and that it never touches work it shouldn't.
import test from 'node:test';
import assert from 'node:assert/strict';
import { needBuild, serve, launch } from './helpers.mjs';

needBuild();
const MAC = { width: 1470, height: 900 }, PHONE = { width: 402, height: 874 };

async function go(ctx, origin, query = '', { reduced = false } = {}) {
  const page = await ctx.newPage(); await page.addInitScript(() => { window.UW_PLAIN = true; }); // the opening shows only when the editor is off (v164)
  page.errors = [];
  page.on('pageerror', e => page.errors.push(String(e && e.message || e)));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${origin}/index.html${query}`, { waitUntil: 'load' });
  await page.waitForFunction(() => !!window.__UNO && document.getElementById('cv') && document.getElementById('cv').width > 0, null, { timeout: 60000 });
  return page;
}
const stripReady = page => page.waitForFunction(() => document.querySelectorAll('#eq .eqT.drawn').length >= 10, null, { timeout: 40000 });
const state = page => page.evaluate(() => ({ kind: __UNO.S.kind, preset: __UNO.S.preset, seed: __UNO.S.seed, hist: __UNO.histLen(), open: !!document.getElementById('eq') }));

test('opening: launch rules, picking, continue, skip, reduced motion', async t => {
  const srv = await serve(), br = await launch();
  t.after(async () => { await br.close(); await srv.close(); });

  await t.test('first launch shows the full opening; the old splash is gone', async () => {
    const ctx = await br.newContext({ viewport: MAC });
    const page = await go(ctx, srv.origin);
    assert.ok(await page.$('#eq'), 'opening is showing');
    assert.equal(await page.$('#splash'), null, 'old "& undefined" splash removed');
    const prof = await page.evaluate(() => JSON.parse(UWStore.lsGet('un3-opening') || '{}'));
    assert.equal(prof.n, 1, 'launch counted');
    await stripReady(page);
    assert.equal(await page.locator('#eq .eqT').count(), 12, 'eleven mediums plus the random tile');
    assert.deepEqual(page.errors, []);
    await ctx.close();
  });

  await t.test('when the mediums do not all fit, a count and a position line show there are more', async () => {
    const ctx = await br.newContext({ viewport: PHONE, hasTouch: true, isMobile: true });
    const page = await go(ctx, srv.origin, '', { reduced: true });
    await stripReady(page);
    const at = () => page.evaluate(() => { const s = document.querySelector('#eq .eqStrip'), n = document.querySelector('#eq .eqNav'), c = s.classList; return { shown: !n.hidden, words: n.innerText.trim(), l: c.contains('more-l'), r: c.contains('more-r'), x: s.scrollLeft }; });
    const first = await at();
    assert.deepEqual({ ...first, x: 0 }, { shown: true, words: '11 mediums', l: false, r: true, x: 0 });
    assert.equal(first.x, 0, 'starts at the first medium');
    await page.evaluate(() => { const s = document.querySelector('#eq .eqStrip'); s.scrollLeft = s.scrollWidth; });
    await page.waitForTimeout(200);
    const end = await at();
    assert.ok(end.l && !end.r && end.x > first.x, 'at the last artwork the line and the fade say so');
    await page.setViewportSize({ width: 1760, height: 900 });
    await page.waitForFunction(() => document.querySelector('#eq .eqNav').hidden, null, { timeout: 5000 });
    assert.deepEqual(page.errors, []);
    await ctx.close();
  });

  await t.test('picking opens exactly the artwork shown, as one history step', async () => {
    const ctx = await br.newContext({ viewport: MAC });
    const page = await go(ctx, srv.origin);
    await page.keyboard.press('Escape'); // skip the animation
    await stripReady(page);
    const before = await state(page);
    const tiles = page.locator('#eq .eqT');
    // choose a tile whose medium differs from the current one, so a medium switch is included
    const idx = await page.evaluate(() => [...document.querySelectorAll('#eq .eqT')].findIndex(t => t.kind && t.kind !== __UNO.S.kind));
    const shown = await page.evaluate(i => { const t = document.querySelectorAll('#eq .eqT')[i]; return { k: t._k, seed: t._seed, kind: t.kind }; }, idx);
    const box = await tiles.nth(idx).boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 6 });
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForFunction(() => !document.getElementById('eq'), null, { timeout: 5000 });
    const after = await state(page);
    assert.equal(after.kind, shown.kind);
    assert.equal(after.preset, shown.k);
    assert.equal(after.seed, shown.seed);
    assert.equal(after.hist - before.hist, 1, 'exactly one Undo step');
    assert.deepEqual(page.errors, []);
    // same session: a reload goes straight to work
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => !!window.__UNO, null, { timeout: 60000 });
    await page.waitForTimeout(600);
    assert.equal(await page.$('#eq'), null, 'no opening again in the same session');
    await ctx.close();
  });

  await t.test('looking at the opening is not work: a second visit does not offer the untouched default piece', async () => {
    const ctx = await br.newContext({ viewport: MAC });
    const first = await go(ctx, srv.origin); await stripReady(first); await first.close();
    const page = await go(ctx, srv.origin); await stripReady(page);
    assert.equal(await page.locator('#eq .sp-cont').count(), 0, 'nothing to continue yet');
    assert.equal(await page.locator('#eq .eqT[aria-label^="Glyphs"]').count(), 1);
    await page.locator('#eq .eqT').nth(1).click(); await page.waitForFunction(() => !document.getElementById('eq')); await page.waitForTimeout(900); await page.close();
    const back = await go(ctx, srv.origin); await stripReady(back);
    assert.equal(await back.locator('#eq .eqT').first().innerText(), 'Continue', 'a real piece says what its tile does');
    await ctx.close();
  });

  await t.test('returning: short opening, Continue leaves the piece untouched', async () => {
    const ctx = await br.newContext({ viewport: PHONE, hasTouch: true, isMobile: true });
    const p1 = await go(ctx, srv.origin);
    await stripReady(p1);
    // a piece of their own: only then is there something to continue
    const own = p1.locator('#eq .eqT').nth(1); await own.tap(); await p1.waitForTimeout(300); await own.tap();
    await p1.waitForFunction(() => !document.getElementById('eq')); await p1.waitForTimeout(900);
    await p1.close();
    // a new app session (sessionStorage is per tab): open a fresh tab in the same profile
    const page = await go(ctx, srv.origin);
    const prof = await page.evaluate(() => JSON.parse(UWStore.lsGet('un3-opening') || '{}'));
    assert.equal(prof.n, 2);
    await page.locator('#eq .eqSkip').click();
    await stripReady(page);
    const first = page.locator('#eq .eqT').first();
    assert.match(await first.getAttribute('class'), /sp-cont/, 'Continue is the first tile');
    const before = await state(page);
    await first.tap(); await page.waitForTimeout(300);
    assert.equal(await page.locator('#eq .eqHint').textContent(), 'Tap again to open', 'first tap explains the second');
    assert.ok(await page.$('#eq'), 'first tap does not open');
    await first.tap();
    await page.waitForFunction(() => !document.getElementById('eq'), null, { timeout: 5000 });
    const after = await state(page);
    assert.deepEqual({ ...after, open: true }, { ...before, open: true }, 'nothing about the piece changed');
    assert.deepEqual(page.errors, []);
    await ctx.close();
  });

  await t.test('typing a describing word finds its medium; Enter opens it', async () => {
    const ctx = await br.newContext({ viewport: MAC });
    const page = await go(ctx, srv.origin);
    await page.keyboard.press('Escape');
    await stripReady(page);
    const pre = await state(page);
    await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowLeft');
    await page.keyboard.type('mountains'); // has an S: the editor's Surprise shortcut must not fire underneath
    assert.deepEqual(await state(page), pre, 'keys stay in the opening');
    const foc = await page.evaluate(() => [...document.querySelectorAll('#eq .eqT.foc')].map(t => t.kind));
    assert.deepEqual(foc, ['contours']);
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => !document.getElementById('eq'), null, { timeout: 5000 });
    assert.equal((await state(page)).kind, 'contours');
    await ctx.close();
  });

  await t.test('intentions under the strip: know, vague, no idea, back', async () => {
    const ctx = await br.newContext({ viewport: MAC });
    const page = await go(ctx, srv.origin);
    await page.keyboard.press('Escape');
    await stripReady(page);
    assert.deepEqual(await page.locator('#eq .eqQ button b').allTextContents(), ['I have no idea yet', 'I have a vague idea', 'I know what I want']);
    // A vague idea: six variations plus More like this
    await page.locator('#eq .eqQ [data-w=vague]').click();
    await page.locator('#eq .eqT[aria-label^="City"]').first().click();
    await page.waitForFunction(() => document.querySelectorAll('#eq .eqT').length === 7, null, { timeout: 10000 });
    assert.match(await page.locator('#eq .eqT').last().getAttribute('class'), /sp-more/);
    await page.keyboard.press('Escape'); // nothing typed or focused: Escape goes back
    await page.waitForFunction(() => document.querySelectorAll('#eq .eqT').length === 12, null, { timeout: 10000 });
    // No idea yet: one piece, Make it mine opens it as one history step
    await page.locator('#eq .eqQ [data-w=none]').click();
    await page.waitForFunction(() => document.querySelector('#eq .eqBig.drawn'), null, { timeout: 10000 });
    await page.locator('#eq .eqBtns [data-a=again]').click();
    await page.waitForFunction(() => document.querySelector('#eq .eqBig.drawn'), null, { timeout: 10000 });
    const before = await state(page);
    await page.locator('#eq .eqBtns [data-a=keep]').click();
    await page.waitForFunction(() => !document.getElementById('eq'), null, { timeout: 5000 });
    const opened = await page.evaluate(() => window.__uwOpened);
    const after = await state(page);
    assert.equal(after.preset, opened.k);
    assert.equal(after.seed, opened.seed);
    assert.equal(after.hist - before.hist, 1);
    // ...and alternatives of it are on the table; the piece itself stays as opened
    await page.waitForFunction(() => document.body.classList.contains('hyTry'), null, { timeout: 5000 });
    assert.equal(await page.evaluate(() => UWTRY.scope), 'all');
    assert.deepEqual(page.errors, []);
    await ctx.close();
  });

  await t.test('I know what I want: a medium opens straight at its own settings, in the saved control layout', async () => {
    const ctx = await br.newContext({ viewport: MAC });
    const page = await go(ctx, srv.origin);
    await page.evaluate(() => UWLAY.set('compose'));
    await page.keyboard.press('Escape');
    await stripReady(page);
    const before = await state(page);
    await page.locator('#eq .eqQ [data-w=exact]').click();
    await page.locator('#eq .eqT[aria-label^="Score"]').first().click();
    await page.waitForFunction(() => !document.getElementById('eq'), null, { timeout: 5000 });
    await page.waitForFunction(() => UWWS.active() === UWWS.secs()[0][0], null, { timeout: 5000 });
    const r = await page.evaluate(() => [document.body.dataset.kind, UWLAY.layout, document.body.classList.contains('hyTry')]);
    assert.deepEqual(r, ['score', 'compose', false]);
    assert.equal((await state(page)).hist - before.hist, 1);
    await ctx.close();
  });

  await t.test('reduced motion: the strip is there at once', async () => {
    const ctx = await br.newContext({ viewport: MAC });
    const page = await go(ctx, srv.origin, '', { reduced: true });
    await page.waitForFunction(() => document.querySelectorAll('#eq .eqT.in').length >= 10, null, { timeout: 4000 });
    await ctx.close();
  });

  await t.test('?nosplash and the test page skip it', async () => {
    const ctx = await br.newContext({ viewport: MAC });
    const page = await go(ctx, srv.origin, '?nosplash');
    await page.waitForTimeout(500);
    assert.equal(await page.$('#eq'), null);
    await ctx.close();
  });

  await t.test('while the page arrives the screen stays dark: no old splash, no workspace, until the opening is there', async () => {
    const ctx = await br.newContext({ viewport: PHONE });
    const page = await ctx.newPage();
    await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    await page.addInitScript(() => {
      window.UW_PLAIN = true; window.__seen = [];
      const look = () => {
        const h = document.documentElement, st = document.querySelector('.studio');
        if (h) window.__seen.push({ splash: !!document.getElementById('splash'), bare: !!st && !document.getElementById('eq') && !h.classList.contains('eq-wait') });
        if (window.__seen.length < 4000) requestAnimationFrame(look);
      };
      look();
      new MutationObserver(look).observe(document, { childList: true, subtree: true });
    });
    await page.goto(`${srv.origin}/index.html`, { waitUntil: 'load' });
    await page.waitForSelector('#eq', { timeout: 20000 });
    const seen = await page.evaluate(() => window.__seen);
    assert.ok(seen.length > 5, 'the page was watched while it loaded');
    assert.equal(seen.filter(s => s.splash).length, 0, 'the retired splash is not in the page');
    assert.equal(seen.filter(s => s.bare).length, 0, 'the workspace never shows before the opening');
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains('eq-wait')), false, 'the dark ground goes when the opening is there');
    await page.reload({ waitUntil: 'load' }); // same tab: no opening, so nothing may cover the workspace
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains('eq-wait')), false, 'no cover without an opening');
    await ctx.close();
  });

  await t.test('the first piece is Ink rain; an untouched old first piece becomes it, and anything made or kept does not change', async () => {
    const ctx = await br.newContext({ viewport: MAC });
    let page = await go(ctx, srv.origin, '?nosplash');
    assert.equal((await state(page)).preset, 'rain');
    assert.equal(await page.evaluate(() => __UNO.S.font), 'clean', 'the first font decides how saved Glyphs pieces are measured off screen');
    assert.equal(await page.evaluate(() => __UNO.hasWork()), false);
    await page.close(); await ctx.close();
    const OLD = "{\"kind\": \"glyphs\", \"marks\": \"\", \"font\": \"clean\", \"seed\": \"204160\", \"scripts\": [\"latin\", \"cyrillic\", \"cjk\", \"arabic\", \"devanagari\", \"greek\"], \"mix\": \"zones\", \"field\": \"flow\", \"scale\": 2, \"warp\": 1, \"contrast\": 1.8, \"sparsity\": 0.34, \"mask\": \"none\", \"contours\": 0, \"cell\": 14, \"palette\": \"ember\", \"mono\": false, \"bloom\": 0.6, \"sparks\": 0.5, \"drift\": false, \"speed\": 1, \"skin\": \"concrete\", \"preset\": \"babel\", \"n\": \"Babel\", \"scComp\": false, \"flStyle\": \"lines\", \"pwHue\": 0, \"pwWarm\": 0, \"pwViv\": 0, \"pwCon\": 0, \"pwVar\": \"base\", \"pwBase\": \"ember\", \"ctSh\": [], \"auSky\": [\"glints\"], \"chField\": \"clouds\", \"chTrend\": \"down\", \"chN\": 14, \"dgN\": 18, \"dgGuide\": 3, \"chLab\": \"names\", \"chDot\": \"tone\", \"chType\": \"mono\", \"chWt\": \"regular\", \"chCase\": \"as\", \"chGrain\": 0.35, \"buMix\": \"random\", \"buRot\": \"none\", \"ctPatch\": 0.4, \"ctTr\": 0, \"auRay\": 1, \"auGap\": 0.5, \"auStr\": 0.5, \"auStars\": 0.5, \"cyBlock\": 4, \"cyGreen\": 0.35, \"stN\": 5, \"stSp\": 1, \"stW\": 1, \"stA\": 0.5, \"smDen\": 0.35, \"smVar\": 0.55, \"smLay\": \"rows\", \"scVar\": 0.3, \"scLines\": \"5\", \"scCol\": \"random\", \"scLead\": \"\", \"sPhr\": \"even\", \"sStaff\": \"straight\", \"sPlace\": 0.35, \"sPos\": \"centre\", \"sVis\": 0.8, \"sAnim\": \"still\", \"sWhen\": \"always\", \"sFreq\": 0.5, \"move\": \"drift\", \"amt\": 0.5, \"cyDet\": [\"windows\", \"roofs\", \"trees\", \"cars\", \"lines\"], \"scMarks\": [\"dot\", \"bar\", \"stem\", \"wave\", \"slash\", \"chord\", \"arc\"], \"mpal\": {\"gen\": \"chroma\", \"p\": {\"chroma\": {\"h\": \"200\", \"d\": \"137.5\", \"L\": \"0.74\", \"C\": \"0.13\", \"k\": \"5\", \"b\": \"0.15\"}, \"sine\": {\"a\": \"0.5\", \"m\": \"0.5\", \"f\": \"1\", \"d\": \"0\", \"k\": \"5\", \"b\": \"0.12\"}, \"comp\": {\"h\": \"25\", \"s\": \"0\", \"L0\": \"0.5\", \"L1\": \"0.88\", \"C\": \"0.14\", \"k\": \"5\", \"b\": \"0.14\"}, \"geom\": {\"L0\": \"0.95\", \"r\": \"0.82\", \"h\": \"250\", \"d\": \"14\", \"C\": \"0.11\", \"k\": \"6\", \"b\": \"0.13\"}, \"seeded\": {\"seed\": \"7\", \"C\": \"0.13\", \"L0\": \"0.55\", \"L1\": \"0.88\", \"k\": \"5\", \"b\": \"0.14\"}}}, \"cOpa\": 1, \"cBg\": \"solid\", \"rver\": \"2026-12-21.sems\", \"fxPaper\": 0, \"fxGrain\": 0, \"lexV\": 2}"; // what v140 stored for someone who opened the app and made nothing
    const visit = async raw => {
      const c = await br.newContext({ viewport: MAC });
      const blank = await c.newPage(); await blank.goto(`${srv.origin}/sw.js`); await blank.evaluate(v => localStorage.setItem('glyphloom', v), raw); await blank.close();
      const p = await go(c, srv.origin, '?nosplash'); await p.evaluate(() => UWStore.ready); await p.waitForTimeout(600);
      const s = await p.evaluate(() => ({ preset: __UNO.S.preset, palette: __UNO.S.palette, seed: __UNO.S.seed, sparsity: __UNO.S.sparsity, work: __UNO.hasWork() }));
      assert.deepEqual(p.errors, []); await c.close(); return s;
    };
    const o = JSON.parse(OLD);
    assert.deepEqual(await visit(OLD), { preset: 'rain', palette: 'ink', seed: o.seed, sparsity: .35, work: false });
    const edited = await visit(JSON.stringify({ ...o, sparsity: .5 }));
    assert.deepEqual([edited.preset, edited.palette, edited.sparsity], ['babel', 'ember', .5], 'a changed piece is left alone');
  });
});

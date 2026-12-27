// Formula by its own equation (fm_make.js, fm_say.js), Rin 12-26: "I wanted the formulas make sense in a way that normies could understand. The actual math."
import { test, before, after } from 'node:test'; import assert from 'node:assert/strict';
import { serve, launch, open } from './helpers.mjs';
let srv, browser; before(async () => { srv = await serve(); browser = await launch(); }); after(async () => { await browser?.close(); await srv?.close(); });
const start = async (o = {}, k = 'fs13', sec = 'shape') => { const p = await open(await browser.newContext({ viewport: { width: 1300, height: 1200 }, ...o }), srv.origin); await p.evaluate(([k, s]) => { __UNO.startFrom(k, 'q'); UWWS.go(s, true); }, [k, sec]); await p.waitForTimeout(500); return p; };
const P = (p, s) => p.evaluate(s => ({ ...__T.S.fmP[s] }), s), J = p => p.evaluate(() => JSON.stringify(__T.S)), steps = p => p.evaluate(() => __T.hist.length);
const undo = async p => { await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /^Undo/.test(b.getAttribute('aria-label') || '') && b.offsetParent).click()); await p.waitForTimeout(400); };

/* every count a sentence gives is counted again on the drawn line, without the sentence's own arithmetic */
const truth = ()=>{const bad=[],TAU=Math.PI*2;let n=0;const FM=__T.FM,gcd=(a,b)=>b?gcd(b,a%b):a;
 const mk=(s,P)=>({fmSys:s,fmP:{[s]:P},fmCopies:1,fmEv:{},rver:__WS.now().rver}),line=v=>{const st=FM.state({...FM.cfg(),...v}),T=st.per||TAU*20,N=40000,L=[];for(let i=0;i<N;i++)L.push(st.D.pt(st.V,st.F,i/N*T));return[L,T/TAU,st]};
 const uniq=(Q,e)=>{const o=[];for(const q of Q)if(!o.some(r=>Math.hypot(r[0]-q[0],r[1]-q[1])<e))o.push(q);return o.length};
 const say=(v,id)=>{const f={...FM.cfg(),...v};return UWFMSAY.now(f,id)};
 const W=x=>({once:1,twice:2})[x]||+x;
 for(const k of [1,2,3,4,5,6,7,8,9,12])for(const c of [0,.5,1,1.5])for(const f of ['cos','sin']){n++;const v=mk('polar',{k:String(k),c:String(c),f}),[L]=line(v),r=L.map(q=>Math.hypot(...q)),T=[];for(let i=0;i<L.length;i++){const a=r[(i+L.length-1)%L.length],b=r[(i+1)%L.length];if(r[i]>=a&&r[i]>b&&r[i]>.01)T.push(L[i])}const got=uniq(T,.02),t=say(v,'k');let want;const m=/so you get (\d+) petals?/.exec(t),l=/(\d+) long petals?, and (\d+) short/.exec(t),q=/^(\d+) petals?:/.exec(t);want=m?+m[1]:l?+l[1]+ +l[2]:q?+q[1]:NaN;if(got!==want)bad.push(['rose',k,c,f,got,t])}
 for(const k of ['5/2','7/3','3/2','4/3','8/5']){n++;const v=mk('polar',{k,c:'0',f:'cos'}),[L,T]=line(v);/* the first time the line starts to repeat itself */let e=0;for(let u=.5;u<=T;u+=.5){const s=Math.round(u/T*L.length)%L.length;let ok=1;for(let i=0;i<L.length;i+=97){const a=L[i],b=L[(i+s)%L.length];if(Math.hypot(a[0]-b[0],a[1]-b[1])>.01){ok=0;break}}if(ok){e=u;break}}const t=say(v,'k'),m=/takes ([\d.]+) turns/.exec(t);if(+m[1]!==e)bad.push(['rose turns',k,e,t])}
 for(const k of [3,4,5]){n++;const A=line(mk('polar',{k:String(k),c:'0',f:'cos'}))[0],B=line(mk('polar',{k:String(k),c:'0',f:'sin'}))[0],t=say(mk('polar',{k:String(k),c:'0',f:'sin'}),'f'),a=+/by ([\d.]+)/.exec(t)[1]*Math.PI/180;let w=0;for(let i=0;i<A.length;i+=211){const q=A[i],x=q[0]*Math.cos(a)-q[1]*Math.sin(a),y=q[0]*Math.sin(a)+q[1]*Math.cos(a);let m=9;for(const b of B)m=Math.min(m,Math.hypot(b[0]-x,b[1]-y));w=Math.max(w,m)}if(w>.01)bad.push(['sin turn',k,w,t])}
 for(const R of [4,5,7,8])for(const r of [1,2,3,-1,-2,-3])for(const d of [.5,Math.abs(r),4]){if(Math.abs(r)===4)continue;n++;const v=mk('spiro',{R:String(R),r:String(r),d:String(d)}),[L,T]=line(v),t=say(v,'r'),m=/goes round (\S+?)( times)? before.*leaves (\d+) (loop|point|bend)/.exec(t);const D=L.map(q=>Math.hypot(...q)),mx=Math.max(...D),P=[];L.forEach((q,i)=>{if(D[i]>mx-1e-3&&D[i]>=D[(i+L.length-1)%L.length]&&D[i]>D[(i+1)%L.length])P.push(q)});const got=uniq(P,.05);let sp=9;for(let i=1;i<L.length;i++)sp=Math.min(sp,Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1])/(T*TAU/L.length));if(W(m[1])!==T||+m[3]!==got||(m[4]==='point')!==(sp<.02))bad.push(['wheel',R,r,d,T,got,sp.toFixed(3),t])}
 for(let a=1;a<=5;a++)for(let b=1;b<=5;b++){if(a===b||gcd(a,b)>1)continue;for(const ph of ['0','pi/4','pi/2']){n++;const v=mk('lissajous',{a:String(a),b:String(b),ph,A:'1',fx:'sin',fy:'sin'}),[L]=line(v),pk=k=>uniq(L.filter((q,i)=>q[k]>.999&&q[k]>=L[(i+L.length-1)%L.length][k]&&q[k]>L[(i+1)%L.length][k]),.02),X=pk(0),Yy=pk(1),t=say(v,'a'),st=FM.state({...FM.cfg(),...v}),fl=UWFMSAY.flat(UWFMSAY.vals({...FM.cfg(),...v},'lissajous'),st.F),m=/top (\S+?)( times)? and each side (\S+?)( times)?\./.exec(t);const back=L.every((q,i)=>i%401||L.some((z,j)=>Math.min(Math.abs(i-j),L.length-Math.abs(i-j))>30&&Math.hypot(z[0]-q[0],z[1]-q[1])<.003)||1);let ret=0;/* does the whole line lie twice on itself? */let c=0,h=0;for(let i=50;i<L.length;i+=803){c++;let k=0;for(let j=0;j<L.length;j++)if(Math.min(Math.abs(i-j),L.length-Math.abs(i-j))>40&&Math.hypot(L[j][0]-L[i][0],L[j][1]-L[i][1])<.002){k=1;break}h+=k}ret=h/c>.8;if(ret!==fl)bad.push(['fold',a,b,ph,h/c,fl]);if(!fl&&(W(m[1])!==Yy||W(m[3])!==X))bad.push(['knot',a,b,ph,X,Yy,t]);if(fl&&!back)bad.push('x')}}
 for(const f of [-7,-4,-2,3,6,9]){n++;const v=mk('fourier',{N:'2',A1:'1',f1:'1',A2:'0.4',f2:String(f),A3:'0',A4:'0'}),[L]=line(v),D=L.map(q=>Math.hypot(...q)),mx=Math.max(...D),P=L.filter((q,i)=>D[i]>mx-1e-6),got=uniq(P,.05),t=say(v,'f2'),m=/puts (\d+)/.exec(t);if(+m[1]!==got)bad.push(['circle',f,got,t])}
 return[n,bad.map(b=>JSON.stringify(b))]};
test('the sentences are true: petals, turns, loops, points, touches and folds counted on the drawing', async () => {
  const p = await start(); const [n, bad] = await p.evaluate(truth); assert.ok(n > 200, 'drawings counted: ' + n); assert.deepEqual(bad, []); await p.context().close(); });

test('for every shape, each part of the equation says what it is, and touching parts or watching the machine changes nothing', async () => {
  const p = await start(); for (const k of await p.$$eval('.fkB.fkRow [data-k]', L => L.map(b => b.dataset.k))) {
    await p.click(`.fkRow [data-k=${k}]`); await p.waitForTimeout(250); const s0 = await J(p), ids = await p.$$eval('.fkL [data-id]', L => [...new Set(L.map(b => b.dataset.id))]); assert.ok(ids.length > 1, k);
    for (const id of ids) { await p.click(`.fkL [data-id="${id}"]`); const t = await p.evaluate(() => [...document.querySelectorAll('.fkD .fkH b, .fkD .fkP1, .fkD .fkNow')].filter(e => !e.hidden).map(e => e.textContent)); assert.ok(t.length >= 2 && t.every(x => x && !/undefined|NaN|null|Infinity/.test(x)), k + ' ' + id + ' ' + JSON.stringify(t)); }
    assert.equal(await J(p), s0, k); }
  assert.deepEqual(p.errors, []); await p.context().close(); });

test('changing a number or cos to sin: one step each, half-typed numbers wait, Undo takes it back', async () => {
  const p = await start(); await p.click('.fkRow [data-k=rose]'); await p.waitForTimeout(300); const first = await P(p, 'polar');
  await p.click('.fkL [data-id=k]'); let n = await steps(p); await p.fill('.fkIn', '7/3'); await p.waitForTimeout(300); assert.equal((await P(p, 'polar')).k, '7/3'); assert.equal(await steps(p), n); await p.press('.fkIn', 'Enter'); await p.waitForTimeout(300); assert.equal(await steps(p), n + 1); assert.match(await p.textContent('.fkNow'), /7\/3 is not a whole number.*3 turns|7\/3 is not a whole number.*1\.5 turns/);
  await p.fill('.fkIn', '7/'); assert.equal((await P(p, 'polar')).k, '7/3'); await p.press('.fkIn', 'Enter'); await p.waitForTimeout(200); assert.equal(await p.inputValue('.fkIn'), '7/'); assert.equal((await P(p, 'polar')).k, '7/3'); await undo(p); assert.deepEqual(await P(p, 'polar'), first);
  await p.click('.fkL [data-id=f]'); n = await steps(p); await p.click('.fkD .fkP:nth-child(2)'); await p.waitForTimeout(700); assert.equal((await P(p, 'polar')).f, 'sin'); assert.equal(await steps(p), n + 1); assert.match(await p.textContent('.fkNow'), /same petals turned by/); assert.match(await p.textContent('.fkL'), /sin/); await undo(p); assert.deepEqual(await P(p, 'polar'), first);
  await p.click('.fkL [data-id=c]'); await p.click('.fkSt[aria-label^=More]'); await p.waitForTimeout(300); assert.equal((await P(p, 'polar')).c, '0.1'); assert.deepEqual(p.errors, []); await p.context().close(); });

test('a number changed anywhere else is the one the equation shows', async () => {
  const p = await start(); await p.click('.fkRow [data-k=loops]'); await p.waitForTimeout(200); await p.evaluate(() => { __T.S.fmP = { ...__T.S.fmP, spiro: { ...__T.S.fmP.spiro, d: '7/2' } }; __T.sync(); }); await p.waitForTimeout(400);
  assert.equal(await p.textContent('.fkL [data-id=d]'), '7/2'); assert.deepEqual(p.errors, []); await p.context().close(); });

test('dots and drops placed by hand: the equation counts those, and offers no number that would do nothing', async () => {
  const p = await start({}, 'fs6'); const r = await p.evaluate(async () => { const o = [], w = t => new Promise(r => setTimeout(r, t)), L = [[.2, .3], [.6, .4], [.4, .8]]; for (const [s, f, n] of [['voronoi', 'pl', 3], ['interference', 'ar', 3]]) { Object.assign(__T.S, { fmSys: s, fmPts: { ...__T.S.fmPts, [s]: L }, fmP: { ...__T.S.fmP, [s]: { ...(__T.S.fmP[s] || {}), n: '40', [f]: 'custom' } } }); __T.sync(); await w(300); o.push([document.querySelector('.fkL').textContent, document.querySelector('.fkW1').textContent, [...document.querySelectorAll('.fkL [data-id]')].map(b => b.dataset.id), !!document.querySelector('.fkD').textContent]); } return o; });
  for (const [e, w, ids, d] of r) { assert.match(e, /3/); assert.match(w, /3 (dots|drops)/); assert.doesNotMatch(e + w, /40/); assert.ok(!ids.includes('n') && !ids.includes('R')); assert.ok(d); } assert.deepEqual(p.errors, []); await p.context().close(); });

test('Repeat and Look show only rows that change the picture, for every shape', async () => {
  const p = await start(); const bad = await p.evaluate(async () => { const out = [], w = t => new Promise(r => setTimeout(r, t)), F = UWFMPIC, look = () => __VARY.look(__WS.now()).px;
    for (const c in F.CURVES) for (const m of ['one', 'grow']) { const o = F.withMove(F.withCurve(__WS.now(), c), m); for (const k in o) __T.S[k] = o[k]; __T.sync();
      for (const sec of ['layers', 'drawing']) { UWWS.go(sec, true); await w(120); for (const g of [...document.querySelectorAll('.fk')].filter(g => g.offsetParent && g.querySelector('.fkT'))) { const s0 = JSON.stringify(__T.S), seen = new Set(), L = [...g.querySelectorAll('.fkP')]; for (const b of L) { b.click(); seen.add(String(look())); } if (seen.size < 2) out.push([c, m, sec, g.querySelector('b').textContent, seen.size].join(' ')); for (const k in __T.S) delete __T.S[k]; Object.assign(__T.S, JSON.parse(s0)); __T.sync(); } } }
    return out; }); assert.deepEqual(bad, []); assert.deepEqual(p.errors, []); await p.context().close(); });

test('phone: looking and scrolling over a track change nothing, the handle does, in one step', async () => {
  const p = await start({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, 'fs13', 'layers'), cdp = await p.context().newCDPSession(p); await p.waitForTimeout(900);
  const swipe = async (x, y, X, Y) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + (X - x) * i / 8, y: y + (Y - y) * i / 8 }] }); await p.waitForTimeout(16); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(500); };
  const s0 = await J(p); for (const s of ['shape', 'drawing', 'layers']) { await p.evaluate(s => UWWS.go(s, true), s); await p.waitForTimeout(500); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), s); } assert.equal(await J(p), s0);
  const box = () => p.evaluate(() => { const g = [...document.querySelectorAll('.fkG')].find(e => e.offsetParent && e.closest('.wsSec, .bench')), r = g.getBoundingClientRect(), t = g.parentNode.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, l: t.left, r: t.right }; });
  let b = await box(); const off = b.x > (b.l + b.r) / 2 ? b.x - 90 : b.x + 90; await swipe(off, b.y, off, b.y - 90); assert.equal(await J(p), s0, 'a scroll changed something');
  await p.evaluate(() => UWWS.go('drawing', true)); await p.waitForTimeout(300); await p.evaluate(() => UWWS.go('layers', true)); await p.waitForTimeout(600); b = await box(); const n = await steps(p); await swipe(b.x, b.y, b.x > (b.l + b.r) / 2 ? b.x - 60 : b.x + 60, b.y); assert.notEqual(await p.evaluate(() => __T.S.fmCopies), JSON.parse(s0).fmCopies); assert.equal(await steps(p), n + 1);
  await undo(p); assert.equal(await p.evaluate(() => __T.S.fmCopies), JSON.parse(s0).fmCopies); assert.deepEqual(p.errors, []); await p.context().close(); });

test('every curve with every layer behaviour is read back as what was chosen, and shows something', async () => {
  const p = await start({ viewport: { width: 1360, height: 900 } }, 'fs11'); const bad = await p.evaluate(() => { const F = UWFMPIC, v = __WS.now(), out = []; for (const c in F.CURVES) for (const m in F.MOVES) { const flat = /coast|cells|ripples/.test(c), a = F.withMove(F.withCurve(v, c), m); if (F.curveOf(a) !== c || !flat && F.moveOf(a) !== m) out.push([c, m, F.curveOf(a), F.moveOf(a)]); if (__VARY.seen(a) < .004) out.push([c, m, 'empty']); } return out; });
  assert.deepEqual(bad, []); assert.deepEqual(p.errors, []); await p.context().close(); });

test('colours, seed and the line stay when the curve changes, and a curve keeps its own numbers', async () => {
  const p = await start({ viewport: { width: 1360, height: 900 } }, 'fs11'); const r = await p.evaluate(() => { const F = UWFMPIC, v = __WS.now(), a = F.withCurve(v, 'rose'), b = F.withCurve(a, 'petals'); return [['palette', 'seed', 'fmM', 'cmFormula', 'fmCopies', 'fmBlend', 'bloom'].filter(k => JSON.stringify(v[k]) !== JSON.stringify(a[k])), JSON.stringify(v.fmP.fourier) === JSON.stringify(b.fmP.fourier)]; });
  assert.deepEqual(r, [[], true]); await p.context().close(); });

test('a filled curve is never empty, whatever its number of petals; a piece saved before keeps its picture', async () => {
  const p = await start({ viewport: { width: 1360, height: 900 } }, 'fs11'); const r = await p.evaluate(() => { const F = UWFMPIC, o = [], at = (k, c, f) => { __UNO.startFrom(k, 'q'); const v = F.withCurve(__WS.now(), c); f && f(v); return __VARY.look(v).seen; };
    for (const n of ['1', '2', '3', '4', '5', '7', '7/3', '5/2', '9']) for (const layers of [1, 7]) { const s = at('fs14', 'rose', v => { v.fmP.polar.k = n; v.fmCopies = layers; }); if (s < .02) o.push(`rose ${n} x${layers}: ${s}`); }
    if (at('fs6', 'ripples') < .02) o.push('ripples from Voronoi'); return [o, at('fs14', 'rose', v => { v.rver = '2026-12-25.starts'; })]; });
  assert.deepEqual(r[0], []); assert.ok(r[1] < .02); await p.context().close();
});

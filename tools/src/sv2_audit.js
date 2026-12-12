/* Starting points are configuration (Rin 12-11 7:05 PM, revised 7:14 PM). Three layers:
   1 configuration equivalence: rebuild from visible controls; every value the starting point sets must come back identical
   2 deterministic scene: the generated scene as data must match (Score: each mark's material, position, size, ratio, rotation, appearance, colour)
   3 image: same renderer, size, fonts and seed; pixels must match. Run window.__presetAudit() or app/check_presets.mjs */
window.__presetAudit=async function(only){const wait=ms=>new Promise(r=>setTimeout(r,ms)),keep=JSON.stringify(S),g0=G,t0=T,LK=lookGet(),res=[];
 const MAPID={fontk:'font',kindk:'kind'},SKIP=new Set(['presets','palette','scNote','move','sMsg','secretTxt','speed']),NOCFG=new Set(['n','preset',...Object.keys(LK)]);
 const W0=160,H0=220,render=st=>{S=JSON.parse(JSON.stringify(st));T=0;const c=document.createElement('canvas');c.width=W0;c.height=H0;const x=c.getContext('2d');G=(S.kind||'glyphs')==='glyphs'?compute(W0,H0,0):null;draw(x,W0,H0,1);return x.getImageData(0,0,W0,H0).data};
 const scene=st=>{S=JSON.parse(JSON.stringify(st));if(S.kind==='score'){const out=[],c=document.createElement('canvas').getContext('2d');SV.draw(c,W0,H0,kindCols(PALE()),{sid:hash(S.seed+'|k'),t:0,ph:0},null,{still:1,scene:out});return JSON.stringify(out)}if(S.kind==='formula'){const out=[],c=document.createElement('canvas');c.width=W0;c.height=H0;FM.draw(c.getContext('2d'),W0,H0,kindCols(PALE()),{sid:hash(S.seed+'|k'),t:0,ph:0},null,{scene:out});return JSON.stringify(out)}if((S.kind||'glyphs')==='glyphs'){const g=compute(W0,H0,0);return JSON.stringify(g&&g.cells?g.cells.slice(0,4000):g&&Object.keys(g))}return null};
 const canon=v=>Array.isArray(v)?JSON.stringify(v.slice().sort()):JSON.stringify(v);
 const sub=(a,b)=>{if(a&&typeof a==='object'&&!Array.isArray(a)){if(!b||typeof b!=='object')return false;return Object.keys(a).every(k=>sub(a[k],b[k]))}return canon(a)===canon(b)};
 const vis=(el,pn)=>{for(let e=el.tagName==='INPUT'?el.parentElement:el;e&&e!==pn;e=e.parentElement){if(e.hidden&&!e.classList.contains('panel'))return false;if(e.classList.contains('crBody')||e.classList.contains('ddm'))continue;if(getComputedStyle(e).display==='none')return false}return true};
 const setP=(o,path,v)=>{const p=path.split('.');if(p.length===1){o[p[0]]=v;return}let t=o[p[0]]={...(o[p[0]]||{})};for(let i=1;i<p.length-1;i++)t=t[p[i]]={...(t[p[i]]||{})};t[p[p.length-1]]=v};
 const PN=['kind','marks','layout','effects'].map(k=>document.querySelector(`.panel[data-panel="${k}"]`)).filter(Boolean);
 for(const pk of Object.keys(PRESETS)){if(only&&!only.includes(pk))continue;
  const A=presetApply(pk,JSON.parse(keep));for(const k in LK)A[k]=LK[k];A.preset=pk;A.secret='';
  S=JSON.parse(JSON.stringify(A));try{sync()}catch(e){}await wait(160);
  const hid=PN.map(p=>p.hidden);PN.forEach(p=>p.hidden=false);
  const rd={},xy=$('xyPad'),xyOn=xy&&PN.some(p=>p.contains(xy))&&vis(xy,xy.closest('.panel'));
  for(const pn of PN){
   pn.querySelectorAll('input[type=range]').forEach(i=>{const k=i.dataset.key||i.id;if(!k||SKIP.has(k))return;if(vis(i,pn)||(xyOn&&(k==='scale'||k==='warp')))setP(rd,k,+i.value)});
   pn.querySelectorAll('input[type=checkbox][id]').forEach(i=>{if(vis(i,pn)&&!SKIP.has(i.id))rd[i.id]=i.checked});
   pn.querySelectorAll('input[type=text][id],textarea[id]').forEach(i=>{if(vis(i,pn)&&!SKIP.has(i.id))rd[i.id]=i.value});
   pn.querySelectorAll('.ddwrap[id]').forEach(d=>{if(!vis(d,pn)||SKIP.has(d.id))return;const o=d.querySelector('.ddo[aria-selected=true]');if(o)rd[MAPID[d.id]||d.id]=o.dataset.k});
   pn.querySelectorAll('.chips[id]:not(.ddwrap),.chips[data-key]').forEach(c=>{const id=c.id,k=c.dataset.key||MAPID[id]||id;if(!k||SKIP.has(id)||!vis(c,pn))return;const on=[...c.querySelectorAll('.chip[aria-pressed=true]')].map(b=>b.dataset.k);if(MULTI.has(id)){rd[k]=on.filter(q=>q!=='_none');return}if(on.length)setP(rd,k,on[0])});
   pn.querySelectorAll('.chip[data-key][aria-pressed=true]').forEach(b=>{if(vis(b,pn))setP(rd,b.dataset.key,b.dataset.k)});
   pn.querySelectorAll('[data-fmkey]').forEach(b=>{if(vis(b,pn)&&b.dataset.val!=null)setP(rd,b.dataset.fmkey,/^[\[{]/.test(b.dataset.val)?JSON.parse(b.dataset.val):b.dataset.val)})}
  PN.forEach((p,i)=>p.hidden=hid[i]);
  const Bst=JSON.parse(JSON.stringify(A));for(const k of KEEP){if(k==='seed'||k in LK||k==='secret')continue;if(k in DV)Bst[k]=JSON.parse(JSON.stringify(DV[k]));else delete Bst[k]}
  for(const k in rd)Bst[k]=typeof rd[k]==='object'&&!Array.isArray(rd[k])?{...(typeof Bst[k]==='object'?Bst[k]:{}),...rd[k]}:rd[k];Bst.seed=$('seed').value||A.seed;
  const P=PRESETS[pk],cfgBad=Object.keys(P).filter(k=>!NOCFG.has(k)&&!sub(P[k],Bst[k])).map(k=>k+'='+JSON.stringify(P[k])+' / controls '+JSON.stringify(Bst[k]));
  let sc1=null,sc2=null,scBad=false;try{sc1=scene(A);sc2=scene(Bst);scBad=sc1!==sc2}catch(e){scBad=true}
  let a,b,crash='',d=0;try{a=render(A)}catch(e){crash='original: '+e.message}try{b=render(Bst)}catch(e){crash+=' rebuilt: '+e.message}
  if(!crash)for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>6)d++;
  res.push({preset:pk,name:P.n,kind:P.kind||'glyphs',config:!cfgBad.length,scene:sc1==null?'n/a':!scBad,image:!crash&&d===0,ok:!cfgBad.length&&!scBad&&!crash&&d===0,pixels:crash?-1:d,keys:cfgBad.concat(scBad?['scene keys: '+KEEP.filter(k=>!(k in LK)&&JSON.stringify(A[k])!==JSON.stringify(Bst[k])).map(k=>k+'='+JSON.stringify(A[k])+'/'+JSON.stringify(Bst[k])).join('; ')]:[],crash?['('+crash+')']:[])})}
 S=JSON.parse(keep);G=g0;T=t0;try{sync()}catch(e){}req();return res};
/* Formula renderer acceptance tests (Rin 12-11 10:25 PM): internal configurations, kept separate from the curated starting points. Run window.__fmTests() or app/check_presets.mjs */
window.__fmTests=async function(){const keep=JSON.stringify(S),out=[],W0=160,H0=220;
 const base=o=>({...JSON.parse(keep),kind:'formula',fmSys:'lissajous',fmP:{},fmD:{},fmM:{},fmCopies:1,fmTurn:0,fmShrink:0,cmFormula:null,...o});
 const run=st=>{S=JSON.parse(JSON.stringify(st));const c=document.createElement('canvas');c.width=W0;c.height=H0;const x=c.getContext('2d');let err=null,info=null;try{info=FM.draw(x,W0,H0,kindCols(PALE()),{sid:hash(S.seed+'|k'),t:0,ph:0},null,{still:1})}catch(e){err=e.message}const d=x.getImageData(0,0,W0,H0).data,bg=[d[0],d[1],d[2]];let ink=0;const cols=new Set();for(let i=0;i<d.length;i+=4){if(Math.abs(d[i]-bg[0])+Math.abs(d[i+1]-bg[1])+Math.abs(d[i+2]-bg[2])>24)ink++;cols.add((d[i]>>3)+','+(d[i+1]>>3)+','+(d[i+2]>>3))}return{err,info,ink,cols:cols.size,st:FM.state(S)}};
 const T=(name,st,check)=>{let ok=false,why='';try{const r=run(st);if(r.err){why='draw threw: '+r.err}else{const w=check(r);ok=!w;why=w||''}}catch(e){why=e.message}out.push({name,ok,why})};
 T('Exact closure (R 7, r 4, d 3)',base({fmSys:'spiro',fmP:{spiro:{R:'7',r:'4',d:'3'}}}),r=>r.st.per&&isFinite(r.st.per)&&Math.abs(r.st.per-2*Math.PI*4)<1e-9?'':'period was '+r.st.per);
 T('Degenerate b = 0 is valid',base({fmP:{lissajous:{b:'0'}}}),r=>r.st.bad.b?'b = 0 was rejected':r.ink<20?'nothing drawn':'');
 T('r = 0 is invalid and keeps the last valid art',base({fmSys:'spiro',fmP:{spiro:{r:'0'}}}),r=>!r.st.bad.r?'r = 0 was accepted':r.ink<20?'no fallback art':'');
 T('5M points are capped and say so',base({fmSys:'clifford',fmP:{clifford:{n:'5000000'}}}),r=>!(r.info&&r.info.lim)?'no cap flag':'');
 T('Dotted curve',base({fmM:{curve:{rep:'dotted'}}}),r=>r.ink<20?'nothing drawn':'');
 T('Outline cells',base({fmSys:'voronoi',fmM:{cells:{rep:'outline'}}}),r=>r.ink<20?'nothing drawn':'');
 T('Contour field',base({fmSys:'interference',fmM:{field:{rep:'contours'}}}),r=>r.ink<20?'nothing drawn':'');
 T('Continuous OKLab mapping',base({palette:'tide',cmFormula:{by:'param',out:'cont'},fmM:{curve:{w:3}}}),r=>r.cols<16?'only '+r.cols+' colours':'');
 T('40 copies',base({fmSys:'spiro',fmCopies:40,fmShrink:.02}),r=>r.ink<20?'nothing drawn':'');
 {let ok=false,why='';try{const st=JSON.parse(JSON.stringify(base({fmP:{lissajous:{a:'7/2',ph:'degrees(90)'}}})));const s2=FM.state(st);ok=KEEP.includes('fmP')&&st.fmP.lissajous.a==='7/2'&&s2.V.a.r&&s2.V.a.r[0]===7&&s2.V.a.r[1]===2&&st.fmP.lissajous.ph==='degrees(90)';if(!ok)why='exact value lost'}catch(e){why=e.message}out.push({name:'Exact values survive reload',ok,why})}
 S=JSON.parse(keep);return out};
/* Burst renderer acceptance tests (board BurstF), internal configurations separate from the starting points */
window.__buTests=async function(){const keep=JSON.stringify(S),out=[],W0=160,H0=220;
 const base=o=>({...JSON.parse(keep),...JSON.parse(JSON.stringify(PRESETS.bx0||{})),kind:'burst',rver:RVER,bloom:0,mono:false,cmBurst:null,...o});
 const run=st=>{S=JSON.parse(JSON.stringify(st));const c=document.createElement('canvas');c.width=W0;c.height=H0;const x=c.getContext('2d');let err=null;BU.last=null;try{draw(x,W0,H0,1)}catch(e){err=e.message}const d=x.getImageData(0,0,W0,H0).data,bg=[d[0],d[1],d[2]];let ink=0;for(let i=0;i<d.length;i+=4)if(Math.abs(d[i]-bg[0])+Math.abs(d[i+1]-bg[1])+Math.abs(d[i+2]-bg[2])>24)ink++;return{err,info:BU.last,ink,d}};
 const same=(a,b)=>{let n=0;for(let i=0;i<a.d.length;i++)if(a.d[i]!==b.d[i])n++;return n};
 const T=(name,fn)=>{let ok=false,why='';try{const w=fn();ok=!w;why=w||''}catch(e){why=e.message}out.push({name,ok,why})};
 const E=r=>r.err?'draw threw: '+r.err:'';
 T('Empty space 100% is a blank canvas',()=>{const r=run(base({bxEmpty:1}));return E(r)||(r.ink?'cells drawn':'')});
 T('Rays · 1 ray · sharpness 0 is valid',()=>{const r=run(base({bxP:{rays:{rays:1,sharp:0,falloff:.6}}}));return E(r)||(r.ink<20?'nothing drawn':'')});
 T('Interfere with one source = Brightest',()=>{const a=run(base({bxPat:'rings',bxSrc:[[.5,.5,1,1]],bxComb:'interfere'})),b=run(base({bxPat:'rings',bxSrc:[[.5,.5,1,1]],bxComb:'brightest'}));return E(a)||E(b)||(same(a,b)?same(a,b)+' bytes differ':'')});
 T('Rings finer than the screen (moiré allowed)',()=>{const r=run(base({bxPat:'rings',bxP:{rings:{spacing:.005}},bxDen:60}));return E(r)||(r.ink<20?'nothing drawn':'')});
 T('Screen density 4',()=>{const r=run(base({bxDen:4,bxPat:'cloud'}));return E(r)||(r.info&&r.info.cells>0&&r.info.cells<80?'':'cells '+(r.info&&r.info.cells))});
 T('Density 400 with glow is capped and says so',()=>{const r=run(base({bxDen:400,bloom:1,bxPat:'cloud'}));return E(r)||(r.info&&r.info.lim&&r.info.capDen<400?'':'no cap')});
 T('Cell size 300% overlaps, valid',()=>{const r=run(base({bxCell:3}));return E(r)||(r.ink<20?'nothing drawn':'')});
 T('Tone range 0–0 shows nothing, valid',()=>{const r=run(base({bxRng:{size:{lo:0,hi:0}}}));return E(r)||(r.ink?'cells visible':'')});
 T('Letters skip unsupported characters',()=>{const L=BU.chars({bxChars:'漢A😀'});return L.join('')==='A'?'':'got '+L.join('')});
 T('Shape order never changes the art',()=>{const a=run(base({bxShape:['triangle','dot'],bxMix:'tone'})),b=run(base({bxShape:['dot','triangle'],bxMix:'tone'}));return E(a)||(same(a,b)?'differs':'')});
 T('Source outside the canvas',()=>{const r=run(base({bxSrc:[[1.4,-.2,1.5,1]],bxP:{rays:{rays:16,sharp:2,falloff:.3}}}));return E(r)||(r.ink<20?'nothing enters':'')});
 T('Two identical plates = one screen',()=>{const a=run(base({mono:true,bxPl:2,bxPlAng:0,bxPlOff:0})),b=run(base({mono:true,bxPl:1}));return E(a)||(same(a,b)?same(a,b)+' bytes differ':'')});
 T('Mapping never changes geometry',()=>{const h0=(run(base({cmBurst:{by:'intensity'}})).info||{}).gh;for(const by of Object.keys(BU.MAPS)){const h=(run(base({cmBurst:{by}})).info||{}).gh;if(h!==h0)return by+' moved cells'}return h0==null?'no geometry':''});
 T('Hidden source settings are kept',()=>{S=base({bxSrc:[[.2,.2,1,1],[.5,.5,1,1],[.8,.3,1,1]]});S.bxPat='waves';const a=BU.cfg().bxSrc.length;S.bxPat='rays';return a===3&&BU.cfg().bxSrc.length===3?'':'sources lost'});
 T('Saved symbol bursts keep the old renderer',()=>{const r=run(base({rver:'legacy',buSym:['plus','ring']}));return E(r)||(r.info?'new renderer used':r.ink<20?'nothing drawn':'')});
 /* Rin's Marks review (burst3) */
 T('Switching Modulation keeps each range',()=>{S=base({bxMod:'size',bxRng:{size:{lo:.2,hi:1.3},opacity:{lo:.1,hi:.7}}});S.bxMod='opacity';const a=BU.rng(BU.cfg(),'opacity'),b=BU.rng(BU.cfg(),'size');S.bxMod='size';const c=BU.rng(BU.cfg(),'size');return a.join()==='0.1,0.7'&&b.join()==='0.2,1.3'&&c.join()==='0.2,1.3'?'':'ranges '+a+' / '+b+' / '+c});
 T('Reverse flips which shape takes which intensity',()=>{const A=run(base({bxShape:['dot','square'],bxMix:'tone',bxOrder:['dot','square']})),B=run(base({bxShape:['dot','square'],bxMix:'tone',bxOrder:['square','dot']}));S=base({bxShape:['dot','square'],bxMix:'tone',bxOrder:['square','dot']});const o=BU.order(BU.cfg()).join();return E(A)||E(B)||(!same(A,B)?'Reverse changed nothing':o!=='square,dot'?'order '+o:'')});
 T('A stretched dot rotates; a round dot does not',()=>{S=base({bxShape:['dot'],bxAsp:0});const r=BU.symmetric(BU.cfg());S=base({bxShape:['dot'],bxAsp:1});const e=BU.symmetric(BU.cfg());return r&&!e?'':'round '+r+' ellipse '+e});
 /* Rin's Composition review (burst4) */
 const fld=(ov,n)=>{const v=BU.cfg(base(ov)),N=n*n,X=new Float32Array(N),Y=new Float32Array(N);for(let j=0;j<n;j++)for(let i=0;i<n;i++){X[j*n+i]=(i+.5)/n;Y[j*n+i]=(j+.5)/n}return BU.field(v,X,Y,N,1,0).T};
 T('Add accumulates without flattening into Brightest',()=>{const o={bxPat:'rings',bxSrc:[[.4,.45,1,.8],[.6,.55,1,.8]]},a=fld({...o,bxComb:'add'},40),b=fld({...o,bxComb:'brightest'},40);let lo=0,sat=0;for(let i=0;i<a.length;i++){if(a[i]<b[i]-1e-6)lo++;if(a[i]>.999)sat++}return lo?lo+' points darker than Brightest':sat/a.length>.05?Math.round(sat/a.length*100)+'% saturated':''});
 T('Interfere uses a fixed scale (moving one source never rescales the rest)',()=>{const o={bxPat:'rings',bxComb:'interfere'},a=fld({...o,bxSrc:[[.5,.5,1,1],[.5,.5,1,1]]},30),b=fld({...o,bxSrc:[[.5,.5,1,1]]},30);const v=BU.cfg(base(o)),sp=BU.pp(v).spacing;let bad=0;for(let j=0;j<30;j++)for(let i=0;i<30;i++){const r=Math.hypot((i+.5)/30-.5,(j+.5)/30-.5),e=.5+.5*Math.cos(2*Math.PI*r/sp);if(Math.abs(a[j*30+i]-e)>1e-3)bad++}return bad?bad+' points off the fixed scale':''});
 T('Rays offer Brightest and Add only',()=>{const ok=BU.COMBOK('rays').join();if(ok!=='brightest,add')return'rays offer '+ok;const o={bxSrc:[[.4,.45,1,1],[.6,.55,1,1]]},a=fld({...o,bxComb:'interfere'},30),b=fld({...o,bxComb:'add'},30);for(let i=0;i<a.length;i++)if(a[i]!==b[i])return'Interfere on rays is not Add';return''});
 T('Intensity cutoff acts on the input field, before midtone response',()=>{const c=bal=>(run(base({bxPat:'gradient',bxP:{gradient:{direction:0}},bxEmpty:.4,bxBal:bal,bxRng:{size:{lo:.6,hi:.6}}})).info||{}).cells;const a=c(.4),b=c(2.5);return a&&a===b?'':'cells '+a+' vs '+b});
 T('Screen centre never moves when a source is added',()=>{const p=n=>{const v=BU.cfg(base({bxScr:'radial',bxRc:'art',bxPat:'rings',bxSrc:[[.3,.3,1,1],[.7,.6,1,1],[.2,.8,1,1]].slice(0,n)}));const s=BU.screen(v,300,400,10,0,1);return s.X.length+':'+Math.round(s.X[0])+','+Math.round(s.Y[0])};return p(1)===p(3)?'':p(1)+' vs '+p(3)});
 T('Highlights layer over the mapping without moving cells',()=>{const o={bxSrc:[[.3,.4,1,1],[.7,.6,1,1]]},a=run(base({...o,cmBurst:{by:'source'}})),b=run(base({...o,cmBurst:{by:'source',hl:{c:'white',th:.8}}}));return E(a)||E(b)||((a.info||{}).gh!==(b.info||{}).gh?'cells moved':!same(a,b)?'no highlight drawn':'')});
 T('A custom source colour recolours without moving cells',()=>{const o={bxSrc:[[.3,.4,1,1],[.7,.6,1,1]]},a=run(base({...o,cmBurst:{by:'source'}})),b=run(base({...o,cmBurst:{by:'source',assign:{source:[3]}}}));return E(a)||E(b)||((a.info||{}).gh!==(b.info||{}).gh?'cells moved':!same(a,b)?'colour unchanged':'')});
 T('By function uses the input it names',()=>{const a=run(base({cmBurst:{by:'function',fin:'x'}})),b=run(base({cmBurst:{by:'function',fin:'y'}}));return E(a)||E(b)||(!same(a,b)?'input ignored':'')});
 {const D0={bxShape:['dot'],bxChars:'UNWRITTEN',bxMix:'shuffled',bxApp:'solid',bxCell:1,bxLo:0,bxHi:1.1,bxAsp:0,bxMod:'size',bxForm:'none',bxPat:'rays',bxP:{},bxSrc:[[.5,.45,1,1]],bxComb:'brightest',bxScr:'staggered',bxAng:0,bxDen:60,bxRc:'each',bxSpokes:'off',bxOri:'upright',bxEmpty:0,bxBal:1,bxPl:1,bxPlOff:.3,bxPlAng:30};
  const B3='2026-12-12.burst3',S2=[[.35,.4,1,1],[.68,.62,.8,.9]],REF={add3:[-1009228453,{rver:B3,bxPat:'rings',bxSrc:S2,bxComb:'add',bxEmpty:.2,bxBal:1.6}],int3:[-46291753,{rver:B3,bxPat:'spiral',bxSrc:S2,bxComb:'interfere',bxEmpty:.1,bxBal:.7}],rint3:[1765362807,{rver:B3,bxPat:'rays',bxSrc:S2,bxComb:'interfere'}],rad3:[-2107927082,{rver:B3,bxScr:'radial',bxRc:'first',bxSrc:S2,bxShape:['triangle'],bxOri:'tangential',bxRng:{size:{lo:.2,hi:1}}}],crad3:[1878963389,{rver:B3,bxPat:'cloud',bxScr:'radial',bxSrc:S2}],op:[-1525595101,{bxMod:'opacity',bxLo:.2,bxHi:.9}],den:[1758408399,{bxMod:'density',bxLo:.1,bxHi:1.2}],wt:[2123169539,{bxMod:'weight',bxShape:['dot','line'],bxLo:.2,bxHi:1.3}],sz:[680063410,{bxMod:'size',bxShape:['dot','triangle'],bxMix:'tone',bxLo:.1,bxHi:1.2,bxAsp:1,bxOri:'field'}]};
  T('Saved Burst pieces render pixel-identical',()=>{const bad=[];for(const k in REF){S={...JSON.parse(keep),...JSON.parse(JSON.stringify(D0)),kind:'burst',bxDen:30,rver:'2026-12-12.burst2',bloom:0,sparks:0,mono:false,cmBurst:null,palette:'ember',seed:'ref1',...REF[k][1]};if(!REF[k][1].bxRng)delete S.bxRng;delete S.bxOrder;const c=document.createElement('canvas');c.width=160;c.height=220;const x=c.getContext('2d');draw(x,160,220,1);const d=x.getImageData(0,0,160,220).data;let h=0;for(let i=0;i<d.length;i++)h=(Math.imul(h,31)+d[i])|0;(window.__buH=window.__buH||{})[k]=h;if(h!==REF[k][0])bad.push(k)}return bad.length?'changed: '+bad.join(', '):''})}
 S=JSON.parse(keep);return out};
{const _f=window.__fmTests;window.__fmTests=async()=>[...(await _f()),...(await window.__buTests())]}

/* one state while scrubbing (12-12 2:36 AM review): scrub the Cell size ruler; tag == ruler value == state, and release adds exactly one history entry */
window.__scrubTest=async function(){const keep=JSON.stringify(S),fr=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))),wait=ms=>new Promise(r=>setTimeout(r,ms));let why='';
 try{S={...S,kind:'burst',rver:RVER,bxCell:1};try{sync()}catch(_){}try{window.__buRefresh&&__buRefresh()}catch(_){}await fr();
  const row=document.querySelector('.crow[data-row=bsize]'),inp=row&&row.querySelector('input[data-key=bxCell]'),tun=inp&&inp.nextElementSibling;if(!tun||!tun.classList.contains('tuner'))return[{name:'Scrub: tag = ruler = state',ok:false,why:'no Cell size ruler'}];
  const lab=()=>{const b=(inp.previousElementSibling&&inp.previousElementSibling.querySelector('b'))||row.querySelector('.crVal');return b?b.textContent:''},pc=q=>Math.round(q*100)+'%';
  const ev=(t,x)=>tun.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:10,pointerId:7,pointerType:'touch'}));
  const h0=hist.length;ev('pointerdown',200);for(let i=1;i<=12;i++){ev('pointermove',200-i*9);await wait(20)}await fr();
  const mid=[row.querySelector('.crTags').textContent,lab(),pc(BU.cfg().bxCell),pc(+inp.value)];if(new Set(mid).size!==1)why='mid-scrub mismatch '+mid.join(' / ');
  if(!why&&hist.length!==h0)why='history recorded during the scrub';
  ev('pointerup',200-12*9);await wait(1500);await fr();
  const end=[row.querySelector('.crTags').textContent,lab(),pc(BU.cfg().bxCell),pc(+inp.value)];if(!why&&new Set(end).size!==1)why='after release mismatch '+end.join(' / ');
  if(!why&&hist.length!==h0+1)why=(hist.length-h0)+' history entries for one scrub';
 }catch(e){why=e.message}finally{S=JSON.parse(keep);try{sync()}catch(_){}try{window.__buRefresh&&__buRefresh()}catch(_){}}
 return[{name:'Scrub: tag = ruler = state, one history entry',ok:!why,why}]};
{const _f=window.__fmTests;window.__fmTests=async()=>[...(await _f()),...(await window.__scrubTest())]}

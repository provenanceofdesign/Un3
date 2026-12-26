/* ===== Formula's shapes and repeats (Rin 12-25 "Formula by picture", 12-26 "THIS. This is the direction I want Formula to go.") =====
   What a shape is, what the lines do when it is repeated, and near relatives of a piece ("More like this"). No controls of its own: fm_make.js shows them, fm_say.js explains the equation.
   Which shape or repeat a piece has is always read back from its numbers (fmSys, fmP, fmEv, fmCopies, fmL, fmDisp), whoever wrote them. ===== */
window.UWFMPIC=(()=>{const copy=v=>v===undefined?v:JSON.parse(JSON.stringify(v));
 const num=s=>{const r=exParse(s);return r.ok?r.v:0},r2=(v,d=2)=>String(+v.toFixed(d)),PI24=Math.PI/24;
 /* the number a slider writes: plain, or in steps of pi/24 for angles, so the equation stays exact */
 const plain=st=>v=>UWR.fmtStep(v,st,st>=1),angle=v=>UWR.piStr(Math.round(v/PI24));
 const P=(k,n,lo,hi,st,o)=>({k,n,lo,hi,st,w:plain(st),...o});
 /* curves: [system, where its numbers start, how close the frame sits, what 'Change shape' does to it, its sliders]. is(v) tells two curves of one system apart */
 const CURVES={
  rose:{n:'Rose',s:'polar',p:{k:'5',c:'0',f:'cos'},z:1.9,ev:['k',v=>r2(v+2)],t:[P('k','Petals',.25,14,.25),P('c','Open centre',0,2,.05)]},
  loops:{n:'Loops',s:'spiro',p:{R:'5',r:'3',d:'5/2'},z:1.7,ev:['d',v=>r2(v*2||2)],t:[P('R','Points',1,20,1),P('r','Reach',-8,8,1,{not0:1}),P('d','Loop size',0,12,.25)]},
  figure:{n:'Knot',s:'lissajous',p:{a:'3',b:'2',ph:'π/2',A:'1',fx:'sin',fy:'sin'},z:1.9,ev:['ph',v=>angle(v+Math.PI/2)],is:V=>V.a!==V.b,t:[P('a','Swings across',1,12,1),P('b','Swings up and down',1,12,1),P('ph','Lean',0,Math.PI*2,PI24,{w:angle})]},
  petals:{n:'Petals',s:'fourier',p:{N:'4',A1:'1',f1:'1',A2:'0.55',f2:'6',A3:'0.3',f3:'-14',A4:'0',f4:'1'},z:1.7,ev:['A3',v=>r2(v+.3)],t:[P('f2','Big petals',-14,14,1,{not0:1}),P('A2','Big petal size',0,1.5,.05),P('f3','Small petals',-20,20,1,{not0:1}),P('A3','Small petal size',0,1.5,.05)]},
  ring:{n:'Ring',s:'lissajous',p:{a:'1',b:'1',ph:'π/2',A:'1.3',fx:'sin',fy:'sin'},z:1.6,ev:['A',v=>r2(Math.max(.1,v*.3))],is:V=>V.a===V.b,t:[P('A','Width',.05,4,.05),P('ph','Lean',0,Math.PI*2,PI24,{w:angle})]},
  dust:{n:'Dust',s:'clifford',p:{a:'-1.4',b:'1.6',c:'1',d:'0.7',n:'1000000',f1:'sin',f2:'cos'},z:1.7,ev:['c',v=>r2(v+.3)],t:[P('a','First fold',-3,3,.01),P('b','Second fold',-3,3,.01),P('c','Stretch across',-3,3,.01),P('d','Stretch down',-3,3,.01)]},
  coast:{n:'Coastline',s:'julia',p:{p:'2',cr:'-0.8',ci:'0.156',n:'150',z:'1.3'},t:[P('cr','Break up',-2,2,.005),P('ci','Curl',-2,2,.005),P('z','Closer',.2,20,.1)]},
  cells:{n:'Cells',s:'voronoi',p:{},t:[P('n','How many',2,400,1),P('L','Evenness',0,10,1)]},
  ripples:{n:'Ripples',s:'interference',p:{},t:[P('n','Sources',1,12,1),P('lam','Ripple width',.01,.5,.005),P('R','How far apart',0,1,.01)]}};
 const LAYERED=new Set(['curve','points']),geo=s=>FM.SYS[s].geo;
 /* what the layers do. Only settings from Layers and the last-layer numbers of the equation */
 const MOVES={
  one:{n:'Just one'},
  nest:{n:'Nest inside',N:22,L:{scale:.12}},
  turn:{n:'Turn',N:26,L:{rot:100,scale:.5}},
  drift:{n:'Drift',N:34,L:{scale:.12},D:{amt:.3,scale:1.4,chg:.25}},
  grow:{n:'Change shape',N:34,L:{scale:.8},ev:1}};
 const vals=(v,s)=>{const D=FM.SYS[s],q=(v.fmP||{})[s]||{},o={};for(const k in D.P)o[k]=num(q[k]!=null?q[k]:D.P[k].def);return o};
 const txt=(v,s,k)=>{const q=((v.fmP||{})[s]||{})[k];return q!=null?String(q):FM.SYS[s].P[k].def};
 const curveOf=(v,s)=>{s=s||v.fmSys;for(const c in CURVES)if(CURVES[c].s===s&&(!CURVES[c].is||CURVES[c].is(vals(v,s))))return c;return null};
 const evOf=v=>{const e=(v.fmEv||{})[v.fmSys]||{};return Object.keys(e).filter(k=>String(e[k])!==txt(v,v.fmSys,k))};
 const layerOf=v=>{const L=v.fmL||{};return{rot:0,scale:1,ox:0,oy:0,...(['rot','scale','ox','oy'].some(k=>L[k]!=null)?{}:FM.layersFromLegacy(v)),...L}};
 /* read back from the numbers, whoever wrote them: several can be at work at once, the strongest names it */
 const moveOf=v=>{if((v.fmCopies|0)<=1)return'one';if(+(v.fmDisp||{}).amt>0)return'drift';if(evOf(v).length)return'grow';if(Math.abs(+layerOf(v).rot)>=1)return'turn';return'nest'};
 /* the frame is measured again for a new shape, at the closeness it had. A stack of layers fills the frame from close by; a single line needs to be seen whole */
 const refit=(o,s,z)=>{const F={...((o.fmFrame||{})[s]||{zoom:z||1.7})};delete F.r;const q=+F.zoom||1;if((o.fmCopies|0)<=1){if(q>1.15&&(z||1.7)>=1.15)F.zoom=1.05}else if(q===1.05)F.zoom=z||1.7;o.fmFrame={...(o.fmFrame||{}),[s]:F}};
 function withCurve(v,c){const o=copy(v),C=CURVES[c],s=C.s,was=moveOf(v);if(curveOf(v)===c)return o;o.fmSys=s;if(curveOf(o,s)!==c||!(o.fmP||{})[s])o.fmP={...(o.fmP||{}),[s]:{...C.p}};if(C.ev||geo(s)==='curve'){if(!(o.fmD||{})[s])o.fmD={...(o.fmD||{}),[s]:{len:1,start:0}}}
  if(LAYERED.has(geo(s))){const E={...(o.fmEv||{})};if(was==='grow'){if(!evOf(o).length)E[s]={[C.ev[0]]:C.ev[1](num(txt(o,s,C.ev[0])))}}else delete E[s];o.fmEv=E;refit(o,s,C.z)}
  /* waves are only seen through their values: coloured by place, a wave picture is a plain fade from left to right (Colour, How colours are placed) */
  if(c==='ripples'){const m=o.cmFormula||{};if(m.by==='position'||m.by==='function'&&['x','r'].includes(m.fin))o.cmFormula={...m,by:'value'}}
  o.preset='';o.rver=RVER;return o}
 function withMove(v,mv){const o=copy(v),M=MOVES[mv],s=o.fmSys,C=CURVES[curveOf(v)];if(moveOf(v)===mv||!LAYERED.has(geo(s)))return o;const L={};for(const k of ['ease','stack'])if((o.fmL||{})[k])L[k]=o.fmL[k];
  /* the number of layers is yours once you have some */
  o.fmCopies=mv==='one'?1:(v.fmCopies|0)>1?v.fmCopies:M.N;{/* the size of the last layer is yours too, except where the change would not be seen */const z=+layerOf(v).scale;if((v.fmCopies|0)>1&&M.L&&!(mv==='nest'&&z>.85))L.scale=z}o.fmL={...(M.L||{}),...L};o.fmTurn=0;o.fmShrink=0;o.fmDisp={...(M.D||{amt:0,scale:2,chg:0})};const E={...(o.fmEv||{})};delete E[s];if(M.ev)E[s]={[C.ev[0]]:C.ev[1](num(txt(v,s,C.ev[0])))};o.fmEv=E;
  /* many layers are drawn with fine lines. A single one needs a line you can see, and a stack of heavy ones would close up (Size and weight, in Drawing) */
  if(geo(s)==='curve'){const m=(o.fmM||{}).curve||{},w=+(m.w==null?1.4:m.w),ln=!m.rep||m.rep==='line',nw=!ln?w:o.fmCopies===1?Math.max(w,3):moveOf(v)==='one'?Math.min(w,1):w;if(nw!==w)o.fmM={...(o.fmM||{}),curve:{...m,w:nw}}}
  refit(o,s,C.z);o.preset='';o.rver=RVER;return o}
 /* near relatives of the piece: a few of its numbers move, now and then one layer habit or the line itself. Colours and seed stay */
 const folds=q=>{const D=FM.SYS.clifford.P,[a,b,c,d]=['a','b','c','d'].map(k=>num(q[k]!=null?q[k]:D[k].def)),H=new Set();let x=.1,y=.1;for(let i=0;i<3000;i++){const X=Math.sin(a*y)+c*Math.cos(a*x),Y=Math.sin(b*x)+d*Math.cos(b*y);x=X;y=Y;if(i>200)H.add(Math.round(x*20)*1000+Math.round(y*20))}return H.size>260};
 function alike(v,r,again){r=r||Math.random;const o=copy(v),s=o.fmSys,C=CURVES[curveOf(v)],R=(a,b)=>a+(b-a)*r(),pick=L=>L[Math.floor(r()*L.length)],q={...((o.fmP||{})[s]||{})};
  const T=C.t.slice().sort(()=>r()-.5).slice(0,1+(r()<.7)+(r()<.3));
  for(const t of T){const x=num(txt(v,s,t.k));let y;if(t.st>=1){const d=pick([-3,-2,-1,1,2,3]);y=x+d*(Math.abs(x)>30?Math.round(Math.abs(x)/6):1);if(t.not0&&!y)y=d>0?1:-1}else if(t.k==='ph')y=(x+R(.4,2.4))%(Math.PI*2);else if(s==='julia')y=x+R(-.12,.12);else if(s==='clifford')y=x+R(-.45,.45);else y=x+(r()<.5?-1:1)*R(.15,.5)*Math.max(.4,Math.abs(x));
   y=Math.max(t.lo,Math.min(t.hi,Math.round(y/t.st)*t.st));if(t.not0&&!y)y=1;q[t.k]=t.w(y)}
  /* a wheel as big as its ring draws a dot, and some folds settle on a few points: neither is a relative of the piece */
  if(s==='spiro'&&num(q.R||'5')===num(q.r||'3'))q.R=r2(num(q.R||'5')+1);if(s==='clifford'&&!folds(q)){if((again|0)<8)return alike(v,r,(again|0)+1);return copy(v)}
  o.fmP={...(o.fmP||{}),[s]:q};
  if(LAYERED.has(geo(s))){const E=evOf(v),n=v.fmCopies|0;if(E.length&&C.ev){const k=C.ev[0],e={};e[k]=C.ev[1](num(q[k]!=null?q[k]:txt(v,s,k)));o.fmEv={...(o.fmEv||{}),[s]:r()<.6?e:{...(o.fmEv||{})[s]}}}
   if(n>1){const L=layerOf(v);o.fmL={...(o.fmL||{}),rot:Math.round(Math.max(-360,Math.min(360,r()<.55?+L.rot+R(-70,70):+L.rot))*2)/2,scale:+Math.max(.05,Math.min(1.6,+L.scale*R(.6,1.5))).toFixed(2),ox:+(r()<.35?R(-.3,.3):+L.ox).toFixed(2),oy:+(r()<.35?R(-.2,.2):+L.oy).toFixed(2)};o.fmTurn=0;o.fmShrink=0;o.fmCopies=Math.max(2,Math.min(90,Math.round(n*R(.7,1.4))));if(+(v.fmDisp||{}).amt>0)o.fmDisp={...v.fmDisp,amt:+Math.min(.7,v.fmDisp.amt*R(.6,1.5)).toFixed(2),scale:+Math.max(.4,Math.min(4,(v.fmDisp.scale||2)*R(.6,1.6))).toFixed(1)}}
   refit(o,s,C.z)}
  o.preset='';o.rver=RVER;return o}
 window.UW_ALIKE=Object.assign(window.UW_ALIKE||{},{formula:alike});
 /* a choice is one step in History */
 const put=o=>{for(const k of Object.keys(S))if(!(k in o))delete S[k];Object.assign(S,copy(o));if(LAYERED.has(geo(S.fmSys)))__fmAPI.frz()};
 return{curveOf,moveOf,withCurve,withMove,alike,CURVES,MOVES,vals,txt,refit,layerOf,evOf,put,num,r2,LAYERED,geo}})();

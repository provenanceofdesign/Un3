/* ===== Glyphs, Rin's 12-11 spec (glyph-loom/specs/type-glyphs.md), the parts the app was still missing:
   Marks: Character choice (Random / By ink amount), Case, Size variety, Rotation (Aligned / Tilted / Scattered).
   Composition: Edge softness (inside Form), Spatial organization = Grid style (Regular / Staggered) + Direction (Rows / Follow field / Circles).
   Rin: "Rotation is measured from Direction and adds to it, never overrides it." Warp and Follow field share one field.
   Every new key defaults to today's drawing, so saved pieces and starting points look exactly as before. ===== */
const glOn=()=>!S.kind||S.kind==='glyphs';
const glH=(i,j,salt)=>{let v=(Math.imul(i+1,73856093)^Math.imul(j+1,19349663)^salt)>>>0;v=Math.imul(v^v>>>15,2246822507)>>>0;v=Math.imul(v^v>>>13,3266489909)>>>0;return((v^v>>>16)>>>0)/4294967296};
/* Grid style decides what Direction can mean: Radial has Around, Outward and Follow field; Irregular has no rows, so it follows the field.
   The choice you made for the other grids is kept and comes back. */
const glGridK=()=>['staggered','radial','irregular'].includes(S.gGrid)?S.gGrid:'regular';
const GLDIRS={regular:['rows','field','circles'],staggered:['rows','field','circles'],radial:['circles','out','field'],irregular:['field']};
const glDir=()=>{const L=GLDIRS[glGridK()],d=S.gDir||'rows';return L.includes(d)?d:L[0]};
/* Bend the grid: moves the cells themselves along a slow wave (Warp only bends the pattern they show) */
function glBendFn(W,H){const A=+S.gBend||0;if(!A)return null;const h=hash(S.seed+'|bend'),M=Math.min(W,H),L=M*.42,amp=M*.16*A,s=t=>t*t*(3-2*t);
 const N=(x,y,q)=>{const i=Math.floor(x),j=Math.floor(y),u=s(x-i),v=s(y-j),g=(a,b)=>glH(a+50,b+50,h^q);return(g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v-.5};
 return(x,y)=>[x+amp*2*N(x/L,y/L,7),y+amp*2*N(x/L+3.7,y/L+1.9,91)]}
/* cells of the Radial and Irregular grids, and of any bent one: [i, j, x, y], where i,j is the pattern cell shown there. null = the plain grid */
function glCells(g,W,H){if(!glOn())return null;const k=glGridK(),b=glBendFn(W,H);if(!b&&(k==='regular'||k==='staggered'))return null;const ox=(W-g.cols*g.cw)/2,oy=(H-g.rows*g.ch)/2,out=[];
 if(k==='radial'){const R=Math.hypot(W,H)/2+g.ch;for(let r=0,ri=0;r<R;r+=g.ch,ri++){const n=ri?Math.max(6,Math.round(6.283185*r/g.cw)):1,a0=(ri&1)?Math.PI/n:0;for(let q=0;q<n;q++){const a=a0+q/n*6.283185,x=W/2+r*Math.cos(a),y=H/2+r*Math.sin(a),i=Math.floor((x-ox)/g.cw),j=Math.floor((y-oy)/g.ch);if(i>=0&&j>=0&&i<g.cols&&j<g.rows)out.push([i,j,x,y])}}}
 else{const h=hash(S.seed+'|irr'),ir=k==='irregular',st=k==='staggered';for(let j=0;j<g.rows;j++)for(let i=0;i<g.cols;i++){let x=ox+(i+.5+(st&&(j&1)?.5:0))*g.cw-(st?g.cw*.25:0),y=oy+(j+.5)*g.ch;if(ir){x+=(glH(i,j,h)-.5)*g.cw*.95;y+=(glH(i,j,h^5077)-.5)*g.ch*.95}out.push([i,j,x,y])}}
 if(b)for(const c of out){const q=b(c[2],c[3]);c[2]=q[0];c[3]=q[1]}return out}
function glRotFn(g,W,H){if(!glOn())return null;const m=S.gRot||'aligned',d=glDir();const A=S.gRotA==null?.5:+S.gRotA;
 const h=hash(S.seed+'|rot');let off=null;
 if(m==='tilted'&&A){const a=(h&1?1:-1)*A*Math.PI/6;off=()=>a}
 else if(m==='scattered'&&A)off=(i,j)=>(glH(i,j,h)*2-1)*A*Math.PI;
 let base=null;
 if(d==='field'&&g&&g.V){const V=g.V,c=g.cols,r=g.rows;base=(i,j)=>{const i0=Math.max(0,i-1),i1=Math.min(c-1,i+1),j0=Math.max(0,j-1),j1=Math.min(r-1,j+1);
   const gx=(V[j*c+i1]-V[j*c+i0])/g.cw,gy=(V[j1*c+i]-V[j0*c+i])/g.ch;if(!gx&&!gy)return 0;let a=Math.atan2(gy,gx)+Math.PI/2;while(a>Math.PI/2)a-=Math.PI;while(a<=-Math.PI/2)a+=Math.PI;return a}}
 else if(d==='out')base=(i,j,x,y)=>Math.atan2(y-H/2,x-W/2);
 else if(d==='circles')base=(i,j,x,y)=>Math.atan2(y-H/2,x-W/2)+Math.PI/2;
 if(!off&&!base)return null;return(i,j,x,y)=>(base?base(i,j,x,y):0)+(off?off(i,j):0)}
function glVarFn(){if(!glOn())return null;const A=+S.gVar||0;if(!A)return null;const h=hash(S.seed+'|size');return(i,j)=>1-A*.7*glH(i,j,h)}
function glCaseFn(){if(!glOn())return null;const m=S.gCase||'as';if(m==='as')return null;
 return c=>{const u=m==='upper'?c.toUpperCase():c.toLowerCase();if(u===c||[...u].length!==1)return c;if(!GL[u])try{ensureGL(u)}catch(_){return c}return u}}
(()=>{const {mk,grp,chipset,tuner,mount,refreshRows}=UWR,TAU=Math.PI*2;
 const NEW={gRot:'aligned',gRotA:.5,gDir:'rows',gPick:'ink',gCase:'as',gVar:0,gGrid:'regular',gBend:0,gEdge:null};for(const k in NEW){if(!KEEP.includes(k))KEEP.push(k);DV[k]=NEW[k]}
 setTimeout(()=>{try{Object.assign(NM,{gRot:'Rotation',gRotA:'Rotation amount',gDir:'Direction',gPick:'Character choice',gCase:'Case',gVar:'Size variety',gGrid:'Grid style',gBend:'Bend the grid',gEdge:'Edge softness'})}catch(_){}},0);
 /* Rin 12-11 3:31 PM starting-point captions (the "X-led" labels stay internal) */
 const CAP={babel:'A collision of scripts',scripture:'Rhythms of written text',sigil:'Characters within a character',static:'Fine-grained visual noise',rain:'Falling streams of letters',neon:'Luminous typography'};
 const pM=document.querySelector('.panel[data-panel="marks"]'),pL=document.querySelector('.panel[data-panel="layout"]');if(!pM||!pL)return;
 const commit=ms=>{try{save()}catch(_){}try{recordSoon(ms==null?400:ms)}catch(_){}soon()};
 const set=(k,v)=>{S[k]=v;S.preset='';req()};
 const num=k=>S[k]==null?DV[k]:+S[k],pct=q=>Math.round(q*100)+'%';
 const CASED=['latin','greek','cyrillic'],hasCase=()=>(S.scripts||[]).some(s=>CASED.includes(s));
 /* previews: each draws only its own property */
 const grid=(x,W,H,C,fn)=>{x.fillStyle=C.ink;x.textAlign='center';x.textBaseline='middle';const L='AaBbCcDdEe';let n=0;
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){const cx=W*(.17+.22*i),cy=H*(.3+.4*j),o=fn(i,j,n,cx,cy)||{};x.save();x.translate(cx+(o.dx||0),cy);x.rotate(o.a||0);x.font=`${Math.round(H*.24*(o.s||1))}px serif`;x.fillText(o.c||L[n],0,0);x.restore();n++}};
 const pvRot=(m,A)=>(x,W,H,C)=>grid(x,W,H,C,(i,j,n)=>({a:m==='tilted'?A*Math.PI/6:m==='scattered'?Math.sin(n*12.9898+4.1)*A*Math.PI:0}));
 const pvDir=d=>(x,W,H,C)=>grid(x,W,H,C,(i,j,n,cx,cy)=>({a:d==='field'?Math.sin(cx/W*5+cy/H*2)*.9:d==='circles'?Math.atan2(cy-H/2,cx-W/2)+Math.PI/2:d==='out'?Math.atan2(cy-H/2,cx-W/2):0}));
 const pvPick=m=>(x,W,H,C)=>{const R='.:-=+*#%@';grid(x,W,H,C,(i,j,n)=>({c:m==='random'?R[(n*5+3)%9]:R[Math.min(8,Math.round((i/3)*8))]}))};
 const pvCase=m=>(x,W,H,C)=>grid(x,W,H,C,(i,j,n)=>{const c='AaBbCcDdEe'[n];return{c:m==='upper'?c.toUpperCase():m==='lower'?c.toLowerCase():c}});
 const pvVar=A=>(x,W,H,C)=>grid(x,W,H,C,(i,j,n)=>({s:1-A*.7*((Math.sin(n*78.233)*43758.5453)%1+1)%1}));
 const pvGrid=m=>(x,W,H,C)=>{if(m!=='radial'&&m!=='irregular')return grid(x,W,H,C,(i,j)=>({dx:m==='staggered'&&j?W*.11:0}));x.fillStyle=C.ink;const dot=(a,b)=>{x.beginPath();x.arc(a,b,H*.035,0,TAU);x.fill()};
  if(m==='radial'){dot(W/2,H/2);for(let r=1;r<4;r++)for(let q=0;q<r*6;q++)dot(W/2+Math.cos(q/(r*6)*TAU)*r*H*.13,H/2+Math.sin(q/(r*6)*TAU)*r*H*.13)}else for(let j=0;j<5;j++)for(let i=0;i<8;i++)dot(W*(.12+.108*i)+(glH(i,j,9)-.5)*W*.1,H*(.14+.18*j)+(glH(i,j,77)-.5)*H*.17)};
 const R={};
 const ch=(G,k,opts,pv,sig)=>chipset(G,k,opts,{get:()=>S[k]==null?DV[k]:S[k],set:v=>set(k,v),commit:()=>commit(),pv,sig});
 const marks=[
  {id:'gpick',n:'Character choice',q:'How are characters picked?',hide:()=>!glOn(),tags:()=>[S.gPick==='random'?'Random':'By ink amount'],pv:()=>pvPick(S.gPick||'ink'),
   build(b){const G=grp(b,null);R.pick=ch(G,'gPick',{ink:'By ink amount',random:'Random'},k=>pvPick(k));R.pickW=G.querySelector('.why')},
   up(){R.pick.refresh();R.pickW.textContent=(S.gPick||'ink')==='random'?'Any character can land anywhere.':'Heavier characters where the pattern is strong, lighter ones where it fades.'}},
  {id:'gcase',n:'Case',q:'Capitals or small letters?',hide:()=>!glOn()||!hasCase(),tags:()=>[{as:'As drawn',upper:'Capitals',lower:'Small letters'}[S.gCase||'as']],pv:()=>pvCase(S.gCase||'as'),
   build(b){const G=grp(b,null);R.cs=ch(G,'gCase',{as:'As drawn',upper:'Capitals',lower:'Small letters'},k=>pvCase(k));G.querySelector('.why').textContent='Only Latin, Greek and Cyrillic have case. Other scripts stay as they are.'},up(){R.cs.refresh()}},
  {id:'gvar',n:'Size variety',q:'Do the characters vary in size?',hide:()=>!glOn(),tags:()=>[+S.gVar?pct(+S.gVar):'Even'],pv:()=>pvVar(+S.gVar||0),
   build(b){const G=grp(b,null);R.v=tuner(G,'gVar','Size variety',0,1,.01,q=>q?pct(q):'Even',()=>+S.gVar||0,q=>set('gVar',q),commit);G.querySelector('.why').textContent='Some characters shrink inside their cell. Letter size stays the largest.'},up(){R.v.refresh()}},
  {id:'grot',n:'Rotation',q:'Do the characters turn?',hide:()=>!glOn(),tags:()=>{const m=S.gRot||'aligned';return m==='aligned'?['Aligned']:[{tilted:'Tilted',scattered:'Scattered'}[m],pct(num('gRotA'))]},pv:()=>pvRot(S.gRot||'aligned',num('gRotA')),
   build(b){const G=grp(b,null);R.r=ch(G,'gRot',{aligned:'Aligned',tilted:'Tilted',scattered:'Scattered'},k=>pvRot(k,num('gRotA')),k=>k+num('gRotA'));
    R.rt=tuner(G,'gRotA','Amount',0,1,.01,pct,()=>num('gRotA'),q=>set('gRotA',q),commit);R.rW=G.querySelector('.why')},
   up(){R.r.refresh();R.rt.refresh();const m=S.gRot||'aligned',tw=R.rt.inp.nextElementSibling;if(tw&&tw.classList.contains('tuner'))tw.hidden=m==='aligned';R.rt.L.hidden=m==='aligned';
    R.rW.textContent=(m==='tilted'?'Every character leans the same way.':m==='scattered'?'Each character turns on its own.':'Characters stand upright.')+(glDir()!=='rows'?' Measured from Direction.':'')}}];
 const edgeGet=()=>S.gEdge!=null?+S.gEdge:S.mask==='orb'?.5:0;
 const pvEdge=e=>(x,W,H,C)=>{const g=x.createRadialGradient(W/2,H/2,H*.38*(1-.8*e),W/2,H/2,H*.4+1);g.addColorStop(0,C.ink);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H)};
 const edgeRow={id:'gedge',n:'Edge softness',q:'How gently does the shape fade out?',hide:()=>!glOn()||!(S.mask==='orb'||S.mask==='none'||!S.mask),tags:()=>[edgeGet()?pct(edgeGet()):'Hard'],pv:()=>pvEdge(edgeGet()),
   build(b){const G=grp(b,null);R.e=tuner(G,'gEdge','Edge softness',0,1,.01,q=>q?pct(q):'Hard',edgeGet,q=>set('gEdge',q),commit);G.querySelector('.why').textContent='A treatment, not a shape: on Full it softens the frame, on Circle it blurs the rim.'},up(){R.e.refresh()}};
 const GN={regular:'Regular',staggered:'Staggered',radial:'Radial',irregular:'Irregular'},dirN=()=>({rows:'Rows',field:'Follow field',out:'Outward',circles:glGridK()==='radial'?'Around':'Circles'});
 const comp=[edgeRow,{h:'Spatial organization'},
  {id:'ggrid',n:'Grid style',q:'How are the cells laid out?',hide:()=>!glOn(),tags:()=>[GN[glGridK()],...(+S.gBend?['Bent '+pct(+S.gBend)]:[])],pv:()=>pvGrid(S.gGrid||'regular'),
   build(b){const G=grp(b,null);R.gg=ch(G,'gGrid',GN,k=>pvGrid(k));R.gb=tuner(grp(b,null),'gBend','Bend the grid',0,1,.01,q=>q?pct(q):'Straight',()=>+S.gBend||0,q=>set('gBend',q),commit)},up(){R.gg.refresh();R.gb.refresh()}},
  {id:'gdir',n:'Direction',q:'Which way do the characters face?',hide:()=>!glOn(),tags:()=>[dirN()[glDir()]],pv:()=>pvDir(glDir()),
   build(b){const G=grp(b,null);R.d=chipset(G,'gDir',{rows:'Rows',circles:'Circles',out:'Outward',field:'Follow field'},{get:()=>glDir(),set:v=>set('gDir',v),commit:()=>commit(),pv:k=>pvDir(k),hide:k=>!GLDIRS[glGridK()].includes(k)});R.dB=G;R.dW=G.querySelector('.why')},
   up(){R.d.refresh();const d=glDir(),cb=R.dB.querySelector('[data-k=circles] span');if(cb)cb.textContent=dirN().circles;R.dW.textContent=glGridK()==='irregular'?'An irregular grid has no rows, so characters follow the pattern. Your choice comes back with the other grids.':d==='out'?'Characters point away from the centre.':d==='field'?'Characters turn along the pattern. Warp bends them too.':d==='circles'?'Characters turn around the centre.':'Characters sit in straight rows.'}}];
 const open=new Set(JSON.parse(localStorage.getItem('glyphloom-glrows')||'[]'));const ctx={open,saveOpen:()=>{try{localStorage.setItem('glyphloom-glrows',JSON.stringify([...open]))}catch(_){}},refresh:()=>refresh()};
 const mm=mount(pM,'glRows',marks,ctx),mc=mount(pL,'glRows',comp,ctx);
 /* Edge softness sits right under Form (Rin 3:28 PM: a treatment, not a shape) */
 const place=()=>{const base=p=>[...p.querySelectorAll('.crows')].find(w=>!w.classList.contains('glRows')&&w.querySelector('.crow[data-row="size"],.crow[data-row="dist"]'));
  const bm=base(pM),bl=base(pL);
  if(bm){const after=(id,rows)=>{let at=bm.querySelector(`.crow[data-row="${id}"]`);if(!at)return;for(const r of rows){if(r.el&&at.nextSibling!==r.el)at.after(r.el);at=r.el}};
   after('mix',marks.filter(r=>r.id==='gpick'||r.id==='gcase'));after('size',marks.filter(r=>r.id==='gvar'||r.id==='grot'))}
  if(bl){const dist=bl.querySelector('.crow[data-row="dist"]');let h=dist&&dist.previousElementSibling;if(h&&h.classList.contains('crH')){for(const r of comp)if(r!==edgeRow&&r.el&&r.el.parentNode!==bl)bl.insertBefore(r.el,h)}
   const fo=bl.querySelector('.crow[data-row="out"]');if(fo&&edgeRow.el&&fo.nextSibling!==edgeRow.el)fo.after(edgeRow.el)}};
 function refresh(){place();refreshRows(mm.rows,{},open);refreshRows(mc.rows,{},open);
  /* Soft edge is now Edge softness on Full; the old shape stays for pieces that use it */
  const sv=document.querySelector('#mask [data-k="vignette"],[data-k="vignette"].chip');if(sv)sv.hidden=S.mask!=='vignette';
  for(const k in CAP){const b=document.querySelector(`#presets .chip[data-k="${k}"]`);if(b&&b.title!==CAP[k])b.title=CAP[k]}}
 const soon=()=>{clearTimeout(refresh._t);refresh._t=setTimeout(refresh,60)};
 document.addEventListener('click',soon);
 try{const _s=sync;sync=function(){const r=_s.apply(this,arguments);soon();return r}}catch(_){}
 setTimeout(refresh,300);setTimeout(refresh,1500)})();

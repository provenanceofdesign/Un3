/* Un³ = ▏ opening (Rin's concept 12-16; approved for production 12-21: "Lets use that opening strip and implement it into the build").
   Unwritten × Undefined × Unfinished → Un × Un × Un → Un³ (Rin's logo) → Un³ = ▏, then the visitor completes the equation
   by choosing one of ten live artworks, or by typing a medium or a describing word.
   Mediums, starting points and the renderer come from the app itself through window.__UNO (built into the main scope by svb.py).
   Prototype source: project files glyph-loom/brand/opening/equation/strip/. */
(()=>{
const D=document,$=s=>D.querySelector(s),OB=()=>window.__UNO,NS='http://www.w3.org/2000/svg';
const G=/*GLYPHS*/;const LOGO=/*RINLOGO*/; // Rin's Un³ (Figma, "The Becoming of", 12-17)
const CAP=G.cap,adv=s=>[...s].reduce((a,c)=>a+G.g[c].adv,0),SP=G.g[' '].adv,X=G.g['×'].adv;
const ORDER=['glyphs','score','burst','contours','city','flow','aurora','chart','diagram','formula']; // all ten, Rin's order (12-21)
const keysOf=k=>Object.keys(OB().PRESETS).filter(p=>(OB().PRESETS[p].kind||'glyphs')===k);
/* the opening's own tiles: Babel and Desert script stay in the app, but not as the first thing you see (their brown Ember colours, Rin 12-25) */
const firstKeys=k=>keysOf(k).filter(p=>k!=='glyphs'||OB().PRESETS[p].palette!=='ember');
const pName=k=>{const P=OB().PRESETS[k];return P?(P.n||k).replace(/([a-z])([A-Z][a-z].*)$/,'$1'):''};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const E={io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,o:t=>1-Math.pow(1-t,3),i:t=>t*t*t,x:t=>t<.5?(t==0?0:Math.pow(2,20*t-10)/2):(t==1?1:(2-Math.pow(2,-20*t+10))/2),l:t=>t};
function rnd(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
/* LAYOUT: 'a' centred equal strip, 'b' strip with proximity magnification, 'c' larger scrolling strip with centre snap.
   All three stay built so the pick is this one value. */
const LAYOUT='b';
const CFG={lay:LAYOUT,anim:'full',ret:false,live:true};
let full=CFG.anim==='full', root, svg, raf, timers=[], orbitRaf=0, keyH=null, skipped=false, offs=[];
const touch=matchMedia('(hover: none)').matches;
/* while the opening is open, keys stop at the window: the editor's own shortcuts (arrows = Undo/Redo, S, Space, D, P) never reach the piece underneath */
addEventListener('keydown',e=>{if(root&&root.isConnected&&!root.classList.contains('out'))e.stopPropagation()},true);
/* ---------------- intro ---------------- */
let narrow,VW,VH,CX;
function build(){
 narrow=innerWidth<600;VW=narrow?1000:1600;VH=narrow?560:300;CX=VW/2;
 if(root)root.remove();timers.forEach(clearTimeout);timers.forEach(clearInterval);timers=[];cancelAnimationFrame(raf);cancelAnimationFrame(orbitRaf);if(keyH)removeEventListener('keydown',keyH,true);keyH=null;offs.forEach(f=>f());offs=[];skipped=false;full=CFG.anim==='full';
 root=D.createElement('div');root.id='eq';root.setAttribute('role','dialog');root.setAttribute('aria-label','Un³ equals: pick an artwork to begin');
 root.innerHTML=`<svg class="eqS" viewBox="0 0 ${VW} ${VH}" fill="currentColor" aria-hidden="true"></svg><p class="eqId" aria-live="polite"></p><div class="eqSug"></div><div class="eqStrip lay-${CFG.lay}"><div class="eqTrack" role="listbox" aria-label="Artworks" aria-orientation="horizontal"></div></div><div class="eqNav" hidden></div><p class="eqHint" aria-live="polite"></p><div class="eqStage" hidden></div><div class="eqQ" hidden role="group" aria-label="Where are you starting from?"></div><button class="eqBack" type="button" hidden>Back</button><button class="eqSkip" type="button">Skip</button>`;
 D.body.appendChild(root);D.documentElement.classList.remove('eq-wait');svg=root.querySelector('svg');root.classList.toggle('narrow',narrow);
 const words=['Unwritten','Undefined','Unfinished'];
 const lineU=adv(words.join(''))+2*(2*SP+X), s0=narrow?820/adv('× Unfinished'):1440/lineU;
 const midU=3*adv('Un')+2*(2*SP+X), s1=(narrow?900:1000)/midU;
 const lhsU=adv('Un³')+SP+G.g['='].adv+SP;               // "Un³ = "
 const s2=Math.min(170/CAP,(VW-40)/(lhsU+adv('contours')+700)), by1=VH/2+CAP*s1/2, by2=VH/2+CAP*s2/2;
 // stage 0: one line, or three stacked rows on a phone
 const rows=narrow?[[0,'Unwritten'],[1,'× Undefined'],[2,'× Unfinished']]:null;
 const rowY=k=>narrow?VH/2+CAP*s0/2+(k-1)*CAP*s0*1.75:VH/2+CAP*s0/2;
 let by0=rowY(0);
 const F=full?1.7:0;                                     // extra time for the fuller word behaviours
 // slower, readable timing (Rin 12-18 "why is the animation so fast?"): words hold, Un × Un × Un holds before converging, Un³ morphs into the logo
 const T={det:2.0+F,reg:2.8+F,con0:3.3+F,con1:4.0+F,lg0:4.35+F,lg1:5.45+F,eq0:5.5+F,eq1:5.95+F};
 const kL=CAP*s2/127, logoW=LOGO.w*kL, lhsW=logoW+(2*SP+G.g['='].adv)*s2; // logo height = cap height
 // final positions: "Un³ = ▏" centred; the group re-centres when the right side grows
 const lx=CX-(lhsW+40)/2, tx=lx+(logoW-adv('Un³')*s2)/2; // typed Un³ sits centred over the logo slot, then becomes the logo
 const fin={U:tx+G.g.U.adv*s2/2,n:tx+(G.g.U.adv+G.g.n.adv/2)*s2,t3:tx+(adv('Un')+G.g['³'].adv/2)*s2,eq:lx+logoW+(SP+G.g['='].adv/2)*s2,rhs:lx+lhsW};
 const grp=D.createElementNS(NS,'g');grp.style.transition='transform .35s cubic-bezier(.2,.8,.2,1)';svg.appendChild(grp);
 const els=[];
 const mk=(ch,kf,extra)=>{const p=D.createElementNS(NS,'path');p.setAttribute('d',G.g[ch].d);grp.appendChild(p);const e=Object.assign({node:p,ch,kf},extra||{});els.push(e);return e};
 // stage-2 slots
 let c2=CX-midU*s1/2;const p2=[];
 for(let k=0;k<3;k++){p2.push({U:c2+G.g.U.adv*s1/2,n:c2+(G.g.U.adv+G.g.n.adv/2)*s1});c2+=adv('Un')*s1;if(k<2){p2.push({x:c2+(SP+X/2)*s1});c2+=(2*SP+X)*s1}}
 let cur=CX-lineU*s0/2,gi=0;
 words.forEach((w,k)=>{if(narrow){by0=rowY(k);cur=CX-adv(rows[k][1])*s0/2+(k?(X+SP)*s0:0)}[...w].forEach((ch,j)=>{const cx=cur+G.g[ch].adv*s0/2,tIn=gi*(full?.03:.012);gi++;const r=rnd(gi);
   if(j<2){const q=p2[k*2][j?'n':'U'],f=j?fin.n:fin.U,keep=k==0?1:0;
    mk(ch,[[0,cx,by0,s0,0],[tIn,cx,by0,s0,0],[tIn+.35,cx,by0,s0,1,'o'],[T.det,cx,by0,s0,1],[T.det+.3,cx-40*s0,by0,s0,1,'io'],[T.reg,q,by1,s1,1,'io'],[T.con0,q,by1,s1,1],
     [T.con1-.05,f,by2,s2,1,'x'],[T.con1+.08,f,by2,s2,keep,'l'],[T.lg0,f,by2,s2,keep]]).pre=keep?(j?'n':'U'):null;
   }else{const d0=T.det+(j-2)*.02+r*.08,
     beh=full?['mat','morph','build'][k]:null,
     t0=beh==='mat'?tIn+r*.9:tIn;
    mk(ch,[[0,cx+(beh==='mat'?(r-.5)*900*s0:0),by0+(beh==='mat'?(rnd(gi+9)-.5)*1400*s0:0),s0*(beh==='mat'?.2:1),0],[t0,cx+(beh==='mat'?(r-.5)*900*s0:0),by0+(beh==='mat'?(rnd(gi+9)-.5)*1400*s0:0),s0*(beh==='mat'?.2:1),0],
     [t0+(beh==='mat'?.9:.35),cx,by0,s0,1,'o'],[d0,cx,by0,s0,1],[d0+.45,cx+(20+r*30)*s0*8,by0+(-20+r*60)*s0*6,s0*.75,0,'o']],{beh,r,fin:ch,seed:gi});
   }cur+=G.g[ch].adv*s0});
  if(k<2){cur+=SP*s0;if(narrow){by0=rowY(k+1);cur=CX-adv(rows[k+1][1])*s0/2}const cx=cur+X*s0/2,tIn=gi*(full?.03:.012);gi++;const q=p2[k*2+1].x;
   mk('×',[[0,cx,by0,s0,0],[tIn,cx,by0,s0,0],[tIn+.35,cx,by0,s0,1,'o'],[T.det,cx,by0,s0,1],[T.reg,q,by1,s1,1,'io'],[T.con0,q,by1,s1,1],[T.con0+.3,CX,by1,s1*.2,0,'i']]);if(!narrow)cur+=(X+SP)*s0;if(narrow)by0=rowY(k)}});
 mk('³',[[0,fin.t3,by2,s2*.3,0],[T.con1-.12,fin.t3,by2,s2*.3,0],[T.con1+.15,fin.t3,by2,s2,1,'o'],[T.lg0,fin.t3,by2,s2,1]]).pre='³';
 const lg=D.createElementNS(NS,'g');lg.innerHTML=LOGO.p.map(d=>`<path d="${d}"/>`).join('');lg.style.opacity=0;grp.appendChild(lg);
 // Un³ → logo: each typed letter morphs into its own part of Rin's logo (U→U, n→n, ³→³), then the exact logo paths take over
 const lgx=lx,lgy=by2-127*kL,tmp=D.createElementNS(NS,'path');
 const samp=(d,tf,n)=>{const subs=d.split(/(?=M)/).filter(Boolean);let best=subs[0],bl=-1;for(const q of subs){tmp.setAttribute('d',q);const l=tmp.getTotalLength();if(l>bl){bl=l;best=q}}
  tmp.setAttribute('d',best);const out=[];for(let i=0;i<n;i++){const q=tmp.getPointAtLength(bl*i/n);out.push(tf(q.x,q.y))}return out};
 svg.appendChild(tmp);
 const tfT=(cx,ch)=>(x,y)=>[cx-G.g[ch].adv*s2/2+x*s2,by2-y*s2],tfL=(x,y)=>[lgx+x*kL,lgy+y*kL];
 const MR=[['U',fin.U,0],['n',fin.n,1],['³',fin.t3,2]].map(([ch,cx,i])=>{const f=samp(G.g[ch].d,tfT(cx,ch),i==2?260:380),to=samp(LOGO.p[i],tfL,i==2?260:380);
  const p=D.createElementNS(NS,'path');p.style.opacity=0;grp.appendChild(p);return{p,f:flubber.interpolate(f,to,{maxSegmentLength:3,string:true})}});
 tmp.remove();
 const lgAt=t=>{const pre=t>=T.lg0,done=t>=T.lg1,e=E.io(Math.max(0,Math.min(1,(t-T.lg0)/(T.lg1-T.lg0))));
  lg.style.opacity=done?1:0;lg.setAttribute('transform',`translate(${lgx.toFixed(2)} ${lgy.toFixed(2)}) scale(${kL.toFixed(5)})`);
  MR.forEach(m=>{m.p.style.opacity=pre&&!done?1:0;if(pre&&!done)m.p.setAttribute('d',m.f(e))});
  els.forEach(el=>{if(el.pre&&pre)el.node.style.opacity=0})};
 mk('=',[[0,fin.eq-30,by2,s2,0],[T.eq0,fin.eq-30,by2,s2,0],[T.eq0+.3,fin.eq,by2,s2,1,'o']]);
 // right-hand side: live text in the same font, same baseline
 const rhs=D.createElementNS(NS,'text');rhs.setAttribute('x',fin.rhs);rhs.setAttribute('y',by2);rhs.setAttribute('font-size',1000*s2);rhs.setAttribute('font-weight','500');rhs.setAttribute('font-family','"DM Sans",system-ui,sans-serif');grp.appendChild(rhs);
 const caret=D.createElementNS(NS,'rect');caret.setAttribute('width',8);caret.setAttribute('height',CAP*s2*1.25);caret.setAttribute('y',by2-CAP*s2*1.12);caret.setAttribute('x',fin.rhs+6);caret.style.opacity=0;grp.appendChild(caret);
 // "Unfinished" letters get an outline that never closes
 els.filter(e=>e.beh==='build').forEach(e=>{e.node.setAttribute('pathLength','1');e.node.setAttribute('stroke','currentColor');e.node.setAttribute('stroke-width',String(12));e.node.style.strokeDasharray='1 1'});
 const letters='abcdefghijklmnopqrstuvwxyz';
 function at(kf,t){let a=kf[0];if(t<=a[0])return a;for(let i=1;i<kf.length;i++){const b=kf[i];if(t<=b[0]){const e=E[b[5]||'io']((t-a[0])/(b[0]-a[0]||1));return[0,a[1]+(b[1]-a[1])*e,a[2]+(b[2]-a[2])*e,a[3]+(b[3]-a[3])*e,a[4]+(b[4]-a[4])*e]}a=b}return a}
 const others=els.filter(e=>e.beh==='mat'||e.beh==='build').map(e=>e.beh==='mat'?e.kf[2][0]:.25+e.r*.4+1.3*.82),endO=others.length?Math.max(...others):T.det-.15,mo=els.filter(e=>e.beh==='morph');
 mo.forEach((e,i)=>e.settle=endO-.45+.45*(i+1)/mo.length); // Rin 12-21: "undefined" ends its sequence when the other two Un's are finished
 function render(t){for(const e of els){let [,cx,y,s,o]=at(e.kf,t);
   if(e.beh==='morph'){const step=Math.floor(t*14+e.seed*3);const ch=t<(e.settle||T.det-.15)?letters[Math.floor(rnd(step+e.seed*31)*26)]:e.fin;if(e.ch!==ch){e.ch=ch;e.node.setAttribute('d',G.g[ch].d)}}
   if(e.beh==='build'){const p=Math.min(.82,Math.max(0,(t-.25-e.r*.4)/1.3));e.node.style.strokeDashoffset=String(1-p);e.node.style.fillOpacity=String(Math.min(.28,p*.35));o=Math.min(o,1)}
   const a=G.g[e.ch].adv;e.node.setAttribute('transform',`translate(${(cx-a*s/2).toFixed(2)} ${y.toFixed(2)}) scale(${s.toFixed(5)} ${(-s).toFixed(5)})`);e.node.style.opacity=Math.max(0,Math.min(1,o)).toFixed(3)}
  lgAt(t);caret.style.opacity=t>=T.eq1?'':0;}
 const t0=performance.now(),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const skipB=root.querySelector('.eqSkip'),skip=()=>{skipped=true};skipB.onclick=skip;root.addEventListener('pointerdown',e=>{if(!e.target.closest('.eqStrip,.eqSug'))skip()},{once:true});
 const skK=e=>{if(e.key==='Escape'||e.key===' ')skip()};addEventListener('keydown',skK,true);offs.push(()=>removeEventListener('keydown',skK,true));
 const tick=now=>{const t=reduce||skipped?99:(now-t0)/1000;render(Math.min(t,T.eq1+.01));if(t<T.eq1)raf=requestAnimationFrame(tick);else{caret.classList.add('cur');skipB.remove();removeEventListener('keydown',skK,true);gallery()}};
 raf=requestAnimationFrame(tick);
 /* -------- completing the equation -------- */
 let typed='',typer=null,sel=null;
 function centre(){const w=lhsW+(rhs.getComputedTextLength()||0)+20;grp.style.transform=`translateX(${(CX-w/2)-lx}px)`}
 function setRHS(txt,idTxt){clearInterval(typer);caret.classList.add('typing');rhs.textContent='';let i=0;
  root.querySelector('.eqId').textContent=idTxt||'';
  typer=setInterval(()=>{rhs.textContent=txt.slice(0,++i);caret.setAttribute('x',fin.rhs+(rhs.getComputedTextLength()||0)+8);centre();if(i>=txt.length){clearInterval(typer);caret.classList.remove('typing')}},28)}
 function clearRHS(){clearInterval(typer);rhs.textContent='';caret.setAttribute('x',fin.rhs+6);root.querySelector('.eqId').textContent='';grp.style.transform='';caret.classList.remove('typing')}
 /* ================= the artwork strip (Rin 12-21) ================= */
 /* Local, editable vocabulary: descriptive words that point at mediums. Deterministic, no network, no AI. One word may point at several. */
 const VOCAB={
  glyphs:['typography','letters','letter','language','alphabet','script','writing','text','characters','calligraphy','words','type'],
  score:['music','rhythm','notation','notes','melody','sound','song','staff','composition','beat'],
  burst:['stars','radial','halftone','explosion','firework','fireworks','rays','dots','sunburst','pop'],
  contours:['mountains','mountain','terrain','geography','topography','map','maps','hills','landscape','elevation','lines'],
  city:['buildings','building','architecture','streets','street','town','urban','skyline','isometric','blocks'],
  flow:['currents','current','waves','wave','movement','wind','stream','field','swirl','lines'],
  aurora:['northern lights','aurora borealis','atmosphere','sky','night','glow','light','stars','borealis'],
  chart:['data','graphs','graph','statistics','plot','scatter','numbers','infographic','dots'],
  diagram:['connections','relationships','network','nodes','links','map','flowchart','words','associations'],
  formula:['mathematics','maths','math','equations','equation','geometry','spirograph','curves','waves','pattern']};
 const SPEC={cont:{n:'yours',d:'Your piece, exactly as you left it.'},rand:{n:'?',d:'Anything. A random medium and starting point.'},more:{n:'more',d:'Six new variations of this medium.'}};
 /* same artwork and seeds for every layout in this session, so A, B and C compare fairly */
 const SK='un3-opening-seeds';let SEEDS=null;try{SEEDS=JSON.parse(sessionStorage.getItem(SK)||'null')}catch(_){}
 const srand=s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
 function gallery(mode,opt){mode=mode||'open';opt=opt||{};stage=mode;
  const ready=()=>OB()&&$('#kindk .chip')&&$('#presets .chip');
  if(!ready()){timers.push(setTimeout(()=>gallery(mode,opt),200));return}
  if(!SEEDS||!ORDER.every(k=>SEEDS[k])){const r=srand(Math.random()*4e9);SEEDS={swap:Math.floor(r()*4e9)};ORDER.forEach(k=>{const ks=firstKeys(k);SEEDS[k]={k:ks[Math.floor(r()*ks.length)],seed:Math.floor(r()*0xffffff).toString(16).padStart(6,'0')}});try{sessionStorage.setItem(SK,JSON.stringify(SEEDS))}catch(_){}}
  const RET=CFG.ret||OB().hasWork();                          // history or Collection loads after startup, so ask again here
  const RS=srand(SEEDS.swap);                                   // the turnover sequence is the same in every layout too
  const lay=CFG.lay,strip=root.querySelector('.eqStrip'),track=root.querySelector('.eqTrack'),hint=root.querySelector('.eqHint'),idEl=root.querySelector('.eqId'),sug=root.querySelector('.eqSug');
  const K=opt.kind,rs=()=>Math.floor(Math.random()*0xffffff).toString(16).padStart(6,'0');
  const items=mode==='var'?keysOf(K).sort(()=>Math.random()-.5).concat(keysOf(K)).slice(0,6).map(k=>({kind:K,k,seed:rs(),st:1})).concat([{sp:'more',kind:K}])
   :[...(RET?[{sp:'cont'}]:[]),...ORDER.map(k=>({kind:k,k:SEEDS[k].k,seed:SEEDS[k].seed})),{sp:'rand'}];
  track.innerHTML=items.map((it,i)=>{const lab=it.sp?({cont:'Continue your piece',rand:'Random: anything',more:'More like this'})[it.sp]:it.st?`${OB().KD[it.kind].n}: ${pName(it.k)}`:`${OB().KD[it.kind].n}: ${OB().KD[it.kind].d}`;
   return `<button class="eqT${it.sp?' sp-'+it.sp:''}" type="button" role="option" aria-selected="false" tabindex="${i?-1:0}" data-i="${i}" aria-label="${esc(lab)}"><span class="art">${it.sp==='rand'?'<span class="q">?</span>':it.sp==='more'?'<span class="q m">More like this</span>':'<canvas class="a"></canvas><canvas class="b off"></canvas>'+(it.sp==='cont'?'<span class="k">Continue</span>':'')}</span></button>`}).join('');
  const tiles=[...track.children];tiles.forEach((t,i)=>{Object.assign(t,items[i]);t._k=items[i].k;t._seed=items[i].seed;t._s=1;t._x=0});
  /* --- sizing: never tiny. A fits if it can (else scrolls), B the same with a tighter gap, C is bigger and always scrolls --- */
  let tw=0,gap=0;
  function size(){const W=root.clientWidth,H=root.clientHeight,n=tiles.length,ph=W<600,low=H<520;
   if(lay==='c'){tw=Math.round(ph?W*.62:Math.min(340,Math.max(220,W*.24)));if(low)tw=Math.min(tw,Math.round(H*.42));gap=ph?14:22}
   else{gap=lay==='a'?Math.round(Math.max(18,Math.min(28,W*.016))):10;const fitW=(W-48-(n-1)*gap)/n;tw=Math.round(Math.max(ph?128:(lay==='a'?110:112),Math.min(lay==='a'?168:160,fitW)));if(low)tw=Math.min(tw,Math.round(H*.25))}
   strip.style.setProperty('--tw',tw+'px');strip.style.setProperty('--gap',gap+'px');
   const total=n*tw+(n-1)*gap;strip.classList.toggle('fits',lay!=='c'&&total<=W-24);
   if(lay==='c')strip.style.setProperty('--pad',Math.max(16,(W-tw)/2)+'px');
   tiles.forEach(t=>t.querySelectorAll('canvas').forEach(c=>{const dpr=Math.min(2,devicePixelRatio||1);c.width=Math.round(tw*dpr*1.1);c.height=Math.round(tw*1.25*dpr*1.1)}))}
  size();
  /* --- rendering: visible tiles first, one per frame-slot; offscreen tiles never turn over --- */
  const Q=[];let busy=0;const enq=f=>{Q.push(f);if(!busy)pump()},pump=()=>{const f=Q.shift();if(!f){busy=0;return}busy=1;setTimeout(()=>{try{f()}catch(e){console.warn(e)}pump()},10)};
  const vis=new Set();const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.intersectionRatio>.55?vis.add(e.target):vis.delete(e.target)),{root:strip,threshold:[0,.55,1]});
  tiles.forEach(t=>io.observe(t));offs.push(()=>io.disconnect());
  const order=()=>[...tiles].sort((a,b)=>(vis.has(b)-vis.has(a)));
  const paintNow=()=>tiles.forEach(t=>{if(t.sp==='rand'||t.sp==='more')return;const c=t.querySelector('canvas:not(.off)');enq(()=>{if(!t.isConnected)return;if(t.sp==='cont')OB().cur(c);else OB().thumb(t._k,c,t._seed)})});
  const paintAll=()=>order().forEach((t,i)=>{if(t.sp==='rand'||t.sp==='more')return;const c=t.querySelector('canvas.a');enq(()=>{if(!t.isConnected)return;if(t.sp==='cont')OB().cur(c);else OB().thumb(t._k,c,t._seed);t.classList.add('drawn')})});
  tiles.forEach((t,i)=>timers.push(setTimeout(()=>t.classList.add('in'),reduce?0:60*i)));
  requestAnimationFrame(()=>{paintAll();if(RET){strip.scrollLeft=0}else if(lay==='c'){const m=tiles[Math.floor(tiles.length/2)-1];strip.scrollLeft=m.offsetLeft-(strip.clientWidth-tw)/2}else strip.scrollLeft=0/* from the first medium, so there is one way to go (Rin 12-22) */;nav()});
  /* --- more this way (Rin 12-22: "Not instantly recognizable that user can scroll to find more mediums."): when the artworks don't all fit, how many there are and a line showing which part is in view. No arrows: "Take away the arrows." --- */
  const navEl=root.querySelector('.eqNav');
  navEl.innerHTML=`<span class="eqPos"><b>${mode==='open'?ORDER.length+' mediums':(tiles.length-1)+' ways to begin'}</b><i aria-hidden="true"><u></u></i></span>`;
  function nav(){const w=strip.clientWidth,sw=strip.scrollWidth,x=strip.scrollLeft,more=!strip.classList.contains('fits')&&sw>w+2,l=more&&x>4,r=more&&x<sw-w-4;navEl.hidden=!more;strip.classList.toggle('more-l',l);strip.classList.toggle('more-r',r);if(!more)return;
   const u=navEl.querySelector('u');u.style.width=w/sw*100+'%';u.style.left=x/sw*100+'%'}
  /* --- focus model: one focused artwork at a time; the equation names it --- */
  let focus=-1,last=0,pointerIn=false,scrolling=0,armed=-1;
  const busyNow=()=>pointerIn||focus>=0||scrolling||Date.now()-last<3000||typed;
  function label(t){return t.sp?SPEC[t.sp]:t.st?{n:pName(t._k),d:OB().KD[t.kind].n+'. A way to begin. Every part of it can be changed.'}:{n:OB().KD[t.kind].n,d:OB().KD[t.kind].d}}
  function setFocus(i,how){if(i===focus&&how!=='force')return;focus=i;last=Date.now();tiles.forEach((t,j)=>{t.classList.toggle('foc',j===i);t.setAttribute('aria-selected',j===i);t.tabIndex=j===(i<0?0:i)?0:-1});
   if(i<0){if(!typed)clearRHS();hint.textContent=baseHint;armed=-1;target();return}
   const t=tiles[i],L=label(t);if(!typed){const nm=t.sp==='cont'?OB().KD[OB().S.kind].n:L.n;setRHS(nm,L.d)}
   if(how==='tap'){armed=i;hint.textContent='Tap again to open'}else if(how==='key'){hint.textContent='Enter opens it'}else hint.textContent=touch?'':'Click to open';
   target()}
  const baseHint=touch?'Swipe, tap an artwork, or tap the equation to type':'Hover or use the arrow keys. Type a medium, or a word like mountains';
  hint.textContent=baseHint;
  /* --- magnification: transforms only (no reflow), smoothed every frame, idle when settled --- */
  const M={a:1.15,b:1.18,c:1.08}[lay];let px=null,animOn=false;
  function centres(){return tiles.map(t=>t.offsetLeft+tw/2)}
  function target(){
   const C=centres();
   if(lay==='b'&&focus>=0){const x=px!=null&&pointerIn?px:C[focus],R=2.4*(tw+gap);
    tiles.forEach((t,i)=>{const d=Math.abs(x-C[i]);t._ts=1+(M-1)*Math.max(0,Math.cos(Math.min(d,R)/R*Math.PI/2))});
    // neighbours make room: lay scaled widths out in order and keep the point under the cursor still
    let L=0;const Lp=tiles.map((t,i)=>{const v=L;L+=tw*t._ts+gap;return v});const k=Math.max(0,Math.min(tiles.length-1,C.findIndex(c=>x<c+tw/2+gap/2)<0?tiles.length-1:C.findIndex(c=>x<c+tw/2+gap/2)));
    const left0=C[k]-tw/2,f=Math.max(0,Math.min(1,(x-left0)/tw)),xs=Lp[k]+f*tw*tiles[k]._ts,delta=(x-C[0]+tw/2)-xs;
    tiles.forEach((t,i)=>{t._tx=(Lp[i]+tw*t._ts/2)+delta-(C[i]-C[0]+tw/2)})}
   else tiles.forEach((t,i)=>{t._ts=i===focus?M:1;t._tx=0});
   if(!animOn){animOn=true;orbitRaf=requestAnimationFrame(step)}}
  let lastT=performance.now();
  function step(now){const dt=Math.min(.05,(now-lastT)/1000);lastT=now;if(!root||!root.isConnected){animOn=false;return}
   const a=reduce?1:Math.min(1,dt*14);let moving=false;
   tiles.forEach(t=>{t._s+=(t._ts-t._s)*a;t._x+=(t._tx-t._x)*a;if(Math.abs(t._ts-t._s)>.001||Math.abs(t._tx-t._x)>.2)moving=true;
    t.firstChild.style.transform=`translateX(${t._x.toFixed(1)}px) scale(${t._s.toFixed(4)})`;t.style.zIndex=t._s>1.01?5:''});
   if(moving)orbitRaf=requestAnimationFrame(step);else animOn=false}
  /* --- pointer (mouse/trackpad): focus follows the unscaled slot under the pointer, so magnified art never steals a neighbour's hit area --- */
  const slotAt=x=>{const C=centres();let b=-1,bd=1e9;C.forEach((c,i)=>{const d=Math.abs(x-c);if(d<bd){bd=d;b=i}});return bd<=tw/2+gap/2+2?b:-1};
  const toTrack=e=>e.clientX-track.getBoundingClientRect().left;
  track.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;pointerIn=true;px=toTrack(e);const i=slotAt(px);if(i!==focus)setFocus(i,'hover');else target()});
  strip.addEventListener('pointerleave',e=>{if(e.pointerType!=='mouse')return;pointerIn=false;px=null;if(D.activeElement&&tiles.includes(D.activeElement)&&D.activeElement.matches(':focus-visible'))return;setFocus(-1)});
  track.addEventListener('click',e=>{const t=e.target.closest('.eqT');if(!t)return;const i=+t.dataset.i;last=Date.now();
   if(e.pointerType==='mouse'||(!touch&&e.detail)){choose(slotAt(toTrack(e))>=0?tiles[slotAt(toTrack(e))]:t);return}
   if(armed===i){choose(t);return}                                   // touch: first tap focuses, second tap opens
   if(focus===i){armed=i;hint.textContent='Tap again to open';return}setFocus(i,'tap');if(lay==='c')centreOn(i)});
  /* --- touch scrolling: swipes never select; C snaps to centre and the centred artwork takes focus once the strip settles --- */
  let st=0;strip.addEventListener('scroll',()=>{nav();scrolling=1;last=Date.now();clearTimeout(st);st=setTimeout(()=>{scrolling=0;if(lay==='c'&&touch){const mid=strip.scrollLeft+strip.clientWidth/2-parseFloat(getComputedStyle(track).paddingLeft||0);const i=slotAt(mid);if(i>=0&&i!==focus){setFocus(i,'snap');armed=i;hint.textContent='Tap it to open'}}else target()},140)},{passive:true});
  /* vertical wheel scrolls the strip sideways when it overflows */
  strip.addEventListener('wheel',e=>{if(strip.scrollWidth<=strip.clientWidth+2||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();strip.scrollLeft+=e.deltaY},{passive:false});
  function centreOn(i){const t=tiles[i];const left=t.offsetLeft-(strip.clientWidth-tw)/2;strip.scrollTo({left,behavior:reduce?'auto':'smooth'})}
  function reveal(i){if(!tiles[i])return;const t=tiles[i],l=t.offsetLeft,r=l+tw;if(lay==='c')return centreOn(i);if(l<strip.scrollLeft+16)strip.scrollTo({left:l-24,behavior:reduce?'auto':'smooth'});else if(r>strip.scrollLeft+strip.clientWidth-16)strip.scrollTo({left:r-strip.clientWidth+24,behavior:reduce?'auto':'smooth'})}
  let kbd=false;const kd=e=>{if(/^(Tab|Arrow)/.test(e.key))kbd=true},pd=()=>{kbd=false};addEventListener('keydown',kd,true);D.addEventListener('pointerdown',pd,true);offs.push(()=>{removeEventListener('keydown',kd,true);D.removeEventListener('pointerdown',pd,true)});
  tiles.forEach((t,i)=>t.addEventListener('focus',()=>{if(!kbd)return;if(focus!==i)setFocus(i,'key');reveal(i)}));
  /* --- living previews: one visible, unfocused tile at a time; nothing turns over while you are interacting --- */
  if(CFG.live&&!reduce&&mode==='open')timers.push(setTimeout(()=>{timers.push(setInterval(()=>{if(busyNow()||Q.length)return;
   const cand=tiles.filter((t,i)=>!t.sp&&vis.has(t)&&i!==focus);if(!cand.length)return;const t=cand[Math.floor(RS()*cand.length)];
   const ks=firstKeys(t.kind),k=ks[Math.floor(RS()*ks.length)],seed=Math.floor(RS()*0xffffff).toString(16).padStart(6,'0');
   const f=t.querySelector('canvas:not(.off)'),b=t.querySelector('canvas.off');
   enq(()=>{if(!t.isConnected)return;OB().thumb(k,b,seed);if(busyNow()&&tiles[focus]===t)return;   // never swap what you are looking at
    b.classList.remove('off');f.classList.add('off');t._k=k;t._seed=seed})},2600))},4000));
  /* --- typing: medium names complete; descriptive words point at one or more mediums --- */
  const names=ORDER.map(k=>({k,n:OB().KD[k].n}));let typed='';
  function matches(v){v=v.toLowerCase().trim();if(!v)return[];const out=[],add=(k,via,r)=>{if(!out.find(o=>o.k===k))out.push({k,via,r})};
   names.forEach(x=>{if(x.n.toLowerCase().startsWith(v))add(x.k,null,0)});
   if(/^(\?|random|surprise|anything)/.test(v)||'random'.startsWith(v)&&v.length>2)add('rand',null,1);
   if(v.length>=3)ORDER.forEach(k=>VOCAB[k].forEach(w=>{if(w===v||w.startsWith(v)||(v.length>=4&&v.startsWith(w)))add(k,w,w===v?1:2)}));
   return out.sort((a,b)=>a.r-b.r)}
  const tileOfK=k=>tiles.findIndex(t=>k==='rand'?t.sp==='rand':t.kind===k);
  function renderTyped(){clearInterval(typer);caret.classList.remove('typing');const ms=matches(typed),m=ms[0];
   tiles.forEach(t=>t.classList.toggle('match',!!typed&&ms.some(x=>tileOfK(x.k)===+t.dataset.i)));strip.classList.toggle('typing',!!typed&&ms.length>0);
   sug.innerHTML='';
   if(!typed){clearRHS();setFocus(-1);return}
   rhs.textContent='';const a=D.createElementNS(NS,'tspan');const exact=m&&!m.via&&m.k!=='rand';a.textContent=exact?names.find(x=>x.k===m.k).n.slice(0,typed.length):typed;rhs.appendChild(a);
   if(exact&&names.find(x=>x.k===m.k).n.length>typed.length){const g=D.createElementNS(NS,'tspan');g.setAttribute('fill-opacity','.3');g.textContent=names.find(x=>x.k===m.k).n.slice(typed.length);rhs.appendChild(g)}
   caret.setAttribute('x',fin.rhs+(a.getComputedTextLength()||0)+8);centre();
   if(m){const i=tileOfK(m.k);focus=-2;setFocus(i,'type');reveal(i);idEl.textContent=m.k==='rand'?SPEC.rand.d:(m.via?`${OB().KD[m.k].n}. `:'')+OB().KD[m.k].d;
    if(ms.length>1)sug.innerHTML=ms.slice(0,4).map((x,j)=>`<button type="button" data-k="${x.k}" aria-pressed="${!j}">${esc(x.k==='rand'?'Anything':OB().KD[x.k].n)}</button>`).join('');
    hint.textContent=touch?'Tap the artwork to open it':'Enter opens it'+(ms.length>1?' · Tab for the next match':'')}
   else{idEl.textContent='Not a medium (yet). Try mountains, music, stars, data…';setFocus(-1);hint.textContent=''}}
  sug.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;sug.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));const i=tileOfK(b.dataset.k);focus=-2;setFocus(i,'type');reveal(i);idEl.textContent=b.dataset.k==='rand'?SPEC.rand.d:OB().KD[b.dataset.k].d});
  const inp=D.createElement('input');Object.assign(inp,{className:'eqIn',type:'text',autocomplete:'off',spellcheck:false});inp.setAttribute('autocapitalize','off');inp.setAttribute('enterkeyhint','go');inp.setAttribute('aria-label','Type a medium or a describing word, then press Enter');root.appendChild(inp);
  function key(e){if(!root||root.classList.contains('out')||e.isComposing||e.keyCode===229)return;const n=tiles.length,own=e.target.closest&&e.target.closest('button');
   /* a button you have tabbed to is pressed by Enter and Space; only a tile is opened */
   if(own&&!own.matches('.eqT')&&(e.key==='Enter'||e.key===' '))return;if(own&&own.matches('.eqT')&&e.key===' '&&!typed){e.preventDefault();choose(own);return}
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const i=focus<0?(e.key==='ArrowRight'?0:n-1):Math.max(0,Math.min(n-1,focus+(e.key==='ArrowRight'?1:-1)));setFocus(i,'key');tiles[i].focus({preventScroll:true});reveal(i);return}
   if(e.key==='Enter'){if(focus>=0){e.preventDefault();choose(tiles[focus])}return}
   if(e.key==='Tab'&&typed&&!e.shiftKey){const ms=matches(typed);if(ms.length>1){e.preventDefault();const cur=ms.findIndex(x=>tileOfK(x.k)===focus),nx=ms[(cur+1)%ms.length];sug.querySelector(`[data-k="${nx.k}"]`)?.click()}else if(ms[0]&&!ms[0].via&&ms[0].k!=='rand'){e.preventDefault();typed=names.find(x=>x.k===ms[0].k).n;inp.value=typed;renderTyped()}return}
   if(e.key==='Escape'){e.preventDefault();if(typed){typed='';inp.value='';renderTyped()}else if(focus>=0)setFocus(-1);else if(mode!=='open')back();return}
   if(mode!=='open'&&e.target!==inp&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&/^[a-zA-Z?]$/.test(e.key)){e.preventDefault();toStrip('open',{typed0:e.key});return}
   if(e.target===inp||e.metaKey||e.ctrlKey||e.altKey)return;
   if(e.key==='Backspace'){e.preventDefault();typed=typed.slice(0,-1);inp.value=typed;renderTyped();return}
   if(/^[a-zA-Z ?]$/.test(e.key)&&typed.length<24){e.preventDefault();typed+=e.key;inp.value=typed;renderTyped()}}
  function choose(t){if(!t)return;
   if(t.sp==='more'){toStrip('var',{kind:t.kind,typed0:''});return}
   if(mode==='open'&&!t.sp&&want==='vague'){toStrip('var',{kind:t.kind});return}
   pick(t)}
  if(mode!=='open'){setRHS(OB().KD[K].n,'Ways to begin. Pick one, or ask for more like this.');hint.textContent=''}
  keyH=key;addEventListener('keydown',keyH,true);
  inp.addEventListener('input',()=>{if(mode!=='open'){const v=inp.value.replace(/[^a-zA-Z ?]/g,'').slice(0,24);if(v)toStrip('open',{typed0:v});return}typed=inp.value.replace(/[^a-zA-Z ?]/g,'').slice(0,24);inp.value=typed;renderTyped()});
  svg.addEventListener('click',()=>inp.focus({preventScroll:true}));
  const rz=()=>{size();nav();paintNow();target()};addEventListener('resize',rz);offs.push(()=>removeEventListener('resize',rz));
  if(!touch)setTimeout(()=>{try{inp.focus({preventScroll:true})}catch(_){}},50);
  if(opt.typed0){typed=opt.typed0;inp.value=typed;renderTyped()}
  intents(mode);
 }
 /* ================= three intentions, under the strip (Rin 12-21: strip first, intentions below) =================
    No idea: one unexpected piece at a time, and once it is yours the editor opens with alternatives of it. A vague idea: a medium shows ways it can begin.
    I know what I want: a medium opens straight at its settings. The choice only decides how this begins: the editor and its control layout are the same for all three (Rin 12-22). With none chosen, a tile opens exactly what it shows. */
 let stage='intro',want=null;
 const OPTS=[['none','I have no idea yet','Start from something unexpected, then try alternatives'],['vague','I have a vague idea','Pick a medium and look at ways to begin'],['exact','I know what I want','Pick a medium and go straight to its settings']];
 function intents(mode){const q=root.querySelector('.eqQ'),bk=root.querySelector('.eqBack');bk.hidden=mode==='open';bk.onclick=back;
  if(mode!=='open'){q.hidden=true;return}q.hidden=false;
  q.innerHTML=OPTS.map(([a,b,i])=>`<button type="button" data-w="${a}" aria-pressed="${want===a}"><b>${b}</b><i>${i}</i></button>`).join('');
  q.onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;const w=b.dataset.w;if(w==='none'){noIdea();return}
   want=want===w?null:w;q.querySelectorAll('[data-w]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.w===want));
   const h=root.querySelector('.eqHint');h.textContent=want==='vague'?'Pick a medium to see variations of it':want==='exact'?'Pick a medium to open its settings':''}}
 function resetStrip(){timers.forEach(clearTimeout);timers.forEach(clearInterval);timers=[];cancelAnimationFrame(orbitRaf);if(keyH)removeEventListener('keydown',keyH,true);keyH=null;offs.forEach(f=>f());offs=[];
  const old=root.querySelector('.eqStrip'),nu=D.createElement('div');nu.className=old.className.replace(/\s*typing/,'');nu.innerHTML='<div class="eqTrack" role="listbox" aria-label="Artworks" aria-orientation="horizontal"></div>';old.replaceWith(nu);
  const inp=root.querySelector('.eqIn');if(inp)inp.remove();root.querySelector('.eqSug').innerHTML='';root.querySelector('.eqNav').hidden=true;root.querySelector('.eqHint').textContent='';clearRHS();
  const sg=root.querySelector('.eqStage');sg.hidden=true;sg.innerHTML='';root.classList.remove('st')}
 function toStrip(mode,opt){resetStrip();gallery(mode,opt)}
 function back(){if(stage==='open')return;toStrip('open',{})}
 function noIdea(){resetStrip();stage='none';root.classList.add('st');root.querySelector('.eqQ').hidden=true;const bk=root.querySelector('.eqBack');bk.hidden=false;bk.onclick=back;
  const sg=root.querySelector('.eqStage');sg.hidden=false;sg.innerHTML='<div class="eqBig"><canvas></canvas></div><div class="eqBtns"><button type="button" data-a="again">Another</button><button type="button" data-a="keep" class="pri">Make it mine</button></div>';
  const c=sg.querySelector('canvas'),box=sg.querySelector('.eqBig');let k,seed;
  const roll=()=>{const ks=Object.keys(OB().PRESETS);k=ks[Math.floor(Math.random()*ks.length)];seed=OB().randSeed();const kind=OB().PRESETS[k].kind||'glyphs';
   setRHS(OB().KD[kind].n,pName(k));box.classList.remove('drawn');setTimeout(()=>{if(!c.isConnected)return;OB().thumb(k,c,seed);box.classList.add('drawn')},20)};
  requestAnimationFrame(()=>{const r=box.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);c.width=Math.round(r.width*dpr);c.height=Math.round(r.height*dpr);roll()});
  sg.querySelector('[data-a=again]').onclick=roll;sg.querySelector('[data-a=keep]').onclick=()=>go(k,seed,c,box,false);
  keyH=e=>{if(e.key==='Escape'){e.preventDefault();back()}};addEventListener('keydown',keyH,true);
  if(!touch)sg.querySelector('[data-a=again]').focus({preventScroll:true})}
 /* ================= into the editor: the chosen artwork grows into the real canvas; nothing else flashes ================= */
 function pick(t){if(!t)return;let k=t._k,seed=t._seed;
  if(t.sp==='rand'){const ks=Object.keys(OB().PRESETS);k=ks[Math.floor(Math.random()*ks.length)];seed=OB().randSeed()}
  go(k,seed,t.querySelector('canvas:not(.off)'),t.firstChild,t.sp==='cont')}
 function go(k,seed,c,box,cont){if(!root||root.classList.contains('out'))return;timers.forEach(clearTimeout);timers.forEach(clearInterval);timers=[];if(keyH)removeEventListener('keydown',keyH,true);keyH=null;/* nothing the opening listened to outlives it: a resize after it closed used to measure a strip that was gone */offs.forEach(f=>f());offs=[];const el=root,gone=()=>{el.remove();if(root===el)root=null};
  const how=cont?'':stage==='none'?'none':want,h0=OB().histLen(),art=$('#cv')||$('.studio'),st=art.getBoundingClientRect();
  if(!cont)OB().startFrom(k,seed);
  window.__uwOpened={k:cont?'':k,seed:cont?'':seed,steps:OB().histLen()-h0,how:how||''};
  /* what the intention opens once the piece is in place */
  setTimeout(()=>{try{if(how==='none')UWTRY.show(true,'all');else if(how==='exact')UWWS.go(UWWS.secs()[0][0],true)}catch(e){console.warn(e)}},reduce?80:1150);
  if(reduce||!c){root.classList.add('out');setTimeout(gone,reduce?0:350);return}
  const r=box.getBoundingClientRect(),cl=D.createElement('canvas');cl.width=c.width;cl.height=c.height;cl.getContext('2d').drawImage(c,0,0);
  Object.assign(cl.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',objectFit:'cover',borderRadius:'12px',zIndex:310,transition:'left .6s cubic-bezier(.2,.8,.2,1),top .6s cubic-bezier(.2,.8,.2,1),width .6s cubic-bezier(.2,.8,.2,1),height .6s cubic-bezier(.2,.8,.2,1),border-radius .6s'});D.body.appendChild(cl);
  root.classList.add('recede');
  requestAnimationFrame(()=>requestAnimationFrame(()=>{Object.assign(cl.style,{left:st.left+'px',top:st.top+'px',width:st.width+'px',height:st.height+'px',borderRadius:'0px'});root.classList.add('out')}));
  setTimeout(()=>{cl.style.transition='opacity .3s';cl.style.opacity=0},720);setTimeout(()=>{cl.remove();gone()},1080)}
}
/* ================= launch rules =================
   First launch: the full sequence. Later launches: the short one. Once per app session (a reload in the same session goes straight to work).
   Returning visitors get a Continue tile that leaves their piece untouched. Skip, Esc or a tap jumps to the strip.
   Reduced motion: the finished equation and strip appear at once. Tapping the Un³ mark in the header brings the opening back. */
const PK='un3-opening';
const ss={get(k){try{return sessionStorage.getItem(k)}catch(_){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(_){}}};
const ls={get(k){try{return (window.UWStore?UWStore.lsGet(k):localStorage.getItem(k))}catch(_){return null}},set(k,v){try{window.UWStore?UWStore.lsSet(k,v):localStorage.setItem(k,v)}catch(_){}}};
function show(mode){if(root&&!root.classList.contains('out'))return;let prof={};try{prof=JSON.parse(ls.get(PK)||'{}')||{}}catch(_){}
 CFG.anim=mode||(prof.n?'short':'full');CFG.ret=OB().hasWork()/* a second visit alone is not work: it used to offer the untouched default piece as yours, beside the Glyphs tile */;prof.n=(prof.n|0)+1;prof.t=Date.now();ls.set(PK,JSON.stringify(prof));ss.set('uw-opening','1');
 (D.fonts&&D.fonts.load?Promise.race([D.fonts.load('500 40px "DM Sans"').catch(()=>{}),new Promise(r=>setTimeout(r,600))]):Promise.resolve()).then(build)}
window.UN3_OPENING={show:()=>show('short')};
function start(){if(!OB()){D.documentElement.classList.remove('eq-wait');return}
 const brand=$('.top .brand');if(brand){brand.style.cursor='pointer';brand.setAttribute('role','button');brand.setAttribute('tabindex','0');brand.setAttribute('aria-label','Show the Un³ opening');brand.addEventListener('click',()=>show('short'));brand.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show('short')}})}
 /* the editor's first screen (editor/shell.js) took the opening's place (v164) */if(!window.UW_PLAIN||/[?&]nosplash/.test(location.search)||/^#(rtest|ltest|studio)/.test(location.hash)||ss.get('uw-opening'))return;show()}
if(D.readyState==='complete')start();else addEventListener('load',start);
})();

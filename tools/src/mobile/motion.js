/* ===== 12-14 Motion system (Rin approved 12-14; prototype https://claude.ai/artifact/DTksd5auxLKQDCA3E2nXEz, thread [Foundation] Make interactions feel smooth)
   1 drawer: follows the finger, flicks to the nearest stop by speed, springs (response .42 s, damping .92), can be caught mid-way;
     the art (viewport.js uwVpFit/uwSheetTop) and the Undo pill are placed from the drawer's visual edge every frame = one clock.
   2 rows: open and close are mirror images (300 ms standard curve), the row that closes animates too, no one-frame flash.
   3 tabs: the new panel fades and slides 12 px in from the tab's side.
   4 Collect: the star fills in the art's main colour then fades (sock mark, 0.2 s hold + 1.6 s fade) and a few marks borrowed
     from the real artwork hop out of the star; flat art (nothing to borrow) = colour only. Tapping again on an unchanged
     artwork no longer opens the Collection: sock mark + "Already in Collection".
   Reduce Motion: drawer/rows jump, tabs and sock mark fade only, no pop. ===== */
(()=>{const D=document,B=D.body,RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,STD='cubic-bezier(.32,.72,0,1)';
 B.classList.add('mvOn');
 const bez=(x1,y1,x2,y2)=>t=>{if(t<=0)return 0;if(t>=1)return 1;let a=0,b=1,u=t;for(let i=0;i<22;i++){u=(a+b)/2;const x=3*(1-u)*(1-u)*u*x1+3*(1-u)*u*u*x2+u*u*u;if(x<t)a=u;else b=u}return 3*(1-u)*(1-u)*u*y1+3*(1-u)*u*u*y2+u*u*u};
 window.uwBez=bez;
 function spring(o){let dead=false,last=null;const k=(2*Math.PI/o.resp)**2,c=4*Math.PI*o.damp/o.resp;
  const f=t=>{if(dead)return;if(last===null)last=t;const dt=Math.min(.05,(t-last)/1000);last=t;const n=Math.max(1,Math.ceil(dt/.004)),h=dt/n;
   for(let i=0;i<n;i++){o.v+=(-k*(o.x-o.to)-c*o.v)*h;o.x+=o.v*h}
   if(Math.abs(o.x-o.to)<.4&&Math.abs(o.v)<10){o.x=o.to;o.v=0;o.on(o.x);dead=true;o.done&&o.done();return}o.on(o.x);requestAnimationFrame(f)};
  requestAnimationFrame(f);return{stop(){dead=true},get v(){return o.v}}}

 /* ---------- 1 drawer (iPhone Default UI) ---------- */
 const PH=()=>B.classList.contains('dfUI')&&B.classList.contains('ph2');
 const bench=()=>D.querySelector('.bench');
 let clip=0,sp=null,closeT=0,anim=false,forcedH=0,lastTop=null;const Hc={};
 const lay=()=>{const b=bench();return b?b.getBoundingClientRect():null};
 window.uwSheetTop=bn=>bn.getBoundingClientRect().top+clip;window.__mv=()=>({anim,clip,sp:!!sp,forcedH});
 const stage=()=>D.getElementById('stage');
 const STR='transform .3s cubic-bezier(.2,.8,.2,1)';
 function follow(){const b=bench();if(!b)return;const r=b.getBoundingClientRect(),vt=r.top+clip;
  const fl=D.querySelector('.dfFloat');if(fl&&B.dataset.sh)fl.style.bottom=Math.max(0,innerHeight-vt+10)+'px';
  if(window.uwVpFit){const st=stage();if(st&&anim)st.style.transition='none';try{uwVpFit()}catch(_){}}}
 function setClip(c){clip=Math.max(0,c);const b=bench();if(!b)return;const on=clip>.5;b.style.clipPath=on?`inset(${clip.toFixed(1)}px 0 0 0)`:'';
  /* content pushed below the edge made the drawer itself scroll (picking a starting point into sight did it), so its buttons rode up to the top and slid back */if(b.scrollTop)b.scrollTop=0;
  /* the drawer's content rides with its edge (a slide, not an unroll); the tab bar stays put on top */
  b.querySelectorAll(':scope>.shbar,:scope>.panels').forEach(e=>e.style.transform=on?`translateY(${clip.toFixed(1)}px)`:'');follow()}
 /* turning the device, or crossing into the wide layout, ends whatever the drawer was doing: a close still closes, and no offset, clip or height is left on the panel (Rin 12-26: the panel sat below the screen after Done and a turn) */
 let closing=false,wasPH=null,wasW=innerWidth;
 function still(){const c=closing;closing=false;g=null;if(sp){sp.stop();sp=null}if(c&&orig)orig('');anim=false;const b=bench();if(b){b.style.removeProperty('height');b.getAnimations({subtree:true}).forEach(a=>{if(a.effect&&a.effect.target&&a.effect.target.matches('.panels,.shbar,.panel'))a.cancel()})}forcedH=0;closeT=0;lastTop=null;setClip(0);
  if(!PH()){const fl=D.querySelector('.dfFloat');if(fl)fl.style.bottom=''}const st=stage();if(st)st.style.transition=STR;setTimeout(measureClosed,300);requestAnimationFrame(()=>{const q=bench();lastTop=PH()&&q&&B.dataset.sh?q.getBoundingClientRect().top:null;follow()})}
 const turned=()=>{const p=PH(),w=innerWidth;if(p===wasPH&&w===wasW)return;const first=wasPH===null;wasPH=p;wasW=w;if(!first)still()};
 addEventListener('resize',turned);new MutationObserver(turned).observe(B,{attributes:true,attributeFilter:['class']});
 function settle(){anim=false;sp=null;if(forcedH){const b=bench();if(b)b.style.removeProperty('height');forcedH=0}setClip(0);{const b=bench();lastTop=b&&B.dataset.sh?b.getBoundingClientRect().top:null}const st=stage();if(st)st.style.transition=STR;
  const b=bench();if(b&&B.dataset.sh)Hc[B.dataset.sh]=b.getBoundingClientRect().height;requestAnimationFrame(follow)}
 const measureClosed=()=>{const b=bench();if(b&&!B.dataset.sh&&!anim){const r=b.getBoundingClientRect();if(r.height>20)closeT=r.top}};
 const cT=()=>closeT||innerHeight-136;
 setTimeout(measureClosed,800);uwBeat(measureClosed,1000);addEventListener('resize',()=>{for(const k in Hc)delete Hc[k];setTimeout(measureClosed,300)});
 /* the drawer's height can also change with its content (tab switch, rows): glide the edge instead of jumping */
 const roHook=()=>{const b=bench();if(!b||b._mvRO)return;b._mvRO=1;new ResizeObserver(()=>{if(!PH())return;const r=b.getBoundingClientRect();
   if(anim||g||!B.dataset.sh||RM()){if(!anim&&!g)lastTop=B.dataset.sh?r.top:null;return}
   const old=lastTop;lastTop=r.top;if(old==null||Math.abs(r.top-old)<2)return;anim=true;
   if(r.top<old){setClip(old-r.top);sp=spring({x:old-r.top,v:0,to:0,resp:.42,damp:.92,on:setClip,done:settle})}
   else{const oh=r.bottom-old;b.style.setProperty('height',oh+'px','important');forcedH=oh;const r2=b.getBoundingClientRect();setClip(0);sp=spring({x:0,v:0,to:r.top-r2.top,resp:.42,damp:.95,on:setClip,done:settle})}}).observe(b)};
 roHook();uwBeat(roHook,1500);
 let orig=null;
 function go(d,v0){d=d||'';const b=bench();
  if(!PH()||!b||RM()){if(sp){sp.stop();settle()}orig(d);if(!d)setTimeout(measureClosed,60);return}
  const r0=b.getBoundingClientRect(),vis=r0.top+clip;if(sp){sp.stop();sp=null}closing=false;anim=true;
  if(!d){if(!B.dataset.sh){orig('');settle();return}
   const target=cT()-r0.top;closing=true;setClip(vis-r0.top);
   sp=spring({x:vis-r0.top,v:v0||0,to:target,resp:.4,damp:1,on:setClip,done:()=>{if(forcedH){b.style.removeProperty('height');forcedH=0}closing=false;orig('');anim=false;sp=null;setClip(0);const st=stage();if(st)st.style.transition='none';follow();requestAnimationFrame(()=>{if(st)st.style.transition=STR;follow();measureClosed()})}});return}
  const oldH=r0.height;if(forcedH){b.style.removeProperty('height');forcedH=0}
  orig(d);const r1=b.getBoundingClientRect();
  if(Math.abs(r1.top-vis)<1){anim=false;setClip(0);lastTop=r1.top;return}
  if(r1.top<=vis+.5){setClip(vis-r1.top);sp=spring({x:vis-r1.top,v:v0||0,to:0,resp:.42,damp:.92,on:setClip,done:settle})}
  else{/* shrinking: stay tall until the edge arrives, then take the new height */
   b.style.setProperty('height',oldH+'px','important');forcedH=oldH;const r2=b.getBoundingClientRect();setClip(vis-r2.top);
   sp=spring({x:vis-r2.top,v:v0||0,to:r1.top-r2.top,resp:.42,damp:.95,on:setClip,done:settle})}}
 const hook=()=>{if(typeof window.shSet!=='function'||window.shSet._mv){return}orig=window.shSet;const w=d=>go(d,0);w._mv=1;window.shSet=w};
 hook();uwBeat(hook,1500);
 /* drag the drawer by its top bar */
 let g=null;
 D.addEventListener('pointerdown',e=>{const bar=e.target.closest&&e.target.closest('.shbar');if(!bar||!PH()||e.target.closest('button')||!B.dataset.sh||!orig)return;
  e.stopPropagation();const b=bench();if(!b)return;try{bar.setPointerCapture(e.pointerId)}catch(_){}
  if(sp){sp.stop();sp=null}closing=false;const d0=B.dataset.sh,r0=b.getBoundingClientRect(),vis=r0.top+clip;anim=true;
  if(forcedH){b.style.removeProperty('height');forcedH=0}
  if(d0!=='full'&&!RM()){orig('full')}const r1=b.getBoundingClientRect();setClip(vis-r1.top);
  g={id:e.pointerId,y0:e.clientY,c0:clip,d0,top:r1.top,bot:r1.bottom,t:[[performance.now(),e.clientY]],moved:false}},true);
 D.addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;const dy=e.clientY-g.y0;if(Math.abs(dy)>4)g.moved=true;
  const maxC=cT()-g.top;setClip(Math.min(maxC,g.c0+dy));g.t.push([performance.now(),e.clientY]);if(g.t.length>6)g.t.shift()},true);
 const up=e=>{if(!g||e.pointerId!==g.id)return;const G=g;g=null;e.stopPropagation();
  const a=G.t[0],z=G.t[G.t.length-1],v=z[0]>a[0]?(z[1]-a[1])/((z[0]-a[0])/1000):0;
  let d;if(!G.moved&&Math.abs(v)<60){d=G.d0==='full'?'half':'full'}
  else{const vis=G.top+clip,proj=vis+v*.22,bot=G.bot;const hHalf=Hc.half||Math.min(500,Math.round(innerHeight*.62));
   const C=[['',cT()],['half',bot-hHalf],['full',G.top]];let best=C[0];for(const q of C)if(Math.abs(q[1]-proj)<Math.abs(best[1]-proj))best=q;d=best[0]}
  if(!d&&D.querySelector('.stabs button[aria-selected=true]')){/* closing from a drag: same as Done */}
  go(d,v)};
 D.addEventListener('pointerup',up,true);D.addEventListener('pointercancel',up,true);

 /* ---------- 2 rows ---------- */
 /* row headers stop propagation (sv2_ui/fm_ui), so: snapshot row heights in capture, react to the class change (MutationObserver runs before paint).
    The whole row's height is animated (its open state also changes padding), content clipped; the closing row keeps its body shown until it ends. */
 const snap=new Map();
 D.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('.crHead');if(!h||!B.matches('.dfUI,.dfW'))return;const row=h.closest('.crow'),box=row&&row.parentElement;if(!box)return;
  snap.clear();box.querySelectorAll(':scope>.crow').forEach(r=>snap.set(r,r.getBoundingClientRect().height));setTimeout(()=>snap.clear(),400)},true);
 function rowAnim(r,now){(r._mv||[]).forEach(a=>{try{a.cancel()}catch(_){}});r._mv=[];r.classList.remove('mvClose');if(RM())return;
  const h0=snap.get(r),bd=r.querySelector(':scope>.crBody');if(!now)r.classList.add('mvClose');
  const h1=now?r.getBoundingClientRect().height:(r.classList.remove('mvClose'),r.getBoundingClientRect().height);if(!now)r.classList.add('mvClose');
  if(Math.abs(h1-h0)<2){r.classList.remove('mvClose');return}
  r.style.overflow='hidden';r.style.boxSizing='border-box';
  const a=r.animate([{height:h0+'px'},{height:h1+'px'}],{duration:300,easing:STD});r._mv=[a];
  if(bd){if(now)r._mv.push(bd.animate([{opacity:0,transform:'translateY(-4px)'},{opacity:1,transform:'none'}],{duration:240,delay:40,easing:'ease-out',fill:'backwards'}));
   else r._mv.push(bd.animate([{opacity:1},{opacity:0}],{duration:180,easing:'ease-out',fill:'forwards'}))}
  const end=()=>{r.classList.remove('mvClose');r.style.overflow='';r.style.boxSizing='';if(!now&&r._mv[1])try{r._mv[1].cancel()}catch(_){}};a.onfinish=end;a.oncancel=end}
 new MutationObserver(ms=>{if(!snap.size)return;for(const m of ms){const r=m.target;if(!r.classList||!r.classList.contains('crow')||!snap.has(r))continue;const was=/\bopen\b/.test(m.oldValue||''),now=r.classList.contains('open');if(was!==now)rowAnim(r,now)}})
  .observe(D.body,{subtree:true,attributes:true,attributeFilter:['class'],attributeOldValue:true});

let lastKey=null;setTimeout(()=>{const s=D.querySelector('.tab[role=tab][aria-selected=true]');if(s&&!lastKey)lastKey=s.dataset.tab},1500);
 /* ---------- 3 tabs: content fades and slides in from the tab's side (wide: .tab buttons, iPhone: drawer tabs) ---------- */
 D.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.tab[role=tab],.stabs button');if(!t||!B.matches('.dfUI,.dfW'))return;
  const key=t.dataset.st||t.dataset.tab||t.textContent.trim(),prevKey=lastKey;lastKey=key;if(key===prevKey||!prevKey)return;const wasOpen=!!B.dataset.sh;
  const sib=[...D.querySelectorAll(t.matches('.tab')?'.tab[role=tab]':'.stabs button')].map(x=>x.dataset.st||x.dataset.tab||x.textContent.trim()),dir=sib.indexOf(key)<sib.indexOf(prevKey)?-1:1;
  requestAnimationFrame(()=>{let el;if(PH()){if(!wasOpen||anim||!B.dataset.sh)return;el=D.querySelector('.bench .panels')}else el=[...D.querySelectorAll('.panel')].find(x=>!x.hidden&&x.offsetParent);if(!el)return;
   el.getAnimations().forEach(a=>{try{a.cancel()}catch(_){}});
   if(RM())el.animate([{opacity:0},{opacity:1}],{duration:150,easing:'ease-out'});
   else el.animate([{opacity:0,transform:`translateX(${dir*12}px)`},{opacity:1,transform:'none'}],{duration:280,easing:STD})})},true);

 /* ---------- 4 Collect: sock mark + marks borrowed from the art ---------- */
 const SH=()=>window.__uwShell;
 function artSample(){let cv=null;try{cv=SH()&&SH().cv&&SH().cv()}catch(_){}if(!cv)cv=D.getElementById('cv');if(!cv||!cv.width)return null;
  const N=40,o=D.createElement('canvas');o.width=N;o.height=N;const x=o.getContext('2d',{willReadFrequently:true});try{x.drawImage(cv,0,0,N,N)}catch(_){return null}
  let px;try{px=x.getImageData(0,0,N,N).data}catch(_){return null}
  const key=(r,g,b)=>((r>>4)<<8)|((g>>4)<<4)|(b>>4),cnt=new Map();for(let i=0;i<px.length;i+=4){const k=key(px[i],px[i+1],px[i+2]);cnt.set(k,(cnt.get(k)||0)+1)}
  const bk=[...cnt.entries()].sort((a,b)=>b[1]-a[1])[0][0],bg=[(bk>>8&15)*16+8,(bk>>4&15)*16+8,(bk&15)*16+8];
  const dist=(i)=>Math.abs(px[i]-bg[0])+Math.abs(px[i+1]-bg[1])+Math.abs(px[i+2]-bg[2]);
  let best=null,bs=0,ink=0;const cols=new Map();
  for(let i=0;i<px.length;i+=4){const d=dist(i);if(d>60){ink++;const k=key(px[i],px[i+1],px[i+2]);const s=(cols.get(k)||0)+d;cols.set(k,s);if(s>bs){bs=s;best=k}}}
  let main;if(best!=null){let r=0,g=0,b=0,n=0;for(let i=0;i<px.length;i+=4)if(key(px[i],px[i+1],px[i+2])===best){r+=px[i];g+=px[i+1];b+=px[i+2];n++}main=`rgb(${r/n|0},${g/n|0},${b/n|0})`}
  else{let r=0,g=0,b=0;for(let i=0;i<px.length;i+=4){r+=px[i];g+=px[i+1];b+=px[i+2]}const n=px.length/4;main=`rgb(${r/n|0},${g/n|0},${b/n|0})`}
  /* marks: busiest small cells (ink with contrast), cropped from the full-resolution art with the background keyed out */
  const marks=[];const frac=ink/(N*N);
  if(frac>.01&&frac<.85){const C=8,cs=N/C,cells=[];for(let cy=0;cy<C;cy++)for(let cx=0;cx<C;cx++){let s=0;for(let y=cy*cs;y<(cy+1)*cs;y++)for(let xx=cx*cs;xx<(cx+1)*cs;xx++){const d=dist((y*N+xx)*4);if(d>60)s+=d}cells.push([s,cx,cy])}
   cells.sort((a,b)=>b[0]-a[0]);const pick=cells.filter(c=>c[0]>0).slice(0,14).sort(()=>Math.random()-.5).slice(0,6);
   const sw=cv.width/C,shh=cv.height/C,side=Math.min(sw,shh);
   for(const [,cx,cy] of pick){const m=D.createElement('canvas'),S=56;m.width=S;m.height=S;const mx=m.getContext('2d',{willReadFrequently:true});
    try{mx.drawImage(cv,cx*sw+(sw-side)/2,cy*shh+(shh-side)/2,side,side,0,0,S,S);const id=mx.getImageData(0,0,S,S),q=id.data;
     for(let i=0;i<q.length;i+=4){const d=Math.abs(q[i]-bg[0])+Math.abs(q[i+1]-bg[1])+Math.abs(q[i+2]-bg[2]);q[i+3]=d<40?0:d<90?Math.round((d-40)/50*255):255}
     const rr=Math.hypot(1,1);for(let y=0;y<S;y++)for(let xx=0;xx<S;xx++){const e=Math.hypot(xx-S/2,y-S/2)/(S/2);if(e>.8){const i=(y*S+xx)*4;q[i+3]=q[i+3]*Math.max(0,(1-e)/.2)}}
     mx.putImageData(id,0,0);marks.push(m)}catch(_){}}}
  return{main,marks}}
 function sock(btnEl,pop){const sv=btnEl.querySelector('svg');if(!sv)return;const A=artSample();const col=A?A.main:'currentColor';
  sv.getAnimations().forEach(a=>a.cancel());
  sv.animate([{fill:col,fillOpacity:1},{fill:col,fillOpacity:1,offset:.11},{fill:col,fillOpacity:0}],{duration:1800,easing:'cubic-bezier(.45,0,.6,1)'});
  if(RM()||!pop)return;
  sv.animate([{transform:'scale(1)'},{transform:'scale(1.3)',offset:.35},{transform:'scale(.94)',offset:.7},{transform:'scale(1)'}],{duration:420,easing:'ease-out'});
  if(!A||!A.marks.length)return;const r=sv.getBoundingClientRect(),x0=r.left+r.width/2,y0=r.top+r.height/2,n=A.marks.length;
  A.marks.forEach((m,i)=>{m.className='mvPop';const sz=26+Math.random()*8;m.style.width=m.style.height=sz+'px';B.appendChild(m);
   const a=Math.PI/2+(i-(n-1)/2)*.5+(Math.random()-.5)*.25,v=30+Math.random()*24,rot=(Math.random()-.5)*140,fall=110+Math.random()*40,k=[];
   for(let j=0;j<=10;j++){const f=j/10;k.push({transform:`translate(${(x0+Math.cos(a)*v*f-sz/2).toFixed(1)}px,${(y0+Math.sin(a)*v*f*.6+fall*f*f-sz/2).toFixed(1)}px) rotate(${(rot*f).toFixed(1)}deg) scale(${f<.18?(f/.18).toFixed(2):1})`,opacity:f<.55?1:1-(f-.55)/.45})}
   m.animate(k,{duration:720+Math.random()*220,easing:'cubic-bezier(.2,.6,.4,1)',fill:'forwards'}).finished.then(()=>m.remove()).catch(()=>m.remove())})}
 window.uwSock=sock;
 const noteEl=()=>D.querySelector('.dfNote');let nT=0;
 const note=t=>{const n=noteEl();if(!n)return;clearTimeout(nT);n.innerHTML='';const s=D.createElement('span');s.textContent=t;n.append(s);n.classList.add('on');nT=setTimeout(()=>n.classList.remove('on'),1800)};
 D.addEventListener('click',e=>{const cb=e.target.closest&&e.target.closest('.dfCollect');if(!cb)return;
  let inC=false;try{inC=!!(SH()&&SH().inColl&&SH().inColl())}catch(_){}
  if(inC){e.stopImmediatePropagation();e.preventDefault();sock(cb,false);note('Already in Collection');return}
  window.__uwCollectBtn=cb},true);
 /* the Collection answers only after the piece is written and read back (UWStore); a failed save says so and never plays the success motion */
 window.addEventListener('uw:nothingrandom',e=>note(e.detail==='part'?'Nothing here changes this picture. Try another part.':'Nothing here is random. Try Randomize.'));
 window.addEventListener('uw:collect',e=>{const cb=window.__uwCollectBtn;window.__uwCollectBtn=null;if(e.detail&&e.detail.ok){if(cb&&cb.isConnected)sock(cb,true);/* the editor says it itself */if(!document.body.classList.contains('sm1'))note('Added to Collection')}else note('Not added · couldn’t save it')});
 uwBeat(()=>D.querySelectorAll('.dfCollect').forEach(cb=>{if(cb.getAttribute('aria-label')==='In Collection, open it')cb.setAttribute('aria-label','In Collection')}),1000);
})();

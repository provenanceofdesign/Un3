/* ===== Direct canvas manipulation (shared pattern, specs/canvas-manipulation.md; Rin 12-14 02:59 UTC). First case: City camera direction.
   The overlay is DOM over the art, never drawn into the artwork canvas, saved files, Studio, thumbnails or exports.
   UWCM.ring(cfg) returns a controller: show() while the configuration row is open; it hides itself when cfg.visible() turns false.
   cfg: {id,label,get():deg,set(deg),live(),commit(),visible(),snap:15}. The row control edits the same value. ===== */
const UWCM=(()=>{const NS='http://www.w3.org/2000/svg',all={};
 const css=`.uwcm{position:absolute;inset:0;pointer-events:none;z-index:6;overflow:visible}
.uwcm svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible}
.uwcm .rg{fill:none;stroke:#fff;stroke-opacity:.55;stroke-width:1;stroke-dasharray:2 5}
.uwcm .rgk{fill:none;stroke:#000;stroke-opacity:.28;stroke-width:3;stroke-dasharray:2 5}
.uwcm .ar{pointer-events:none}
.uwcm .ar line,.uwcm .ar path{stroke:#111;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.uwcm .ar .h{stroke:#fff;stroke-width:5;stroke-opacity:.85}
.uwcm .ar path.f{fill:#111}.uwcm .ar path.hf{fill:#fff;fill-opacity:.85}
.uwcm .ar.snap line,.uwcm .ar.snap path{stroke:#111}.uwcm .ar.snap path.f{fill:#111}
.uwcm .hit{fill:transparent;pointer-events:all;cursor:grab;touch-action:none;outline:none}
.uwcm.drag .hit{cursor:grabbing}
.uwcm .ar{transition:transform .12s ease}.uwcm.drag .ar{transition:none}
.uwcm .hov .ar,.uwcm .hit:focus-visible~.ar{transform-box:fill-box}
.uwcm .knob{fill:#fff;stroke:#111;stroke-width:1.6;transition:r .12s ease}
.uwcm.hov .knob,.uwcm.drag .knob{r:9}
.uwcm .ro{position:absolute;pointer-events:auto;transform:translate(-50%,-50%);font:600 12px/1 -apple-system,system-ui,sans-serif;color:#111;background:rgba(255,255,255,.92);border:0;border-radius:999px;padding:5px 8px;box-shadow:0 1px 4px rgba(0,0,0,.18);cursor:text;white-space:nowrap}
.uwcm .ro input{width:48px;font:inherit;border:0;background:transparent;text-align:right;color:inherit;outline:none;padding:0}
@media (hover:none){.uwcm .knob{r:8}}`;
 addEventListener('pointerdown',e=>{const h=e.target&&e.target.closest&&e.target.closest('.uwcm .hit');if(h&&h.__down)h.__down(e)},true);
 let styled=false;const style=()=>{if(styled)return;styled=true;const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)};
 const norm=a=>((a%360)+360)%360;
 function ring(cfg){style();const snapStep=cfg.snap||15;let el=null,on=false,raf=0,drag=null,hov=false;
  const build=()=>{const cv=document.getElementById('cv'),host=cv&&cv.parentElement;if(!host)return false;if(getComputedStyle(host).position==='static')host.style.position='relative';
   el=document.createElement('div');el.className='uwcm';el.dataset.cm=cfg.id;el.innerHTML=`<svg xmlns="${NS}"><circle class="rgk"/><circle class="rg"/><g class="ar"><line class="h"/><path class="h hf"/><line class="ln"/><path class="f"/><circle class="knob" r="7"/></g><circle class="hit" r="24" tabindex="0" role="slider" aria-label="${cfg.label}" aria-valuemin="0" aria-valuemax="359"/></svg><button type="button" class="ro" aria-label="${cfg.label}: type a value"></button>`;host.appendChild(el);
   const hit=el.querySelector('.hit');
   hit.addEventListener('pointerenter',()=>{hov=true;el.classList.add('hov')});hit.addEventListener('pointerleave',()=>{hov=false;el.classList.remove('hov')});
   hit.__down=e=>{e.preventDefault();e.stopPropagation();try{hit.setPointerCapture(e.pointerId)}catch(_){}const a0=pAng(e);drag={last:a0,cur:+cfg.get(),touch:e.pointerType!=='mouse',t:performance.now()};el.classList.add('drag')};
   hit.addEventListener('pointermove',e=>{if(!drag)return;const a=pAng(e),d=((a-drag.last+540)%360)-180,now=performance.now(),fast=Math.abs(d)/Math.max(1,now-drag.t)>.6;drag.last=a;drag.t=now;drag.cur+=d;let v=drag.cur;const n=Math.round(v/snapStep)*snapStep,zone=4*(drag.touch?1.6:1);drag.snap=!fast&&Math.abs(v-n)<zone;if(drag.snap)v=n;cfg.set(norm(Math.round(v*10)/10));cfg.live();draw()});
   const end=e=>{e.stopPropagation();if(!drag)return;drag=null;el.classList.remove('drag');cfg.commit();draw()};hit.addEventListener('pointerup',end);for(const ev of ['click','mousedown','mouseup','touchstart','touchend'])el.addEventListener(ev,e=>{if(e.target.closest('.hit,.ro'))e.stopPropagation()});hit.addEventListener('pointercancel',end);
   hit.addEventListener('keydown',e=>{const st=e.shiftKey?snapStep:1,d=e.key==='ArrowRight'||e.key==='ArrowUp'?st:e.key==='ArrowLeft'||e.key==='ArrowDown'?-st:0;if(!d)return;e.preventDefault();cfg.set(norm(Math.round(+cfg.get())+d));cfg.commit();draw()});
   const ro=el.querySelector('.ro');ro.addEventListener('click',e=>{e.stopPropagation();if(ro.querySelector('input'))return;ro.innerHTML='<input type="number" min="0" max="359" step="1" inputmode="numeric">°';const i=ro.querySelector('input');i.value=Math.round(+cfg.get());i.focus();i.select();
    const done=ok=>{if(ok&&i.value!==''){cfg.set(norm(+i.value||0));cfg.commit()}ro.textContent='';draw()};i.addEventListener('keydown',ev=>{if(ev.key==='Enter')done(true);if(ev.key==='Escape')done(false)});i.addEventListener('blur',()=>done(true))});
   return true};
  const geo=()=>{const cv=document.getElementById('cv'),host=el.parentElement,r=cv.getBoundingClientRect(),h=host.getBoundingClientRect();const vw=window.visualViewport,vt=vw?vw.offsetTop:0,vh=vw?vw.height:innerHeight;const top=Math.max(r.top,0),bot=Math.min(r.bottom,vh+vt);
   /* the visible part of the art (the sheet can cover the bottom): sit the ring around it, near its edge */
   const bench=document.querySelector('.bench'),bt=bench&&bench.getBoundingClientRect().height>0&&getComputedStyle(bench).display!=='none'?bench.getBoundingClientRect().top:bot,vb=Math.min(bot,bt>top+80?bt:bot);
   const cx=r.left+r.width/2-h.left,cy=(top+vb)/2-h.top,R=Math.max(40,Math.min(r.width,vb-top)/2-30);return{cx,cy,R}};
  const pAng=e=>{const g=geo(),h=el.parentElement.getBoundingClientRect();return Math.atan2(e.clientX-h.left-g.cx,-(e.clientY-h.top-g.cy))*180/Math.PI};
  const draw=()=>{if(!el)return;const {cx,cy,R}=geo(),v=+cfg.get(),a=v*Math.PI/180,sx=Math.sin(a),sy=-Math.cos(a);
   for(const c of el.querySelectorAll('.rg,.rgk')){c.setAttribute('cx',cx);c.setAttribute('cy',cy);c.setAttribute('r',R)}
   const ox=cx+sx*R,oy=cy+sy*R,ix=cx+sx*(R-26),iy=cy+sy*(R-26),px=-sy,py=sx,tip=`M${ix},${iy} L${ix+sx*9+px*6},${iy+sy*9+py*6} L${ix+sx*9-px*6},${iy+sy*9-py*6}Z`;
   for(const l of el.querySelectorAll('.ar line')){l.setAttribute('x1',ox);l.setAttribute('y1',oy);l.setAttribute('x2',ix+sx*6);l.setAttribute('y2',iy+sy*6)}for(const p of el.querySelectorAll('.ar path'))p.setAttribute('d',tip);
   const k=el.querySelector('.knob');k.setAttribute('cx',ox);k.setAttribute('cy',oy);const hit=el.querySelector('.hit');hit.setAttribute('cx',ox);hit.setAttribute('cy',oy);hit.setAttribute('aria-valuenow',Math.round(v));hit.setAttribute('aria-valuetext',Math.round(v)+' degrees');
   el.querySelector('.ar').classList.toggle('snap',drag?!!drag.snap:Math.abs(v/snapStep-Math.round(v/snapStep))<1e-6);
   const ro=el.querySelector('.ro');if(!ro.querySelector('input')){ro.textContent=Math.round(v)+'°';ro.setAttribute('aria-label',cfg.label+', '+ro.textContent+', type a value')}ro.style.left=(cx+sx*(R+26))+'px';ro.style.top=(cy+sy*(R+26))+'px'};
  const tick=()=>{raf=0;if(!on)return;if(!cfg.visible()){hide();return}draw();if(!uwBeat.resting)raf=requestAnimationFrame(tick)};uwBeat.onwake(()=>{if(on&&!raf)raf=requestAnimationFrame(tick)});
  function show(){if(!el&&!build())return;el.hidden=false;if(!on){on=true;raf=requestAnimationFrame(tick)}else draw()}
  function hide(){on=false;drag=null;if(raf)cancelAnimationFrame(raf);raf=0;if(el){el.hidden=true;el.classList.remove('drag','hov')}}
  const api={show,hide,draw,get el(){return el}};all[cfg.id]=api;return api}
 /* 'Tower', or 'Tower 2' when there are several */
 const nm=(L,i)=>{const n=q=>String(q).replace(/^\d+ · /,''),a=n(L[i]);if(/\d$/.test(a))return a;const s=L.map(n);return s.filter(q=>q===a).length>1?a+' '+(s.slice(0,i+1).filter(q=>q===a).length):a};
 return{ring,all,nm}})();
window.UWCM=UWCM;
/* ===== UWCM.sources: shared on-art editing of spatial sources (Rin 12-14 18:00 UTC, Contours D1; Burst's source handles are the older case).
   Handles are a DOM layer over the art: never drawn into the artwork, saved files, Studio, thumbnails or exports.
   Shown only while cfg.visible() (the owning row is open). One drag = one history entry (live writes are soft, the release commits once).
   cfg: {id, list():items, write(items,live), shape(item):{x,y,r,line,ang,len} (x,y = fraction of the frame; r,len = fraction of sqrt(W*H)),
         apply(item,{x,y,r,ang,len}):item, name(i,item), visible(), snap():bool, changed(sel) (selection changed), remove(sel), duplicate(sel),
         iso():bool, drawIso(canvas,W,H) (temporary isolated view, optional), onlySel():bool (show only the selected sources' handles; the art stays whole)} ===== */
UWCM.sources=(cfg)=>{const NS='http://www.w3.org/2000/svg',B=document.body;
 const css=`.uwsL{position:fixed;inset:0;pointer-events:none;z-index:60}.uwsL[hidden],body.uwOver .uwsL{display:none}body.ph2 .uwsL{z-index:40}
.uwsL svg{position:fixed;left:0;top:0;width:100vw;height:100vh;overflow:visible;pointer-events:none}
.uwsL .rk{fill:none;stroke:#000;stroke-opacity:.35;stroke-width:3.5}.uwsL .rw{fill:none;stroke:#fff;stroke-width:1.5}.uwsL .rw.dsh{stroke-dasharray:3 4}
.uwsL .gd{stroke:#fff;mix-blend-mode:difference;stroke-width:1;stroke-dasharray:4 4}
.uwsL canvas.iso{position:fixed;pointer-events:none;border-radius:inherit}
.uwsH{position:fixed;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1.5px rgba(0,0,0,.55);background:rgba(17,17,17,.55);color:#fff;font:600 12px/26px -apple-system,system-ui,sans-serif;text-align:center;padding:0;pointer-events:auto;touch-action:none;cursor:grab;outline:none}
.uwsH::before{content:'';position:absolute;inset:-8px;border-radius:50%}
.uwsH.sel{z-index:2;background:#fff;color:#111;box-shadow:0 0 0 1.5px rgba(0,0,0,.7)}.uwsH.sel.prim{box-shadow:0 0 0 1.5px rgba(0,0,0,.7),0 0 0 4px rgba(255,255,255,.6)}
.uwsH.gh:not(.sel){background:transparent;border-color:transparent;box-shadow:none;color:transparent}.uwsH.gh.sel{background:transparent;color:transparent;border-color:transparent;box-shadow:none}.uwsH.gh:focus-visible{box-shadow:0 0 0 3px #111}
.uwsH{font-size:0;width:14px;height:14px;margin:-7px 0 0 -7px;background:#fff;border:0;box-shadow:0 0 0 1.5px rgba(0,0,0,.6),0 1px 4px rgba(0,0,0,.3);transition:width .12s,height .12s,margin .12s}
.uwsH svg,.uwsK svg{display:none;position:static;width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;overflow:visible}
.uwsH.sel{width:28px;height:28px;margin:-14px 0 0 -14px;display:grid;place-items:center;color:#111}.uwsH.sel svg,.uwsK svg{display:block}
.uwsH.gh:not(.sel){background:transparent;box-shadow:none}.uwsH.gh.sel{background:#fff;color:#111;box-shadow:0 0 0 1.5px rgba(0,0,0,.7)}
.uwsH[hidden]{display:none!important}.uwsL.drag .uwsH.sel{background:rgba(255,255,255,.35)}.uwsL.drag .uwsN{opacity:0}
.uwsN{position:fixed;transform:translate(-50%,0);font:500 12px/1 var(--df-font,system-ui);color:#fff;background:rgba(20,20,20,.82);border-radius:6px;padding:5px 7px;white-space:nowrap;pointer-events:none}.uwsN[hidden]{display:none}
.uwsL.cue .uwsH:not(.sel){animation:uwsCue 1.6s ease-out both}@keyframes uwsCue{0%{opacity:0;transform:scale(.4)}25%,65%{opacity:1;transform:none}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.uwsH{transition:none}.uwsL.cue .uwsH:not(.sel){animation:none}}
.uwsH.dim{opacity:.35}.uwsH[hidden]{display:none}.uwsH:focus-visible{box-shadow:0 0 0 3px #111}
.uwsK{position:fixed;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;display:grid;place-items:center;background:#fff;color:#111;border:0;box-shadow:0 0 0 1.5px rgba(0,0,0,.7);padding:0;pointer-events:auto;touch-action:none;cursor:nwse-resize}
.uwsK::before{content:'';position:absolute;inset:-12px;border-radius:50%}.uwsK svg{width:14px;height:14px}.uwsK[hidden]{display:none}.uwsK.end{border-radius:7px;cursor:grab}.uwsK.up{cursor:ns-resize}.uwsK.snap{background:#111;color:#fff}
.uwsL.drag .uwsH,.uwsL.drag .uwsK{cursor:grabbing}
@media (hover:none){.uwsH.sel{width:34px;height:34px;margin:-17px 0 0 -17px}.uwsK{width:28px;height:28px;margin:-14px 0 0 -14px}}`;
 if(!document.getElementById('uwsCss')){const s=document.createElement('style');s.id='uwsCss';s.textContent=css;document.head.appendChild(s)}
 const lay=document.createElement('div');lay.className='uwsL';lay.hidden=true;lay.dataset.cm=cfg.id;B.appendChild(lay);
 const svg=document.createElementNS(NS,'svg');lay.appendChild(svg);const iso=document.createElement('canvas');iso.className='iso';iso.hidden=true;lay.insertBefore(iso,svg);
 let sel=new Set(),prim=-1,on=false,raf=0,drag=null,hovI=-1,isoKey='',isoT=0,lp=null;
 const RMIN=cfg.rmin==null?.02:cfg.rmin,RMAX=cfg.rmax==null?.6:cfg.rmax,L=()=>cfg.list()||[],frame=()=>{const c=document.getElementById('cv');return c?c.getBoundingClientRect():null};
 const hasR=g=>g.r!=null&&!(g.up!=null);const clampSel=()=>{const n=L().length;sel=new Set([...sel].filter(i=>i<n));if(prim>=n||!sel.has(prim))prim=sel.size?[...sel][sel.size-1]:-1};
 const setSel=(s,p)=>{sel=new Set(s);prim=p!=null?p:(sel.size?[...sel][sel.size-1]:-1);try{cfg.changed&&cfg.changed(api)}catch(_){}draw()};
 /* cfg.anchor 'centre': x,y are around the frame centre in units of sqrt(W*H) (same world on every frame); default 'frame': fractions of the frame */
 const CEN=cfg.anchor==='centre',toS=(r,x,y)=>{const Mpx=Math.sqrt(r.width*r.height);return CEN?[r.left+r.width/2+(x-.5)*Mpx,r.top+r.height/2+(y-.5)*Mpx]:[r.left+x*r.width,r.top+y*r.height]},fromS=(r,X,Y)=>{const Mpx=Math.sqrt(r.width*r.height);return CEN?[.5+(X-r.left-r.width/2)/Mpx,.5+(Y-r.top-r.height/2)/Mpx]:[(X-r.left)/r.width,(Y-r.top)/r.height]};
 const scr=(r,it)=>{const g=cfg.shape(it),Mpx=Math.sqrt(r.width*r.height),[X,Y]=toS(r,g.x,g.y);return{X,Y,R:g.r==null?0:Math.max(6,g.r*Mpx),g,Mpx}};
 const hs=[],ks={};const mkK=(cls,lbl)=>{const b=document.createElement('button');b.type='button';b.className='uwsK '+cls;b.setAttribute('aria-label',lbl);b.title=lbl;lay.appendChild(b);b.addEventListener('pointerdown',e=>down(e,cls.split(' ')[0]));return b};const tag=document.createElement('div');tag.className='uwsN';tag.hidden=true;lay.appendChild(tag);let cueT=0;
 ks.reach=mkK('reach','Change reach');ks.end=mkK('end','Turn and extend');const IC={mv:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20"/><path d="m15 19-3 3-3-3"/><path d="m19 9 3 3-3 3"/><path d="M2 12h20"/><path d="m5 9-3 3 3 3"/><path d="m9 5 3-3 3 3"/></svg>`,rs:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h6v6"/><path d="m21 3-7 7"/><path d="m3 21 7-7"/><path d="M9 21H3v-6"/></svg>`,rt:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`,ud:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20"/><path d="m8 18 4 4 4-4"/><path d="m8 6 4-4 4 4"/></svg>`};ks.reach.innerHTML=IC.rs;
 /* where the art starts to show: on a phone it runs on behind the top bar */const vis=r=>{const h=document.querySelector('header'),q=h&&h.getBoundingClientRect();return Math.max(r.top,q&&q.height&&q.top<=0&&q.width>innerWidth*.6?q.bottom:0)};
 const el=(t,c)=>{const e=document.createElementNS(NS,t);if(c)e.setAttribute('class',c);svg.appendChild(e);return e};
 function draw(){if(!on)return;const r=frame();if(!r)return;clampSel();const items=L();
  while(hs.length>items.length)hs.pop().remove();while(hs.length<items.length){const h=document.createElement('button');h.type='button';h.className='uwsH';h.addEventListener('pointerdown',e=>down(e,'move'));h.addEventListener('pointerenter',()=>{hovI=+h.dataset.i;draw()});h.addEventListener('pointerleave',()=>{hovI=-1;draw()});h.addEventListener('keydown',key);h.addEventListener('wheel',wheel,{passive:false});lay.appendChild(h);hs.push(h)}
  svg.innerHTML='';const focus=cfg.iso&&cfg.iso()&&sel.size,only=!!(cfg.onlySel&&cfg.onlySel()&&sel.size);
  items.forEach((it,i)=>{const s=scr(r,it),h=hs[i];h.dataset.i=i;h.style.left=Math.max(r.left+4,Math.min(r.right-4,s.X))+'px';h.style.top=Math.max(r.top+4,Math.min(r.bottom-4,s.Y))+'px';{if(!h.firstChild)h.innerHTML=IC.mv;h.title=cfg.name(i,it)}h.classList.toggle('gh',!!cfg.ghost);h.classList.toggle('sel',sel.has(i));h.classList.toggle('prim',i===prim);h.classList.toggle('dim',!!focus&&!sel.has(i));h.hidden=only&&!sel.has(i)||!(sel.has(i)||i===hovI||performance.now()<cueT||!cfg.all||cfg.all());if(h.hidden){if(hovI===i)hovI=-1;return}h.setAttribute('aria-label',cfg.name(i,it)+(sel.has(i)?', selected':'')+'. Drag to move; arrow keys nudge.');
   if(s.g.hl&&(sel.has(i)||i===hovI)){for(const c of ['rk','rw']){const l=el('line',c);l.setAttribute('x1',r.left);l.setAttribute('x2',r.right);l.setAttribute('y1',s.Y);l.setAttribute('y2',s.Y)}}
   if(s.g.up!=null&&(sel.has(i)||i===hovI)){for(const c of ['rk','rw']){const l=el('line',c);l.setAttribute('x1',s.X);l.setAttribute('x2',s.X);l.setAttribute('y1',s.Y);l.setAttribute('y2',s.Y-s.g.up*r.height)}}
   if(hasR(s.g)&&(sel.has(i)||i===hovI||cfg.ghost)){const draws=(k,c)=>{if(s.g.line){const a=s.g.ang*Math.PI/180,ux=Math.cos(a),uy=Math.sin(a),hl=s.g.len*s.Mpx/2,nx=-uy*s.R,ny=ux*s.R,p=el('path',c);p.setAttribute('d',`M${s.X-ux*hl+nx},${s.Y-uy*hl+ny} L${s.X+ux*hl+nx},${s.Y+uy*hl+ny} A${s.R},${s.R} 0 0 1 ${s.X+ux*hl-nx},${s.Y+uy*hl-ny} L${s.X-ux*hl-nx},${s.Y-uy*hl-ny} A${s.R},${s.R} 0 0 1 ${s.X-ux*hl+nx},${s.Y-uy*hl+ny}Z`);const ln=el('line',c);ln.setAttribute('x1',s.X-ux*hl);ln.setAttribute('y1',s.Y-uy*hl);ln.setAttribute('x2',s.X+ux*hl);ln.setAttribute('y2',s.Y+uy*hl)}else{const c0=el('circle',c);c0.setAttribute('cx',s.X);c0.setAttribute('cy',s.Y);c0.setAttribute('r',s.R)}};draws(0,'rk');draws(0,'rw'+(i===prim?'':' dsh'))}});
  const p=prim>=0&&items[prim]?scr(r,items[prim]):null,show=p&&!(drag&&drag.mode==='move');
  ks.reach.hidden=!(show&&hasR(p.g));ks.end.hidden=!(show&&(p.g.line||p.g.up!=null));if(show&&p.g.up!=null){ks.end.style.left=p.X+'px';ks.end.style.top=Math.min(p.Y-34,Math.max(vis(r)+18,p.Y-p.g.up*r.height))+'px';ks.end.classList.remove('snap')}
  if(show){let kx=p.X+p.R,ky=p.Y;if(p.g.line){const a=p.g.ang*Math.PI/180;kx=p.X-Math.sin(a)*p.R;ky=p.Y+Math.cos(a)*p.R;const hl=p.g.len*p.Mpx/2;ks.end.style.left=(p.X+Math.cos(a)*hl)+'px';ks.end.style.top=(p.Y+Math.sin(a)*hl)+'px';ks.end.classList.toggle('snap',!!(drag&&drag.snapA))}
   else for(const an of [0,Math.PI,Math.PI/2,-Math.PI/2,Math.PI/4,-Math.PI/4]){const qx=p.X+p.R*Math.cos(an),qy=p.Y+p.R*Math.sin(an);if(qx>r.left+10&&qx<r.right-10&&qy>r.top+10&&qy<r.bottom-10){kx=qx;ky=qy;break}}
   ks.reach.style.left=kx+'px';ks.reach.style.top=ky+'px'}
  if(show){const up=p.g.up!=null,q=up?IC.ud:IC.rt;if(ks.end._q!==q){ks.end._q=q;ks.end.innerHTML=q;ks.end.classList.toggle('up',up);ks.end.title=up?'Change height':'Turn and extend';ks.end.setAttribute('aria-label',ks.end.title)}}
  {const j=hovI>=0&&items[hovI]&&!hs[hovI].hidden?hovI:prim>=0&&items[prim]?prim:-1;tag.hidden=j<0||!!drag;if(j>=0){const s=scr(r,items[j]),t=sel.size>1&&sel.has(j)?sel.size+' selected':cfg.name(j,items[j]);if(tag.textContent!==t)tag.textContent=t;tag.style.left=Math.max(r.left+40,Math.min(r.right-40,s.X))+'px';tag.style.top=Math.min(r.bottom-26,s.Y+(sel.has(j)?22:14))+'px'}}
  if(drag&&drag.guides)for(const g of drag.guides){const l=el('line','gd');if(g[0]==='x'){l.setAttribute('x1',g[1]);l.setAttribute('x2',g[1]);l.setAttribute('y1',r.top);l.setAttribute('y2',r.bottom)}else{l.setAttribute('y1',g[1]);l.setAttribute('y2',g[1]);l.setAttribute('x1',r.left);l.setAttribute('x2',r.right)}}
  const tb=document.querySelector('.phBar'),top=B.classList.contains('ph2')&&tb?Math.round(tb.getBoundingClientRect().bottom+6):0,bn=document.querySelector('.bench'),bt=B.classList.contains('ph2')&&bn&&bn.getBoundingClientRect().height>0&&getComputedStyle(bn).display!=='none'?bn.getBoundingClientRect().top:innerHeight,bot=Math.max(0,Math.round(innerHeight-Math.min(innerHeight,bt)));/* handles stay on the visible art: never over the sheet or the top bar */{const sr=(document.getElementById('stage')||document.body).getBoundingClientRect(),t=Math.max(top,sr.top,vis(sr)),b2=Math.max(bot,innerHeight-sr.bottom),l=Math.max(0,sr.left),q=Math.max(0,innerWidth-sr.right);lay.style.clipPath=`inset(${Math.round(t)}px ${Math.round(q)}px ${Math.round(b2)}px ${Math.round(l)}px)`}
  isoDraw(r)}
 function isoDraw(r){const want=!!(cfg.iso&&cfg.iso()&&sel.size&&cfg.drawIso);iso.hidden=!want;if(!want){isoKey='';return}Object.assign(iso.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  const cv=document.getElementById('cv'),W=cv.clientWidth||r.width,H=cv.clientHeight||r.height,k=JSON.stringify([[...sel],L(),W,H]);if(k===isoKey)return;const now=performance.now();if(drag&&now-isoT<120)return;isoKey=k;isoT=now;
  const d=drag?1:Math.min(2,devicePixelRatio||1);iso.width=Math.round(W*d);iso.height=Math.round(H*d);try{cfg.drawIso(iso,W,H,d,[...sel])}catch(e){console.warn('iso',e)}}
 /* snapping: frame centre and thirds, other sources' rows and columns; never restricts (fast moves, Alt, or snapping off skip it) */
 function snapXY(x,y,r,i,touch,fast,alt){const g=[];if(!cfg.snap()||fast||alt)return{x,y,g};const z=8*(touch?1.6:1);let [X,Y]=toS(r,x,y);const cx=[.5,1/3,2/3].map(f=>r.left+f*r.width),cy=[.5,1/3,2/3].map(f=>r.top+f*r.height);const only=!!(cfg.onlySel&&cfg.onlySel()&&sel.size);L().forEach((it,j)=>{if(j===i||sel.has(j)||only)return;const s=scr(r,it);cx.push(s.X);cy.push(s.Y)});
  let bx=null,by=null;for(const c of cx)if(Math.abs(X-c)<z&&(bx==null||Math.abs(X-c)<Math.abs(X-bx)))bx=c;for(const c of cy)if(Math.abs(Y-c)<z&&(by==null||Math.abs(Y-c)<Math.abs(Y-by)))by=c;
  if(bx!=null){X=bx;g.push(['x',bx])}if(by!=null){Y=by;g.push(['y',by])}[x,y]=fromS(r,X,Y);return{x,y,g}}
 function down(e,mode,tg){e.preventDefault();e.stopPropagation();const tgt=tg||e.currentTarget,i=mode==='move'?+tgt.dataset.i:prim;if(i<0)return;const touch=e.pointerType!=='mouse',multi=e.shiftKey||e.metaKey||e.ctrlKey;
  const cyc=mode==='move'&&!multi&&sel.size===1&&sel.has(i);if(mode==='move'){if(multi){const s=new Set(sel);s.has(i)?s.delete(i):s.add(i);setSel(s,s.has(i)?i:null);return}if(!sel.has(i))setSel([i],i);else{prim=i;draw()}}const solo=mode==='move'&&!multi&&sel.size>1&&sel.has(i);
  try{tgt.setPointerCapture(e.pointerId)}catch(_){}const items=L().map(it=>JSON.parse(JSON.stringify(it)));drag={i,mode,id:e.pointerId,x0:e.clientX,y0:e.clientY,t:performance.now(),lx:e.clientX,ly:e.clientY,items,moved:false,touch,tgt,solo,cyc};
  if(touch&&mode==='move')lp=setTimeout(()=>{if(drag&&!drag.moved){const s=new Set(sel);if(s.size>1&&s.has(i))s.delete(i);else s.add(i);drag=null;lay.classList.remove('drag');setSel(s,s.has(i)?i:null);try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}}},450);
  const mv=ev=>move(ev),up=ev=>{tgt.removeEventListener('pointermove',mv);tgt.removeEventListener('pointerup',up);tgt.removeEventListener('pointercancel',up);end(ev)};tgt.addEventListener('pointermove',mv);tgt.addEventListener('pointerup',up);tgt.addEventListener('pointercancel',up)}
 function move(e){if(!drag||e.pointerId!==drag.id)return;const r=frame();if(!r)return;const now=performance.now(),sp=Math.hypot(e.clientX-drag.lx,e.clientY-drag.ly)/Math.max(1,now-drag.t);drag.lx=e.clientX;drag.ly=e.clientY;drag.t=now;const fast=sp>1.2;
  if(!drag.moved){if(Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<(drag.touch?6:3))return;drag.moved=true;clearTimeout(lp);lay.classList.add('drag');B.classList.add('bu-drag');if(!window.UW_DRAFT&&window.uwGest)uwGest('Preview quality until you let go');window.UW_DRAFT=1}
  const items=drag.items.map(it=>JSON.parse(JSON.stringify(it))),Mpx=Math.sqrt(r.width*r.height);drag.guides=null;drag.snapA=false;
  if(drag.mode==='move'){const s0=cfg.shape(drag.items[drag.i]);const [sx0,sy0]=toS(r,s0.x,s0.y);let [nx,ny]=fromS(r,sx0+e.clientX-drag.x0,sy0+e.clientY-drag.y0);const sn=snapXY(nx,ny,r,drag.i,drag.touch,fast,e.altKey||drag.free>0);nx=sn.x;ny=sn.y;drag.guides=sn.g;const dx=nx-s0.x,dy=ny-s0.y;
   for(const j of (sel.size?sel:[drag.i])){const s=cfg.shape(drag.items[j]);items[j]=cfg.apply(items[j],{x:+Math.max(-1,Math.min(2,s.x+dx)).toFixed(4),y:+Math.max(-1,Math.min(2,s.y+dy)).toFixed(4)})}}
  else{const s=cfg.shape(drag.items[drag.i]),[X,Y]=toS(r,s.x,s.y);
   if(drag.mode==='reach'){const d=s.line?Math.abs(-(e.clientX-X)*Math.sin(s.ang*Math.PI/180)+(e.clientY-Y)*Math.cos(s.ang*Math.PI/180)):Math.hypot(e.clientX-X,e.clientY-Y),rr=+Math.max(RMIN,Math.min(RMAX,d/Mpx)).toFixed(4),k=rr/Math.max(.001,s.r);for(const j of (sel.size?sel:[drag.i])){const q=cfg.shape(drag.items[j]);items[j]=cfg.apply(items[j],{r:+Math.max(RMIN,Math.min(RMAX,j===drag.i?rr:q.r*k)).toFixed(4)})}}
   else if(drag.mode==='end'&&s.up!=null)items[drag.i]=cfg.apply(items[drag.i],{up:+Math.max(.01,Math.min(1.5,/* from where it was: the handle may stand below the real top when that is out of view */s.up+(drag.y0-e.clientY)/r.height)).toFixed(4)});
   else if(drag.mode==='end'){let a=Math.atan2(e.clientY-Y,e.clientX-X)*180/Math.PI;const n=Math.round(a/15)*15;if(cfg.snap()&&!fast&&!e.altKey&&!(drag.free>0)&&Math.abs(a-n)<4*(drag.touch?1.6:1)){a=n;drag.snapA=true}const ln=+Math.max(0,Math.min(1.4,2*Math.hypot(e.clientX-X,e.clientY-Y)/Mpx)).toFixed(4);items[drag.i]=cfg.apply(items[drag.i],{ang:Math.round(a*10)/10,len:ln})}}
  window.UW_SCRUB=1;cfg.write(items,true);draw()}
 /* Rin 12-21: a second finger during a drag cancels it, puts everything back as it was, and both fingers move the view instead */
 let fr=new Set(),frT=-1e9/* no gesture yet: 0 swallowed every click in the first half second */;const frDown=e=>{if(!drag||e.pointerId===drag.id||e.pointerType==='mouse')return;const d=drag;cancel();const c=document.getElementById('cv');if(c){window.__uwPass=1;try{c.dispatchEvent(new PointerEvent('pointerdown',{pointerId:d.id,clientX:d.lx,clientY:d.ly,pointerType:'touch',isPrimary:true,bubbles:true,cancelable:true,button:0,buttons:1}))}finally{window.__uwPass=0}}},frUp=e=>{if(!fr.has(e.pointerId))return;e.stopImmediatePropagation();fr.delete(e.pointerId);if(drag)drag.free=fr.size;frT=performance.now()},frClick=e=>{if(performance.now()-frT<500){e.stopImmediatePropagation();e.preventDefault()}};
 addEventListener('pointerdown',frDown,true);addEventListener('pointerup',frUp,true);addEventListener('pointercancel',frUp,true);addEventListener('click',frClick,true);
 function cancel(){clearTimeout(lp);const d=drag;if(!d)return;drag=null;try{d.tgt.releasePointerCapture(d.id)}catch(_){}lay.classList.remove('drag');B.classList.remove('bu-drag');if(window.UW_DRAFT&&window.uwGest)uwGest('');window.UW_DRAFT=0;window.UW_SCRUB=0;if(d.moved)cfg.write(d.items,false);draw()}
 function end(e){clearTimeout(lp);fr.clear();if(!drag)return;const d=drag;drag=null;lay.classList.remove('drag');B.classList.remove('bu-drag');if(window.UW_DRAFT&&window.uwGest)uwGest('');window.UW_DRAFT=0;window.UW_SCRUB=0;window.UWOBJ&&setTimeout(()=>UWOBJ.settled(api),0);if(d.moved)cfg.write(L(),false);else if(d.solo){setSel([d.i],d.i);return}else if(d.cyc){/* overlapping handles: tapping the selected one again selects the next source under it, round and round */const r=frame(),it=L();if(r&&it[d.i]){const a=scr(r,it[d.i]),near=it.map((x,j)=>j).filter(j=>{if(j===d.i||hs[j]&&hs[j].hidden)return false;const b=scr(r,it[j]);return Math.hypot(a.X-b.X,a.Y-b.Y)<(d.touch?22:16)});if(near.length){const all=[d.i,...near].sort((p,q)=>p-q),n=all[(all.indexOf(d.i)+1)%all.length];setSel([n],n);return}}}draw()}/* a tap (no drag) on one of several selected sources selects it alone; a drag moves the group */
 function nudge(dx,dy){const items=L().map(it=>JSON.parse(JSON.stringify(it)));for(const j of sel){const s=cfg.shape(items[j]);items[j]=cfg.apply(items[j],{x:+(s.x+dx).toFixed(4),y:+(s.y+dy).toFixed(4)})}cfg.write(items,false);draw()}
 function key(e){const i=+(e.currentTarget.dataset||{}).i;if(i>=0&&!sel.has(i))setSel([i],i);if(!sel.size)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();setSel([],-1);return}const st=e.shiftKey?.02:.005;
  if(e.key==='ArrowLeft'){e.preventDefault();nudge(-st,0)}else if(e.key==='ArrowRight'){e.preventDefault();nudge(st,0)}else if(e.key==='ArrowUp'){e.preventDefault();nudge(0,-st)}else if(e.key==='ArrowDown'){e.preventDefault();nudge(0,st)}
  else if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();cfg.remove&&cfg.remove([...sel])}else if((e.metaKey||e.ctrlKey)&&(e.key==='d'||e.key==='D')){e.preventDefault();cfg.duplicate&&cfg.duplicate([...sel])}}
 let wT=0;function wheel(e){const i=+e.currentTarget.dataset.i;if(!sel.has(i)||!L()[i]||!hasR(cfg.shape(L()[i])))return;e.preventDefault();const items=L().map(it=>JSON.parse(JSON.stringify(it))),k=Math.exp(-e.deltaY*.0015);for(const j of sel){const s=cfg.shape(items[j]);items[j]=cfg.apply(items[j],{r:+Math.max(RMIN,Math.min(RMAX,s.r*k)).toFixed(4)})}window.UW_SCRUB=1;cfg.write(items,true);draw();clearTimeout(wT);wT=setTimeout(()=>{window.UW_SCRUB=0;cfg.write(L(),false)},350)}
 for(const ev of ['click','mousedown','mouseup','touchstart','touchend'])lay.addEventListener(ev,e=>{if(e.target.closest('.uwsH,.uwsK'))e.stopPropagation()});
 const tick=()=>{raf=0;if(!on)return;if(!cfg.visible()){hide();return}draw();if(!uwBeat.resting)raf=requestAnimationFrame(tick)};uwBeat.onwake(()=>{if(on&&!raf)raf=requestAnimationFrame(tick)});
 function show(){lay.hidden=false;if(!on){on=true;raf=requestAnimationFrame(tick)}}
 function hide(){on=false;if(raf)cancelAnimationFrame(raf);raf=0;lay.hidden=true;iso.hidden=true;isoKey='';if(drag)end({})}
 /* press on the object itself (Mac): select it and start the same drag its handle would */
 const grab=(i,e)=>{setSel([i],i);show();draw();if(hs[i]){down(e,'move',hs[i]);if(drag)drag.cyc=false}};
 const api={show,hide,draw,grab,key,cancel,at:i=>{const r=frame(),it=L()[i];if(!r||!it)return null;const s=scr(r,it);return[s.X,s.Y]},hover:i=>{if(hovI!==i){hovI=i;if(i>=0)show();draw()}},get hov(){return hovI},cue:()=>{if(!L().length)return;cueT=performance.now()+1600;lay.classList.remove('cue');void lay.offsetWidth;lay.classList.add('cue');show();setTimeout(()=>{lay.classList.remove('cue')},1650)},get cueing(){return performance.now()<cueT},get dragging(){return !!drag},get sel(){clampSel();return[...sel]},get prim(){clampSel();return prim},select:(s,p)=>setSel(s,p),get on(){return on},lay};
 return api};

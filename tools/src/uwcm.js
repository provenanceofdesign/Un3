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
.uwcm .ar.snap line,.uwcm .ar.snap path{stroke:#1f8f5a}.uwcm .ar.snap path.f{fill:#1f8f5a}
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
   const ro=el.querySelector('.ro');if(!ro.querySelector('input'))ro.textContent=Math.round(v)+'°';ro.style.left=(cx+sx*(R+26))+'px';ro.style.top=(cy+sy*(R+26))+'px'};
  const tick=()=>{raf=0;if(!on)return;if(!cfg.visible()){hide();return}draw();raf=requestAnimationFrame(tick)};
  function show(){if(!el&&!build())return;el.hidden=false;if(!on){on=true;raf=requestAnimationFrame(tick)}else draw()}
  function hide(){on=false;drag=null;if(raf)cancelAnimationFrame(raf);raf=0;if(el){el.hidden=true;el.classList.remove('drag','hov')}}
  const api={show,hide,draw,get el(){return el}};all[cfg.id]=api;return api}
 return{ring,all}})();
window.UWCM=UWCM;

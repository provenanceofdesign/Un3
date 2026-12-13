# Performance pass (Rin 12-12 8:54 PM "everything so slow and glitchy"): background thumbnail renders never run while the user is touching
# the app, mood thumbs only render when visible, starting-point thumbs only for the current medium.
RP("function moodThumb(cv0){","let uwLastIn=0;['pointerdown','pointermove','input','keydown','wheel'].forEach(t=>addEventListener(t,e=>{if(t!=='pointermove'||e.buttons)uwLastIn=performance.now()},{passive:true,capture:true}));const uwBusy=()=>performance.now()-uwLastIn<450||!!window.UW_SCRUB;window.uwBusy=uwBusy;\nfunction moodThumb(cv0){")
RP("function mtRun(){mtT=0;if(!ready){mtT=setTimeout(mtRun,200);return}const t0=performance.now();while(mtQ.length&&performance.now()-t0<24){const c=mtQ.shift();if(!c.isConnected||!PAL[c.dataset.mk])continue;",
   "function mtRun(){mtT=0;if(!ready||uwBusy()){mtT=setTimeout(mtRun,200);return}mtQ=mtQ.filter(c=>c.isConnected);const vis=c=>c.getClientRects().length>0;if(mtQ.length&&!mtQ.some(vis)){mtT=setTimeout(mtRun,400);return}const t0=performance.now();while(mtQ.length&&performance.now()-t0<24){const ix=mtQ.findIndex(vis);if(ix<0)break;const c=mtQ.splice(ix,1)[0];if(!PAL[c.dataset.mk])continue;")
RP("  c.getContext('2d').drawImage(off,0,0)}\n if(mtQ.length)mtT=setTimeout(mtRun,16)}","  c.getContext('2d').drawImage(off,0,0)}\n if(mtQ.length)mtT=setTimeout(mtRun,40)}")
RP("const recs=[...el.children];let i=0;const step=()=>{if(i>=recs.length)return;const b=recs[i++],c=b.querySelector('canvas')",
   "const recs=[...el.children];const step=()=>{if(uwBusy()){window.__crRun=setTimeout(step,250);return}const b=recs.find(r=>!r.dataset.dn&&(PRESETS[r.dataset.k].kind||'glyphs')===S.kind);if(!b){window.__crRun=0;return}b.dataset.dn=1;window.__crRun=1;const c=b.querySelector('canvas')")
RP("  setTimeout(step,0)};step();crateSync()}","  window.__crRun=setTimeout(step,30)};window.__crStep=step;step();crateSync()}")
RP("function crateSync(){const el=$('presets');if(!el)return;if(!el.children.length)buildCrate();","function crateSync(){const el=$('presets');if(!el)return;if(!el.children.length)buildCrate();if(window.__crStep&&!window.__crRun)window.__crStep();")
# previews(): skip canvases that aren't on screen (they draw when their tab/row opens, which calls previewsSoon again); medium cards draw once per medium/seed/font
RP("document.querySelectorAll('canvas[data-pv]').forEach(c=>{PVN=","document.querySelectorAll('canvas[data-pv]').forEach(c=>{if(!c.getClientRects().length)return;PVN=")
RP("  if(kind==='kind'){const pk=","  if(kind==='kind'){{const kk=val+'|'+keep.seed+'|'+c.width+'|'+curFont+'|'+(window.RVER||'');if(c.dataset.pvk===kk)return;c.dataset.pvk=kk}const pk=")
RP("if(window.__crStep&&!window.__crRun)window.__crStep();","if(window.__crStep&&!window.__crRun)window.__crRun=setTimeout(window.__crStep,300);")
# row previews wait while a ruler/slider is being dragged (the art gets the frames)
RP(" function run(){sch=0;const t0=performance.now();const L=[...M.keys()].map(c=>[c,vis(c)])"," function run(){sch=0;if(window.UW_SCRUB){sch=1;setTimeout(()=>{sch=0;kick()},200);return}const t0=performance.now();const L=[...M.keys()].map(c=>[c,vis(c)])")
# while any ruler is dragged (UW_DRAFT), Formula also uses its own draft point count; the full render follows on release
RP("function render(){if(ready&&S.font!==curFont)ensureFont();if(!ready||!W)return;withMotion(()=>{","function render(){if(ready&&S.font!==curFont)ensureFont();if(!ready||!W)return;const _fd=!!window.UW_DRAFT&&typeof FM!=='undefined'&&!FM.draft;if(_fd)FM.draft=true;try{withMotion(()=>{")
RP("else draw(cx,W,H,dpr)})}","else draw(cx,W,H,dpr)})}finally{if(_fd)FM.draft=false}}")
# sharpness (Rin 12-12 9:30 PM "everything is still blurry on my phone"): the art was capped at 2x, so a 3x iPhone upscaled it 1.5x.
# Use the real ratio up to 3x; above 2x only while the canvas stays under ~4.2 MP (phones), so big Mac windows keep 2x.
RP("function size(){dpr=Math.min(2,window.devicePixelRatio||1);W=stage.clientWidth;H=stage.clientHeight;","function size(){W=stage.clientWidth;H=stage.clientHeight;{const r=window.devicePixelRatio||1;dpr=Math.max(Math.min(2,r),Math.min(3,r,Math.sqrt(4.2e6/Math.max(1,W*H))))}")

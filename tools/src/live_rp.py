# Live rendering (Rin 12-13 3:32 PM brief). Run AFTER perf_rp.py (it replaces the draft branch perf_rp wrote).
# Causes found (see #ltest and the live-render page):
#  1 afterimage: the iPhone draft drew at 2x INTO the 3x screen canvas and stretched it. Everything that reads the whole
#    canvas (Glow, Aurora glow layer, Soft focus, Paper/Grain, Clear background) picked up the previous full frame, so a
#    ghost of the last frame showed through while dragging. iPad and Mac (2x) never drafted at all.
#  2 lag: drafts were a fixed 2x, so slow mediums (Formula ~0.8 s, Aurora ~0.2 s, City ~0.15 s a frame) froze the screen.
# Sharpness floor 1.5x (Rin 4:59 PM: responsive, but never so soft you can't judge the change; at 1x fine dots and hairlines
#   smear, 1.5x keeps them readable). Formula: when even the floor is over budget, the drag preview also uses Formula's preview density (FM.draft, as Motion's Smooth does).
# The copy to the screen uses plain smoothing: 'high' cost more than drawing many of the pictures (118 ms against 34 for one
#   Mac-size copy without a GPU, 12-25), and it is only the preview; the full picture replaces it.
# Fix: while a gesture is in progress, draw into a separate canvas sized for the draft (so every pass sees a canvas of
# the size it expects), at a resolution picked from the last measured cost to fit ~30 ms, never below 1x; copy it over
# the screen ('copy', so nothing old shows through). When the gesture ends, one full-quality render replaces it.
# The latest settings always win: render() reads S when it runs, req() coalesces, and the refine reads S again.
RP("if(window.UW_DRAFT){const k=Math.min(dpr,2);draw(cx,W,H,k);if(k===dpr)return;cx.setTransform(1,0,0,1,0,0);cx.imageSmoothingEnabled=true;cx.drawImage(cx.canvas,0,0,Math.round(W*k),Math.round(H*k),0,0,cx.canvas.width,cx.canvas.height)}else draw(cx,W,H,dpr)",
   "if(uwLive.on()){const k=uwLive.k();if(k<dpr-.05){const D=uwLive.c||(uwLive.c=document.createElement('canvas')),w=Math.max(1,Math.round(W*k)),h=Math.max(1,Math.round(H*k));if(D.width!==w||D.height!==h){D.width=w;D.height=h}const q=D.getContext('2d');q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.globalCompositeOperation='source-over';q.clearRect(0,0,w,h);const fd=uwLive.slow(k)&&typeof FM!=='undefined'&&S.kind==='formula'&&!FM.draft;if(fd)FM.draft=true;const t0=performance.now();try{draw(q,W,H,k)}finally{if(fd)FM.draft=false}if(!fd)uwLive.cost(performance.now()-t0,k);cx.save();cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1;cx.globalCompositeOperation='copy';cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='low';cx.drawImage(D,0,0,cx.canvas.width,cx.canvas.height);cx.restore();uwLive.ax=0;uwLive.drafted();return}}{const t0=performance.now();draw(cx,W,H,dpr);uwLive.cost(performance.now()-t0,dpr);if(uwLive.ax){uwLive.ax=0;uwLive.drafted()}else uwLive.full()}")
RP("let _rd=0,_re=0;function req(){",
   """/* interactive state: a slider/handle says so (UW_DRAFT) or a finger/pointer is down while renders are asked for.
   Cost model: ms per artwork pixel at the last render, smoothed; draft k chosen so a frame fits the budget. */
const uwLive=(()=>{let ptr=0,pp=0,lastDraft=0,refineT=0;const BUDGET=30;
 addEventListener('pointerdown',()=>{ptr++},true);const up=()=>{ptr=Math.max(0,ptr-1);if(!ptr&&lastDraft)setTimeout(()=>{if(lastDraft&&!api.on())req()},0);if(!ptr)setTimeout(()=>{if(window.uwRecPend&&!window.UW_SCRUB){window.uwRecPend=0;try{recordSoon(0)}catch(_){}}},60)};addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);addEventListener('blur',()=>{ptr=0});
 const api={c:null,ax:0,get state(){return{ptr,lastDraft,pp}},on:()=>!!(window.UW_DRAFT||ptr),
  k(){if(!pp)return Math.min(dpr,2);const k=Math.sqrt(BUDGET/(pp*W*H));return Math.max(Math.min(S.kind==='formula'&&pp*W*H*2.25>BUDGET*3?1:1.5,dpr),Math.min(dpr,Math.floor(k*4)/4))},
  cost(ms,k){const v=ms/Math.max(1,W*H*k*k);pp=pp?pp*.6+v*.4:v},
  slow:k=>pp*W*H*k*k>BUDGET*1.5,
  drafted(){lastDraft=1;clearTimeout(refineT);refineT=setTimeout(function chk(){if(!lastDraft)return;if(api.on()){refineT=setTimeout(chk,120);return}req()},160)},
  full(){lastDraft=0;clearTimeout(refineT)}};window.uwLive=api;return api})();
let _rd=0,_re=0;function req(){""")

# 3 history flood: base sync() calls recordSoon(0), which the scrub guard let through (it only held timed records), so a
#   slider whose commit runs sync() (Colour > Edges and overlap, Burst Colour by tuners) added one entry per frame
#   (31-92 per drag). While a gesture is in progress nothing is recorded; the gesture's end records once (finish(),
#   commit(0) after UW_SCRUB=0). Safety net: if a record was held and the gesture ended without one, record on release
#   (record() dedupes identical states, so a second call is harmless).
RP("function recordSoon(ms){if(window.__noRec)return;clearTimeout(recT);if(window.UW_SCRUB&&ms){recT=0;return}",
   "function recordSoon(ms){if(window.__noRec)return;clearTimeout(recT);if(window.UW_SCRUB){recT=0;window.uwRecPend=1;return}window.uwRecPend=0;")

# 4 palette cards (Colour > Palette > Curated moods): every art change rebuilds all ~19 cards blank, then each one renders the
#   whole artwork again, one at a time, paused while a finger is down; 1.5-4 s to fill at iPhone-like CPU, so cards sat
#   empty. They were also computed at the card's own 3:2 size, so the layout differed from the canvas (City showed a
#   different block of town). Now: a card shows its palette's colours at once (never empty, never an old picture), the
#   cards on screen render first, and each card renders the canvas's own composition, centre-cropped to the card.
RP("const hit=MTC.get(key);if(hit){const x=cv0.getContext('2d');x.drawImage(hit,0,0);return}mtQ.push(cv0);",
   "const hit=MTC.get(key);if(hit){const x=cv0.getContext('2d');x.drawImage(hit,0,0);return}try{const P=PAL[k],x=cv0.getContext('2d'),w=cv0.width,h=cv0.height,cs=[...(P.s||[]),P.a].filter(Boolean);x.setTransform(1,0,0,1,0,0);x.fillStyle=P.bg;x.fillRect(0,0,w,h);const bw=w/Math.max(1,cs.length);cs.forEach((c,i)=>{x.fillStyle=c;x.fillRect(Math.floor(i*bw),Math.round(h*.72),Math.ceil(bw),h)})}catch(_){}mtQ.push(cv0);")
RP("const ix=mtQ.findIndex(vis);if(ix<0)break;",
   "const onS=c=>{const r=c.getBoundingClientRect(),pr=c.closest('.pmood'),q=pr?pr.getBoundingClientRect():{left:0,right:innerWidth};return r.width>0&&r.right>q.left&&r.left<q.right&&r.bottom>0&&r.top<innerHeight};let ix=mtQ.findIndex(onS);if(ix<0)ix=mtQ.findIndex(vis);if(ix<0)break;")
RP("if(S.kind==='glyphs'){S.cell=Math.max(5,Math.round(S.cell*.5));G=compute(c.width/2,c.height/2,0);draw(x,c.width/2,c.height/2,2)}else{const TW=c.width*2,TH=c.height*2;G=compute(TW,TH,0);draw(x,TW,TH,c.width/TW)}",
   "{const k2=Math.max(c.width/W,c.height/H),D=document.createElement('canvas');D.width=Math.ceil(W*k2);D.height=Math.ceil(H*k2);G=compute(W,H,0);draw(D.getContext('2d'),W,H,k2);x.setTransform(1,0,0,1,0,0);x.drawImage(D,Math.round((D.width-c.width)/2),Math.round((D.height-c.height)/2),c.width,c.height,0,0,c.width,c.height)}")

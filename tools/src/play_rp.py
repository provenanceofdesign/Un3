# Playing uses less of the computer (audit 12-27: Rin "I feel like Un3 is slowing down my computer"). Run AFTER sig_rp.py.
# Playback on the screen only: a still, a saved piece, an export and a recorded clip are drawn as before, at full quality.
#  1 nothing is worked out twice: the layout is kept while its settings stay the same, and Flow and Diagram, whose picture stands
#    still under the motion, keep that picture and draw only what moves on it (the same pixels).
#  2 a picture that is too slow to play is drawn lighter: never under 1.5 pixels per point (Rin: a softer preview is unusable),
#    and the sharpness is chosen once and never goes up and down while it plays. Formula uses its preview density, Glow the GPU blur.
#    A held control gets the same on an ordinary screen (12-27, Rin: changing controls quickly; it only happened on sharp screens before).
#  3 there is rest between pictures: playing takes at most about two thirds of one processor thread.
def pl_(a,b,n=1):
    global out
    assert out.count(a)==n,(out.count(a),a)
    out=out.replace(a,b)
pl_("function render(){if(ready&&glFK()!==curFont)ensureFont();if(!ready||!W)return;withMotion(()=>{G=compute(W,H,T);if(sigOn()&&SIGG[sigKind()])G=SIGG[sigKind()](G);",
    "function render(){const pl=uwPlay.on();uwLive.pl=pl?1:0;try{render1(pl)}finally{uwLive.pl=0}}\n"
    "function render1(pl){if(ready&&glFK()!==curFont)ensureFont();if(!ready||!W)return;withMotion(()=>{const sg=pl&&sigOn(),key=sg?uwPlay.key():'';if(sg&&uwPlay.still(key))return;G=sg?uwPlay.layout(key):compute(W,H,T);if(sigOn()&&SIGG[sigKind()])G=SIGG[sigKind()](G);"
    "if(sg&&uwPlay.stands()){draw(cx,W,H,dpr);uwPlay.keep(key);uwLive.full();return}")
pl_("GLD.on=GLD.want(G);try{draw(q,W,H,k)}","GLD.on=uwLive.hand()&&GLD.want(G);try{draw(q,W,H,k)}")
pl_("{const t0=performance.now(),gd=GLD.on=uwLive.on()&&GLD.want(G);try{draw(cx,W,H,dpr)}finally{GLD.on=false}uwLive.cost(performance.now()-t0,dpr);if(uwLive.ax||gd)",
    "{const t0=performance.now(),gd=GLD.on=uwLive.hand()&&GLD.want(G),fd=uwLive.on()&&S.kind==='formula'&&!FM.draft&&uwLive.slow(dpr);if(fd)FM.draft=true;try{draw(cx,W,H,dpr)}finally{GLD.on=false;if(fd)FM.draft=false}if(!fd)uwLive.cost(performance.now()-t0,dpr);if(uwLive.ax||gd||fd)")
pl_("on:()=>!!(window.UW_DRAFT||ptr),\n  k(){","pl:0,hand:()=>!api.pl&&!!(window.UW_DRAFT||ptr),on:()=>!!(api.pl||window.UW_DRAFT||ptr),\n  k(){if(api.pl)return uwPlay.k(pp);")
pl_("if(api.on()){refineT=setTimeout(chk,120);return}req()}","if(api.on()||uwPlay.on()){refineT=setTimeout(chk,120);return}req()}")
pl_("if(ts-lastT>(sigOn()?33:45)){","if(ts-lastT>Math.max(sigOn()?33:45,uwPlay.rest())){")
pl_("lastT=ts;render()}anim=requestAnimationFrame(loop)}","lastT=ts;uwPlay.frame(render)}anim=requestAnimationFrame(loop)}")
pl_("const uwLive=(()=>{",open('motion/play.js').read()+"\nconst uwLive=(()=>{")
# the Movements player (mv.js): the same rest, and it says when it plays
pl_("P.raf=requestAnimationFrame(frame);return}const m=cur();const dt=","P.raf=requestAnimationFrame(frame);return}if(P.last&&ts-P.last<Math.max(33,uwPlay.rest())){P.raf=requestAnimationFrame(frame);return}const m=cur();const dt=")
pl_("if(dr)FM.draft=true;try{render()}catch(_){}finally{if(dr)FM.draft=false}","if(dr)FM.draft=true;uwPlay.mv=P.playing&&!recBusy2&&P.q!=='full';try{uwPlay.frame(render)}catch(_){}finally{if(dr)FM.draft=false}")
pl_("P.playing=on;P.held=true;P.last=0;","P.playing=on;if(!on)uwPlay.mv=false;P.held=true;P.last=0;")
pl_("P.playing=false;P.held=false;","P.playing=false;uwPlay.mv=false;P.held=false;",2)
pl_("P.t=m.len;P.playing=false}","P.t=m.len;P.playing=false;uwPlay.mv=false}")
#  4 soft marks (Score) are small layers that are drawn, read back and blurred, 75 of them in Smear: each read waited for the graphics card (97 of 132 ms on
#    Rin's Windows PC). While playing they live in ordinary memory, where reading is free. Only while playing: edges can round differently by a hair.
pl_("const L=mk(bx1-bx0,by1-by0),q=L.getContext('2d');for(const k of ST)","const cpu=!!(window.uwLive&&uwLive.pl||S.kind==='score'&&(window.UW_CPU||window.uwLive&&uwLive.on())),L=mk(bx1-bx0,by1-by0),q=L.getContext('2d',cpu?{willReadFrequently:true}:undefined);for(const k of ST)")
pl_("fn(q);const b=API.blur(L,sig,{raw:1});","fn(q);const b=API.blur(L,sig,{raw:1,cpu});")
pl_("nh=Math.max(1,Math.round(h/2)),n=mk(nw,nh),q=n.getContext('2d');q.imageSmoothingEnabled=true;","nh=Math.max(1,Math.round(h/2)),n=mk(nw,nh),q=n.getContext('2d',opts&&opts.cpu?{willReadFrequently:true}:undefined);q.imageSmoothingEnabled=true;")
#  5 Pause keeps the moment it stopped on, so that moment is drawn once more in full (Flow stood on a kept picture with the quicker Glow).
pl_("function setDrift(on){S.drift=on;","function setDrift(on){const was=S.drift;S.drift=on;if(was&&!on)req();")

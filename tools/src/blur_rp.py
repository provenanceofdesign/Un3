# Glow and diffusion correction (Rin 12-13 2:31 PM, approved): renderer '2026-12-13.diffuse'.
# WebKit (iPhone, iPad, the Mac app) ignores ctx.filter, so every blur(...) in the art silently did nothing on Rin's devices
# while Chrome (where boards are rendered) drew it. New pieces use UWB (blur.js), which never uses ctx.filter, with radii
# measured against the artwork instead of fixed device pixels. Pieces stamped before this keep the exact old code path.
# Run this AFTER km_rp.py / perf_rp.py and the v83 Glow replacement. Module sites (sv2_engine, bu_engine, kr_sky) are edited in place.
RP("function rverAtLeast(v){",open('blur.js').read()+"\nfunction uwDif(){return rverAtLeast('2026-12-13.diffuse')}\nfunction rverAtLeast(v){")
# Flair > Glow: halo sigma = (1+3*amount) * 0.9625% of the artwork's size (sqrt(W*H)); calibrated so a 240x180 board tile
# matches the board previews Rin preferred. Blurred straight from the art through the halving pyramid (no quarter copy).
RP("bx.filter=`blur(${(1+bs*3).toFixed(2)}px)`;bx.drawImage(ctx.canvas,0,0,b.width,b.height);",
   "if(uwDif()){const gb=UWB.blur(ctx.canvas,(1+bs*3)*Math.sqrt(W*H)*.009625*k,{raw:1,live:1});b.width=gb.width;b.height=gb.height;bx.drawImage(gb,0,0)}else{bx.filter=`blur(${(1+bs*3).toFixed(2)}px)`;bx.drawImage(ctx.canvas,0,0,b.width,b.height)}")
# Glyphs: glyph-shaped field mask (0.8 grid cells of softness)
RP("m.scale(1/cw,1/ch);m.filter='blur(0.8px)';","m.scale(1/cw,1/ch);if(!uwDif())m.filter='blur(0.8px)';")
RP("const d=m.getImageData(0,0,cols,rows).data;gm=new Float32Array(cols*rows);","const d=(uwDif()?UWB.blur(mc,.8).getContext('2d'):m).getImageData(0,0,cols,rows).data;gm=new Float32Array(cols*rows);")
# Aurora: curtain glow passes (14 / 3 / 2 px tuned at ~700x525), now scaled with the artwork
RP("function auroraEnd(x,o){const sc=x.getTransform().a||1;",
   "function auroraEnd(x,o){if(uwDif()){const sc=x.getTransform().a||1,rl=UWB.rel(x.canvas.width/sc,x.canvas.height/sc),L=S.auSkyT==='palette'&&relL(hex(PALE().bg))>.4;x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation=L?'source-over':'lighter';x.globalAlpha=L?.75:.9;UWB.img(x,AOC,14*sc*rl);x.globalAlpha=L?.5:.6;UWB.img(x,AOC,3*sc*rl);x.globalAlpha=.35;x.drawImage(AOC,0,0);if(L){x.globalAlpha=.6;x.drawImage(AOC,0,0);x.globalAlpha=.5;UWB.img(x,AOC,2*sc*rl)}x.restore();x.globalAlpha=1;x.globalCompositeOperation='source-over';return}const sc=x.getTransform().a||1;")
# Chart: Bands field (5% of the plot; the old radius ignored pixel density) and Bubbles softening
RP("if(FS==='bands'){f.filter=`blur(${Math.round(Math.min(PW,PH)*.05)}px)`;","if(FS==='bands'){const _bd=uwDif();if(!_bd)f.filter=`blur(${Math.round(Math.min(PW,PH)*.05)}px)`;")
RP("f.globalAlpha=.75;f.stroke()}f.filter='none';f.globalAlpha=1}","f.globalAlpha=.75;f.stroke()}f.filter='none';f.globalAlpha=1;if(_bd){const bb=UWB.blur(fc,Math.min(PW,PH)*.05*sc2);f.save();f.setTransform(1,0,0,1,0,0);f.clearRect(0,0,FW,FH);f.drawImage(bb,0,0);f.restore()}}")
RP("t2x.filter=`blur(${Math.round(6*sc2)}px)`;t2x.drawImage(fc,0,0);","if(uwDif())t2x.drawImage(UWB.blur(fc,6*sc2*UWB.rel(x.canvas.width/sc2,x.canvas.height/sc2)),0,0);else{t2x.filter=`blur(${Math.round(6*sc2)}px)`;t2x.drawImage(fc,0,0)}")
# Secret (Expression) alt layer glow, 12% of the text size
RP("ctx.filter=`blur(${(fs*.12).toFixed(1)}px)`;ctx.globalAlpha=A*.35;ctx.drawImage(oc,0,0,W,H);ctx.filter='none';",
   "ctx.globalAlpha=A*.35;if(uwDif())UWB.img(ctx,oc,fs*.12,0,0,W,H);else{ctx.filter=`blur(${(fs*.12).toFixed(1)}px)`;ctx.drawImage(oc,0,0,W,H);ctx.filter='none'}")

/* Opening bridge (12-21): what the Un³ = ▏ opening needs from the app, read in the app's own scope.
   Previews render offscreen and restore every setting afterwards; startFrom applies a starting point as ONE history step. */
window.__UNO={get S(){return S},PRESETS,KD,randSeed:()=>randSeed(),histLen:()=>hist.length,
 /* for the editor (editor/shell.js) */
 pics:()=>previewsSoon(),fcol:()=>FCOL,colsNow:()=>{const p=PALE();return[...new Set(palCols(p))].slice(0,5).concat(p.bg)},pal:k=>PAL[k]&&[...palCols(PAL[k]).slice(0,5),PAL[k].bg],/* the open piece with one setting changed, drawn by the artwork's own engine at its own size; everything is put back */shot(c,W,H,f){const keep=JSON.stringify(S),g0=G,t0=T;let lk=null;try{lk=lookGet()}catch(_){}try{f(S);S.secret='';S.bloom=0;const k=Math.min(c.width/W,c.height/H),t=document.createElement('canvas');t.width=Math.round(W*k);t.height=Math.round(H*k);G=compute(W,H,0);draw(t.getContext('2d'),W,H,k);const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.filter='none';x.fillStyle=PALE().bg;x.fillRect(0,0,c.width,c.height);x.drawImage(t,(c.width-t.width)>>1,(c.height-t.height)>>1)}catch(e){console.warn('picture',e)}finally{const o=JSON.parse(keep);Object.keys(S).forEach(q=>{if(!(q in o))delete S[q]});Object.assign(S,o);if(lk)try{lookSet(lk)}catch(_){}G=g0;T=t0}},favN:()=>{try{return favs.length}catch(_){return 0}},

 hasWork(){try{return hist.length>1||(Array.isArray(favs)&&favs.length>0)}catch(_){return false}},
 _r(c,prep){const keep=JSON.stringify(S),g0=G,t0=T;let lk=null;try{lk=lookGet()}catch(_){}
  try{prep();S.secret='';window.UW_CPU=1;/* small pictures blur in ordinary memory (play_rp.py, 4) */const x=c.getContext('2d');
   if(S.kind==='glyphs'){const W=c.width,H=c.height;S.cell=Math.max(6,Math.round(S.cell*.8));G=compute(W,H,0);draw(x,W,H,1)}
   else{const W=Math.round(c.width*1.4),H=Math.round(c.height*1.4);G=compute(W,H,0);draw(x,W,H,c.width/W)}try{boostThumb(c)}catch(_){}}
  catch(e){console.warn('opening preview',e)}
  finally{window.UW_CPU=0;const o=JSON.parse(keep);Object.keys(S).forEach(q=>{if(!(q in o))delete S[q]});Object.assign(S,o);if(lk)try{lookSet(lk)}catch(_){}G=g0;T=t0}},
 thumb(k,c,seed){const P=PRESETS[k];this._r(c,()=>{presetApply(k);S.kind=P.kind||'glyphs';if(!('mono' in P))S.mono=false;S.seed=seed||S.seed})},
 cur(c){this._r(c,()=>{})},
 startFrom(k,seed){const P=PRESETS[k];if(!P)return false;try{tmSave()}catch(_){}presetApply(k);S.kind=P.kind||'glyphs';S.preset=k;if(!('mono' in P))S.mono=false;S.seed=seed||randSeed();T=0;
  sync();req();try{record()}catch(_){}if(document.body.classList.contains('ph2'))try{shSet('')}catch(_){}return true}};

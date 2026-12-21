/* Opening bridge (12-21): what the Un³ = ▏ opening needs from the app, read in the app's own scope.
   Previews render offscreen and restore every setting afterwards; startFrom applies a starting point as ONE history step. */
window.__UNO={get S(){return S},PRESETS,KD,randSeed:()=>randSeed(),histLen:()=>hist.length,
 hasWork(){try{return hist.length>1||(Array.isArray(favs)&&favs.length>0)}catch(_){return false}},
 _r(c,prep){const keep=JSON.stringify(S),g0=G,t0=T;let lk=null;try{lk=lookGet()}catch(_){}
  try{prep();S.secret='';const x=c.getContext('2d');
   if(S.kind==='glyphs'){const W=c.width,H=c.height;S.cell=Math.max(6,Math.round(S.cell*.8));G=compute(W,H,0);draw(x,W,H,1)}
   else{const W=Math.round(c.width*1.4),H=Math.round(c.height*1.4);G=compute(W,H,0);draw(x,W,H,c.width/W)}try{boostThumb(c)}catch(_){}}
  catch(e){console.warn('opening preview',e)}
  finally{const o=JSON.parse(keep);Object.keys(S).forEach(q=>{if(!(q in o))delete S[q]});Object.assign(S,o);if(lk)try{lookSet(lk)}catch(_){}G=g0;T=t0}},
 thumb(k,c,seed){const P=PRESETS[k];this._r(c,()=>{presetApply(k);S.kind=P.kind||'glyphs';if(!('mono' in P))S.mono=false;S.seed=seed||S.seed})},
 cur(c){this._r(c,()=>{})},
 startFrom(k,seed){const P=PRESETS[k];if(!P)return false;try{tmSave()}catch(_){}presetApply(k);S.kind=P.kind||'glyphs';S.preset=k;if(!('mono' in P))S.mono=false;S.seed=seed||randSeed();T=0;
  sync();req();try{record()}catch(_){}if(document.body.classList.contains('ph2'))try{shSet('')}catch(_){}return true}};

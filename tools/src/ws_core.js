/* ===== Workspace core (v125 redesign): actions the workspace layer (mobile/ws.js) needs from the app's own scope.
   Every action here is exactly one step in History. ===== */
window.__WS=(()=>{const copy=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
 const one=f=>{window.__noRec=(window.__noRec||0)+1;try{f()}finally{window.__noRec--}try{save()}catch(_){}sync();req();try{record()}catch(_){}};
 const kinds=k=>Object.keys(PRESETS).filter(p=>(PRESETS[p].kind||'glyphs')===k);
 let held=null;const tmpPal=()=>Object.fromEntries(Object.entries(PAL).filter(([k,v])=>k.startsWith('__')||v&&v.temp));
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 return{get S(){return S},get G(){return G},KD,PRESETS,seed:()=>S.seed,
  /* Randomize one section: the medium's own randomizer runs, then every setting this section does not show goes back to what it was */
  section(keys,roll,also){const K=new Set(keys),b=copy(S);one(()=>{for(let i=0;i<4;i++){try{diceMod('marks')}catch(e){console.warn(e)}try{diceMod('layout')}catch(e){console.warn(e)}
    for(const k of new Set([...Object.keys(b),...Object.keys(S)]))if(!K.has(k)){if(k in b)S[k]=copy(b[k]);else delete S[k]}
    if(keys.some(k=>JSON.stringify(S[k])!==JSON.stringify(b[k]))){if(also)also();S.preset='';S.rver=RVER;return}}
    if(roll){roll();if(keys.some(k=>JSON.stringify(S[k])!==JSON.stringify(b[k]))){S.preset='';S.rver=RVER}}})},
  /* looking at other mediums and starting points is a transaction. While it is open nothing reaches History or storage (record() and save() wait),
     so a full History loses nothing. keep: one step. Otherwise everything the look touched goes back: settings, seed, each medium's memory, temporary palettes, play state */
  look(){if(held)return;if(recT||window.uwRecPend){clearTimeout(recT);record();recT=0;window.uwRecPend=0}try{window.__thNow&&window.__thNow()}catch(_){}
   held={S:copy(S),M:copy(TMEM),P:copy(tmpPal()),T,PH,n:window.__sur};window.__uwHold=1},
  lookEnd(keep){if(!held)return;const h=held;held=null;clearTimeout(recT);recT=0;window.uwRecPend=0;window.__uwHold=0;
   if(keep){try{UWStore.lsSet('glyphloom-typemem',JSON.stringify(TMEM))}catch(_){}record();return}
   const play=!!S.drift;for(const k of Object.keys(S))delete S[k];Object.assign(S,copy(h.S));TMEM=h.M;for(const k in tmpPal())delete PAL[k];Object.assign(PAL,h.P);T=h.T;PH=h.PH;window.__sur=h.n;
   const r0=restoring;restoring=true;try{if(play!==!!S.drift)setDrift(!!S.drift);sync()}finally{restoring=r0}req();save();histUI()},
  commit(){req();try{record()}catch(_){}},
  tab(k){diceMod(k)},
  /* same settings, drawn again */
  version(){one(()=>{S.seed=randSeed();T=0})},
  /* another artwork in this medium: one of its starting points, new seed, new colours and finish */
  piece(){const kd=S.kind;one(()=>{const L=kinds(kd).filter(p=>p!==S.preset);if(L.length)presetApply(pick(L));S.kind=kd;S.seed=randSeed();T=0;try{diceMod('colour',true)}catch(_){}try{diceMod('effects',true)}catch(_){}})},
  /* another medium */
  medium(){one(()=>surpriseAll())}}})();

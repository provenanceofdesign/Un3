/* ===== Workspace core (v125 redesign): actions the workspace layer (mobile/ws.js) needs from the app's own scope.
   Every action here is exactly one step in History. ===== */
window.__WS=(()=>{const copy=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
 const one=f=>{window.__noRec=(window.__noRec||0)+1;try{f()}finally{window.__noRec--}try{save()}catch(_){}sync();req();try{record()}catch(_){}};
 const kinds=k=>Object.keys(PRESETS).filter(p=>(PRESETS[p].kind||'glyphs')===k);
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 return{get S(){return S},get G(){return G},KD,PRESETS,seed:()=>S.seed,
  /* Randomize one section: the medium's own randomizer runs, then every setting this section does not show goes back to what it was */
  section(keys,roll,also){const K=new Set(keys),b=copy(S);one(()=>{for(let i=0;i<4;i++){try{diceMod('marks')}catch(e){console.warn(e)}try{diceMod('layout')}catch(e){console.warn(e)}
    for(const k of new Set([...Object.keys(b),...Object.keys(S)]))if(!K.has(k)){if(k in b)S[k]=copy(b[k]);else delete S[k]}
    if(keys.some(k=>JSON.stringify(S[k])!==JSON.stringify(b[k]))){if(also)also();S.preset='';S.rver=RVER;return}}
    if(roll){roll();if(keys.some(k=>JSON.stringify(S[k])!==JSON.stringify(b[k]))){S.preset='';S.rver=RVER}}})},
  commit(){req();try{record()}catch(_){}},
  tab(k){diceMod(k)},
  /* same settings, drawn again */
  version(){one(()=>{S.seed=randSeed();T=0})},
  /* another artwork in this medium: one of its starting points, new seed, new colours and finish */
  piece(){const kd=S.kind;one(()=>{const L=kinds(kd).filter(p=>p!==S.preset);if(L.length)presetApply(pick(L));S.kind=kd;S.seed=randSeed();T=0;try{diceMod('colour',true)}catch(_){}try{diceMod('effects',true)}catch(_){}})},
  /* another medium */
  medium(){one(()=>surpriseAll())}}})();

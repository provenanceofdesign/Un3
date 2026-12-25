/* ===== Workspace core (v125 redesign): actions the workspace layer (mobile/ws.js) needs from the app's own scope.
   Every action here is exactly one step in History. ===== */
window.__WS=(()=>{const copy=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
 const one=f=>{window.__noRec=(window.__noRec||0)+1;try{f()}finally{window.__noRec--}try{save()}catch(_){}sync();req();try{record()}catch(_){}};
 const kinds=k=>Object.keys(PRESETS).filter(p=>(PRESETS[p].kind||'glyphs')===k);
 let held=null;const tmpPal=()=>Object.fromEntries(Object.entries(PAL).filter(([k,v])=>k.startsWith('__')||v&&v.temp));
 /* the open medium's rows, brought up to date now instead of at its next pause */
 const rows=()=>{const f=window[{score:'__svRefresh',formula:'__fmRefresh',burst:'__buRefresh',glyphs:'__glRefresh'}[S.kind]||'__krRefresh'];try{f&&f()}catch(e){console.warn(e)}};
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 /* Surprise me never hands over an empty picture: a roll with next to nothing to see (colours that match their ground) is rolled again, at most five times, and the clearest one is kept.
    PAL's temporary palettes and the medium memory belong to a roll, so they are kept with it */
 const visible=(roll,fresh/* the randomizer reads the controls, so they have to show the piece it starts from */,ok/* a second rule: the roll has to show */)=>{const from=copy(S),put=o=>{for(const k of Object.keys(S))delete S[k];Object.assign(S,copy(o))};let best=null;for(let i=0;i<6;i++){if(i)put(from);if(fresh){sync();rows()/* now, not at their next pause: a roll must not press a choice this piece no longer has */}roll();let v=1,m=true;try{v=__VARY.seen(S);if(ok)m=ok()}catch(e){console.warn(e)}const q=(v>=.003?1:0)+(m?.5:0)+Math.min(v,.4);if(!best||q>best.q)best={q,m,S:copy(S),P:copy(tmpPal())};if(v>=.003&&m)return true}
  put(best.S);for(const k in tmpPal())delete PAL[k];Object.assign(PAL,best.P);return best.m};
 return{get S(){return S},get G(){return G},KD,PRESETS,seed:()=>S.seed,
  /* Randomize one section: the medium's own randomizer runs, then every setting this section does not show goes back to what it was */
  section(keys,roll,also){let still=false;const K=new Set(keys),b=copy(S);for(const q of window.__krOff?__krOff():[])K.delete(q);one(()=>{const shown=visible(()=>{for(let i=0;i<4;i++){try{diceMod('marks')}catch(e){console.warn(e)}try{diceMod('layout')}catch(e){console.warn(e)}
    for(const k of new Set([...Object.keys(b),...Object.keys(S)]))if(!K.has(k)){if(k in b)S[k]=copy(b[k]);else delete S[k]}
    if(keys.some(k=>JSON.stringify(S[k])!==JSON.stringify(b[k]))){if(also)also();S.preset='';S.rver=RVER;return}}
    if(roll){roll();if(keys.some(k=>JSON.stringify(S[k])!==JSON.stringify(b[k]))){S.preset='';S.rver=RVER}}},true,()=>!__VARY.same(b,S));
    /* six rolls and still the same picture: this part has no say in it right now (Layers of a Voronoi, Heights of an Abstract city). Nothing is changed, and the person is told */
    if(!shown){still=true;for(const k of Object.keys(S))delete S[k];Object.assign(S,copy(b))}});if(still)try{window.dispatchEvent(new CustomEvent('uw:nothingrandom',{detail:'part'}))}catch(_){}},
  /* looking at other mediums and starting points is a transaction. While it is open nothing reaches History or storage (record() and save() wait),
     so a full History loses nothing. keep: one step. Otherwise everything the look touched goes back: settings, seed, each medium's memory, temporary palettes, play state */
  look(){if(held)return;if(recT||window.uwRecPend){clearTimeout(recT);record();recT=0;window.uwRecPend=0}try{window.__thNow&&window.__thNow()}catch(_){}
   held={S:copy(S),M:copy(TMEM),P:copy(tmpPal()),T,PH,n:window.__sur};window.__uwHold=1},
  lookEnd(keep){if(!held)return;const h=held;held=null;clearTimeout(recT);recT=0;window.uwRecPend=0;window.__uwHold=0;
   if(keep){try{UWStore.lsSet('glyphloom-typemem',JSON.stringify(TMEM))}catch(_){}record();return}
   const play=!!S.drift;for(const k of Object.keys(S))delete S[k];Object.assign(S,copy(h.S));TMEM=h.M;for(const k in tmpPal())delete PAL[k];Object.assign(PAL,h.P);T=h.T;PH=h.PH;window.__sur=h.n;
   const r0=restoring;restoring=true;try{if(play!==!!S.drift)setDrift(!!S.drift);sync()}finally{restoring=r0}req();save();histUI()},
  /* a whole state in one step (Try things) */
  apply(st){one(()=>{for(const k of Object.keys(S))if(!(k in st))delete S[k];Object.assign(S,copy(st));if(S.palette==='__w')try{pwBuild()}catch(_){}})},
  /* what the piece would be if...: the controls themselves are asked, one change after another, and everything goes back before the next frame is drawn.
     f(take) makes changes and calls take() for each state it wants. No render, no History, no storage */
  rows,/* the open medium's controls, brought up to date now */
  probe(f){if(held)return[];const h={S:copy(S),M:copy(TMEM),P:copy(tmpPal()),T,PH},out=[],w0=window.__uwHold,back=()=>{for(const k of Object.keys(S))delete S[k];Object.assign(S,copy(h.S));rows()/* the controls answer the next question from the piece as it is, not from the last question */};window.__uwHold=1;window.__uwQuiet=1;window.__noRec=(window.__noRec||0)+1;const r0=restoring;
   window.__uwMute=1/* rulers and small pictures wait until the questions are over */;try{f((x)=>{out.push({state:copy(S),...x});back()},back)}catch(e){console.warn('probe',e)}
   finally{window.__uwMute=0;back();TMEM=h.M;for(const k in tmpPal())delete PAL[k];Object.assign(PAL,h.P);T=h.T;PH=h.PH;restoring=true;try{sync();rows()}finally{restoring=r0}clearTimeout(recT);recT=0;window.uwRecPend=0;window.__noRec--;window.__uwHold=w0;window.__uwQuiet=0}return out},
  now:()=>copy(S),newSeed:()=>randSeed(),PAL,pal(k){pickMood(k)},palNow:()=>S.palette==='__w'||S.palette==='__e'?S.pwBase:S.palette,
  commit(){req();try{record()}catch(_){}},
  tab(k){one(()=>visible(()=>diceMod(k),true))},
  /* same settings, drawn again. Some patterns and equations have nothing random in them (Misprint, Smoke): then there is no new version, no step in History, and the person is told.
     false = nothing to draw again */
  version(){const now=copy(S),next={...copy(S),seed:randSeed()};let same=false;try{same=__VARY.same(now,next)}catch(e){console.warn(e)}
   if(same){try{window.dispatchEvent(new CustomEvent('uw:nothingrandom'))}catch(_){}return false}one(()=>{S.seed=next.seed;T=0});return true},
  /* another artwork in this medium: one of its starting points, new seed, new colours and finish */
  piece(){const kd=S.kind,was=S.preset;one(()=>visible(()=>{const L=kinds(kd).filter(p=>p!==was);if(L.length)presetApply(pick(L));S.kind=kd;S.seed=randSeed();T=0;try{diceMod('colour',true)}catch(_){}try{diceMod('effects',true)}catch(_){}}))},
  /* another medium */
  medium(){one(()=>visible(()=>surpriseAll()))}}})();

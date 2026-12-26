/* ===== Workspace core (v125 redesign): actions the workspace layer (mobile/ws.js) needs from the app's own scope.
   Every action here is exactly one step in History. ===== */
window.__WS=(()=>{const copy=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
 const one=f=>{window.__noRec=(window.__noRec||0)+1;try{f()}finally{window.__noRec--}try{save()}catch(_){}sync();req();try{record()}catch(_){}};
 const kinds=k=>Object.keys(PRESETS).filter(p=>(PRESETS[p].kind||'glyphs')===k);
 let held=null;const tmpPal=()=>Object.fromEntries(Object.entries(PAL).filter(([k,v])=>k.startsWith('__')||v&&v.temp));
 /* the open medium's rows, brought up to date now instead of at its next pause */
 const rows=()=>{const f=window[{score:'__svRefresh',formula:'__fmRefresh',burst:'__buRefresh',glyphs:'__glRefresh'}[S.kind]||'__krRefresh'];try{f&&f()}catch(e){console.warn(e)}};
 let chK='',chV=true;let kindDeck=[];const pick=a=>a[Math.floor(Math.random()*a.length)];
 /* Surprise me never hands over an empty picture: a roll with next to nothing to see (colours that match their ground) is rolled again, at most five times, and the clearest one is kept.
    PAL's temporary palettes and the medium memory belong to a roll, so they are kept with it */
 let lastLook=null;const visible=(roll,fresh/* the randomizer reads the controls, so they have to show the piece it starts from */,ok/* a second rule a roll has to pass, asked with its look */)=>{const from=copy(S),put=o=>{for(const k of Object.keys(S))delete S[k];Object.assign(S,copy(o))};let best=null,i=0;for(;i<6;i++){if(i)put(from);if(fresh){sync();rows()/* now, not at their next pause: a roll must not press a choice this piece no longer has */}roll();let v=1,m=true;try{const L=lastLook=__VARY.look(S);v=L.seen;if(ok)m=ok(L)}catch(e){console.warn(e)}const q=(v>=.003?1:0)+(m?.5:0)+Math.min(v,.4);if(!best||q>best.q)best={q,i,L:lastLook,S:copy(S),P:copy(tmpPal())};if(v>=.003&&m)break}
  if(best.i!==i&&i>=6){lastLook=best.L;put(best.S);for(const k in tmpPal())delete PAL[k];Object.assign(PAL,best.P)}
  return best.q};
 /* the last pictures Surprise gave, by shape only: where the marks are, without their colours. A roll that lands on one of them again is rolled again */
 const past=[];const fresher=L=>!past.some(q=>q.kd===S.kind&&__VARY.alike(q.sig,L.sig));const keepLook=()=>{try{if(lastLook)past.push({kd:S.kind,sig:lastLook.sig});if(past.length>8)past.shift()}catch(_){}};
 /* A surprise stays in the family of its starting point. Who made the starting point can say how it may move (UW_FAM: ordinary settings, near its own);
    otherwise the medium's own randomizers propose, numbers go about a third of the way there and one to three choices change.
    What makes a starting point recognisable never moves: its script and face, its notation, its layout or axes, its equation */
 const IDENT=/^(kind|seed|palette|pw|mono|bloom|sparks|contours|fx|cm|cOpa|cBg|font|scripts|mix|mask|gBig|gPut|secret|s[A-Z]|move|amt|drift|speed|preset|rver|lex|svSys|svNot|svForm|dgLay|chCoord|chRel|fmSys|fmP$|fmD|fmPts|fmEv|fmM|fmBlend|bxPat|bxP$|bxForm|bxF|bxMod|bxRng|cyTone)/;
 /* choices that empty a frame or leave the medium's own subject. Only a person, a starting point or Randomize picks them */
 const FAR={cyArr:'scattered',cyLay:'abstract'};
 const family=p=>{const f=window.UW_FAM&&UW_FAM[p];if(f){try{Object.assign(S,copy(f(Math.random)));return}catch(e){console.warn('family',p,e)}}
  const b=copy(S);sync();for(const t of ['marks','layout'])try{diceMod(t,true)}catch(e){console.warn(e)}const d=copy(S),N=JSON.stringify,opt=[];
  for(const k of new Set([...Object.keys(b),...Object.keys(d)])){if(N(b[k])===N(d[k]))continue;const x=b[k],y=d[k];if(!IDENT.test(k)&&FAR[k]!==y){if(typeof x==='number'&&typeof y==='number'){const v=x+(y-x)*(.2+Math.random()*.3);S[k]=Number.isInteger(x)&&Number.isInteger(y)&&Math.abs(y-x)>=2?Math.round(v):+v.toFixed(3);continue}opt.push(k)}if(k in b)S[k]=copy(x);else delete S[k]}
  const n=1+(Math.random()<.5)+(Math.random()<.25);for(let i=0;i<n&&opt.length;i++){const k=opt.splice(Math.floor(Math.random()*opt.length),1)[0];if(k in d)S[k]=copy(d[k]);else delete S[k]}
  S.rver=RVER};
 /* about half the time the composition comes from somewhere else in the medium (UW_CROSS, family_bfc.js) */
 const cross=(kd,p)=>{const g=window.UW_FIRM&&UW_FIRM[kd];if(g)try{Object.assign(S,g(S,Math.random))}catch(e){console.warn('firm',e)}const f=window.UW_CROSS&&UW_CROSS[kd];if(!f||Math.random()<.45)return;try{Object.assign(S,copy(f(Math.random,p)));S.rver=RVER;if(g)Object.assign(S,g(S,Math.random))}catch(e){console.warn('cross',p,e)}S.preset=''};
 /* a surprise should also be worth looking at: lines too faint to follow, or so many that they close into one flat patch, are rolled again */
 const clear=L=>S.kind==='chart'?L.strong>=.02:S.kind!=='formula'||L.seen>=.02&&(FM.state(FM.cfg()).D.geo!=='curve'||L.blot<.4),good=L=>fresher(L)&&clear(L);
 const LOOKS=['palette','pw','pwBase','pwHue','pwWarm','pwViv','pwCon','mono','contrast','bloom','sparks','contours','secret','font'];
 const finish=()=>{for(const t of ['colour','effects'])try{diceMod(t,true)}catch(_){}/* where Glow thins the ink (glowOf, tone.js) a surprise mostly leaves it off, and never goes far. Randomize in Flair stays as wide as it was */if(!glowOf(S.kind,S.palette))S.bloom=Math.random()<.75?0:Math.min(+S.bloom||0,.25)};
 /* Surprise deals a medium's starting points like cards: each one once, in a mixed order, before any comes back */
 const deck={},last={};const deal=(kd,was)=>{was=was||last[kd];let L=(deck[kd]||[]).filter(p=>p!==was&&PRESETS[p]);if(!L.length)L=kinds(kd).filter(p=>p!==was);const p=pick(L);if(p){deck[kd]=L.filter(q=>q!==p);last[kd]=p}return p};
 return{get S(){return S},get G(){return G},KD,PRESETS,seed:()=>S.seed,
  /* Randomize one section: the medium's own randomizer runs, then every setting this section does not show goes back to what it was */
  section(keys,roll,also){let sig0=null;try{sig0=__VARY.look(S).px}catch(_){}const was=copy(S);let still=false;
   /* a roll counts when a person could see it: a few pixels a shade apart are the same picture (vary.js, same) */
   const shown=new WeakSet(),moved=L=>{if(!sig0)return true;if(L.px===sig0)return false;try{if(__VARY.same(was,S))return false}catch(e){console.warn(e)}shown.add(L);return true};
   const K=new Set(keys),b=copy(S);for(const q of window.__krOff?__krOff():[])K.delete(q);one(()=>{visible(()=>{for(let i=0;i<4;i++){try{diceMod('marks')}catch(e){console.warn(e)}try{diceMod('layout')}catch(e){console.warn(e)}
    for(const k of new Set([...Object.keys(b),...Object.keys(S)]))if(!K.has(k)){if(k in b)S[k]=copy(b[k]);else delete S[k]}
    if(keys.some(k=>JSON.stringify(S[k])!==JSON.stringify(b[k]))){if(also)also();S.preset='';S.rver=RVER;return}}
    if(roll){roll();if(keys.some(k=>JSON.stringify(S[k])!==JSON.stringify(b[k]))){S.preset='';S.rver=RVER}}},true,moved);
    /* six rolls and still the same picture: this part has no say in it right now (Layers of a Voronoi, Heights of an Abstract city). Nothing is changed, and the person is told */
    if(sig0&&lastLook&&!shown.has(lastLook)){still=true;for(const k of Object.keys(S))delete S[k];Object.assign(S,was)}});if(still)try{window.dispatchEvent(new CustomEvent('uw:nothingrandom',{detail:'part'}))}catch(_){}},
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
  /* would a new seed change this picture? Asked by the menu and the seed line, so "Draw it again" can say no before it is pressed. Remembered per piece.
     To undo the greying: return true here */
  chance(){const {seed,preset,...v}=S,k=JSON.stringify(v)+__VARY.frame();if(k!==chK){chK=k;try{chV=!__VARY.same(copy(S),{...copy(S),seed:randSeed()})}catch(_){chV=true}}return chV},
  /* one part of the piece draws again and the rest stays: 'place' keeps the marks, 'marks' keeps where they are, 'colour' keeps both (Glyphs and Score) */
  part(q){if(q==='colour'){one(()=>{const l0=__VARY.look(S).px;visible(()=>{const k=S.sparks,ct=S.contrast,p=palBase();diceMod('colour',true);glowFit(p,palBase());S.sparks=k;S.contrast=ct/* contrast picks letters by their tone, and accents take a letter's place, so they are part of the marks */},false,L=>L.px!==l0)});return}
   const p=Array.isArray(S.sdPin)&&S.sdPin[0]===S.seed?S.sdPin.slice():[S.seed,'','',2/* the marks themselves are kept, see recast in sv2_engine.js and glCast in gl_ui.js */],from=copy(S),l0=__VARY.look(S).px;
   one(()=>{visible(()=>{const n=p.slice();n[q==='place'?1:2]=randSeed();S.sdPin=n;T=0},false,L=>L.px!==l0);if(lastLook&&lastLook.px===l0){for(const k of Object.keys(S))delete S[k];Object.assign(S,from);try{window.dispatchEvent(new CustomEvent('uw:nothingrandom'))}catch(_){}}})},
  /* where that promise has a limit, the menu says so in one line */
  stays:()=>S.kind&&S.kind!=='glyphs'?'':S.mask==='glyph'?(+S.gGiN>1?'The giant letters stay the same letters.':'The giant letter stays as it is.'):S.gGrid==='radial'?'Around a centre, a few letters can repeat or hide.':+S.contours>0?'Contour lines move with the placement.':'',
  /* another artwork in this medium: one of its starting points, new seed, new colours and finish */
  piece(){const kd=S.kind,was=S.preset;one(()=>visible(()=>{const p=deal(kd,was);if(p){presetApply(p);S.kind=kd;family(p);cross(kd,p)}S.seed=randSeed();T=0;finish()},false,good));keepLook()},
  /* a variation: the piece as it is, composed a little differently. Its colours, its kind of picture and everything you wrote stay */
  vary(){const kd=S.kind,p=S.preset&&PRESETS[S.preset]&&(PRESETS[S.preset].kind||'glyphs')===kd?S.preset:'',from=copy(S);let sig=null;try{sig=__VARY.look(S).sig}catch(_){}
   one(()=>visible(()=>{const f=window.UW_ALIKE&&UW_ALIKE[kd];if(p&&window.UW_FAM&&UW_FAM[p])family(p);else if(f){const o=f(copy(S));for(const k of Object.keys(S))delete S[k];Object.assign(S,o)}else family('');for(const k of LOOKS)if(k in from)S[k]=copy(from[k]);else delete S[k];S.preset='';S.seed=randSeed();T=0;S.rver=RVER},false,L=>!sig||!__VARY.alike(sig,L.sig)));keepLook()},
  /* another medium: each one once before any comes back, then one of its starting points as above */
  medium(){one(()=>visible(()=>{window.__sur=1;let L=kindDeck.filter(k=>k!==S.kind);if(!L.length)L=[...new Set(Object.values(PRESETS).map(p=>p.kind||'glyphs'))].filter(k=>k!==S.kind);const kd=pick(L);kindDeck=L.filter(k=>k!==kd);tmSave();const p=deal(kd);presetApply(p);S.kind=kd;family(p);cross(kd,p);S.seed=randSeed();T=0;finish()},false,good));keepLook()}}})();

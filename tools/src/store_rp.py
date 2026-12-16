# Stabilization 2026-12-16: every write path goes through UWStore (store.js) and reports real success or failure.
# Collection, palettes, Colourways and undo history live in IndexedDB (schema 1); small settings stay in localStorage.
def SR(a,b,n=1):
    global src
    assert src.count(a)==n,('store_rp: expected %d, found %d: '%(n,src.count(a)))+a[:90]
    src=src.replace(a,b)

# ---- undo history: one stored record per step, loaded after startup --------------------------------------------
SR("try{const h=JSON.parse(localStorage.getItem(HK)||'null');if(h&&Array.isArray(h.hist)){hist=h.hist.filter(x=>x&&x.seed);hi=Math.min(hist.length-1,Math.max(-1,h.hi|0))}}catch(e){}",
   "let HQ=[],hReady=false;/* HQ[i] = storage key of step i. History arrives from UWStore after startup (uwHydrate) */")
SR("const HMK='glyphloom-histmeta';let HM=[];try{HM=JSON.parse(localStorage.getItem(HMK)||'[]')}catch(e){HM=[]}","let HM=[];")
SR("const hmSave=()=>{try{localStorage.setItem(HMK,JSON.stringify(HM))}catch(e){for(let i=0;i<HM.length-30;i++)delete HM[i].th;try{localStorage.setItem(HMK,JSON.stringify(HM))}catch(_){}}};",
   "const hEnt=i=>{const m=HM[i]||{},e={q:HQ[i],s:hist[i],t:m.t||0,pq:m.p>=0&&HQ[m.p]!==undefined?HQ[m.p]:-1};if(m.pr)e.pr=m.pr;if(m.sur)e.sur=1;if(m.star)e.star=true;if(m.th)e.th=m.th;return e};\n"
   "const hmSave=(...ix)=>{if(!hReady)return;const E=ix.filter(i=>i>=0&&i<hist.length&&HQ[i]!==undefined).map(hEnt);if(E.length)UWStore.hist.put(E)};\n"
   "const hHi=()=>{if(hReady)UWStore.hist.hi(hi>=0&&HQ[hi]!==undefined?HQ[hi]:-1)};")
SR("hist.push(cur);HM.push({t:Date.now(),p:par,pr:S.preset||'',sur:window.__sur?1:0});window.__sur=0;if(hist.length>300){const k=hist.length-300;hist=hist.slice(k);HM=HM.slice(k).map(m=>({...m,p:m.p-k<0?-1:m.p-k}))}hi=hist.length-1;",
   "hist.push(cur);HM.push({t:Date.now(),p:par,pr:S.preset||'',sur:window.__sur?1:0});HQ.push(UWStore.hist.nextQ());window.__sur=0;let cut=false;if(hist.length>300){const k=hist.length-300;hist=hist.slice(k);HQ=HQ.slice(k);HM=HM.slice(k).map(m=>({...m,p:m.p-k<0?-1:m.p-k}));cut=true}hi=hist.length-1;if(hReady){UWStore.hist.put([hEnt(hi)],HQ[hi]);if(cut)UWStore.hist.trim(HQ[0],null)}")
SR("HM[idx].th=t.toDataURL('image/jpeg',.6);for(let i=0;i<HM.length-80;i++)delete HM[i].th;hmSave();",
   "HM[idx].th=t.toDataURL('image/jpeg',.6);{const lost=[];for(let i=0;i<HM.length-80;i++)if(HM[i].th){delete HM[i].th;lost.push(i)}hmSave(idx,...lost)}")
SR("},700)}hmSave();\n try{localStorage.setItem(HK,JSON.stringify({hist,hi}))}catch(e){}histUI()}","},700)}histUI()}")
SR("finally{restoring=false}save();\n try{localStorage.setItem(HK,JSON.stringify({hist,hi}))}catch(e){}histUI()}","finally{restoring=false}save();hHi();histUI()}")
SR("finally{restoring=false}save();try{localStorage.setItem(HK,JSON.stringify({hist,hi}))}catch(e){}histUI()}","finally{restoring=false}save();hHi();histUI()}")
SR("HM[i].star=!HM[i].star;hmSave();","HM[i].star=!HM[i].star;hmSave(i);")

# ---- Collection: one stored record per piece, success only after a confirmed write ------------------------------
SR("function lsLoad(){try{return JSON.parse(localStorage.getItem(LS)||'[]')}catch(e){return[]}}\nfunction lsSave(){try{localStorage.setItem(LS,JSON.stringify(favs))}catch(e){}}",
   "/* what to say when a save did not happen (shown by store_ui.js; never silent) */\n"
   "function uwSaveFail(what,e){const c=(e&&e.code)||'failed';try{window.dispatchEvent(new CustomEvent('uw:savefail',{detail:{what,code:c}}))}catch(_){}}\n"
   "async function delFav(f){try{await UWStore.del('pieces',f.id);return true}catch(e){if(!favs.includes(f)){favs.push(f);favs.sort((a,b)=>(b.created||0)-(a.created||0));renderFavs()}uwSaveFail('remove',e);return false}}\n"
   "/* keep a stored collection equal to the app's list: add or update what changed, remove what is gone */\n"
   "async function uwSync(name,arr,quiet,keepMissing){if(!uwReady)return false;const fail=(w,e)=>{if(!quiet)uwSaveFail(w,e)};const st=UWStore.state[name],have=new Map(st.map(r=>[r.id,r])),ids=new Set(arr.map(r=>r.id));let ok=true;\n"
   " for(const r of arr){const h=have.get(r.id);if(!h||UWStore._sumOf(h)!==UWStore._sumOf(r)){try{await UWStore.put(name,r)}catch(e){ok=false;fail(name==='palettes'?'palette':'colourway',e)}}}\n"
   " if(!keepMissing)for(const r of st.slice())if(!ids.has(r.id)){try{await UWStore.del(name,r.id)}catch(e){ok=false;fail('remove',e)}}\n"
   " return ok}\n"
   "let uwReady=false;")
SR("async function writeFav(f){if(favLocal){lsSave();return true}try{",
   "async function writeFav(f){if(favLocal){try{await UWStore.put('pieces',f);return true}catch(e){uwSaveFail('piece',e);return false}}try{")
SR("window.__undoSave=async()=>{favs=favs.filter(x=>x!==f);renderFavs();if(favLocal)lsSave();else try{await favCol.doc(f.id).delete()}catch(e){}};if(await writeFav(f)){toast('Added to Collection');try{uwIconPush()}catch(e){}}else{favs=favs.filter(x=>x!==f);renderFavs()}};",
   "window.__undoSave=async()=>{favs=favs.filter(x=>x!==f);renderFavs();await delFav(f)};const ok=await writeFav(f);if(ok){toast('Added to Collection');try{uwIconPush()}catch(e){}try{UWStore.persist()}catch(e){}}else{favs=favs.filter(x=>x!==f);renderFavs()}try{window.dispatchEvent(new CustomEvent('uw:collect',{detail:{ok,id:f.id}}))}catch(_){}};")
SR("if(xb){favs=favs.filter(x=>x!==f);renderFavs();if(favLocal)lsSave();else try{await favCol.doc(f.id).delete()}catch(err){toast('Could not delete')}return}",
   "if(xb){favs=favs.filter(x=>x!==f);renderFavs();await delFav(f);return}")
# the Claude-artifact cloud sync never runs in the app and would delete the local Collection copy if it did: removed
_a=src.index("favs=lsLoad();renderFavs();$('favState').textContent='Saved on this device';");_b=src.index("document.body.classList.remove('simple');",_a)
assert "claude.use('db')" in src[_a:_b] and src.count("claude.use('db')")==1
src=src[:_a]+("favs=[];renderFavs();$('favState').textContent='Saved on this device';\n"
 "/* ---------- storage arrives (UWStore.ready): Collection, palettes and history fill in ---------- */\n"
 "function uwHydrate(st){\n"
 " {const pre=favs;favs=st.pieces.slice();for(const f of pre)if(!favs.some(x=>x.id===f.id))favs.unshift(f);renderFavs()}\n"
 " {const ids=new Set(st.palettes.map(d=>d.id)),extra=pals.filter(d=>!ids.has(d.id)&&!((st.tombstones.palettes||{})[d.id]));was=pals.map(d=>d.id).join();pals=[...extra,...st.palettes.filter(d=>d&&d.id&&palOk(d.pal))].sort((a,b)=>(b.created||0)-(a.created||0));uwReady=true;\n"
 "  /* no sync() here unless a palette really came back: startup must not write settings or add an undo step on its own */\n"
 "  try{pals.forEach(regPal);if(pals.map(d=>d.id).join()!==was){UWStore.lsSet(PLS,JSON.stringify(pals));try{renderPals()}catch(_){}}if(extra.length)uwSync('palettes',pals,false,true);\n"
 "   if(window.__uwWantPal&&PAL[window.__uwWantPal]&&S.palette==='ember'&&hist.length<2){S.palette=window.__uwWantPal;sync();req()}}catch(e){console.error(e)}}\n"
 " {const L=st.history.entries,qi=new Map(L.map((e,i)=>[e.q,i])),n0=L.length,lhi=qi.has(st.history.hiQ)?qi.get(st.history.hiQ):n0-1;\n"
 "  const sh=hist,sm=HM,shi=hi;let nh=L.map(e=>e.s),nm=L.map(e=>{const m={t:e.t||0,p:qi.has(e.pq)?qi.get(e.pq):-1};if(e.pr)m.pr=e.pr;if(e.sur)m.sur=1;if(e.star)m.star=true;if(e.th)m.th=e.th;return m}),nq=L.map(e=>e.q),nhi=lhi;const fresh=[];\n"
 "  /* steps made in the moment before storage answered: keep them, after the stored ones (a repeat of the stored current step is dropped) */\n"
 "  let skip=0;if(sh.length&&lhi>=0&&JSON.stringify(sh[0])===JSON.stringify(nh[lhi]))skip=1;\n"
 "  for(let j=skip;j<sh.length;j++){const p=sm[j]?sm[j].p:-1,i=nh.length;nh.push(sh[j]);nm.push({...(sm[j]||{t:Date.now()}),p:p>=skip?n0+p-skip:(p>=0||j===skip)?lhi:-1});nq.push(UWStore.hist.nextQ());fresh.push(i)}\n"
 "  if(sh.length)nhi=shi>=skip?n0+shi-skip:lhi;\n"
 "  if(nh.length>300){const k=nh.length-300;nh=nh.slice(k);nq=nq.slice(k);nm=nm.slice(k).map(m=>({...m,p:m.p-k<0?-1:m.p-k}));nhi=Math.max(0,nhi-k);for(let i=0;i<fresh.length;i++)fresh[i]-=k}\n"
 "  hist=nh;HM=nm;HQ=nq;hi=nhi;hReady=true;const F=fresh.filter(i=>i>=0);if(F.length)UWStore.hist.put(F.map(hEnt),HQ[hi]);if(HQ.length&&L.length&&HQ[0]>L[0].q)UWStore.hist.trim(HQ[0],null);histUI()}\n"
 " try{window.dispatchEvent(new CustomEvent('uw:data'))}catch(_){}}\n"
 "UWStore.ready.then(uwHydrate).catch(e=>console.error('uwHydrate',e));\n"
 "/* used after a restore: take the store's lists again */\n"
 "window.__uwData={refresh(){const st=UWStore.state;favs=st.pieces.slice();renderFavs();pals=st.palettes.filter(d=>d&&d.id&&palOk(d.pal)).slice();try{pals.forEach(regPal);renderPals()}catch(_){}UWStore.lsSet(PLS,JSON.stringify(pals));try{window.dispatchEvent(new CustomEvent('uw:data'))}catch(_){}},counts:()=>({pieces:favs.length,palettes:pals.length,colourways:UWStore.state.colourways.length})};\n")+src[_b:]

# ---- custom palettes: stored records + a small startup copy in localStorage (the first render needs them at once) ----
SR("function palsChanged(){try{localStorage.setItem(PLS,JSON.stringify(pals))}catch(e){}","function palsChanged(){UWStore.lsSet(PLS,JSON.stringify(pals));uwSync('palettes',pals,false,true)/* adds and updates only: a stored palette this build cannot read is never removed by a sync */;")
SR("if(xb){pals=pals.filter(x=>x!==d);if(S.palette==='c_'+d.id){}palsChanged();","if(xb){pals=pals.filter(x=>x!==d);if(S.palette==='c_'+d.id){}palsChanged();if(uwReady)UWStore.del('palettes',d.id).catch(e=>uwSaveFail('remove',e));")
# if the startup copy is missing, remember the wanted palette so it can come back when storage answers
SR("if(!PAL[S.palette]&&S.palette!=='__w')S.palette='ember';","if(!PAL[S.palette]&&S.palette!=='__w'){if(/^c_/.test(S.palette||''))window.__uwWantPal=S.palette;S.palette='ember'}")

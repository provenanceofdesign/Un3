/* ===== What a piece is (v133). One description, used by the Collection, Studio, exported pictures and imports.
   pieceNow()     {settings, palData?, palBase?, W, H, speed}: everything needed to draw the piece again and keep editing it
                  settings = every key in KEEP (medium, seed, all controls, objects placed by hand, version of the drawing rules: rver)
                  palData  = the colours in use, when they are the person's own and not one of the app's palettes
                  palBase  = the person's own palette that a tuned one ('__w') starts from
   applyFav(f)    opens one. Undo and Redo use it too, with settings only
   A palette of the person's own is known by a key that means something on one device only, and may be changed or deleted later.
   So a piece carries its colours, and when they are not what this device has under that key, the piece opens with its own
   (as an edited palette, S.pEd, which history, reopening and saving already keep). Nothing on this device is replaced. ===== */
const palRoot=st=>st.palette==='__w'?st.pwBase:st.palette,palOwn=k=>!!k&&!/^__[wem]$/.test(k)&&(!PAL[k]||!!PAL[k].custom);
const palCopy=q=>({n:q.n,bg:q.bg,s:q.s.slice(),a:q.a}),palSame=(a,b)=>!!a&&!!b&&a.bg===b.bg&&a.a===b.a&&a.s.join()===b.s.join();
const pieceOf=st=>{const o={settings:JSON.parse(JSON.stringify(st)),W,H,speed:+S.speed||1},k=palRoot(st);if(palOwn(k)&&PAL[k])o[st.palette==='__w'?'palBase':'palData']=palCopy(PAL[k]);return o},pieceNow=()=>pieceOf(snap());
function palCarry(st,f){const k=palRoot(st),d=st.palette==='__w'?f.palBase:f.palData;if(!palOwn(k)||!palOk(d)||palSame(PAL[k],d))return st;
 return{...st,pEd:{n:String(d.n||'Palette').replace(/[<>&"]/g,'').slice(0,30),bg:d.bg,s:d.s.slice(),a:d.a,cols:palCols(d),from:k,link:'free'},palette:st.palette==='__w'?'__w':'__e',pwBase:'__e'}}
/* a piece can come from someone else (a picture, a Studio code, a backup). Choices never hold markup, so it is taken out of them; what people write themselves (FREE) is always shown as text. Edited colours must be colours */
const FREE=new Set(['secret','lex','chNames','chXT','chYT','bxChars','gFonts','seed']);
function pieceSafe(st){const t=v=>typeof v==='string'?v.replace(/[<>"]/g,''):Array.isArray(v)?v.map(t):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,t(x)])):v,o={};
 for(const k in st)o[k]=FREE.has(k)?st[k]:t(st[k]);if(o.pEd&&!(palOk(o.pEd)&&(o.pEd.cols||[]).every(hexOk)))o.pEd=null;return o}
function applyFav(f){const st=palCarry(pieceSafe(f.settings||{}),f);KEEP.forEach(k=>{if(st[k]!==undefined)S[k]=copyVal(st[k]);else if(k in DV)S[k]=copyVal(DV[k]);else if(/^cm[A-Z]/.test(k))delete S[k]});if(st.rver===undefined)S.rver='legacy';S.scripts=S.scripts.filter(k=>SETS[k]);if(!S.scripts.length)S.scripts=['latin'];
 if(S.palette==='__m'||S.pwBase==='__m'){try{PAL.__m=mpalBuild(S.mpal)}catch(e){}}if(S.pEd&&S.pEd.s&&(S.palette==='__e'||S.pwBase==='__e'))PAL.__e={n:S.pEd.n||'Edited',bg:S.pEd.bg,s:S.pEd.s.slice(),a:S.pEd.a,cols:(S.pEd.cols||[]).slice(),edited:1};if(S.palette==='__w'?!PAL[S.pwBase]:!PAL[S.palette])S.palette=S.pwBase='ember';/* '__w' is made from its base when drawn */if(!TYPES[S.font])S.font='clean';/* Undo, Redo and History bring back the starting point's name too */S.preset=restoring&&HM[hi]&&PRESETS[HM[hi].pr]?HM[hi].pr:'';if(f.speed&&SPEEDS.includes(+f.speed)&&+f.speed!==S.speed)setSpeed(+f.speed);T=0;sync();req();setTimeout(renderFavs,0)}
async function writeFav(f){if(favLocal){try{await UWStore.put('pieces',f);return true}catch(e){uwSaveFail('piece',e);return false}}try{await favCol.doc(f.id).set(f);return true}catch(e){toast(e&&e.code==='quota_exceeded'?'Favourites are full, delete a few':'Could not save to your account');return false}}
$('saveFav').onclick=async()=>{
 if(!G)return;{const st0=JSON.stringify(Object.fromEntries(KEEP.map(k=>[k,S[k]])));const sv=()=>{for(const id of ['dSave','saveFav']){const e=$(id);if(!e)continue;e.dataset.saved='1';e.setAttribute('aria-label','Saved to Masterpieces');clearTimeout(e._sv);e._sv=setTimeout(()=>{delete e.dataset.saved;e.setAttribute('aria-label','Save to Masterpieces')},2200)}};if(favs[0]&&JSON.stringify(favs[0].settings)===st0){sv();return}setTimeout(sv,0)}const f={id:'f'+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36),name:($('pTitle').value.trim().slice(0,40))||S.seed,created:Date.now(),thumb:thumb(),...pieceNow()};
 favs.unshift(f);renderFavs();window.__undoSave=async()=>{favs=favs.filter(x=>x!==f);renderFavs();await delFav(f)};const ok=await writeFav(f);if(ok){toast('Added to Collection');try{uwIconPush()}catch(e){}try{UWStore.persist()}catch(e){}}else{favs=favs.filter(x=>x!==f);renderFavs()}try{window.dispatchEvent(new CustomEvent('uw:collect',{detail:{ok,id:f.id}}))}catch(_){}};

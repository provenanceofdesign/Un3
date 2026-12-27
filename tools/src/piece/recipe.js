/* ===== The recipe inside an exported picture (v133): enough to draw the same piece again, anywhere, and keep editing it.
   Kept in the PNG under the key 'GlyphLoom' as base64 JSON. Pictures from before v133 hold {m, s} and only when there was a message.
     v    2, the version of this format          app   the Un³ version that made it
     m    the hidden message, if it is included   s     the settings (piece.js). s.rver = the version of the drawing rules
     pal  the colours in use                      palData, palBase, W, H, speed   as in pieceNow()
     at   [T, PH, SCLK], the moment of a moving piece that the picture shows
   Nothing else goes in: no name, collection, history or preferences.
   A file can come from anyone, so recipeClean keeps only known settings of the right kind. ===== */
const RECIPE_V=2;
function recipeNow({message=true}={}){const p=pieceNow(),s=p.settings,q=PAL[S.palette];if(!message&&!S.secretWeave)s.secret='';/* letters drawn in the art stay: they are part of the picture */
 const o={v:RECIPE_V,app:window.UW_BUILD||'',s,W,H,speed:p.speed,at:[T,PH,SCLK,window.__SIG?+__SIG.SG||0:0]};if(s.secret)o.m=s.secret;for(const k of['palData','palBase'])if(p[k])o[k]=p[k];if(q)o.pal=palUse(q);return o}
const palUse=q=>{const o=palCopy(q);if(q.cols)o.cols=q.cols.slice();if(q.light)o.light=1;return o};
function recipeClean(j){const kind=v=>v==null?'':typeof v==='object'?'o':'v',s={},num=(v,a,b)=>Number.isFinite(+v)&&+v>=a&&+v<=b?+v:0;
 for(const k of KEEP){const v=j.s[k];if(v===undefined)continue;const ref=DV[k]??S[k];if(v!==null&&kind(ref)&&kind(ref)!==kind(v)&&!Array.isArray(v))continue;/* some choices are one word or a list */if(JSON.stringify(v).length>2e5)continue;s[k]=copyVal(v)}
 s.seed=String(s.seed).slice(0,64);const pal=q=>palOk(q)?{n:String(q.n||'Palette').replace(/[<>&"]/g,'').slice(0,30),bg:q.bg,s:q.s.slice(),a:q.a,...(Array.isArray(q.cols)&&q.cols.length<33&&q.cols.every(hexOk)?{cols:q.cols.slice()}:{}),...(q.light?{light:1}:{})}:undefined;
 const o={settings:s,W:num(j.W,40,8000),H:num(j.H,40,8000),at:(Array.isArray(j.at)?j.at:[]).slice(0,4).map(v=>num(v,0,1e7))};if(j.speed)o.speed=+j.speed;for(const k of['pal','palData','palBase']){const q=pal(j[k]);if(q)o[k]=q}return o}
window.UWPIC={
 /* -> {piece} or {why}, in words for the person */
 async read(file){let r;try{r=await pngRecipe(file)}catch(e){return{why:'This file could not be read.'}}
  if(r.why==='type')return{why:'This isn’t a PNG picture from Un³.'};if(r.why==='damaged')return{why:'The recipe in this picture is damaged, so it can’t be opened.'};
  if(!r.j||!r.j.s)return{why:'This picture has no recipe inside, so it can’t be edited again. It may be a screenshot, a picture-only export, or a copy made by another app.'};
  if(r.j.v>RECIPE_V)return{why:'This picture was made with a newer version of Un³. Update Un³ to open it.'};
  if(typeof r.j.s!=='object'||r.j.s.seed==null||!((r.j.s.kind||'glyphs')==='glyphs'||KDRAW[r.j.s.kind]))return{why:'The recipe in this picture is damaged, so it can’t be opened.'};
  return{piece:recipeClean(r.j)}},
 /* opens it as one step, so Undo goes back to what was there */
 open(p){record();applyFav(p);[T,PH]=[p.at&&p.at[0]||0,p.at&&p.at[1]||0];if(p.at&&p.at[2])SCLK=p.at[2];if(window.__SIG)__SIG.hold(p.at&&p.at[3]||0);req();record();return{reshaped:!!(p.W&&p.H)&&Math.abs(Math.log((p.W/p.H)/(W/H)))>.03}},
 now:recipeNow,make:o=>pngBlob(o)};
/* a picture dropped anywhere opens. Without this the browser leaves the app to show the file */
{const files=e=>e.dataTransfer&&[...e.dataTransfer.types].includes('Files')&&!(e.target.closest&&e.target.closest('#drop'));
 addEventListener('dragover',e=>{if(files(e))e.preventDefault()});
 addEventListener('drop',async e=>{if(!files(e))return;e.preventDefault();const f=e.dataTransfer.files[0];if(!f)return;const r=await UWPIC.read(f);dispatchEvent(new CustomEvent('uw:picture',{detail:r.piece?UWPIC.open(r.piece):r}))})}

/* ===== How a file reaches the person: the only place that decides (v132).
   UWSAVE.send(name, data, {share})  data = Blob or text. share: offer the device's share sheet first (Photos, Files, AirDrop)
     -> 'shared' | 'saved' | 'cancelled' | 'failed'. It never throws, so every caller can say what happened.
   Inside a Claude artifact only the page's download service (dl) can save. Everywhere else the browser downloads the file.
   saveFile is Export file: it announces the result (uw:exported) and export/menu.js tells the person. ===== */
let dl=null;
const dlAsk=(async()=>{try{if(window.claude&&claude.use){dl=await claude.use('downloads');if(dl){$('saveRow').hidden=false;document.querySelectorAll('.dlOnly').forEach(b=>b.hidden=false)}}}catch(e){}})();
window.UWSAVE={async send(name,data,{share=false}={}){const blob=data instanceof Blob?data:new Blob([data],{type:'text/plain;charset=utf-8'}),said=e=>e&&(e.name==='AbortError'||e.code==='declined');
 try{
  if(share)try{const f=new File([blob],name,{type:blob.type});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return'shared'}}catch(e){if(said(e))return'cancelled'}
  if(!dl&&window.claude&&claude.use)await Promise.race([dlAsk,new Promise(r=>setTimeout(r,3000))]);
  if(dl){await dl.save({filename:name,data});return'saved'}
  const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);return'saved'
 }catch(e){if(said(e))return'cancelled';console.warn('save',e);return'failed'}}};
const saveSaid=ok=>dispatchEvent(new CustomEvent('uw:exported',{detail:{ok}}));
async function saveFile(name,data){const r=await UWSAVE.send(name,data);if(r!=='cancelled')saveSaid(r==='saved')}
/* Export file. what = pngBlob's parts, so 'picture only' is {recipe:false,message:false} */
async function exportPicture(what){let b;try{b=await pngBlob(what)}catch(e){console.warn('export',e);return saveSaid(false)}await saveFile(fname('png'),b)}
$('savePng').onclick=()=>exportPicture();
/* Save to Photos: the same full-size picture with its recipe. The message stays out: photos get posted */
async function photoPicture(){let b;try{b=await pngBlob({message:false})}catch(e){console.warn('export',e);return'failed'}return UWSAVE.send('un3-'+S.seed+'.png',b,{share:true})}
$('saveTxt').onclick=()=>saveFile(fname('txt'),exportText());

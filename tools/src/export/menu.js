/* ===== The export menu, and drawing a piece off screen.
   renderTo(settings, palette, w, h, k) re-renders a piece from its recipe with the app's own renderers (thumbnails, backups, tests).
   saveMenu(button) is the menu under the export button: Photos, file, message only, picture only.
   Send to Studio and the Studio tab (v85 to v167) were removed in v168 at Rin's request, "for now". The whole feature is in git at 2028b65:
   tools/src/st_studio.js, st_dials.json and studio_gate.js. What people saved there is never deleted: it stays in IndexedDB 'uwStudio',
   goes into backups, comes back with them, and Settings > Your work offers to add it to the Collection (adopt). ===== */
const UWST=(()=>{const D=document,B=D.body;
 /* ---------- pieces kept in Studio before v168: read and backed up, nothing new is added except by a restore ---------- */
 let dbP=null;const db=()=>dbP||(dbP=new Promise((res,rej)=>{const r=indexedDB.open('uwStudio',1);r.onupgradeneeded=()=>r.result.createObjectStore('items',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
 const tx=async(mode,f)=>{const d=await db();return new Promise((res,rej)=>{const t=d.transaction('items',mode),s=t.objectStore('items');const r=f(s);t.oncomplete=()=>res(r&&r.result);t.onerror=t.onabort=()=>rej(t.error||new Error('aborted'))})};
 let ITEMS=[];const load=async()=>{try{ITEMS=(await tx('readonly',s=>s.getAll()))||[]}catch(_){ITEMS=[]}ITEMS.sort((a,b)=>b.sentAt-a.sentAt);return ITEMS};
 /* ---------- recipe render: swap in the piece's settings, draw with the app's own renderers, restore ---------- */
 function withSettings(st,palData,f){const keep={},had={};for(const k of KEEP){had[k]=Object.prototype.hasOwnProperty.call(S,k);keep[k]=S[k]}const cmk=Object.keys(S).filter(k=>/^cm[A-Z]/.test(k)&&!KEEP.includes(k)),cmv={};cmk.forEach(k=>cmv[k]=S[k]);
  const pk=st.palette,oldPal=PAL[pk],g0=G,t0=T,p0=PH,sw=window.__mvOff;
  try{for(const k of KEEP){if(st[k]!==undefined)S[k]=JSON.parse(JSON.stringify(st[k]));else if(k in DV)S[k]=DV[k];else if(/^cm[A-Z]/.test(k))delete S[k]}if(st.rver===undefined)S.rver='legacy';
   if(palData&&(!PAL[pk]||PAL[pk].custom||/^__/.test(pk)))PAL[pk]={...palData,s:palData.s.slice()};if(!PAL[S.palette])S.palette='ember';T=0;PH=0;return f()}
  finally{for(const k of KEEP){if(had[k])S[k]=keep[k];else delete S[k]}cmk.forEach(k=>S[k]=cmv[k]);if(oldPal)PAL[pk]=oldPal;else if(palData&&pk&&!oldPal)delete PAL[pk];G=g0;T=t0;PH=p0;window.__mvOff=sw}}
 function renderTo(st,palData,w,h,k){const c=D.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);
  withSettings(st,palData,()=>{if((S.kind||'glyphs')==='glyphs')G=compute(w,h,0);SFULL=true;try{draw(c.getContext('2d'),w,h,k)}finally{SFULL=false}});return c}
 const plain=v=>String(v||'').replace(/[<>"]/g,'').slice(0,120);/* names can come from someone else */
 /* ---------- UI helpers ---------- */
 const mk=(t,c,h)=>{const e=D.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
 const bt=(c,h,lab)=>{const b=mk('button',c,h);b.type='button';if(lab)b.setAttribute('aria-label',lab);return b};
 const IC=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
 const I={
  photo:IC('<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>'),file:IC('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M12 18v-6"/><path d="m9 15 3 3 3-3"/>'),
  img:IC('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>'),lock:IC('<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>')};
 /* toast: replaces any earlier one, ~2 s, optional action + Undo */
 const nt=mk('div','stNote');nt.setAttribute('role','status');let nT=0;
 function note(m,act,undo,ms){clearTimeout(nT);nt.innerHTML='';nt.append(mk('span','',m));if(act){const b=bt('stNoteB',act[0]);b.onclick=()=>{nt.classList.remove('on');act[1]()};nt.append(b)}if(undo){const b=bt('stNoteB',"Undo");b.onclick=()=>{nt.classList.remove('on');undo()};nt.append(b)}if(!nt.parentNode)B.appendChild(nt);nt.classList.add('on');nT=setTimeout(()=>nt.classList.remove('on'),ms||(act||undo?2600:1800))}
 /* ---------- Save drawer: drops from the top header ---------- */
 const sd=mk('div','stDrop');sd.hidden=true;sd.setAttribute('role','menu');const scr=mk('div','stScrim');scr.hidden=true;
 function saveMenu(anchor){if(!sd.parentNode){B.append(scr,sd)}if(!sd.hidden){closeDrop();return}sd.innerHTML='';
  const row=(ic,t,sub,f)=>{const b=bt('stRow',ic+'<span><b>'+t+'</b><em>'+sub+'</em></span>');b.setAttribute('role','menuitem');b.onclick=()=>{closeDrop();f()};sd.append(b)};
  const m=!!S.secret;row(I.photo,'Save to Photos',m&&!S.secretWeave?'Can be edited again. Leaves your message out':'Can be edited again',photos);
  row(I.file,'Export file','PNG with its recipe'+(m?' and your message':'')+' inside',()=>exportPicture());if(m)row(I.lock,'Export with message only','PNG with your message, no recipe',()=>exportPicture({recipe:false}));
  row(I.img,'Export picture only',m?(S.secretWeave?'No recipe or code strip. The letters you show stay':'No recipe or message inside'):'No recipe inside',()=>exportPicture({recipe:false,message:false}));
  const r=anchor.getBoundingClientRect();sd.style.top=Math.round(r.bottom+8)+'px';sd.style.right=Math.max(8,Math.round(innerWidth-r.right))+'px';sd.hidden=false;scr.hidden=false;requestAnimationFrame(()=>sd.classList.add('on'))}
 async function photos(){const how=await photoPicture();if(how==='saved')note('File exported');else if(how==='failed')note('Couldn’t save the image. Try again.')}
 function closeDrop(){sd.classList.remove('on');sd.hidden=true;scr.hidden=true}
 /* Export file says how it ended (saveFile, export/save.js) */addEventListener('uw:picture',e=>{const r=e.detail;r.why?note(r.why,null,null,5000):note(r.reshaped?'Opened to edit. The picture had another shape, so the layout can shift.':'Opened to edit',null,()=>{const b=D.getElementById('back');if(b)b.click()},5000)});addEventListener('uw:exported',e=>note(e.detail.ok?'File exported':'Couldn’t save the file. Try again.'));
 scr.onclick=closeDrop;addEventListener('keydown',e=>{if(e.key==='Escape'&&!sd.hidden)closeDrop()});
 /* ---------- Studio pieces into the Collection. The Studio copy stays where it is; adding again adds nothing ---------- */
 const kits=()=>{try{return JSON.parse(localStorage.getItem(KK)||'{}')}catch(_){return{}}},KK='uwStudioKit',colId=it=>'st-'+it.id;
 const waiting=()=>ITEMS.filter(it=>!UWStore.state.pieces.some(p=>p.id===colId(it)));
 async function adopt(){let n=0,e=null;const K=kits();for(const it of waiting()){const k=palRoot(it.s),own=it.s.palette==='__w'?it.palBase:palOwn(k)&&it.palData,w=it.W||540,h=it.H||675;let thumb=it.preview;try{thumb=renderTo(it.s,it.palData||it.palBase,w,h,Math.min(320/w,320/h)).toDataURL('image/jpeg',.7)}catch(_){}
  try{await UWStore.put('pieces',{id:colId(it),name:plain((K[it.id]||{}).title||it.t).slice(0,40)||String(it.s.seed),created:it.sentAt||Date.now(),thumb,settings:pieceSafe(it.s),W:w,H:h,speed:+it.s.speed||1,...(own?{[it.s.palette==='__w'?'palBase':'palData']:palCopy(own)}:{})});n++}catch(x){e=x}}
  return{added:n,left:waiting().length,error:e}}
 const st=mk('style');st.textContent=`
.stNote{position:fixed;left:50%;top:calc(var(--df-top,64px) + 8px);transform:translate(-50%,-6px);z-index:80;display:flex;align-items:center;gap:14px;padding:10px 14px;border-radius:12px;background:var(--df-surf,#f4f4f5);color:var(--df-pri,#141414);box-shadow:inset 0 0 0 1px var(--df-bord,#ddd),0 4px 16px rgba(0,0,0,.08);font:500 14px/1.2 var(--df-font,system-ui);opacity:0;pointer-events:none;transition:opacity .18s,transform .18s;white-space:nowrap}
.stNote.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}.stNoteB{border:0;background:none;color:inherit;font:600 14px/1 var(--df-font,system-ui);text-decoration:underline;padding:0;cursor:pointer}
.stScrim{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.12)}.stScrim[hidden]{display:none}
.stDrop{position:fixed;z-index:71;width:min(340px,calc(100vw - 16px));padding:6px;border-radius:16px;background:var(--df-bg,#fff);box-shadow:0 0 0 .5px var(--df-line,rgba(0,0,0,.12)),0 12px 32px rgba(0,0,0,.16);display:flex;flex-direction:column;gap:4px;transform:translateY(-8px);opacity:0;transition:transform .18s cubic-bezier(.2,.8,.2,1),opacity .18s;font-family:var(--df-font,system-ui)}
.stDrop.on{transform:none;opacity:1}.stDrop[hidden]{display:none}
.stRow{display:flex;align-items:center;gap:12px;min-height:56px;padding:8px 12px;border:0;border-radius:12px;background:var(--df-surf,#f4f4f5);color:var(--df-pri,#141414);text-align:left;cursor:pointer}
.stRow span{display:flex;flex-direction:column;gap:2px}.stRow b{font:500 15px/1.2 var(--df-font,system-ui)}.stRow em{font:400 13px/1.2 var(--df-font,system-ui);font-style:normal;color:var(--df-sec,#6b6b70)}
.stDrop svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
`;D.head.appendChild(st);
 load();
 /* Backups (store.js): a piece carries what was written for its post (title, caption, tags) as _kit. Seen or not, and the small picture, don't make it different work. */
 const work=it=>JSON.stringify(['m','W','H','t','lab'].map(k=>it[k]??'').concat([Object.entries(it.s).sort(([a],[b])=>a<b?-1:1),it.palData??null,...(it.palBase?[it.palBase]:[])]));
 UWStore.source('studio',{all:async()=>{const K=kits();return((await tx('readonly',s=>s.getAll()))||[]).map(it=>K[it.id]?{...it,_kit:K[it.id]}:it)},
  valid:r=>!!r&&typeof r.id==='string'&&!!r.id&&!!r.s&&typeof r.s==='object'&&r.W>0&&r.H>0,same:(a,b)=>work(a)===work(b),
  put:async({_kit,...it})=>{for(const k of['m','t','lab'])if(it[k])it[k]=plain(it[k]);it.s=pieceSafe(it.s);await tx('readwrite',s=>s.put(it));if(_kit){const K=kits();if(!K[it.id])UWStore.lsSet(KK,JSON.stringify({...K,[it.id]:_kit}))}},
  done:async()=>{await load()}});
 return{saveMenu,renderTo,items:()=>ITEMS,waiting,adopt,reload:load}})();
window.UWST=UWST;

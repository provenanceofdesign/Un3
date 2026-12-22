/* ===== Un³ Studio: Send to Studio + Studio tab (spec glyph-loom/specs/send-to-studio.md, 13 Dec).
   Self-contained: own storage (IndexedDB 'uwStudio'), own views inside the Collection space, own render path that
   re-renders a piece from its recipe with the app's renderers (offline). Free vs paid comes from STUDIO_GATE only. */
const UWST=(()=>{const D=document,B=D.body,clamp=(v,a,b)=>v<a?a:v>b?b:v;
 /* ---------- paywall boundary: one table, filled by the pricing strategy, versioned with the build ---------- */
 /*__ST_GATE__*/
 /* No store product exists yet (StoreKit comes later): paid items stay usable and only carry a lock mark, so the boundary can be reviewed in place. */
 const STUDIO_STORE=false;
 const unlocked=()=>localStorage.getItem('uwStudioUnlock')==='1';
 const ALIAS={pasteCode:'paste',dials:'remix'};
 const paidK=k=>{const p=(ALIAS[k]||k).split('.');let v=STUDIO_GATE;for(const q of p)v=v&&v[q];return v==='paid'};
 const trial=it=>{if(!it)return false;const L=ITEMS.slice().sort((a,b)=>a.sentAt-b.sentAt).slice(0,STUDIO_TRIAL_PIECES||0);return L.some(x=>x.id===it.id)};
 const allowed=(k,it)=>!paidK(k)||unlocked()||trial(it)||!STUDIO_STORE;
 const marked=(k,it)=>paidK(k)&&!unlocked()&&!trial(it);
 const INCL=[['remix','Remix and feel dials'],['formats.s','Square format'],['formats.t','Story format'],['postKit','Post kit'],['startFromHere','Start from here'],['carousel','Carousel sets']];
 /* ---------- feel dials (data-driven, studio-dials.json + registry ranges) ---------- */
 const DIALS=__ST_DIALS__;
 const NUDGE={score:[['Calmer',{0:-.5}],['Bolder',{1:.6},{svHier:'focal'}],['Looser',{2:.4}],['Busier',{0:.5}]]};
 const FMTS={o:['Original',0,0],p:['4:5 Post',540,675],s:['1:1 Square',540,540],t:['9:16 Story',540,960]};
 /* ---------- storage ---------- */
 let dbP=null;const db=()=>dbP||(dbP=new Promise((res,rej)=>{const r=indexedDB.open('uwStudio',1);r.onupgradeneeded=()=>r.result.createObjectStore('items',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
 const tx=async(mode,f)=>{const d=await db();return new Promise((res,rej)=>{const t=d.transaction('items',mode),s=t.objectStore('items');const r=f(s);t.oncomplete=()=>res(r&&r.result);t.onerror=t.onabort=()=>rej(t.error||new Error('aborted'))})};
 let ITEMS=[];const load=async()=>{try{ITEMS=(await tx('readonly',s=>s.getAll()))||[]}catch(_){ITEMS=[]}ITEMS.sort((a,b)=>b.sentAt-a.sentAt);return ITEMS};
 /* a new piece: it stays in the list only if it was really saved, and a failure is said */
 const keep=async it=>{ITEMS.unshift(it);try{await tx('readwrite',s=>s.put(it));return true}catch(e){ITEMS=ITEMS.filter(x=>x!==it);dispatchEvent(new CustomEvent('uw:savefail',{detail:{what:'studio',code:e&&e.name==='QuotaExceededError'?'quota':'failed'}}));return false}};
 const putI=it=>tx('readwrite',s=>s.put(it)).catch(()=>{}),delI=id=>tx('readwrite',s=>s.delete(id)).catch(()=>{});
 /* ---------- recipe render: swap in the piece's settings, draw with the app's own renderers, restore ---------- */
 function withSettings(st,palData,f){const keep={},had={};for(const k of KEEP){had[k]=Object.prototype.hasOwnProperty.call(S,k);keep[k]=S[k]}const cmk=Object.keys(S).filter(k=>/^cm[A-Z]/.test(k)&&!KEEP.includes(k)),cmv={};cmk.forEach(k=>cmv[k]=S[k]);
  const pk=st.palette,oldPal=PAL[pk],g0=G,t0=T,p0=PH,sw=window.__mvOff;
  try{for(const k of KEEP){if(st[k]!==undefined)S[k]=JSON.parse(JSON.stringify(st[k]));else if(k in DV)S[k]=DV[k];else if(/^cm[A-Z]/.test(k))delete S[k]}if(st.rver===undefined)S.rver='legacy';
   if(palData&&(!PAL[pk]||PAL[pk].custom||/^__/.test(pk)))PAL[pk]={...palData,s:palData.s.slice()};if(!PAL[S.palette])S.palette='ember';T=0;PH=0;return f()}
  finally{for(const k of KEEP){if(had[k])S[k]=keep[k];else delete S[k]}cmk.forEach(k=>S[k]=cmv[k]);if(oldPal)PAL[pk]=oldPal;else if(palData&&pk&&!oldPal)delete PAL[pk];G=g0;T=t0;PH=p0;window.__mvOff=sw}}
 function renderTo(st,palData,w,h,k){const c=D.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);
  withSettings(st,palData,()=>{if((S.kind||'glyphs')==='glyphs')G=compute(w,h,0);SFULL=true;try{draw(c.getContext('2d'),w,h,k)}finally{SFULL=false}});return c}
 const fmtWH=(it,f)=>f&&f!=='o'?FMTS[f].slice(1):[it.W||540,it.H||675];
 /* settings for a remix state {f, d:{i:t}, pal, seed} */
 function remixSettings(it,R){const s=JSON.parse(JSON.stringify(it.s));const m=s.kind||it.m;
  (DIALS[m]||[]).forEach((dl,i)=>{const t=R.d[i]||0;if(!t||!dialOn(m,dl,it.s))return;for(const q of dl.k){const b=getK(s,q,m);if(b==null)continue;const v=q.m==='mul'?b*(1+t*q.s*q.d):b+t*q.s*q.d;setK(s,q.k,clamp(v,q.lo,q.hi))}});
  if(R.extra)Object.assign(s,R.extra);if(R.pal){s.palette=R.pal;s.mono=false;s.pwBase=R.pal}if(R.seed!=null)s.seed=String(R.seed);
  if(m==='score'&&R.f&&R.f!=='o'){const [w,h]=FMTS[R.f].slice(1);if(s.svArr==='lifeline'){s.svLifeN={s:2,p:2,t:3}[R.f];s.svLifeAmp={s:1.2,p:1.8,t:1.8}[R.f]}const bd=s.svSP&&s.svSP.bend;if(bd){s.svSP={...s.svSP,bend:{...bd,sp:Math.round(.9*(h/w)/1.25*1000)/1000}}}}
  return s}
 const pathGet=(o,p)=>p.split('.').reduce((a,q)=>a==null?a:a[q],o);
 function getK(s,q,m){let v=pathGet(s,q.k);if(v==null&&q.k.indexOf('.')<0)v=DV[q.k];if(v==null&&q.k.startsWith('bxP.')){try{v=BU.pp({...BU.DV0,...s,bxPat:q.k.split('.')[1]})[q.k.split('.')[2]]}catch(_){}}
  if(v==null&&q.k.startsWith('fmM.')){try{v=FM.MD[q.k.split('.')[1]][q.k.split('.')[2]]}catch(_){}}if(v==null)v=q.df;return v==null||!isFinite(+v)?null:+v}
 function setK(s,p,v){const a=p.split('.');let o=s;for(let i=0;i<a.length-1;i++){o[a[i]]=o[a[i]]&&typeof o[a[i]]==='object'?{...o[a[i]]}:{};o=o[a[i]]}o[a[a.length-1]]=Math.round(v*1e4)/1e4}
 function dialOn(m,dl,s){if(dl.showIf==='bal')return !(Array.isArray(s.svNot)&&!s.svNot.length)&&!(Array.isArray(s.svAbs)&&!s.svAbs.length);
  for(const q of dl.k){if(q.k.startsWith('bxP.')&&(s.bxPat||'rays')!==q.k.split('.')[1])return false;if(q.k.startsWith('fmM.curve')){try{if(FM.SYS[s.fmSys||'lissajous'].geo!=='curve')return false}catch(_){return false}}}return true}
 /* ---------- recipe codes ---------- */
 const b64u=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 const slim=st=>{const o={};for(const k in st){if(k==='kind'||k==='seed'||k==='rver'||JSON.stringify(st[k])!==JSON.stringify(DV[k]))o[k]=st[k]}return o};
 const code=it=>'UN3:'+b64u({v:1,m:it.m,s:slim(it.s),seed:it.s.seed,W:it.W,H:it.H,t:it.t||'',...(it.palData&&it.s&&(/^__/.test(it.s.palette)||palOwn(it.s.palette))?{pd:it.palData}:{}),...(it.palBase?{pb:it.palBase}:{})});
 const plain=v=>String(v||'').replace(/[<>"]/g,'').slice(0,120);/* names can come from someone else */
 function uncode(c){c=String(c).trim().replace(/^UN3:/i,'').replace(/\s+/g,'').replace(/-/g,'+').replace(/_/g,'/');while(c.length%4)c+='=';const o=JSON.parse(decodeURIComponent(escape(atob(c))));
  if(!o||!(o.s||o.ov))throw new Error('bad');const s=o.s||{...o.ov,kind:o.m||'score',seed:String(o.seed)};if(o.seed!=null)s.seed=String(o.seed);return{m:plain(o.m||s.kind),s:pieceSafe(s),W:+o.W||540,H:+o.H||675,t:plain(o.t),palData:o.pd||null,palBase:o.pb||null}}
 /* ---------- names, post kit ---------- */
 const MN=m=>((typeof KD!=='undefined'&&KD[m])||{}).n||(m==='glyphs'?'Glyphs':m);
 const MD=m=>((typeof KD!=='undefined'&&KD[m])||{}).d||'';
 const hs=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};const pick=(a,h,i)=>a[hs(h+'|'+i)%a.length];
 const W_={score:{F:['Study','Étude','Nocturne','Prelude','Interlude','Variation','Sketch','Fragment','Score','Lullaby','Canon','Refrain'],N:['a quiet line','two branches','the margin','the unsaid','red notes','a held breath','the rest between','an open bar','loose ends','a slow hand','the long staff','paper weather','small hours','a crooked rhythm','what was left out','an unfinished phrase'],
   P:['Rests','Branches','Measures','Margins','Echoes','Accents','Phrases','Intervals','Pauses','Lines'],C:['Notation that never meant to be played.','Music you can only hear with your eyes.','A score with nothing prescribed and nothing predetermined.','Written by rules, left unfinished on purpose.','Every mark is a choice I didn\'t make.','Not a song. A drawing of where one might go.','Rests, accents and a little bit of chance.','Nothing necessarily final.'],tag:'#graphicscore #musicalnotation'},
  _:{F:['Study','Sketch','Fragment','Variation','Draft','Plate','Field','Proof','Sheet','Trace'],N:['a quiet hour','the margin','the unsaid','loose ends','small hours','what was left out','an open edge','paper weather','a long breath','the space between'],
   P:['Traces','Margins','Echoes','Fields','Drafts','Edges','Layers','Intervals','Signals','Lines'],C:['Nothing prescribed. Nothing predetermined. Nothing necessarily final.','Made by rules, left unfinished on purpose.','Every mark is a choice I didn\'t make.','A picture of something that was never written down.','Chance, rules and a little bit of patience.']}};
 const ADJ=['Unwritten','Undefined','Unfinished','Quiet','Crooked','Soft','Late','Bright','Wandering','Patient','Halting','Open'];
 const MTAG={formula:'#mathart',aurora:'#aurora',burst:'#halftone',city:'#cityscape',chart:'#dataart',diagram:'#diagram',flow:'#flowfield',contours:'#topography',glyphs:'#asciiart'};
 function mkTitle(it,n){const L=W_[it.m]||W_._,h=it.s.seed+'|'+it.m+'|'+n,k=hs(h)%4;if(k===0)return pick(L.F,h,1)+' for '+pick(L.N,h,2);if(k===1)return pick(ADJ,h,3)+' '+pick(L.P,h,4);if(k===2)return pick(L.F,h,5)+' No. '+(String(it.s.seed).replace(/\D/g,'').slice(-3).replace(/^0+/,'')||'1');return pick(ADJ,h,6)+' '+pick(L.F,h,7).toLowerCase()}
 function mkCap(it,n){const L=W_[it.m]||W_._;const c=pick(L.C,it.s.seed+'|c|'+n,1);return it.m==='score'||!MD(it.m)||n%2?c:MD(it.m)}
 const tagsOf=it=>'#generativeart #abstractart #creativecoding #algorithmicart #un3 '+(it.m==='score'?W_.score.tag:(MTAG[it.m]||''));
 /* ---------- UI helpers ---------- */
 const mk=(t,c,h)=>{const e=D.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
 const bt=(c,h,lab)=>{const b=mk('button',c,h);b.type='button';if(lab)b.setAttribute('aria-label',lab);return b};
 const IC=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
 const I={send:IC('<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>'),
  photo:IC('<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>'),file:IC('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M12 18v-6"/><path d="m9 15 3 3 3-3"/>'),
  img:IC('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>'),x:IC('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),l:IC('<path d="m15 18-6-6 6-6"/>'),r:IC('<path d="m9 18 6-6-6-6"/>'),lock:IC('<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),chev:IC('<path d="m9 18 6-6-6-6"/>')};
 /* toast: replaces any earlier one, ~2 s, optional action + Undo */
 const nt=mk('div','stNote');nt.setAttribute('role','status');let nT=0;
 function note(m,act,undo,ms){clearTimeout(nT);nt.innerHTML='';nt.append(mk('span','',m));if(act){const b=bt('stNoteB',act[0]);b.onclick=()=>{nt.classList.remove('on');act[1]()};nt.append(b)}if(undo){const b=bt('stNoteB',"Undo");b.onclick=()=>{nt.classList.remove('on');undo()};nt.append(b)}if(!nt.parentNode)B.appendChild(nt);nt.classList.add('on');nT=setTimeout(()=>nt.classList.remove('on'),ms||(act||undo?2600:1800))}
 /* ---------- Send to Studio ---------- */
 async function send(){const c=D.getElementById('cv');if(!c)return;const sc=Math.min(1,540/Math.max(c.width,c.height)),t=D.createElement('canvas');t.width=Math.round(c.width*sc);t.height=Math.round(c.height*sc);t.getContext('2d').drawImage(c,0,0,t.width,t.height);
  const P=pieceNow(),s=P.settings;const it={id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),v:1,m:S.kind||'glyphs',s,palData:PAL[S.palette]?JSON.parse(JSON.stringify(PAL[S.palette])):null,...(P.palBase?{palBase:P.palBase}:{}),W,H,preview:t.toDataURL('image/jpeg',.86),sentAt:Date.now(),seen:false};
  if(!await keep(it))return;badge();if(studioOn())paint();note('Sent to Studio',['Open',()=>openStudio()],async()=>{ITEMS=ITEMS.filter(x=>x.id!==it.id);await delI(it.id);badge();if(studioOn())paint()})}
 /* ---------- Save drawer: drops from the top header ---------- */
 const sd=mk('div','stDrop');sd.hidden=true;sd.setAttribute('role','menu');const scr=mk('div','stScrim');scr.hidden=true;
 function saveMenu(anchor){if(!sd.parentNode){B.append(scr,sd)}if(!sd.hidden){closeDrop();return}sd.innerHTML='';
  const row=(ic,t,sub,f)=>{const b=bt('stRow',ic+'<span><b>'+t+'</b><em>'+sub+'</em></span>');b.setAttribute('role','menuitem');b.onclick=()=>{closeDrop();f()};sd.append(b)};
  row(I.send,'Send to Studio','Keep it to remix and post later',send);const m=!!S.secret;row(I.photo,'Save to Photos',m&&!S.secretWeave?'Can be edited again. Leaves your message out':'Can be edited again',photos);
  row(I.file,'Export file','PNG with its recipe'+(m?' and your message':'')+' inside',()=>exportPicture());if(m)row(I.lock,'Export with message only','PNG with your message, no recipe',()=>exportPicture({recipe:false}));
  row(I.img,'Export picture only',m?(S.secretWeave?'No recipe or code strip. The letters you show stay':'No recipe or message inside'):'No recipe inside',()=>exportPicture({recipe:false,message:false}));
  const r=anchor.getBoundingClientRect();sd.style.top=Math.round(r.bottom+8)+'px';sd.style.right=Math.max(8,Math.round(innerWidth-r.right))+'px';sd.hidden=false;scr.hidden=false;requestAnimationFrame(()=>sd.classList.add('on'))}
 async function photos(){const how=await photoPicture();if(how==='saved')note('File exported');else if(how==='failed')note('Couldn’t save the image. Try again.')}
 function closeDrop(){sd.classList.remove('on');sd.hidden=true;scr.hidden=true}
 /* Export file says how it ended (saveFile, export/save.js) */addEventListener('uw:picture',e=>{const r=e.detail;r.why?note(r.why,null,null,5000):note(r.reshaped?'Opened to edit. The picture had another shape, so the layout can shift.':'Opened to edit',null,()=>{const b=D.getElementById('back');if(b)b.click()},5000)});addEventListener('uw:exported',e=>note(e.detail.ok?'File exported':'Couldn’t save the file. Try again.'));
 scr.onclick=closeDrop;addEventListener('keydown',e=>{if(e.key==='Escape'&&!sd.hidden)closeDrop()});
 /* ---------- Collection | Studio switch ---------- */
 let mode='collection',filter='all';const alb=()=>D.getElementById('album');
 const sw=mk('div','stSw');sw.setAttribute('role','tablist');const swC=bt('stSwB','Collection'),swS=bt('stSwB','Studio<i class="stDot" hidden></i>');sw.append(swC,swS);
 const host=mk('section','stHost');host.hidden=true;
 function mount(){const a=alb();if(!a)return false;if(!sw.parentNode){const h=a.querySelector('.ahead');(h||a.firstChild).after(sw);sw.after(host)}return true}
 function setMode(m){mode=m;mount();const a=alb();a.classList.toggle('stMode',m==='studio');swC.setAttribute('aria-selected',String(m!=='studio'));swS.setAttribute('aria-selected',String(m==='studio'));host.hidden=m!=='studio';if(m==='studio')paint();else closeAll()}
 swC.onclick=()=>setMode('collection');swS.onclick=()=>setMode('studio');
 const studioOn=()=>mode==='studio'&&alb()&&!alb().hidden;
 function openStudio(){try{openAlbum(true)}catch(_){}setMode('studio')}
 function badge(){const n=ITEMS.filter(x=>!x.seen).length;const d=swS.querySelector('.stDot');d.hidden=!n}
 /* ---------- Studio grid ---------- */
 let SF=null;
 function paint(){if(!mount())return;host.innerHTML='';const top=mk('div','stTop');top.append(mk('h1','atitle','Studio <small>'+(ITEMS.length||'')+'</small>'));const pc=gateBtn('pasteCode','stBtn','Paste a code',pasteUI);top.append(pc);host.append(top);
  if(SF)host.append(sfView());
  const ms=[...new Set(ITEMS.map(x=>x.m))];if(ms.length>1){const ch=mk('div','stChips');for(const m of ['all',...ms]){const b=bt('stChip',m==='all'?'All':MN(m));b.setAttribute('aria-pressed',String(filter===m));b.onclick=()=>{filter=m;paint()};ch.append(b)}host.append(ch)}
  const L=ITEMS.filter(x=>filter==='all'||x.m===filter);if(filter!=='all'&&!L.length){filter='all';return paint()}
  if(!ITEMS.length){host.append(mk('p','stEmpty','Nothing here yet. Tap Save, then Send to Studio, to keep a piece here for remixing and posting.'));return}
  const g=mk('div','stGrid');L.forEach(it=>{const t=bt('stTile','','Open '+(it.t||MN(it.m)));const im=mk('img');im.alt='';im.loading='lazy';im.src=it.preview;t.append(im);if(!it.seen)t.append(mk('b','stNew','NEW'));t.append(mk('span','stTileN',MN(it.m)+(it.lab?' · '+it.lab:'')));t.onclick=()=>openViewer(L,it.id);g.append(t)});host.append(g)}
 /* locked items stay in place: tap shows what the unlock includes, never a blocking alert */
 function gateBtn(k,cls,label,f,it){const ok=allowed(k,it),mk_=marked(k,it);const b=bt(cls+(mk_?' stLocked':''),(mk_?I.lock:'')+'<span>'+label+'</span>');b.onclick=ok?f:()=>lockInfo();if(mk_)b.title='Part of the Studio unlock';return b}
 function lockInfo(){const p=panel('stLock');p.append(head('Part of the Studio unlock',()=>p.remove()));p.append(mk('p','stTxt','See what’s included:'));const ul=mk('ul','stList');INCL.filter(([k])=>paidK(k)).forEach(([k,n])=>{ul.append(mk('li','',I.lock+n))});p.append(ul);p.append(mk('p','stTxt stSub','Sending, viewing, 4:5, full size, pasting and copying recipe codes are always free. Every feature works on your first '+(STUDIO_TRIAL_PIECES||0)+' Studio pieces.'+(STUDIO_STORE?'':' The unlock isn’t on sale yet, so everything works for now.')))}
 function panel(cls){const p=mk('div','stPanel '+(cls||''));p.setAttribute('role','dialog');B.append(p);return p}
 function head(t,close,extra){const h=mk('div','stHead');const x=bt('stIco',I.x,'Close');x.onclick=close;h.append(mk('b','',t));if(extra)h.append(extra);h.append(x);return h}
 function closeAll(){D.querySelectorAll('.stPanel').forEach(p=>p.remove())}
 /* ---------- viewer ---------- */
 function openViewer(L,id,opts){opts=opts||{};let i=L.findIndex(x=>x.id===id);if(i<0)return;closeAll();const p=panel('stView');
  const show=async()=>{const it=L[i];p.innerHTML='';const fr=mk('div','stFrame');const im=mk('img','stImg');im.alt=it.t||MN(it.m);im.src=it.preview;fr.append(im);
   const top=head(MN(it.m)+(it.lab?' · '+it.lab:''),()=>{p.remove();paint()});p.append(top,fr);
   const nav=mk('div','stNav');const pv=bt('stIco',I.l,'Previous'),nx=bt('stIco',I.r,'Next');pv.onclick=()=>{i=(i-1+L.length)%L.length;show()};nx.onclick=()=>{i=(i+1)%L.length;show()};pv.disabled=nx.disabled=L.length<2;
   nav.append(pv,mk('span','stCap',(kitOf(it).title)+' · seed '+it.s.seed),nx);p.append(nav);
   const acts=mk('div','stActs');
   acts.append(gateBtn('remix','stBtn pri','Remix',()=>openRemix(it),it),gateBtn('postKit','stBtn','Post kit',()=>openKit(it,im.src),it),gateBtn('startFromHere','stBtn','Start from here',()=>grow(it),it),gateBtn('openInCreate','stBtn','Open in Create',()=>openCreate(it),it),gateBtn('fullSize','stBtn','Full size',()=>fullSize(it),it));
   if(marked('postKit',it)){const cc=bt('stBtn','Copy recipe code');cc.onclick=()=>copy(code(it),'Recipe code copied');acts.append(cc)}
   if(opts.keep)acts.append(bt('stBtn','Keep in Studio')),acts.lastChild.onclick=async()=>{if(await keepNew(it))note('Kept in Studio')};
   else{const del=bt('stBtn stDel','Delete');del.onclick=async()=>{const k=ITEMS.findIndex(x=>x.id===it.id);ITEMS.splice(k,1);await delI(it.id);p.remove();paint();note('Deleted from Studio',null,async()=>{ITEMS.splice(k,0,it);await putI(it);paint()})};acts.append(del)}
   p.append(acts);
   if(!it.seen&&!opts.keep){it.seen=true;putI(it);badge()}
   let x0=null;fr.addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true});fr.addEventListener('touchend',e=>{if(x0==null||L.length<2)return;const d=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(d)>50){i=(i+(d<0?1:-1)+L.length)%L.length;show()}});
   /* sharper picture from the recipe, after the preview is up */
   setTimeout(()=>{try{const r=fr.getBoundingClientRect(),[w,h]=fmtWH(it),k=Math.min(3,Math.max(1,(devicePixelRatio||1)*Math.min(r.width/w,r.height/h)));const c=renderTo(it.s,it.palData,w,h,k);if(L[i]===it)im.src=c.toDataURL('image/png')}catch(_){}},60)};
  show();addEventListener('keydown',function kd(e){if(!p.isConnected){removeEventListener('keydown',kd);return}if(e.key==='Escape')p.remove()})}
 async function keepNew(it){const n={...JSON.parse(JSON.stringify(it)),id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),sentAt:Date.now(),seen:true};return await keep(n)?n:null}
 function openCreate(it){closeAll();try{applyFav({settings:it.s,palData:it.palData,palBase:it.palBase});record()}catch(_){}try{openAlbum(false)}catch(_){}note('Opened in Create',null,()=>{const b=D.getElementById('back');if(b)b.click()})}
 /* ---------- full size: press and hold to save, or Save to Photos ---------- */
 function fullSize(it,s,f){const p=panel('stFull');const st=s||it.s,[w,h]=f?fmtWH(it,f):fmtWH(it);p.append(head('Full size',()=>p.remove()));const im=mk('img','stImg');im.alt=it.t||MN(it.m);p.append(im);const cap=mk('p','stTxt','Rendering…');p.append(cap);
  setTimeout(async()=>{const k=Math.min(4,2400/Math.max(w,h));const c=renderTo(st,it.palData,w,h,k);let blob=await new Promise(r=>c.toBlob(r,'image/png'));if(blob)blob=await addText(blob,'GlyphLoom',b64(JSON.stringify({v:RECIPE_V,app:window.UW_BUILD||'',s:st.secretWeave?st:{...st,secret:''},...(it.palData&&!(s&&s.palette!==it.s.palette)?{pal:it.palData,palData:it.palData}:{}),...(it.palBase?{palBase:it.palBase}:{}),W:w,H:h})));const u=URL.createObjectURL(blob);im.src=u;cap.textContent='Press and hold the picture to save it.';
   const sv=bt('stBtn pri','Save to Photos');sv.onclick=async()=>{const how=blob?await UWSAVE.send('un3-'+(st.seed||'piece')+'.png',blob,{share:true}):'failed';if(how==='saved')note('File exported');else if(how==='failed')note('Couldn’t save the image. Try again.')};p.append(sv)},40)}
 /* ---------- remix ---------- */
 function openRemix(it){const p=panel('stRemix');const R={f:'o',d:{},pal:null,seed:it.s.seed,hist:[]};const m=it.m;
  const pv=mk('div','stRxP'),im=mk('img','stImg');im.src=it.preview;const sub=mk('span','stRxS','');pv.append(im,sub);const c=mk('div','stRxC');p.append(head('Remix',()=>p.remove()),pv,c);
  const push=()=>{R.hist.push(JSON.stringify({f:R.f,d:R.d,pal:R.pal,seed:R.seed,extra:R.extra}));if(R.hist.length>60)R.hist.shift()};
  let tm=0,busy=false,again=false;const go=()=>{clearTimeout(tm);tm=setTimeout(run,140)};
  const run=()=>{if(busy){again=true;return}busy=true;pv.classList.add('busy');setTimeout(()=>{try{const s=remixSettings(it,R),[w,h]=fmtWH(it,R.f),r=pv.getBoundingClientRect(),k=Math.min(2,Math.max(.5,(devicePixelRatio||1)*Math.min(r.width/w,(r.height||400)/h)));const cv=renderTo(s,it.palData,w,h,k);im.src=cv.toDataURL('image/jpeg',.9);
    sub.textContent=(R.pal?((PAL[R.pal]||{}).n||R.pal):'Own palette')+' · seed '+R.seed}catch(e){sub.textContent='Couldn’t render this one'}busy=false;pv.classList.remove('busy');if(again){again=false;run()}},20)};
  const sync=()=>{c.innerHTML='';
   const g1=mk('div','stGrp');g1.append(mk('p','stL','Format'));const sg=mk('div','stSeg');for(const f in FMTS){const ok=allowed('formats.'+f,it),mk_=marked('formats.'+f,it);const b=bt('stSegB'+(mk_?' stLocked':''),(mk_?I.lock:'')+FMTS[f][0]);b.setAttribute('aria-pressed',String(R.f===f));b.onclick=ok?()=>{if(R.f===f)return;push();R.f=f;sync();go()}:lockInfo;sg.append(b)}g1.append(sg);c.append(g1);
   const dl=(DIALS[m]||[]).map((d,i)=>[d,i]).filter(([d])=>dialOn(m,d,it.s));
   if(dl.length){const g2=mk('div','stGrp');g2.append(mk('p','stL','Feel'));if(!allowed('dials',it)){g2.append(gateBtn('dials','stBtn','Feel dials',null,it))}else for(const [d,i] of dl){const w=mk('label','stDial');const r=mk('input');r.type='range';r.min=-1;r.max=1;r.step=.05;r.value=R.d[i]||0;r.setAttribute('aria-label',d.a+' to '+d.b);
     r.onpointerdown=r.onkeydown=()=>{if(!r._p){push();r._p=1}};r.oninput=()=>{R.d[i]=+r.value;go()};r.onchange=()=>{r._p=0};w.append(mk('span','',d.a),r,mk('span','',d.b));g2.append(w)}c.append(g2)}
   const g3=mk('div','stGrp');g3.append(mk('p','stL','Palette'));const pl=mk('div','stPals');const own=bt('stPal','<i class="own">Own</i>','Original palette');own.setAttribute('aria-pressed',String(!R.pal));own.onclick=()=>{push();R.pal=null;sync();go()};pl.append(own);
   for(const k of Object.keys(PAL)){const q=PAL[k];if(!q||!q.s||/^__/.test(k)||q.custom)continue;const b=bt('stPal','<i style="background:'+q.bg+'">'+q.s.slice(0,4).concat(q.a||[]).slice(0,5).map(x=>'<b style="background:'+x+'"></b>').join('')+'</i>',q.n||k);b.setAttribute('aria-pressed',String(R.pal===k));b.onclick=()=>{push();R.pal=k;sync();go()};pl.append(b)}g3.append(pl);c.append(g3);
   const r1=mk('div','stRow2');const ns=bt('stBtn','New seed'),un=bt('stBtn','Undo'),rs=bt('stBtn','Reset');un.disabled=!R.hist.length;
   ns.onclick=()=>{push();R.seed=String(Math.floor(Math.random()*1e6)).padStart(6,'0');sync();go()};un.onclick=()=>{const h=R.hist.pop();if(!h)return;Object.assign(R,JSON.parse(h));sync();go()};rs.onclick=()=>{push();Object.assign(R,{f:'o',d:{},pal:null,seed:it.s.seed,extra:null});sync();go()};r1.append(ns,un,rs);c.append(r1);
   const r2=mk('div','stRow2');const kp=bt('stBtn pri','Keep in Studio');kp.onclick=async()=>{const s=remixSettings(it,R),[w,h]=fmtWH(it,R.f);const sc=Math.min(1,540/Math.max(w,h));const cv=renderTo(s,it.palData,w,h,sc*1);const n={id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),v:1,m,s,palData:R.pal?null:it.palData,...(!R.pal&&it.palBase?{palBase:it.palBase}:{}),W:w,H:h,preview:cv.toDataURL('image/jpeg',.86),sentAt:Date.now(),seen:true,lab:'Remix · '+FMTS[R.f][0]};if(!await keep(n))return;paint();note('Kept in Studio')};
   r2.append(kp,gateBtn('fullSize','stBtn','Full size',()=>fullSize(it,remixSettings(it,R),R.f),it));c.append(r2)};
  sync();go()}
 /* ---------- start from here: 6 new seeds + nudges, grown in a band at the top of the Studio ---------- */
 function grow(base){closeAll();const its=[];const rnd=()=>String(100000+Math.floor(Math.random()*900000));const m=base.m;
  for(let j=0;j<6;j++)its.push({R:{f:'o',d:{},pal:null,seed:rnd()},lab:null});(NUDGE[m]||[]).forEach(([n,d,extra])=>{if(Object.keys(d).every(i=>DIALS[m]&&DIALS[m][i]&&dialOn(m,DIALS[m][i],base.s)))its.push({R:{f:'o',d:{...d},pal:null,seed:base.s.seed,extra},lab:n})});
  SF={base,items:its.map((x,j)=>({...base,id:'g'+Date.now().toString(36)+j,s:remixSettings(base,x.R),lab:x.lab,preview:base.preview,pending:1}))};paint();host.scrollIntoView({behavior:'smooth',block:'start'});
  let j=0;const step=()=>{if(!SF||j>=SF.items.length)return;const it=SF.items[j++];try{const [w,h]=fmtWH(it),k=Math.min(1,360/Math.max(w,h));it.preview=renderTo(it.s,it.palData,w,h,k).toDataURL('image/jpeg',.85);it.pending=0;const el=host.querySelector('[data-g="'+it.id+'"] img');if(el)el.src=it.preview,el.parentNode.classList.remove('wait')}catch(_){}setTimeout(step,30)};setTimeout(step,60)}
 function sfView(){const w=mk('div','stSF');const h=mk('div','stSFH');h.append(mk('b','','Started from '+kitOf(SF.base).title),mk('span','stSub','seed '+SF.base.s.seed));const x=bt('stIco',I.x,'Close');x.onclick=()=>{SF=null;paint()};h.append(x);w.append(h);
  const g=mk('div','stGrid');SF.items.forEach(it=>{const t=bt('stTile'+(it.pending?' wait':''),'','Open');t.dataset.g=it.id;const im=mk('img');im.alt='';im.src=it.preview;t.append(im);t.append(mk('span','stTileN',it.lab||'New seed'));t.onclick=()=>openViewer(SF.items,it.id,{keep:1});g.append(t)});
  const more=bt('stBtn','More like this');more.onclick=()=>grow(SF.base);w.append(g,more);return w}
 /* ---------- post kit ---------- */
 const KK='uwStudioKit';const kits=()=>{try{return JSON.parse(localStorage.getItem(KK)||'{}')}catch(_){return{}}};
 function kitOf(it){const k=kits()[it.id]||{};return{n:k.n||0,cn:k.cn||0,title:k.title??mkTitle(it,k.n||0),cap:k.cap??mkCap(it,k.cn||0),tags:k.tags??tagsOf(it)}}
 function openKit(it,src){const p=panel('stKit');const K=kitOf(it);p.append(head('Post kit',()=>p.remove()));const hd=mk('div','stKitH');const im=mk('img');im.src=src||it.preview;im.alt='';hd.append(im,mk('p','stSub','Un³ · '+MN(it.m)+' · seed '+it.s.seed));p.append(hd);
  const save=()=>{const a=kits();a[it.id]={n:K.n,cn:K.cn,title:ti.value,cap:ca.value,tags:tg.value};try{localStorage.setItem(KK,JSON.stringify(a))}catch(_){}};
  const fld=(l,el,btn)=>{const f=mk('div','stFld');const lb=mk('label','',l);if(btn)lb.append(btn);f.append(lb,el);p.append(f);el.addEventListener('input',save);return el};
  const nt1=bt('stLink','New title'),nc=bt('stLink','New caption');const ti=fld('Title',mk('input'),nt1),ca=fld('Caption',mk('textarea'),nc),tg=fld('Hashtags',mk('textarea'));ti.maxLength=80;ca.rows=3;tg.rows=2;ti.value=K.title;ca.value=K.cap;tg.value=K.tags;
  nt1.onclick=()=>{K.n++;ti.value=mkTitle(it,K.n);save()};nc.onclick=()=>{K.cn++;ca.value=mkCap(it,K.cn);save()};
  const cp=bt('stBtn pri','Copy post text');cp.onclick=()=>copy(ti.value+'\n\n'+ca.value+'\n\nUn³ · '+MN(it.m)+' · seed '+it.s.seed+'\n\n'+tg.value,'Post text copied');p.append(cp);
  const cc=bt('stLink','Copy code');const rc=fld('Recipe code',mk('textarea','stCode'),cc);rc.readOnly=true;rc.rows=3;rc.value=code(it);cc.onclick=()=>copy(rc.value,'Recipe code copied')}
 async function copy(t,msg){let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(_){}if(!ok){const ta=mk('textarea');ta.value=t;ta.style.cssText='position:fixed;opacity:0';B.append(ta);ta.select();try{ok=D.execCommand('copy')}catch(_){}ta.remove()}note(ok?msg:'Copy is blocked here. Select the text and copy it.')}
 /* ---------- paste a code ---------- */
 function pasteUI(){const p=panel('stPaste');p.append(head('Paste a code',()=>p.remove()));const ta=mk('textarea','stCode');ta.rows=4;ta.placeholder='UN3:…';const er=mk('p','stTxt stErr','');const go=bt('stBtn pri','Add to Studio');
  go.onclick=async()=>{try{const o=uncode(ta.value);const [w,h]=[o.W,o.H],sc=Math.min(1,540/Math.max(w,h));const cv=renderTo(o.s,o.palData,w,h,sc);const it={id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),v:1,m:o.m,s:o.s,palData:o.palData,...(o.palBase?{palBase:o.palBase}:{}),W:w,H:h,t:o.t,preview:cv.toDataURL('image/jpeg',.86),sentAt:Date.now(),seen:false,lab:'From code'};if(!await keep(it))return;p.remove();paint();badge();note('Added to Studio')}
   catch(e){er.textContent='That code couldn’t be read. Check it starts with UN3: and was copied whole.'}};p.append(ta,er,go);setTimeout(()=>ta.focus(),60)}
 /* ---------- styles ---------- */
 const st=mk('style');st.textContent=`
.stNote{position:fixed;left:50%;top:calc(var(--df-top,64px) + 8px);transform:translate(-50%,-6px);z-index:80;display:flex;align-items:center;gap:14px;padding:10px 14px;border-radius:12px;background:var(--df-surf,#f4f4f5);color:var(--df-pri,#141414);box-shadow:inset 0 0 0 1px var(--df-bord,#ddd),0 4px 16px rgba(0,0,0,.08);font:500 14px/1.2 var(--df-font,system-ui);opacity:0;pointer-events:none;transition:opacity .18s,transform .18s;white-space:nowrap}
.stNote.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}.stNoteB{border:0;background:none;color:inherit;font:600 14px/1 var(--df-font,system-ui);text-decoration:underline;padding:0;cursor:pointer}
.stScrim{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.12)}.stScrim[hidden]{display:none}
.stDrop{position:fixed;z-index:71;width:min(340px,calc(100vw - 16px));padding:6px;border-radius:16px;background:var(--df-bg,#fff);box-shadow:0 0 0 .5px var(--df-line,rgba(0,0,0,.12)),0 12px 32px rgba(0,0,0,.16);display:flex;flex-direction:column;gap:4px;transform:translateY(-8px);opacity:0;transition:transform .18s cubic-bezier(.2,.8,.2,1),opacity .18s;font-family:var(--df-font,system-ui)}
.stDrop.on{transform:none;opacity:1}.stDrop[hidden]{display:none}
.stRow{display:flex;align-items:center;gap:12px;min-height:56px;padding:8px 12px;border:0;border-radius:12px;background:var(--df-surf,#f4f4f5);color:var(--df-pri,#141414);text-align:left;cursor:pointer}
.stRow span{display:flex;flex-direction:column;gap:2px}.stRow b{font:500 15px/1.2 var(--df-font,system-ui)}.stRow em{font:400 13px/1.2 var(--df-font,system-ui);font-style:normal;color:var(--df-sec,#6b6b70)}
.stDrop svg,.stPanel svg,.stHost svg,.stSw svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.stSw{display:flex;gap:2px;padding:2px;margin:8px 0 4px;border-radius:10px;background:var(--df-ctrl,#e8e8ea);max-width:360px;font-family:var(--df-font,system-ui)}
.stSwB{position:relative;flex:1;min-height:34px;border:0;border-radius:8px;background:transparent;color:var(--df-pri,#141414);opacity:.72;font:500 15px/1 var(--df-font,system-ui);cursor:pointer}
.stSwB[aria-selected=true]{background:var(--df-thumb,#fff);opacity:1;box-shadow:0 0 0 .5px var(--df-line,rgba(0,0,0,.1))}
.stDot{position:absolute;top:8px;margin-left:4px;width:7px;height:7px;border-radius:50%;background:#E5484D}.stDot[hidden]{display:none}
#album.stMode>:not(.ahead):not(.stSw):not(.stHost){display:none!important}
.stHost{font-family:var(--df-font,system-ui);color:var(--df-pri,#141414);padding-bottom:40px}.stHost[hidden]{display:none}
.stTop{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:10px 0}.stTop h1{margin:0}
.stChips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 12px}.stChip{min-height:34px;padding:0 14px;border:0;border-radius:999px;background:var(--df-surf,#f4f4f5);color:var(--df-pri,#141414);font:500 14px/1 var(--df-font,system-ui);cursor:pointer}
.stChip[aria-pressed=true]{background:var(--df-sel,#141414);color:var(--df-onsel,#fff)}
.stGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
body.dfW .stGrid{grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}
.stTile{position:relative;aspect-ratio:4/5;padding:0;border:0;border-radius:12px;overflow:hidden;background:var(--df-surf,#f4f4f5);cursor:pointer}
.stTile img{width:100%;height:100%;object-fit:cover;display:block}.stTile.wait img{opacity:.35;filter:blur(2px)}
.stNew{position:absolute;top:8px;left:8px;padding:4px 7px;border-radius:6px;background:var(--df-bg,#fff);color:var(--df-pri,#141414);font:700 11px/1 var(--df-font,system-ui);letter-spacing:.04em}
.stTileN{position:absolute;left:0;right:0;bottom:0;padding:18px 10px 8px;background:linear-gradient(transparent,rgba(0,0,0,.55));color:#fff;font:500 12px/1.2 var(--df-font,system-ui);text-align:left}
.stEmpty,.stTxt{margin:8px 2px;font:400 15px/1.45 var(--df-font,system-ui);color:var(--df-sec,#6b6b70)}.stSub{color:var(--df-sec,#6b6b70);font:400 13px/1.3 var(--df-font,system-ui)}.stErr{color:#C9372C}
.stBtn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 16px;border:0;border-radius:12px;background:var(--df-surf,#f4f4f5);color:var(--df-pri,#141414);font:500 15px/1 var(--df-font,system-ui);cursor:pointer;white-space:nowrap}
.stBtn.pri{background:var(--df-sel,#141414);color:var(--df-onsel,#fff)}.stBtn[disabled]{opacity:.45}.stBtn.stDel{color:#C9372C;background:transparent}
.stLocked{opacity:.7}.stLocked svg{width:15px!important;height:15px!important}
.stIco{width:40px;height:40px;display:grid;place-items:center;border:0;border-radius:12px;background:var(--df-surf,#f4f4f5);color:var(--df-pri,#141414);cursor:pointer}.stIco[disabled]{opacity:.35}
.stLink{border:0;background:none;color:var(--df-sec,#6b6b70);font:500 13px/1 var(--df-font,system-ui);text-decoration:underline;cursor:pointer;margin-left:auto}
.stPanel{position:fixed;inset:0;z-index:75;display:flex;flex-direction:column;gap:10px;padding:calc(env(safe-area-inset-top) + 12px) 16px calc(env(safe-area-inset-bottom) + 16px);background:var(--df-bg,#fff);color:var(--df-pri,#141414);font-family:var(--df-font,system-ui);overflow:auto}
body.dfW .stPanel:not(.stView):not(.stFull):not(.stRemix){inset:auto;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,92vw);max-height:86vh;border-radius:18px;box-shadow:0 0 0 .5px var(--df-line),0 20px 60px rgba(0,0,0,.2)}
.stHead{display:flex;align-items:center;gap:10px;min-height:44px}.stHead>b{font:650 20px/1.2 var(--df-font,system-ui);flex:1}
.stFrame{flex:1;min-height:0;display:flex;align-items:center;justify-content:center}.stImg{max-width:100%;max-height:100%;object-fit:contain;border-radius:6px;-webkit-touch-callout:default}
.stView .stFrame{max-height:58vh}.stFull .stImg{max-height:72vh;align-self:center}
.stNav{display:flex;align-items:center;gap:10px}.stCap{flex:1;text-align:center;font:400 14px/1.3 var(--df-font,system-ui);color:var(--df-sec,#6b6b70)}
.stActs,.stRow2{display:flex;flex-wrap:wrap;gap:8px}.stActs .stBtn{flex:1 1 auto}
.stRemix{gap:12px}.stRxP{position:relative;flex:none;height:42vh;display:flex;align-items:center;justify-content:center;border-radius:14px;background:var(--df-surf,#f4f4f5)}.stRxP.busy .stImg{opacity:.6}
.stRxS{position:absolute;left:10px;bottom:8px;font:500 12px/1 var(--df-font,system-ui);color:var(--df-sec,#6b6b70)}
body.dfW .stRemix{flex-direction:row;flex-wrap:wrap;align-content:flex-start}body.dfW .stRemix .stHead{flex-basis:100%}body.dfW .stRxP{flex:1 1 55%;height:calc(100vh - 120px)}body.dfW .stRxC{flex:0 0 380px}
.stRxC{display:flex;flex-direction:column;gap:10px}.stGrp{background:var(--df-surf,#f4f4f5);border-radius:14px;padding:10px 12px}.stL{margin:0 0 8px;font:500 13px/1 var(--df-font,system-ui);color:var(--df-sec,#6b6b70)}
.stSeg{display:flex;gap:2px;padding:2px;border-radius:10px;background:var(--df-ctrl,#e8e8ea)}.stSegB{flex:1;min-height:34px;border:0;border-radius:8px;background:transparent;color:var(--df-pri,#141414);opacity:.72;font:500 13px/1 var(--df-font,system-ui);cursor:pointer;white-space:nowrap;display:flex;align-items:center;justify-content:center;gap:4px}
.stSegB[aria-pressed=true]{background:var(--df-thumb,#fff);opacity:1;box-shadow:0 0 0 .5px var(--df-line,rgba(0,0,0,.1))}
.stDial{display:grid;grid-template-columns:64px 1fr 64px;align-items:center;gap:8px;font:400 14px/1 var(--df-font,system-ui);margin:6px 0}.stDial span:last-child{text-align:right}.stDial input{width:100%;accent-color:var(--df-pri,#141414)}
.stPals{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px}.stPal{flex:none;padding:3px;border:0;border-radius:10px;background:transparent;cursor:pointer}.stPal[aria-pressed=true]{box-shadow:0 0 0 2px var(--df-pri,#141414)}
.stPal i{display:flex;align-items:flex-end;gap:2px;width:56px;height:36px;padding:4px;border-radius:8px;box-sizing:border-box;font-style:normal}.stPal i b{flex:1;height:60%;border-radius:2px}.stPal i.own{align-items:center;justify-content:center;background:var(--df-ctrl,#e8e8ea);color:var(--df-pri);font:500 12px/1 var(--df-font,system-ui)}
.stKitH{display:flex;gap:12px;align-items:center}.stKitH img{width:72px;height:90px;object-fit:cover;border-radius:8px}
.stFld{display:flex;flex-direction:column;gap:6px}.stFld label{display:flex;align-items:center;font:500 13px/1 var(--df-font,system-ui);color:var(--df-sec,#6b6b70)}
.stFld input,.stFld textarea,.stPaste textarea{width:100%;box-sizing:border-box;padding:10px 12px;border:0;border-radius:10px;background:var(--df-surf,#f4f4f5);color:var(--df-pri,#141414);font:400 15px/1.4 var(--df-font,system-ui);resize:vertical}
.stCode{font-family:ui-monospace,Menlo,monospace!important;font-size:12px!important}
.stList{margin:0;padding-left:0;list-style:none;display:flex;flex-direction:column;gap:8px;font:400 15px/1.3 var(--df-font,system-ui)}.stList li{display:flex;gap:8px;align-items:center}
.stSF{background:var(--df-surf,#f4f4f5);border-radius:16px;padding:12px;margin:6px 0 16px;display:flex;flex-direction:column;gap:10px}.stSFH{display:flex;align-items:center;gap:10px}.stSFH b{font:600 17px/1.2 var(--df-font,system-ui)}.stSFH .stIco{margin-left:auto;background:var(--df-bg,#fff)}
`;D.head.appendChild(st);
 load().then(()=>badge());
 /* Backups (store.js): a piece carries what was written for its post (title, caption, tags) as _kit. Seen or not, and the small picture, don't make it different work. */
 const work=it=>JSON.stringify(['m','W','H','t','lab'].map(k=>it[k]??'').concat([Object.entries(it.s).sort(([a],[b])=>a<b?-1:1),it.palData??null,...(it.palBase?[it.palBase]:[])]));
 UWStore.source('studio',{all:async()=>{const K=kits();return((await tx('readonly',s=>s.getAll()))||[]).map(it=>K[it.id]?{...it,_kit:K[it.id]}:it)},
  valid:r=>!!r&&typeof r.id==='string'&&!!r.id&&!!r.s&&typeof r.s==='object'&&r.W>0&&r.H>0,same:(a,b)=>work(a)===work(b),
  put:async({_kit,...it})=>{for(const k of['m','t','lab'])if(it[k])it[k]=plain(it[k]);it.s=pieceSafe(it.s);await tx('readwrite',s=>s.put(it));if(_kit){const K=kits();if(!K[it.id])UWStore.lsSet(KK,JSON.stringify({...K,[it.id]:_kit}))}},
  done:async()=>{await load();badge();if(studioOn())paint()}});
 /* a picture opened from a file, kept in its own shape */
 async function addPicture(p){const w=p.W||540,h=p.H||675,sc=Math.min(1,540/Math.max(w,h)),m=p.settings.kind||'glyphs';const it={id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),v:1,m,s:p.settings,palData:p.pal||null,...(p.palBase?{palBase:p.palBase}:{}),W:w,H:h,preview:renderTo(p.settings,p.pal,w,h,sc).toDataURL('image/jpeg',.86),sentAt:Date.now(),seen:false,lab:'From picture'};
  if(!await keep(it))return false;badge();if(studioOn())paint();return true}
 return{send,addPicture,saveMenu,openStudio,setMode,items:()=>ITEMS,gate:STUDIO_GATE,price:typeof STUDIO_PRICE_USD!=='undefined'?STUDIO_PRICE_USD:null,allowed,renderTo,remixSettings,code,uncode,DIALS,reload:load}})();
window.UWST=UWST;

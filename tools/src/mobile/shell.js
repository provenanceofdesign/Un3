/* ===== Unwritten. Default UI shell (Rin approved 12-12 7:13 PM; spec glyph-loom/specs/default-ui.md) =====
   Phone layout (<=820 px). Builds header, footer medium row, modes, floating Undo/Redo row and the Studio (top) drawer,
   and proxies every action to the app's existing controls, so behaviour, history and saving stay the app's own. */
(()=>{const MQ=matchMedia('(max-width:820px)');let go=0;const start=()=>{if(go)return;go=1;run()};MQ.addEventListener&&MQ.addEventListener('change',e=>{if(e.matches)start();if(go)document.body.classList.toggle('dfUI',e.matches)});if(MQ.matches)start();
function run(){const B=document.body,D=document,$=s=>D.querySelector(s),SH=()=>window.__uwShell;
 const ic=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`,I={
  menu:ic('<path d="M4 12h16"/><path d="M4 18h16"/><path d="M4 6h16"/>'),
  star:ic('<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>'),
  save:ic('<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>'),
  undo:ic('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>'),
  redo:ic('<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13"/>'),
  shuffle:ic('<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-7.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.972a4 4 0 0 1 3.6 2.2"/><path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"/>'),
  x:ic('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),
  hist:ic('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>'),
  eye:ic('<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>'),
  gear:ic('<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/><circle cx="12" cy="12" r="3"/>'),
  coll:ic('<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>'),
  chev:ic('<path d="m9 18 6-6-6-6"/>'),
  visual:ic('<path d="M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z"/><rect x="3" y="14" width="7" height="7" rx="1"/><circle cx="17.5" cy="17.5" r="3.5"/>'),
  expr:ic('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M13 8H7"/><path d="M17 12H7"/>'),
  motion:ic('<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>'),
  play:ic('<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>'),
  pause:ic('<rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/>')};
 const mk=(t,c,h)=>{const e=D.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e},btn=(c,h,l)=>{const b=mk('button',c,h);b.type='button';if(l)b.setAttribute('aria-label',l);return b};
 const clickEl=s=>{const e=typeof s==='string'?$(s):s;if(e)e.click()};
 /* ---------- appearance (System / Light / Dark) and handedness, independent of Theme ---------- */
 const AK='uwAppear',HK='uwHand',mq=matchMedia('(prefers-color-scheme: dark)');
 const appear=()=>{const v=localStorage.getItem(AK)||'system',d=v==='dark'||(v==='system'&&mq.matches);D.documentElement.dataset.dfMode=d?'dark':'light';return v};
 mq.addEventListener&&mq.addEventListener('change',appear);appear();
 const hand=()=>{const v=localStorage.getItem(HK)||'left';B.classList.toggle('df-right',v==='right');return v};hand();
 B.classList.add('dfUI');
 /* ---------- header: Menu ... [Collect | Save] ---------- */
 const head=mk('header','dfHead');const mb=btn('dfBtn dfMenu',I.menu,'Menu');const grp=mk('div','dfGrp');
 const cb=btn('dfSeg dfCollect',I.star+'<span>Collect</span>','Collect');const sb=btn('dfSeg dfSave',I.save+'<span>Save</span>','Save');grp.append(cb,sb);head.append(mb,mk('span','dfSp'),grp);B.appendChild(head);
 /* ---------- notifications: one region near the header, replace never stack ---------- */
 const nt=mk('div','dfNote');nt.setAttribute('role','status');B.appendChild(nt);let nT=0;
 const note=(m,u)=>{clearTimeout(nT);nt.innerHTML='';nt.append(mk('span','',m));if(u){const b=btn('dfNoteU','Undo');b.onclick=()=>{u();nt.classList.remove('on')};nt.append(b)}nt.classList.add('on');nT=setTimeout(()=>nt.classList.remove('on'),u?3200:1800)};
 cb.onclick=()=>{if(SH()&&SH().inColl&&SH().inColl()){SH().album(true);return}clickEl('#saveFav')/* the result is announced on uw:collect (motion.js), after the save is confirmed */};
 const savePhotos=async()=>{const c=SH()&&SH().cv();if(!c)return;try{const blob=await new Promise(r=>c.toBlob(r,'image/png'));const name='un3-'+((typeof S!=='undefined'&&S.seed)||Date.now())+'.png';const f=new File([blob],name,{type:'image/png'});
   if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}
   const a=mk('a');a.href=URL.createObjectURL(blob);a.download=name;D.body.appendChild(a);a.click();a.remove();note('File exported')}catch(e){if(e&&e.name==='AbortError')return;note('Couldn’t save the image. Try again.')}};
 sb.onclick=e=>{if(e)e.stopPropagation();if(window.UWST)UWST.saveMenu(sb,savePhotos);else savePhotos()};
 /* ---------- footer: medium row above the tab row ---------- */
 const bench=$('.bench'),stabs=bench&&bench.querySelector('.stabs');
 const med=mk('div','dfMed');const mbtn=btn('dfMedBtn','<canvas class="dfTh" width="96" height="96"></canvas><span class="dfMedN"></span>','Change medium');
 const modes=mk('div','dfModes');modes.setAttribute('role','tablist');
 const MODES=[['visual','Visual',I.visual],['expression','Expression',I.expr],['motion','Motion',I.motion]];let mode='visual';
 for(const [k,l,i] of MODES){const b=btn('dfMode',i+'<span>'+l+'</span>',l);b.dataset.mode=k;b.setAttribute('role','tab');modes.appendChild(b)}
 med.append(mbtn,mk('span','dfSp'),modes);
 const alt=mk('div','dfAltTabs');
 if(bench&&stabs){bench.insertBefore(med,stabs);stabs.after(alt)}
 mbtn.onclick=e=>{e.stopPropagation();clickEl('.phType')};
 let thK='',thT=0;const thumb=()=>{const src=$('.phType .trTh'),dst=mbtn.querySelector('.dfTh'),n=(($('.phTN')||{}).textContent||'').trim();const nm=mbtn.querySelector('.dfMedN');if(nm.textContent!==n)nm.textContent=n;const k=n+'|'+(src&&src.width),now=Date.now();if(k===thK&&now-thT<4000)return;thK=k;thT=now;if(src&&src.width){const x=dst.getContext('2d');x.clearRect(0,0,96,96);const s=Math.max(96/src.width,96/src.height);try{x.drawImage(src,(96-src.width*s)/2,(96-src.height*s)/2,src.width*s,src.height*s)}catch(_){}}};
 const setMode=m=>{mode=m;B.dataset.dfMode=m;modes.querySelectorAll('.dfMode').forEach(b=>{const on=b.dataset.mode===m;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
  alt.innerHTML='';if(m==='expression'){const t=btn('dfAltTab',I.expr+'<span>Message</span>','Message');t.onclick=()=>clickEl('.exBtn');alt.append(t);alt.append(mk('p','dfAltNote','More ways to communicate are coming.'))}
  else if(m==='motion'&&window.UWMV&&UWMV.tabs(alt)){}
  else if(m==='motion'){const on=SH()&&SH().drift();const t=btn('dfAltTab',(on?I.pause:I.play)+'<span>'+(on?'Pause':'Play')+'</span>',on?'Pause':'Play');t.onclick=()=>{SH().drift(!SH().drift());setMode('motion')};alt.append(t);alt.append(mk('p','dfAltNote','Play drifts the whole piece slowly. Pause on the moment you want to keep.'))}
  if(m!=='motion'&&window.UWMV)UWMV.close();
  if(m!=='visual'&&B.classList.contains('shOpen'))clickEl('.shDone')};
 addEventListener('uwmv-kind',()=>{if(mode==='motion')setMode('motion')});
 modes.addEventListener('click',e=>{const b=e.target.closest('.dfMode');if(b)setMode(b.dataset.mode)});setMode('visual');
 /* Effects is called Flair now (Rin 12-12) */
 const rename=()=>{D.querySelectorAll('.stabs button span,.shT,.tab span').forEach(s=>{if(s.textContent.trim()==='Effects')s.textContent='Flair'});const st=D.getElementById('savedTitle');if(st&&st.textContent==='Masterpieces')st.textContent='Collection'};
 /* ---------- floating row: [Undo | Redo] ... [shuffle][Done] / Back ... Apply ---------- */
 const fl=mk('div','dfFloat');const ur=mk('div','dfUR');const ub=btn('dfUi',I.undo,'Undo'),rb=btn('dfUi',I.redo,'Redo');ur.append(ub,rb);
 const right=mk('div','dfRight');const shf=btn('dfBtn dfShuf',I.shuffle,'Randomize this tab'),dn=btn('dfDone','Done','Done');right.append(shf,dn);
 const pv=mk('div','dfPv');const pBack=btn('dfPvB','Back','Back'),pApply=btn('dfPvA','Apply','Apply');pv.append(pBack,mk('span','dfSp'),pApply);
 fl.append(ur,mk('span','dfSp'),right,pv);B.appendChild(fl);
 ub.onclick=()=>clickEl('#back');rb.onclick=()=>clickEl('#fwd');shf.onclick=()=>clickEl('.shDice');dn.onclick=()=>{if(B.classList.contains('mvOpen')&&window.UWMV){UWMV.close();return}clickEl('.shDone')};
 let pick0=null;pApply.onclick=()=>{pick0=null;clickEl('.shDone')};pBack.onclick=()=>{if(window.UWWS&&UWWS.picking())UWWS.pickEnd(false);pick0=null;clickEl('.shDone')};
 /* ---------- Studio (top) drawer ---------- */
 const top=mk('div','dfTop');top.setAttribute('role','dialog');top.setAttribute('aria-label','Menu');top.hidden=true;
 top.innerHTML=`<div class="dfTopH"><button type="button" class="dfBtn dfTopX" aria-label="Close">${I.x}</button><b>Menu</b><button type="button" class="dfBtn dfTopSet" aria-label="Settings">${I.gear}</button></div>
  <button type="button" class="dfCard dfColl"><span class="dfCardT">${I.coll}<b>Collection</b><em class="dfCount"></em>${I.chev}</span><span class="dfThumbs"></span></button>
  <div class="dfList"><button type="button" class="dfRow dfHist">${I.hist}<span>History</span>${I.chev}</button><button type="button" class="dfRow dfView">${I.eye}<span>View art</span>${I.chev}</button><button type="button" class="dfRow dfAgain"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg><span>Start something new</span>${I.chev}</button><button type="button" class="dfRow dfSetR">${I.gear}<span>Settings</span>${I.chev}</button></div>`;
 const scrim=mk('div','dfScrim');scrim.hidden=true;B.append(scrim,top);let suspended=null;
 const curTabBtn=()=>stabs&&stabs.querySelector('button[aria-selected=true],button.on');
 const openTop=on=>{if(on){suspended=B.classList.contains('shOpen')?((curTabBtn()||{}).textContent||'').trim():null;if(suspended)clickEl('.shDone');fillTop()}
  top.hidden=!on;scrim.hidden=!on;B.classList.toggle('dfTopOpen',on);
  if(!on&&suspended){const t=[...(stabs?stabs.querySelectorAll('button'):[])].find(b=>b.textContent.trim()===suspended);suspended=null;if(t)setTimeout(()=>t.click(),60)}};
 const fillTop=()=>{const cards=[...D.querySelectorAll('#favs .fav')],n=cards.length,fv=cards.map(e=>{const t=e.querySelector('.th'),m=t&&(t.style.backgroundImage||'').match(/url\(["']?(data:image\/jpeg;base64,[A-Za-z0-9+/=]+)["']?\)/);return m?m[1]:''}).filter(Boolean);top.querySelector('.dfCount').textContent=n?String(n):'';const th=top.querySelector('.dfThumbs');th.innerHTML='';
  if(!n){th.append(mk('span','dfEmpty','Nothing collected yet. Tap Collect to keep an artwork here.'));return}
  fv.slice(0,4).forEach(f=>{const c=mk('canvas','dfT');c.width=120;c.height=150;const s=new Image();s.onload=()=>{try{const x=c.getContext('2d'),w=s.naturalWidth,h=s.naturalHeight,k=Math.max(120/w,150/h);x.drawImage(s,(120-w*k)/2,(150-h*k)/2,w*k,h*k)}catch(_){}};s.src=f;th.append(c)})};
 mb.onclick=()=>openTop(top.hidden);top.querySelector('.dfTopX').onclick=()=>openTop(false);scrim.onclick=()=>openTop(false);
 top.querySelector('.dfTopSet').onclick=()=>{openTop(false);suspended=null;clickEl('.phSet')};
 top.querySelector('.dfColl').onclick=()=>{openTop(false);suspended=null;SH()&&SH().album(true)};
 top.querySelector('.dfHist').onclick=()=>{suspended=null;openTop(false);clickEl('#histBtn')};
 top.querySelector('.dfView').onclick=()=>{openTop(false);suspended=null;clickEl('.phEye')};
 /* ---------- Settings: Appearance + Undo side ---------- */
 const ms=$('#moreSheet');if(ms&&!ms.querySelector('.dfSetA')){const sec=mk('section','dfSetA');
  const seg=(k,lab,opts,get,set)=>{const w=mk('div','dfSetRow');w.append(mk('div','lbl',lab));const g=mk('div','dfSegc');for(const [v,l] of opts){const b=btn('dfSegB',l);b.dataset.v=v;b.onclick=()=>{set(v);paint()};g.append(b)}w.append(g);const paint=()=>g.querySelectorAll('.dfSegB').forEach(b=>b.classList.toggle('on',b.dataset.v===get()));paint();return w};
  sec.append(seg(AK,'Appearance',[['system','System'],['light','Light'],['dark','Dark']],()=>localStorage.getItem(AK)||'system',v=>{localStorage.setItem(AK,v);appear()}),
   seg(HK,'Undo and Redo',[['left','Left side'],['right','Right side (left-handed)']],()=>localStorage.getItem(HK)||'left',v=>{localStorage.setItem(HK,v);hand();place()}));
  ms.insertBefore(sec,ms.firstElementChild&&ms.firstElementChild.nextSibling)}
 /* ---------- layout: canvas between header and footer; floating row 10 pt above footer or drawer ---------- */
 function heavy(){rename();thumb();try{const on=!!(SH()&&SH().inColl&&SH().inColl());if(cb.classList.contains('on')!==on){cb.classList.toggle('on',on);cb.setAttribute('aria-label',on?'In Collection, open it':'Collect')}}catch(_){}}
 let footC=-1,footT=0,footV=-1;
 function place(){const open=B.classList.contains('shOpen')||B.classList.contains('mvOpen'),sel=B.classList.contains('m-sel'),view=B.classList.contains('pv')||B.classList.contains('preview')||B.classList.contains('album-open')||B.classList.contains('sheet-more')||!top.hidden;
  if(sel&&pick0==null&&SH()){pick0=SH().hist().hi}if(!sel&&!open)pick0=null;
  B.classList.toggle('dfOpen',open);B.classList.toggle('dfSel',sel);if(sel&&B.dataset.sh==='peek'){B.dataset.sh='half';pBack.click();return}
  const bt=bench?(()=>{if(window.uwSheetTop)return uwSheetTop(bench);/* 12-14 motion.js: the drawer's visual edge */let t=bench.getBoundingClientRect().top;try{const m=getComputedStyle(bench).transform;if(m&&m!=='none')t-=new DOMMatrix(m).m42}catch(_){}return t})():innerHeight;fl.style.bottom=Math.max(0,innerHeight-bt+10)+'px';fl.hidden=!!view||(!open&&!sel&&mode!=='visual'&&false);
  const hb=Math.round(head.getBoundingClientRect().bottom);if(hb!==place.hb){place.hb=hb;D.documentElement.style.setProperty('--df-top',hb+'px')}if(!open&&!sel){/* only follow the closed footer once it has stopped moving, so the canvas never resizes mid-animation */const f=Math.round(innerHeight-bt),now=performance.now();if(f!==footC){footC=f;footT=now;setTimeout(soon,320)}else if(now-footT>280&&f!==footV){footV=f;D.documentElement.style.setProperty('--df-foot',f+'px')}}
  /* undo / redo availability mirrors the app's own buttons */
  const bk=$('#back'),fw=$('#fwd');ub.disabled=!!(bk&&bk.disabled);rb.disabled=!!(fw&&fw.disabled);
  modes.querySelectorAll('.dfMode').forEach(b=>b.classList.toggle('on',b.dataset.mode===mode))}
 let q=0;const soon=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;place()})};
 new MutationObserver(soon).observe(B,{attributes:true,attributeFilter:['class','data-kind']});
 ['#back','#fwd'].forEach(s=>{const e=$(s);if(e)new MutationObserver(soon).observe(e,{attributes:true})});
 const tn=$('.phTN');if(tn)new MutationObserver(()=>setTimeout(soon,80)).observe(tn,{childList:true,characterData:true,subtree:true});
 if(bench&&window.ResizeObserver)new ResizeObserver(soon).observe(bench);addEventListener('resize',soon);D.addEventListener('click',()=>setTimeout(()=>{heavy();soon()},60),true);setInterval(()=>{heavy();place()},1000);heavy();place();
 window.__dfShell={place,openTop,setMode,note}}})();

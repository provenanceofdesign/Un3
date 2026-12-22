/* ===== Unwritten. Default UI, wide layout (window >= 821 px: Mac, iPad landscape). Spec glyph-loom/specs/default-ui-large.md §2 =====
   Header Menu + [Collect | Save]; canvas fills the left; Undo/Redo pill bottom-left of the canvas;
   permanent right panel: medium button + modes, four tabs, tab title + Randomize, rows. Follows the window width live. */
(()=>{const B=document.body,D=document,$=s=>D.querySelector(s),SH=()=>window.__uwShell;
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
 const AK='uwAppear',HK='uwHand',mqd=matchMedia('(prefers-color-scheme: dark)');
 const appear=()=>{const v=localStorage.getItem(AK)||'system',d=v==='dark'||(v==='system'&&mqd.matches);D.documentElement.dataset.dfMode=d?'dark':'light';return v};
 mqd.addEventListener&&mqd.addEventListener('change',appear);appear();
 let built=false,mode='visual',el={};
 const note=(m)=>{const nt=el.nt;clearTimeout(nt._t);nt.innerHTML='';nt.append(mk('span','',m));nt.classList.add('on');nt._t=setTimeout(()=>nt.classList.remove('on'),1800)};
 function build(){const top=$('header.top'),wall=$('main.wall'),ins=$('aside.insp');if(!top||!wall||!ins)return false;const bench=ins.querySelector('.bench'),tabs=bench&&bench.querySelector('.tabs'),tr=bench&&bench.querySelector('.typeRow');if(!tabs||!tr)return false;
  /* header */
  const hd=mk('div','dfwHead');const mb=btn('dfBtn dfwMenu',I.menu,'Menu');const g=mk('div','dfGrp');const cb=btn('dfSeg dfCollect dfwCollect',I.star+'<span>Collect</span>','Collect'),sb=btn('dfSeg dfSave',I.save+'<span>Save</span>','Save');g.append(cb,sb);hd.append(mb,mk('span','dfSp'),g);top.appendChild(hd);
  el.nt=mk('div','dfNote dfwNote');el.nt.setAttribute('role','status');B.appendChild(el.nt);
  cb.onclick=()=>{if(SH()&&SH().inColl&&SH().inColl()){SH().album(true);return}clickEl('#saveFav')/* the result is announced on uw:collect (motion.js), after the save is confirmed */};
  const savePhotos=async()=>{const c=SH()&&SH().cv();if(!c)return;try{const blob=await new Promise(r=>c.toBlob(r,'image/png'));const name='un3-'+((typeof S!=='undefined'&&S.seed)||Date.now())+'.png';const f=new File([blob],name,{type:'image/png'});
   if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}
   const a=mk('a');a.href=URL.createObjectURL(blob);a.download=name;D.body.appendChild(a);a.click();a.remove();note('File exported')}catch(e){if(e&&e.name==='AbortError')return;note('Couldn’t save the image. Try again.')}};
  sb.onclick=e=>{if(e)e.stopPropagation();if(window.UWST)UWST.saveMenu(sb,savePhotos);else savePhotos()};
  el.cb=cb;
  /* undo / redo pill, bottom-left of the canvas */
  const ur=mk('div','dfUR dfwUR');const ub=btn('dfURb',I.undo,'Undo'),rb=btn('dfURb',I.redo,'Redo');ub.onclick=()=>clickEl('#back');rb.onclick=()=>clickEl('#fwd');ur.append(ub,rb);wall.appendChild(ur);el.ub=ub;el.rb=rb;
  /* panel: medium button + modes */
  const med=mk('div','dfwMed');const mbt=btn('dfMedBtn dfwMedBtn','<canvas class="dfTh" width="96" height="96"></canvas><span class="dfMedN"></span>','Change medium');mbt.onclick=()=>clickEl(tr.querySelector('.trBtn'));
  const modes=mk('div','dfModes');[['visual','Visual',I.visual],['expression','Expression',I.expr],['motion','Motion',I.motion]].forEach(([k,l,i])=>{const b=btn('dfMode',i+'<span>'+l+'</span>',l);b.dataset.mode=k;b.onclick=()=>{mode=k;B.dataset.dfwMode=k;sync()};modes.append(b)});
  med.append(mbt,modes);bench.insertBefore(med,bench.firstChild);el.mbt=mbt;el.modes=modes;el.tr=tr;
  /* title row: tab name + Randomize (this tab only) */
  const tt=mk('div','dfwTitle');const tb=mk('b');const rz=btn('dfBtn dfwRand',I.shuffle,'Randomize this tab');rz.onclick=()=>clickEl('.acts .actDice');const px=btn('dfBtn dfwPickX',I.x,'Close mediums');px.onclick=()=>clickEl(tr.querySelector('.trBtn'));const su=btn('dfwSur','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/></svg><span>Randomize all</span>','Randomize all');su.onclick=()=>clickEl('#surprise');tt.append(tb,su,rz,px);tabs.after(tt);el.tb=tb;
  /* Expression / Motion content */
  const alt=mk('div','dfwAlt');const msg=btn('dfwAltB',I.expr+'<span>Message</span>','Message');msg.onclick=()=>clickEl('.exBtn');
  const play=btn('dfwAltB dfwPlay',I.play+'<span>Play</span>','Play');play.onclick=()=>{const s=SH();if(s)s.drift(!s.drift());sync()};
  const an=mk('p','dfwAltN');const mvH=mk('div','dfwMv');mvH.hidden=true;alt.append(msg,play,an,mvH);tt.after(alt);el.play=play;el.an=an;el.mv=mvH;
  /* Studio (top) drawer from Menu */
  const scr=mk('div','dfScrim dfwScrim');scr.hidden=true;const dr=mk('div','dfTop dfwTop');dr.hidden=true;
  dr.innerHTML=`<div class="dfTopH"><button type="button" class="dfBtn dfwX" aria-label="Close">${I.x}</button><b>Menu</b><button type="button" class="dfBtn dfwGear" aria-label="Settings">${I.gear}</button></div>
   <button type="button" class="dfCard dfwColl"><span class="dfCardT">${I.coll}<b>Collection</b><em class="dfCount"></em>${I.chev}</span></button>
   <div class="dfList"><button type="button" class="dfRow dfwHist">${I.hist}<span>History</span>${I.chev}</button><button type="button" class="dfRow dfwView">${I.eye}<span>View art</span>${I.chev}</button><button type="button" class="dfRow dfAgain"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg><span>Start something new</span>${I.chev}</button><button type="button" class="dfRow dfSetR">${I.gear}<span>Settings</span>${I.chev}</button></div>`;
  B.append(scr,dr);const shut=()=>{dr.hidden=true;scr.hidden=true};mb.onclick=()=>{const n=($('#albumBadge')||{}).textContent||'';dr.querySelector('.dfCount').textContent=n.trim();dr.hidden=false;scr.hidden=false};
  scr.onclick=shut;dr.querySelector('.dfwX').onclick=shut;dr.querySelector('.dfwGear').onclick=()=>{shut();clickEl('#moreBtn')};dr.querySelector('.dfwColl').onclick=()=>{shut();SH()&&SH().album(true)};
  dr.querySelector('.dfwHist').onclick=()=>{shut();clickEl('#histBtn')};dr.querySelector('.dfwView').onclick=()=>{shut();clickEl('.acts .pvBtn')};
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!dr.hidden)shut()});
  /* Settings: Appearance (independent of Theme) */
  const ms=$('#moreSheet');if(ms&&!ms.querySelector('.dfSetA')){const w=mk('div','dfSetRow dfSetA');w.append(mk('div','lbl','Appearance'));const sg=mk('div','dfSegc');[['system','System'],['light','Light'],['dark','Dark']].forEach(([v,l])=>{const b=btn('dfSegB',l);b.dataset.v=v;b.onclick=()=>{localStorage.setItem(AK,v);appear();paint()};sg.append(b)});w.append(sg);const paint=()=>sg.querySelectorAll('.dfSegB').forEach(b=>b.classList.toggle('on',b.dataset.v===(localStorage.getItem(AK)||'system')));paint();const h=ms.querySelector('h2,h3,.sheetH,.shH');(h&&h.parentElement===ms?h:ms.firstElementChild).after(w)}
  return true}
 let thK='';
 function sync(){const on=B.classList.contains('deskcap')&&!B.classList.contains('ph2')&&innerWidth>820;B.classList.toggle('dfW',on);if(!on){sync.was=0;B.classList.remove('dfwPick');return}if(!built){built=build();if(!built){B.classList.remove('dfW');return}}
  const s=SH();
  {const t0=$('.tabs .tab[aria-selected=true]'),k=t0&&t0.dataset.tab;/* coming from the phone layout or Secret: back to Marks. Kind = the medium picker, opened by the medium button */if(!t0||(k==='kind'&&!sync.was)){const m=$('.tabs .tab[data-tab=marks]');m&&m.click()}sync.was=1;B.classList.toggle('dfwPick',!!t0&&k==='kind'&&sync.was)}
  const tab=$('.tabs .tab[aria-selected=true]');let tn=tab?(tab.getAttribute('aria-label')||''):'';if(tn==='Effects')tn='Flair';if(tab&&tab.dataset.tab==='kind')tn='Medium';el.tb.textContent=tn;
  D.querySelectorAll('.tabs .tab').forEach(t=>{if(t.getAttribute('aria-label')==='Effects'){t.setAttribute('aria-label','Flair');t.title='Flair'}const w=D.createTreeWalker(t,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())if(n.nodeValue.trim()==='Effects')n.nodeValue='Flair'});
  const n=((el.tr.querySelector('.trN')||{}).textContent||'').trim(),src=D.getElementById('cv');/* live art copy (the old .trTh is hidden here, so it is never drawn) */const nm=el.mbt.querySelector('.dfMedN');if(nm.textContent!==n)nm.textContent=n;
  const k=n+'|'+(src&&src.width)+'|'+Math.floor(Date.now()/4000);if(k!==thK&&src&&src.width){thK=k;const x=el.mbt.querySelector('canvas').getContext('2d');x.clearRect(0,0,96,96);const sc=Math.max(96/src.width,96/src.height);try{x.drawImage(src,(96-src.width*sc)/2,(96-src.height*sc)/2,src.width*sc,src.height*sc)}catch(_){}}
  const bk=$('#back'),fw=$('#fwd');el.ub.disabled=!!(bk&&bk.disabled);el.rb.disabled=!!(fw&&fw.disabled);
  el.modes.querySelectorAll('.dfMode').forEach(b=>b.classList.toggle('on',b.dataset.mode===mode));B.dataset.dfwMode=mode;
  const pl=!!(s&&s.drift());el.play.innerHTML=(pl?I.pause:I.play)+'<span>'+(pl?'Pause':'Play')+'</span>';el.an.textContent=mode==='motion'?'Play drifts the whole piece slowly. Pause on the moment you want to keep.':'More ways to communicate are coming.';
  {const mv=mode==='motion'&&window.UWMV&&UWMV.supports();el.play.hidden=!!mv;el.an.hidden=!!mv;if(mv&&!el.mv.dataset.on){el.mv.dataset.on='1';el.mv.hidden=false;UWMV.mountWide(el.mv)}else if(!mv&&el.mv.dataset.on){delete el.mv.dataset.on;el.mv.hidden=true;el.mv.innerHTML='';UWMV.unmountWide()}}
  try{const on2=!!(s&&s.inColl&&s.inColl());el.cb.classList.toggle('on',on2)}catch(_){}
  try{const fr=$('#frame'),bg=s&&s.PALE().bg;if(fr&&bg&&fr.dataset.dfwbg!==bg){fr.dataset.dfwbg=bg;fr.style.setProperty('background',bg,'important')}}catch(_){}}
 addEventListener('resize',()=>setTimeout(sync,60));D.addEventListener('click',()=>setTimeout(sync,60),true);setInterval(sync,800);setTimeout(sync,50);sync()})();

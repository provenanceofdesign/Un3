/* ===== Workspace (v125 redesign, Rin 12-21). One layer over the modules' own controls: it decides where a control lives and how it is shown;
   what a control does stays in its module. Wide: section rail + property lines. Phone and iPad portrait: one bar + drawer, same sections, same order. ===== */
window.UWWS=(()=>{const D=document,B=D.body,$=(s,r)=>(r||D).querySelector(s),$$=(s,r)=>[...(r||D).querySelectorAll(s)];
 /* the panel's own observer watches `hidden`: writing it again, even with the same value, would wake tidy() on every frame */
 const hideIf=(e,v)=>{v=!!v;if(e.hidden!==v)e.hidden=v};
 const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${WS_ICON[k]||k}</svg>`;
 const mk=(t,c,h)=>{const e=D.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
 const btn=(c,h,l)=>{const b=mk('button',c,h);b.type='button';if(l)b.setAttribute('aria-label',l);return b};
 const wide=()=>B.classList.contains('dfW'),phone=()=>B.classList.contains('ph2')&&B.classList.contains('dfUI');
 const kind=()=>B.dataset.kind||'glyphs',vis=e=>!!e&&e.offsetParent!==null,kname=k=>((window.__WS&&__WS.KD[k])||{}).n||k;
 const secs=k=>WS_SEC[k||kind()]||[];
 B.classList.add('ws');
 /* ---------- 1. rows go to their section ---------- */
 const WRAP={glyphs:'glRows',score:'svWrap',burst:'buWrap',formula:'fmWrap'};
 const pn=k=>$(`.panel[data-panel="${k}"]`);let rowsOf={};
 function arrange(){const F=D.createDocumentFragment();
  for(const k in WS_SEC)for(const [id,name,,host,rows] of WS_SEC[k]){const box=mk('div','crows wsSec '+(WRAP[k]||'krWrap kr-'+k));box.dataset.k=k;box.dataset.s=id;box.hidden=true;let h=null;
   for(const r of rows){if(r[0]==='#'){h=mk('div','crH',r.slice(1));box.append(h);continue}
    const e=r[0]==='.'?$(r):$(`.crow[data-row="${r}"]`);if(!e){console.warn('workspace: no row',k,r);continue}box.append(e);if(e.dataset.row)rowsOf[e.dataset.row]={k,s:id,host}}
   pn(host).append(box)}
  /* sparkles and map lines are drawn over the finished art, like glow and grain */
  const deco=$('.fxDeco'),fx=pn('effects');if(deco&&fx)fx.append(deco);
  for(const [from,lab,to] of WS_MOVE){const a=$(`.crow[data-row="${from}"]`),b=$(`.crow[data-row="${to}"] .crBody`);if(!a||!b)continue;const g=$$('.crBody>.grp',a).find(g=>label(g)===lab);if(g){g.dataset.from=from;b.append(g)}}
  /* Glyphs' Detail and Warp are two ordinary numbers. The older pad drew over them; now they get the same place control as everything else, and two lines in Compose */
  {const b=$('.crow[data-row="dist"] .crBody'),L=['scale','warp'].map(i=>D.getElementById(i));if(b&&L.every(Boolean)){const g=mk('div','grp');for(const i of L){const l=i.previousElementSibling,t=i.nextElementSibling,n=$('span',l),q=$('.info',l);if(n){n.classList.add('lt');if(q)n.append(' ',q)}g.append(l,i,t)}b.append(g)}}
  names();new MutationObserver(ms=>{if(ms.some(m=>m.target.dataset&&m.target.dataset.row==='fspark'))names()}).observe(fx,{subtree:true,childList:true})}
 const labEl=g=>$(':scope>.lbl .lt',g)||$(':scope>.lbl',g),label=g=>{const l=labEl(g);return l?(l._n||l.textContent.trim()):''};
 function names(){for(const q in WS_NAME){const [r,l]=q.split('/'),row=$(`.crow[data-row="${r}"]`);
   if(!l){const b=row&&$('.crTx>b',row);if(b&&b.textContent!==WS_NAME[q])b.textContent=WS_NAME[q];continue}
   for(const g of $$(`.crow[data-row="${r}"] .crBody>.grp,.grp[data-from="${r}"]`)){const e=labEl(g);if(e&&label(g)===l){e._n=l;e.textContent=WS_NAME[q];$$(':scope>.tuner',g).forEach(t=>t.setAttribute('aria-label',WS_NAME[q]))}}}}
 /* ---------- 2. property lines ---------- */
 const MUL=new Set(WS_MULTI),isMul=c=>MUL.has(c.id)||/^\[/.test(c.dataset.val||'');
 const shown=e=>e&&!e.hidden&&getComputedStyle(e).display!=='none';
 function dress(row){const body=$(':scope>.crBody',row);if(!body)return;const id=row.dataset.row,fold=WS_FOLD.has(id);row.classList.toggle('wsFold',fold);row.classList.toggle('wsLive',!fold);
  const T=$('.crTx>b',row).textContent.trim();
  let n=0,last=null,plain=0;
  for(const g of $$(':scope>.grp',body)){g.classList.remove('wsNil');const parts=[...g.children].filter(c=>!c.matches('.why,.tunsrc,.hint1')&&(shown(c)||c.matches('.wsHid')));const any=parts.length>0&&!g.hidden&&getComputedStyle(g).display!=='none';g.classList.toggle('wsNil',!any&&!g.hidden);if(!any)continue;n++;last=g;if(!parts.some(p=>p.matches('.lbl')))plain++;
   /* chips next to their name when they are few and short */
   const cs=parts.filter(p=>p.matches('.chips')),tn=parts.filter(p=>p.matches('.tuner'));
   for(const c of cs){const ch=[...c.children].filter(x=>x.matches('.chip')&&!x.hidden),len=ch.reduce((s,x)=>s+x.textContent.trim().length,0);
    const sw=!!onOff(ch);c.classList.toggle('wsSw',sw);if(sw)toggle(c,ch,T,g);
    const pics=WSP.pics(c)||c.classList.contains('pvs');c.classList.toggle('wsIn',!pics&&!sw&&!isMul(c)&&parts.some(p=>p.matches('.lbl'))&&ch.length<=3&&len<=16);
    c.classList.toggle('wsSeg',!pics&&!sw&&!isMul(c)&&ch.length>1&&ch.length<=4&&len<=26);
    c.classList.toggle('wsMul',isMul(c));if(isMul(c))c.setAttribute('aria-description','Choose any number')}
   g.classList.toggle('wsLine',cs.length===1&&!tn.length&&(cs[0].classList.contains('wsIn')||cs[0].classList.contains('wsSw')));
   if(id==='kr_flField'){/* the centre of a current is one place: its two numbers share one line group, so they get one pad */const q=$$('.oSel>.grp',g);if(q.length===2&&!q[0]._one){q[0]._one=1;q[0].append(...[...q[1].children].filter(e=>!e.matches('.why')));q[1].hidden=true;q[1].classList.add('wsNil');WSP.pairs(q[0]);/* the pad moves one point on the art: taking hold of either names it */const p=$('.wsPad',q[0]),E=UWOBJ.reg.find(r=>r.cfg.id==='flCtr');if(p&&E)for(const ev of ['pointerdown','focus'])p.addEventListener(ev,()=>E.CM&&!E.CM.sel.length&&E.CM.select([0],0))}}
   /* trial: one place is one pad, in every medium. Across and Down that sit in two groups next to each other become one */
   {const nm=e=>{const l=$(':scope>.lbl',e);return l?l.textContent.trim():''};for(const a of g.classList.contains('grp')?[g,...$$('.grp',g)]:$$('.grp',g)){const b=a.nextElementSibling;if(id==='kr_flField'||a._one||!b||!b.matches('.grp')||!/^Across/.test(nm(a))||!/^Down/.test(nm(b)))continue;a._one=1;a.append(...[...b.children].filter(e=>!e.matches('.why')));b.classList.add('wsNil');WSP.pairs(a)}}
   WSP.pairs(g);for(const t of tn)special(t);
   g.classList.toggle('wsSay',parts.length===1&&parts[0].matches('.lbl')&&!!$(':scope>.why',g));
   for(const b of $$('.chip',g))if(/^(Snapping|Only selected handles|Preview selected alone)$/.test(b.textContent.trim()))b.classList.add('wsSwC')}
  /* a stepper goes when the slider it drives goes */
  for(const t of $$('.tuner.wsHide',body)){const w=t.nextElementSibling,i=t.previousElementSibling,lb=i&&i.previousElementSibling;if(w&&w.matches('.wsStep,.wsDial'))hideIf(w,t.hidden||t.style.display==='none'||!!(lb&&(lb.hidden||lb.style.display==='none')))}
  for(const g of $$('.svSP .grp',body))for(const t of $$(':scope>.tuner',g))special(t);
  /* a long summary says its first thing */
  if(fold&&id.slice(0,5)!=='kr_au'){const L=$$('.crTags>i',row);if(L.length>1&&L.map(x=>x.textContent).join(', ').length>20)L.slice(1).forEach(x=>{if(!x.hidden)x.hidden=true})}
  /* one property in the row: its line carries the row's name */
  const one=!fold&&n===1&&last&&(plain===1||$$(':scope>.lbl',last).filter(e=>shown(e)||e.matches('.wsHid')).length===1),l=last&&labEl(last),/* a chooser on its own lines: the row's name is the heading, its inner name would say it twice */lb=l&&l.closest('.lbl'),pick=one&&!plain&&lb&&lb.matches('div.lbl')&&!last.classList.contains('wsLine');
  $$('.crBody>.grp>div.lbl.wsHid',row).forEach(e=>{if(!(pick&&e===lb))e.classList.remove('wsHid')});if(pick)lb.classList.add('wsHid');
  const f1=$$(':scope>.crBody>.grp',row).find(g=>!g.hidden&&!g.classList.contains('wsNil')&&labEl(g)),fl=f1&&labEl(f1);row.classList.toggle('wsNoH',!fold&&(!one&&!!fl&&!fl.closest('.lbl').classList.contains('wsHid')&&fl.textContent.trim()===T||T===tName.textContent&&row===[...row.parentElement.children].find(x=>!x.hidden&&!x.classList.contains('wsEmpty'))));
  row.classList.toggle('wsOne',!!one&&!plain&&!pick);row.classList.toggle('wsOneC',!!one&&!!plain&&last.classList.contains('wsLine'));
  for(const g of $$(':scope>.grp',body)){const e=labEl(g);if(!e||e._row==null)continue;if(!(one&&g===last)){e.textContent=e._row;e._row=null}}
  if(one&&!plain&&!pick&&l&&l._row==null&&l.textContent.trim()!==T){l._row=l.textContent.trim();l.textContent=T}
  row.classList.toggle('wsEmpty',n===0&&!$('.crBody>:not(.grp)',row));
  const h=$('.crHead',row);if(fold)h.removeAttribute('tabindex');else h.tabIndex=-1}
 /* [off, on] when two buttons are really one switch */
 const onOff=ch=>{if(ch.length!==2)return null;const o=ch.map(x=>/^(off|none|no)$/i.test(x.dataset.k||'')||/^(off|none|no \w+)$/i.test(x.textContent.trim())?0:1);return o[0]+o[1]===1?(o[0]?[ch[1],ch[0]]:ch):null};
 /* on / off: one switch. The module's two buttons stay underneath and do the work */
 function toggle(c,ch,T,g){let s=$(':scope>.wsToggle',c);if(!s){s=btn('wsToggle','<i></i>');s.setAttribute('role','switch');s.onclick=e=>{e.stopPropagation();const on=s.getAttribute('aria-checked')==='true';const b=onOff([...c.querySelectorAll('.chip')])[on?0:1];b&&b.click();setTimeout(tidy,0)};c.append(s)}
  const lb=labEl(g);s.setAttribute('aria-label',(lb&&lb.textContent.trim())||T);s.setAttribute('aria-checked',String(onOff(ch)[1].getAttribute('aria-pressed')==='true'))}
 /* small whole numbers get steps, angles get a dial. Both drive the same slider */
 function special(t){const inp=t.previousElementSibling;if(!inp||inp.type!=='range'||t._ws!=null)return;const L=inp.previousElementSibling&&inp.previousElementSibling.matches('.lbl')?inp.previousElementSibling:null,b=L&&L.querySelector('b');if(!b){t._ws='';return}if(!b.textContent.trim()&&!L.querySelector('input'))return;
  const mn=+inp.min,mx=+inp.max,st=+inp.step||1,span=mx-mn,PK=UWPROP.numKind(inp);UWPROP.num(inp);inp._pk=PK;
  const key=(k,s)=>t.dispatchEvent(new KeyboardEvent('keydown',{key:k,shiftKey:!!s,bubbles:true,cancelable:true}));
  if(PK==='count'){t._ws='step';t.classList.add('wsHide');const w=mk('span','wsStep');const m=btn('',ic('<path d="M5 12h14"/>'),'Less '+t.getAttribute('aria-label')),p=btn('',ic('<path d="M5 12h14"/><path d="M12 5v14"/>'),'More '+t.getAttribute('aria-label'));
   m.onclick=e=>{e.preventDefault();e.stopPropagation();key('ArrowLeft')};p.onclick=e=>{e.preventDefault();e.stopPropagation();key('ArrowRight')};b.replaceWith(w);w.append(m,b,p);t.insertAdjacentElement('afterend',w);t._step=w;
   const lim=()=>{m.disabled=+inp.value<=mn;p.disabled=+inp.value>=mx};lim();inp.addEventListener('input',lim);const d=inp._tun;inp._tun=()=>{d&&d();lim()};return}
  if(PK==='angle'&&inp.dataset.key==='cyRot'){t._ws='cam';return}
  if(PK==='angle'){t._ws='dial';t.classList.add('wsHide');const c=btn('wsDial','<i></i>',t.getAttribute('aria-label')+', turn');c.setAttribute('role','slider');t.insertAdjacentElement('afterend',c);
   const paint=()=>{c.style.setProperty('--a',(+inp.value)+'deg');c.setAttribute('aria-valuenow',inp.value);c.setAttribute('aria-valuemin',mn);c.setAttribute('aria-valuemax',mx);c.setAttribute('aria-valuetext',Math.round(+inp.value)+' degrees')};paint();inp.addEventListener('input',paint);const d=inp._tun;inp._tun=()=>{d&&d();paint()};
   let g=null;const an=e=>{const r=c.getBoundingClientRect();return Math.atan2(e.clientX-r.left-r.width/2,-(e.clientY-r.top-r.height/2))*180/Math.PI};
   c.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();c.setPointerCapture(e.pointerId);c.focus();g={a:an(e),v:+inp.value};window.UW_SCRUB=1});
   c.addEventListener('pointermove',e=>{if(!g)return;const a=an(e);g.v+=((a-g.a+540)%360)-180;g.a=a;let v=g.v;const n15=Math.round(v/15)*15;if(e.shiftKey||!e.altKey&&Math.abs(v-n15)<2.5)v=n15;if(span>=359){while(v>mx)v-=360;while(v<mn)v+=360}v=Math.min(mx,Math.max(mn,Math.round(v/st)*st));if(+inp.value!==v){window.UW_DRAFT=1;inp.value=v;inp.dispatchEvent(new Event('input',{bubbles:true}))}});
   const up=()=>{if(!g)return;g=null;window.UW_SCRUB=0;window.UW_DRAFT=0;/* the slider's own release: full render and one step in History */key('Enter');__WS.commit()};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
   c.addEventListener('keydown',e=>{if(/^(Arrow|Home|End)/.test(e.key)){e.preventDefault();e.stopPropagation();key(e.key,e.shiftKey)}});return}
  t._ws=''}
 /* ---------- 3. sections ---------- */
 let cur={},busy=0;try{cur=JSON.parse(localStorage.getItem('uwSection')||'{}')||{}}catch(_){}
 /* a closed section says what is inside (clear.js), or what it is set to */const inside=i=>window.UWCLEAR&&UWCLEAR.inside(kind(),i)||UWPROP.sum(kind(),i);
 const secOf=()=>{const L=secs(),c=L.find(s=>s[0]===cur[kind()]);return c||L[0]};
 const tabNow=()=>{if(phone()){const p=$('.bench .panels');return B.classList.contains('shOpen')?(p&&p.dataset.st)||'':''}const t=$('.tabs .tab[aria-selected=true]');return t?t.dataset.tab:''};
 const modeNow=()=>phone()?(B.dataset.dfMode==='motion'?'motion':''):(B.dataset.dfwMode==='motion'?'motion':'');
 const active=()=>{if(modeNow()==='motion')return'motion';const t=tabNow();if(t==='marks'||t==='layout')return secOf()[0];return t==='secret'?'message':t};
 const setMode=m=>{const b=$((phone()?'.dfMed':'.dfwMed')+` .dfMode[data-mode="${m}"]`);if(b)b.click()};
 const openTab=t=>{const b=phone()?$(`.stabs [data-st="${t}"]`):$(`.tabs .tab[data-tab="${t}"]`);if(b)b.click()};
 function go(id,keep){if(picking())pickEnd(false);const now=active();
  if(id==='motion'){if(now==='motion'){if(phone()){setMode('visual')}return}if(phone()&&B.classList.contains('shOpen'))close();setMode('motion');return tidy()}
  if(modeNow()==='motion')setMode('visual');
  if(id==='message'){const e=$('.exBtn');if(phone()&&now==='message')close();else if(e)e.click();return tidy()}
  if(phone()&&now===id&&!keep){if(B.classList.contains('wsPeek')){B.classList.remove('wsPeek');return}return close()}
  const s=secs().find(q=>q[0]===id);if(s){cur[kind()]=id;try{localStorage.setItem('uwSection',JSON.stringify(cur))}catch(_){}show();if(tabNow()!==s[3])openTab(s[3])}else if(tabNow()!==id)openTab(id);
  const sc=scroller();if(sc)sc.scrollTop=0;tidy()}
 const scroller=()=>wide()?$('.bench .panels'):$('.bench .panels');
 const close=()=>{const d=$('.shDone');if(d&&phone())d.click()};
 function show(){const k=kind(),s=secOf();for(const e of $$('.wsSec'))hideIf(e,!(e.dataset.k===k&&(e.dataset.s===(s&&s[0]))))}
 /* the rail (wide) and the bar (phone) are the same list */
 const SHARED=[['colour','Colour','palette'],['effects','Flair','spark'],['motion','Motion','motion'],['message','Message','message']],items=()=>[...secs().map(s=>[s[0],s[1],s[2]]),...SHARED];
 /* Wide: tabs (this medium, then what every medium shares) and the medium's sections as one list, each closed one saying what it is set to.
    Phone: the neighbours by name, with everything one tap away. iPad portrait has room for all of them as words. */
 const nav=mk('nav','wsNav');nav.setAttribute('aria-label','Settings');const strip=mk('div','wsNavL'),gOwn=mk('div','wsOwn'),gAll=mk('div','wsAll');for(const g of [gOwn,gAll])g.setAttribute('role','tablist');gAll.setAttribute('aria-label','Every medium');
 const secA=mk('div','hySecs'),secB=mk('div','hySecs');const pgP=btn('hyPg hyPgP',''),pgM=btn('hyPg hyPgM',''),pgN=btn('hyPg hyPgN','');strip.append(gOwn,gAll,pgP,pgM,pgN);nav.append(strip);const tabs=()=>[...strip.querySelectorAll('.wsTab')];
 const chL='<path d="m15 18-6-6 6-6"/>',chR='<path d="m9 18 6-6-6-6"/>',chU='<path d="m18 15-6-6-6 6"/>',mid=()=>innerWidth>=600;
 const ix=mk('div','hyIx');ix.hidden=true;ix.setAttribute('role','dialog');ix.setAttribute('aria-label','All settings');const ixShow=on=>{if(on===!ix.hidden)return;ix.hidden=!on;pgM.setAttribute('aria-expanded',on);if(!on)return;ix.textContent='';const a=active();ix.append(mk('h4','',kname(kind())));
   for(const it of items()){if(it[0]==='colour')ix.append(mk('h4','','Every medium'));const own=!SHARED.includes(it),b=btn('hyIxB',`<b>${it[1]}</b><span></span>`);b.lastChild.textContent=own?inside(it[0]):'';b.setAttribute('aria-current',it[0]===a);b.onclick=e=>{e.stopPropagation();ixShow(false);go(it[0],true)};ix.append(b)}
   (ix.querySelector('[aria-current=true]')||ix.querySelector('button')).focus({preventScroll:true})};
 B.append(ix);addEventListener('pointerdown',e=>{if(!ix.hidden&&!e.target.closest('.hyIx,.hyPgM'))ixShow(false)},true);ix.addEventListener('keydown',e=>{const L=[...ix.querySelectorAll('button')],i=L.indexOf(D.activeElement);if(e.key==='Escape'){e.stopPropagation();ixShow(false);pgM.focus()}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();L[(i+(e.key==='ArrowDown'?1:-1)+L.length)%L.length].focus()}});
 const at=()=>{const L=items(),a=active()||secOf()[0];return[L,Math.max(0,L.findIndex(i=>i[0]===a))]},step=d=>{const [L,i]=at();ixShow(false);go(L[(i+d+L.length)%L.length][0],true)};
 pgP.onclick=e=>{e.stopPropagation();step(-1)};pgN.onclick=e=>{e.stopPropagation();step(1)};pgM.onclick=e=>{e.stopPropagation();if(B.classList.contains('shOpen')||modeNow()==='motion')ixShow(ix.hidden);else go(at()[0][at()[1]][0],true)};
 let navK='',secK='';function navUp(){const w=wide(),k=kind()+(w?'w':mid()?'t':'p');nav.dataset.m=w?'w':mid()?'t':'p';if(k!==navK){navK=k;secK='';ixShow(false);gOwn.setAttribute('aria-label',kname(kind()));for(const g of [gOwn,gAll])g.textContent='';
   const add=(id,n,g)=>{const b=btn('wsTab',`<span>${n}</span>`);b.dataset.s=id;b.setAttribute('role','tab');b.onclick=e=>{e.stopPropagation();go(id==='own'?secOf()[0]:id)};g.append(b)};
   if(w)add('own',kname(kind()),gOwn);else for(const s of secs())add(s[0],s[1],gOwn);for(const it of SHARED)add(it[0],it[1],gAll)}
  const a=picking()?'':active(),own=secs().some(s=>s[0]===a);for(const b of tabs()){const on=b.dataset.s===a||b.dataset.s==='own'&&own;if((b.getAttribute('aria-selected')==='true')!==on||!b.hasAttribute('aria-selected')){b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on)b.scrollIntoView({inline:'nearest',block:'nearest'})}}
  {const L=tabs();if(L.length&&!L.some(b=>b.tabIndex===0))L[0].tabIndex=0}
  if(w)secUp(a,own);else if(!mid()){const [L,i]=at(),open=!!a,n=L.length,p0=L[(i-1+n)%n][1],n0=L[(i+1)%n][1],put=(b,h,l)=>{if(b._h!==h){b._h=h;b.innerHTML=h;b.setAttribute('aria-label',l)}};put(pgP,ic(chL)+`<span>${p0}</span>`,'Previous: '+p0);put(pgN,`<span>${n0}</span>`+ic(chR),'Next: '+n0);put(pgM,`<span>${open?'All settings':L[i][1]}</span>`+ic(chU),open?'All settings':'Open '+L[i][1]);pgM.setAttribute('aria-haspopup','dialog')}}
 /* closed sections above and below the open one, in the order they are read */
 function secUp(a,own){const P=$('.bench .panels');if(!P)return;if(secA.parentNode!==P)P.prepend(secA);if(secB.parentNode!==P||secB.nextElementSibling)P.append(secB);hideIf(secA,!own);hideIf(secB,!own);if(!own){if(title.parentNode!==P||title.previousElementSibling!==secA)secA.after(title);secK='';return}
  const L=secs(),i=L.findIndex(s=>s[0]===a),k=kind()+a;if(k!==secK){secK=k;const had=D.activeElement&&D.activeElement.matches('.hySec')?D.activeElement.dataset.s:'';secA.textContent=secB.textContent='';L.forEach((s,j)=>{if(j===i)return;const b=btn('hySec',`<b>${s[1]}</b><span></span>`);b.dataset.s=s[0];b.setAttribute('aria-expanded','false');b.onclick=e=>{e.stopPropagation();go(s[0]);const h=tName;h.tabIndex=-1;h.focus({preventScroll:true});title.scrollIntoView({block:'nearest'})};(j<i?secA:secB).append(b)});secA.after(title);if(had){/* focus followed the click */}}
  for(const b of [...secA.children,...secB.children]){const t=inside(b.dataset.s);if(b.lastChild.textContent!==t)b.lastChild.textContent=t}}
 strip.addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!d)return;const L=tabs(),i=L.indexOf(D.activeElement);if(i<0)return;e.preventDefault();L[(i+d+L.length)%L.length].focus()});
 /* ---------- 4. section title: name + what Randomize reaches ---------- */
 const title=mk('div','wsTitle');const tName=mk('h2','wsName'),tRand=btn('wsRand',ic('shuffle')+'<span>Randomize</span>'),tDone=btn('wsDone','Done','Done');title.append(tName,tRand,tDone);
 tDone.onclick=e=>{e.stopPropagation();if(picking())pickEnd(false);else if(modeNow()==='motion')setMode('visual');else close()};
 tRand.onclick=e=>{e.stopPropagation();const a=active(),s=secs().find(q=>q[0]===a);if(s)__WS.section(keysOf(kind(),a),()=>roll(a),()=>also(a));else if(a==='colour'||a==='effects')__WS.tab(a);tRand.classList.remove('spin');void tRand.offsetWidth;tRand.classList.add('spin');setTimeout(tidy,80)};
 /* what a section's Randomize may touch = the settings that section shows. What you wrote or placed yourself is never touched */
 const MINE=new Set(['chNames','chTexts','dgNames','fmPts','ctSrc','gPut','flSrc','cyPut','cyPk','cyCtr','auCurP','auSymP','flCtr','bxChars','bxSrc']);
 const keysOf=(k,s)=>{const S=__WS.S,out=new Set(),box=$(`.wsSec[data-k="${k}"][data-s="${s}"]`);if(!box)return[];
  const add=q=>{q=String(q||'').split('.')[0];if(q&&!MINE.has(q))out.add(q)};
  for(const e of $$('[data-key],[data-fmkey]',box))add(e.dataset.key||e.dataset.fmkey);for(const e of $$('input[id],.chips[id],textarea[id]',box))if(e.id in S)add(e.id);
  for(const r of $$('.crow',box))for(const q of WS_KEYS[r.dataset.row]||[])add(q);return[...out]};
 /* a section the medium's own randomizer has nothing for: its visible controls are set one by one */
 /* Glyphs' own randomizer never learned these: each joins in about one time in three */
 const LATE=new Set(['gTrk','gLead','gBig','gBigN','gBigAt','gRot','gRotA','gVar','gCase','gEdge']);
 const also=s=>{if(kind()!=='glyphs')return;const box=$(`.wsSec[data-k="glyphs"][data-s="${s}"]`),R=Math.random;for(const c of $$('.chips[data-key]',box)){if(!LATE.has(c.dataset.key)||!vis(c)||R()>.35)continue;const L=[...c.children].filter(b=>b.matches('.chip')&&!b.hidden);if(L.length>1)L[Math.floor(R()*L.length)].click()}
  for(const i of $$('.tunsrc[data-key]',box)){if(!LATE.has(i.dataset.key)||!vis(i.closest('.grp'))||R()>.35)continue;const a=+i.min,b=+i.max,d=+(i.dataset.def||a),v=Math.max(a,Math.min(b,d+(R()*R()*(R()<.35?-1:1))*(b-a)*.5));i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))}};
 const roll=s=>{const box=$(`.wsSec[data-k="${kind()}"][data-s="${s}"]`),R=Math.random;if(!box)return;for(const g of $$('.crBody>.grp',box)){if(!vis(g)||g.querySelector('.uwObj'))continue;for(const c of $$(':scope>.chips',g)){const L=[...c.children].filter(b=>b.matches('.chip')&&!b.hidden);if(L.length>1&&!isMul(c)&&!(window.__krNodice&&__krNodice(c.dataset.key)))L[Math.floor(R()*L.length)].click()}
   for(const i of $$(':scope>.tunsrc',g)){const a=+i.min,b=+i.max,st=+i.step||.01,v=a+(b-a)*(.12+.7*R()*R());i.value=Math.round((v-a)/st)*st+a;i.dispatchEvent(new Event('input',{bubbles:true}))}}};
 function titleUp(){const a=active(),it=items().find(i=>i&&i[0]===a),n=it?it[1]:'';if(tName.textContent!==n)tName.textContent=n;const can=a&&a!=='motion'&&a!=='message'&&!(a==='repeat'&&kind()==='formula'&&!UWFMK.canRepeat(__WS.S))/* a shape that fills the canvas has nothing to repeat: the section says so and leads back to the shapes */;hideIf(tRand,!can);tRand.setAttribute('aria-label','Randomize '+n)}
 /* ---------- 5. medium button and "Something new" ---------- */
 const top=mk('div','wsTop');const med=btn('wsMed',/* the opening's equation goes on in the header: Un³ = Glyphs (Rin 12-26 04:30 UTC: "= always begin with the equal sign.") */'<span class="wsMedE" aria-hidden="true">=</span><span class="wsMedN"></span><span class="wsMedS"></span>'+ic('<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>'),'');med.onclick=e=>{e.stopPropagation();picking()?pickEnd(false):pickStart(e.detail===0)};
 const newB=btn('wsNew',ic('surprise')+'<span>Surprise<i> me</i></span>','Surprise me');newB.setAttribute('aria-haspopup','menu');top.append(newB);
 const menu=mk('div','wsMenu');menu.setAttribute('role','menu');menu.hidden=true;
 /* four distances, nearest first (Rin 12-25 22:06 UTC: make the scope of each action understandable) */
 const MI=[['version','redraw','Draw it again','Same settings, new chance'],['vary','pen','A variation','Same colours and idea, composed differently'],['piece','image','','A different composition in this medium'],['medium','layers','Another medium','A different kind of picture']];
 for(const [f,i,t,d] of MI){const b=btn('wsMi',ic(i)+`<span><b>${t}</b><em>${d}</em></span>`);b.setAttribute('role','menuitem');b.dataset.f=f;b.onclick=e=>{e.stopPropagation();menuShow(false);__WS[f]();setTimeout(tidy,80)};menu.append(b)}
 /* Draw only part of it again (Rin 12-25 20:56 UTC): lives inside this menu, only for the mediums that keep their marks and their placement apart. No button of its own on the workspace */
 const PARTS={glyphs:'Characters',score:'Marks'},only=mk('div','wsOnly','<em>or only</em><i></i>');only.setAttribute('role','group');only.setAttribute('aria-label','Draw only one part again');
 for(const [q,t] of [['place','Placement'],['marks',''],['colour','Colour']]){const b=btn('wsOn',t,'');b.setAttribute('role','menuitem');b.dataset.q=q;b.onclick=e=>{e.stopPropagation();menuShow(false);__WS.part(q);setTimeout(tidy,80)};only.append(b)}
 menu.firstChild.after(only);
 B.append(menu);
 function menuShow(on,at){menu.hidden=!on;newB.setAttribute('aria-expanded',on);if(!on)return;{const w=PARTS[kind()];only.style.display=w?'':'none';if(w){const b=only.querySelector('[data-q=marks]');b.textContent=w;const ex=__WS.stays();only.querySelector('i').textContent=ex;for(const [q,t] of [['place','Placement, keep the '+w.toLowerCase()],['marks',w+', keep the placement'],['colour','Colour, keep both']]){const e=only.querySelector(`[data-q=${q}]`),z=t+(ex&&q!=='colour'?'. '+ex:'');e.setAttribute('aria-label','Draw again only: '+z);e.title=t}}}menu.querySelector('[data-f=piece] b').textContent='Another '+kname(kind())+' piece';{const v=menu.querySelector('[data-f=version]'),ok=__WS.chance();v.setAttribute('aria-disabled',!ok);v.querySelector('em').textContent=ok?'Same settings, new chance':'Nothing in this piece is left to chance'}const r=(at||newB).getBoundingClientRect(),m=menu.getBoundingClientRect();menu.style.left=Math.max(8,Math.min(innerWidth-m.width-8,r.right-m.width))+'px';const up=r.bottom+m.height+8>innerHeight;menu.style.top=(up?r.top-m.height-6:r.bottom+6)+'px';menu.querySelector('.wsMi').focus({preventScroll:true})}
 newB.onclick=e=>{e.stopPropagation();menuShow(menu.hidden)};
 addEventListener('pointerdown',e=>{if(!menu.hidden&&!e.target.closest('.wsMenu,.wsNew'))menuShow(false)},true);
 menu.addEventListener('keydown',e=>{const L=[...menu.querySelectorAll('button')].filter(b=>b.offsetParent),i=L.indexOf(D.activeElement);if(e.key==='Escape'){e.stopPropagation();menuShow(false);newB.focus()}else if(/^Arrow/.test(e.key)){e.preventDefault();L[(i+(/Down|Right/.test(e.key)?1:-1)+L.length)%L.length].focus()}});
 function medUp(){const n=kname(kind()),S=__WS.S,q=__WS.PRESETS[S.preset],p=q&&(q.kind||'glyphs')===kind()?q.n:'',e=$('.wsMedN',med),f=$('.wsMedS',med);if(e.textContent!==n)e.textContent=n;if(f.textContent!==p)f.textContent=p;med.setAttribute('aria-label',n+(p?', '+p:'')+'. Change medium or starting point');med.setAttribute('aria-expanded',picking());
  /* the artwork says what it is: the frozen page called every medium glyph art */const cv=$('#cv'),a=n+' artwork'+(p?', '+p:'');if(cv&&cv.getAttribute('aria-label')!==a){cv.setAttribute('role','img');cv.setAttribute('aria-label',a)}}
 /* ---------- 6. picker: mediums in one horizontal strip, this medium's starting points beside it. Everything previews live; Use keeps it, Cancel brings back what you had ---------- */
 const tray=mk('section','wsTray');tray.setAttribute('aria-label','Mediums');tray.hidden=true;const kinds=$('#kindk'),pres=$('#presets');
 const pk=mk('div','wsPick');pk.innerHTML='<h3 class="wsH wsHk">Mediums</h3><div class="wsKs"></div><h3 class="wsH wsHp"></h3><div class="wsPs"></div>';
 const foot=mk('div','wsFoot'),fC=btn('wsCancel','Cancel'),fU=btn('wsUse','Use this');foot.append(fC,fU);
 let looked=0;for(const e of ['wheel','pointerdown','touchstart','keydown'])addEventListener(e,()=>{looked=1},{capture:true,passive:true});
 let pick0=null;const picking=()=>pick0!=null;
 function pickStart(key){if(pick0)return;const back=active();if(modeNow()==='motion')setMode('visual');__WS.look();pick0={back};B.classList.add('wsPicking');openTab('kind');pickPlace();tidy();looked=0;for(const t of [160,400,800,1400])setTimeout(()=>{if(picking()&&!looked)pickFocus()},t)/* the panel can put its old scroll back a moment later, and a busy phone lays it out late. Stops as soon as someone scrolls or chooses */;setTimeout(()=>{pickFocus();pickUp();if(key){/* opened from the keyboard: go to the starting point in use, or the first */const b=$('.chip[aria-pressed=true]:not([hidden])',pres)||[...pres.children].find(c=>c.matches('.chip')&&vis(c));if(b)b.focus({preventScroll:true})}},60)}
 function pickEnd(keep){if(!pick0)return;const p=pick0;pick0=null;B.classList.remove('wsPicking');tray.hidden=true;
  __WS.lookEnd(keep);
  if(phone())close();else{const s=secOf();openTab(p.back==='colour'||p.back==='effects'?p.back:s[3])}show();tidy();med.focus({preventScroll:true})}
 fC.onclick=e=>{e.stopPropagation();pickEnd(false)};fU.onclick=e=>{e.stopPropagation();pickEnd(true)};
 const pickFocus=()=>{for(const box of [kinds,pres]){const b=$('.chip[aria-pressed=true]:not([hidden])',box);if(b){const p=box.parentElement;if(p.scrollWidth>p.clientWidth)p.scrollLeft=b.offsetLeft-(p.clientWidth-b.offsetWidth)/2;/* the starting points scroll down: bring the one in use into sight */if(box===pres){const s=phone()?p:scroller();if(s&&s.scrollHeight>s.clientHeight+2){const y=b.getBoundingClientRect(),q=s.getBoundingClientRect();if(y.bottom>q.bottom||y.top<q.top)s.scrollTop+=y.top-q.top-(q.height-y.height)/2}}}}};
 function pickPlace(){const kp=pn('kind');if(!kp||!kinds||!pres)return;if(pk.parentNode!==kp)kp.prepend(pk);const w=wide(),host=w?tray:$('.wsKs',pk);if(kinds.parentNode!==host&&!(w&&kinds.parentNode===$('.wsTrayL',tray))){if(w){let l=$('.wsTrayL',tray);if(!l){l=mk('div','wsTrayL');tray.append(l)}l.append(kinds)}else host.append(kinds)}
  if(pres.parentNode!==$('.wsPs',pk))$('.wsPs',pk).append(pres);const wall=$('main.wall');if(w&&wall&&tray.parentNode!==wall)wall.append(tray);hideIf(tray,!(w&&picking()))}
 function pickUp(){if(!picking())return;const h=$('.wsHp',pk),n=[...pres.children].filter(c=>c.matches('.chip')&&!c.hidden).length,t=kname(kind())+' starting points';if(h._t!==t+n){h._t=t+n;h.innerHTML=`<span>${t}</span> <em>${n}</em>`}}
 /* a wheel moves the strip sideways, arrow keys walk through the cards */
 for(const box of [kinds,pres])if(box){box.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;const L=[...box.children].filter(c=>c.matches('.chip')&&!c.hidden&&vis(c)),i=L.indexOf(D.activeElement);if(i<0)return;e.preventDefault();const n=L[(i+d+L.length)%L.length];n.focus();n.scrollIntoView({inline:'nearest',block:'nearest'})})
  box.addEventListener('wheel',e=>{const p=box.parentElement;if(p.scrollWidth>p.clientWidth+2&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){p.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false})}
 kinds&&kinds.addEventListener('click',()=>{setTimeout(()=>{pickUp();const p=$('.wsPs',pk);p.scrollLeft=p.scrollTop=0;pres.scrollLeft=0;if(!phone())scroller().scrollTop=0},80)});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&picking()&&menu.hidden){e.preventDefault();e.stopPropagation();pickEnd(false)}},true);
 /* Escape puts the phone's panel away, and the bar button that opens it gets the focus back. In a field it only ends typing */
 addEventListener('keydown',e=>{if(e.key!=='Escape'||e.defaultPrevented||!phone()||picking()||!B.classList.contains('shOpen'))return;const t=e.target;if(t.matches&&t.matches('input:not([type=range]),textarea')){t.blur();return}close();setTimeout(()=>{const f=mid()?tabs().find(b=>b.tabIndex===0):pgM;f&&f.focus({preventScroll:true})},60)});
 /* ---------- 7. shells ---------- */
 const hu=mk('div','wsUR');const uB=btn('wsIb',ic('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>'),'Undo'),rB=btn('wsIb',ic('<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13"/>'),'Redo'),hB=btn('wsIb wsHist',ic('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>'),'History');
 uB.title='Undo';rB.title='Redo';hB.title='History';uB.onclick=()=>$('#back').click();rB.onclick=()=>$('#fwd').click();hB.onclick=()=>$('#histBtn').click();
 /* only Use this keeps a look. Undo, History or the menu while looking puts your piece back first; Undo has then done its job */
 D.addEventListener('click',e=>{if(!picking())return;const b=e.target.closest('.dfHead button,.dfwHead button');if(!b||b===med||/^(collect|save)/i.test((b.getAttribute('aria-label')||b.textContent).trim()))return;pickEnd(false);if(b===uB||b===rB){e.preventDefault();e.stopImmediatePropagation()}},true);hu.append(uB,rB,hB);
 function shells(){const bench=$('.bench');if(!bench)return;const w=wide(),p=phone();if(!w&&!p)return;
  const hd=w?$('.dfwHead'):$('.dfHead');if(hd&&hu.parentNode!==hd){const m=$('.dfMenu,.dfwMenu',hd),g=$('.dfGrp',hd);if(m)m.after(med);if(g)g.before(hu);const x=$('.dfSave',hd);if(x){x.setAttribute('aria-label','Export');const t=$('span',x);if(t)t.textContent='Export'}}
  if(w){const tt=$('.dfwTitle',bench),g=$('.dfGrp',hd);if(newB.parentNode!==hd&&g)g.before(newB);if(nav.parentNode!==bench||nav._w!==1){bench.insertBefore(nav,tt);nav._w=1;secK=''}title._w=1;if(foot.parentNode!==bench)bench.append(foot)}
  else{let bar=$('.wsBar',bench);if(!bar){bar=mk('div','wsBar');const s=$('.stabs',bench);s.parentNode.insertBefore(bar,s)}if(top.parentNode!==bar)bar.append(top);if(newB.parentNode!==top)top.append(newB);if(nav.parentNode!==bar||nav._w!==0){bar.prepend(nav);nav._w=0}const sb=$('.shbar',bench);if(sb&&(title.parentNode!==sb||title._w!==0)){sb.append(title);title._w=0}if(foot.parentNode!==bar)bar.append(foot)}
  pickPlace()}
 let layK='',opening=0,turned=0,drawn=0;
 function tidy(){if(busy)return;busy=1;try{const lk=wide()?'w':phone()?'p':'';if(lk!==layK){layK=lk;navK='';turned=picking()}shells();if(turned&&lk){/* turning the device or resizing the window keeps the look open in the other layout */turned=0;drawn=0;const o=()=>{if(picking()&&tabNow()!=='kind')openTab('kind');pickPlace();pickFocus()};setTimeout(o,60);setTimeout(o,400)}{const s=secOf(),t=tabNow();/* another medium can keep its section on the other page */if((t==='marks'||t==='layout')&&s&&t!==s[3]&&!picking())openTab(s[3])}show();navUp();titleUp();medUp();pickUp();
   for(const [b,s] of [[uB,'#back'],[rB,'#fwd']]){const x=$(s);b.disabled=b===uB&&picking()?false:!!(x&&x.disabled)||picking()}
   if(B.classList.contains('wsPeek')&&(!phone()||!B.classList.contains('shOpen')&&!opening||B.dataset.sh==='full'))B.classList.remove('wsPeek');
   /* the drawer was open and got pulled down: same as Cancel */if(lk==='p'&&picking()){if(B.classList.contains('shOpen'))drawn=1;else if(drawn){drawn=0;setTimeout(()=>pickEnd(false),0)}}else drawn=0
   for(const r of $$('.crow'))if(r.parentElement.offsetParent)dress(r);
   /* pictures sit in even rows: as many columns as leave the fewest gaps */
   for(const c of $$('.crows .chips')){if(!c.offsetParent||!c.matches('.pvs,.wsPics'))continue;const n=[...c.children].filter(x=>x.matches('.chip')&&!x.hidden).length,long=[...c.children].some(x=>!x.hidden&&(x.textContent||'').trim().length>11),k={1:2,2:2,3:3,5:3,6:3,9:3,10:5}[n]||4;if(c._n!==k){c._n=k;c.style.setProperty('--hy-n',k);/* Compose's words: no option left alone on a row */c.style.setProperty('--cp-n',n%4===0?(long?2:4):n===7?4:n===2?2:3)}}
   /* a small heading goes when nothing under it applies */
   for(const h of $$('.crows>.crH')){let any=false;for(let e=h.nextElementSibling;e&&!e.matches('.crH');e=e.nextElementSibling)if(!e.hidden&&!e.classList.contains('wsEmpty'))any=true;h.classList.toggle('wsNone',!any)}}finally{busy=0}}
 /* what you see while dragging is the art; it doesn't need a caption */
 const quiet=()=>{const f=window.uwGest;if(typeof f!=='function'||f._ws)return;const g=m=>f(/^Preview quality/.test(m||'')?'':m);g._ws=1;window.uwGest=g};quiet();setTimeout(quiet,1500);
 let q=0;const soon=()=>{if(q)return;/* while a control is held the art comes first: tidying up five times a second is enough */if(window.uwLive&&uwLive.on()){q=1;setTimeout(()=>{q=0;tidy()},200)}else q=requestAnimationFrame(()=>{q=0;tidy()})};
 /* Glyphs builds its rows a moment after launch: ask for them now */try{window.__rsync&&__rsync()}catch(e){console.warn(e)}arrange();
 new MutationObserver(soon).observe(B,{attributes:true,attributeFilter:['class','data-kind','data-sh','data-dfw-mode','data-df-mode']});
 new MutationObserver(ms=>{if(ms.some(m=>m.attributeName==='hidden'||m.attributeName==='aria-pressed'||m.attributeName==='style'&&m.target.matches('.tuner,.chips,.lbl,.grp')||m.type==='childList'&&m.target.matches('.crBody,.chips,.grp,.oList')))soon()}).observe($('.bench .panels'),{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','aria-pressed','style']});
 ['#back','#fwd'].forEach(s=>{const e=$(s);e&&new MutationObserver(soon).observe(e,{attributes:true})});
 D.addEventListener('click',()=>setTimeout(soon,70),true);addEventListener('resize',()=>setTimeout(soon,90));uwBeat(medUp,1500);
 setTimeout(tidy,0);setTimeout(tidy,400);setTimeout(tidy,1700);
 /* open the section that holds a row (used when something is selected on the art) */
 const reveal=(id,peek)=>{const r=rowsOf[id];if(!r||r.k!==kind())return null;const now=active();if(phone()&&peek&&!B.classList.contains('shOpen')){B.classList.add('wsPeek');opening=1;setTimeout(()=>{opening=0},400)}if(now!==r.s)go(r.s,true);const e=$(`.crow[data-row="${id}"]`);return e};
 return{go,active,tidy,reveal,secs,rowsOf,picking,pickStart,pickEnd,close,keysOf}})();

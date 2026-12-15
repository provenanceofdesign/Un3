/* Copy cleanup helpers, every size: hide a group heading when its group has only one row; whole Formula family row opens the picker */
(()=>{const D=document;
 const solo=()=>{D.querySelectorAll('.crows').forEach(w=>{let h=null,n=0;const fin=()=>{if(h)h.classList.toggle('dfSolo',n<2)};w.querySelectorAll(':scope>.crH').forEach(c=>c.classList.toggle('dfRel',c.textContent.trim()==='Relationship'));[...w.children].forEach(c=>{if(c.classList.contains('crH')){fin();h=c;n=0}else if(c.classList.contains('crow')&&!c.hidden&&getComputedStyle(c).display!=='none'){n++;/* heading that only repeats its first row's name */if(h){const t=c.querySelector('.crTx b');if(t&&t.textContent.trim().toLowerCase()===h.textContent.trim().toLowerCase())n=-99}}});fin()})};
 D.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('.fmSys');if(c&&!e.target.closest('.fmChg')){const b=c.querySelector('.fmChg');b&&b.click()}},true);
 let q=0;const soon=()=>{if(!q)q=setTimeout(()=>{q=0;solo()},120)};new MutationObserver(soon).observe(D.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});solo();
 /* medium picker: headings say Mediums / <Medium> starting points; each starting point shows its system on one line */
 const pk=()=>{const kp=D.querySelector('.panel[data-panel=kind]');if(!kp)return;const ls=kp.querySelectorAll('.grp>.lbl .lt, .grp>.lbl');const kg=D.getElementById('kindk'),pr=D.getElementById('presets');
  const setT=(g,t)=>{if(!g)return;const l=g.parentNode.querySelector(':scope>.lbl');if(!l)return;const lt=l.querySelector('.lt')||l;const tn=[...lt.childNodes].find(n=>n.nodeType===3&&n.nodeValue.trim());if(tn){if(tn.nodeValue.trim()!==t)tn.nodeValue=t}else if(lt.textContent.trim()!==t)lt.prepend(t)};
  setT(kg,'Mediums');const on=kg&&kg.querySelector('.chip[aria-pressed=true] span');setT(pr,(on?on.textContent.trim()+' ':'')+'starting points');
};
 setInterval(pk,700);pk()})();/* 12-13 interaction feel: (1) a tapped row header stays where the finger is while rows above collapse and content loads
   (manual scroll anchoring, Safari has no overflow-anchor), then the opened row is revealed with a short smooth scroll;
   (2) :active works on iOS (needs a touchstart listener). */
(()=>{const D=document;D.addEventListener('touchstart',()=>{},{passive:true});
 const scr=e=>{let x=e.parentElement;while(x&&x!==D.body){const s=getComputedStyle(x);if(/(auto|scroll)/.test(s.overflowY)&&x.scrollHeight>x.clientHeight+1)return x;x=x.parentElement}return null};
 let pin=null;
 D.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('.crHead');if(!h||!D.body.matches('.dfUI,.dfW'))return;const row=h.closest('.crow');const y0=h.getBoundingClientRect().top,t0=performance.now(),id=Symbol();pin=id;
  const step=()=>{if(pin!==id)return;const sc=scr(h);if(sc){const d=h.getBoundingClientRect().top-y0;if(Math.abs(d)>.5)sc.scrollTop+=d}
   if(performance.now()-t0<700)requestAnimationFrame(step);else{pin=null;if(row&&row.classList.contains('open')&&sc){const r=row.getBoundingClientRect(),b=sc.getBoundingClientRect(),over=r.bottom-(b.bottom-12);if(over>0)sc.scrollBy({top:Math.min(over,r.top-b.top-12),behavior:'smooth'})}}};
  requestAnimationFrame(step)},true);
 ['wheel','touchmove'].forEach(t=>D.addEventListener(t,()=>{pin=null},{passive:true,capture:true}));
})();
/* 12-13 drawer motion: the sheet used to snap to its new height in one frame while the art and floating buttons glided after it.
   FLIP: when the sheet's top edge jumps, it starts where it was and glides to its new place with the same curve as the art. */
(()=>{const D=document;let be=null,last=null,anim=null;
 const hook=()=>{const b=D.querySelector('body.dfUI.ph2 .bench');if(!b||b===be)return;be=b;last=b.getBoundingClientRect().top;
  new ResizeObserver(()=>{if(!D.body.classList.contains('dfUI')||!D.body.classList.contains('ph2')||D.body.classList.contains('mvOn'))return;/* 12-14 motion.js owns the drawer */const t=be.getBoundingClientRect().top;if(anim){try{anim.cancel()}catch(_){}anim=null}const d=last-t;last=be.getBoundingClientRect().top;
   if(Math.abs(d)>30&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!window.UW_SCRUB){anim=be.animate([{transform:`translateY(${d}px)`},{transform:'translateY(0)'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'});anim.onfinish=()=>{anim=null}}}).observe(be)};
 hook();setInterval(hook,1500)})();
/* 12-13 components v2: segmented thumb slides between options (160 ms); tile opens with a 180 ms height ease (content fades in via CSS) */
(()=>{const D=document,RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const sync=(seg,instant)=>{if(!seg.isConnected)return;let t=seg.querySelector(':scope>.dfThumb');const fresh=!t;if(!t){t=D.createElement('i');t.className='dfThumb';t.setAttribute('aria-hidden','true');seg.insertBefore(t,seg.firstChild)}
  const on=seg.querySelector(':scope>.chip[aria-pressed=true]');if(!on||!on.offsetParent||on.hidden){t.style.opacity='0';return}t.style.opacity='1';
  if(fresh||instant||RM()){t.style.transition='none';requestAnimationFrame(()=>requestAnimationFrame(()=>{t.style.transition=''}))}
  t.style.width=on.offsetWidth+'px';t.style.height=on.offsetHeight+'px';t.style.top='0';t.style.transform=`translate(${on.offsetLeft}px,${on.offsetTop}px)`};
 const all=instant=>{if(!D.body.matches('.dfUI,.dfW'))return;D.querySelectorAll('.crow.open .chips.seg').forEach(s=>{if(s.offsetParent)sync(s,instant)})};
 let q=0;const soon=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;all(false)})};
 new MutationObserver(ms=>{for(const m of ms){if(m.attributeName==='aria-pressed'||m.type==='childList'){soon();return}}}).observe(D.body,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
 addEventListener('resize',()=>all(true));setInterval(()=>all(true),1200);
 D.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('.crHead');if(!h||!D.body.matches('.dfUI,.dfW'))return;const row=h.closest('.crow');const was=row&&row.classList.contains('open');
  requestAnimationFrame(()=>{all(true);if(!row||was||!row.classList.contains('open')||RM()||D.body.classList.contains('mvOn'))return;/* 12-14 motion.js animates rows */const b=row.querySelector(':scope>.crBody');if(!b)return;const hgt=b.getBoundingClientRect().height;if(hgt<8)return;
   b.style.overflow='hidden';const a=b.animate([{height:'0px'},{height:hgt+'px'}],{duration:180,easing:'cubic-bezier(.2,.8,.2,1)'});a.onfinish=a.oncancel=()=>{b.style.overflow=''}})},true);
})();
/* 12-13 Rin: a shuffle button on every medium card. Tap = open that medium (the picker's try, Back undoes it) with everything shuffled. */
(()=>{const D=document,ICO='<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M16 8h.01M8 8h.01M8 16h.01M16 16h.01M12 12h.01"/></svg>';
 const add=()=>{if(!D.body.matches('.dfUI,.dfW'))return;D.querySelectorAll('.panel[data-panel=kind] .chips.kinds>.chip').forEach(c=>{if(c.querySelector('.dfKDice'))return;const k=c.dataset.k,n=(c.querySelector('span')||{}).textContent||k;const d=D.createElement('span');d.className='dfKDice';d.setAttribute('role','button');d.tabIndex=0;d.setAttribute('aria-label','Randomize '+n);d.innerHTML=ICO;c.appendChild(d);
  const go=e=>{e.stopPropagation();e.preventDefault();d.classList.add('spin');setTimeout(()=>d.classList.remove('spin'),360);const need=c.getAttribute('aria-pressed')!=='true';if(need)c.click();setTimeout(()=>{try{/* a random starting point of this medium (the picker's own cards: curated, never empty), then new seed + shuffled colour and flair */const L=[...D.querySelectorAll('.panel[data-panel=kind] .chips.styles>.chip')].filter(q=>q.offsetParent&&!q.hidden&&q.getAttribute('aria-pressed')!=='true');if(L.length)L[Math.floor(Math.random()*L.length)].click();
   setTimeout(()=>{try{const S=window.__uwShell&&window.__uwShell.S&&window.__uwShell.S();if(S)S.seed=Math.floor(Math.random()*16777216).toString(16).padStart(6,'0');try{diceMod('colour',true)}catch(_){}try{diceMod('effects',true)}catch(_){}sync();req();record()}catch(err){console.warn(err)}},160)}catch(err){console.warn(err)}},need?260:0)};
  d.addEventListener('click',go);d.addEventListener('pointerdown',e=>e.stopPropagation());d.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')go(e)})})};
 add();setInterval(add,900);
 const st=D.createElement('style');st.textContent=`.dfKDice{position:absolute;top:12px;right:12px;width:32px;height:32px;border-radius:9px;display:grid;place-items:center;background:color-mix(in srgb,var(--df-bg) 88%,transparent);color:var(--df-pri);z-index:2;-webkit-tap-highlight-color:transparent;transition:transform .16s cubic-bezier(.2,.8,.2,1)}
.dfKDice::after{content:'';position:absolute;inset:-6px}.dfKDice svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.dfKDice:active{transform:scale(.9);transition:none}.dfKDice.spin svg{animation:dfDice .36s cubic-bezier(.2,.8,.2,1)}@keyframes dfDice{from{transform:rotate(-90deg)}to{transform:none}}
.dfKDice:focus-visible{outline:2px solid var(--df-pri);outline-offset:2px}
html body:is(.dfUI,.dfW) .panel[data-panel=kind] .chips.kinds>.chip{position:relative!important}
@media (prefers-reduced-motion:reduce){.dfKDice.spin svg{animation:none}}`;D.head.appendChild(st)})();
/* v95 (Round 2 decision D): one expanded row per tab on every layout (iPhone, iPad, Mac), across every row group in the tab (e.g. Burst Flair's Plates group). Pinning is not built. */
(()=>{const D=document;D.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('.crHead');if(!h||!D.body.matches('.dfUI,.dfW')||D.body.classList.contains('bu-edit'))return;const row=h.closest('.crow'),pn=row&&(row.closest('.panel')||row.closest('.bench'));if(!pn)return;
 setTimeout(()=>{if(!row.classList.contains('open'))return;pn.querySelectorAll('.crow.open').forEach(r=>{if(r===row||r.contains(row)||row.contains(r)||!r.offsetParent)return;const hh=r.querySelector(':scope>.crHead');hh&&hh.click()})},0)},true)})();

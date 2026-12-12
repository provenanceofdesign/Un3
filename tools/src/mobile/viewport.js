/* Unwritten. viewport layer: picture-chip grids never leave one lone option on a row.
   Picks the column count per grid from its real width (every screen size). */
(()=>{const GAP=8;
 const vis=c=>getComputedStyle(c).display!=='none';
 function bal(g){if(getComputedStyle(g).display!=='grid'||!g.clientWidth)return;const n=[...g.children].filter(vis).length;if(n<2)return;
  const ph=innerWidth<520,w=g.clientWidth,min=ph?88:100,sh=ph?1:.85,fit=m=>Math.max(1,Math.floor((w+GAP)/(m+GAP)));
  const even=c=>{c=Math.min(c,n);const r=Math.ceil(n/c);return Math.ceil(n/r)};
  const lone=c=>n>c&&n%c===1;
  let c=fit(min*sh)>=n?n:even(fit(min));if(lone(c)){const c2=even(fit(min*sh));if(!lone(c2))c=c2;else if(c>2&&!lone(c-1))c=c-1}
  const v=`repeat(${c},minmax(0,1fr))`;if(g.style.gridTemplateColumns!==v)g.style.gridTemplateColumns=v}
 const RO=new ResizeObserver(es=>es.forEach(e=>bal(e.target))),seen=new WeakSet();
 let q=0;const run=()=>{q=0;document.querySelectorAll('.panel:not([data-panel=kind]) .chips.pvs').forEach(g=>{if(!seen.has(g)){seen.add(g);RO.observe(g)}if(g.offsetParent)bal(g)})};
 const soon=()=>{if(!q)q=requestAnimationFrame(run)};
 addEventListener('resize',soon);document.addEventListener('click',()=>setTimeout(soon,30),true);
 new MutationObserver(soon).observe(document.body,{childList:true,subtree:true});soon()})();
/* Marks tab icon names each medium's material (Lucide, ISC): Glyphs type, Burst dot grid, Score note, Formula sigma */
(()=>{const T='<path d="M12 4v16"/><path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2"/><path d="M9 20h6"/>',
 I={burst:[[5,5],[12,5],[19,5],[5,12],[12,12],[19,12],[5,19],[12,19],[19,19]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.6"/>`).join(''),
  score:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  formula:'<path d="M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2"/>'};
 let last='';const up=()=>{const n=((document.querySelector('.phTN')||document.querySelector('.typeRow .trN')||{}).textContent||'').trim().toLowerCase(),k=n;if(k===last)return;last=k;const h=I[k]||T;document.querySelectorAll('button[data-st=marks]>svg,button.tab[data-tab=marks]>svg').forEach(s=>{s.innerHTML=h;s.classList.toggle('mkDots',k==='burst')})};
 const st=document.createElement('style');st.textContent='svg.mkDots circle{fill:currentColor;stroke:none}[aria-selected=true] svg.mkDots circle{fill:#fff}';document.head.appendChild(st);
 document.addEventListener('click',()=>setTimeout(up,60),true);setInterval(up,300);up();const tn=document.querySelector('.phTN');if(tn)new MutationObserver(up).observe(tn,{childList:true,characterData:true,subtree:true})})();
/* phone: while the sheet is up, the art's central square is fitted into the space above it
   (view transform only; the artwork itself is unchanged). Done / Preview restore it. */
(()=>{const st=document.getElementById('stage');if(!st)return;const B=document.body;
 const pr=document.createElement('div');pr.style.cssText='position:fixed;top:0;left:0;width:0;height:0;padding-top:env(safe-area-inset-top);visibility:hidden;pointer-events:none';B.appendChild(pr);
 st.style.transformOrigin='50% 50%';st.style.transition='transform .3s cubic-bezier(.2,.8,.2,1)';
 let last='';function fit(){let tf='';const bn=document.querySelector('.bench');
  const ed=B.classList.contains('bu-edit')&&innerWidth<=820&&document.querySelector('.buEdit:not([hidden])');if(ed){const tn=document.querySelector('.phTN'),tb=tn&&(tn.closest('button')||tn.parentElement),T=Math.max(pr.offsetHeight+60,tb?tb.getBoundingClientRect().bottom+10:0),A=ed.getBoundingClientRect().top-12-T,H0=st.offsetHeight||innerHeight,W0=st.offsetWidth||innerWidth,s=Math.min(1,A/H0,(innerWidth-24)/W0),dy=T+A/2-H0/2;tf=`translateY(${dy.toFixed(1)}px) scale(${s.toFixed(4)})`}else
  if(B.classList.contains('ph2')&&B.classList.contains('shOpen')&&bn&&getComputedStyle(bn).display!=="none"&&!B.classList.contains('uw-scrub')){const top=bn.getBoundingClientRect().top,tn=document.querySelector('.phTN'),tb=tn&&(tn.closest('button')||tn.parentElement),T=Math.max(pr.offsetHeight+60,tb?tb.getBoundingClientRect().bottom+10:0),A=top-12-T,H=innerHeight;
   /* contain-fit: the whole composition shows in the space above the sheet, never cropped (Rin 12-12) */
   if(A>60&&top<H-40){const H0=st.offsetHeight||H,W0=st.offsetWidth||innerWidth,s0=Math.min(1,A/H0,(innerWidth-24)/W0),s=B.classList.contains('m-rowopen')?Math.max(s0,Math.min(1,.52*innerWidth/W0)):s0,dy=T+A/2-H0/2;tf=`translateY(${dy.toFixed(1)}px) scale(${s.toFixed(4)})`}}
  else if(B.classList.contains('uw-scrub'))tf=last;
  if(tf!==last){last=tf;st.style.transform=tf;const fr=document.getElementById('frame');if(fr){let bg='';if(tf){try{bg=PALE().bg}catch(_){}}fr.style.background=bg;fr.style.transition='background .3s'}window.dispatchEvent(new Event('scroll'))}if(tf){const fr=document.getElementById('frame');try{const c=PALE().bg;if(fr&&fr.dataset.bg!==c){fr.dataset.bg=c;fr.style.background=c}}catch(_){}}else{const fr=document.getElementById('frame');if(fr)fr.dataset.bg=''}}
 new MutationObserver(fit).observe(B,{attributes:true,attributeFilter:['class','data-sh']});
 if(window.ResizeObserver){const go=()=>{const bn=document.querySelector('.bench');if(bn)new ResizeObserver(fit).observe(bn);else setTimeout(go,500)};go()}
 addEventListener('resize',fit);setInterval(fit,400);fit()})();
/* fonts: decode every bundled artwork font in idle time so the first switch to a font is instant */
(()=>{const go=()=>{const L=[...document.fonts].filter(f=>f.status==='unloaded');let i=0;const step=d=>{const t=performance.now();while(i<L.length&&performance.now()-t<6){L[i++].load().catch(()=>{})}if(i<L.length)(window.requestIdleCallback||setTimeout)(step,{timeout:800})};step()};setTimeout(go,2500)})();
/* an opened row slides up so its content starts at the top of the sheet, never under the nav */
(()=>{document.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('.crHead');if(!h)return;const row=h.closest('.crow');document.querySelectorAll('[data-vp-pad]').forEach(x=>{x.style.removeProperty('padding-bottom');delete x.dataset.vpPad});
 setTimeout(()=>{if(!row.classList.contains('open'))return;let P=row.parentElement;while(P&&P!==document.body){const o=getComputedStyle(P).overflowY;if((o==='auto'||o==='scroll')&&P.scrollHeight>P.clientHeight+2)break;P=P.parentElement}if(!P||P===document.body)return;const pr=P.getBoundingClientRect(),rr=row.getBoundingClientRect();
  const fits=rr.bottom<=pr.bottom-8&&rr.top>=pr.top;if(fits)return;const want=P.scrollTop+rr.top-pr.top-8,room=P.scrollHeight-P.clientHeight;if(want>room){const pb=parseFloat(getComputedStyle(P).paddingBottom)||0;P.style.setProperty('padding-bottom',(pb+want-room)+'px','important');P.dataset.vpPad='1'}P.scrollTo({top:P.scrollTop+rr.top-pr.top-8,behavior:'smooth'})},80)},true)})();
/* while a tuner is being dragged, heavy mediums draw a lighter draft; the full render follows on release */
/* draft renders while scrubbing are now handled by the ruler itself (ruler.js) */

/* 12-12 2:36 AM review, no duplication: an open row hides its header tags; a one-control row drops the control label and shows its value at the right of the row header */
(()=>{const vis=e=>!!e&&e.getClientRects().length>0;let q=0;
 const run=()=>{q=0;document.querySelectorAll('.crow').forEach(r=>{const body=r.querySelector(':scope>.crBody');let L=null;
  if(r.classList.contains('open')&&body&&vis(r)){const gs=[...body.querySelectorAll(':scope>.grp')].filter(vis),ts=[...body.querySelectorAll('.tuner')].filter(vis);
   if(gs.length===1&&ts.length===1&&![...gs[0].querySelectorAll('.chips,.eq,textarea,select')].some(vis)){const inp=ts[0].previousElementSibling;L=inp&&inp.previousElementSibling;if(!L||!L.classList.contains('lbl'))L=gs[0].querySelector('.lbl')}}
  const ov=r._ov;
  if(L){const b=ov?ov.b:L.querySelector('b');if(!b)return;if(!ov){r._ov={b,home:L};b.classList.add('crVal');r.appendChild(b)}r.classList.add('one');const tb=r.querySelector('.crTx>b');if(tb){const y=tb.getBoundingClientRect().top-r.getBoundingClientRect().top+(tb.offsetHeight-26)/2;b.style.top=Math.round(y)+'px'}}
  else if(ov){r._ov=null;ov.b.classList.remove('crVal');ov.b.style.top='';ov.home.appendChild(ov.b);r.classList.remove('one')}})};
 const kick=()=>{if(!q)q=requestAnimationFrame(run)};
 new MutationObserver(kick).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class','hidden']});addEventListener('resize',kick);setTimeout(kick,500)})();

/* 12-12 10:58 AM (Rin): Mac/iPad: the label (title, caption, Expression) appears beside the art only when you save; Expression joins the tab row in the dice's place; the dice moves before Preview */
(()=>{const B=document.body,desk=()=>!B.classList.contains('ph2');
 const ex=()=>document.querySelector('.exBtn'),tabsTools=()=>document.querySelector('.bench .tabs .mtools'),acts=()=>document.querySelector('.acts');
 let exHome=null,diceHome=null;
 const place=()=>{const e=ex(),tt=tabsTools(),a=acts(),d=tt&&tt.querySelector('.mdice')||document.querySelector('.acts .mdice');
  if(e&&!exHome)exHome=e.parentNode;if(d&&!diceHome&&tt)diceHome=tt;
  if(desk()){if(e&&tt&&e.parentNode!==tt){e.classList.add('exTab');tt.appendChild(e)}
   if(d&&a){const pv=a.querySelector('.pvBtn');if(d.parentNode!==a||(pv&&d.nextElementSibling!==pv)){d.classList.add('actDice');a.insertBefore(d,pv||a.querySelector('#saveFav'))}}}
  else{if(e&&exHome&&e.parentNode!==exHome){e.classList.remove('exTab');exHome.appendChild(e)}if(d&&diceHome&&d.parentNode!==diceHome){d.classList.remove('actDice');diceHome.appendChild(d)}}
  const L=document.querySelector('.label .player');B.classList.toggle('uwLabPlayer',!!L&&L.offsetHeight>8)};
 const oL=window.layoutInsp;if(typeof oL==='function')window.layoutInsp=function(){const r=oL.apply(this,arguments);try{place()}catch(_){}return r};
 setInterval(place,600);addEventListener('resize',()=>{setTimeout(place,50)});setTimeout(place,300);
 /* save view */
 const sv=document.getElementById('saveFav');if(!sv)return;
 const panel=document.createElement('div');panel.className='uwSaveBar';panel.innerHTML='<button type="button" class="uwSaveGo" title="Save to Masterpieces">Save</button><button type="button" class="uwSaveX">Cancel</button>';
 const card=document.querySelector('.label .card');if(card)card.appendChild(panel);
 const open=on=>{if(on){const W=document.querySelector('.wall'),F=W&&W.querySelector('.frame');if(W&&F){const lw=Math.min(340,Math.max(260,W.clientWidth*.3)),sc=Math.min(1,(W.clientWidth-lw-48)/F.getBoundingClientRect().width*(B.classList.contains('uwSaving')?1/(parseFloat(getComputedStyle(W).getPropertyValue('--uwSvS'))||1):1),1);W.style.setProperty('--uwSvW',lw+'px');W.style.setProperty('--uwSvS',sc.toFixed(3))}}B.classList.toggle('uwSaving',on);if(on){const t=document.getElementById('pTitle');setTimeout(()=>{try{t.focus();t.select()}catch(_){}},80)}};
 let pass=0;
 sv.addEventListener('click',e=>{if(pass||!desk())return;if(!B.classList.contains('uwSaving')){e.stopImmediatePropagation();e.preventDefault();open(true)}},true);
 const orig=()=>sv.onclick;
 panel.querySelector('.uwSaveGo').onclick=async e=>{e.stopPropagation();pass=1;let r;try{const f=orig();if(f)r=f()}finally{pass=0}open(false);try{await r}catch(_){}};
 panel.querySelector('.uwSaveX').onclick=e=>{e.stopPropagation();open(false)};
 addEventListener('keydown',e=>{if(e.key==='Escape'&&B.classList.contains('uwSaving')){open(false)}if(e.key==='Enter'&&B.classList.contains('uwSaving')&&e.target&&e.target.id==='pTitle'){e.preventDefault();panel.querySelector('.uwSaveGo').click()}});
})();

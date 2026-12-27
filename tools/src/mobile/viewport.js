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
 const st=document.createElement('style');st.textContent='svg.mkDots circle{fill:currentColor;stroke:none}[aria-selected=true] svg.mkDots circle{fill:currentColor}';document.head.appendChild(st);
 document.addEventListener('click',()=>setTimeout(up,60),true);uwBeat(up,300);up();const tn=document.querySelector('.phTN');if(tn)new MutationObserver(up).observe(tn,{childList:true,characterData:true,subtree:true})})();
/* Editing viewport (Rin 12-12 2:04 PM, all mediums). Three separate things: the artwork frame (saved), the medium's own
   coordinates (e.g. Formula fmFrame) and this editing viewport, which is only how you look while configuring:
   never saved, never a history entry. Sheet open: fit the drawn content's bounds above the sheet (full-bleed art fills the
   strip width, centred); pinch / drag adjust the view only; double-tap refits; edits keep the view. */
(()=>{const st=document.getElementById('stage');if(!st)return;const B=document.body;const gS=()=>window.__uwS?window.__uwS():{},PALE=()=>window.__uwPALE?window.__uwPALE():{bg:''};
 const pr=document.createElement('div');pr.style.cssText='position:fixed;top:0;left:0;width:0;height:0;padding-top:env(safe-area-inset-top);visibility:hidden;pointer-events:none';B.appendChild(pr);
 st.style.transformOrigin='0 0';const TR='transform .3s cubic-bezier(.2,.8,.2,1)';st.style.transition=TR;
 const lab=document.createElement('button');lab.type='button';lab.className='uwVpLab';lab.hidden=true;B.appendChild(lab);
 let last='',key='',base=null,usr={z:1,x:0,y:0},full=false,refitTil=0,geo=null,gest=false,mine=null,back=0;
 const DF=()=>B.classList.contains('dfUI'),ANCH={score:1,chart:1,city:1,diagram:1},O=()=>{if(!DF())return 0;const q=document.querySelector('.studio');return q?q.getBoundingClientRect().top:0};
 const topOf=()=>{if(DF()){const h=document.querySelector('.dfHead');return h?h.getBoundingClientRect().bottom:60}const tn=document.querySelector('.phTN'),tb=tn&&(tn.closest('button')||tn.parentElement);return Math.max(pr.offsetHeight+60,tb?tb.getBoundingClientRect().bottom+10:0)};
 function cvBox(){const cv=document.getElementById('cv');if(!cv)return null;let x=0,y=0,e=cv;while(e&&e!==st){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}if(e!==st){x=0;y=0}return{x,y,w:cv.offsetWidth||st.offsetWidth,h:cv.offsetHeight||st.offsetHeight,W:cv.width,H:cv.height}}
 function content(){const c=cvBox();if(!c)return null;let q=null;try{const S=gS(),FM=window.__uwFM;if(S.kind==='formula'&&FM&&FM.main&&FM.main.bbox&&FM.main.sys===S.fmSys)q=FM.main.bbox}catch(_){}if(!q)return{bleed:1,x:c.x,y:c.y,w:c.w,h:c.h};const k=c.w/q[4];return{x:c.x+q[0]*k,y:c.y+q[1]*k,w:(q[2]-q[0])*k,h:(q[3]-q[1])*k}}
 function fitBase(T,A){const W0=st.offsetWidth||innerWidth,H0=st.offsetHeight||innerHeight,iw=innerWidth,m=14;/* the editor's drawer: the whole picture stays in sight unless someone asks for closer. Looking only: the saved framing is untouched */if(B.classList.contains('smPi')&&!B.classList.contains('smClose'))return{s:Math.min(1,A/H0,iw/W0),cx:W0/2,cy:H0/2};if(DF()&&!full){const S=gS();/* 12-13: anchor mediums keep constant scale too (Rin 6:44 PM: fill edge to edge, never shrink to a letterboxed column); the composition centre sits in the visible area, pinch/pan reaches the rest */const s=ANCH[S.kind]?Math.min(1,iw/W0):1;return{s,cx:W0/2,cy:H0/2}}if(full){const s=Math.min(1,A/H0,(iw-24)/W0);return{s,cx:W0/2,cy:H0/2}}
  const b=content();if(!b)return{s:Math.min(1,A/H0,(iw-24)/W0),cx:W0/2,cy:H0/2};if(b.bleed){const s=iw/b.w;return{s,cx:b.x+b.w/2,cy:b.y+b.h/2,bleed:1}}
  if(b.w<4||b.h<4)return{s:1,cx:b.x+b.w/2,cy:b.y+b.h/2};return{s:Math.min(4,(A-2*m)/b.h,(iw-2*m)/b.w),cx:b.x+b.w/2,cy:b.y+b.h/2}}
 function apply(tf){if(tf!==last){last=tf;st.style.transform=tf;const fr=document.getElementById('frame');if(fr){let bg='';if(tf){try{bg=PALE().bg}catch(_){}}fr.style.setProperty('background',bg,bg?'important':'');fr.style.transition='background .3s'}window.dispatchEvent(new Event('scroll'))}
  if(tf){const fr=document.getElementById('frame');try{const c=PALE().bg;if(fr&&fr.dataset.bg!==c){fr.dataset.bg=c;fr.style.setProperty('background',c,'important')}}catch(_){}}else{const fr=document.getElementById('frame');if(fr)fr.dataset.bg=''}}
 function fit(){let tf='';geo=null;const bn=document.querySelector('.bench'),iw=innerWidth;
  const ed=B.classList.contains('bu-edit')&&iw<=820&&document.querySelector('.buEdit:not([hidden])');
  if(ed){const T=topOf(),A=ed.getBoundingClientRect().top-12-T,H0=st.offsetHeight||innerHeight,W0=st.offsetWidth||iw,s=Math.min(1,A/H0,(iw-24)/W0);tf=`translate(${(iw/2-s*W0/2).toFixed(1)}px,${(T+A/2-s*H0/2-O()).toFixed(1)}px) scale(${s.toFixed(4)})`;lab.hidden=true;st.classList.remove('vpZoom')}
  else if(B.classList.contains('ph2')&&B.classList.contains('shOpen')&&bn&&getComputedStyle(bn).display!=='none'){const top=window.uwSheetTop?uwSheetTop(bn):bn.getBoundingClientRect().top,T=topOf(),A=top-(DF()?0:12)-T,H=innerHeight;
   if(A>60&&top<H-40){if(B.classList.contains('uw-scrub')||gest){apply(last);return}
    const S=gS();const k=[S.kind,S.fmSys||'',S.preset||'',Math.round(A/8),Math.round(T),full?1:0,B.classList.contains('smPi')?1:0,B.classList.contains('smClose')?1:0].join('|');if(k!==key){key=k;refitTil=Date.now()+1500;if(!back)usr={z:1,x:0,y:0};back=0}if(!base||Date.now()<refitTil)base=fitBase(T,A);
    const s=base.s*usr.z,tx=iw/2-s*base.cx+usr.x,ty=T+A/2-s*base.cy+usr.y,W0=st.offsetWidth||iw,H0=st.offsetHeight||H;tf=`translate(${tx.toFixed(1)}px,${(ty-O()).toFixed(1)}px) scale(${s.toFixed(4)})`;
    const zoomed=DF()?(usr.z!==1||Math.abs(usr.x)>2||Math.abs(usr.y)>2):(tx<-1||ty<T-1||tx+s*W0>iw+1||ty+s*H0>T+A+1);geo={T,A,s,tx,ty};st.classList.toggle('vpZoom',zoomed);st.style.setProperty('--vpw',(1.5/s).toFixed(3)+'px');
    lab.hidden=!(zoomed||full);lab.textContent=full?'Full frame · tap to go back':'Preview zoomed · tap for the full frame';lab.style.top=(T+6)+'px'}}
  if(!geo&&!ed){if(!B.classList.contains('uw-scrub')){key='';base=null;usr={z:1,x:0,y:0};full=false}lab.hidden=true;st.classList.remove('vpZoom')}
  if(B.classList.contains('uw-scrub')&&!geo&&!ed)tf=last;apply(tf)}
 window.uwVpFit=fit;/* 12-14 motion.js places the art from the drawer's visual edge every frame */
 lab.addEventListener('click',e=>{e.stopPropagation();/* the whole frame is a look, not a reset: the closeness you had comes back */full=!full;if(full){mine=usr;usr={z:1,x:0,y:0}}else if(mine){usr=mine;mine=null}back=1;key='';fit()});
 /* gestures on the art while the sheet is open: viewport only (the art's own pinch is untouched when the sheet is closed) */
 const P=new Map();let g0=null,tapT=0,tapX=0,tapY=0,moved=false;
 const inArt=e=>{const t=e.target;return t&&t.closest&&(t.closest('#stage')||t.closest('#frame'))&&!t.closest('.bench,.buHandles,.buEdit,.uwVpLab')};
 const on=()=>geo&&!B.classList.contains('bu-edit');
 document.addEventListener('pointerdown',e=>{if(!on()||!inArt(e)||e.pointerType==='mouse'&&e.button!==0)return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=false;const a=[...P.values()];g0={u:{...usr},m:a.length>1?{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2}:{x:a[0].x,y:a[0].y},d:a.length>1?Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y):0,geo:{...geo}};e.stopPropagation()},true);
 document.addEventListener('pointermove',e=>{if(!P.has(e.pointerId)||!g0)return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});const a=[...P.values()],m=a.length>1?{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2}:{x:a[0].x,y:a[0].y};if(!moved&&Math.hypot(m.x-g0.m.x,m.y-g0.m.y)<8&&!(a.length>1&&g0.d&&Math.abs(Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)/g0.d-1)>.04))return;moved=true;gest=true;st.style.transition='none';e.stopPropagation();e.preventDefault();
  if(!base||!g0.geo)return;/* the drawer closed under the fingers */let z=g0.u.z;if(a.length>1&&g0.d>20)z=Math.max(.25,Math.min(12,g0.u.z*Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)/g0.d));const G=g0.geo,s0=G.s,s1=base.s*z,ax=(g0.m.x-G.tx)/s0,ay=(g0.m.y-G.ty)/s0;
  /* keep the point under the fingers fixed while zooming, then follow the fingers */
  const tx=m.x-ax*s1,ty=m.y-ay*s1,iw=innerWidth;usr={z,x:tx-(iw/2-s1*base.cx),y:ty-(G.T+G.A/2-s1*base.cy)};const tf=`translate(${tx.toFixed(1)}px,${(ty-O()).toFixed(1)}px) scale(${s1.toFixed(4)})`;last=tf;st.style.transform=tf;geo={...G,s:s1,tx,ty};window.dispatchEvent(new Event('scroll'))},{capture:true,passive:false});
 const up=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);if(P.size)return;const was=moved;g0=null;if(gest){gest=false;st.style.transition=TR;fit()}if(was){e.stopPropagation();return}
  const now=Date.now();if(now-tapT<320&&Math.hypot(e.clientX-tapX,e.clientY-tapY)<30){tapT=0;usr={z:1,x:0,y:0};full=false;key='';fit();e.stopPropagation()}else{tapT=now;tapX=e.clientX;tapY=e.clientY}};
 document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);
 window.__uwVP={get state(){return{usr,full,base,geo,key}},refit(){key='';fit()}};
 new MutationObserver(fit).observe(B,{attributes:true,attributeFilter:['class','data-sh','data-kind']});
 if(window.ResizeObserver){const go=()=>{const bn=document.querySelector('.bench');if(bn)new ResizeObserver(fit).observe(bn);else setTimeout(go,500)};go()}
 addEventListener('resize',fit);uwBeat(fit,400);fit();
 /* reopening the sheet from a tab (after closing it by tapping the art) can finish its slide after the first fits: refit as it settles */
 const burst=()=>{key='';[60,200,450,800,1300,2000].forEach(t=>setTimeout(fit,t))};let wasOpen=B.classList.contains('shOpen');
 new MutationObserver(()=>{const o=B.classList.contains('shOpen');if(o&&!wasOpen)burst();wasOpen=o}).observe(B,{attributes:true,attributeFilter:['class']});
 document.addEventListener('transitionend',e=>{const t=e.target;if(t&&t.closest&&t.closest('.bench,.sheet,#sheet,.phSheet'))fit()},true)})();
/* fonts: decode every bundled artwork font in idle time so the first switch to a font is instant */
(()=>{const go=()=>{const L=[...document.fonts].filter(f=>f.status==='unloaded');let i=0;const step=d=>{const t=performance.now();while(i<L.length&&performance.now()-t<6){L[i++].load().catch(()=>{})}if(i<L.length)(window.requestIdleCallback||setTimeout)(step,{timeout:800})};step()};setTimeout(go,2500)})();
/* an opened row slides up so its content starts at the top of the sheet, never under the nav */
(()=>{document.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('.crHead');if(!h||document.body.matches('.dfUI,.dfW'))return;const row=h.closest('.crow');document.querySelectorAll('[data-vp-pad]').forEach(x=>{x.style.removeProperty('padding-bottom');delete x.dataset.vpPad});
 setTimeout(()=>{if(!row.classList.contains('open'))return;let P=row.parentElement;while(P&&P!==document.body){const o=getComputedStyle(P).overflowY;if((o==='auto'||o==='scroll')&&P.scrollHeight>P.clientHeight+2)break;P=P.parentElement}if(!P||P===document.body)return;const pr=P.getBoundingClientRect(),rr=row.getBoundingClientRect();
  const fits=rr.bottom<=pr.bottom-8&&rr.top>=pr.top;if(fits)return;const want=P.scrollTop+rr.top-pr.top-8,room=P.scrollHeight-P.clientHeight;if(want>room){const pb=parseFloat(getComputedStyle(P).paddingBottom)||0;P.style.setProperty('padding-bottom',(pb+want-room)+'px','important');P.dataset.vpPad='1'}P.scrollTo({top:P.scrollTop+rr.top-pr.top-8,behavior:'smooth'})},80)},true)})();
/* while a tuner is being dragged, heavy mediums draw a lighter draft; the full render follows on release */
/* draft renders while scrubbing are now handled by the ruler itself (ruler.js) */

/* 12-12 2:36 AM review, no duplication: an open row hides its header tags; a one-control row drops the control label and shows its value at the right of the row header */
(()=>{const vis=e=>!!e&&e.getClientRects().length>0;let q=0;
 const run=()=>{q=0;if(window.UWWS)return;/* v125: property lines show their own value */document.querySelectorAll('.crow').forEach(r=>{const body=r.querySelector(':scope>.crBody');let L=null;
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
 uwBeat(place,600);addEventListener('resize',()=>{setTimeout(place,50)});setTimeout(place,300);
 /* save view */
 const sv=document.getElementById('saveFav');if(!sv)return;
 const panel=document.createElement('div');panel.className='uwSaveBar';panel.innerHTML='<button type="button" class="uwSaveGo" title="Save to your Collection">Save</button><button type="button" class="uwSaveX">Cancel</button>';
 const card=document.querySelector('.label .card');if(card)card.appendChild(panel);
 let from=null;const open=on=>{if(on&&!B.classList.contains('uwSaving'))from=document.activeElement;if(on){const W=document.querySelector('.wall'),F=W&&W.querySelector('.frame');if(W&&F){const lw=Math.min(340,Math.max(260,W.clientWidth*.3)),sc=Math.min(1,(W.clientWidth-lw-48)/F.getBoundingClientRect().width*(B.classList.contains('uwSaving')?1/(parseFloat(getComputedStyle(W).getPropertyValue('--uwSvS'))||1):1),1);W.style.setProperty('--uwSvW',lw+'px');W.style.setProperty('--uwSvS',sc.toFixed(3))}}B.classList.toggle('uwSaving',on);if(on){const t=document.getElementById('pTitle');setTimeout(()=>{try{t.focus();t.select()}catch(_){}},80)}else{/* back to the button that opened the card, unless something else was pressed meanwhile */const a=document.activeElement,L=document.querySelector('.wall>.label'),f=from;from=null;if(f&&f.isConnected&&f.offsetParent&&(!a||a===B||L&&L.contains(a)))f.focus({preventScroll:true})}};
 let pass=0;
 sv.addEventListener('click',e=>{if(pass||!desk())return;if(!B.classList.contains('uwSaving')){e.stopImmediatePropagation();e.preventDefault();open(true)}},true);
 const orig=()=>sv.onclick;
 panel.querySelector('.uwSaveGo').onclick=async e=>{e.stopPropagation();pass=1;let r;try{const f=orig();if(f)r=f()}finally{pass=0}open(false);try{await r}catch(_){}};
 panel.querySelector('.uwSaveX').onclick=e=>{e.stopPropagation();open(false)};
 addEventListener('keydown',e=>{if(e.key==='Escape'&&B.classList.contains('uwSaving')){open(false)}if(e.key==='Enter'&&B.classList.contains('uwSaving')&&e.target&&e.target.id==='pTitle'){e.preventDefault();panel.querySelector('.uwSaveGo').click()}});
})();

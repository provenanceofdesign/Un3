/* Signature motion, in the editor (Rin 12-27): Motion is the first thing under Flair (Effects on a phone), with its name, what it does,
   what a finger does while it plays, and Play. Play also sits on the canvas, so it is always one tap away. The words come from here,
   so the Motion screen says the same. */
const UWSIG=(()=>{const N={glyphs:['Rewriting','The letters stay put. A slow wave writes each one over.','Hold on the art to write a ripple.'],
 contours:['Tide','The land stays still. The sea rises and falls through the lines.','Drag up or down on the art to move the tide.'],
 flow:['Currents','The lines stay. Water runs along them.','Hold on the art to stir.'],
 diagram:['Signals','A signal runs down each arrow in turn and lights the word it reaches.','Tap a word to send a signal from it.'],
 score:['Playhead','The piece is read like music. Each mark swells as the playhead passes.','Drag along a staff to scrub.'],
 chart:['Sampling','The samples clear, then arrive again one by one and settle.',''],
 burst:['Pulse','A pulse travels out through the cells.','Tap the art to send a ring out.'],
 aurora:['Folds travel','Folds run along the curtains and the light drifts sideways.',''],
 city:['Dusk','Evening falls: windows and headlights come on. The buildings never move.',''],
 formula:['Harmonics','Each layer sways at its own rate, and the figure comes back to itself.','']};
 const kd=()=>{try{return sigKind()}catch(_){return S.kind}},has=()=>!!N[kd()]&&(!S.move||S.move==='drift'),
  line=()=>{const n=N[kd()];return n&&has()?n[0]+'. '+n[1]+(n[2]?' '+n[2]:'')+' Pause on the moment you want to keep.':'Play drifts the whole piece slowly. Pause on the moment you want to keep.'};
 const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>',PAUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5h3.5v15H7zM13.5 4.5H17v15h-3.5z"/></svg>';
 const mk=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
 const toggle=()=>{setDrift(!S.drift);sync()};
 let row=null,pill=null;
 function build(){row=mk('div','sigRow');row.innerHTML='<div class="sigTx"><b>Motion</b><span class="sigN"></span><em class="sigD"></em></div>';const b=mk('button','sigPlay');b.type='button';b.onclick=toggle;row.append(b);
  pill=mk('button','sigPill');pill.type='button';pill.onclick=e=>{e.stopPropagation();toggle()}}
 function sync(){if(!row)build();const P=document.querySelector('.panel[data-panel="effects"]'),k=N[kd()],on=!!S.drift;
  const box=P&&[...P.querySelectorAll(':scope>.crows')].find(b=>getComputedStyle(b).display!=='none'),hp=box||P;if(hp&&hp.firstChild!==row)hp.prepend(row);row.hidden=!k;if(k){const n=row.querySelector('.sigN'),d=row.querySelector('.sigD'),w=has()?k[0]:'Drift',t=has()?k[1]+(k[2]?' '+k[2]:''):'Movements are set under More, Motion.';if(n.textContent!==w)n.textContent=w;if(d.textContent!==t)d.textContent=t}
  const b=row.querySelector('.sigPlay'),h=(on?PAUSE:PLAY)+'<span>'+(on?'Pause':'Play')+'</span>';if(b.innerHTML!==h)b.innerHTML=h;
  const cv=document.getElementById('cv'),host=cv&&(cv.closest('#frame,figure')||cv.parentNode);if(host&&pill.parentNode!==host){if(getComputedStyle(host).position==='static')host.style.position='relative';host.append(pill)}
  const ph=on?PAUSE:PLAY;if(pill.innerHTML!==ph){pill.innerHTML=ph;pill.setAttribute('aria-label',on?'Pause':'Play');pill.title=on?'Pause':'Play'}
  if(host&&cv.offsetWidth){const hr=host.getBoundingClientRect(),cr=cv.getBoundingClientRect(),vb=Math.min(cr.bottom,hr.bottom,innerHeight,...[...document.querySelectorAll('.bench,.sheet,#smBar')].map(e=>e.getBoundingClientRect()).filter(r=>r.height>0&&r.top>cr.top+40&&r.left<cr.right&&r.right>cr.left).map(r=>r.top)),l=Math.max(cr.left,hr.left)-hr.left+12,t=vb-hr.top-56;pill.style.left=l+'px';pill.style.top=t+'px';pill.style.bottom='auto'}
  /* a piece with its own movements has a Play with their time: one Play is enough */const mv=document.querySelector('.mvPill');pill.hidden=!!(mv&&mv.offsetWidth&&mv.checkVisibility({visibilityProperty:true}))||!k||!cv||!cv.offsetWidth||!!document.querySelector('.smPick:not([hidden])')}
 setInterval(sync,500);addEventListener('load',()=>setTimeout(sync,300));
 return{line,sync,toggle,names:N}})();window.UWSIG=UWSIG;

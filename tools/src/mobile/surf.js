/* ===== One thing at a time (12-25, Rin: "navigation, rotation, canvas visibility and overlay defects") =====
   The Collect card, History (wide) and the medium picker sit beside the art without blocking it, so the full overlays in focus.js don't cover them.
   They used to open on top of each other: History hid the picker's starting points and its two buttons. Opening one now puts the other away.
   Turning the device, or resizing a window past 820, swaps the whole layout: what was open is carried over instead of staying open unseen. */
window.UWSURF=(()=>{const D=document,B=D.body,$=(s,r)=>(r||D).querySelector(s),has=c=>B.classList.contains(c),phone=()=>has('ph2'),wide=()=>has('dfW');
 const press=s=>{const b=$(s);if(b)b.click();return !!b},shown=s=>{const e=$(s);return !!e&&!e.hidden};
 const card=()=>press('.uwSaveX'),hist=()=>press('.hp .hpX');
 let was={};
 function look(){const now={save:has('uwSaving'),hist:has('histOpen'),pick:has('wsPicking'),tray:has('hyTry')},w0=was,neu=k=>now[k]&&!w0[k];was=now;
  if(neu('pick')){if(now.hist&&wide())hist();if(now.save)card()}
  else if(neu('hist')&&wide()||neu('tray')){if(now.save)card()}
  else if(neu('save')&&now.hist&&wide())hist();
  /* the medium strip lies over the bar below the art: what it covers can't be reached by keyboard either */
  if(w0.pick!==now.pick||turned){const d=$('.hyDock');if(d)d.inert=now.pick&&wide();turned=false}}
 let turned=false;new MutationObserver(look).observe(B,{attributes:true,attributeFilter:['class']});look();
 /* Escape closes the Collect card at once, also from its title */
 addEventListener('keydown',e=>{if(e.key!=='Escape'||e.isComposing||!has('uwSaving')||has('wsPicking')||UWFOCUS.top)return;e.preventDefault();e.stopImmediatePropagation();card()},true);
 /* ---------- turning ---------- */
 let lay='',held=null;const kind=()=>wide()?'w':phone()?'p':'';
 D.addEventListener('focusin',e=>{if(e.target!==B)held=e.target},true);
 const seen=e=>e&&e.isConnected&&!e.disabled&&e.offsetParent&&getComputedStyle(e).visibility!=='hidden';
 function turn(){const k=kind();if(!k||k===lay)return;const from=lay;lay=k;if(!from)return;turned=true;look();
  const menu=shown('.dfTop:not(.dfwTop)')||shown('.dfwTop'),h=has('histOpen');
  if(menu){if(k==='w'){window.__dfShell&&__dfShell.openTop(false);setTimeout(()=>press('.dfwMenu'),80)}else{press('.dfwTop .dfwX');setTimeout(()=>window.__dfShell&&__dfShell.openTop(true),80)}}
  if(h){hist();setTimeout(()=>press('#histBtn'),80)}
  /* upright, Collect saves without asking for a name: the card has no place there, so what you pressed Collect for is kept */
  if(k==='p'&&has('uwSaving'))press('.uwSaveGo');
  const f=held;setTimeout(()=>{if(D.activeElement===B&&seen(f)&&!f.matches('input:not([type=range]),textarea,[contenteditable]'))f.focus({preventScroll:true});window.UWTRY&&UWTRY.fit&&UWTRY.fit()},500)}
 new MutationObserver(turn).observe(B,{attributes:true,attributeFilter:['class']});turn();
 /* View art covers everything: the way back has a name and a place in the tab order */
 {const v=$('.pvw');if(v){v.setAttribute('role','dialog');v.setAttribute('aria-label','The artwork on its own');const b=D.createElement('button');b.type='button';b.className='pvBack';b.textContent='Back to editing';v.append(b)}}
 return{}})();

/* ===== Overlays and the keyboard (v128, Rin 12-22: "keyboard focus escapes Settings") =====
   One rule for everything that opens over the app: while it is open the rest is inert, Tab goes round inside it, Escape closes the top one, and focus goes back to what opened it.
   An overlay needs a line here and nothing else. [what it is, how it closes, options]. s: a press outside also closes it (its scrim stays pressable). o: only when this is true. */
window.UWFOCUS=(()=>{const D=document,B=D.body,$=(s,r)=>(r||D).querySelector(s),phone=()=>B.classList.contains('ph2');
 const press=s=>e=>{const b=$(s,e)||$(s);if(b)b.click()};
 const OVER=[
  ['.dfTop',press('.dfwX,.dfTopX'),{s:'.dfScrim'}],['#moreSheet',press('[data-close]'),{s:'#scrim'}],['.stDrop',()=>$('.stScrim')&&$('.stScrim').click(),{s:'.stScrim'}],['.stPanel',e=>{const b=[...e.querySelectorAll('button')].find(b=>/^(close|cancel|done|not now)$/i.test((b.getAttribute('aria-label')||b.textContent).trim()));b?b.click():e.remove()}],
  ['.wsMenu',()=>{const b=$('.wsNew');b&&b.click()}],['.hyIx',()=>{const b=$('.hyPgM');b&&b.click()}],['.hp',press('.hpX'),{o:phone}],['#album',press('#albumClose')],['.fmSheet',press('.fmDone')],
  ['.pvw',e=>e.click()],['.modal',press('[data-close],.mclose,.round')],
  /* the opening closes itself (Escape there clears what you typed) */['#eq',()=>{},{o:()=>!$('#eq.out')}]];
 const KEEP='script,style,link,#toast,.phToast,.uwNote,[aria-live]:not(.hySay),[role=alert]',FOC='button,input,select,textarea,a[href],[tabindex]';
 const vis=e=>{if(!e||!e.isConnected||e.hidden)return false;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=='hidden'&&c.display!=='none'&&r.bottom>0&&r.top<innerHeight&&c.pointerEvents!=='none'};
 const inside=e=>[...e.querySelectorAll(FOC)].filter(b=>!b.disabled&&b.tabIndex>=0&&b.offsetParent&&getComputedStyle(b).visibility!=='hidden');
 /* the last thing used in the app itself, not in an overlay: that is where focus goes back to */
 const ANY=OVER.map(o=>o[0]).join(','),note=e=>{if(!e.closest(ANY))last=e};
 let stack=[],off=[],last=null,topE=null;
 const free=()=>{for(const e of off)e.inert=false;off=[]};
 function hush(o){free();if(!o)return;const s=o.opt.s&&$(o.opt.s);for(let e=o.el;e&&e!==B;e=e.parentElement)for(const x of e.parentElement.children)if(x!==e&&x!==s&&!x.inert&&!x.matches(KEEP)){x.inert=true;off.push(x)}}
 function check(){const now=[];for(const o of OVER){const [q,close,opt={}]=o;/* this runs after every press, so the page is not searched again each time: a list by class keeps itself up to date */const L=q[0]==='#'?[D.getElementById(q.slice(1))]:o.L||(o.L=D.getElementsByClassName(q.slice(1)));for(const el of [...L])if(el&&(!opt.o||opt.o())&&vis(el))now.push({el,close,opt})}
  const gone=stack.filter(o=>!now.some(n=>n.el===o.el)),neu=now.filter(n=>!stack.some(o=>o.el===n.el));if(!gone.length&&!neu.length)return;
  stack=stack.filter(o=>!gone.includes(o));for(const n of neu){n.from=last;stack.push(n)}
  const t=stack[stack.length-1]||null;hush(t);topE=t&&t.el;/* the handles on the art wait while something covers it (uwcm.js) */B.classList.toggle('uwOver',!!t);const a=D.activeElement;
  if(t&&!t.el.contains(a)){const l=inside(t.el),h=l[0];if(h)h.focus({preventScroll:true})}
  else if(!t&&gone.length&&(!a||a===B||!a.isConnected||gone.some(o=>o.el.contains(a)))){const f=gone[0].from||gone.some(o=>o.el.id==='eq')&&$('.wsMed');if(f&&f.isConnected&&f.offsetParent)f.focus({preventScroll:true})}}
 let sT=[];const soon=()=>{/* one press sends pointerup and click: once is enough */sT.forEach(clearTimeout);sT=[0,60,240,500].map(t=>setTimeout(check,t))};
 D.addEventListener('focusin',e=>{if(e.target!==B)note(e.target);if(topE)check()},true);
 for(const t of ['click','pointerup','keyup'])addEventListener(t,e=>{if(t==='click'&&e.isTrusted&&e.target.closest){const b=e.target.closest(FOC);/* Safari doesn't focus a button you press */if(b)note(b)}soon()},true);uwBeat(check,400);
 addEventListener('keydown',e=>{if(e.key!=='Tab'&&e.key!=='Escape')return;check();const t=stack[stack.length-1];if(!t)return;const eq=t.el.id==='eq';/* Tab goes to the next match there */if(eq&&(e.key==='Escape'||!e.shiftKey&&($('.eqIn',t.el)||{}).value))return;
  if(e.key==='Escape'){if(e.isComposing)return;e.preventDefault();e.stopImmediatePropagation();t.close(t.el);soon();return}
  const L=inside(t.el);if(!L.length){e.preventDefault();return}const i=L.indexOf(D.activeElement);if(i<0||e.shiftKey&&i===0||!e.shiftKey&&i===L.length-1){e.preventDefault();L[e.shiftKey?(i<0?0:L.length-1):0].focus()}},true);
 return{check,get top(){return topE},OVER}})();

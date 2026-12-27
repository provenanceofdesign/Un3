/* ===== UWOBJ: things you can hold on the art (v124, Rin 12-21; pattern: specs/canvas-manipulation.md, approved 12-14).
   One small editor shared by Aurora, Flow and City. A row lists its objects; the same objects have handles on the art (UWCM.sources).
   Nothing has to be open first (Rin 12-21): press an object on the art and it moves; its settings come to you when you let go. Both edit the same values. One drag is one step in History.
   cfg: {id, kind, row, items(), write(items,live), shape(it), apply(it,change), name(i,it), hit(it,x,y,W,H):distance or null (pressing the object on the art),
         types:{key:label}, make(type,[x,y]), max, canAdd(), tuners:[{id,l,mn,mx,st,f,get,set,hide}], acts:[{n,show(),run()}], ghost, glyph, rmin, rmax, fixed} ===== */
const UWOBJ=(()=>{const B=document.body,reg=[];let snap=true;
 const frame=()=>{const c=document.getElementById('cv');return c?c.getBoundingClientRect():null};
 /* a free spot for a new object: the grid point furthest from the ones already there, leaning to the middle */
 const free=(pts)=>{let best=[.5,.5],bd=-1;for(let j=1;j<6;j++)for(let i=1;i<6;i++){const x=i/6,y=j/6;let d=9;for(const p of pts)d=Math.min(d,Math.hypot(p[0]-x,p[1]-y));d=Math.min(d,.6)+(.5-Math.hypot(x-.5,y-.5))*.25;if(d>bd){bd=d;best=[x,y]}}return best};
 function make(G,a,cfg){const {mk,tuner}=UWR,box=mk('div','ctSrcBox uwObj');G.insertBefore(box,G.querySelector('.why'));
  box.innerHTML='<div class="chips oList" role="listbox"></div><div class="chips oAdd"></div><div class="chips oAct"></div><div class="oSel"></div>';
  const list=box.querySelector('.oList'),add=box.querySelector('.oAdd'),act=box.querySelector('.oAct'),ed=box.querySelector('.oSel');list.setAttribute('aria-label',cfg.label||'Objects');
  const L=()=>cfg.items()||[],esc2=t=>esc(String(t));let CM=null;/* the only object of its kind can be set by number without selecting it first */const only=()=>cfg.fixed&&L().length===1,prim=()=>{const p=CM?CM.prim:-1;return p<0&&only()?0:p},sel=()=>{const s=CM?CM.sel:[];return !s.length&&only()?[0]:s},nm=(i,it)=>UWCM.nm(L().map((q,j)=>cfg.name(j,q)),i);
  const chip=(t,run)=>{const b=mk('button','chip');b.type='button';b.innerHTML='<span>'+esc2(t)+'</span>';b.onclick=e=>{e.stopPropagation();run()};return b};
  const w=(I,live)=>{cfg.write(I,live)};
  for(const t in cfg.types||{}){const b=chip('+ '+cfg.types[t],()=>{const I=L();if(I.length>=cfg.max)return;const it=cfg.make(t,free(I.map(q=>{const s=cfg.shape(q);return[s.x,s.y]})),I);w(I.concat([it]),false);CM&&CM.select([I.length],I.length);rf()});add.appendChild(b)}
  const remove=s=>{if(cfg.fixed)return;w(L().filter((_,i)=>!s.includes(i)),false);CM&&CM.select([],-1);rf()};
  const dup=s=>{if(cfg.fixed)return;const I=L(),n=s.filter(i=>I[i]).slice(0,Math.max(0,cfg.max-I.length)).map(i=>{const c=cfg.shape(I[i]);return cfg.apply(JSON.parse(JSON.stringify(I[i])),{x:c.x+.05,y:c.y+.05})});if(!n.length)return;w(I.concat(n),false);CM.select(n.map((_,k)=>I.length+k));rf()};
  const bDup=chip('Duplicate',()=>dup(sel())),bDel=chip('Remove',()=>remove(sel())),bSnap=chip('Snapping',()=>{snap=!snap;rf()});if(!cfg.fixed)act.append(bDup,bDel);act.append(bSnap);
  const extra=(cfg.acts||[]).map(x=>{const b=chip(x.n,()=>{x.run();rf()});act.appendChild(b);return[b,x]});
  /* the selected object's values, with number entry. Several selected: they move by the same amount */
  const T=(cfg.tuners||[]).map(t=>{const g=mk('div','grp wide svG');ed.appendChild(g);g.appendChild(mk('p','why'));let g0=null;
   const api=tuner(g,null,t.l,t.mn,t.mx,t.st,t.f,()=>{const p=prim(),I=L();return p>=0&&I[p]?t.get(I[p]):t.mn},v=>{const I=L().map(q=>JSON.parse(JSON.stringify(q))),p=prim();if(p<0||!I[p])return;if(!g0)g0={v:t.get(I[p]),b:sel().map(i=>[i,t.get(I[i])])};for(const [i,b] of g0.b)if(I[i])I[i]=t.set(I[i],i===p?+v:Math.max(t.mn,Math.min(t.mx,b+(+v-g0.v))));w(I,true)},(ms,soft)=>{if(!soft){g0=null;w(L(),false)}});return{g,t,api}});
  const here=()=>S.kind===cfg.kind&&!(cfg.off&&cfg.off())&&!busy(),open=()=>{const r=box.closest('.crow');return !!(r&&(r.classList.contains('open')||r.classList.contains('wsLive'))&&box.offsetParent!==null&&!box.hidden&&here())},seen=()=>here()&&!!(open()||CM&&(CM.sel.length||CM.hov>=0||CM.cueing));
  CM=UWCM.sources({id:cfg.id,list:L,write:w,visible:seen,all:open,snap:()=>snap,shape:cfg.shape,apply:cfg.apply,name:nm,ghost:cfg.ghost,rmin:cfg.rmin,rmax:cfg.rmax,changed:()=>rf(),remove,duplicate:dup});
  function rf(){const I=L(),s=CM?CM.sel:[],p=prim();list.innerHTML='';
   if(!(cfg.fixed&&I.length<2)){I.forEach((it,i)=>{const b=chip(nm(i,it),()=>0);b.setAttribute('role','option');b.setAttribute('aria-selected',s.includes(i));b.setAttribute('aria-pressed',s.includes(i));b.onclick=e=>{e.stopPropagation();if(e.shiftKey||e.metaKey||e.ctrlKey){const n=new Set(s);n.has(i)?n.delete(i):n.add(i);CM.select([...n],n.has(i)?i:null)}else CM.select(s.length===1&&s[0]===i?[]:[i],i)};list.appendChild(b)})}
   list.hidden=!list.children.length;const ca=!cfg.canAdd||cfg.canAdd();add.hidden=!cfg.types||!ca||I.length>=cfg.max;bDup.hidden=!s.length||I.length>=cfg.max;bDel.hidden=!s.length;bSnap.hidden=!I.length||cfg.fixed&&!s.length;bSnap.setAttribute('aria-pressed',snap);for(const [b,x] of extra)b.hidden=!x.show();act.hidden=![...act.children].some(c=>!c.hidden);
   for(const t of T){const h=p<0||!I[p]||(t.t.hide&&t.t.hide(I[p]));t.g.hidden=h;t.g.style.display=h?'none':'';if(!h)t.api.refresh()}ed.hidden=T.every(t=>t.g.hidden);
   if(seen()&&I.length)CM.show();else CM.hide()}
  /* what the visible controls can say about these objects: kinds from the Add buttons, every number put through its slider's range and step. The starting-point audit reads this */
  const read=()=>{const I=L().slice(0,cfg.max).filter(q=>!cfg.types||cfg.types[q[0]]).map(q=>{q=JSON.parse(JSON.stringify(q));for(const t of cfg.tuners||[]){if(t.hide&&t.hide(q))continue;const v=Math.max(t.mn,Math.min(t.mx,t.get(q)));q=t.set(q,+(t.mn+Math.round((v-t.mn)/t.st)*t.st).toFixed(6))}return q});return cfg.fixed?I[0]:I};
  const E={cfg,rf,open,read:cfg.stored?read:cfg.read||null,get CM(){return CM},L};reg.push(E);return{box,refresh:rf}}
 /* ---- pressing an object on the art ---- */
 /* never while picking a medium, in Motion, or when something else covers the art */
 const busy=()=>!!(window.UWWS&&UWWS.picking&&UWWS.picking())||B.dataset.dfwMode==='motion'||B.dataset.dfMode==='motion'||B.classList.contains('bu-edit');
 const mine=()=>reg.filter(E=>E.cfg.kind===S.kind&&!(E.cfg.off&&E.cfg.off())&&E.CM);
 const picked=()=>mine().find(E=>E.CM.sel.length);
 /* what is under the pointer. Things you can see (a moon, a tower) can always be held. Things you can't see (a pull, the centre of a current)
    can be held once they are shown: their section is on screen, the mouse is over them, or they were just pointed out */
 function at(X,Y,touch,all,tap){const r=frame();if(!r||X<r.left||X>r.right||Y<r.top||Y>r.bottom)return null;let best=null;const x=(X-r.left)/r.width,y=(Y-r.top)/r.height,pad=touch?14:6;
  for(const E of mine()){const solid=E.cfg.ghost||E.cfg.solid,shown=E.open()||E.CM.cueing||!touch||all;E.L().forEach((it,i)=>{let d=null;if(solid||shown||E.CM.sel.includes(i)){if(E.cfg.hit)d=E.cfg.hit(it,x,y,r.width,r.height,pad);if(d==null&&(shown||E.CM.sel.includes(i))){const p=E.CM.at(i);if(p){const q=Math.hypot(X-p[0],Y-p[1]);if(q<=(touch?24:16))d=q}}}
   if(d==null&&tap&&E.cfg.tap)d=E.cfg.tap(it,x,y);
   if(d!=null&&(!best||d<best.d))best={E,i,d}})}return best}
 const settle=E=>{const s=E.CM.sel;if(s.length)reveal(E)};
 const reveal=E=>{let row=window.UWWS?UWWS.reveal(E.cfg.row,true):null;if(!row)return;if(row.classList.contains('wsFold')&&!row.classList.contains('open'))row.querySelector('.crHead').click();setTimeout(()=>{try{row.scrollIntoView({block:'nearest'})}catch(_){}},80)};
 const onArt=e=>{const st=document.getElementById('cv');/* a button that floats over the art keeps its own press */if(e.target.closest&&e.target.closest('button,a,input,[role=button]'))return false;return st&&(e.target===st||e.target.contains&&e.target.contains(st)||e.target.closest&&e.target.closest('.stage'))};
 const none=()=>{for(const E of reg)if(E.CM&&E.CM.sel.length)E.CM.select([],-1)};
 let dn=null,skip=0,held=null,touches=0;
 addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touches++;if(window.__uwPass)return;if(!e.isPrimary||e.button>0||busy()||!onArt(e)){dn=null;return}const tc=e.pointerType!=='mouse',h=at(e.clientX,e.clientY,tc);
  if(!h){dn={x:e.clientX,y:e.clientY,t:performance.now(),touch:tc,h:at(e.clientX,e.clientY,tc,tc,true)};return}
  dn=null;for(const E of reg)if(E!==h.E&&E.CM&&E.CM.sel.length)E.CM.select([],-1);
  /* the art's own pan and zoom never see this finger */e.stopImmediatePropagation();held=h.E;h.E.CM.grab(h.i,e);skip=performance.now()+6e5},true);
 const up=e=>{if(e.pointerType==='touch')touches=Math.max(0,touches-1);
  if(held){held=null;skip=performance.now();return}
  if(!dn)return;const d=dn;dn=null;if(e.type==='pointercancel'||Math.hypot(e.clientX-d.x,e.clientY-d.y)>6||performance.now()-d.t>500)return;
  /* a tap on empty art lets go of what was selected; on a touch screen, with nothing selected, it points out what can be held */
  if(!d.h&&picked()){none();skip=performance.now()}else if(d.h){/* a tap picks what a mouse would have found there; a drag that starts on something you can't see still moves the view */none();d.h.E.CM.select([d.h.i],d.h.i);settle(d.h.E);skip=performance.now()}else if(d.touch){const M=mine().filter(E=>E.L().length&&!E.CM.cueing);if(M.length){for(const E of M)E.CM.cue();skip=performance.now()}}};
 addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
 for(const ev of ['touchstart','touchmove'])addEventListener(ev,e=>{if(held&&e.touches.length<2){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()}},{capture:true,passive:false});
 addEventListener('click',e=>{if(skip&&performance.now()-skip<600&&onArt(e)){skip=0;e.stopPropagation();e.preventDefault()}},true);
 let hv=null;const unhov=()=>{if(hv){hv.E.CM.hover(-1);hv=null;const c=document.getElementById('cv');if(c)c.style.cursor=''}};
 addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.buttons)return;const c=document.getElementById('cv');if(!c)return;if(!onArt(e)||busy()){if(hv&&!(e.target.closest&&e.target.closest('.uwsL')))unhov();return}const h=at(e.clientX,e.clientY,false);if(h&&hv&&h.E===hv.E&&h.i===hv.i)return;unhov();if(h){hv=h;h.E.CM.hover(h.i);c.style.cursor='grab'}},{passive:true});
 /* arrow keys, Delete, Duplicate and Escape work on what is selected, wherever the focus is, unless you are in a control */
 addEventListener('keydown',e=>{const E=picked();if(!E||busy())return;const t=e.target;if(t&&t.closest&&t.closest('input,textarea,select,button,[role=slider],[contenteditable]')&&e.key!=='Escape')return;if(!/^(Arrow|Backspace$|Delete$|Escape$)/.test(e.key)&&!((e.metaKey||e.ctrlKey)&&/^d$/i.test(e.key)))return;e.stopPropagation();E.CM.key({key:e.key,shiftKey:e.shiftKey,metaKey:e.metaKey,ctrlKey:e.ctrlKey,currentTarget:{},preventDefault:()=>e.preventDefault(),stopPropagation(){}})},true);
 new MutationObserver(()=>none()).observe(B,{attributes:true,attributeFilter:['data-kind']});
 return{make,at,reg,free,settled:CM=>{const E=reg.find(q=>q.CM===CM);if(E)settle(E)}}})();
window.UWOBJ=UWOBJ;

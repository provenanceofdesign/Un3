/* ===== UWOBJ: things you can hold on the art (v124, Rin 12-21; pattern: specs/canvas-manipulation.md, approved 12-14).
   One small editor shared by Aurora, Flow and City. A row lists its objects; the same objects have handles on the art (UWCM.sources).
   Two ways in: open the row, or press the object on the art. Both edit the same values. One drag is one step in History.
   cfg: {id, kind, row, items(), write(items,live), shape(it), apply(it,change), name(i,it), hit(it,x,y,W,H):distance or null (pressing the object on the art),
         types:{key:label}, make(type,[x,y]), max, canAdd(), tuners:[{id,l,mn,mx,st,f,get,set,hide}], acts:[{n,show(),run()}], ghost, glyph, rmin, rmax, fixed} ===== */
const UWOBJ=(()=>{const B=document.body,reg=[];let snap=true;
 const frame=()=>{const c=document.getElementById('cv');return c?c.getBoundingClientRect():null};
 /* a free spot for a new object: the grid point furthest from the ones already there, leaning to the middle */
 const free=(pts)=>{let best=[.5,.5],bd=-1;for(let j=1;j<6;j++)for(let i=1;i<6;i++){const x=i/6,y=j/6;let d=9;for(const p of pts)d=Math.min(d,Math.hypot(p[0]-x,p[1]-y));d=Math.min(d,.6)+(.5-Math.hypot(x-.5,y-.5))*.25;if(d>bd){bd=d;best=[x,y]}}return best};
 function make(G,a,cfg){const {mk,tuner}=UWR,box=mk('div','ctSrcBox uwObj');G.insertBefore(box,G.querySelector('.why'));
  box.innerHTML='<div class="chips oList" role="listbox"></div><div class="chips oAdd"></div><div class="chips oAct"></div><div class="oSel"></div>';
  const list=box.querySelector('.oList'),add=box.querySelector('.oAdd'),act=box.querySelector('.oAct'),ed=box.querySelector('.oSel');list.setAttribute('aria-label',cfg.label||'Objects');
  const L=()=>cfg.items()||[],esc2=t=>esc(String(t));let CM=null;const sel=()=>CM?CM.sel:[],prim=()=>CM?CM.prim:-1;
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
  const open=()=>{const r=box.closest('.crow');return !!(r&&r.classList.contains('open')&&box.offsetParent!==null&&S.kind===cfg.kind&&!box.hidden&&!(cfg.off&&cfg.off()))};
  CM=UWCM.sources({id:cfg.id,list:L,write:w,visible:open,snap:()=>snap,shape:cfg.shape,apply:cfg.apply,name:cfg.name,glyph:cfg.glyph,ghost:cfg.ghost,rmin:cfg.rmin,rmax:cfg.rmax,changed:()=>rf(),remove,duplicate:dup});
  function rf(){const I=L(),s=sel(),p=prim();list.innerHTML='';
   if(!(cfg.fixed&&I.length<2)){I.forEach((it,i)=>{const b=chip(cfg.name(i,it),()=>0);b.setAttribute('role','option');b.setAttribute('aria-selected',s.includes(i));b.setAttribute('aria-pressed',s.includes(i));b.onclick=e=>{e.stopPropagation();if(e.shiftKey||e.metaKey||e.ctrlKey){const n=new Set(s);n.has(i)?n.delete(i):n.add(i);CM.select([...n],n.has(i)?i:null)}else CM.select(s.length===1&&s[0]===i?[]:[i],i)};list.appendChild(b)})}
   else if(I.length&&!s.length&&CM){CM.select([0],0);return}
   list.hidden=!list.children.length;const ca=!cfg.canAdd||cfg.canAdd();add.hidden=!cfg.types||!ca||I.length>=cfg.max;bDup.hidden=!s.length||I.length>=cfg.max;bDel.hidden=!s.length;bSnap.hidden=!I.length;bSnap.setAttribute('aria-pressed',snap);for(const [b,x] of extra)b.hidden=!x.show();act.hidden=![...act.children].some(c=>!c.hidden);
   for(const t of T){const h=p<0||!I[p]||(t.t.hide&&t.t.hide(I[p]));t.g.hidden=h;t.g.style.display=h?'none':'';if(!h)t.api.refresh()}ed.hidden=T.every(t=>t.g.hidden);
   if(open()&&I.length)CM.show();else CM.hide()}
  const E={cfg,rf,get CM(){return CM},L};reg.push(E);return{box,refresh:rf}}
 /* ---- pressing an object on the art ---- */
 const layoutOpen=()=>{const p=document.querySelector('.panel[data-panel="layout"]'),m=document.querySelector('.panel[data-panel="marks"]');return [p,m].some(q=>q&&q.offsetParent!==null&&q.getBoundingClientRect().height>40)};
 const editing=()=>!B.classList.contains('ph2')?layoutOpen():B.classList.contains('shOpen')&&layoutOpen();
 function at(X,Y,touch){const r=frame();if(!r||X<r.left||X>r.right||Y<r.top||Y>r.bottom)return null;let best=null;const x=(X-r.left)/r.width,y=(Y-r.top)/r.height;
  for(const E of reg){if(E.cfg.kind!==S.kind||!E.cfg.hit||(E.cfg.off&&E.cfg.off()))continue;E.L().forEach((it,i)=>{const d=E.cfg.hit(it,x,y,r.width,r.height,touch?14:6);if(d!=null&&(!best||d<best.d))best={E,i,d}})}return best}
 const reveal=E=>{const row=document.querySelector('.crow[data-row="'+E.cfg.row+'"]');if(!row)return;const pn=row.closest('.panel');if(pn&&pn.offsetParent===null){const t=document.querySelector('.tab[data-tab="'+pn.dataset.panel+'"]'),s=document.querySelector('.stabs button[data-st="'+pn.dataset.panel+'"]');if(t)t.click();if(s&&B.classList.contains('ph2'))s.click()}
  if(!row.classList.contains('open'))row.querySelector('.crHead').click();setTimeout(()=>{try{row.scrollIntoView({block:'nearest'})}catch(_){}},60)};
 const onArt=e=>{const st=document.getElementById('cv');return st&&(e.target===st||e.target.contains&&e.target.contains(st)||e.target.closest&&e.target.closest('.stage'))};
 let dn=null,skip=0;
 addEventListener('pointerdown',e=>{dn=null;if(!e.isPrimary||e.button>0||!onArt(e)||!editing())return;const h=at(e.clientX,e.clientY,e.pointerType!=='mouse');if(!h)return;
  if(e.pointerType==='mouse'){reveal(h.E);h.E.CM.grab(h.i,e);skip=performance.now()}else dn={h,x:e.clientX,y:e.clientY,t:performance.now()}},true);
 addEventListener('pointerup',e=>{if(!dn)return;const d=dn;dn=null;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>8||performance.now()-d.t>500)return;reveal(d.h.E);d.h.E.CM.select([d.h.i],d.h.i);skip=performance.now()},true);
 addEventListener('click',e=>{if(skip&&performance.now()-skip<600&&onArt(e)){skip=0;e.stopPropagation();e.preventDefault()}},true);
 let hv=null;addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.buttons)return;const c=document.getElementById('cv');if(!c)return;const h=onArt(e)&&editing()?at(e.clientX,e.clientY,false):null;if(!!h!==!!hv){hv=h;c.style.cursor=h?'grab':''}},{passive:true});
 return{make,at,reg,free}})();
window.UWOBJ=UWOBJ;

/* ===== Glyphs: Font for all scripts together, or one per script (Rin 12-11 3:56 PM: "applicability" and "assignment").
   gFont 'one' is today's behaviour. In 'each', gFonts keeps a font per writing system; a script without its own takes the shared font when that font
   can write it, else Clean. Assignments of scripts you deselect, and of the other mode, are kept. Symbols always use Clean. ===== */
function glEach(){return (!S.kind||S.kind==='glyphs')&&S.gFont==='each'}
function glCan(font,s){return FCOV[font]==='*'||(FCOV[font]||[]).includes(s)}
function glFontFor(s){const own=(S.gFonts||{})[s];return own&&TYPES[own]&&glCan(own,s)?own:glCan(S.font,s)?S.font:'clean'};
/* the key the glyph metrics were prepared for: a type name, or every script's own */
function glFK(){return glEach()?'each|'+Object.keys(SETS).filter(s=>!SYMSET.has(s)).map(s=>s+':'+glFontFor(s)).join(','):S.font}
function glFKMap(fk){return String(fk).startsWith('each|')?Object.fromEntries(fk.slice(5).split(',').map(q=>q.split(':'))):null}
function glFams(fk){const m=glFKMap(fk);return m?[...new Set(Object.values(m).flatMap(k=>TYPES[k].f))]:TYPES[fk].f};
var glSOF;function glScriptOf(c){if(!glSOF){glSOF={};for(const s in SETS)for(const q of Array.from(SETS[s].c))if(!glSOF[q])glSOF[q]=s}return glSOF[c]||glSOF[c.toLowerCase()]||glSOF[c.toUpperCase()]};
function glChFont(fk){const m=glFKMap(fk);if(!m)return null;const st={};for(const s in m)st[s]=stackOf(m[s]);const cl=stackOf('clean'),memo={};return c=>memo[c]||(memo[c]=st[glScriptOf(c)]||cl)};
(()=>{const {mk}=UWR;for(const [k,v] of [['gFont','one'],['gFonts',{}]]){if(!KEEP.includes(k))KEEP.push(k);DV[k]=v}
 setTimeout(()=>{try{Object.assign(NM,{gFont:'Font for each script',gFonts:'Font for each script'})}catch(_){}},0);
 const box=document.getElementById('fontk'),grp=box&&box.closest('.grp');if(!grp)return;
 const seg=mk('div','chips seg glFSeg'),btn={};for(const [k,n] of [['one','One font'],['each','One per alphabet']]){const b=mk('button','chip');b.type='button';b.innerHTML='<span>'+n+'</span>';b.onclick=e=>{e.stopPropagation();if((S.gFont||'one')===k)return;S.gFont=k;done()};seg.appendChild(b);btn[k]=b}
 grp.insertBefore(seg,box);const list=mk('div','glFList');box.after(list);const note=mk('p','why glFNote');list.after(note);
 const done=()=>{S.preset='';save();req();try{recordSoon(0)}catch(_){}refresh()};
 const and=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
 function refresh(){if(S.kind&&S.kind!=='glyphs')return;const L=(S.scripts||[]).filter(s=>!SYMSET.has(s)&&SETS[s]),each=S.gFont==='each';for(const k in btn)btn[k].setAttribute('aria-pressed',(S.gFont||'one')===k);
  seg.hidden=L.length<2&&!each;box.hidden=each;box.style.display=each?'none':'';list.hidden=!each;
  const yes=L.filter(s=>glCan(S.font,s)).map(s=>SETS[s].n),no=L.filter(s=>!glCan(S.font,s)).map(s=>SETS[s].n);
  note.textContent=each?(L.length?'':'Pick a writing system first. Symbols always use Clean.'):no.length?(yes.length?TYPES[S.font].n+' changes '+and(yes)+'. ':'')+and(no)+(no.length>1?' keep':' keeps')+' the Clean letters.':'';
  if(!each){keep();return}const sig=L.join()+JSON.stringify(S.gFonts||{})+S.font;if(list.dataset.sig===sig)return;list.dataset.sig=sig;list.innerHTML='';
  for(const s of L){const r=mk('label','glFRow'),v=glFontFor(s),sel=mk('select');r.innerHTML='<b></b><span class="glFSmp" aria-hidden="true"></span>';r.querySelector('b').textContent=SETS[s].n;const sm=r.querySelector('.glFSmp');sm.textContent=SETS[s].g;sm.style.fontFamily=stackOf(v);
   for(const k in TYPES)if(glCan(k,s)){const o=mk('option');o.value=k;o.textContent=TYPES[k].n;sel.appendChild(o)}sel.value=v;sel.dataset.script=s;sel.setAttribute('aria-label',SETS[s].n+' font');sel.onchange=()=>{S.gFonts={...(S.gFonts||{}),[s]:sel.value};done()};r.appendChild(sel);list.appendChild(r)}}
 /* the typefaces are one row that slides: the chosen one comes into sight when the row opens and when the choice changes, and never while you are only looking along it */
 let seen='';const still=matchMedia('(prefers-reduced-motion:reduce)'),keep=()=>{if(!box.offsetParent){seen='';return}if(seen===S.font)return;const c=box.querySelector('[aria-pressed=true]');if(!c||box.scrollWidth<=box.clientWidth+2)return;const first=!seen;seen=S.font;
  const x=c.offsetLeft-box.firstElementChild.offsetLeft,w=c.offsetWidth,pad=w*.4;if(x-(x?pad:0)<box.scrollLeft||x+w+pad>box.scrollLeft+box.clientWidth)box.scrollTo({left:Math.max(0,x-(box.clientWidth-w)/2),behavior:first||still.matches?'auto':'smooth'})};
 /* a mouse has no swipe: hold and pull the row. A pull is not a choice */
 let pull=null;box.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)pull={x:e.clientX,l:box.scrollLeft,on:false}});
 addEventListener('pointermove',e=>{if(!pull)return;const d=e.clientX-pull.x;if(!pull.on&&Math.abs(d)<6)return;pull.on=true;box.scrollLeft=pull.l-d});
 addEventListener('pointerup',()=>{if(pull&&pull.on){const stop=e=>{e.stopPropagation();e.preventDefault()};box.addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>box.removeEventListener('click',stop,true),0)}pull=null});addEventListener('pointercancel',()=>{pull=null});
 window.__glFontRefresh=refresh;window.__glFontRoll=()=>{if(S.gFont!=='each')return;const m={...(S.gFonts||{})};for(const s of (S.scripts||[]).filter(q=>!SYMSET.has(q))){const ks=Object.keys(TYPES).filter(k=>glCan(k,s));m[s]=ks[Math.floor(Math.random()*ks.length)]}S.gFonts=m};
 const soon=()=>{clearTimeout(refresh._t);refresh._t=setTimeout(refresh,40)};document.addEventListener('click',soon);try{const _s=sync;sync=function(){const r=_s.apply(this,arguments);soon();return r}}catch(_){}setTimeout(refresh,300);if(window.ResizeObserver)new ResizeObserver(()=>{if(S.gFont!=='each')keep()}).observe(box)})();

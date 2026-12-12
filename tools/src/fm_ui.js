/* ===== Shared row kit + equation editor (Formula, mathematical palettes, By function mapping) ===== */
const UWR=(()=>{const mk=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
 const pal=()=>{const p=(typeof PALE==='function'?PALE():PAL[S.palette])||{bg:'#111',s:['#fff'],a:'#f80'};return{p,C:kindCols(p),bg:p.bg}};
 const cv=(c,f)=>{const _n=PVN;PVN=pvNeutral(c)?1:0;try{cv0(c,f)}finally{PVN=_n}};const cv0=(c,f)=>{const x=c.getContext('2d'),{p,C}=pal();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.filter='none';x.fillStyle=p.bg;x.fillRect(0,0,c.width,c.height);x.save();try{f(x,c.width,c.height,C,p)}catch(e){console.warn(e)}x.restore()};
 function grp(body,label,cls){const G=mk('div','grp wide svG'+(cls?' '+cls:''));if(label)G.appendChild(mk('div','lbl',esc(label)));const w=mk('p','why');G.appendChild(w);body.appendChild(G);return G}
 function chipset(G,key,opts,cfg){const box=mk('div','chips'+(cfg.pv?' pvs':''));if(key)box.dataset.key=key;G.insertBefore(box,G.querySelector('.why'));const btn={};
  for(const k in opts){const b=mk('button','chip'+(cfg.pv?' pv':''));b.type='button';b.dataset.k=k;b.innerHTML=(cfg.pv?'<canvas width="152" height="96" aria-hidden="true"></canvas>':'')+`<span>${esc(opts[k])}</span>`;b.onclick=e=>{e.stopPropagation();if(b.classList.contains('svOff'))return;cfg.set(k);cfg.commit()};box.appendChild(b);btn[k]=b}
  box.classList.toggle('seg',!cfg.pv&&Object.keys(opts).length<=4);
  const api={box,btn,refresh(){const on=cfg.get();for(const k in btn){const b=btn[k];b.setAttribute('aria-pressed',on===k);const off=cfg.off&&cfg.off(k);b.classList.toggle('svOff',!!off);b.hidden=!!(cfg.hide&&cfg.hide(k));if(cfg.pv&&box.offsetParent){const c=b.querySelector('canvas'),sig=(cfg.sig?cfg.sig(k):'')+S.palette+S.seed;if(c.dataset.sig!==sig){c.dataset.sig=sig;cv(c,cfg.pv(k))}}}}};if(cfg.pv&&window.IntersectionObserver)new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))api.refresh()}).observe(box);return api}
 function tuner(G,key,label,mn,mx,st,fmt,get,setv,commit){const L=mk('label','lbl');L.innerHTML=`<span class="lt">${esc(label)}</span> <b></b>`;const inp=mk('input');inp.type='range';inp.min=mn;inp.max=mx;inp.step=st;if(key)inp.dataset.key=key;inp.value=get();G.insertBefore(L,G.querySelector('.why'));G.insertBefore(inp,G.querySelector('.why'));
  makeTuner(inp,fmt);const vb=L.querySelector('b');inp.addEventListener('input',()=>{setv(+inp.value);vb.textContent=fmt(+inp.value);try{fill(inp)}catch(_){}commit(700,true)});
  return{G,L,inp,refresh(){const v=get();if(+inp.value!==+v)inp.value=v;vb.textContent=fmt(+v);try{fill(inp)}catch(_){}if(inp._tun)inp._tun()}}}
 /* rows: same collapsed-row pattern as Score */
 function mount(panel,wrapCls,list,ctx){const wrap=mk('div','crows '+wrapCls);panel.insertBefore(wrap,panel.firstChild);const rows=[];
  for(const r of list){if(r.h){const h=mk('div','crH',esc(r.h));wrap.appendChild(h);r.el=h;rows.push(r);continue}if(r.node){wrap.appendChild(r.node);r.el=r.node;rows.push(r);continue}
   const el=mk('div','crow svRow');el.dataset.row=r.id;el.innerHTML=`<button type="button" class="crHead" aria-expanded="false"><canvas class="crPv" width="152" height="96"></canvas><span class="crTx"><b>${esc(r.n)}</b><span class="crQ">${esc(r.q)}</span><span class="crTags"></span></span><svg class="crChev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button><div class="crBody"></div>`;wrap.appendChild(el);
   r.el=el;r.body=el.querySelector('.crBody');r.build(r.body);el.querySelector('.crHead').onclick=e=>{e.stopPropagation();const on=!ctx.open.has(r.id);if(on&&document.body.classList.contains('ph2'))list.forEach(o=>o.id&&ctx.open.delete(o.id));on?ctx.open.add(r.id):ctx.open.delete(r.id);ctx.saveOpen();ctx.refresh();try{dashLayout()}catch(_){}};rows.push(r)}
  return{wrap,rows}}
 function refreshRows(rows,v,open){for(const r of rows){const vis=!(r.hide&&r.hide(v));if(r.el)r.el.hidden=!vis;if(!vis||!r.tags){if(vis&&r.up)try{r.up(v)}catch(e){console.warn(r.id,e)}continue}const o=open.has(r.id);r.el.classList.toggle('open',o);r.el.querySelector('.crHead').setAttribute('aria-expanded',o);
  r.el.querySelector('.crTags').innerHTML=r.tags(v).map(t=>`<i>${esc(String(t))}</i>`).join('');const c=r.el.querySelector('.crPv'),sig=JSON.stringify(v)+S.palette+S.seed+(S.cBg||'')+(S.cBgI||0)+JSON.stringify(S.cmFormula||{})+(S.mono?1:0);if(c.dataset.sig!==sig&&r.pv){c.dataset.sig=sig;cv(c,r.pv(v))}try{r.up(v)}catch(e){console.warn(r.id,e)}}}
 /* ---------- equation editor: the equation is the control ---------- */
 const WPATH={sin:'M2 12 C6 2 10 2 12 12 S18 22 22 12',cos:'M2 6 C6 6 8 18 12 18 S18 6 22 6',tri:'M2 12 L7 4 L17 20 L22 12',sqr:'M2 6 H7 V18 H17 V6 H22'};
 const wIcon=k=>`<svg class="eqW" viewBox="0 0 24 24"><path d="${WPATH[k]||WPATH.sin}"/></svg>`;
 const KEYS=['π','e','φ','√','/','−','°','(',')'];
 function fmtStep(v,st,int){if(int||st>=1)return String(Math.round(v));const d=Math.min(4,Math.max(0,Math.ceil(-Math.log10(st))));return String(+v.toFixed(d))}
 function EQ(host,M){const box=mk('div','eq'),lines=mk('div','eqLines'),sent=mk('p','eqSent'),ins=mk('div','eqIns');box.appendChild(lines);box.appendChild(sent);box.appendChild(ins);host.appendChild(box);let sel=null,sig='',drafts={};
  function seg(s,par){if(typeof s==='string'){par.appendChild(document.createTextNode(s.replace(/-/g,'−')));return}
   if(s.v){par.appendChild(mk('i','eqV',esc(s.v)));return}
   if(s.sup||s.sub){const e=mk(s.sup?'sup':'sub');(s.sup||s.sub).forEach(q=>seg(q,e));par.appendChild(e);return}
   if(s.frac){const f=mk('span','eqFr'),a=mk('span','eqNu'),b=mk('span','eqDe');s.frac[0].forEach(q=>seg(q,a));s.frac[1].forEach(q=>seg(q,b));f.appendChild(a);f.appendChild(b);par.appendChild(f);return}
   const id=s.p||s.f||s.c,b=mk('button','eqT '+(s.p?'num':s.f?'fn':'ch'));b.type='button';if(s.p)b.setAttribute('role','spinbutton');b.dataset.id=id;const k=M.key(id);if(k)b.dataset.fmkey=k;par.appendChild(b);
   b.addEventListener('pointerdown',e=>down(e,b,id));b.addEventListener('click',e=>{e.stopPropagation();if(b._drag){b._drag=0;return}select(id)});b.addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='ArrowRight'){e.preventDefault();nudge(id,1)}else if(e.key==='ArrowDown'||e.key==='ArrowLeft'){e.preventDefault();nudge(id,-1)}})}
  function build(){const L=M.lines();const s2=JSON.stringify(L);if(s2===sig)return;sig=s2;lines.innerHTML='';for(const ln of L){const d=mk('div','eqL');ln.forEach(s=>seg(s,d));lines.appendChild(d)}if(sel&&!M.spec(sel))sel=null;if(!sel){const f=lines.querySelector('.eqT');sel=f?f.dataset.id:null}}
  function nudge(id,dir){const sp=M.spec(id);if(!sp||sp.kind!=='num')return;const r=exParse(M.get(id));const v0=r.ok?r.v:0;let v=Math.max(sp.min,Math.min(sp.max,v0+dir*(sp.step||1)));M.set(id,fmtStep(v,sp.step||1,sp.int),{record:500});delete drafts[id];refresh()}
  function down(e,b,id){const sp=M.spec(id);if(!sp||sp.kind!=='num')return;const x0=e.clientX,r=exParse(M.get(id)),v0=r.ok?r.v:0;let moved=false;b.setPointerCapture&&b.setPointerCapture(e.pointerId);const px=sp.int||sp.step>=1?14:5;
   const mv=ev=>{const dx=ev.clientX-x0;if(!moved&&Math.abs(dx)<5)return;if(!moved){moved=true;b.classList.add('scrub');select(id,true);FM.draft=true}ev.preventDefault();let v=v0+Math.round(dx/px)*(sp.step||1);v=Math.max(sp.min,Math.min(sp.max,v));const s=fmtStep(v,sp.step||1,sp.int);if(s!==M.get(id)){const ck=M.check(id,s);if(ck.ok){M.set(id,s,{scrub:1});delete drafts[id];paint()}}};
   const up=()=>{b.removeEventListener('pointermove',mv);b.removeEventListener('pointerup',up);b.removeEventListener('pointercancel',up);b.classList.remove('scrub');if(moved){b._drag=1;FM.draft=false;try{req()}catch(_){}try{recordSoon(0)}catch(_){}refresh()}};
   b.addEventListener('pointermove',mv);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up)}
  function select(id,quiet){sel=id;paint();if(!quiet)ins.scrollIntoView&&0}
  function paint(){lines.querySelectorAll('.eqT').forEach(b=>{const id=b.dataset.id,sp=M.spec(id);if(!sp)return;const v=M.get(id);b.dataset.val=v;b.classList.toggle('on',id===sel);b.classList.toggle('bad',!!drafts[id]&&!drafts[id].ok);
    if(sp.kind==='fn'){b.innerHTML=esc((FM.WAVE[v]||{n:v}).n)}else if(sp.kind==='choice'){b.textContent=sp.opts[v]||v}else b.textContent=exPretty(drafts[id]&&drafts[id].txt!=null?drafts[id].txt:v);b.title=sp.n;b.setAttribute('aria-label',sp.n+(sp.kind==='num'?'':', '+b.textContent));if(sp.kind==='num'){b.setAttribute('aria-valuetext',exPretty(v));const r=exParse(v);if(r.ok)b.setAttribute('aria-valuenow',+r.v.toFixed(6))}});
   sent.textContent=M.sentence();renderIns()}
  let insSig='';
  function renderIns(){if(!sel){ins.innerHTML='';insSig='';return}const sp=M.spec(sel);if(!sp){ins.innerHTML='';return}const v=M.get(sel),s2=sel+'|'+v+'|'+JSON.stringify(drafts[sel]||null)+'|'+(M.note?M.note(sel):'');
   if(s2===insSig)return;const keepFocus=document.activeElement&&ins.contains(document.activeElement)&&document.activeElement.classList.contains('eqIn');insSig=s2;
   if(keepFocus){const st=ins.querySelector('.eqSt');const d=drafts[sel];st.className='eqSt'+(d&&!d.ok?' '+d.kind:'');st.textContent=d&&!d.ok?d.msg:(M.note?M.note(sel):'');ins.querySelectorAll('.eqPk').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));return}
   ins.innerHTML='';const hd=mk('div','eqHd',`<b>${esc(sp.n)}</b>${sp.sym?` <span class="eqSym">${esc(sp.sym)}</span>`:''}`);ins.appendChild(hd);if(sp.d)ins.appendChild(mk('p','eqD',esc(sp.d)));
   const pk=mk('div','chips eqPks');const opts=sp.kind==='fn'?Object.keys(FM.WAVE):sp.kind==='choice'?Object.keys(sp.opts):sp.picks||[];
   for(const o of opts){const b=mk('button','chip eqPk');b.type='button';b.dataset.v=o;b.setAttribute('aria-pressed',o===v);b.innerHTML=sp.kind==='fn'?wIcon(o)+`<span>${esc(FM.WAVE[o].n)}</span>`:`<span>${esc(sp.kind==='choice'?sp.opts[o]:exPretty(o))}</span>`;b.onclick=e=>{e.stopPropagation();const ck=sp.kind==='num'?M.check(sel,o):{ok:true};if(!ck.ok){drafts[sel]={...ck,txt:o};paint();return}delete drafts[sel];M.set(sel,o,{record:0});refresh()};pk.appendChild(b)}ins.appendChild(pk);
   if(sp.kind==='num'){const row=mk('div','eqTy'),inp=mk('input','eqIn'),mi=mk('button','eqStep','−'),pl=mk('button','eqStep','+');mi.type=pl.type='button';mi.setAttribute('aria-label','Decrease '+sp.n);pl.setAttribute('aria-label','Increase '+sp.n);mi.onclick=e=>{e.stopPropagation();nudge(sel,-1)};pl.onclick=e=>{e.stopPropagation();nudge(sel,1)};row.appendChild(mi);inp.type='text';inp.autocomplete='off';inp.spellcheck=false;inp.setAttribute('inputmode','decimal');inp.setAttribute('aria-label',sp.n);inp.value=exPretty(drafts[sel]&&drafts[sel].txt!=null?drafts[sel].txt:v);row.appendChild(inp);row.appendChild(pl);
    const kp=mk('div','eqKeys');for(const k of KEYS){const b=mk('button','eqK',esc(k));b.type='button';b.onpointerdown=e=>e.preventDefault();b.onclick=e=>{e.stopPropagation();const a=inp.selectionStart??inp.value.length,z=inp.selectionEnd??a;inp.value=inp.value.slice(0,a)+k+inp.value.slice(z);inp.setSelectionRange(a+k.length,a+k.length);inp.focus();inp.dispatchEvent(new Event('input'))};kp.appendChild(b)}
    let typed=0;const st=mk('p','eqSt');ins.appendChild(row);ins.appendChild(kp);ins.appendChild(st);const id=sel;
    inp.addEventListener('input',()=>{const t=inp.value.replace(/−/g,'-');const ck=M.check(id,t);if(ck.ok){delete drafts[id];M.set(id,t.trim(),{typing:1});typed=1;st.className='eqSt';st.textContent=M.note?M.note(id):'';paintTok();sent.textContent=M.sentence();insSig=id+'|'+M.get(id)+'|null|'+(M.note?M.note(id):'')}else{drafts[id]={...ck,txt:t};st.className='eqSt '+ck.kind;st.textContent=ck.kind==='incomplete'?'Keep typing. The art keeps the last complete value.':ck.msg;paintTok()}});
    inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();inp.blur()}});inp.addEventListener('blur',()=>{if(typed){typed=0;try{recordSoon(0)}catch(_){}}if(drafts[id]){delete drafts[id];setTimeout(refresh,0)}});
    const d=drafts[sel];st.className='eqSt'+(d&&!d.ok?' '+d.kind:'');st.textContent=d&&!d.ok?d.msg:(M.note?M.note(sel):'')}}
  function paintTok(){lines.querySelectorAll('.eqT.num').forEach(b=>{const id=b.dataset.id;b.classList.toggle('bad',!!drafts[id]);b.textContent=exPretty(drafts[id]?drafts[id].txt:M.get(id));b.dataset.val=M.get(id)})}
  function refresh(){build();paint()}
  return{refresh,box,get sel(){return sel},select}}
 return{mk,pal,cv,grp,chipset,tuner,mount,refreshRows,EQ,fmtStep,wIcon}})();

/* ===== Formula rows: Composition (system card, Equation, Domain, Repetition) + Marks (adapt to output geometry) ===== */
(()=>{const B=document.body,{mk,cv,grp,chipset,tuner,mount,refreshRows,EQ}=UWR,TAU=Math.PI*2;
 for(const k in FM.FMD){if(!KEEP.includes(k))KEEP.push(k);DV[k]=typeof FM.FMD[k]==='object'?{}:FM.FMD[k]}
 const g=()=>FM.cfg();const O0={sid:7,t:0,ph:0,br:0,sw:0,live:false,hl:false};
 const commit=(ms,soft)=>{S.preset='';try{save()}catch(_){}req();try{recordSoon(ms==null?400:ms)}catch(_){}if(!soft)refresh();else{clearTimeout(commit._t);commit._t=setTimeout(refresh,140)}};
 const setIn=(key,sub,k,val)=>{const o={...(S[key]||{})};o[sub]={...(o[sub]||{}),[k]:val};S[key]=o};
 const eng=ov=>(x,W,H,C)=>FM.draw(x,W,H,C,O0,ov);
 const sysPv=k=>eng({fmSys:k});
 const st=()=>FM.state(g()),geo=()=>st().D.geo;
 const mkv=(gg)=>FM.mk(g(),gg);
 /* ---------- equation model ---------- */
 const model={lines:()=>st().D.eq,key:id=>{const s=g().fmSys;return'fmP.'+s+'.'+id},
  spec:id=>{const D=st().D;if(D.P[id])return{kind:'num',...D.P[id]};if(D.F&&D.F[id])return{kind:'fn',...D.F[id],d:D.F[id].d||'Which wave shape this slot uses.'};if(D.C&&D.C[id])return{kind:'choice',...D.C[id]};return null},
  get:id=>{const s=g().fmSys,D=FM.SYS[s],P=(g().fmP||{})[s]||{};if(P[id]!=null)return String(P[id]);if(D.P[id])return D.P[id].def;if(D.F&&D.F[id])return D.F[id].def;if(D.C&&D.C[id])return D.C[id].def;return''},
  check:(id,t)=>{const s=g().fmSys,D=FM.SYS[s],sp=D.P[id];if(!sp)return{ok:true};const r=exParse(t);if(!r.ok)return r;const h=FM.hard(sp,r.v);if(h)return{ok:false,kind:'invalid',msg:h};return{ok:true}},
  set:(id,val,o)=>{const s=g().fmSys;setIn('fmP',s,id,exStore(val));S.rver=RVER;S.preset='';try{save()}catch(_){}req();if(o&&(o.scrub||o.typing))return;try{recordSoon(o&&o.record!=null?o.record:400)}catch(_){}clearTimeout(model._t);model._t=setTimeout(refresh,60)},
  sentence:()=>{const S0=st();return S0.D.sent(S0.V)},
  note:id=>{const S0=st();if(id&&S0.V[id]&&S0.V[id].lim){const sp=S0.D.P[id];return`Drawn with ${FM.fmtV(sp.cap)} so it stays smooth. Your ${FM.fmtV(S0.V[id].raw)} stays saved.`}const L=FM.last;if(!L)return'';if(L.lim)return'Drawing is limited here so it stays smooth. Your value is kept.';if(L.auto)return'Drawn at a lower resolution while this many steps are calculated. Your value is kept.';return''}};
 /* ---------- system card + Change sheet ---------- */
 const card=mk('div','fmSys');card.innerHTML=`<canvas width="176" height="132" aria-hidden="true"></canvas><div class="fmSysT"><span class="fmSysK">Mathematical system</span><b></b><span class="fmSysD"></span><span class="fmSysG"></span></div><button type="button" class="fmChg">Change</button>`;
 const strip=mk('div','fmAdapt');strip.innerHTML=`<span>Marks adapt to <b></b></span><button type="button" class="fmChg">Change</button>`;
 const sheet=mk('div','fmSheet');sheet.hidden=true;sheet.innerHTML=`<div class="fmShIn" role="dialog" aria-label="Mathematical system"><div class="fmShHd"><b>Mathematical system</b><button type="button" class="fmDone">Done</button></div><p class="fmShP">Each system keeps its own numbers. Switching back brings them back.</p><div class="fmShL"></div></div>`;document.body.appendChild(sheet);
 const openSheet=on=>{sheet.hidden=!on;if(on){const L=sheet.querySelector('.fmShL');L.innerHTML='';let last='';for(const k of FM.ORDER){const D=FM.SYS[k];if(D.geo!==last){last=D.geo;L.appendChild(mk('div','fmShG',esc(FM.GEO[D.geo].n)))}const b=mk('button','fmShI');b.type='button';b.setAttribute('aria-pressed',g().fmSys===k);b.innerHTML=`<canvas width="132" height="100"></canvas><span><b>${esc(D.n)}</b><span>${esc(D.d)}</span></span>`;b.onclick=e=>{e.stopPropagation();S.fmSys=k;commit(0);openSheet(false)};L.appendChild(b);setTimeout(()=>cv(b.querySelector('canvas'),sysPv(k)),0)}}};
 sheet.addEventListener('click',e=>{if(e.target===sheet||e.target.closest('.fmDone'))openSheet(false)});card.querySelector('.fmChg').onclick=strip.querySelector('.fmChg').onclick=e=>{e.stopPropagation();openSheet(true)};
 /* ---------- rows ---------- */
 const R={};let eqc=null;
 const curveOnly=v=>FM.state(v).D.geo!=='curve',ptsCurve=v=>!['curve','points'].includes(FM.state(v).D.geo);
 const pct=q=>Math.round(q*100)+'%';
 const layout=[{node:card,up(v){const S0=FM.state(v);card.dataset.fmkey='fmSys';card.dataset.val=v.fmSys;card.querySelector('b').textContent=S0.D.n;card.querySelector('.fmSysD').textContent=S0.D.d;card.querySelector('.fmSysG').textContent=FM.GEO[S0.D.geo].n;const c=card.querySelector('canvas'),sig=JSON.stringify(v)+S.palette+S.seed+JSON.stringify(S.cmFormula||{})+(S.cBg||'');if(c.dataset.sig!==sig){c.dataset.sig=sig;cv(c,eng({}))}}},
  {h:'Relationship'},
  {id:'eq',n:'Equation',q:'What relationship makes it?',tags:v=>{const S0=FM.state(v);return Object.keys(S0.D.P).slice(0,3).map(k=>`${S0.D.P[k].sym} = ${exPretty(S0.V[k].s)}`)},pv:()=>eng({}),build(b){eqc=EQ(b,model)},up(){eqc.refresh()}},
  {id:'dom',n:'Domain',q:'How much of it is drawn?',hide:curveOnly,tags:v=>{const d=FM.domInfo(v);if(!d)return[];return d.cl?[pct(d.d.len)+' of a cycle','closes after '+FM.fmtV(+d.turns.toFixed(2))+' turns']:[FM.fmtV(d.d.turns)+' turns','never closes']},pv:()=>eng({}),
   build(b){const G=grp(b,null);R.domN=G.querySelector('.why');R.len=tuner(G,null,'Length',.02,1,.01,pct,()=>FM.dom(g(),g().fmSys).len,q=>setIn('fmD',g().fmSys,'len',q),commit);R.lenG=G;
    const G2=grp(b,null);R.turns=tuner(G2,null,'Length in turns',1,300,1,q=>q+' turns',()=>FM.dom(g(),g().fmSys).turns,q=>setIn('fmD',g().fmSys,'turns',q),commit);R.turnsG=G2;
    const G3=grp(b,null);R.start=tuner(G3,null,'Start',0,1,.01,pct,()=>FM.dom(g(),g().fmSys).start,q=>setIn('fmD',g().fmSys,'start',q),commit);G3.querySelector('.why').textContent='Where along the cycle the drawing begins.'},
   up(v){const d=FM.domInfo(v);if(!d)return;const s=v.fmSys;R.len.inp.dataset.key='fmD.'+s+'.len';R.turns.inp.dataset.key='fmD.'+s+'.turns';R.start.inp.dataset.key='fmD.'+s+'.start';R.lenG.hidden=!d.cl;R.turnsG.hidden=d.cl;
    R.domN.textContent=d.cl?`This curve closes after ${FM.fmtV(+d.turns.toFixed(3))} turns of t, so 100% is one full cycle. Drawing more would only retrace it.`:'One of its numbers is irrational, so it never closes. Length is counted in turns of t instead.';R.len.refresh();R.turns.refresh();R.start.refresh()}},
  {id:'rep',n:'Repetition',q:'How many copies, and how are they turned?',hide:ptsCurve,tags:v=>v.fmCopies>1?[v.fmCopies+' copies',(+v.fmTurn?v.fmTurn+'° apart':'evenly spaced'),...(+v.fmShrink?['shrink '+pct(+v.fmShrink)]:[])]:['One copy'],pv:()=>eng({}),
   build(b){const G=grp(b,null);R.cp=tuner(G,'fmCopies','Copies',1,12,1,q=>q===1?'1 (none)':String(q),()=>g().fmCopies,q=>{S.fmCopies=q},commit);const G2=grp(b,null);R.tn=tuner(G2,'fmTurn','Turn between copies',0,180,1,q=>q?q+'°':'Even spread',()=>g().fmTurn,q=>{S.fmTurn=q},commit);R.tnG=G2;
    const G3=grp(b,null);R.sh=tuner(G3,'fmShrink','Shrink each copy',0,.5,.01,q=>q?pct(q):'None',()=>g().fmShrink,q=>{S.fmShrink=q},commit);R.shG=G3;G3.querySelector('.why').textContent='Copies turn the finished shape. The maths isn’t solved again.'},
   up(v){R.cp.refresh();R.tn.refresh();R.sh.refresh();R.tnG.hidden=R.shG.hidden=v.fmCopies<2}}];
 /* Marks: one architecture, content adapts to the output geometry */
 const C_REP={line:'Line',dotted:'Dotted',particles:'Particles',ribbon:'Ribbon',filled:'Filled regions'},P_REP={haze:'Haze',points:'Points'},V_REP={filled:'Filled cells',outline:'Boundaries',seeds:'Seeds'},F_REP={smooth:'Smooth',bands:'Bands',contours:'Contours',threshold:'Threshold'};
 const REPS={curve:C_REP,points:P_REP,cells:V_REP,field:F_REP};
 const repPv=(gg,k)=>eng({fmM:{...(g().fmM||{}),[gg]:{...mkv(gg),rep:k}}});
 const mGet=(gg,k)=>()=>mkv(gg)[k],mSet=(gg,k)=>q=>setIn('fmM',gg,k,q);
 const marks=[{node:strip,up(v){const S0=FM.state(v);strip.querySelector('b').textContent=`${S0.D.n} · ${FM.GEO[S0.D.geo].n}`}},
  {h:'Representation'},
  {id:'mrep',n:'Representation',q:'What is the result drawn as?',tags:v=>{const gg=FM.state(v).D.geo;return[REPS[gg][FM.mk(v,gg).rep]]},pv:()=>eng({}),
   build(b){R.rep={};for(const gg in REPS){const G=grp(b,null);R.rep[gg]={G,c:chipset(G,'fmM.'+gg+'.rep',REPS[gg],{pv:k=>repPv(gg,k),sig:k=>gg+k+JSON.stringify(g().fmP)+g().fmSys,get:mGet(gg,'rep'),set:mSet(gg,'rep'),commit})}}},
   up(v){const gg=FM.state(v).D.geo;for(const q in R.rep){R.rep[q].G.hidden=q!==gg;if(q===gg)R.rep[q].c.refresh()}const G=R.rep[gg].G,why=G.querySelector('.why');const st0=FM.state(v);
    why.textContent=gg==='curve'&&FM.mk(v,'curve').rep==='filled'?(st0.per&&FM.dom(v,st0.s).len>=.999?'The curve closes, so its loops fill. Overlaps alternate filled and empty.':'This curve is open here, so Closing method decides how its ends join.'):''}},
  {h:'Appearance'},
  {id:'mscale',n:'Scale & weight',q:'How heavy are the marks?',hide:v=>{const gg=FM.state(v).D.geo,m=FM.mk(v,gg);return gg==='curve'&&m.rep==='filled'},
   tags:v=>{const gg=FM.state(v).D.geo,m=FM.mk(v,gg);if(gg==='curve')return m.rep==='dotted'||m.rep==='particles'?['Dot '+(+m.dot).toFixed(1)]:['Weight '+(+m.w).toFixed(1)];if(gg==='points')return['Size '+m.size];if(gg==='cells')return m.rep==='seeds'?['Seed '+m.dot]:['Boundary '+(+m.bw).toFixed(1)];return m.rep==='contours'?['Line '+(+m.cw).toFixed(1)]:['—']},pv:()=>eng({}),
   build(b){const G=grp(b,null);R.w=tuner(G,'fmM.curve.w','Line weight',.2,12,.1,q=>q.toFixed(1),mGet('curve','w'),mSet('curve','w'),commit);R.wG=G;
    const G2=grp(b,null);R.dot=tuner(G2,'fmM.curve.dot','Dot size',.3,8,.1,q=>q.toFixed(1),mGet('curve','dot'),mSet('curve','dot'),commit);R.dotG=G2;
    const G3=grp(b,null);R.ps=tuner(G3,'fmM.points.size','Point size',1,4,1,q=>String(q),mGet('points','size'),mSet('points','size'),commit);R.psG=G3;
    const G4=grp(b,null);R.bw=tuner(G4,'fmM.cells.bw','Boundary weight',0,10,.1,q=>q?q.toFixed(1):'None',mGet('cells','bw'),mSet('cells','bw'),commit);R.bwG=G4;
    const G5=grp(b,null);R.sd=tuner(G5,'fmM.cells.dot','Seed size',.5,12,.1,q=>q.toFixed(1),mGet('cells','dot'),mSet('cells','dot'),commit);R.sdG=G5;
    const G6=grp(b,null);R.cw=tuner(G6,'fmM.field.cw','Contour weight',.3,8,.1,q=>q.toFixed(1),mGet('field','cw'),mSet('field','cw'),commit);R.cwG=G6;R.fNo=grp(b,null);R.fNo.querySelector('.why').textContent='Smooth, Bands and Threshold have no line weight.'},
   up(v){const gg=FM.state(v).D.geo,m=FM.mk(v,gg);const sh=(G,on)=>G.hidden=!on;sh(R.wG,gg==='curve'&&(m.rep==='line'||m.rep==='ribbon'));sh(R.dotG,gg==='curve'&&(m.rep==='dotted'||m.rep==='particles'));sh(R.psG,gg==='points');sh(R.bwG,gg==='cells'&&m.rep!=='seeds');sh(R.sdG,gg==='cells'&&m.rep==='seeds');sh(R.cwG,gg==='field'&&m.rep==='contours');sh(R.fNo,gg==='field'&&m.rep!=='contours');[R.w,R.dot,R.ps,R.bw,R.sd,R.cw].forEach(t=>t.refresh())}},
  {id:'mapp',n:'Appearance',q:'How are they treated?',hide:v=>{const gg=FM.state(v).D.geo,m=FM.mk(v,gg),st0=FM.state(v);if(gg==='curve')return m.rep==='dotted'||m.rep==='particles'||(m.rep==='filled'&&st0.per&&FM.dom(v,st0.s).len>=.999);if(gg==='cells')return m.rep!=='filled';if(gg==='field')return m.rep==='smooth';return false},
   tags:v=>{const gg=FM.state(v).D.geo,m=FM.mk(v,gg);if(gg==='curve')return m.rep==='filled'?[m.close==='centre'?'Close through centre':'Close back to start']:[m.taper?'Taper '+pct(m.taper):'No taper'];if(gg==='points')return['Exposure '+pct(m.exp)];if(gg==='cells')return[m.inset?'Gap '+(+m.inset).toFixed(1):'No gap'];return m.rep==='threshold'?['Level '+pct(m.thr)]:[m.bands+' bands']},pv:()=>eng({}),
   build(b){const G=grp(b,null);R.tp=tuner(G,'fmM.curve.taper','Taper',0,1,.01,q=>q?pct(q):'None',mGet('curve','taper'),mSet('curve','taper'),commit);R.tpG=G;G.querySelector('.why').textContent='Thins the line toward both ends.';
    const G2=grp(b,'Closing method');R.cl=chipset(G2,'fmM.curve.close',{start:'Back to start',centre:'Through centre'},{get:mGet('curve','close'),set:mSet('curve','close'),commit});R.clG=G2;G2.querySelector('.why').textContent='A filled region needs a closed outline. This joins the open ends.';
    const G3=grp(b,null);R.ex=tuner(G3,'fmM.points.exp','Exposure',0,1,.01,pct,mGet('points','exp'),mSet('points','exp'),commit);R.exG=G3;G3.querySelector('.why').textContent='How brightly piled-up points glow.';
    const G4=grp(b,null);R.ins=tuner(G4,'fmM.cells.inset','Gap between cells',0,12,.1,q=>q?q.toFixed(1):'None',mGet('cells','inset'),mSet('cells','inset'),commit);R.insG=G4;
    const G5=grp(b,null);R.bn=tuner(G5,'fmM.field.bands','Band count',2,24,1,String,mGet('field','bands'),mSet('field','bands'),commit);R.bnG=G5;
    const G6=grp(b,null);R.th=tuner(G6,'fmM.field.thr','Threshold level',0,1,.01,pct,mGet('field','thr'),mSet('field','thr'),commit);R.thG=G6;G6.querySelector('.why').textContent='Values above this level are drawn; the rest stay background.'},
   up(v){const gg=FM.state(v).D.geo,m=FM.mk(v,gg);R.tpG.hidden=!(gg==='curve'&&(m.rep==='line'||m.rep==='ribbon'));R.clG.hidden=!(gg==='curve'&&m.rep==='filled');R.exG.hidden=gg!=='points';R.insG.hidden=!(gg==='cells'&&m.rep==='filled');R.bnG.hidden=!(gg==='field'&&(m.rep==='bands'||m.rep==='contours'));R.thG.hidden=!(gg==='field'&&m.rep==='threshold');[R.tp,R.cl,R.ex,R.ins,R.bn,R.th].forEach(t=>t.refresh())}},
  {id:'msamp',n:'Sampling',q:'Which positions become marks?',hide:v=>FM.state(v).D.geo==='cells',
   tags:v=>{const gg=FM.state(v).D.geo,m=FM.mk(v,gg);if(gg==='curve')return m.rep==='dotted'?['Spacing '+m.space]:m.rep==='particles'?[m.dens+' per cycle']:[m.res==='faceted'?m.corners+' corners per cycle':'Smooth'];if(gg==='points')return[pct(m.frac)+' of points drawn'];return[m.cell>1?'Cells '+m.cell+'px':'Smooth']},pv:()=>eng({}),
   build(b){const G=grp(b,'Path resolution');R.res=chipset(G,'fmM.curve.res',{smooth:'Smooth',faceted:'Faceted'},{get:mGet('curve','res'),set:mSet('curve','res'),commit});R.resG=G;
    const G2=grp(b,null);R.cor=tuner(G2,'fmM.curve.corners','Corners per cycle',3,240,1,String,mGet('curve','corners'),mSet('curve','corners'),commit);R.corG=G2;G2.querySelector('.why').textContent='Straight segments instead of a smooth curve. This changes the artwork, so it’s yours to set.';
    const G3=grp(b,null);R.sp=tuner(G3,'fmM.curve.space','Mark spacing',2,60,1,String,mGet('curve','space'),mSet('curve','space'),commit);R.spG=G3;
    const G4=grp(b,null);R.dn=tuner(G4,'fmM.curve.dens','Particles per cycle',20,2000,10,String,mGet('curve','dens'),mSet('curve','dens'),commit);R.dnG=G4;G4.querySelector('.why').textContent='Particles sit at equal steps of t, so they bunch where the curve moves slowly.';
    const G5=grp(b,null);R.fr=tuner(G5,'fmM.points.frac','Points drawn',.02,1,.01,pct,mGet('points','frac'),mSet('points','frac'),commit);R.frG=G5;G5.querySelector('.why').textContent='Draws only some of the calculated points. Iterations, in the equation, change the shape itself.';
    const G6=grp(b,null);R.ce=tuner(G6,'fmM.field.cell','Cell size',1,24,1,q=>q===1?'Smooth':q+'px',mGet('field','cell'),mSet('field','cell'),commit);R.ceG=G6;G6.querySelector('.why').textContent='Samples the field in square cells. Smooth matches the screen and export automatically.'},
   up(v){const gg=FM.state(v).D.geo,m=FM.mk(v,gg),ln=gg==='curve'&&['line','ribbon','filled'].includes(m.rep);R.resG.hidden=!ln;R.corG.hidden=!(ln&&m.res==='faceted');R.spG.hidden=!(gg==='curve'&&m.rep==='dotted');R.dnG.hidden=!(gg==='curve'&&m.rep==='particles');R.frG.hidden=gg!=='points';R.ceG.hidden=gg!=='field';[R.res,R.cor,R.sp,R.dn,R.fr,R.ce].forEach(t=>t.refresh())}},
  {id:'mvar',n:'Variation',q:'How much do the marks vary?',hide:v=>{const gg=FM.state(v).D.geo;return gg!=='curve'||FM.mk(v,'curve').rep==='filled'},tags:v=>{const m=FM.mk(v,'curve');return[m.var?pct(m.var):'None']},pv:()=>eng({}),
   build(b){const G=grp(b,null);R.var=tuner(G,'fmM.curve.var','Weight variation',0,1,.01,q=>q?pct(q):'None',mGet('curve','var'),mSet('curve','var'),commit);G.querySelector('.why').textContent='Lets the line thicken and thin along its length. The seed decides where.'},up(){R.var.refresh()}}];
 const open=new Set(JSON.parse(localStorage.getItem('glyphloom-fmrows')||'["eq","mrep"]'));const ctx={open,saveOpen:()=>{try{localStorage.setItem('glyphloom-fmrows',JSON.stringify([...open]))}catch(_){}},refresh:()=>refresh()};
 const pL=document.querySelector('.panel[data-panel="layout"]'),pM=document.querySelector('.panel[data-panel="marks"]');const mL=mount(pL,'fmWrap',layout,ctx),mM=mount(pM,'fmWrap',marks,ctx);
 function refresh(){if(S.kind!=='formula')return;const v=g();refreshRows(mL.rows,v,open);refreshRows(mM.rows,v,open)}
 window.__fmRefresh=refresh;const soon=()=>{clearTimeout(refresh._t);refresh._t=setTimeout(refresh,50);clearTimeout(refresh._t2);refresh._t2=setTimeout(refresh,380)};
 new MutationObserver(soon).observe(B,{attributes:true,attributeFilter:['data-kind']});document.addEventListener('click',e=>{if(!e.target.closest||!e.target.closest('.fmWrap'))soon()});[pL,pM].forEach(p=>new MutationObserver(()=>setTimeout(refresh,30)).observe(p,{attributes:true,attributeFilter:['hidden']}));setTimeout(refresh,300);setTimeout(refresh,1500);
 try{const _s=sync;sync=function(){const r=_s.apply(this,arguments);soon();return r}}catch(_){}
})();

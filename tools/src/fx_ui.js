/* ===== Effects as rows in every medium (smoothness pass 12-12). Rows drive the original Glow / Sparkles / Map lines inputs,
   so saving, undo and rendering stay exactly as before; the old faders are hidden. ===== */
(()=>{const {mk,grp,tuner,mount,refreshRows}=UWR,TAU=Math.PI*2,B=document.body;
 const pE=document.querySelector('.panel[data-panel="effects"]');if(!pE)return;
 const inp=id=>document.getElementById(id),val=id=>+((inp(id)||{}).value||0),pct=q=>Math.round(q*100)+'%';
 let chg=0;const setI=(id,q)=>{const e=inp(id);if(!e)return;e.value=q;e.dispatchEvent(new Event('input',{bubbles:true}));clearTimeout(chg);chg=setTimeout(()=>e.dispatchEvent(new Event('change',{bubbles:true})),500)};
 const sparkName=()=>((inp('sparkLbl')||{}).textContent||'Sparkles').trim()||'Sparkles';
 /* previews: each draws only its own amount on a neutral sample */
 const glowPv=a=>(x,W,H,C)=>{const cx=W/2,cy=H/2,r=H*.16;if(a>0){const g=x.createRadialGradient(cx,cy,r*.6,cx,cy,r*(1.2+3*a));g.addColorStop(0,C.ink);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=Math.min(1,.25+.6*a);x.fillStyle=g;x.fillRect(0,0,W,H);x.globalAlpha=1}x.fillStyle=C.ink;x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill()};
 const sparkPv=a=>(x,W,H,C)=>{x.fillStyle=C.ink;let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;const n=Math.round(40*a);for(let i=0;i<n;i++){const px=rnd()*W,py=rnd()*H,q=1.5+rnd()*3.5;x.fillRect(px-q,py-.6,2*q,1.2);x.fillRect(px-.6,py-q,1.2,2*q)}if(!n){x.globalAlpha=.25;x.fillRect(W*.2,H/2-.5,W*.6,1);x.globalAlpha=1}};
 const mapPv=n=>(x,W,H,C)=>{x.strokeStyle=C.ink;x.lineWidth=1.4;if(!n){x.globalAlpha=.25;x.beginPath();x.moveTo(W*.2,H/2);x.lineTo(W*.8,H/2);x.stroke();x.globalAlpha=1;return}for(let i=1;i<=n;i++){const r=i/(n+1);x.beginPath();for(let t=0;t<=64;t++){const a=t/64*TAU,w=1+.18*Math.sin(3*a+i);x.lineTo(W/2+Math.cos(a)*W*.46*r*w,H/2+Math.sin(a)*H*.46*r*w)}x.stroke()}};
 const softPv=a=>(x,W,H,C)=>{if(typeof SV==='undefined')return;SV.draw(x,W,H,C,{sid:hash(S.seed+'|k'),t:0,ph:0},{svSoft:a},{still:1})};
 const surfCommit=(ms,soft)=>{try{save()}catch(_){}try{recordSoon(ms==null?400:ms)}catch(_){}soon()};
 const surfPv=(k,a)=>(x,W,H,C,p)=>{x.fillStyle=(p&&p.bg)||'#f2f1ed';x.fillRect(0,0,W,H);x.fillStyle=C.ink;for(let i=0;i<3;i++){x.beginPath();x.arc(W*(.3+.2*i),H*.5,H*.2,0,TAU);x.fill()}if(a&&window.__flSurf)window.__flSurf(x,W,H,k,a)};
 const R={};
 const rows=[{h:'Light'},
  {id:'fglow',n:'Glow',q:'How much light spills around the marks?',tags:v=>[v.bloom?pct(v.bloom):'Off'],pv:v=>glowPv(v.bloom),
   build(b){const G=grp(b,null);R.g=tuner(G,null,'Glow',0,1,.01,q=>q?pct(q):'Off',()=>val('bloom'),q=>{S.rver=RVER;setI('bloom',q)},()=>{});G.querySelector('.why').textContent='A soft halo of light around every mark.';
    /* Glow and diffusion correction (renderer 2026-12-13.diffuse): a piece made before it keeps its old look until the user asks.
       Updating changes only this working copy (one undo); the version in the Collection stays as it was. */
    R.gu=mk('div','fxUpd');R.gu.style.marginTop='10px';R.gu.innerHTML='<button type="button" class="pill" title="Made with an earlier renderer (Glow and softness, or City scale). Show it as intended now (one undo)." aria-label="Update look: this piece was made with an earlier renderer">Update look</button>';R.gu.hidden=true;G.appendChild(R.gu);
    R.gu.querySelector('button').onclick=e=>{e.stopPropagation();S.rver=RVER;try{save()}catch(_){}req();try{record()}catch(_){}R.gu.hidden=true}},
   up(){R.g.refresh();if(R.gu)R.gu.hidden=typeof uwDif!=='function'||(uwDif()&&!(S.kind==='city'&&typeof uwRelOn==='function'&&!uwRelOn()))}},
  {id:'fspark',n:'Sparkles',q:'How many points of light are scattered on top?',hide:v=>!v.deco||v.kind!=='glyphs',tags:v=>[v.sparks?pct(v.sparks):'Off'],pv:v=>sparkPv(v.sparks),
   build(b){const G=grp(b,null);R.s=tuner(G,null,'Amount',0,1,.01,q=>q?pct(q):'Off',()=>val('sparks'),q=>setI('sparks',q),()=>{});R.sW=G.querySelector('.why')},up(){R.s.refresh();const h=document.getElementById('sparkHint');R.sW.textContent=h?h.textContent:''}},
  {id:'fsoft',n:'Soft focus',q:'How soft are the marks?',hide:v=>v.kind!=='score',tags:v=>[v.soft?pct(v.soft):'Off'],pv:v=>softPv(v.soft),
   build(b){const G=grp(b,null);R.sf=tuner(G,'svSoft','Soft focus',0,1,.01,q=>q?pct(q):'Off',()=>+S.svSoft||0,q=>{S.svSoft=q;S.preset='';req()},(ms,soft)=>{try{save()}catch(_){}try{recordSoon(ms==null?400:ms)}catch(_){}soon()})},up(){R.sf.refresh()}},
  {id:'fmap',n:'Map lines',q:'Trace the field with topographic lines?',hide:v=>!v.deco||v.kind!=='glyphs',tags:v=>[v.contours?v.contours+' lines':'Off'],pv:v=>mapPv(v.contours),
   build(b){const G=grp(b,null);R.m=tuner(G,null,'Lines',0,14,1,q=>q?q+'':'Off',()=>val('contours'),q=>setI('contours',q),()=>{});G.querySelector('.why').textContent='Topographic lines that follow the same field the characters gather in.'},up(){R.m.refresh()}},
  {h:'Surface'},
  {id:'fpaper',n:'Paper',q:'Print it on textured paper?',tags:v=>[v.paper?pct(v.paper):'Off'],pv:v=>surfPv('fxPaper',v.paper),
   build(b){const G=grp(b,null);R.pa=tuner(G,'fxPaper','Paper',0,1,.01,q=>q?pct(q):'Off',()=>+S.fxPaper||0,q=>{S.fxPaper=q;S.preset='';req()},surfCommit)},up(){R.pa.refresh()}},
  {id:'fgrain',n:'Grain',q:'Add film grain?',tags:v=>[v.grain?pct(v.grain):'Off'],pv:v=>surfPv('fxGrain',v.grain),
   build(b){const G=grp(b,null);R.gr=tuner(G,'fxGrain','Grain',0,1,.01,q=>q?pct(q):'Off',()=>+S.fxGrain||0,q=>{S.fxGrain=q;S.preset='';req()},surfCommit)},up(){R.gr.refresh()}}];
 /* Sparkles and Map lines now live in Glyphs Marks as Decoration (Flair build list, step 0); same inputs, same values */
 const decoRows=rows.filter(r=>r.id==='fspark'||r.id==='fmap');
 const open=new Set(JSON.parse(localStorage.getItem('glyphloom-fxrows')||'[]'));const ctx={open,saveOpen:()=>{try{localStorage.setItem('glyphloom-fxrows',JSON.stringify([...open]))}catch(_){}},refresh:()=>refresh()};
 const m=mount(pE,'fxWrap',rows.filter(r=>!decoRows.includes(r)),ctx);const pMk=document.querySelector('.panel[data-panel="marks"]'),md=pMk?mount(pMk,'fxWrap fxDeco',[{h:'Decoration'},...decoRows],ctx):null;{const dw=pMk&&pMk.querySelector('.fxDeco');if(dw)pMk.appendChild(dw)}const bw=pE.querySelector('.buWrap');if(bw)pE.insertBefore(bw,m.rows[0].el.parentNode);
 const cfg=(deco)=>({kind:S.kind,deco:!!deco,bloom:val('bloom'),sparks:val('sparks'),contours:val('contours'),soft:+S.svSoft||0,paper:+S.fxPaper||0,grain:+S.fxGrain||0});
 function refresh(){const sp=md&&md.rows.find(r=>r.id==='fspark');if(sp&&sp.el){const n=sparkName();const t=sp.el.querySelector('.crTx b');if(t)t.textContent=n}refreshRows(m.rows,cfg(),open);if(md)refreshRows(md.rows,cfg(1),open)}
 const soon=()=>{clearTimeout(refresh._t);refresh._t=setTimeout(refresh,60)};
 document.addEventListener('click',soon);document.addEventListener('input',e=>{if(e.target&&['bloom','sparks','contours'].includes(e.target.id))soon()});
 try{const _s=sync;sync=function(){const r=_s.apply(this,arguments);soon();return r}}catch(_){}
 B.classList.add('fxRows');setTimeout(refresh,300);setTimeout(refresh,1500)})();
/* City: street layout and block size are structure, so they live in Composition (were under Marks) */
(()=>{const pM=document.querySelector('.panel[data-panel="marks"]'),pL=document.querySelector('.panel[data-panel="layout"]');if(!pM||!pL)return;
 const gs=['cyLay','cyBlock'].map(id=>{const e=document.getElementById(id);return e&&e.closest('.grp')}).filter(g=>g&&pM.contains(g));
 let at=[...pL.children].find(e=>!e.classList.contains('crows'));const stg=(pL.querySelector('.grp[data-stg]')||{dataset:{}}).dataset.stg;gs.forEach(g=>{pL.insertBefore(g,at||null);if(stg)g.dataset.stg=stg})})();

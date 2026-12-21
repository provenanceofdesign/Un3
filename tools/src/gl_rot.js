/* ===== Glyphs Rotation (Rin 12-11 Glyphs spec: "Rotation Aligned / Tilted / Scattered"). New keys default to Aligned,
   so every saved piece and starting point draws exactly as before. Tilted = every character leans the same way;
   Scattered = each character turns on its own (stable per cell). Amount sets how far. ===== */
function glRotFn(){if(S.kind&&S.kind!=='glyphs')return null;const m=S.gRot||'aligned';if(m==='aligned')return null;
 const A=S.gRotA==null?.5:+S.gRotA;if(!A)return null;const h=hash(S.seed+'|rot');
 if(m==='tilted'){const a=(h&1?1:-1)*A*Math.PI/6;return()=>a}
 return(i,j)=>{let v=(Math.imul(i+1,73856093)^Math.imul(j+1,19349663)^h)>>>0;v=Math.imul(v^v>>>15,2246822507)>>>0;v=Math.imul(v^v>>>13,3266489909)>>>0;v=(v^v>>>16)>>>0;return(v/4294967296*2-1)*A*Math.PI}}
(()=>{const {mk,grp,chipset,tuner,mount,refreshRows}=UWR;
 const NEW={gRot:'aligned',gRotA:.5};for(const k in NEW){if(!KEEP.includes(k))KEEP.push(k);DV[k]=NEW[k]}
 setTimeout(()=>{try{Object.assign(NM,{gRot:'Rotation',gRotA:'Rotation amount'})}catch(_){}},0);
 const pM=document.querySelector('.panel[data-panel="marks"]');if(!pM)return;
 const NAMES={aligned:'Aligned',tilted:'Tilted',scattered:'Scattered'};
 const commit=ms=>{try{save()}catch(_){}try{recordSoon(ms==null?400:ms)}catch(_){}soon()};
 const set=(k,v)=>{S[k]=v;S.preset='';req()};
 const pvRot=(m,A)=>(x,W,H,C)=>{x.fillStyle=C.ink;x.textAlign='center';x.textBaseline='middle';x.font=`${Math.round(H*.26)}px serif`;const L='AaBbCc';let n=0;
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){const cx=W*(.22+.28*i),cy=H*(.3+.4*j);let a=0;if(m==='tilted')a=A*Math.PI/6;else if(m==='scattered')a=Math.sin(n*12.9898+4.1)*A*Math.PI;x.save();x.translate(cx,cy);x.rotate(a);x.fillText(L[n++],0,0);x.restore()}};
 const R={};
 const rows=[{id:'grot',n:'Rotation',q:'Do the characters turn?',hide:()=>!!(S.kind&&S.kind!=='glyphs'),tags:()=>{const m=S.gRot||'aligned';return m==='aligned'?[NAMES[m]]:[NAMES[m],Math.round((S.gRotA==null?.5:+S.gRotA)*100)+'%']},pv:()=>pvRot(S.gRot||'aligned',S.gRotA==null?.5:+S.gRotA),
  build(b){const G=grp(b,null);R.c=chipset(G,'gRot',NAMES,{get:()=>S.gRot||'aligned',set:k=>set('gRot',k),commit:()=>commit(),pv:k=>pvRot(k,S.gRotA==null?.5:+S.gRotA),sig:k=>k+(S.gRotA==null?.5:S.gRotA)});
   R.t=tuner(G,'gRotA','Amount',0,1,.01,q=>Math.round(q*100)+'%',()=>S.gRotA==null?.5:+S.gRotA,q=>set('gRotA',q),commit);
   R.w=G.querySelector('.why')},
  up(){R.c.refresh();R.t.refresh();const m=S.gRot||'aligned';R.t.L.hidden=R.t.inp.hidden=m==='aligned';const tw=R.t.inp.nextElementSibling;if(tw&&tw.classList.contains('tuner'))tw.hidden=m==='aligned';
   R.w.textContent=m==='tilted'?'Every character leans the same way.':m==='scattered'?'Each character turns on its own.':'Characters stand upright.'}}];
 const open=new Set(JSON.parse(localStorage.getItem('glyphloom-glrows')||'[]'));const ctx={open,saveOpen:()=>{try{localStorage.setItem('glyphloom-glrows',JSON.stringify([...open]))}catch(_){}},refresh:()=>refresh()};
 const m=mount(pM,'glRot',rows,ctx);
 /* sit right after the Glyphs rows (Letter size) */
 const place=()=>{const base=[...pM.querySelectorAll(':scope > .crows')].find(w=>w!==m.wrap&&w.querySelector('[data-row="size"]'));if(base&&base.nextSibling!==m.wrap)base.after(m.wrap)};
 function refresh(){place();refreshRows(m.rows,{},open)}
 const soon=()=>{clearTimeout(refresh._t);refresh._t=setTimeout(refresh,60)};
 document.addEventListener('click',soon);
 try{const _s=sync;sync=function(){const r=_s.apply(this,arguments);soon();return r}}catch(_){}
 setTimeout(refresh,300);setTimeout(refresh,1500)})();

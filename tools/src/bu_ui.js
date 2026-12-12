/* ===== Burst v2 rows (Marks, Composition, Effects · Plates). Same collapsed-row kit as Formula; neutral previews come from UWR.cv. ===== */
(()=>{const B=document.body,{mk,cv,grp,chipset,tuner,mount,refreshRows}=UWR,TAU=Math.PI*2;
 for(const k in BU.DV0){if(!KEEP.includes(k))KEEP.push(k);DV[k]=typeof BU.DV0[k]==='object'?JSON.parse(JSON.stringify(BU.DV0[k])):BU.DV0[k]}
 try{MULTI.add('bxShape')}catch(_){}
 const g=()=>BU.cfg(),pct=q=>Math.round(q*100)+'%',isNew=()=>S.kind==='burst'&&!BU.legacy();
 const commit=(ms,soft)=>{S.preset='';try{save()}catch(_){}req();try{recordSoon(ms==null?400:ms)}catch(_){}if(!soft)refresh();else{clearTimeout(commit._t);commit._t=setTimeout(refresh,120)}};
 const O0={sid:7,t:0,ph:0,still:1};
 const eng=ov=>(x,W,H,C)=>BU.draw(x,W,H,C,O0,{bxDen:Math.min(36,+g().bxDen||60),bloom:0,...(ov||{})},{still:1});
 const setP=(pat,key,val)=>{const P={...(S.bxP||{})};P[pat]={...(P[pat]||{}),[key]:val};S.bxP=P};
 const R={};
 /* shape icons (drawn, never a system font) */
 const icon=(sh,app)=>(x,W,H,C)=>{x.fillStyle=C.ink;x.strokeStyle=C.ink;x.lineWidth=2.4;const cx=W/2,cy=H/2,s=H*.26,st=app==='outline';const poly=pts=>{x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(cx+a,cy+b):x.moveTo(cx+a,cy+b));x.closePath();st?x.stroke():x.fill()};
  if(app==='soft')x.filter='blur(3px)';
  if(sh==='dot'){x.beginPath();x.arc(cx,cy,s,0,TAU);st?x.stroke():x.fill()}else if(sh==='square')poly([[-s,-s],[s,-s],[s,s],[-s,s]]);else if(sh==='diamond')poly([[0,-s*1.2],[s*1.2,0],[0,s*1.2],[-s*1.2,0]]);else if(sh==='triangle')poly([[0,-s*1.15],[s*1.1,s*.8],[-s*1.1,s*.8]]);
  else if(sh==='line'){x.fillRect(cx-W*.3,cy-s*.35,W*.6,s*.7)}else if(sh==='cross'){x.lineWidth=s*.45;x.beginPath();x.moveTo(cx-s,cy);x.lineTo(cx+s,cy);x.moveTo(cx,cy-s);x.lineTo(cx,cy+s);x.stroke()}
  else{x.font=`700 ${Math.round(H*.55)}px "JetBrains Mono"`;x.textAlign='center';x.textBaseline='middle';const t=(BU.chars(g()).slice(0,2).join('')||'A');st?(x.lineWidth=1.4,x.strokeText(t,cx,cy)):x.fillText(t,cx,cy)}x.filter='none'};
 const fieldPv=pat=>(x,W,H,C)=>{const v={...g(),bxPat:pat},n=40,m=Math.round(n*H/W),X=new Float32Array(n*m),Y=new Float32Array(n*m);let i=0;for(let j=0;j<m;j++)for(let q=0;q<n;q++){X[i]=(q+.5)/n;Y[i]=(j+.5)/n;i++}const F=BU.field(v,X,Y,n*m,H/W,0),cw=W/n;i=0;for(let j=0;j<m;j++)for(let q=0;q<n;q++){x.globalAlpha=F.T[i++];x.fillStyle=C.ink;x.fillRect(q*cw,j*cw,cw+.5,cw+.5)}x.globalAlpha=1};
 /* multi-select chips for Cell shape (canonical order; at least one) */
 function multi(G,id,opts,cfg){const box=mk('div','chips pvs');box.id=id;box.dataset.key=id;G.insertBefore(box,G.querySelector('.why'));const btn={};
  for(const k in opts){const b=mk('button','chip pv');b.type='button';b.dataset.k=k;b.innerHTML=`<canvas width="152" height="96" aria-hidden="true"></canvas><span>${esc(opts[k])}</span>`;b.onclick=e=>{e.stopPropagation();const L=cfg.get().slice(),i=L.indexOf(k);if(i>=0){if(L.length<2)return;L.splice(i,1)}else L.push(k);cfg.set(BU.SH.filter(q=>L.includes(q)));cfg.commit()};box.appendChild(b);btn[k]=b}
  const api={box,btn,refresh(){const on=cfg.get();for(const k in btn){const b=btn[k];b.setAttribute('aria-pressed',on.includes(k));if(box.offsetParent){const c=b.querySelector('canvas'),sig=k+S.palette+(cfg.sig?cfg.sig():'');if(c.dataset.sig!==sig){c.dataset.sig=sig;cv(c,cfg.pv(k))}}}}};if(window.IntersectionObserver)new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))api.refresh()}).observe(box);return api}
 const PATK={rays:[['rays','Rays',1,60,1,q=>q+''],['sharp','Sharpness',0,12,.5,q=>q?q+'':'0 (even glow)'],['falloff','Falloff',0,3,.05,q=>q.toFixed(2)],['rayvar','Ray variation',0,1,.05,pct],['curve','Curvature',-3,3,.1,q=>q.toFixed(1)],['ring','Ring concentration',0,1,.05,pct],['ringr','Ring radius',.1,1.5,.05,q=>q.toFixed(2)],['twist','Twist',-10,10,.5,q=>q+'']],
  rings:[['spacing','Spacing',.005,.3,.005,q=>q.toFixed(3)],['falloff','Falloff',0,3,.05,q=>q.toFixed(2)]],spiral:[['spacing','Spacing',.005,.3,.005,q=>q.toFixed(3)],['arms','Arms',1,12,1,q=>q+'']],
  waves:[['direction','Direction',-180,180,1,q=>q+'°'],['wavelength','Wavelength',.01,.5,.005,q=>q.toFixed(3)],['warp','Warp',0,3,.05,q=>q.toFixed(2)]],gradient:[['direction','Direction',-180,180,1,q=>q+'°']],
  cloud:[['scale','Scale',.1,3,.05,q=>q.toFixed(2)],['seed','Seed',0,99,1,q=>q+'']],grain:[['rough','Roughness',.2,4,.1,q=>q.toFixed(1)],['seed','Seed',0,99,1,q=>q+'']]};
 let selSrc=0;
 const marks=[{h:'Cells'},
  {id:'bshape',n:'Cell shape',q:'What is each cell?',tags:v=>[v.bxShape.map(k=>BU.SHN[k]).join(', ')],pv:v=>icon(v.bxShape[0],v.bxApp),
   build(b){const G=grp(b,null);R.shape=multi(G,'bxShape',BU.SHN,{get:()=>g().bxShape,set:L=>{S.bxShape=L},commit:()=>commit(0),pv:k=>icon(k,g().bxApp),sig:()=>g().bxApp+g().bxChars});G.querySelector('.why').textContent='Pick one or more. Rings are Dots with the Outline appearance.';
    const G2=grp(b,'Characters');R.chG=G2;const inp=mk('input');inp.type='text';inp.id='bxChars';inp.maxLength=40;inp.autocomplete='off';inp.oninput=()=>{S.bxChars=inp.value;commit(700,true)};inp.onblur=()=>{try{record()}catch(_){}};G2.insertBefore(inp,G2.querySelector('.why'));R.chI=inp;G2.querySelector('.why').textContent='Letters use a bundled font (JetBrains Mono). Characters it can’t draw are skipped.'},
   up(v){R.shape.refresh();R.chG.hidden=!v.bxShape.includes('letter');if(document.activeElement!==R.chI)R.chI.value=v.bxChars||''}},
  {id:'bmix',n:'Shape mixing',q:'How are several shapes shared out?',hide:v=>v.bxShape.length<2,tags:v=>[BU.MIX[v.bxMix]],pv:v=>eng({}),
   build(b){const G=grp(b,null);R.mix=chipset(G,'bxMix',BU.MIX,{get:()=>g().bxMix,set:k=>{S.bxMix=k},commit:()=>commit(0),off:k=>k==='source'&&!BU.usesSrc(g())});R.mixW=G.querySelector('.why')},
   up(v){R.mix.refresh();R.mixW.textContent=v.bxMix==='tone'?'Light cells take the first shape, dark cells the last (in the order listed above).':v.bxMix==='source'?'Each source owns a shape.':'Each cell picks a shape at random.'+(BU.usesSrc(v)?'':' By source needs a pattern with sources.')}},
  {id:'bapp',n:'Appearance',q:'Solid, outline or soft?',tags:v=>[BU.APP[v.bxApp]],pv:v=>icon(v.bxShape[0],v.bxApp),
   build(b){const G=grp(b,null);R.app=chipset(G,'bxApp',BU.APP,{get:()=>g().bxApp,set:k=>{S.bxApp=k},commit:()=>commit(0),off:k=>k==='soft'&&g().bxShape.every(s=>s==='letter')})},up(){R.app.refresh()}},
  {h:'Tone'},
  {id:'bsize',n:'Cell size',q:'How big is a cell, relative to its spacing?',tags:v=>[pct(v.bxCell),...(v.bxShape.some(s=>BU.STRETCH[s])&&v.bxAsp?['Proportions '+(v.bxAsp>0?'1:'+Math.pow(2,v.bxAsp).toFixed(1):Math.pow(2,-v.bxAsp).toFixed(1)+':1')]:[])],pv:v=>eng({}),
   build(b){const G=grp(b,null);R.cell=tuner(G,'bxCell','Cell size',.2,3,.05,q=>pct(q),()=>g().bxCell,q=>{S.bxCell=q},commit);G.querySelector('.why').textContent='A share of the screen spacing. Over 100% cells overlap.';
    const G2=grp(b,null);R.asp=tuner(G2,'bxAsp','Proportions',-2,2,.25,q=>q===0?'1:1':q>0?Math.pow(2,q).toFixed(1)+':1 wide':'1:'+Math.pow(2,-q).toFixed(1)+' tall',()=>g().bxAsp,q=>{S.bxAsp=q},commit);R.aspG=G2;G2.querySelector('.why').textContent='Stretches Squares, Lines, Diamonds and Triangles.'},
   up(v){R.cell.refresh();R.asp.refresh();R.aspG.hidden=!v.bxShape.some(s=>BU.STRETCH[s])}},
  {id:'btone',n:'Tone range',q:'How small and how large can cells get?',tags:v=>[pct(v.bxLo)+' to '+pct(v.bxHi)],pv:v=>eng({}),
   build(b){const G=grp(b,null);R.lo=tuner(G,'bxLo','Lightest cells',0,1.5,.01,pct,()=>g().bxLo,q=>{S.bxLo=q},commit);R.hi=tuner(G,'bxHi','Darkest cells',0,1.5,.01,pct,()=>g().bxHi,q=>{S.bxHi=q},commit);G.querySelector('.why').textContent='What the faintest and strongest cells look like. 0 to 0 shows nothing, which is allowed.'},up(){R.lo.refresh();R.hi.refresh()}},
  {id:'bmod',n:'Modulation',q:'Which property shows intensity?',tags:v=>[BU.MOD[v.bxMod]],pv:v=>eng({}),
   build(b){const G=grp(b,null);R.mod=chipset(G,'bxMod',BU.MOD,{get:()=>g().bxMod,set:k=>{S.bxMod=k},commit:()=>commit(0),off:k=>k==='weight'&&!(g().bxShape.some(s=>s==='line'||s==='cross')||g().bxApp==='outline')});R.modW=G.querySelector('.why')},
   up(v){R.mod.refresh();R.modW.textContent={size:'Classic halftone: stronger tone, bigger cell.',opacity:'Same size; tone shows through ink strength.',weight:'Engraving: tone sets line thickness. Needs Lines, Crosses or Outline.',density:'Stipple: cells appear or not.'}[v.bxMod]}}];
 const layout=[{h:'Structure'},
  {id:'bform',n:'Form',q:'What silhouette holds the piece?',tags:v=>[SV.FORMS[v.bxForm]||'None'],pv:v=>eng({}),
   build(b){const G=grp(b,null);R.form=chipset(G,'bxForm',SV.FORMS,{get:()=>g().bxForm,set:k=>{S.bxForm=k},commit:()=>commit(0)})},up(){R.form.refresh()}},
  {id:'bpat',n:'Tone field',q:'Which pattern makes the intensity?',tags:v=>[BU.PAT[v.bxPat].n],pv:v=>fieldPv(v.bxPat),
   build(b){const G=grp(b,null);R.pat=chipset(G,'bxPat',Object.fromEntries(Object.entries(BU.PAT).map(([k,o])=>[k,o.n])),{get:()=>g().bxPat,set:k=>{S.bxPat=k},commit:()=>commit(0),pv:k=>fieldPv(k),sig:k=>JSON.stringify(S.bxP||{})+JSON.stringify(S.bxSrc||[])});R.patW=G.querySelector('.why');
    R.pp={};for(const pat in PATK){const G2=grp(b,null,'bxPP');R.pp[pat]={G:G2,t:PATK[pat].map(([k,lab,mn,mx,st,f])=>tuner(G2,'bxP.'+pat+'.'+k,lab,mn,mx,st,f,()=>BU.pp({...g(),bxPat:pat})[k],q=>setP(pat,k,q),commit))}}},
   up(v){R.pat.refresh();R.patW.textContent=BU.PAT[v.bxPat].d+(BU.PAT[v.bxPat].src?'':' It has no sources; their settings are kept for later.');for(const pat in R.pp){R.pp[pat].G.hidden=pat!==v.bxPat;if(pat===v.bxPat)R.pp[pat].t.forEach(t=>t.refresh())}}},
  {id:'bsrc',n:'Sources',q:'Where does it radiate from?',hide:v=>!BU.usesSrc(v),tags:v=>[v.bxSrc.length+(v.bxSrc.length===1?' source':' sources'),...(v.bxSrc.length>1?[BU.COMB[v.bxComb]]:[])],pv:v=>eng({}),
   build(b){const G=grp(b,null);R.srcL=mk('div','chips buSrcL');R.srcL.dataset.fmkey='bxSrc';G.insertBefore(R.srcL,G.querySelector('.why'));
    const add=mk('button','chip');add.type='button';add.textContent='Add source';add.onclick=e=>{e.stopPropagation();const L=g().bxSrc.map(s=>s.slice());if(L.length>=8)return;L.push([.2+.6*((L.length*.37)%1),.2+.5*((L.length*.61)%1),.5,1]);S.bxSrc=L;selSrc=L.length-1;commit(0)};
    const del=mk('button','chip');del.type='button';del.textContent='Remove';del.onclick=e=>{e.stopPropagation();const L=g().bxSrc.map(s=>s.slice());if(L.length<2)return;L.splice(selSrc,1);S.bxSrc=L;selSrc=Math.max(0,selSrc-1);commit(0)};R.srcDel=del;
    const bar=mk('div','chips');bar.append(add,del);G.insertBefore(bar,G.querySelector('.why'));G.querySelector('.why').textContent='Drag the rings on the artwork to move a source, or set it exactly below.';
    const G2=grp(b,'Selected source');R.sx=['X position','Y position','Size','Strength'].map((lab,j)=>tuner(G2,null,lab,[-.5,-.5,.05,0][j],[1.5,2,2,1][j],[.01,.01,.01,.05][j],q=>j<2?q.toFixed(2):j===2?q.toFixed(2)+'×':pct(q),()=>{const s=g().bxSrc[Math.min(selSrc,g().bxSrc.length-1)];return s[j]==null?(j===3?1:j===2?1:0):s[j]},q=>{const L=g().bxSrc.map(s=>s.slice());const i=Math.min(selSrc,L.length-1);L[i][j]=q;S.bxSrc=L},commit));G2.querySelector('.why').textContent='X and Y are shares of the canvas width; sources may sit outside the canvas.';
    const G3=grp(b,'When sources overlap');R.comb=chipset(G3,'bxComb',BU.COMB,{get:()=>g().bxComb,set:k=>{S.bxComb=k},commit:()=>commit(0)});R.combG=G3;R.combW=G3.querySelector('.why')},
   up(v){const L=v.bxSrc;if(selSrc>=L.length)selSrc=L.length-1;R.srcL.dataset.val=JSON.stringify(L);R.srcL.innerHTML='';L.forEach((s,i)=>{const b=mk('button','chip');b.type='button';b.textContent='Source '+(i+1);b.setAttribute('aria-pressed',i===selSrc);b.onclick=e=>{e.stopPropagation();selSrc=i;refresh();handles()};R.srcL.appendChild(b)});R.srcDel.disabled=L.length<2;R.sx.forEach(t=>t.refresh());R.combG.hidden=L.length<2;R.comb.refresh();R.combW.textContent={brightest:'The strongest source wins: clean overlaps.',add:'Sources pile up: hot spots.',interfere:'Waves cancel and reinforce: moiré-like patterns.'}[v.bxComb]}},
  {id:'bscr',n:'Screen',q:'What lattice do cells sit on?',tags:v=>[BU.SCR[v.bxScr],...(v.bxScr==='square'||v.bxScr==='staggered'?[v.bxAng+'°']:[]),v.bxDen+' across'],pv:v=>eng({}),
   build(b){const G=grp(b,null);R.scr=chipset(G,'bxScr',BU.SCR,{get:()=>g().bxScr,set:k=>{S.bxScr=k},commit:()=>commit(0)});R.scrW=G.querySelector('.why');
    const G2=grp(b,null);R.ang=tuner(G2,'bxAng','Screen angle',-90,90,1,q=>q+'°',()=>g().bxAng,q=>{S.bxAng=q},commit);R.angG=G2;
    const G3=grp(b,null);R.den=tuner(G3,'bxDen','Screen density',4,400,1,q=>q+' across',()=>g().bxDen,q=>{S.bxDen=q},commit);R.denW=G3.querySelector('.why');
    const G4=grp(b,'Radial centres');R.rc=chipset(G4,'bxRc',{first:'First source',each:'Each source'},{get:()=>g().bxRc,set:k=>{S.bxRc=k},commit:()=>commit(0)});R.rcG=G4;
    const G5=grp(b,'Rings follow the rays');R.spk=chipset(G5,'bxSpokes',{off:'Off',on:'On'},{get:()=>g().bxSpokes==='on'?'on':'off',set:k=>{S.bxSpokes=k},commit:()=>commit(0)});R.spkG=G5},
   up(v){R.scr.refresh();R.ang.refresh();R.den.refresh();R.rc.refresh();R.spk.refresh();R.angG.hidden=!(v.bxScr==='square'||v.bxScr==='staggered');R.rcG.hidden=!(v.bxScr==='radial'&&BU.usesSrc(v)&&v.bxSrc.length>1);R.spkG.hidden=!(v.bxScr==='radial'&&v.bxPat==='rays');
    R.scrW.textContent={square:'A plain grid, like a classic halftone.',staggered:'Every other row shifted half a cell.',radial:'Rings of cells around the sources.',scattered:'Cells placed loosely at random.'}[v.bxScr];const L=BU.last;R.denW.textContent=L&&L.lim&&S.kind==='burst'?`Showing about ${L.capDen} across to keep it responsive. The value you set is kept.`:'How many cells fit across the canvas.'}},
  {id:'bori',n:'Orientation',q:'Which way do cells point?',hide:v=>BU.symmetric(v),tags:v=>[BU.ORI[v.bxOri]],pv:v=>eng({}),
   build(b){const G=grp(b,null);R.ori=chipset(G,'bxOri',BU.ORI,{get:()=>g().bxOri,set:k=>{S.bxOri=k},commit:()=>commit(0),off:k=>(k==='radial'||k==='tangential')&&!BU.usesSrc(g())})},up(){R.ori.refresh()}},
  {h:'Distribution'},
  {id:'bdist',n:'Distribution',q:'Which cells exist, and where do midtones fall?',tags:v=>[pct(v.bxEmpty)+' empty',v.bxBal===1?'Even midtones':v.bxBal>1?'Lighter midtones':'Darker midtones'],pv:v=>eng({}),
   build(b){const G=grp(b,null);R.emp=tuner(G,'bxEmpty','Empty space',0,1,.01,pct,()=>g().bxEmpty,q=>{S.bxEmpty=q},commit);R.bal=tuner(G,'bxBal','Balance',.2,3,.05,q=>q.toFixed(2),()=>g().bxBal,q=>{S.bxBal=q},commit);G.querySelector('.why').textContent='Empty space removes cells below a threshold. Balance pushes midtones lighter (above 1) or darker (below 1).'},up(){R.emp.refresh();R.bal.refresh()}}];
 const fx=[{id:'bpl',n:'Plates',q:'Print it as several colour plates?',tags:v=>v.bxPl>1?[v.bxPl+' plates',v.bxPlAng+'° apart',...(v.bxPlOff?['offset '+v.bxPlOff.toFixed(2)]:[])]:['One plate'],pv:v=>eng({}),
   build(b){const G=grp(b,null);R.pl=tuner(G,'bxPl','Plates',1,3,1,q=>q===1?'1 (off)':q+'',()=>g().bxPl,q=>{S.bxPl=q},commit);G.querySelector('.why').textContent='Each plate is the same tone field printed in one palette colour, overprinted like ink.';
    const G2=grp(b,null);R.pla=tuner(G2,'bxPlAng','Screen angle between plates',0,90,.5,q=>q+'°',()=>g().bxPlAng,q=>{S.bxPlAng=q},commit);R.plo=tuner(G2,'bxPlOff','Misregistration',0,2,.05,q=>q?q.toFixed(2)+' cells':'None',()=>g().bxPlOff,q=>{S.bxPlOff=q},commit);R.plG=G2;G2.querySelector('.why').textContent='Small angles make moiré. Misregistration slides each plate out of line.'},
   up(v){R.pl.refresh();R.pla.refresh();R.plo.refresh();R.plG.hidden=v.bxPl<2}}];
 const open=new Set(JSON.parse(localStorage.getItem('glyphloom-burows')||'["bpat"]'));const ctx={open,saveOpen:()=>{try{localStorage.setItem('glyphloom-burows',JSON.stringify([...open]))}catch(_){}},refresh:()=>refresh()};
 const pL=document.querySelector('.panel[data-panel="layout"]'),pM=document.querySelector('.panel[data-panel="marks"]'),pE=document.querySelector('.panel[data-panel="effects"]');
 const mL=mount(pL,'buWrap',layout,ctx),mM=mount(pM,'buWrap',marks,ctx),mE=pE?mount(pE,'buWrap buFx',fx,ctx):{rows:[]};
 const note=mk('p','buLegacyNote');note.textContent='This piece was made with the earlier Burst, so it keeps its original look and controls. Pick a starting point to use the new Burst.';pM.insertBefore(note,pM.firstChild);
 function refresh(){B.classList.toggle('buLegacy',S.kind==='burst'&&BU.legacy());if(!isNew())return;const v=g();refreshRows(mL.rows,v,open);refreshRows(mM.rows,v,open);refreshRows(mE.rows,v,open);handles()}
 window.__buRefresh=refresh;const soon=()=>{clearTimeout(refresh._t);refresh._t=setTimeout(refresh,50);clearTimeout(refresh._t2);refresh._t2=setTimeout(refresh,380)};
 new MutationObserver(soon).observe(B,{attributes:true,attributeFilter:['data-kind']});document.addEventListener('click',e=>{if(!e.target.closest||!e.target.closest('.buWrap'))soon()});document.addEventListener('click',()=>setTimeout(handles,60),true);document.addEventListener('pointerup',()=>setTimeout(handles,60),true);[pL,pM,pE].filter(Boolean).forEach(p=>new MutationObserver(()=>setTimeout(refresh,30)).observe(p,{attributes:true,attributeFilter:['hidden']}));setTimeout(refresh,300);setTimeout(refresh,1500);
 try{const _s=sync;sync=function(){const r=_s.apply(this,arguments);soon();return r}}catch(_){}
 /* drag sources on the art while the Sources row is open; the sheet fades while dragging */
 const lay=mk('div','buHandles');document.body.appendChild(lay);
 function handles(){const cvs=document.getElementById('cv'),on=isNew()&&open.has('bsrc')&&BU.usesSrc(g())&&cvs&&!!(mL.rows.find(r=>r.id==='bsrc')||{}).el&&!!mL.rows.find(r=>r.id==='bsrc').el.offsetParent;lay.hidden=!on;if(!on){lay.innerHTML='';return}const r=cvs.getBoundingClientRect(),L=g().bxSrc;
  while(lay.children.length>L.length)lay.lastChild.remove();while(lay.children.length<L.length){const h=mk('button','buH');h.type='button';h.setAttribute('aria-label','Move source');lay.appendChild(h);h.addEventListener('pointerdown',down)}
  [...lay.children].forEach((h,i)=>{h.dataset.i=i;h.style.left=(r.left+L[i][0]*r.width)+'px';h.style.top=(r.top+L[i][1]*r.width)+'px';h.classList.toggle('sel',i===selSrc);h.title='Source '+(i+1)})}
 let drag=null;
 function down(e){e.preventDefault();e.stopPropagation();const i=+e.currentTarget.dataset.i;selSrc=i;drag={i,id:e.pointerId};e.currentTarget.setPointerCapture(e.pointerId);B.classList.add('bu-drag')}
 lay.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const r=document.getElementById('cv').getBoundingClientRect(),L=g().bxSrc.map(s=>s.slice());L[drag.i][0]=+((e.clientX-r.left)/r.width).toFixed(3);L[drag.i][1]=+((e.clientY-r.top)/r.width).toFixed(3);S.bxSrc=L;S.preset='';req();handles()});
 const up=e=>{if(!drag)return;drag=null;B.classList.remove('bu-drag');try{save()}catch(_){}try{record()}catch(_){}refresh()};lay.addEventListener('pointerup',up);lay.addEventListener('pointercancel',up);addEventListener('resize',()=>handles());addEventListener('scroll',()=>handles(),true);
})();
/* Burst starting points: name first, then "Pattern · Screen" */
(()=>{const deco=()=>{const box=document.getElementById('presets');if(!box)return;for(const b of box.querySelectorAll('.chip.sty[data-k]')){const p=PRESETS[b.dataset.k];if(!p||p.kind!=='burst'||!p.bxPat||b.querySelector('.stySub'))continue;const s=document.createElement('small');s.className='stySub';s.textContent=BU.PAT[p.bxPat].n+' · '+BU.SCR[p.bxScr||'staggered']+(+p.bxPl>1?' · Plates':'');b.appendChild(s);b.title=p.n+' · '+s.textContent}};
 deco();const box=document.getElementById('presets');if(box)new MutationObserver(deco).observe(box,{childList:true})})();

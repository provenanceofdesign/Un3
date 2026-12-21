/* ===== Randomize this tab (v123): one scope for every medium =====
   The button changes only what this tab shows for the current medium, records one step, and never writes another medium's settings.
   Contours, Aurora, City, Diagram, Chart and Flow already do this in kr_ui.js. Glyphs and Score use the base code, which now skips rows that
   belong to other mediums (integ_rp.py). Burst and Formula keep their values in structured keys the base code cannot see, and Flair had no
   working randomizer, so they are handled here. Burst and Formula mix whole parts of their own starting points, because an equation and its
   frame, or a pattern and its sources, only make sense together. Randomize all keeps calling the base code quietly and is unchanged. */
(()=>{const R=Math.random,pick=a=>a[Math.floor(R()*a.length)],copy=v=>v&&typeof v==='object'?JSON.parse(JSON.stringify(v)):v,num=(a,b,s)=>+(Math.round((a+R()*(b-a))/s)*s).toFixed(4);
 const kindOf=k=>Object.values(PRESETS).filter(p=>(p.kind||'glyphs')===k);
 const other=(list,same)=>{const l=list.filter(p=>!same(p));return pick(l.length?l:list)};
 const take=(from,keys,dv)=>{for(const k of keys)S[k]=copy(from[k]===undefined?dv[k]:from[k])};
 const chips=key=>{const b=document.querySelector('.panel [data-key="'+key+'"]');return b?[...b.querySelectorAll('.chip')].filter(c=>!c.hidden&&c.style.display!=='none'&&!c.disabled&&c.getAttribute('aria-disabled')!=='true').map(c=>c.dataset.k).filter(Boolean):[]};
 const burst={
  marks(){const n=R()<.65?1:2,L=new Set();while(L.size<n)L.add(pick(BU.SH));S.bxShape=BU.SH.filter(k=>L.has(k));S.bxOrder=[];S.bxMix=n>1?pick(Object.keys(BU.MIX).filter(k=>k!=='source'||BU.usesSrc(BU.cfg()))):'shuffled';S.bxApp=pick(Object.keys(BU.APP));S.bxAsp=0;S.bxCell=num(.7,1.2,.05);
   const m=pick(Object.keys(BU.MOD)),d=kindOf('burst').filter(p=>(p.bxMod||'size')===m&&p.bxRng&&p.bxRng[m]);S.bxMod=m;S.bxRng={...(S.bxRng||{}),[m]:d.length?copy(pick(d).bxRng[m]):copy(BU.RDEF[m])}},
  layout(){const P=kindOf('burst'),same=JSON.stringify([S.bxPat,S.bxP]),a=other(P,p=>JSON.stringify([p.bxPat,p.bxP])===same),b=pick(P);take(a,['bxPat','bxP','bxSrc','bxComb'],BU.DV0);for(const k of ['cloud','grain'])if(S.bxPat===k)S.bxP={...S.bxP,[k]:{...(S.bxP[k]||{}),seed:Math.floor(R()*100)}};
   take(b,['bxScr','bxAng','bxDen','bxRc','bxSpokes'],BU.DV0);take(pick(P),['bxEmpty','bxBal'],BU.DV0);S.bxResp=null;const f=chips('bxForm');if(f.length)S.bxForm=R()<.7&&f.includes('none')?'none':pick(f);S.bxOri=pick(['upright','upright',...Object.keys(BU.ORI)])}};
 const FK=['fmSys','fmP','fmD','fmCopies','fmTurn','fmShrink','fmFrame','fmPts','fmL','fmEv','fmDisp'];
 const fpool=()=>[...kindOf('formula'),...Object.values(window.FM_ALT||{})],geoOf=sys=>FM.SYS[sys].geo;
 const formula={
  marks(){const gg=FM.state(FM.cfg()).D.geo,now=JSON.stringify((S.fmM||{})[gg]||{}),L=[...fpool(),...Object.values(window.FM_R1||{})].filter(p=>p.fmM&&p.fmM[gg]);if(!L.length)return;const m=copy(other(L,p=>JSON.stringify(p.fmM[gg])===now).fmM[gg]);if(m.w!=null)m.w=+Math.max(.1,m.w*(.6+R()*1.2)).toFixed(2);S.fmM={...(S.fmM||{}),[gg]:m}},
  layout(){const d=other(fpool(),p=>p.fmSys===S.fmSys&&JSON.stringify(p.fmP)===JSON.stringify(S.fmP)),gg=geoOf(d.fmSys);
   /* the parts that belong to one mathematical family are replaced as a set; what you set for the other families stays */
   for(const k of FK){const v=d[k]===undefined?FM.FMD[k]:d[k];if(['fmP','fmD','fmFrame','fmPts','fmEv'].includes(k)){const o={...(S[k]||{})};delete o[d.fmSys];S[k]={...o,...copy(v)}}else S[k]=copy(v)}
   if(S.fmCopies>2)S.fmCopies=Math.max(2,Math.min(240,Math.round(S.fmCopies*(.6+R()*.8))));if(S.fmL&&+S.fmL.rot)S.fmL.rot=Math.max(-720,Math.min(720,Math.round(S.fmL.rot*(.5+R())*2)/2));
   if(!(S.fmM||{})[gg]&&d.fmM&&d.fmM[gg])S.fmM={...(S.fmM||{}),[gg]:copy(d.fmM[gg])}}};
 function flair(){const some=(p,a,b)=>R()<p?num(a,b,.01):0;S.bloom=some(.55,.1,.8);const b=document.getElementById('bloom');if(b)b.value=S.bloom;S.fxPaper=some(.45,.15,.8);S.fxGrain=some(.45,.1,.6);if(S.kind==='score')S.svSoft=some(.4,.05,.45);
  if(S.kind==='formula'&&FM.state(FM.cfg()).D.geo==='curve'){let bg=true;try{bg=relL(hex(PALE().bg))>.35}catch(_){}S.fmBlend=pick(bg?['normal','multiply']:['normal','screen','add'])}}
 window.__tabDice=(tab,quiet)=>{if(quiet)return false;if(tab==='marks'&&S.kind==='glyphs'&&window.__glFontRoll)__glFontRoll();if(tab==='effects'){flair()}else if((tab==='marks'||tab==='layout')&&S.kind==='burst'&&!BU.legacy()){burst[tab]()}else if((tab==='marks'||tab==='layout')&&S.kind==='formula')formula[tab]();else return false;
  S.rver=RVER;S.preset='';save();sync();req();return true}})();

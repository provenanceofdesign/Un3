/* Starting points are configuration (Rin 12-11 7:05 PM, revised 7:14 PM). Three layers:
   1 configuration equivalence: rebuild from visible controls; every value the starting point sets must come back identical
   2 deterministic scene: the generated scene as data must match (Score: each mark's material, position, size, ratio, rotation, appearance, colour)
   3 image: same renderer, size, fonts and seed; pixels must match. Run window.__presetAudit() or app/check_presets.mjs */
window.__presetAudit=async function(only){const wait=ms=>new Promise(r=>setTimeout(r,ms)),keep=JSON.stringify(S),g0=G,t0=T,LK=lookGet(),res=[];
 const MAPID={fontk:'font',kindk:'kind'},SKIP=new Set(['presets','palette','scNote','move','sMsg','secretTxt','speed']),NOCFG=new Set(['n','preset',...Object.keys(LK)]);
 const W0=160,H0=220,render=st=>{S=JSON.parse(JSON.stringify(st));T=0;const c=document.createElement('canvas');c.width=W0;c.height=H0;const x=c.getContext('2d');G=(S.kind||'glyphs')==='glyphs'?compute(W0,H0,0):null;draw(x,W0,H0,1);return x.getImageData(0,0,W0,H0).data};
 const scene=st=>{S=JSON.parse(JSON.stringify(st));if(S.kind==='score'){const out=[],c=document.createElement('canvas').getContext('2d');SV.draw(c,W0,H0,kindCols(PALE()),{sid:hash(S.seed+'|k'),t:0,ph:0},null,{still:1,scene:out});return JSON.stringify(out)}if(S.kind==='formula'){const out=[],c=document.createElement('canvas');c.width=W0;c.height=H0;FM.draw(c.getContext('2d'),W0,H0,kindCols(PALE()),{sid:hash(S.seed+'|k'),t:0,ph:0},null,{scene:out});return JSON.stringify(out)}if((S.kind||'glyphs')==='glyphs'){const g=compute(W0,H0,0);return JSON.stringify(g&&g.cells?g.cells.slice(0,4000):g&&Object.keys(g))}return null};
 const canon=v=>Array.isArray(v)?JSON.stringify(v.slice().sort()):JSON.stringify(v);
 const sub=(a,b)=>{if(a&&typeof a==='object'&&!Array.isArray(a)){if(!b||typeof b!=='object')return false;return Object.keys(a).every(k=>sub(a[k],b[k]))}return canon(a)===canon(b)};
 const vis=(el,pn)=>{for(let e=el.tagName==='INPUT'?el.parentElement:el;e&&e!==pn;e=e.parentElement){if(e.hidden&&!e.classList.contains('panel'))return false;if(e.classList.contains('crBody')||e.classList.contains('ddm'))continue;if(getComputedStyle(e).display==='none')return false}return true};
 const setP=(o,path,v)=>{const p=path.split('.');if(p.length===1){o[p[0]]=v;return}let t=o[p[0]]={...(o[p[0]]||{})};for(let i=1;i<p.length-1;i++)t=t[p[i]]={...(t[p[i]]||{})};t[p[p.length-1]]=v};
 const PN=['kind','marks','layout'].map(k=>document.querySelector(`.panel[data-panel="${k}"]`)).filter(Boolean);
 for(const pk of Object.keys(PRESETS)){if(only&&!only.includes(pk))continue;
  const A=presetApply(pk,JSON.parse(keep));for(const k in LK)A[k]=LK[k];A.preset=pk;A.secret='';
  S=JSON.parse(JSON.stringify(A));try{sync()}catch(e){}await wait(160);
  const hid=PN.map(p=>p.hidden);PN.forEach(p=>p.hidden=false);
  const rd={},xy=$('xyPad'),xyOn=xy&&PN.some(p=>p.contains(xy))&&vis(xy,xy.closest('.panel'));
  for(const pn of PN){
   pn.querySelectorAll('input[type=range]').forEach(i=>{const k=i.dataset.key||i.id;if(!k||SKIP.has(k))return;if(vis(i,pn)||(xyOn&&(k==='scale'||k==='warp')))setP(rd,k,+i.value)});
   pn.querySelectorAll('input[type=checkbox][id]').forEach(i=>{if(vis(i,pn)&&!SKIP.has(i.id))rd[i.id]=i.checked});
   pn.querySelectorAll('input[type=text][id],textarea[id]').forEach(i=>{if(vis(i,pn)&&!SKIP.has(i.id))rd[i.id]=i.value});
   pn.querySelectorAll('.ddwrap[id]').forEach(d=>{if(!vis(d,pn)||SKIP.has(d.id))return;const o=d.querySelector('.ddo[aria-selected=true]');if(o)rd[MAPID[d.id]||d.id]=o.dataset.k});
   pn.querySelectorAll('.chips[id]:not(.ddwrap),.chips[data-key]').forEach(c=>{const id=c.id,k=c.dataset.key||MAPID[id]||id;if(!k||SKIP.has(id)||!vis(c,pn))return;const on=[...c.querySelectorAll('.chip[aria-pressed=true]')].map(b=>b.dataset.k);if(MULTI.has(id)){rd[k]=on.filter(q=>q!=='_none');return}if(on.length)setP(rd,k,on[0])});
   pn.querySelectorAll('.chip[data-key][aria-pressed=true]').forEach(b=>{if(vis(b,pn))setP(rd,b.dataset.key,b.dataset.k)});
   pn.querySelectorAll('[data-fmkey]').forEach(b=>{if(vis(b,pn)&&b.dataset.val!=null)setP(rd,b.dataset.fmkey,b.dataset.val)})}
  PN.forEach((p,i)=>p.hidden=hid[i]);
  const Bst=JSON.parse(JSON.stringify(A));for(const k of KEEP){if(k==='seed'||k in LK||k==='secret')continue;if(k in DV)Bst[k]=JSON.parse(JSON.stringify(DV[k]));else delete Bst[k]}
  for(const k in rd)Bst[k]=typeof rd[k]==='object'&&!Array.isArray(rd[k])?{...(typeof Bst[k]==='object'?Bst[k]:{}),...rd[k]}:rd[k];Bst.seed=$('seed').value||A.seed;
  const P=PRESETS[pk],cfgBad=Object.keys(P).filter(k=>!NOCFG.has(k)&&!sub(P[k],Bst[k])).map(k=>k+'='+JSON.stringify(P[k])+' / controls '+JSON.stringify(Bst[k]));
  let sc1=null,sc2=null,scBad=false;try{sc1=scene(A);sc2=scene(Bst);scBad=sc1!==sc2}catch(e){scBad=true}
  let a,b,crash='',d=0;try{a=render(A)}catch(e){crash='original: '+e.message}try{b=render(Bst)}catch(e){crash+=' rebuilt: '+e.message}
  if(!crash)for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>6)d++;
  res.push({preset:pk,name:P.n,kind:P.kind||'glyphs',config:!cfgBad.length,scene:sc1==null?'n/a':!scBad,image:!crash&&d===0,ok:!cfgBad.length&&!scBad&&!crash&&d===0,pixels:crash?-1:d,keys:cfgBad.concat(scBad?['scene keys: '+KEEP.filter(k=>!(k in LK)&&JSON.stringify(A[k])!==JSON.stringify(Bst[k])).map(k=>k+'='+JSON.stringify(A[k])+'/'+JSON.stringify(Bst[k])).join('; ')]:[],crash?['('+crash+')']:[])})}
 S=JSON.parse(keep);G=g0;T=t0;try{sync()}catch(e){}req();return res};

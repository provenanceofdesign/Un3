/* ===== #rtest: on-device check of the Glow and diffusion correction (renderer 2026-12-13.diffuse).
   Open the app with #rtest at the end of the address (or run location.hash='#rtest'). Nothing runs otherwise.
   For every starting point it renders the corrected look at 400x300 (2x), shrinks it to 16x12 and compares it with the
   same render made in desktop Chrome (RT_REF, filled in at build time). It also times one full-size render with the old
   and the new renderer at this screen's size and pixel density, and shows a few side-by-side pictures. ===== */
(()=>{const RT_REF=window.RT_REF||{},RT_REFL=window.RT_REFL||{};
 function run(){if(document.getElementById('rtest'))return;const keepS=S,keepG=G,out=[];
  const box=document.createElement('div');box.id='rtest';box.style.cssText='position:fixed;inset:0;z-index:99999;overflow:auto;background:#f4f2ee;color:#111;font:13px/1.4 -apple-system,system-ui,sans-serif;padding:16px 16px 60px';
  box.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:16px">Renderer check</b><button type="button" id="rtClose" style="font:inherit;padding:6px 14px;border-radius:999px;border:1px solid #111;background:#fff">Close</button></div><div id="rtSum" style="margin:8px 0 12px">Running…</div><div id="rtPics" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px"></div><pre id="rtTab" style="white-space:pre-wrap;font:11px/1.35 ui-monospace,Menlo,monospace;margin-top:14px"></pre>';
  document.body.appendChild(box);box.querySelector('#rtClose').onclick=()=>{box.remove();try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}};
  const cf=(()=>{try{const c=document.createElement('canvas');c.width=c.height=5;const q=c.getContext('2d');q.fillStyle='#000';q.fillRect(0,0,5,5);q.filter='blur(1px)';q.fillStyle='#fff';q.fillRect(2,2,1,1);return q.getImageData(1,2,1,1).data[0]>0}catch(e){return false}})();
  const keys=Object.keys(PRESETS),dpr0=Math.min(3,window.devicePixelRatio||1),SW=Math.max(200,Math.round((document.getElementById('cv')||{}).clientWidth||390)),SH=Math.max(200,Math.round((document.getElementById('cv')||{}).clientHeight||520));
  /* reference making only (desktop Chrome): the old renderer is recorded the way WebKit draws it, with the canvas filter ignored */
  const noF=on=>{const P=CanvasRenderingContext2D.prototype;if(on){noF.d=Object.getOwnPropertyDescriptor(P,'filter');Object.defineProperty(P,'filter',{get(){return 'none'},set(v){},configurable:true})}else if(noF.d)Object.defineProperty(P,'filter',noF.d)};
  const rend=(k,rv,W,H,sc,ov)=>{if(window.RT_MAKE&&rv!==RVER){noF(1);try{return rend0(k,rv,W,H,sc,ov)}finally{noF(0)}}return rend0(k,rv,W,H,sc,ov)};
  const rend0=(k,rv,W,H,sc,ov)=>{const A=presetApply(k,JSON.parse(JSON.stringify(keepS)));const P=PRESETS[k];A.kind=P.kind||'glyphs';A.mono=!!P.mono;A.seed='5dcec8';A.rver=rv;Object.assign(A,ov||{});S=A;
   const c=document.createElement('canvas');c.width=Math.round(W*sc);c.height=Math.round(H*sc);const x=c.getContext('2d');const t0=performance.now();try{G=compute(W,H,0);draw(x,W,H,sc);x.getImageData(0,0,1,1)}catch(e){out.push(k+' error '+e)}const ms=performance.now()-t0;S=keepS;G=keepG;return{c,ms}};
  /* 16x12 block average of the raw pixels (no drawImage scaling, so both engines average the same way) */
  const small=c=>{const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,o=new Float64Array(16*12*3),n=new Float64Array(16*12);
   for(let y=0;y<h;y++){const by=Math.min(11,(y*12/h)|0);for(let x=0;x<w;x++){const bx=Math.min(15,(x*16/w)|0),b=by*16+bx,i=(y*w+x)*4;o[b*3]+=d[i];o[b*3+1]+=d[i+1];o[b*3+2]+=d[i+2];n[b]++}}
   const r=new Uint8Array(16*12*3);for(let b=0;b<192;b++)for(let c=0;c<3;c++)r[b*3+c]=Math.round(o[b*3+c]/n[b]);return r};
  const dec=b64=>{const s=atob(b64),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a};
  let i=0;const rows=[],diffs=[],extra=[],dN=[],dL=[];const pics=new Set(['bx5','score0','aur1','city0','chart1','fs0','cont0','babel']);
  const step=()=>{if(i>=keys.length){fin();return}const k=keys[i++];
   const n=rend(k,RVER,400,300,2),sm=small(n.c),l=rend(k,'2026-12-13.flair',400,300,2),sl=small(l.c);
   if(window.RT_MAKE){const e=a=>{let b='';for(const v of a)b+=String.fromCharCode(v);return btoa(b)};(window.RT_OUT=window.RT_OUT||{})[k]=e(sm);(window.RT_OUTL=window.RT_OUTL||{})[k]=e(sl)}
   const md=(a,b)=>{let t=0;for(let q=0;q<a.length;q++)t+=Math.abs(a[q]-b[q]);return t/a.length};
   let d=null,dl=null,de=null;if(RT_REF[k]&&RT_REFL[k]){const r=dec(RT_REF[k]),rl=dec(RT_REFL[k]);d=md(sm,r);dl=md(sl,rl);
    /* what the correction changes here (new minus old) vs what it changes in Chrome: text and smoothing differences between engines cancel out */
    let t=0;for(let q=0;q<sm.length;q++)t+=Math.abs((sm[q]-sl[q])-(r[q]-rl[q]));de=t/sm.length;diffs.push(de);dN.push(d);dL.push(dl)}
   const tm=rv=>{rend(k,rv,SW,SH,dpr0);return rend(k,rv,SW,SH,dpr0)};const o=tm('2026-12-13.flair'),nn=tm(RVER);extra.push(nn.ms-o.ms);
   rows.push(k.padEnd(10)+' change vs Chrome '+(de==null?'  -  ':de.toFixed(2).padStart(5))+'  (new '+(d==null?'-':d.toFixed(1))+', old '+(dl==null?'-':dl.toFixed(1))+')'+'   old '+String(Math.round(o.ms)).padStart(4)+' ms   new '+String(Math.round(nn.ms)).padStart(4)+' ms');
   if(pics.has(k)){for(const [lab,c] of [['old',o.c],['corrected',nn.c]]){const f=document.createElement('figure');f.style.margin='0';const im=new Image();im.src=c.toDataURL('image/jpeg',.8);im.style.cssText='width:100%;display:block;border-radius:6px';f.appendChild(im);const cap=document.createElement('figcaption');cap.textContent=k+' · '+lab;cap.style.fontSize='11px';f.appendChild(cap);box.querySelector('#rtPics').appendChild(f)}}
   box.querySelector('#rtSum').textContent='Running… '+i+' of '+keys.length;setTimeout(step,0)};
  const med=a=>{const b=[...a].sort((x,y)=>x-y);return b.length?b[b.length>>1]:0};
  const fin=()=>{const bad=diffs.filter(d=>d>3).length;
   box.querySelector('#rtSum').innerHTML='<b>'+(bad?bad+' starting points: the correction changes them differently from Chrome by more than 3/255':'All '+diffs.length+' starting points: the correction changes them the same as in Chrome (within 3/255)')+'</b><br>Change vs Chrome: median '+med(diffs).toFixed(2)+', worst '+Math.max(0,...diffs).toFixed(2)+' (0–255, 16×12 average). Whole picture vs Chrome, for reference: corrected median '+med(dN).toFixed(2)+', old renderer median '+med(dL).toFixed(2)+' (text and smoothing differ between engines).<br>Canvas filter supported here: '+(cf?'yes':'no (WebKit)')+'. Screen '+SW+'×'+SH+' at '+dpr0+'x.<br>Extra time per full render (second of two runs): median '+Math.round(med(extra))+' ms, worst '+Math.round(Math.max(...extra))+' ms. Renderer '+RVER+'.';
   box.querySelector('#rtTab').textContent=rows.join('\n')+(out.length?'\n\n'+out.join('\n'):'')};
  setTimeout(step,50)}
 const go=()=>{if(location.hash==='#rtest')setTimeout(run,800)};addEventListener('hashchange',go);if(document.readyState==='complete')go();else addEventListener('load',go)})();

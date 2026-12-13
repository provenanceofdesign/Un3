/* ===== #rtest: on-device check of the Glow and diffusion correction (renderer 2026-12-13.diffuse).
   Open the app with #rtest at the end of the address (or run location.hash='#rtest'). Nothing runs otherwise.
   For every starting point it renders the corrected look at 400x300 (2x), shrinks it to 16x12 and compares it with the
   same render made in desktop Chrome (RT_REF, filled in at build time). It also times one full-size render with the old
   and the new renderer at this screen's size and pixel density, and shows a few side-by-side pictures. ===== */
(()=>{const RT_REF=window.RT_REF||{};
 function run(){if(document.getElementById('rtest'))return;const keepS=S,keepG=G,out=[];
  const box=document.createElement('div');box.id='rtest';box.style.cssText='position:fixed;inset:0;z-index:99999;overflow:auto;background:#f4f2ee;color:#111;font:13px/1.4 -apple-system,system-ui,sans-serif;padding:16px 16px 60px';
  box.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:16px">Renderer check</b><button type="button" id="rtClose" style="font:inherit;padding:6px 14px;border-radius:999px;border:1px solid #111;background:#fff">Close</button></div><div id="rtSum" style="margin:8px 0 12px">Running…</div><div id="rtPics" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px"></div><pre id="rtTab" style="white-space:pre-wrap;font:11px/1.35 ui-monospace,Menlo,monospace;margin-top:14px"></pre>';
  document.body.appendChild(box);box.querySelector('#rtClose').onclick=()=>{box.remove();try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}};
  const cf=(()=>{try{const c=document.createElement('canvas');c.width=c.height=5;const q=c.getContext('2d');q.fillStyle='#000';q.fillRect(0,0,5,5);q.filter='blur(1px)';q.fillStyle='#fff';q.fillRect(2,2,1,1);return q.getImageData(1,2,1,1).data[0]>0}catch(e){return false}})();
  const keys=Object.keys(PRESETS),dpr0=Math.min(3,window.devicePixelRatio||1),SW=Math.max(200,Math.round((document.getElementById('cv')||{}).clientWidth||390)),SH=Math.max(200,Math.round((document.getElementById('cv')||{}).clientHeight||520));
  const rend=(k,rv,W,H,sc,ov)=>{const A=presetApply(k,JSON.parse(JSON.stringify(keepS)));const P=PRESETS[k];A.kind=P.kind||'glyphs';A.mono=!!P.mono;A.seed='5dcec8';A.rver=rv;Object.assign(A,ov||{});S=A;
   const c=document.createElement('canvas');c.width=Math.round(W*sc);c.height=Math.round(H*sc);const x=c.getContext('2d');const t0=performance.now();try{G=compute(W,H,0);draw(x,W,H,sc);x.getImageData(0,0,1,1)}catch(e){out.push(k+' error '+e)}const ms=performance.now()-t0;S=keepS;G=keepG;return{c,ms}};
  const small=c=>{const t=document.createElement('canvas');t.width=16;t.height=12;const q=t.getContext('2d');q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';
   /* two-step shrink so both engines average the same pixels */let s=c;while(s.width>64){const n=document.createElement('canvas');n.width=Math.round(s.width/2);n.height=Math.round(s.height/2);n.getContext('2d').drawImage(s,0,0,n.width,n.height);s=n}q.drawImage(s,0,0,16,12);return q.getImageData(0,0,16,12).data};
  const dec=b64=>{const s=atob(b64),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a};
  let i=0;const rows=[],diffs=[],extra=[];const pics=new Set(['bx5','score0','aur1','city0','chart1','fs0','cont0','babel']);
  const step=()=>{if(i>=keys.length){fin();return}const k=keys[i++];
   const n=rend(k,RVER,400,300,2),sm=small(n.c);if(window.RT_MAKE){let b='';for(let j=0;j<sm.length;j+=4)b+=String.fromCharCode(sm[j],sm[j+1],sm[j+2]);(window.RT_OUT=window.RT_OUT||{})[k]=btoa(b)}let d=null;if(RT_REF[k]){const r=dec(RT_REF[k]);let s=0,m=0;for(let j=0,q=0;j<sm.length;j+=4,q+=3){for(let c=0;c<3;c++){const v=Math.abs(sm[j+c]-r[q+c]);s+=v;if(v>m)m=v}}d=s/(16*12*3);diffs.push(d)}
   const o=rend(k,'2026-12-13.flair',SW,SH,dpr0),nn=rend(k,RVER,SW,SH,dpr0);extra.push(nn.ms-o.ms);
   rows.push(k.padEnd(10)+' vs Chrome '+(d==null?'  -  ':d.toFixed(2).padStart(5))+'   old '+String(Math.round(o.ms)).padStart(4)+' ms   new '+String(Math.round(nn.ms)).padStart(4)+' ms');
   if(pics.has(k)){for(const [lab,c] of [['old',o.c],['corrected',nn.c]]){const f=document.createElement('figure');f.style.margin='0';const im=new Image();im.src=c.toDataURL('image/jpeg',.8);im.style.cssText='width:100%;display:block;border-radius:6px';f.appendChild(im);const cap=document.createElement('figcaption');cap.textContent=k+' · '+lab;cap.style.fontSize='11px';f.appendChild(cap);box.querySelector('#rtPics').appendChild(f)}}
   box.querySelector('#rtSum').textContent='Running… '+i+' of '+keys.length;setTimeout(step,0)};
  const med=a=>{const b=[...a].sort((x,y)=>x-y);return b.length?b[b.length>>1]:0};
  const fin=()=>{const bad=diffs.filter(d=>d>3).length;
   box.querySelector('#rtSum').innerHTML='<b>'+(bad?bad+' starting points differ from Chrome by more than 3/255':'All '+diffs.length+' starting points match Chrome within 3/255')+'</b><br>Median difference '+med(diffs).toFixed(2)+', worst '+Math.max(0,...diffs).toFixed(2)+' (0–255, 16×12 average).<br>Canvas filter supported here: '+(cf?'yes':'no (WebKit)')+'. Screen '+SW+'×'+SH+' at '+dpr0+'x.<br>Extra time per full render: median '+Math.round(med(extra))+' ms, worst '+Math.round(Math.max(...extra))+' ms. Renderer '+RVER+'.';
   box.querySelector('#rtTab').textContent=rows.join('\n')+(out.length?'\n\n'+out.join('\n'):'')};
  setTimeout(step,50)}
 const go=()=>{if(location.hash==='#rtest')setTimeout(run,800)};addEventListener('hashchange',go);if(document.readyState==='complete')go();else addEventListener('load',go)})();

/* ===== Flair · Surface (v83, Flair build list LEAN step 3): Paper and Grain, whole artwork, seeded from the artwork seed + treatment id,
   sized in artwork units so they look the same at every screen size. 0 = off = identical to before. ===== */
(()=>{for(const k of['fxPaper','fxGrain']){if(!KEEP.includes(k))KEEP.push(k);if(!LOOKK.includes(k))LOOKK.push(k);DV[k]=0;if(S[k]==null)S[k]=0}
 const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const TILE=new Map();
 function grainTile(seed){const k='g'+seed;if(TILE.has(k))return TILE.get(k);const n=384,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),im=x.createImageData(n,n),d=im.data,r=rng(seed);
  for(let i=0;i<d.length;i+=4){const v=128+(r()+r()+r()-1.5)*120;d[i]=d[i+1]=d[i+2]=Math.max(0,Math.min(255,v));d[i+3]=255}x.putImageData(im,0,0);TILE.set(k,c);return c}
 function paperTile(seed){const k='p'+seed;if(TILE.has(k))return TILE.get(k);const n=512,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),r=rng(seed);
  x.fillStyle='rgb(128,128,128)';x.fillRect(0,0,n,n);
  /* cloudy formation: soft blotches, drawn with wrap so the tile repeats without seams */
  for(let i=0;i<70;i++){const px=r()*n,py=r()*n,rad=20+r()*70,v=r()<.5?100:156,a=.05+r()*.07;for(const ox of[-n,0,n])for(const oy of[-n,0,n]){const g=x.createRadialGradient(px+ox,py+oy,0,px+ox,py+oy,rad);g.addColorStop(0,`rgba(${v},${v},${v},${a})`);g.addColorStop(1,`rgba(${v},${v},${v},0)`);x.fillStyle=g;x.fillRect(px+ox-rad,py+oy-rad,rad*2,rad*2)}}
  /* fibres */
  x.lineCap='round';for(let i=0;i<900;i++){const px=r()*n,py=r()*n,L=4+r()*18,a=r()*Math.PI*2,v=r()<.5?80:190;x.strokeStyle=`rgba(${v},${v},${v},${.08+r()*.14})`;x.lineWidth=.5+r()*.8;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+Math.cos(a+.6)*L*.5,py+Math.sin(a+.6)*L*.5,px+Math.cos(a)*L,py+Math.sin(a)*L);x.stroke()}
  /* tooth */
  const im=x.getImageData(0,0,n,n),d=im.data;for(let i=0;i<d.length;i+=4){const q=(r()-.5)*26;d[i]+=q;d[i+1]+=q;d[i+2]+=q}x.putImageData(im,0,0);TILE.set(k,c);return c}
 function layer(ctx,tile,px,alpha,mode,w,h){const p=ctx.createPattern(tile,'repeat');if(!p)return;const sc=px/tile.width;try{p.setTransform(new DOMMatrix([sc,0,0,sc,0,0]))}catch(_){}ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation=mode;ctx.globalAlpha=alpha;ctx.fillStyle=p;ctx.fillRect(0,0,w,h);ctx.restore()}
 window.__flSurf=(x,w,h,key,a)=>{const s=Math.min(w,h)*3,sd=hash(String(S.seed||'')+'|flair');if(key==='fxPaper')layer(x,paperTile(sd^0x51ed),s*.62,.25+.6*a,'overlay',w,h);else layer(x,grainTile(sd^0x3c6e),s*.24,.12+.5*a,'overlay',w,h)};
 const _d=draw;draw=function(ctx,W,H,k){const r=_d.apply(this,arguments);try{const pa=Math.max(0,Math.min(1,+S.fxPaper||0)),gr=Math.max(0,Math.min(1,+S.fxGrain||0));if((pa||gr)&&S.cBg!=='clear'&&!S.fxOff){const w=Math.round(W*(k||1)),h=Math.round(H*(k||1)),s=Math.min(W,H)*(k||1),sd=hash(String(S.seed||'')+'|flair');
   if(pa)layer(ctx,paperTile(sd^0x51ed),s*.62,.25+.6*pa,'overlay',w,h);if(gr)layer(ctx,grainTile(sd^0x3c6e),s*.24,.12+.5*gr,'overlay',w,h)}}catch(e){console.warn(e)}return r};
})();

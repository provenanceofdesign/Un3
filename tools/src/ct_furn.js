/* ===== Contours: Summits and Map furniture =====
   Rin 12-14 06:44 UTC approved the Contours expansion (picks A-G): D a Features row with Trails and Summits;
   F a frame that is part of the artwork, off by default. Rin 12-14 16:49 UTC (round 2) and 18:00 UTC (D2): Marks
   holds Map furniture; numbers stay consistent with the contour lines; representation never changes the terrain.
   Both default to off, so every existing piece renders exactly as before.
   ctSum: how many summits (0 = none). ctFurn: any of frame, coords, grid, compass, scale. */
(()=>{
 const TAU=Math.PI*2,nice=v=>{const p=Math.pow(10,Math.floor(Math.log10(Math.max(v,1e-6)))),q=v/p;return(q<1.5?1:q<3.5?2:q<7.5?5:10)*p};
 /* Summits: real local high points of the drawn terrain, with spot heights in the same numbers the contour labels use. */
 window.CT_SUM=(x,L)=>{const n=Math.max(0,Math.round(+S.ctSum||0));if(!n)return;const{V,gx,gy,st,HS,UW,lv,W,H,BL,ink}=L,gw=gx+1,M=Math.sqrt(W*H),R=Math.max(3,Math.round(M*.07/st)),edge=Math.max(2,Math.round(M*.035/st)),step=20*Math.max(1,Math.round(12/lv)),C=[],FU=Array.isArray(S.ctFurn)?S.ctFurn:[],fr=FU.includes('frame')||FU.includes('coords')?Math.min(W,H)*.05:0,pad=M*.05,
   /* keep summits clear of the frame, the compass and the scale bar */
   blocked=(px,py)=>px<fr+pad||py<fr+pad*.7||px>W-fr-pad||py>H-fr-pad*.7||FU.includes('compass')&&px>W-fr-M/16*3.2&&py<fr+M/16*3.4||FU.includes('scale')&&py>H-fr-M*.11&&px<W*.75;
  for(let j=edge;j<=gy-edge;j++)for(let i=edge;i<=gx-edge;i++){const v=V[j*gw+i];if(HS>=0&&v<HS)continue;let top=true;for(let b=-R;b<=R&&top;b+=1)for(let a=-R;a<=R;a+=1){if(!a&&!b)continue;const jj=j+b,ii=i+a;if(jj<0||ii<0||jj>gy||ii>gx)continue;const w=V[jj*gw+ii];if(w>v||(w===v&&(b<0||(b===0&&a<0)))){top=false;break}}if(top&&!UW(i*st,j*st)&&!blocked(i*st,j*st))C.push([i*st,j*st,v])}
  C.sort((a,b)=>b[2]-a[2]);const pick=[],sep=M*.12;for(const c of C){if(pick.length>=n)break;if(pick.some(p=>Math.hypot(p[0]-c[0],p[1]-c[1])<sep))continue;pick.push(c)}
  if(!pick.length)return;const fs=Math.max(9,M/62),tr=fs*.5;x.save();x.font=`600 ${fs}px "JetBrains Mono"`;x.textBaseline='middle';x.fillStyle=ink;
  for(const [px,py,v] of pick){x.beginPath();x.moveTo(px,py-tr);x.lineTo(px+tr*.92,py+tr*.62);x.lineTo(px-tr*.92,py+tr*.62);x.closePath();x.fill();const e=Math.max(1,Math.round((v-BL)*lv/.7*step)),right=px>W*.8;x.textAlign=right?'right':'left';x.fillText(String(e),px+(right?-tr*1.5:tr*1.5),py+tr*.1)}
  x.restore()};
 /* Map furniture: drawn last, over the whole map, as part of the artwork (never an interface overlay). */
 const furn=(x,W,H,L)=>{const F=Array.isArray(S.ctFurn)?S.ctFurn:[];if(!F.length)return;const has=k=>F.includes(k),M=Math.sqrt(W*H),ink=L.ink,bg=PALE().bg,bw=L.bw,sid=L.sid,frame=has('frame')||has('coords'),fr=frame?Math.min(W,H)*.05:0,gs=(Math.min(W,H)-2*fr)/4;
  x.save();x.strokeStyle=ink;x.fillStyle=ink;
  if(has('grid')){x.lineWidth=Math.max(.6,bw*.8);x.globalAlpha=.8;x.beginPath();const c=Math.max(3,M/90);for(let px=fr+gs;px<W-fr-gs*.2;px+=gs)for(let py=fr+gs;py<H-fr-gs*.2;py+=gs){x.moveTo(px-c,py);x.lineTo(px+c,py);x.moveTo(px,py-c);x.lineTo(px,py+c)}x.stroke();x.globalAlpha=1}
  if(frame){const m=fr;x.fillStyle=bg;x.fillRect(0,0,W,m);x.fillRect(0,H-m,W,m);x.fillRect(0,0,m,H);x.fillRect(W-m,0,m,H);x.fillStyle=ink;x.lineWidth=Math.max(1,bw*1.2);x.strokeRect(m,m,W-2*m,H-2*m);
   if(has('coords')){const fs=Math.max(7,Math.min(W,H)*.019);x.lineWidth=Math.max(.8,bw);x.font=`500 ${fs}px "JetBrains Mono"`;x.textAlign='center';x.textBaseline='middle';const lat0=10+((hr(sid,1,9)*60)|0),lon0=10+((hr(sid,2,9)*150)|0),stp=5;let q=0;
    for(let px=m+gs;px<W-m-gs*.2;px+=gs){q++;x.beginPath();x.moveTo(px,m);x.lineTo(px,m+fs*.6);x.moveTo(px,H-m);x.lineTo(px,H-m-fs*.6);x.stroke();x.fillText(`${lon0}°${String(q*stp).padStart(2,'0')}′`,px,m*.5)}q=0;
    for(let py=m+gs;py<H-m-gs*.2;py+=gs){q++;x.beginPath();x.moveTo(m,py);x.lineTo(m+fs*.6,py);x.moveTo(W-m,py);x.lineTo(W-m-fs*.6,py);x.stroke();x.save();x.translate(m*.5,py);x.rotate(-Math.PI/2);x.fillText(`${lat0}°${String(60-q*stp).padStart(2,'0')}′`,0,0);x.restore()}}}
  if(has('compass')){const s=M/16,cx=W-fr-s*1.4,cy=fr+s*1.7;x.lineWidth=Math.max(.8,bw);x.beginPath();x.moveTo(cx,cy-s);x.lineTo(cx+s*.3,cy+s*.5);x.lineTo(cx,cy+s*.25);x.closePath();x.fill();x.beginPath();x.moveTo(cx,cy-s);x.lineTo(cx-s*.3,cy+s*.5);x.lineTo(cx,cy+s*.25);x.closePath();x.stroke();x.font=`700 ${s*.5}px "JetBrains Mono"`;x.textAlign='center';x.textBaseline='middle';x.fillText('N',cx,cy-s*1.45)}
  if(has('scale')){const km=Math.max(2,Math.round(48/((L.o.sc*.9+1)/3.16))),pxkm=(W-2*fr)/km,seg=nice(km/5),fs=Math.max(7,M/72),bx=fr+M*.04,by=H-fr-M*.05,h=fs*.45;x.lineWidth=Math.max(.6,bw*.8);
   for(let k=0;k<3;k++){const xx=bx+k*seg*pxkm;k%2?x.strokeRect(xx,by,seg*pxkm,h):x.fillRect(xx,by,seg*pxkm,h)}x.strokeRect(bx,by,3*seg*pxkm,h);x.font=`500 ${fs}px "JetBrains Mono"`;x.textAlign='center';x.textBaseline='bottom';for(let k=0;k<=3;k++)x.fillText(String(k*seg)+(k===3?' km':''),bx+k*seg*pxkm,by-fs*.2)}
  x.restore()};
 const base=KDRAW.contours;KDRAW.contours=function(x,W,H,r,C,o){window.__ctL=null;const out=base.apply(this,arguments);const L=window.__ctL;if(L)try{furn(x,W,H,L)}catch(e){console.warn('map furniture',e)}return out};
})();
/* ===== Contours Relief (Rin 12-14 round 2 step 3 + D2 "Marks = Lines/Relief/Water/Symbols/Map furniture"):
   Surface (ctTint: Elevation bands / Paper stack) and Depiction (ctRelief: Shaded relief / Stipple) are separate,
   so a tint and a depiction combine, two tints or two depictions don't. Water (ctDepth: Depth bands) darkens with depth.
   Reads the same height grid the contour lines use, so it never moves terrain, rivers or lakes. Off by default. ===== */
window.CT_REL=function(x,L){const {V,gx,gy,st,HS,UW,lv,lu,ink,sid,W,H,gI}=L;const PT=S.ctTC==='palette'&&S.ctTint&&S.ctTint!=='none'&&!S.mono,TI=S.ctTint||'none',RE=S.ctRelief||'none',DP=S.ctDepth||'flat';
 const rgb=q=>{q=String(q);if(q[0]==='#'){const h=q.length===4?q.replace(/#(.)(.)(.)/,'#$1$1$2$2$3$3'):q;return[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))}return q.match(/[\d.]+/g).slice(0,3).map(Number)};
 const bg=rgb(PALE().bg),ik=rgb(ink),light=(bg[0]*.3+bg[1]*.59+bg[2]*.11)>128;
 const base=HS>=0?HS:.15,step=.7/lv,band=v=>Math.max(0,Math.floor((v-base)/step)),nb=Math.max(1,Math.ceil((1-base)/step));
 /* Palette (12-25): the surface takes the palette's own colours, one per height band, instead of a wash of the line colour. Drawn at full detail, half while dragging. */
 const PS=PT?PALE().s.map(rgb):null,mix=(a,b,t)=>a.map((c0,q)=>c0+(b[q]-c0)*t),band2=t=>{const u=Math.max(0,Math.min(.9999,t))*(PS.length-1),i=u|0;return mix(PS[i],PS[Math.min(PS.length-1,i+1)],u-i)},LND=PT?Array.from({length:nb+1},(_,b)=>band2(HS>=0?.2+.8*(b+.5)/nb:(b+.35)/nb)):null,WTR=PT?Array.from({length:12},(_,b)=>mix(bg,PS[0],Math.min(1,.3+.12*b))):null;
 const k=PT&&!window.UW_SCRUB?1:2,w=Math.ceil(W/k),h=Math.ceil(H/k),c=document.createElement('canvas');c.width=w;c.height=h;const cx=c.getContext('2d'),img=cx.createImageData(w,h),d=img.data;
 const e=st*1.2,M=Math.sqrt(W*H),z=M*.9;
 const shadeAt=(px,py)=>{const a=gI(V,px+e,py)-gI(V,px-e,py),b=gI(V,px,py+e)-gI(V,px,py-e),nx=-a/(2*e)*z*.12,ny=-b/(2*e)*z*.12,l=Math.hypot(nx,ny,1);return(nx*-.6+ny*-.6+.55)/l/Math.hypot(.6,.6,.55)};
 const sx=-st*1.6,sy=-st*1.9;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const px=(i+.5)*k,py=(j+.5)*k,v=gI(V,px,py),q=(j*w+i)*4;let a=0,col=ik;
  if(PT){if(UW(px,py)){const b=DP==='bands'&&HS>=0&&v<HS?Math.min(11,Math.floor((HS-v)/step)):0;col=WTR[b]}
   else{/* edges are blended over one pixel, so bands stay crisp without steps */const u=Math.max(0,(v-base)/step),b=Math.min(nb-1,Math.floor(u)),aw=Math.max(1e-3,Math.hypot(gI(V,px+k,py)-v,gI(V,px,py+k)-v)/step);col=mix(LND[b],LND[b+1],Math.max(0,Math.min(1,(u-b-1)/aw+1)));if(TI==='stack'){const sh=Math.max(0,Math.min(1,((gI(V,px+sx,py+sy)-base)/step-b-1)/aw))*Math.max(0,Math.min(1,(b+1-u)/aw));if(sh)col=mix(col,[0,0,0],.26*sh)}
    if(RE==='shade'){const s=shadeAt(px,py);col=s<.62?mix(col,[0,0,0],(.62-s)/.62*.55):mix(col,[255,255,255],Math.min(.3,(s-.62)*.6))}}
   d[q]=col[0];d[q+1]=col[1];d[q+2]=col[2];d[q+3]=255;continue}
  if(UW(px,py)){if(DP==='bands'&&HS>=0&&v<HS){const b=Math.floor((HS-v)/step);a=Math.min(.42,.07*b);}}
  else{if(TI==='bands'){const b=band(v);a=.05+.32*b/nb;col=light?ik:bg.map((c0,t)=>c0+(255-c0)*.5)}
   else if(TI==='stack'){const b=band(v),b2=band(gI(V,px+sx,py+sy));a=.04+.22*b/nb;if(b2>b)a+=.16;col=ik}
   if(RE==='shade'){const s=shadeAt(px,py);if(s<.62){const t=(.62-s)/.62*.5;col=a?col.map((c0,t2)=>c0*(1-t)+ik[t2]*t):ik;a=Math.max(a,0)+t*(1-a)}else if(!a){a=Math.min(.25,(s-.62)*.5);col=light?[255,255,255]:bg.map(c0=>c0+(255-c0)*.4)}}}
  d[q]=col[0];d[q+1]=col[1];d[q+2]=col[2];d[q+3]=Math.round(Math.min(1,a)*255)}
 cx.putImageData(img,0,0);x.save();x.imageSmoothingEnabled=true;x.drawImage(c,0,0,W,H);x.restore();
 if(RE==='stipple'){const cs=Math.max(2.2,M/230),rd=Math.max(.45,M/1100);x.save();x.fillStyle=ink;x.beginPath();
  for(let py=cs/2;py<H;py+=cs)for(let px=cs/2;px<W;px+=cs){const ii=Math.round(px/cs),jj=Math.round(py/cs),r1=hr(sid,ii*7919+jj,61),r2=hr(sid,ii*7919+jj,62),qx=px+(r1-.5)*cs*.8,qy=py+(r2-.5)*cs*.8;if(UW(qx,qy))continue;
   const s=shadeAt(qx,qy),dark=.04+Math.max(0,Math.min(1,(.56-s)*3.2))*.9;if(hr(sid,ii*7919+jj,63)>dark)continue;x.moveTo(qx+rd,qy);x.arc(qx,qy,rd,0,6.2832)}x.fill();x.restore()}};

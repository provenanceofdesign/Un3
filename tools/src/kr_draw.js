/* ===== Diagram node arrangements (six mediums pass 12-12). Structure (which nodes exist, where, which connect, which way)
   comes only from its own seed stream (hr on sid, salt 'dgS'); appearance controls (connection style, arrowheads, nodes,
   hatching, bend, type) never change it. Lanes (today's diagram) stays in the base renderer. ===== */
function dgGraphV1(x,W,H,r,C,o,E){
 const TAU=Math.PI*2,sid=o.sid,SS=(i,q)=>hr(sid^0x6d2b79f5,i*31+7,q),LAY=S.dgLay,DIR=S.dgDir||'up',NS=S.dgNode||'dots';
 const NN=Math.max(3,Math.min(24,Math.round(S.dgNodes==null?9:+S.dgNodes))),{L,fs,cs,HD,AR,HT,NG,DM,NA}=E;
 const lw0=x.lineWidth,mL=W*.1,mR=W*.1,mT=H*.1,mB=DM==='none'?H*.1:H*.24,X0=mL,X1=W-mR,Y0=mT,Y1=H-mB,RW=X1-X0,RH=Y1-Y0,cx=(X0+X1)/2,cy=(Y0+Y1)/2;
 /* ---- structure ---- */
 const N=[],Ed=[],has=new Set(),add=(a,b)=>{if(a===b)return false;const k=a<b?a+'-'+b:b+'-'+a;if(has.has(k))return false;has.add(k);Ed.push([a,b]);return true};
 if(LAY==='radial'){N.push([cx,cy]);const n1=Math.min(NN-1,7),n2=NN-1-n1,R1=Math.min(RW,RH)*(n2?.24:.4),R2=Math.min(RW,RH)*.47,a0=SS(1,1)*TAU;
  for(let i=0;i<n1;i++){const a=a0+i/n1*TAU;N.push([cx+Math.cos(a)*R1*(RW>RH?1.25:1),cy+Math.sin(a)*R1])}
  for(let i=0;i<n2;i++){const a=a0+(i+.5)/n2*TAU+(SS(i,2)-.5)*.2;N.push([cx+Math.cos(a)*R2*(RW>RH?1.25:1),cy+Math.sin(a)*R2])}
  for(let i=1;i<=n1;i++)add(0,i);for(let i=0;i<n2;i++){const p=N[1+n1+i];let b=1,bd=1e9;for(let j=1;j<=n1;j++){const d=Math.hypot(N[j][0]-p[0],N[j][1]-p[1]);if(d<bd){bd=d;b=j}}add(b,1+n1+i)}
  const extra=[];for(let i=1;i<=n1;i++)extra.push([i,i%n1+1]);for(let i=0;i<n2;i++)extra.push([1+n1+i,1+n1+(i+1)%n2]);extra.sort((a,b)=>SS(a[0]*41+a[1],3)-SS(b[0]*41+b[1],3));
  const want=Math.max(0,NA-Ed.length);for(let i=0;i<extra.length&&i<want;i++)add(...extra[i])}
 else if(LAY==='tree'){const br=SS(2,1)<.5?2:3,lev=[0],kids=[...Array(NN)].map(()=>[]);for(let i=1;i<NN;i++){const p=Math.floor((i-1)/br);lev[i]=lev[p]+1;kids[p].push(i)}const D=Math.max(...lev),X=[];let slot=0;
  const place=i=>{if(!kids[i].length){X[i]=slot++;return}kids[i].forEach(place);X[i]=(X[kids[i][0]]+X[kids[i][kids[i].length-1]])/2};place(0);const ns=Math.max(1,slot);
  for(let i=0;i<NN;i++)N.push([X0+RW*(X[i]+.5)/ns,Y0+RH*(D?lev[i]/D:.5)-(ns>6&&!kids[i].length&&X[i]%2?RH/(D||1)*.32:0)]);
  for(let i=1;i<NN;i++)add(Math.floor((i-1)/br),i)}
 else{/* network: spaced random positions, links between near neighbours */
  const md=Math.sqrt(RW*RH/NN)*.62;for(let i=0;i<NN;i++){let best=null,bd=-1;for(let t=0;t<24;t++){const p=[X0+SS(i*24+t,5)*RW,Y0+SS(i*24+t,6)*RH];let d=1e9;for(const q of N)d=Math.min(d,Math.hypot(q[0]-p[0],q[1]-p[1]));if(d>=md){best=p;break}if(d>bd){bd=d;best=p}}N.push(best)}
  const pr=[];for(let i=0;i<NN;i++)for(let j=i+1;j<NN;j++)pr.push([Math.hypot(N[i][0]-N[j][0],N[i][1]-N[j][1])*(.85+.3*SS(i*41+j,7)),i,j]);pr.sort((a,b)=>a[0]-b[0]);
  const deg=new Array(NN).fill(0);/* first make sure every node has a link, then add more by distance */
  for(const [,i,j] of pr){if(Ed.length>=NA)break;if(deg[i]&&deg[j])continue;if(add(i,j)){deg[i]++;deg[j]++}}
  for(const [,i,j] of pr){if(Ed.length>=NA)break;if(deg[i]>4||deg[j]>4)continue;if(add(i,j)){deg[i]++;deg[j]++}}}
 /* direction (structure): which way each connection points */
 const gx=N.reduce((s,p)=>s+p[0],0)/N.length,gy=N.reduce((s,p)=>s+p[1],0)/N.length;
 const E2=Ed.map(([a,b],k)=>{const A=N[a],B=N[b];let f=true;
  if(DIR==='forward')f=A[0]<B[0]||(A[0]===B[0]&&A[1]<B[1]);else if(DIR==='up')f=A[1]>B[1]||(A[1]===B[1]&&A[0]<B[0]);else if(DIR==='mixed')f=SS(a*53+b,8)<.5;
  else{const cr=(A[0]-gx)*(B[1]-A[1])-(A[1]-gy)*(B[0]-A[0]);f=cr>0}return f?[a,b,k]:[b,a,k]});
 /* ---- appearance ---- */
 const words=LX().D,wid=hash(S.seed+'|w'+(S.wseed||0)),pick=lexPick(words,NN+3,wid),side=ownList(S.dgSide),bot=ownList(S.dgBot),NAMES=N.map((_,i)=>cs(side[i]||pick[i%pick.length]||''));
 const nr=NS==='dots'?Math.max(3,L*.42):0,BX=N.map((p,i)=>{if(NS==='dots')return null;const tw=x.measureText(NAMES[i]).width,pw=NS==='boxes'?fs*.9:fs*.3,ph=NS==='boxes'?fs*.75:fs*.35;return[p[0]-tw/2-pw,p[1]-fs*.5-ph,tw+pw*2,fs+ph*2]});
 const clipEnd=(i,ax,ay)=>{const p=N[i];if(NS==='dots'){const d=Math.hypot(ax-p[0],ay-p[1])||1,k=(nr+L*.25)/d;return[p[0]+(ax-p[0])*k,p[1]+(ay-p[1])*k]}const b=BX[i],hw=b[2]/2+L*.2,hh=b[3]/2+L*.2,dx=ax-p[0],dy=ay-p[1],k=Math.min(Math.abs(dx)>1e-6?hw/Math.abs(dx):1e9,Math.abs(dy)>1e-6?hh/Math.abs(dy):1e9,1);return[p[0]+dx*k,p[1]+dy*k]};
 /* guide lines (annotation) */
 x.strokeStyle=C.cols[1]||C.mid;x.lineWidth=Math.max(1,lw0*.8);x.setLineDash([4,3]);for(let i=1;i<=NG;i++){const yy=Y0+RH*i/(NG+1);x.beginPath();x.moveTo(W*.04,yy);x.lineTo(W*.96,yy);x.globalAlpha=.55;x.stroke()}x.setLineDash([]);x.globalAlpha=1;x.lineWidth=lw0;
 const head=(x2,y2,a,col)=>{x.fillStyle=col;x.strokeStyle=col;const hl=L*.6;if(HD==='filled'){x.beginPath();x.moveTo(x2,y2);x.lineTo(x2-hl*Math.cos(a-.4),y2-hl*Math.sin(a-.4));x.lineTo(x2-hl*Math.cos(a+.4),y2-hl*Math.sin(a+.4));x.fill()}else if(HD==='open'){x.beginPath();x.moveTo(x2-hl*Math.cos(a-.5),y2-hl*Math.sin(a-.5));x.lineTo(x2,y2);x.lineTo(x2-hl*Math.cos(a+.5),y2-hl*Math.sin(a+.5));x.stroke()}else if(HD==='dot'){x.beginPath();x.arc(x2,y2,L*.22,0,TAU);x.fill()}};
 const bend=.08+Math.min(2,o.w)*.3;
 E2.forEach(([a,b,k],ii)=>{const A=N[a],B=N[b],col=SS(k,9)<.65?C.ink:C.acc,sd=SS(k,10)<.5?1:-1,sw=o.sw?o.sw*.25*Math.sin(o.ph+ii*.7):0;
  const len=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/len,ny=(B[0]-A[0])/len,bk=(AR==='loop'?2.2:1)*(bend+sw)*sd,mx=(A[0]+B[0])/2+nx*len*bk,my=(A[1]+B[1])/2+ny*len*bk;
  x.strokeStyle=col;x.lineWidth=lw0;if(o.live){x.setLineDash([L*.8,L*.55]);x.lineDashOffset=-o.t*L*.9}x.beginPath();let p0,p1,an;
  if(AR==='straight'){p0=clipEnd(a,B[0],B[1]);p1=clipEnd(b,A[0],A[1]);x.moveTo(...p0);x.lineTo(...p1);an=Math.atan2(p1[1]-p0[1],p1[0]-p0[0])}
  else if(AR==='elbow'){const hz=Math.abs(B[0]-A[0])>=Math.abs(B[1]-A[1]),t=.5+(SS(k,11)-.5)*.5*Math.min(1,bend*2);if(hz){const ex=A[0]+(B[0]-A[0])*t;p0=clipEnd(a,ex,A[1]);p1=clipEnd(b,ex,B[1]);x.moveTo(...p0);x.lineTo(ex,p0[1]);x.lineTo(ex,p1[1]);x.lineTo(...p1);an=p1[0]>=ex?0:Math.PI}else{const ey=A[1]+(B[1]-A[1])*t;p0=clipEnd(a,A[0],ey);p1=clipEnd(b,B[0],ey);x.moveTo(...p0);x.lineTo(p0[0],ey);x.lineTo(p1[0],ey);x.lineTo(...p1);an=p1[1]>=ey?Math.PI/2:-Math.PI/2}}
  else{p0=clipEnd(a,mx,my);p1=clipEnd(b,mx,my);x.moveTo(...p0);x.quadraticCurveTo(mx,my,...p1);an=Math.atan2(p1[1]-my,p1[0]-mx)}
  x.stroke();x.setLineDash([]);head(p1[0],p1[1],an,col)});
 /* nodes */
 const hatch=(bx,by,bw,bh)=>{if(HT==='none')return;const hs=Math.max(3,W/(14+o.sc*16));x.save();x.beginPath();x.rect(bx,by,bw,bh);x.clip();x.strokeStyle=C.cols[1]||C.mid;x.fillStyle=x.strokeStyle;x.lineWidth=Math.max(1,lw0*.8);
  if(HT==='dots'){const rr=Math.max(.8,lw0*.9);for(let py=by+hs/2;py<by+bh;py+=hs)for(let px=bx+hs/2;px<bx+bw;px+=hs){x.beginPath();x.arc(px,py,rr,0,TAU);x.fill()}}
  else{const ln=HT==='vertical'?0:bh*.6;for(let px=bx-ln-hs;px<bx+bw+hs;px+=hs){x.beginPath();x.moveTo(px,by);x.lineTo(px+ln,by+bh);x.stroke();if(HT==='cross'){x.beginPath();x.moveTo(px+ln,by);x.lineTo(px,by+bh);x.stroke()}}}x.restore()};
 const bg=PALE().bg;x.textBaseline='middle';
 N.forEach((p,i)=>{const hi=o.hl&&hr(sid,i,55)<.35*o.hk,col=hi?C.acc:C.ink;
  if(NS==='dots'){x.beginPath();x.arc(p[0],p[1],nr,0,TAU);x.fillStyle=col;x.fill();x.fillStyle=C.ink;x.textAlign='left';x.fillText(NAMES[i],p[0]+nr+fs*.45,p[1]-nr-fs*.2);return}
  const b=BX[i];x.fillStyle=bg;x.fillRect(b[0],b[1],b[2],b[3]);if(NS==='boxes'){hatch(b[0],b[1],b[2],b[3]);x.fillStyle=bg;const tw=x.measureText(NAMES[i]).width;x.fillRect(p[0]-tw/2-fs*.15,p[1]-fs*.6,tw+fs*.3,fs*1.2);x.strokeStyle=col;x.lineWidth=lw0;x.strokeRect(b[0],b[1],b[2],b[3])}
  x.fillStyle=col;x.textAlign='center';x.fillText(NAMES[i],p[0],p[1]);if(NS==='labels'){x.fillRect(p[0]-b[2]/2+fs*.3,p[1]+fs*.62,b[2]-fs*.6,Math.max(1,lw0*.7))}});
 x.textBaseline='alphabetic';
 /* measuring lines (annotation) */
 if(DM!=='none'){const BL=[bot[0]||pick[NN%pick.length],bot[1]||pick[(NN+1)%pick.length],bot[2]||pick[(NN+2)%pick.length]].map(cs),xs=N.map(p=>p[0]),a0=Math.min(...xs),a1=Math.max(...xs),sp=a0+(a1-a0)*(.3+SS(3,12)*.3),yb=Y1+H*.07;
  const dim=(x1,x2,y,t)=>{x.strokeStyle=C.ink;x.lineWidth=lw0;x.beginPath();x.moveTo(x1,y);x.lineTo(x2,y);x.moveTo(x1,y-L*.35);x.lineTo(x1,y+L*.35);x.moveTo(x2,y-L*.35);x.lineTo(x2,y+L*.35);x.stroke();x.fillStyle=C.ink;x.textAlign='center';x.fillText(t,(x1+x2)/2,y-L*.5)};
  if(DM==='split'||DM==='both'){dim(a0,sp,yb,BL[0]);dim(sp,a1,yb,BL[1])}if(DM==='total'||DM==='both')dim(a0,a1,yb+(DM==='both'?H*.08:0),BL[2])}
 window.__dgLast={nodes:N.length,edges:E2.map(e=>e[0]+'>'+e[1]).join(' ')}}

/* ===== 12-14 Diagram rendering corrections (Rin approved, renderer version '2026-12-14.dgfix'). Older pieces keep dgGraphV1 / the
   base Lanes code. Same structure stream and the same words as V1; only clearance, placement and containment change:
   - structure (positions used to pick connections, direction) is computed in a frame that ignores Measuring lines, then mapped
     into the frame that is left, so Measuring lines never rewire a Network (approved rule: appearance never changes structure)
   - Tree spaces nodes by their real label width (staggering a crowded row) instead of equal slots, so boxes never run together
   - boxed / label nodes are nudged apart when they collide and the whole drawing is fitted inside the canvas (no clipped words)
   - dot labels pick the free side of their node (labels, dots and connections avoided; first choice is the old upper-right)
   - curves keep their bulge but never leave the canvas; text and arrowheads keep clear of nodes ===== */
window.__dgFix=()=>typeof rverAtLeast==='function'&&rverAtLeast('2026-12-14.dgfix');
window.__dgGraph=function(x,W,H,r,C,o,E){return window.__dgFix()?dgGraphV2(x,W,H,r,C,o,E):dgGraphV1(x,W,H,r,C,o,E)};
function dgQuadFit(p0,c,p2,box){/* shrink the control point toward the chord middle until the quadratic stays inside box [x0,y0,x1,y1] */
 const mx=(p0[0]+p2[0])/2,my=(p0[1]+p2[1])/2;let s=1,q=c;
 const ext=(a,b,d)=>{const den=a-2*b+d;let lo=Math.min(a,d),hi=Math.max(a,d);if(Math.abs(den)>1e-9){const t=(a-b)/den;if(t>0&&t<1){const v=(1-t)*(1-t)*a+2*(1-t)*t*b+t*t*d;lo=Math.min(lo,v);hi=Math.max(hi,v)}}return[lo,hi]};
 for(let i=0;i<40;i++){q=[mx+(c[0]-mx)*s,my+(c[1]-my)*s];const ex=ext(p0[0],q[0],p2[0]),ey=ext(p0[1],q[1],p2[1]);if(ex[0]>=box[0]&&ex[1]<=box[2]&&ey[0]>=box[1]&&ey[1]<=box[3])return q;s*=.88}
 return[mx,my]}
function dgGraphV2(x,W,H,r,C,o,E){
 const TAU=Math.PI*2,sid=o.sid,SS=(i,q)=>hr(sid^0x6d2b79f5,i*31+7,q),LAY=S.dgLay||'lanes',DIR=S.dgDir||'up',NS=S.dgNode||'dots';
 const NN=Math.max(3,Math.min(24,Math.round(S.dgNodes==null?9:+S.dgNodes))),{L,fs,cs,HD,AR,HT,NG,DM,NA}=E;
 const lw0=x.lineWidth,mL=W*.1,mR=W*.1,mT=H*.1,mB=DM==='none'?H*.1:H*.24,X0=mL,X1=W-mR,Y0=mT,Y1=H-mB,RW=X1-X0,RH=Y1-Y0,cx=(X0+X1)/2;
 const RH0=H-mT-H*.1,cy0=Y0+RH0/2,M=Math.min(W,H)*.035;/* structure frame (as if no measuring lines) and the canvas safe margin */
 /* ---- words first (same picks as V1) so spacing can use real label widths ---- */
 const words=LX().D,wid=hash(S.seed+'|w'+(S.wseed||0)),pick=lexPick(words,NN+3,wid),side=ownList(S.dgSide),bot=ownList(S.dgBot),NAMES=[...Array(NN)].map((_,i)=>cs(side[i]||pick[i%pick.length]||''));
 const TW=NAMES.map(t=>x.measureText(t).width),nr=NS==='dots'?Math.max(3,L*.42):0,pw=NS==='boxes'?fs*.9:fs*.3,ph=NS==='boxes'?fs*.75:fs*.35;
 const LN=NAMES.map(t=>[t]),LH=fs*1.15,BW=[],BHn=[],FOOT=[];
 const sizeN=i=>{TW[i]=Math.max(...LN[i].map(t=>x.measureText(t).width));BW[i]=NS==='dots'?0:TW[i]+pw*2;BHn[i]=NS==='dots'?0:fs+(LN[i].length-1)*LH+ph*2;FOOT[i]=NS==='dots'?nr*2+fs*.45+TW[i]:TW[i]+pw*2};
 const wrapN=i=>{const t=NAMES[i];if(LN[i].length>1||t.indexOf(' ')<0)return false;let b=-1,bd=1e9;for(let k=0;k<t.length;k++)if(t[k]===' '&&Math.abs(k-t.length/2)<bd){bd=Math.abs(k-t.length/2);b=k}LN[i]=[t.slice(0,b),t.slice(b+1)];sizeN(i);return true};
 for(let i=0;i<NN;i++)sizeN(i);
 /* ---- structure (V1 rules, in the structure frame) ---- */
 const N=[],Ed=[],has=new Set(),add=(a,b)=>{if(a===b)return false;const k=a<b?a+'-'+b:b+'-'+a;if(has.has(k))return false;has.add(k);Ed.push([a,b]);return true};
 let LEV=null,LANEOF=null,LK=0;const KL=Math.max(1,Math.min(6,Math.round(S.dgLanes==null?3:+S.dgLanes))),LNAME=(LAY==='lanes')?(()=>{const sd=ownList(S.dgSide),p2=lexPick(words,NN+3+8,wid).slice(NN+3);return [...Array(KL)].map((_,i)=>cs(sd[i]||p2[i]||''))})():[],LW0=LNAME.length?Math.max(...LNAME.map(t=>x.measureText(t).width))+fs*1.4:0;const TOFF=new Array(NN).fill(0);
 if(LAY==='radial'){N.push([cx,cy0]);const n1=Math.min(NN-1,7),n2=NN-1-n1,R1=Math.min(RW,RH0)*(n2?.24:.4),R2=Math.min(RW,RH0)*.47,a0=SS(1,1)*TAU;
  for(let i=0;i<n1;i++){const a=a0+i/n1*TAU;N.push([cx+Math.cos(a)*R1*(RW>RH0?1.25:1),cy0+Math.sin(a)*R1])}
  for(let i=0;i<n2;i++){const a=a0+(i+.5)/n2*TAU+(SS(i,2)-.5)*.2;N.push([cx+Math.cos(a)*R2*(RW>RH0?1.25:1),cy0+Math.sin(a)*R2])}
  for(let i=1;i<=n1;i++)add(0,i);for(let i=0;i<n2;i++){const p=N[1+n1+i];let b=1,bd=1e9;for(let j=1;j<=n1;j++){const d=Math.hypot(N[j][0]-p[0],N[j][1]-p[1]);if(d<bd){bd=d;b=j}}add(b,1+n1+i)}
  const extra=[];for(let i=1;i<=n1;i++)extra.push([i,i%n1+1]);for(let i=0;i<n2;i++)extra.push([1+n1+i,1+n1+(i+1)%n2]);extra.sort((a,b)=>SS(a[0]*41+a[1],3)-SS(b[0]*41+b[1],3));
  const want=Math.max(0,NA-Ed.length);for(let i=0;i<extra.length&&i<want;i++)add(...extra[i])}
 else if(LAY==='tree'){const br=SS(2,1)<.5?2:3,lev=[0],kids=[...Array(NN)].map(()=>[]);for(let i=1;i<NN;i++){const p=Math.floor((i-1)/br);lev[i]=lev[p]+1;kids[p].push(i)}const D=Math.max(...lev);LEV=lev;
  const leaves=[];const walk=i=>{if(!kids[i].length){leaves.push(i);return}kids[i].forEach(walk)};walk(0);
  /* preferred x: leaves side by side at their real widths, parents centred over their children (V1 idea, real widths) */
  const gap=fs*1.1,X=[],wl=leaves.map(i=>FOOT[i]);let c0=0;leaves.forEach((i,j)=>{X[i]=c0+wl[j]/2;c0+=wl[j]+gap});const sp0=c0-gap,k0=sp0>RW?RW/sp0:1;leaves.forEach(i=>X[i]=X0+(RW-sp0*k0)/2+X[i]*k0);
  const up=i=>{if(!kids[i].length)return;kids[i].forEach(up);X[i]=(X[kids[i][0]]+X[kids[i][kids[i].length-1]])/2};up(0);
  /* pack each level: keep order, real widths and a gap; a row that is too wide staggers into up to 4 short tiers */
  const A0=M,A1=W-M;
  for(let lv=0;lv<=D;lv++){const ids=[...Array(NN).keys()].filter(i=>lev[i]===lv).sort((a,b)=>X[a]-X[b]),n=ids.length;if(n<2)continue;const w=ids.map(i=>FOOT[i]);
   const pack=t=>{const Q=[];ids.forEach((i,j)=>{let v=X[i];if(j>0)v=Math.max(v,Q[j-1]+(t>1?fs*.6:(w[j-1]+w[j])/2+gap));if(t>1&&j>=t)v=Math.max(v,Q[j-t]+(w[j-t]+w[j])/2+gap);Q[j]=v});return Q};
   const ext=Q=>{let lo=1e9,hi=-1e9;Q.forEach((v,j)=>{lo=Math.min(lo,v-w[j]/2);hi=Math.max(hi,v+w[j]/2)});return[lo,hi]};
   let T=1,P=pack(1);if(ext(P)[1]-ext(P)[0]>A1-A0&&ids.map(wrapN).some(Boolean)){ids.forEach((i,j)=>w[j]=FOOT[i]);P=pack(1)}while(T<3&&n>T&&ext(P)[1]-ext(P)[0]>A1-A0){T++;P=pack(T)}const TO=(NS==='dots'?LH*2.6:Math.max(...ids.map(i=>BHn[i])))+fs*.5;
   const [lo,hi]=ext(P),pl=Math.min(...ids.map(i=>X[i]-FOOT[i]/2)),pr=Math.max(...ids.map(i=>X[i]+FOOT[i]/2)),mid=(lo+hi)/2,k=hi-lo>A1-A0?(A1-A0)/(hi-lo):1,sh=(pl+pr)/2-mid;
   ids.forEach((i,j)=>{X[i]=mid+(P[j]-mid)*k+sh;TOFF[i]=T>1?(j%T)*TO:0});const [l2,h2]=ext(ids.map(i=>X[i])),s2=l2<A0?A0-l2:h2>A1?A1-h2:0;ids.forEach(i=>X[i]+=s2)}
  for(let i=0;i<NN;i++)N.push([X[i],Y0+RH0*(D?lev[i]/D:.5)]);
  for(let i=1;i<NN;i++)add(Math.floor((i-1)/br),i)}
 else if(LAY==='lanes'){/* Lanes (2026-12-14.lanes2): Lanes count bands x stages; nodes take distinct lane/stage cells; links follow proximity, looser along the stage axis */
  const K=KL,CM=Math.max(3,Math.min(9,Math.floor((W-2*M-LW0)/(fs*9)))),Cn=Math.max(2,Math.min(CM,Math.ceil(NN/K)+1)),R=Math.max(1,Math.ceil(NN/(K*Math.max(1,Cn-1)))),lx0=M+LW0+fs*.8,lx1=W-M-fs*2.5;
  const cells=[];for(let l=0;l<K;l++)for(let rr=0;rr<R;rr++)for(let c=0;c<Cn;c++)cells.push([l,c,SS(l*97+c+rr*7919,13),rr]);cells.sort((a,b)=>a[2]-b[2]);
  const used=[];for(let l=0;l<K&&used.length<NN;l++){const c=cells.find(q=>q[0]===l&&!used.includes(q));used.push(c)}for(const c of cells){if(used.length>=NN)break;if(!used.includes(c))used.push(c)}
  used.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);LANEOF=[];LK=K;
  used.forEach(([l,c,,rr],i)=>{LANEOF[i]=l;N.push([lx0+(lx1-lx0)*(c+.5+(SS(i,14)-.5)*.35)/Cn,Y0+RH0*(l+(rr+.5)/R)/K])});LEV=LANEOF;
  const pr=[];for(let i=0;i<NN;i++)for(let j=i+1;j<NN;j++){const dx=Math.abs(N[i][0]-N[j][0]),dy=Math.abs(N[i][1]-N[j][1]);pr.push([Math.hypot(dx*.85,dy)*(.85+.3*SS(i*41+j,7)),i,j])}pr.sort((a,b)=>a[0]-b[0]);
  const deg=new Array(NN).fill(0);for(const [,i,j] of pr){if(Ed.length>=NA)break;if(deg[i]&&deg[j])continue;if(add(i,j)){deg[i]++;deg[j]++}}
  for(const [,i,j] of pr){if(Ed.length>=NA)break;if(deg[i]>4||deg[j]>4)continue;if(add(i,j)){deg[i]++;deg[j]++}}}
 else{const md=Math.sqrt(RW*RH0/NN)*.62;for(let i=0;i<NN;i++){let best=null,bd=-1;for(let t=0;t<24;t++){const p=[X0+SS(i*24+t,5)*RW,Y0+SS(i*24+t,6)*RH0];let d=1e9;for(const q of N)d=Math.min(d,Math.hypot(q[0]-p[0],q[1]-p[1]));if(d>=md){best=p;break}if(d>bd){bd=d;best=p}}N.push(best)}
  const pr=[];for(let i=0;i<NN;i++)for(let j=i+1;j<NN;j++)pr.push([Math.hypot(N[i][0]-N[j][0],N[i][1]-N[j][1])*(.85+.3*SS(i*41+j,7)),i,j]);pr.sort((a,b)=>a[0]-b[0]);
  const deg=new Array(NN).fill(0);
  for(const [,i,j] of pr){if(Ed.length>=NA)break;if(deg[i]&&deg[j])continue;if(add(i,j)){deg[i]++;deg[j]++}}
  for(const [,i,j] of pr){if(Ed.length>=NA)break;if(deg[i]>4||deg[j]>4)continue;if(add(i,j)){deg[i]++;deg[j]++}}}
 const PY=N.map(p=>p[1]);
 /* 2026-12-25.palette: the palette's own colours in three steps of distance; which node and which connection is where stays as it was */
 const K=tnNew()?dgTones(PALE(),S.mono,sid,N.map((_,i)=>Ed.reduce((n,e)=>n+(e[0]===i||e[1]===i),0))):null,nrOf=i=>K?nr*K.size(i):nr,bkC=K?K.C.back:C.cols[1]||C.mid,gdC=K?K.C.guide:C.cols[1]||C.mid;if(K)C={...C,ink:K.C.ink,acc:K.C.acc};const isHi=i=>o.hl&&hr(sid,i,55)<.35*o.hk;
 /* direction (structure, from structure-frame positions) */
 const gx=N.reduce((s,p)=>s+p[0],0)/N.length,gy=N.reduce((s,p)=>s+p[1],0)/N.length;
 const E2=Ed.map(([a,b],k)=>{const A=N[a],B=N[b];let f=true;
  if(DIR==='forward')f=A[0]<B[0]||(A[0]===B[0]&&A[1]<B[1]);else if(DIR==='up')f=A[1]>B[1]||(A[1]===B[1]&&A[0]<B[0]);else if(DIR==='mixed')f=SS(a*53+b,8)<.5;
  else{const cr=(A[0]-gx)*(B[1]-A[1])-(A[1]-gy)*(B[0]-A[0]);f=cr>0}return f?[a,b,k]:[b,a,k]});
 /* ---- placement (appearance only from here: never changes E2) ---- */
 const ky=RH/RH0;N.forEach((p,i)=>{p[1]=Y0+(p[1]-Y0)*ky-TOFF[i]});
 const YB=DM==='none'?H-M:Y1+H*.02;/* bottom of the drawing: above the measuring lines */
 {/* fit the whole drawing inside the canvas */
  const ext=()=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;N.forEach((p,i)=>{const hw=NS==='dots'?nr:BW[i]/2,hh=NS==='dots'?nr:BHn[i]/2;a=Math.min(a,p[0]-hw);b=Math.max(b,p[0]+hw);c=Math.min(c,p[1]-hh-(NS==='dots'?fs*1.2:0));d=Math.max(d,p[1]+hh)});return[a,b,c,d]};
  for(let it=0;it<30;it++){const [a,b,c,d]=ext();let ok=true;
   if(b-a>W-2*M){ok=false;const m=(a+b)/2;N.forEach(p=>{p[0]=m+(p[0]-m)*.96})}else if(a<M||b>W-M){ok=false;const s=a<M?M-a:W-M-b;N.forEach(p=>{p[0]+=s})}
   if(d-c>YB-M){ok=false;const m=(c+d)/2;N.forEach(p=>{p[1]=m+(p[1]-m)*.96})}else if(c<M||d>YB){ok=false;const s=c<M?M-c:YB-d;N.forEach(p=>{p[1]+=s})}
   if(ok)break}}
 const RD=rverAtLeast('2026-12-26.read'),TIED=RD?new Set(E2.map(e=>Math.min(e[0],e[1])*999+Math.max(e[0],e[1]))):null;/* two connected boxes keep room for the arrow between them */
 if(NS!=='dots'){const g0=fs*.55,g1=Math.max(g0,L*1.5);/* nudge colliding boxes apart (Tree: sideways only, levels stay) */
  for(let it=0;it<60;it++){let mv=0;for(let i=0;i<NN;i++)for(let j=i+1;j<NN;j++){const g=RD&&TIED.has(i*999+j)?g1:g0,A=N[i],B=N[j],dx=B[0]-A[0],dy=B[1]-A[1],ox=(BW[i]+BW[j])/2+g-Math.abs(dx),oy=(BHn[i]+BHn[j])/2+g*.6-Math.abs(dy);
   if(ox>0&&oy>0){mv=1;const sx=dx>0||(dx===0&&i<j)?1:-1,sy=dy>0||(dy===0&&i<j)?1:-1;if(LEV||ox<=oy){A[0]-=sx*ox/2;B[0]+=sx*ox/2}else{A[1]-=sy*oy/2;B[1]+=sy*oy/2}}}N.forEach((p,i)=>{p[0]=Math.max(M+BW[i]/2,Math.min(W-M-BW[i]/2,p[0]));p[1]=Math.max(M+BHn[i]/2,Math.min(YB-BHn[i]/2,p[1]))});if(!mv)break}}
 const BX=N.map((p,i)=>NS==='dots'?null:[p[0]-BW[i]/2,p[1]-BHn[i]/2,BW[i],BHn[i]]);
 let PAD=.35,HK=1;const clipEnd=(i,ax,ay)=>{const p=N[i];if(NS==='dots'){const d=Math.hypot(ax-p[0],ay-p[1])||1,k=(nrOf(i)+L*.4)/d;return[p[0]+(ax-p[0])*k,p[1]+(ay-p[1])*k]}const b=BX[i],hw=b[2]/2+L*PAD,hh=b[3]/2+L*PAD,dx=ax-p[0],dy=ay-p[1],k=Math.min(Math.abs(dx)>1e-6?hw/Math.abs(dx):1e9,Math.abs(dy)>1e-6?hh/Math.abs(dy):1e9,1);return[p[0]+dx*k,p[1]+dy*k]};
 /* guide lines (annotation) */
 if(LANEOF){/* lane bands: the structure-frame lane centres mapped through the same transform as the nodes */
  let ka=1,kb=0;{let i0=0,j0=-1;for(let j=1;j<NN;j++)if(Math.abs(PY[j]-PY[i0])>1e-6){j0=j;break}if(j0>0){ka=(N[j0][1]-N[i0][1])/(PY[j0]-PY[i0]);kb=N[i0][1]-ka*PY[i0]}else{const k2=RH/RH0;ka=k2;kb=N[i0][1]-k2*PY[i0]}}
  const cy=[...Array(LK)].map((_,l)=>ka*(Y0+RH0*(l+.5)/LK)+kb),sp=ka*RH0/LK;
  const xs=N.map((p,i)=>p[0]-(BW[i]||nr*2)/2),xe=N.map((p,i)=>p[0]+(BW[i]||nr*2)/2),bx0=Math.max(M+LW0-fs*.3,Math.min(Math.min(...xs)-fs*1.2,M+LW0+fs*.2)),bx1=Math.min(W-M,Math.max(...xe)+fs*1.2),top=cy[0]-sp/2,bot=cy[LK-1]+sp/2;
  if(HT!=='none'){const hs=Math.max(3,W/(14+o.sc*16));x.save();x.strokeStyle=bkC;x.fillStyle=x.strokeStyle;x.lineWidth=Math.max(1,lw0*.8);for(let l=1;l<LK;l+=2){const by=cy[l]-sp/2,bh=sp,bw=bx1-bx0;x.save();x.beginPath();x.rect(bx0,by,bw,bh);x.clip();
   if(HT==='dots'){const rr=Math.max(.8,lw0*.9);for(let py=by+hs/2;py<by+bh;py+=hs)for(let px=bx0+hs/2;px<bx0+bw;px+=hs){x.beginPath();x.arc(px,py,rr,0,TAU);x.fill()}}
   else{const ln=HT==='vertical'?0:bh*.6;for(let px=bx0-ln-hs;px<bx0+bw+hs;px+=hs){x.beginPath();x.moveTo(px,by);x.lineTo(px+ln,by+bh);x.stroke();if(HT==='cross'){x.beginPath();x.moveTo(px+ln,by);x.lineTo(px,by+bh);x.stroke()}}}x.restore()}x.restore()}
  x.strokeStyle=C.ink;x.lineWidth=lw0;for(let l=0;l<=LK;l++){const yy=top+sp*l;x.globalAlpha=(l===0||l===LK)?1:.45;x.beginPath();x.moveTo(M,yy);x.lineTo(bx1,yy);x.stroke()}x.globalAlpha=1;
  x.beginPath();x.moveTo(bx0,top);x.lineTo(bx0,bot);x.stroke();
  x.fillStyle=C.ink;x.textAlign='left';x.textBaseline='middle';for(let l=0;l<LK;l++)x.fillText(LNAME[l],M+fs*.2,cy[l]);x.textBaseline='alphabetic';
  x.strokeStyle=gdC;x.lineWidth=Math.max(1,lw0*.8);x.setLineDash([4,3]);for(let i=1;i<=NG;i++){const xx=bx0+(bx1-bx0)*i/(NG+1);x.beginPath();x.moveTo(xx,top-fs*.6);x.lineTo(xx,bot+fs*.6);x.globalAlpha=.55;x.stroke()}x.setLineDash([]);x.globalAlpha=1;x.lineWidth=lw0}
 else{x.strokeStyle=gdC;x.lineWidth=Math.max(1,lw0*.8);x.setLineDash([4,3]);for(let i=1;i<=NG;i++){const yy=Y0+RH*i/(NG+1);x.beginPath();x.moveTo(W*.04,yy);x.lineTo(W*.96,yy);x.globalAlpha=.55;x.stroke()}x.setLineDash([]);x.globalAlpha=1;x.lineWidth=lw0}
 const head=(x2,y2,a,col)=>{x.fillStyle=col;x.strokeStyle=col;const hl=L*.6*HK;if(HD==='filled'){x.beginPath();x.moveTo(x2,y2);x.lineTo(x2-hl*Math.cos(a-.4),y2-hl*Math.sin(a-.4));x.lineTo(x2-hl*Math.cos(a+.4),y2-hl*Math.sin(a+.4));x.fill()}else if(HD==='open'){x.beginPath();x.moveTo(x2-hl*Math.cos(a-.5),y2-hl*Math.sin(a-.5));x.lineTo(x2,y2);x.lineTo(x2-hl*Math.cos(a+.5),y2-hl*Math.sin(a+.5));x.stroke()}else if(HD==='dot'){x.beginPath();x.arc(x2,y2,L*.22,0,TAU);x.fill()}};
 const bend=.08+Math.min(2,o.w)*.3,CB=[M,M,W-M,H-M],SMP=[],ENDS=[];
 E2.forEach(([a,b,k],ii)=>{const A=N[a],B=N[b],ld=K&&K.lead&&K.lead(a,b),col=K?ld?K.C.ink:K.edge(K.line?K.line(a,b,SS(k,9)):SS(k,9)<.65?K.node(a):K.acc):SS(k,9)<.65?C.ink:C.acc,lwE=K?lw0*K.wide(col)*(ld||a===K.hub||b===K.hub?1.3:K.lead?1.12:1.05):lw0,sd=SS(k,10)<.5?1:-1,sw=o.sw?o.sw*.25*Math.sin(o.ph+ii*.7):0;
  /* 2026-12-26.read: a short connection between boxes keeps its direction. The space either side shrinks first, then the head; boxes that touch show no arrow (it used to come out reversed) */
  PAD=.35;HK=1;if(RD&&NS!=='dots'){const hs=.6*L*(S.dgAh!=null?+S.dgAh:1),ux=B[0]-A[0],uy=B[1]-A[1],ul=Math.hypot(ux,uy)||1,room=()=>{const a0=clipEnd(a,B[0],B[1]),b0=clipEnd(b,A[0],A[1]);return((b0[0]-a0[0])*ux+(b0[1]-a0[1])*uy)/ul};
   if(room()<hs*1.9){PAD=.12;const m=room();if(m<L*.12)return;HK=Math.min(1,Math.max(.4,m/(hs*1.7)))}}
  const len=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/len,ny=(B[0]-A[0])/len,bk=(AR==='loop'?2.2:1)*(bend+sw)*sd;let mx=(A[0]+B[0])/2+nx*len*bk,my=(A[1]+B[1])/2+ny*len*bk;
  x.strokeStyle=col;x.lineWidth=lwE;if(o.live){x.setLineDash([L*.8,L*.55]);x.lineDashOffset=-o.t*L*.9}x.beginPath();let p0,p1,an;const pts=[];
  if(AR==='straight'){p0=clipEnd(a,B[0],B[1]);p1=clipEnd(b,A[0],A[1]);x.moveTo(...p0);x.lineTo(...p1);an=Math.atan2(p1[1]-p0[1],p1[0]-p0[0]);for(let t=0;t<=1;t+=.04)pts.push([p0[0]+(p1[0]-p0[0])*t,p0[1]+(p1[1]-p0[1])*t])}
  else if(AR==='elbow'){const hz=Math.abs(B[0]-A[0])>=Math.abs(B[1]-A[1]),t=.5+(SS(k,11)-.5)*.5*Math.min(1,bend*2);let Q;if(hz){const ex=A[0]+(B[0]-A[0])*t;p0=clipEnd(a,ex,A[1]);p1=clipEnd(b,ex,B[1]);Q=[p0,[ex,p0[1]],[ex,p1[1]],p1];an=p1[0]>=ex?0:Math.PI}else{const ey=A[1]+(B[1]-A[1])*t;p0=clipEnd(a,A[0],ey);p1=clipEnd(b,B[0],ey);Q=[p0,[p0[0],ey],[p1[0],ey],p1];an=p1[1]>=ey?Math.PI/2:-Math.PI/2}
   x.moveTo(...Q[0]);for(let q=1;q<4;q++)x.lineTo(...Q[q]);for(let q=0;q<3;q++)for(let t=0;t<1;t+=.08)pts.push([Q[q][0]+(Q[q+1][0]-Q[q][0])*t,Q[q][1]+(Q[q+1][1]-Q[q][1])*t])}
  else{p0=clipEnd(a,mx,my);p1=clipEnd(b,mx,my);[mx,my]=dgQuadFit(p0,[mx,my],p1,CB);p0=clipEnd(a,mx,my);p1=clipEnd(b,mx,my);x.moveTo(...p0);x.quadraticCurveTo(mx,my,...p1);an=Math.atan2(p1[1]-my,p1[0]-mx);for(let t=0;t<=1;t+=.04)pts.push([(1-t)*(1-t)*p0[0]+2*(1-t)*t*mx+t*t*p1[0],(1-t)*(1-t)*p0[1]+2*(1-t)*t*my+t*t*p1[1]])}
  x.stroke();x.setLineDash([]);head(p1[0],p1[1],an,col);ENDS.push([a,b,p0,p1]);SMP.push(...pts)});
 /* nodes */
 const hatch=(bx,by,bw,bh)=>{if(HT==='none')return;const hs=Math.max(3,W/(14+o.sc*16));x.save();x.beginPath();x.rect(bx,by,bw,bh);x.clip();x.strokeStyle=bkC;x.fillStyle=x.strokeStyle;x.lineWidth=Math.max(1,lw0*.8);
  if(HT==='dots'){const rr=Math.max(.8,lw0*.9);for(let py=by+hs/2;py<by+bh;py+=hs)for(let px=bx+hs/2;px<bx+bw;px+=hs){x.beginPath();x.arc(px,py,rr,0,TAU);x.fill()}}
  else{const ln=HT==='vertical'?0:bh*.6;for(let px=bx-ln-hs;px<bx+bw+hs;px+=hs){x.beginPath();x.moveTo(px,by);x.lineTo(px+ln,by+bh);x.stroke();if(HT==='cross'){x.beginPath();x.moveTo(px+ln,by);x.lineTo(px,by+bh);x.stroke()}}}x.restore()};
 const bg=PALE().bg;x.textBaseline='middle';
 /* dot labels: choose the clearest side (other labels, dots, connections, canvas edge); the old upper-right wins ties */
 const LAB=[];if(NS==='dots'){const h=fs*1.15,ov=(a,b)=>Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]));
  N.forEach((p,i)=>{const w=TW[i],h=LH*(LN[i].length-1)+fs*1.15,d=nrOf(i)+fs*.45,nr=nrOf(i),cand=[[p[0]+d,p[1]-nr-fs*.2-h/2],[p[0]+d,p[1]-h/2],[p[0]-d-w,p[1]-nr-fs*.2-h/2],[p[0]-d-w,p[1]-h/2],[p[0]-w/2,p[1]-d-h],[p[0]-w/2,p[1]+d],[p[0]+d*.7,p[1]+d*.5],[p[0]-d*.7-w,p[1]+d*.5]];
   let best=null,bs=1e18;cand.forEach(([lx,ly],ci)=>{const R=[lx-fs*.1,ly,w+fs*.2,h];let sc=ci*fs*fs*.05;
    sc+=(Math.max(0,M-R[0])+Math.max(0,R[0]+R[2]-(W-M))+Math.max(0,M-R[1])+Math.max(0,R[1]+R[3]-(H-M)))*h*40;
    LAB.forEach(Q=>sc+=ov(R,Q)*24);N.forEach((q,j)=>{if(j!==i)sc+=ov(R,[q[0]-nr-fs*.2,q[1]-nr-fs*.2,2*nr+fs*.4,2*nr+fs*.4])*24});
    for(const s of SMP)if(s[0]>R[0]&&s[0]<R[0]+R[2]&&s[1]>R[1]&&s[1]<R[1]+R[3])sc+=fs*fs*.35;
    if(sc<bs){bs=sc;best=R}});LAB[i]=best})}
 window.__dgGeo={W,H,R:N.map((p,i)=>NS==='dots'?[p[0]-nr,p[1]-nr,2*nr,2*nr]:BX[i]).concat(NS==='dots'?LAB:[]),n:NN};
 N.forEach((p,i)=>{const hi=isHi(i),raw=K?(hi?K.acc:K.node(i)):null,col=K?K.edge(raw):hi?C.acc:C.ink;
  if(NS==='dots'){x.beginPath();x.arc(p[0],p[1],nrOf(i),0,TAU);x.fillStyle=raw||col;x.fill();if(K&&raw!==col){/* a pale node keeps its colour and is held by a rim of the same hue */x.strokeStyle=col;x.lineWidth=lw0*1.2;x.stroke()}const R=LAB[i];x.textAlign='left';x.save();x.strokeStyle=bg;x.lineWidth=Math.max(2,fs*.3);x.lineJoin='round';LN[i].forEach((t,li)=>x.strokeText(t,R[0]+fs*.1,R[1]+fs*.575+li*LH));x.restore();x.fillStyle=K&&K.word?K.word(i):C.ink;LN[i].forEach((t,li)=>x.fillText(t,R[0]+fs*.1,R[1]+fs*.575+li*LH));return}
  const b=BX[i];x.fillStyle=bg;x.fillRect(b[0],b[1],b[2],b[3]);if(NS==='boxes'){hatch(b[0],b[1],b[2],b[3]);x.fillStyle=bg;x.fillRect(p[0]-TW[i]/2-fs*.15,p[1]-fs*.6-(LN[i].length-1)*LH/2,TW[i]+fs*.3,fs*1.2+(LN[i].length-1)*LH);x.strokeStyle=col;x.lineWidth=K?lw0*K.wide(col)*1.15:lw0;x.strokeRect(b[0],b[1],b[2],b[3])}
  x.fillStyle=K?K.text(col,i):col;x.textAlign='center';LN[i].forEach((t,li)=>x.fillText(t,p[0],p[1]+(li-(LN[i].length-1)/2)*LH));if(NS==='labels'){if(K)x.fillStyle=col;x.fillRect(p[0]-b[2]/2+fs*.3,p[1]+fs*.62+(LN[i].length-1)*LH/2,b[2]-fs*.6,Math.max(1,lw0*.7))}});
 x.textBaseline='alphabetic';
 /* measuring lines (annotation) */
 if(DM!=='none'){const BL=[bot[0]||pick[NN%pick.length],bot[1]||pick[(NN+1)%pick.length],bot[2]||pick[(NN+2)%pick.length]].map(cs),xs=N.map(p=>p[0]),a0=Math.min(...xs),a1=Math.max(...xs),sp=a0+(a1-a0)*(.3+SS(3,12)*.3),yb=Y1+H*.07;
  const dim=(x1,x2,y,t)=>{x.strokeStyle=C.ink;x.lineWidth=lw0;x.beginPath();x.moveTo(x1,y);x.lineTo(x2,y);x.moveTo(x1,y-L*.35);x.lineTo(x1,y+L*.35);x.moveTo(x2,y-L*.35);x.lineTo(x2,y+L*.35);x.stroke();x.fillStyle=C.ink;x.textAlign='center';x.fillText(t,(x1+x2)/2,y-L*.5)};
  if(DM==='split'||DM==='both'){dim(a0,sp,yb,BL[0]);dim(sp,a1,yb,BL[1])}if(DM==='total'||DM==='both')dim(a0,a1,yb+(DM==='both'?H*.08:0),BL[2])}
 window.__dgLast={ends:ENDS,nodes:N.length,edges:E2.map(e=>e[0]+'>'+e[1]).join(' ')}}
/* Lanes (today's Design process) with the 12-14 corrections: same random stream and look as the base renderer, plus
   - the lane box makes room for its lane words (no words cut at the canvas edge)
   - curves, loops and elbows stay inside the box (the bulge shrinks toward the chord until it fits)
   - every connection and arrowhead is cut out of the hatching with a thin paper-coloured edge, so blue lines never vanish
     into blue hatching; where two connections cross, the later one passes over the earlier with a small gap */
window.__dgLanes=function(x,W,H,r,C,o,E){if(rverAtLeast('2026-12-14.lanes2'))return window.__dgGraph(x,W,H,r,C,o,E);const {L,fs,cs,HD,AR,HT,NG,DM,NA}=E;
 let bx=W*(.24+r()*.08);const by=H*(.16+r()*.08);let bw=W*(.56+r()*.1);const bh=H*(.38+r()*.12),hs=Math.max(3,W/(14+o.sc*16)),lean=bh*(o.w+o.sw*1.3*Math.sin(o.ph))*.15;
 const M=Math.min(W,H)*.035,words=LX().D,wid=hash(S.seed+'|w'+(S.wseed||0)),pick=lexPick(words,11,wid),side=ownList(S.dgSide),bot=ownList(S.dgBot),SL=side.length?side:pick.slice(0,8);
 {const need=Math.max(0,...SL.map(t=>x.measureText(cs(t)).width))+6+M;if(bx<need){const r1=bx+bw;bx=Math.min(need,r1-W*.3);bw=r1-bx}}
 const bg=PALE().bg,lw0=x.lineWidth,pad=L*.3,BOX=[bx+pad,by+pad,bx+bw-pad,by+bh-pad];
 x.strokeStyle=C.cols[1]||C.mid;x.fillStyle=x.strokeStyle;
 if(HT==='slant'||HT==='vertical'||HT==='cross'){const ln=HT==='vertical'?0:Math.max(lean,bh*.04);x.save();x.beginPath();x.rect(bx,by,bw,bh);x.clip();for(let px=bx-Math.abs(ln)-hs;px<bx+bw+hs;px+=hs){x.beginPath();x.moveTo(px,by);x.lineTo(px+ln,by+bh);x.stroke();if(HT==='cross'){x.beginPath();x.moveTo(px+ln,by);x.lineTo(px,by+bh);x.stroke()}}x.restore()}
 else if(HT==='dots'){const rr=Math.max(.8,x.lineWidth*.9);for(let py=by+hs/2;py<by+bh;py+=hs)for(let px=bx+hs/2;px<bx+bw;px+=hs){x.beginPath();x.arc(px+lean*(py-by)/bh*.3,py,rr,0,6.283185);x.fill()}}
 x.strokeStyle=C.ink;x.strokeRect(bx,by,bw,bh);
 x.setLineDash([4,3]);for(let i=1;i<=NG;i++){const gy=by+bh*i/(NG+1);x.beginPath();x.moveTo(W*.05,gy);x.lineTo(bx+bw*.4,gy);x.stroke()}x.setLineDash([]);
 let ai=0;const HALO=Math.max(lw0*2.6,lw0+3);
 const headPath=(x2,y2,a)=>{const hl=L*.6;x.beginPath();if(HD==='filled'){x.moveTo(x2,y2);x.lineTo(x2-hl*Math.cos(a-.4),y2-hl*Math.sin(a-.4));x.lineTo(x2-hl*Math.cos(a+.4),y2-hl*Math.sin(a+.4));x.closePath()}else if(HD==='open'){x.moveTo(x2-hl*Math.cos(a-.5),y2-hl*Math.sin(a-.5));x.lineTo(x2,y2);x.lineTo(x2-hl*Math.cos(a+.5),y2-hl*Math.sin(a+.5))}else if(HD==='dot')x.arc(x2,y2,L*.22,0,6.283185)};
 const head=(x2,y2,a,col)=>{if(HD==='none')return;headPath(x2,y2,a);x.save();x.setLineDash([]);x.strokeStyle=bg;x.lineWidth=HALO;x.lineJoin='round';x.stroke();x.restore();headPath(x2,y2,a);x.fillStyle=col;x.strokeStyle=col;x.lineWidth=lw0;if(HD==='open')x.stroke();else x.fill()};
 const DN=rverAtLeast('2026-12-12.six'),rq=q=>DN?hr(o.sid,ai*13+q,211):r();
 const draw2=(path,col)=>{x.save();x.setLineDash([]);x.strokeStyle=bg;x.lineWidth=HALO;x.lineCap='round';path();x.stroke();x.restore();x.strokeStyle=col;x.lineWidth=lw0;if(o.live){x.setLineDash([L*.8,L*.55]);x.lineDashOffset=-o.t*L*.9}path();x.stroke();x.setLineDash([])};
 const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
 const arrow=(x1,y1,x2,y2,col)=>{ai++;let a;
  if(AR==='straight'){const wob=o.sw*W*.02*Math.sin(o.ph+ai*.7),xe=cl(x2+wob,BOX[0],BOX[2]);draw2(()=>{x.beginPath();x.moveTo(x1,y1);x.lineTo(xe,y2)},col);a=Math.atan2(y2-y1,xe-x1);head(xe,y2,a,col);return}
  if(AR==='elbow'){const mxx=cl(x1+(x2-x1)*(.5+(rq(1)-.5)*.5*(.25+o.w*.9))+o.sw*W*.03*Math.sin(o.ph+ai*.7),BOX[0],BOX[2]);draw2(()=>{x.beginPath();x.moveTo(x1,y1);x.lineTo(mxx,y1);x.lineTo(mxx,y2);x.lineTo(x2,y2)},col);a=x2>=mxx?0:Math.PI;head(x2,y2,a,col);return}
  const lp=AR==='loop';let mx=(x1+x2)/2+(rq(2)-.5)*W*(lp?.8:.5)*(.25+o.w*.9)+o.sw*W*.07*Math.sin(o.ph+ai*.7),my=Math.min(y1,y2)-rq(3)*H*(lp?.5:.35)*(.25+o.w*.9)*(1+o.br*.8*Math.sin(o.ph+ai*.8));
  [mx,my]=dgQuadFit([x1,y1],[mx,my],[x2,y2],BOX);draw2(()=>{x.beginPath();x.moveTo(x1,y1);x.quadraticCurveTo(mx,my,x2,y2)},col);head(x2,y2,Math.atan2(y2-my,x2-mx),col)};
 for(let i=0;i<NA;i++){const sR=q=>DN?hr(o.sid,i,221+q):r();const x1=bx+pad+sR(0)*(bw-2*pad),y1=by+pad+sR(1)*(bh-2*pad),x2=bx+pad+sR(2)*(bw-2*pad),y2=by+pad+sR(3)*(bh-2*pad),cA=sR(4)<.6?C.ink:C.acc;arrow(x1,y1,x2,y2,cA);if(o.hl&&hr(o.sid,i,55)<.35*o.hk){x.fillStyle=C.acc;x.fillRect(x1-L*.3,y1-L*.3,L*.6,L*.6)}}
 x.strokeStyle=C.ink;x.lineWidth=lw0;x.strokeRect(bx,by,bw,bh);x.fillStyle=C.ink;
 for(let i=0;i<SL.length;i++){x.textAlign='right';x.fillText(cs(SL[i]),bx-6,by+bh*(i+.5)/SL.length+fs*.3)}const BL=[bot[0]||pick[8],bot[1]||pick[9],bot[2]||pick[10]].map(cs);
 const dim=(x1,x2,y,t)=>{x.strokeStyle=C.ink;x.beginPath();x.moveTo(x1,y);x.lineTo(x2,y);x.moveTo(x1,y-L*.35);x.lineTo(x1,y+L*.35);x.moveTo(x2,y-L*.35);x.lineTo(x2,y+L*.35);x.stroke();x.textAlign='center';x.fillText(t,(x1+x2)/2,y-L*.5)};
 const sp=bx+bw*(.3+r()*.3);if(DM==='split'||DM==='both'){dim(bx,sp,by+bh+H*.1,BL[0]);dim(sp,bx+bw,by+bh+H*.1,BL[1])}if(DM==='total'||DM==='both')dim(bx,bx+bw,by+bh+H*(DM==='both'?.18:.1),BL[2])};

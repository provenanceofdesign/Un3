/* ===== Diagram node arrangements (six mediums pass 12-12). Structure (which nodes exist, where, which connect, which way)
   comes only from its own seed stream (hr on sid, salt 'dgS'); appearance controls (connection style, arrowheads, nodes,
   hatching, bend, type) never change it. Lanes (today's diagram) stays in the base renderer. ===== */
window.__dgGraph=function(x,W,H,r,C,o,E){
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
 window.__dgLast={nodes:N.length,edges:E2.map(e=>e[0]+'>'+e[1]).join(' ')}};

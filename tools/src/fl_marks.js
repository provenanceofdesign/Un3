/* ===== Flow marks (review build, 12-25): what a path is drawn with, its colours, and finer spacing.
   flMark line (the default) | ribbon | strokes | dots | chevrons. flInk one | mixed | sweep. flFine 1..4 (how many times closer than Spacing alone).
   The paths themselves come from the same field and the same seeding as before; this only takes over when one of the keys is set,
   or when a Rock stands in the field, so every piece made earlier keeps drawing through the old code untouched. ===== */
const FLM={
 KINDS:{line:'Line',ribbon:'Ribbon',strokes:'Strokes',dots:'Dots',chevrons:'Chevrons'},
 INKS:{one:'One colour',mixed:'Mixed',sweep:'Sweep'},
 rocks(){return(Array.isArray(S.flSrc)?S.flSrc:[]).filter(s=>Array.isArray(s)&&s[0]==='rock'&&+s[4]>0)},
 on(){return S.kind==='flow'&&((S.flMark||'line')!=='line'||(S.flInk||'one')!=='one'||+S.flFine>1||FLM.rocks().length>0)},
 /* the palette as it is, moved only as far from the background as the mark needs to be seen: thin lines need more than solid shapes */
 colours(p,need){const bg=hex(p.bg),far=relL(bg)<.25?[255,255,255]:[0,0,0];return(S.mono?[p.s[p.s.length-1]]:p.s).map(h=>{let c=hex(h);for(let n=0;n<14&&cRatio(c,bg)<need;n++)c=c.map((v,j)=>v+(far[j]-v)*.08);return c})},
 paths(g){const {W,H,M,OUT,dsep,dt,dtS,st,Lmax,ang,sid,FSD,ov,cores,stop}=g,cs=dt,GW=Math.ceil((W+2*M)/cs)+1,occ=new Map(),out=[];
  const cell=(px,py)=>Math.floor((py+M)/cs)*GW+Math.floor((px+M)/cs);
  const near=(px,py,d)=>{const ci=Math.floor((px+M)/cs),cj=Math.floor((py+M)/cs),d2=d*d;for(let j=cj-1;j<=cj+1;j++)for(let i=ci-1;i<=ci+1;i++){const b=occ.get(j*GW+i);if(b)for(let t=0;t<b.length;t+=2){const dx=b[t]-px,dy=b[t+1]-py;if(dx*dx+dy*dy<d2)return true}}return false};
  if(FSD==='anchored')return FL_ANCHOR({W,H,M,OUT:(x,y)=>OUT(x,y)||stop(x,y),FIN:g.FIN==null&&!cores?null:0,dsep,st,Lmax,ang,sid,ov});
  /* a path that winds round a whirl ends when it meets itself, instead of piling up as a dark ring */
  const lag=Math.max(6,Math.ceil(dsep*2.2/st)),own=dtS*.75,trace=(sx,sy,dir)=>{let px=sx,py=sy;const arr=[],mine=new Map();for(let i=0;i<Lmax;i++){const a=ang(px,py),mx=px+Math.cos(a)*st*dir*.5,my=py+Math.sin(a)*st*dir*.5,a2=ang(mx,my);px+=Math.cos(a2)*st*dir;py+=Math.sin(a2)*st*dir;if(OUT(px,py)||stop(px,py)||near(px,py,dtS))break;
    if(i>lag){const ci=Math.floor((px+M)/cs),cj=Math.floor((py+M)/cs);let hit=false;for(let j=cj-1;j<=cj+1&&!hit;j++)for(let q=ci-1;q<=ci+1&&!hit;q++){const b=mine.get(j*GW+q);if(b)for(let t=0;t<b.length;t+=3)if(i-b[t+2]>lag&&(b[t]-px)**2+(b[t+1]-py)**2<own*own){hit=true;break}}if(hit)break}
    const c=cell(px,py);let b=mine.get(c);if(!b)mine.set(c,b=[]);b.push(px,py,i);arr.push(px,py)}return arr};
  let k=0;for(let gy=-M/2;gy<H+M/2;gy+=dsep)for(let gx=-M/2;gx<W+M/2;gx+=dsep){k++;const R=q=>hr(sid,k,q);let sx=gx+R(2)*dsep,sy=gy+R(3)*dsep;
   if(FSD==='random'){sx=-M/2+R(4)*(W+M);sy=-M/2+R(5)*(H+M)}else if(FSD==='edge'&&gx>dsep*.6&&gx<W-dsep*1.6&&gy>dsep*.6&&gy<H-dsep*1.6)continue;
   if(near(sx,sy,dsep)||stop(sx,sy)||g.FIN!=null&&OUT(sx,sy))continue;
   const a=trace(sx,sy,-1),pts=[];for(let i=a.length-2;i>=0;i-=2)pts.push(a[i],a[i+1]);pts.push(sx,sy,...trace(sx,sy,1));
   const N=pts.length/2;if(N<6)continue;for(let i=0;i<N;i++){const c=cell(pts[2*i],pts[2*i+1]);let b=occ.get(c);if(!b)occ.set(c,b=[]);b.push(pts[2*i],pts[2*i+1])}out.push({k,pts})}
  return out},
 draw(q){const {x,W,H,ang,sid,C,o,n}=q,fine=Math.max(1,Math.min(4,+S.flFine||1)),mk=FLM.KINDS[S.flMark]?S.flMark:'line',ink=S.mono?'one':(S.flInk||'one'),m=Math.min(W,H),MM=Math.sqrt(W*H);
  const dsep=Math.max(3.5,Math.max(10,m/(5+o.d*15))/fine),dt=dsep*.5,st=Math.max(1.2,dsep/8),M=dsep*2,FIN=S.flEdge==='inside'?m*.045:null,FLN=S.flLen==null?1:Math.max(.02,Math.min(1,+S.flLen)),L0=dsep*fine;
  const Lmax=FLN>=1?Math.round((W+H)/st):Math.round((L0*1.5+FLN*FLN*(W+H)*.5)/st),ov=Math.max(0,Math.min(1,+S.flConv||0)),FSD=S.flSeed||'even';
  const OUT=FIN==null?(px,py)=>px<-M||px>W+M||py<-M||py>H+M:(px,py)=>px<FIN||px>W-FIN||py<FIN||py>H-FIN;
  const HOLE=(Array.isArray(S.flSrc)?S.flSrc:[]).filter(s=>Array.isArray(s)&&+s[4]>0&&s[0]!=='stream').map(s=>[s[1]*W,s[2]*H,s[0]==='rock'?s[3]*MM*FLO.ROCK*Math.min(1,+s[4]):Math.min(dsep*.45,s[3]*MM*.12)]);
  const stop=(px,py)=>{for(const c of HOLE)if((px-c[0])**2+(py-c[1])**2<c[2]*c[2])return true;return false};
  const P=FLM.paths({W,H,M,OUT,FIN,dsep,dt,dtS:dt*(1-.85*ov),st,Lmax,ang,sid,FSD,ov,cores:HOLE.length,stop});
  const solid=mk!=='line'&&mk!=='chevrons',pal=FLM.colours(PALE(),solid?1.45:2.4),css=c=>`rgb(${c.map(Math.round).join(',')})`,PS=pal.map(css),TP=S.flTaper||'ends',wt=S.flW!=null?+S.flW:mk==='line'?(.7+o.cs/30):1,lw=Math.max(1.3,W/420)*wt/Math.sqrt(fine);
  /* Sweep: the palette runs across the picture once, bent by the same noise as the field, so neighbouring marks share a colour */
  const sa=hr(sid,3,611)*6.283185,ca=Math.cos(sa),sb=Math.sin(sa),sweep=(px,py)=>{const u=(((px-W/2)*ca+(py-H/2)*sb)/MM*.95+.5)+(fbm2(n,px/MM*2.1+5.3,py/MM*2.1+8.9)-.5)*.75,v=Math.max(0,Math.min(.9999,u))*(pal.length-1),i=v|0,f=v-i,a=pal[i],b=pal[Math.min(pal.length-1,i+1)];return css([0,1,2].map(j=>a[j]+(b[j]-a[j])*f))};
  const env=t=>TP==='none'?1:TP==='tip'?Math.min(1,(1-t)*1.5+.03)*Math.min(1,t*14+.25):Math.min(1,Math.min(t,1-t)*6);
  const flow=o.live?o.t:0;x.lineCap='round';x.lineJoin='round';
  for(const p0 of P){const k=p0.k,pts=p0.pts,N=pts.length/2,FA=p0.fa||null,hi=o.hl&&hr(sid,k,57)<.3*o.hk,one=hi?C.acc:ink==='mixed'?PS[(hr(sid,k,61)*PS.length)|0]:C.ink,at=(px,py)=>hi||ink!=='sweep'?one:sweep(px,py),br=i=>o.br?1+o.br*.9*Math.sin(o.ph-i*.09+k*.5):1;
   if(o.sw){const amp=o.sw*dsep*.32,q2=pts.slice();for(let i=0;i<N;i++){const a=Math.max(0,i-1),b=Math.min(N-1,i+1),dx=q2[2*b]-q2[2*a],dy=q2[2*b+1]-q2[2*a+1],dl=Math.hypot(dx,dy)||1,w=Math.sin(o.ph+i*.06+k*.7)*amp*Math.min(1,Math.min(i,N-1-i)/10);pts[2*i]=q2[2*i]-dy/dl*w;pts[2*i+1]=q2[2*i+1]+dx/dl*w}}
   const dirAt=i=>{const a=Math.max(0,i-1),b=Math.min(N-1,i+1);return Math.atan2(pts[2*b+1]-pts[2*a+1],pts[2*b]-pts[2*a])};
   x.globalAlpha=1;x.fillStyle=x.strokeStyle=one;
   if(mk==='line'){const len=Math.min(14,N/3|0),pos=flow&&N>12?((flow*9+hr(sid,k,56)*N)%(N+len))|0:-1e9;
    for(let i=1;i<N;i++){const e=env(i/(N-1)),c=i>pos-len&&i<pos?(i-pos+len)/len:0;if(ink==='sweep'&&!hi&&(i===1||i%6===0))x.strokeStyle=at(pts[2*i],pts[2*i+1]);x.globalAlpha=Math.max((.2+.8*e)*(FA?FA[i]:1),c);x.lineWidth=Math.max(.3,lw*(.3+.7*e)*br(i)*(1+1.4*c));x.beginPath();x.moveTo(pts[2*i-2],pts[2*i-1]);x.lineTo(pts[2*i],pts[2*i+1]);x.stroke()}}
   else if(mk==='ribbon'){/* a filled shape: broad where the path is long and free, thin where it starts and stops */
    const wm=dsep*(.3+.22*hr(sid,k,62))*wt,LE=[],RI=[];for(let i=0;i<N;i++){const t=i/(N-1),a=dirAt(i),e=TP==='none'?1:TP==='tip'?Math.pow(Math.max(0,1-t),.8)*Math.min(1,t*9+.05):Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,t))),.7),v=.72+.56*fbm2(n,pts[2*i]/MM*3+k*.13,pts[2*i+1]/MM*3+2.2),pu=flow?1+.3*Math.sin(i*.12-flow*1.3+k):1,w=Math.max(.25,wm*.5*e*v*pu*br(i)*(FA?FA[i]:1));LE.push(pts[2*i]-Math.sin(a)*w,pts[2*i+1]+Math.cos(a)*w);RI.push(pts[2*i]+Math.sin(a)*w,pts[2*i+1]-Math.cos(a)*w)}
    const seg=ink==='sweep'&&!hi?3:N;for(let s=0;s<N-1;s+=seg){const e=Math.min(N-1,s+seg+(s+seg<N-1?1:0)),mi=(s+e)>>1;x.fillStyle=at(pts[2*mi],pts[2*mi+1]);x.beginPath();x.moveTo(LE[2*s],LE[2*s+1]);for(let i=s+1;i<=e;i++)x.lineTo(LE[2*i],LE[2*i+1]);for(let i=e;i>=s;i--)x.lineTo(RI[2*i],RI[2*i+1]);x.closePath();x.fill()}}
   else{const pitch=mk==='strokes'?dsep*1.75:mk==='dots'?dsep*.46:dsep*1.3,np=Math.max(1,pitch/st),ph=((hr(sid,k,63)*np+flow*np*.55)%np+np)%np;
    for(let s=ph,c=0;s<N-1;s+=np,c++){const i=Math.floor(s),fr=s-i,px=pts[2*i]+(pts[2*i+2]-pts[2*i])*fr,py=pts[2*i+1]+(pts[2*i+3]-pts[2*i+1])*fr,t=s/(N-1),e=env(t)*br(i),al=FA?FA[i]:1;if(al<.04||e<.03)continue;x.globalAlpha=al;const col=hi?one:ink==='mixed'&&mk==='strokes'?PS[(hr(sid,k*131+(c-Math.floor((hr(sid,k,63)*np+flow*np*.55)/np)),64)*PS.length)|0]:at(px,py);
     if(mk==='dots'){const v=fbm2(n,px/MM*3.4+11.7,py/MM*3.4+4.1),r=dsep*.15*wt*(.2+1.9*Math.pow(Math.max(0,Math.min(1,(v-.33)/.34)),1.2))*(.35+.65*e);if(r<.28)continue;x.fillStyle=col;x.beginPath();x.arc(px,py,r,0,6.283185);x.fill()}
     else if(mk==='strokes'){const len=np*.66*(.7+.5*hr(sid,k*131+c,65)),j1=Math.min(N-1,Math.round(s+len));if(j1-i<2)continue;x.strokeStyle=col;x.lineWidth=Math.max(.5,dsep*.34*wt*(.35+.65*e));x.beginPath();x.moveTo(px,py);for(let j=i+1;j<=j1;j++)x.lineTo(pts[2*j],pts[2*j+1]);x.stroke()}
     else{const a=dirAt(i),z=dsep*.3*(.45+.55*e);x.strokeStyle=col;x.lineWidth=Math.max(.5,lw*(.6+.4*e));x.beginPath();x.moveTo(px-Math.cos(a-.6)*z,py-Math.sin(a-.6)*z);x.lineTo(px,py);x.lineTo(px-Math.cos(a+.6)*z,py-Math.sin(a+.6)*z);x.stroke()}}}
   x.globalAlpha=1;const EN=S.flEnds||'none';
   if(EN!=='none'&&N>6&&(mk==='line'||mk==='ribbon')){x.fillStyle=at(pts[0],pts[1]);const z=Math.max(5,lw*3.4)/Math.sqrt(fine);if(EN==='dots'){x.beginPath();x.arc(pts[0],pts[1],Math.max(1.4,lw*1.5),0,6.283185);x.fill()}else{const i=N-1,a=Math.atan2(pts[2*i+1]-pts[2*i-7],pts[2*i]-pts[2*i-8]),ex=pts[2*i],ey=pts[2*i+1];x.fillStyle=at(ex,ey);x.beginPath();x.moveTo(ex+Math.cos(a)*z*.35,ey+Math.sin(a)*z*.35);x.lineTo(ex-Math.cos(a-.45)*z,ey-Math.sin(a-.45)*z);x.lineTo(ex-Math.cos(a+.45)*z,ey-Math.sin(a+.45)*z);x.closePath();x.fill()}}
   if(hi&&!flow&&mk==='line'&&N>12){const i=(N*(.25+.5*hr(sid,k,58)))|0;x.fillStyle=C.acc;x.beginPath();x.arc(pts[2*i],pts[2*i+1],lw*2.4,0,6.283185);x.fill()}}
  x.globalAlpha=1}};

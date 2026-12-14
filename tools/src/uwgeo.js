/* UWGEO: the Contours geography model (Rin approved 12-14: geography is generated first, drawn second).
   It computes the land once per geography setting (seed, landform, terrain scale, ruggedness, sea level, size)
   and keeps it, so line weight, labels, shading, symbols and palette never change terrain or coastline.
   UWGEO.get(p) -> {h(px,py) height, hs sea height (-1 = no sea), A grid, gx, gy, st}
   'rolling' is the original Contours terrain: h is the renderer's own function, untouched. */
const UWGEO=(()=>{
 const LANDS=['rolling','ridges','range','canyon','mesa','dunes','island','archipelago','crater'];
 const SEA_AUTO={island:.45,archipelago:.55};
 const cl=v=>v<0?0:v>1?1:v,sm=(a,b,v)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)};
 const LO=.2,HI=.84;            /* other landforms are scaled into the range the rolling terrain uses, so Contour lines mean the same */
 let FC=null,SC=null,HC=null,XC=null,HL=null;           /* field cache (geography), sea cache (sorted heights) */
 const stats={field:0,sea:0,hydro:0,src:0,ms:0},LAST={hs:-1,top:1},HSM=new Map();
 function landFn(land,W,H,p){
  const {n,sid,sc,wp,ph}=p,M=Math.sqrt(W*H),R=q=>hr(sid,911,q),n2=vnz(rng(sid^0x51ed27)),n3=vnz(rng(sid^0x2c1b3c6d));
  const base=(u,v)=>fbm2(n,u+wp*fbm2(n,v+3.1,u),v+wp*fbm2(n,u+7.3,v));
  const ridged=(u,v,nn)=>{let s=0,a=.55,f=1,w=1;for(let k=0;k<4;k++){let r=1-Math.abs(2*fbm2(nn,u*f+k*7.1,v*f+k*3.3)-1);r*=r;r*=w;w=cl(r*1.7);s+=r*a;a*=.5;f*=2.03}return s};
  const terr=(h,k,at)=>{const q=h*k,f=Math.floor(q),fr=q-f;return (f+(fr<at?0:sm(at,1,fr)))/k};
  if(land==='ridges')return(u,v)=>ridged(u+.5*wp*fbm2(n,v+3.1,u),v,n);
  if(land==='range'){const a=R(1)*Math.PI,cx=W*(.38+.24*R(6)),cy=H*(.38+.24*R(7)),w=.2;
   return(u,v,px,py)=>{const d=Math.abs((px-cx)*Math.sin(a)-(py-cy)*Math.cos(a))/M+.14*(fbm2(n2,u*.5,v*.5)-.5);return .85*ridged(u*1.2,v*1.2,n)*Math.exp(-(d*d)/(w*w))+.25*base(u,v)}}
  if(land==='canyon')return(u,v)=>{const pl=.78+.1*(base(u*.6,v*.6)-.5),w1=.35*fbm2(n3,u*.9,v*.9),r1=1-Math.abs(2*fbm2(n2,u*.5+3+w1,v*.5)-1),r2=1-Math.abs(2*fbm2(n2,u*1.3+9,v*1.3+w1)-1),cut=Math.max(sm(.8,.97,r1),.7*sm(.88,.98,r2)*sm(.5,.8,r1));return terr(pl-.6*cut,6,.72)};
  if(land==='mesa')return(u,v)=>terr(base(u,v),5,.8)+.015*fbm2(n2,u*4,v*4);
  if(land==='dunes')return(u,v)=>{const a=u*1.4+v*.5+1.6*fbm2(n,u*.8,v*.8+4),s=a-Math.floor(a),sh=s<.75?s/.75:(1-s)/.25;return .3*base(u,v)+.5*sh*(.55+.6*fbm2(n,u*.5+9,v*.5))};
  if(land==='island'){const cx=W*(.44+.12*R(8)),cy=H*(.44+.12*R(9));
   return(u,v,px,py)=>{const d=Math.hypot(px-cx,py-cy)/(M*.42)*(1+.5*(fbm2(n2,u*.8,v*.8)-.5));return .45*base(u,v)+.75*(1-Math.min(1.25,d)**1.6)}}
  if(land==='archipelago')return(u,v)=>.42*base(u*1.5,v*1.5)+.8*fbm2(n2,u*.95+11,v*.95+5);
  if(land==='crater'){const CR=[];for(let k=0;k<16;k++){const s=Math.pow(hr(sid,k,71),2.6);CR.push([W*hr(sid,k,72),H*hr(sid,k,73),M*(.025+.2*s),.5+.9*s,s>.55])}
   return(u,v,px,py)=>{let h=.4*base(u,v)+.2;for(const c of CR){const d0=Math.hypot(px-c[0],py-c[1])/c[2];if(d0>2.75)continue;const d=d0*(1+.12*(fbm2(n2,px/c[2]*.6,py/c[2]*.6)-.5));if(d<2.4){const rim=Math.exp(-((d-1)**2)/.03),bowl=d<1?-(1-d*d)*.55:0,ej=d>1?.12*Math.exp(-(d-1)*2.2):0;h+=c[3]*(rim*.45+bowl*.6+ej+(c[4]&&d<.2?.32*(1-d/.2):0))}}return h}}
  return null}
 function field(p){
  const {W,H,land}=p,M=Math.sqrt(W*H),st=Math.max(2.4,M/175),gx=Math.ceil(W/st)+1,gy=Math.ceil(H/st)+1,N=gx*gy,A=new Float32Array(N);
  if(land==='rolling'){for(let j=0;j<gy;j++)for(let i=0;i<gx;i++)A[j*gx+i]=p.f(i*st,j*st);return {A,gx,gy,st,exact:p.f}}
  const fn=landFn(land,W,H,p);
  for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){const px=i*st,py=j*st;A[j*gx+i]=fn(px/M*p.sc+p.ph,py/M*p.sc,px,py)}
  const s=Float32Array.from(A).sort(),lo=s[Math.floor(N*.01)],hi=s[Math.floor(N*.995)],k=(HI-LO)/((hi-lo)||1);
  for(let q=0;q<N;q++){const t=(A[q]-lo)*k+LO;A[q]=t<0?0:t>1?1:t}
  return {A,gx,gy,st,exact:null}}
 const NB=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
 /* priority flood (fills depressions) -> Z, downstream neighbour, flow accumulation. Edges and sea drain. */
 function flow(A,gx,gy,st,hs,sid){
  const N=A.length,M=Math.sqrt(gx*gy)*st,Z=new Float32Array(N),VR=new Float32Array(N),done=new Uint8Array(N),HZ=new Float64Array(N+1),HQ=new Int32Array(N+1);let hn=0;
  const push=(q,z)=>{let c=hn++;while(c>0){const pp=(c-1)>>1;if(HZ[pp]<=z)break;HZ[c]=HZ[pp];HQ[c]=HQ[pp];c=pp}HZ[c]=z;HQ[c]=q};
  const pop=()=>{const q=HQ[0],lz=HZ[--hn],lq=HQ[hn];let c=0;for(;;){const a=2*c+1;if(a>=hn)break;const b=a+1,m=b<hn&&HZ[b]<HZ[a]?b:a;if(HZ[m]>=lz)break;HZ[c]=HZ[m];HQ[c]=HQ[m];c=m}HZ[c]=lz;HQ[c]=lq;return q};
  const n6=vnz(rng(sid^0x3c6ef372));for(let q=0;q<N;q++)VR[q]=A[q]+.03*(fbm2(n6,(q%gx)*st/M*14,((q/gx)|0)*st/M*14)-.5);
  for(let q=0;q<N;q++){const i=q%gx,j=(q/gx)|0;if(i===0||j===0||i===gx-1||j===gy-1||A[q]<hs){Z[q]=VR[q];done[q]=1;push(q,VR[q])}}
  while(hn){const q=pop(),z=Z[q],i=q%gx,j=(q/gx)|0;for(const [a,b] of NB){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=gx||jj>=gy)continue;const k=jj*gx+ii;if(done[k])continue;done[k]=1;Z[k]=Math.max(VR[k],z+1e-6);push(k,Z[k])}}
  const down=new Int32Array(N).fill(-1);for(let q=0;q<N;q++){if(A[q]<hs)continue;const i=q%gx,j=(q/gx)|0;let b0=-1,bz=Z[q];for(const [a,b] of NB){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=gx||jj>=gy)continue;const k=jj*gx+ii;if(Z[k]<bz){bz=Z[k];b0=k}}down[q]=b0}
  const ord=new Int32Array(N);for(let q=0;q<N;q++)ord[q]=q;ord.sort((a,b)=>Z[b]-Z[a]);const acc=new Float32Array(N);for(const q of ord){acc[q]+=1;if(down[q]>=0)acc[down[q]]+=acc[q]}
  return {Z,VR,down,ord,acc}}
 /* river valleys: flow cuts into the land (strength = carve). Valleys stay above the sea. */
 function carveA(A,gx,gy,st,hs,carve,F0){
  const N=A.length,M=Math.sqrt(gx*gy)*st,acc=F0.acc,lake=F0.lake,T0=N*.0015;let mk=new Float32Array(N);for(let q=0;q<N;q++)mk[q]=acc[q]<T0?0:Math.min(1,Math.pow(acc[q]/T0,.35)/3);
  const rad=Math.max(1,Math.round(M/(st*120)));for(let pass=0;pass<2;pass++){const t2=new Float32Array(N);for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){let s2=0;for(let b=-rad;b<=rad;b++)for(let a=-rad;a<=rad;a++){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=gx||jj>=gy)continue;s2=Math.max(s2,mk[jj*gx+ii]*(1-Math.hypot(a,b)/(rad+1)))}t2[j*gx+i]=s2}mk=t2}
  const B=new Float32Array(N),fl=hs>0?hs+.002:0;for(let q=0;q<N;q++)B[q]=A[q]<hs||lake[q]?A[q]:Math.max(Math.min(A[q],fl),A[q]-.35*carve*mk[q]);return B}
 /* lakes = filled depressions of a sensible size; rivers = cells with enough upstream area, traced from their heads */
 function lakes(A,F0,gx,gy,hs,lak){
  const {Z,VR}=F0,N=A.length,lake=new Uint8Array(N),lk=[];
  if(lak>0){const cand=new Uint8Array(N);for(let q=0;q<N;q++)if(A[q]>=hs&&Z[q]-VR[q]>.003/lak)cand[q]=1;const seen=new Uint8Array(N),minA=10,maxA=N*.05;
   for(let q0=0;q0<N;q0++){if(!cand[q0]||seen[q0])continue;const comp=[q0];seen[q0]=1;for(let h=0;h<comp.length;h++){const q=comp[h],i=q%gx,j=(q/gx)|0;for(const [a,b] of NB){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=gx||jj>=gy)continue;const k=jj*gx+ii;if(cand[k]&&!seen[k]){seen[k]=1;comp.push(k)}}}if(comp.length>=minA&&comp.length<=maxA){for(const q of comp)lake[q]=1;lk.push(comp.length)}}}
  return {lake,nLakes:lk.length}}
 function rivers(A,F1,lake,gx,gy,st,hs,riv){
  const {down,ord,acc}=F1,N=A.length;
  const rivers=[],RT=riv>0?N*(.012/(riv*4)):Infinity;
  if(riv>0){const isR=q=>acc[q]>=RT&&A[q]>=hs&&!lake[q],up=new Uint8Array(N);for(let q=0;q<N;q++)if(isR(q)&&down[q]>=0)up[down[q]]=1;const seen=new Uint8Array(N);
   for(const q0 of ord){if(!isR(q0)||up[q0])continue;let q=q0;const pts=[];while(q>=0){pts.push([(q%gx)*st,((q/gx)|0)*st,acc[q]/RT]);if(seen[q]||!isR(q))break;seen[q]=1;q=down[q]}if(pts.length>2)rivers.push(pts)}}
  return rivers}
 /* spatial sources (Rin approved 12-14 18:00 UTC): [type, x, y, r, strength, angle, length, falloff, id]
    x,y = position around the frame centre in units of sqrt(W*H) (.5,.5 = centre), so the same world keeps its shape on every frame (wider frames show more of it);
    r, length = fraction of sqrt(W*H); strength -1..1; falloff smooth|cone|dome|steep.
    Sources shape the land after the landform and before the sea, so the sea stays at its height and a raised source becomes an island. */
 const FALLT=['peak','depression','crater','spine','valley','island','plateau'];
 const FALL={smooth:d=>Math.exp(-d*d*2.6),cone:d=>d<1?1-d:0,dome:d=>d<1?Math.sqrt(1-d*d):0,steep:d=>d<.78?1:d<1?sm(1,.78,d):0};
 /* Edge detail (rough 0..1): the distance to each source is bent by a smooth noise field, so coasts and ridges look found, not drawn. */
 function applySrc(A0,gx,gy,st,W,H,L,sid,rough){
  const N=A0.length,M=Math.sqrt(W*H),A=Float32Array.from(A0),nS=vnz(rng(sid^0x7f4a7c15)),nW=vnz(rng(sid^0x3a7d1c55)),RG=rough==null||!isFinite(+rough)?0:cl(+rough),a=RG*M*.09;
  L.forEach((sv,k)=>{if(!Array.isArray(sv)||!FALLT.includes(sv[0]))return;const [ty,sx,sy,sr0,sa0,an0,ln0,fo]=sv,cx=W/2+(sx-.5)*M,cy=H/2+(sy-.5)*M,sr=Math.max(.01,+sr0||.15)*M,sa=sa0==null?.6:+sa0,an=(+an0||0)*Math.PI/180,ln=(+ln0||0)*M,ux=Math.cos(an),uy=Math.sin(an),F=FALL[fo]||FALL.smooth,ext=sr*(fo==='smooth'||!fo?1.6:1.05)+ln/2+RG*M*.12;
   const i0=Math.max(0,Math.floor((cx-ext)/st)),i1=Math.min(gx-1,Math.ceil((cx+ext)/st)),j0=Math.max(0,Math.floor((cy-ext)/st)),j1=Math.min(gy-1,Math.ceil((cy+ext)/st)),o=(isFinite(+sv[8])&&+sv[8]>0?+sv[8]:k+1)*17.3;
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){/* every noise is read around the source's own centre and id, so a source keeps its shape when it moves, on any frame, and when others are added or removed */const q=j*gx+i,rx=i*st-cx,ry=j*st-cy,u=rx/M,w=ry/M,px=rx+(RG>0?a*((fbm2(nW,u*5+o,w*5)-.5)*1.6+.45*(fbm2(nW,u*14+7+o,w*14)-.5)):0),py=ry+(RG>0?a*((fbm2(nW,u*5+11+o,w*5+3)-.5)*1.6+.45*(fbm2(nW,u*14+o,w*14+9)-.5)):0);let d,along=0;
    if(ty==='spine'||ty==='valley'){const t=Math.max(-ln/2,Math.min(ln/2,px*ux+py*uy));along=t/(ln/2||1);d=Math.hypot(px-ux*t,py-uy*t)/sr}else d=Math.hypot(px,py)/sr;
    const wob=1+.18*(fbm2(nS,u*6+o,w*6-o)-.5);d*=wob;if(d>=1.6)continue;const f=F(d);if(!f&&ty!=='crater')continue;let v=A[q];
    if(ty==='peak'||ty==='island')v+=sa*f;
    else if(ty==='depression')v-=sa*f;
    else if(ty==='spine'){const rg=1-Math.abs(2*fbm2(nS,u*9+o,w*9)-1);v+=sa*f*(.65+.45*rg*rg)*(1-.35*along*along)}
    else if(ty==='valley')v-=sa*f*(1-.25*along*along);
    else if(ty==='plateau'){const top=Math.max(v,A0[Math.round(cy/st)*gx+Math.round(cx/st)]||v)+sa*.5,ff=FALL.steep(d);v=v*(1-ff)+(top+.012*(fbm2(nS,u*14+o,w*14)-.5))*ff}
    else if(ty==='crater'){const rim=Math.exp(-((d-.8)**2)/.012),bowl=d<.8?(1-(d/.8)**2):0;v+=sa*(.32*rim-.5*bowl)}
    A[q]=v<0?0:v>1.5?1.5:v}});
  return A}
 function get(p){
  const t0=performance.now(),land=LANDS.includes(p.land)?p.land:'rolling';p.land=land;
  const fk=[p.W,p.H,land,p.sc,p.wp,p.ph,p.sid].join('|');
  if(!FC||FC.k!==fk){FC={k:fk,F:field(p)};SC=null;HC=null;stats.field++}
  const F=FC.F,{gx,gy,st}=F,GX=gx,GY=gy,ST=st;let A=F.A;
  let hs=-1;const sea=cl(+p.sea||0);
  /* Sea height (12-14 18:00): a number = the water's own height on the same scale as the land (0 = no sea), whatever else is on the map.
     Without it (pieces made before) the older share-of-the-landform Sea level applies, unchanged. */
  if(p.seaH!=null&&p.seaH!==''&&isFinite(+p.seaH)){const v=+p.seaH;hs=v>0?v:-1}
  else if(sea>0){if(!SC||SC.k!==fk){SC={k:fk,s:Float32Array.from(A).sort()};stats.sea++}hs=SC.s[Math.min(A.length-1,Math.floor(A.length*sea))]}
  /* Background land (base 0..1, missing = 1): how much of the landform stays under the sources; the rest settles just below the water (or mid-height without a sea) */
  const BR=p.base==null||p.base===''||!isFinite(+p.base)?1:cl(+p.base),SRC=Array.isArray(p.src)&&p.src.length?p.src:null,RGH=SRC?cl(+p.rough||0):0,sk=(SRC?JSON.stringify(SRC):'')+(BR<1?'|b'+BR:'')+(RGH?'|r'+RGH:'');
  if(SRC||BR<1){const xk=fk+'|'+hs+sk;if(!XC||XC.k!==xk){let A1=A;if(BR<1){const ref=hs>=0?hs:.5;A1=new Float32Array(A.length);for(let q=0;q<A.length;q++)A1[q]=ref+(A[q]-ref)*BR-(1-BR)*.06}XC={k:xk,A:SRC?applySrc(A1,gx,gy,st,p.W,p.H,SRC,p.sid,RGH):A1};stats.src++}A=XC.A}
  const carve=cl(+p.carve||0),riv=cl(+p.riv||0),lak=cl(+p.lake||0),hyd=carve>0||riv>0||lak>0;let W2=null;
  /* while a control or source is being dragged (UW_SCRUB), rivers, lakes and valleys are worked out on a grid half as fine (about 4x less work);
     letting go renders them again at full quality. Land, sea and contour lines stay full detail throughout. */
  let LG=null;const LO=hyd&&typeof window!=='undefined'&&window.UW_SCRUB&&gx>40&&gy>40;
  if(LO){const k1=fk+'|'+hs+'|'+sk+'|'+lak+'|'+carve+'|'+riv;if(!HL||HL.k!==k1){const g2=(gx+1)>>1,h2=(gy+1)>>1,s2=st*2,A2=new Float32Array(g2*h2);
    for(let j=0;j<h2;j++)for(let i=0;i<g2;i++){let t=0,c=0;for(let b=0;b<2;b++)for(let a=0;a<2;a++){const x0=2*i+a,y0=2*j+b;if(x0<gx&&y0<gy){t+=A[y0*gx+x0];c++}}A2[j*g2+i]=t/c}
    const F0=flow(A2,g2,h2,s2,hs,p.sid),Lk=lakes(A2,F0,g2,h2,hs,lak);let B2=A2,F1=F0;if(carve>0){B2=carveA(A2,g2,h2,s2,hs,carve,{acc:F0.acc,lake:Lk.lake});F1=flow(B2,g2,h2,s2,hs,p.sid)}
    let Bf=A;if(carve>0){Bf=new Float32Array(A.length);for(let j=0;j<gy;j++){const v=Math.min(h2-1.001,j/2),jj=v|0,b=v-jj;for(let i=0;i<gx;i++){const u=Math.min(g2-1.001,i/2),ii=u|0,a=u-ii,q=jj*g2+ii,d=((B2[q]-A2[q])*(1-a)+(B2[q+1]-A2[q+1])*a)*(1-b)+((B2[q+g2]-A2[q+g2])*(1-a)+(B2[q+g2+1]-A2[q+g2+1])*a)*b;Bf[j*gx+i]=A[j*gx+i]+d}}}
    HL={k:k1,B:Bf,lake:Lk.lake,nL:Lk.nLakes,R:rivers(B2,F1,Lk.lake,g2,h2,s2,hs,riv),g2,h2,s2};stats.hydroLo=(stats.hydroLo||0)+1}
   A=HL.B;W2={lake:HL.lake,nLakes:HL.nL,rivers:HL.R};LG=HL}
  else if(hyd){const k0=fk+'|'+hs+'|'+sk;if(!HC||HC.k0!==k0){HC={k0,F0:flow(A,gx,gy,st,hs,p.sid),lk:-1,ck:-1,rk:''};stats.hydro++}
   if(HC.lk!==lak){HC.lk=lak;HC.L=lakes(A,HC.F0,gx,gy,hs,lak);HC.ck=-1;HC.rk=''}
   if(HC.ck!==carve){HC.ck=carve;if(carve>0){HC.B=carveA(A,gx,gy,st,hs,carve,{acc:HC.F0.acc,lake:HC.L.lake});HC.F1=flow(HC.B,gx,gy,st,hs,p.sid);stats.hydro++}else{HC.B=A;HC.F1=HC.F0}HC.rk=''}
   if(HC.rk!==String(riv)){HC.rk=String(riv);HC.R=rivers(HC.B,HC.F1,HC.L.lake,gx,gy,st,hs,riv)}
   A=HC.B;W2={lake:HC.L.lake,nLakes:HC.L.nLakes,rivers:HC.R}}
  const bil=(G,gx=GX,gy=GY,st=ST)=>(px,py)=>{let u=px/st,v=py/st;u=u<0?0:u>gx-1.001?gx-1.001:u;v=v<0?0:v>gy-1.001?gy-1.001:v;const i=u|0,j=v|0,a=u-i,b=v-j,q=j*gx+i;return(G[q]*(1-a)+G[q+1]*a)*(1-b)+(G[q+gx]*(1-a)+G[q+gx+1]*a)*b};
  const h=F.exact&&carve<=0&&!SRC&&BR>=1?F.exact:bil(A);
  let top=0;for(let q=0;q<A.length;q++)if(A[q]>top)top=A[q];
  stats.ms=performance.now()-t0;LAST.hs=hs;LAST.top=top;
  return {h,hs,top,A,gx,gy,st,land,lakeAt:W2&&W2.nLakes?(LG?bil(W2.lake,LG.g2,LG.h2,LG.s2):bil(W2.lake)):null,rivers:W2?W2.rivers:[]}}
 const sig=s=>[s.seed,s.ctLand,s.ctSea,s.scale,s.warp].join('|');HSM.set=(k,v)=>{if(HSM.size>64)HSM.clear();return Map.prototype.set.call(HSM,k,v)};
 return {get,LANDS,SEA_AUTO,stats,LAST,HS:HSM,sig,TYPES:FALLT,seaOf:(land,v)=>v==null||v===''||!isFinite(+v)?(SEA_AUTO[land]||0):Math.max(0,Math.min(.85,+v))}})();

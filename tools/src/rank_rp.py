# City B (Rin 12-13 6:50 PM MT): heights by rank, Emphasis separate. Renderer '2026-12-14.cityrank'.
# Rin approved 12-14 03:07 UTC with fixes: Rise keeps its needle (look uses skyline + Order .97), Emphasis keeps the landmark clearly tallest.
_i=src.find('function townCity(');_j=src.find('\nfunction ',_i+10);_b=src[_i:_j]
def TR2(a,b):
  global _b
  assert _b.count(a)==1,(_b.count(a),a[:80]);_b=_b.replace(a,b)
TR2("return CPGf(i,j,h*s*hs*wv*sw)};","if(RKm&&RKm.has(i*4096+j))return RKm.get(i*4096+j)*s*hs*wv*sw;return CPGf(i,j,h*s*hs*wv*sw)};")
TR2("for(const tl of tiles.values()){const {i,j,t}=tl,R=q=>hr(sid,i*4096+j,q);",
 "let RKm=null;if(rverAtLeast('2026-12-14.cityrank')){const L=[],A=[];for(const tl of tiles.values()){if(tl.t!=='lot')continue;const {i,j}=tl,ev=.55*fbm2(n,i*.09+11,j*.09+5)+.45*hr(sid,i*4096+j,20);tl._pz=ev>.22+.62*o.d;A.push(tl)}"
 "const LMK=CPG==='landmark',pr=LMK?'centre':CPG,ord=S.cyOrd==null?(LMK?1:.8):Math.max(0,Math.min(1,+S.cyOrd));"
 "for(const tl of A){const {i,j}=tl,q=P(i+.5,j+.5,0),rn=hr(sid,i*4096+j,77);let sc;if(pr==='random')sc=rn;else if(pr==='centre')sc=1-Math.hypot(q[0]-W/2,(q[1]-H/2)*1.3)/Math.min(W,H);else if(pr==='side')sc=q[0]/W;else if(pr==='ripple')sc=.5+.5*Math.cos(Math.hypot(i-ci,j-cj)*.75);else if(pr==='rows')sc=(((i%4)+4)%4)/3;else if(pr==='ridge')sc=1-Math.abs((q[1]-H*.5)-(q[0]-W*.5)*.3)/H;else sc=fbm2(n,i*.11+3,j*.11+9);tl._sc=sc*ord+rn*(1-ord)}const EM0=S.cyEmph==null?(LMK?.7:0):+S.cyEmph;if(EM0>0&&A.length){let b=A[0];for(const tl of A)if(tl._sc>b._sc)b=tl;LMi=b.i;LMj=b.j}else if(LMK){LMi=null;LMj=null}for(const tl of A)if(!tl._pz||(tl.i===LMi&&tl.j===LMj))L.push(tl);"
 "L.sort((a,b)=>a._sc-b._sc);const nL=L.length,ds=CPG==='landmark'?'flat':({low:'low',mixed:'even',downtown:'skyline',towers:'towers',two:'two',flat:'flat'}[sky]||'even'),Q=u=>ds==='flat'?1.15:ds==='low'?.45+.75*u:ds==='skyline'?.5+10*Math.pow(u,5):ds==='towers'?2.2+7*u:ds==='two'?(u<.82?.9:6.5):.5+6*u;"
 "const EM=S.cyEmph==null?(LMK?.7:0):Math.max(0,Math.min(1,+S.cyEmph)),nx=ds==='flat'||EM<.34?0:EM<.67?1:2,HH=L.map((tl,k)=>Q(nL>1?k/(nL-1):1)*(.92+.16*hr(sid,tl.i*4096+tl.j,22)));if(EM>0&&nL>0){let qm=0;for(let k=0;k<nL-1;k++)qm=Math.max(qm,HH[k]);const hL=ds==='flat'?Math.max(qm*1.2,1.15*(1+10*EM)):Math.max(qm*(1.1+.75*EM),1.15*(1+7*EM));HH[nL-1]=hL;for(let k=0;k<nL-1;k++){const ex=k>=nL-1-nx;HH[k]=Math.min(ex?HH[k]*(1+2*EM):HH[k],(ex?.6:.6)*hL)}}RKm=new Map();L.forEach((tl,k)=>RKm.set(tl.i*4096+tl.j,HH[k]))}\n"
 " for(const tl of tiles.values()){const {i,j,t}=tl,R=q=>hr(sid,i*4096+j,q);")
src=src[:_i]+_b+src[_j:]
src=src.replace("'2026-12-14.cityview'];","'2026-12-14.cityview','2026-12-14.cityrank'];",1)
assert src.count("const RVER='2026-12-14.cityview';")==1
src=src.replace("const RVER='2026-12-14.cityview';","const RVER='2026-12-14.cityrank';")

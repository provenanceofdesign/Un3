# Six mediums foundation pass (12-12 4:44 PM brief). New keys default to today's look; Aurora (shares Flow's engine) unchanged.
# ---- Flow ----
RP(" const ang=(px,py)=>Math.atan2(py-cy,px-cx)+Math.PI/2+(fbm2(n,px/W*sc,py/H*sc)-.5)*tb;",
   " const FF=AU?'waves':(S.flField||'waves'),fx=W*(.3+.4*hr(sid,7,1)),fy=H*(.3+.4*hr(sid,7,2)),fz=(px,py)=>fbm2(n,px/W*sc,py/H*sc)-.5;\n"
   " const ang=FF==='vortex'?(px,py)=>Math.atan2(py-fy,px-fx)+Math.PI/2+.34+fz(px,py)*tb*.6:FF==='converge'?(px,py)=>Math.atan2(fy-py,fx-px)+fz(px,py)*tb*.8:FF==='diverge'?(px,py)=>Math.atan2(py-fy,px-fx)+fz(px,py)*tb*.8:FF==='turb'?(px,py)=>fbm2(n,px/W*sc*1.7+3.1,py/H*sc*1.7+1.3)*Math.PI*(3+o.w*1.6):(px,py)=>Math.atan2(py-cy,px-cx)+Math.PI/2+(fbm2(n,px/W*sc,py/H*sc)-.5)*tb;")
RP("dt=dsep*.5,lw=Math.max(1.3,W/420)*(.7+o.cs/30),","dt=dsep*.5,lw=Math.max(1.3,W/420)*(!AU&&S.flW!=null?+S.flW:(.7+o.cs/30)),")
RP("x.strokeStyle=C.ink;x.lineCap='round';x.lineJoin='round';const Lmax=Math.round((W+H)/st);",
   "x.strokeStyle=C.ink;x.lineCap='round';x.lineJoin='round';const FLN=AU||S.flLen==null?1:Math.max(.02,Math.min(1,+S.flLen)),Lmax=FLN>=1?Math.round((W+H)/st):Math.round((dsep*1.5+FLN*FLN*(W+H)*.5)/st),dtS=AU?dt:dt*(1-.85*Math.max(0,Math.min(1,+S.flConv||0))),FSD=AU?'even':(S.flSeed||'even');")
RP("const R=q=>hr(sid,k,q);const sx=gx+R(2)*dsep,sy=gy+R(3)*dsep;if(near(sx,sy,dsep))continue;",
   "const R=q=>hr(sid,k,q);let sx=gx+R(2)*dsep,sy=gy+R(3)*dsep;if(FSD==='random'){sx=-M/2+R(4)*(W+M);sy=-M/2+R(5)*(H+M)}else if(FSD==='edge'&&gx>dsep*.6&&gx<W-dsep*1.6&&gy>dsep*.6&&gy<H-dsep*1.6)continue;if(near(sx,sy,dsep))continue;")
RP("near(px,py,dt))break;","near(px,py,dtS))break;")
RP("for(let i=1;i<N;i++){const t=i/(N-1),e=Math.min(1,Math.min(t,1-t)*6),",
   "const TP=S.flTaper||'ends';for(let i=1;i<N;i++){const t=i/(N-1),e=TP==='none'?1:TP==='tip'?Math.min(1,(1-t)*1.5+.03):Math.min(1,Math.min(t,1-t)*6),")
RP("  // Drift: a soft comet travels",
   "  {const EN=S.flEnds||'none';if(EN!=='none'&&N>6){x.save();x.globalAlpha=1;x.fillStyle=x.strokeStyle;if(EN==='dots'){x.beginPath();x.arc(pts[0],pts[1],Math.max(2,lw*1.5),0,6.283185);x.fill()}else{const i=N-1,j=Math.max(0,N-5),a=Math.atan2(pts[2*i+1]-pts[2*j+1],pts[2*i]-pts[2*j]),s=Math.max(5,lw*3.4),ex=pts[2*i],ey=pts[2*i+1];x.beginPath();x.moveTo(ex+Math.cos(a)*s*.35,ey+Math.sin(a)*s*.35);x.lineTo(ex-Math.cos(a-.45)*s,ey-Math.sin(a-.45)*s);x.lineTo(ex-Math.cos(a+.45)*s,ey-Math.sin(a+.45)*s);x.closePath();x.fill()}x.restore()}}\n  // Drift: a soft comet travels")
RP("if(AU)AX=auroraBegin(x,W,H,o);else{x.strokeStyle=C.cols[1]","if(AU)AX=auroraBegin(x,W,H,o);else if(S.flGrid!=='off'){x.strokeStyle=C.cols[1]")
# ---- Contours ----
RP("contours(x,W,H,r,C,o){const n=vnz(r),sc=o.sc*.9+1,lv=5+Math.round(o.d*11),","contours(x,W,H,r,C,o){const n=vnz(r),sc=o.sc*.9+1,lv=S.ctLv!=null?Math.max(2,Math.round(+S.ctLv)+1):5+Math.round(o.d*11),")
RP("const bw=Math.max(1,W/700)*(.6+o.cs/22),lu=","const bw=Math.max(1,W/700)*(S.ctW!=null?+S.ctW:(.6+o.cs/22)),lu=")
# ---- Aurora ----
RP("NC=1+Math.round(o.d*4),step=Math.max(1,W/650),","NC=+S.auCur?Math.max(1,Math.min(3,Math.round(+S.auCur))):1+Math.round(o.d*4),HZc=Math.max(0,Math.min(.6,+S.auHz||0)),CWd=S.auW?Math.max(.2,+S.auW):1,step=Math.max(1,W/650),")
RP("base=H*(.32+.42*(NC>1?c/(NC-1)*.8+R(1)*.2:R(1)))","base=(1-HZc)*H*(.32+.42*(NC>1?(+S.auCur?.1+c/(NC-1)*.5+R(1)*.1:c/(NC-1)*.8+R(1)*.2):R(1)))")
RP("n(u*1.7+c*5.1+drift*.4,9.3+c*2.7))*sstep(lo-.2,lo+.3,n(u*.7+c*2.3+40,3.1+c))","n(u/CWd*1.7+c*5.1+drift*.4,9.3+c*2.7))*sstep(lo-.2,lo+.3,n(u/CWd*.7+c*2.3+40,3.1+c))")
RP(" a.globalAlpha=1;auroraEnd(x,o)}"," a.globalAlpha=1;if(HZc>0)try{auHorizon(x,a,W,H,HZc)}catch(_){}auroraEnd(x,o)}\nfunction auHorizon(x,a,W,H,HZ){const p=PALE(),Hy=H*(1-HZ),k=a.getTransform().a||1,cw=a.canvas.width,ch=a.canvas.height,hp=Math.round(Hy*k);\n x.save();const gg=x.createLinearGradient(0,Hy,0,H);const lo0=[...p.s.filter(Boolean)].sort((q,w)=>relL(hex(q))-relL(hex(w)))[0]||p.bg;gg.addColorStop(0,shadeC(lo0,.7));gg.addColorStop(1,shadeC(lo0,.4));x.fillStyle=gg;x.fillRect(0,Hy,W,H-Hy);x.restore();\n a.save();a.setTransform(1,0,0,1,0,0);a.globalCompositeOperation='source-over';let tmp=null;if(S.auRef==='on'){tmp=document.createElement('canvas');tmp.width=cw;tmp.height=ch;tmp.getContext('2d').drawImage(a.canvas,0,0)}a.clearRect(0,hp,cw,ch-hp);\n if(tmp){a.globalCompositeOperation='lighter';const sh=Math.max(2,Math.round(3*k));const sq=hp/Math.max(1,ch-hp);for(let y=hp;y<ch;y+=sh){const d=y-hp,sy=Math.round(hp-(d+sh)*sq);if(sy<0)break;const f=1-d/Math.max(1,ch-hp);a.globalAlpha=Math.min(1,.95*f+.15);const off=Math.sin(d*.09/k)*Math.min(6*k,d*.05);a.drawImage(tmp,0,sy,cw,Math.max(1,Math.round(sh*sq)),off,y,cw,sh)}}\n a.restore();x.save();x.globalAlpha=.35;x.strokeStyle=shadeC(p.bg,1.6);x.lineWidth=Math.max(1,W/900);x.beginPath();x.moveTo(0,Hy);x.lineTo(W,Hy);x.stroke();x.restore()}")
# ---- City ----
RP("DET=S.cyDet||['windows','roofs','trees','cars','lines'],has=k=>DET.includes(k);","DET=S.cyDet||['windows','roofs','trees','cars','lines'],has=k=>DET.includes(k);const CFM=S.marks||'blocks',CPR=Math.max(-1,Math.min(1,+S.cyProp||0)),CNEW=rverAtLeast('2026-12-12.six')&&(CFM==='towers'||CFM==='slabs'||CPR!==0);")
RP("const h=heightAt(i,j,R(22)),m=.08+R(23)*.12,u0=m,v0=m+R(24)*.06,u1=1-m*(.6+R(25)),v1=1-m;",
   "let h=heightAt(i,j,R(22)),m=.08+R(23)*.12;const _r24=R(24),_r25=R(25);if(CNEW){m=Math.max(.02,Math.min(.36,m*(1-.6*CPR)+(CFM==='towers'?.09:0)));h*=(CPR>0?1-.62*CPR:1-.45*CPR)*(CFM==='towers'?1.6:CFM==='slabs'?.8:1)}let u0=m,v0=m+_r24*.06,u1=1-m*(.6+_r25),v1=1-m;if(CNEW&&CFM==='slabs'){if(R(34)<.5){u0=.04;u1=.96;v0=.3+_r24*.06;v1=.7}else{v0=.04;v1=.96;u0=.3;u1=.7+_r25*.04}}")
RP("const house=h<s*1.05&&R(26)<.7,","const house=h<s*1.05&&R(26)<.7&&!(CNEW&&CFM!=='blocks'),")
RP("k=mk==='towers'?14:mk==='low'?3:8,","k=mk==='towers'?14:mk==='low'||mk==='slabs'?3:8,")
RP("marks:{blocks:'Blocks',towers:'Towers',low:'Low rise'}","marks:{blocks:'Blocks',towers:'Towers',slabs:'Slabs',low:'Low rise'}")
# ---- Chart ----
RP(" const nb=Math.max(3,Math.round(5+o.d*10)),sc2="," const REL=S.chRel||(TR==='scatter'?'scatter':'trend'),NCL=Math.max(1,Math.min(6,Math.round(S.chClu==null?3:+S.chClu))),CL=[...Array(NCL)].map((_,i)=>[.16+.68*R(i+200,1),.18+.64*R(i+200,2)]),REM=REL==='clusters'?(t,v,k,j)=>{const c=CL[k%NCL],a=R(k+j+300,1)*6.283185,d=Math.sqrt(R(k+j+300,2))*(.04+o.w*.09)*(j?1:.7);return[Math.min(.96,Math.max(.04,c[0]+Math.cos(a)*d)),Math.min(.95,Math.max(.05,c[1]+Math.sin(a)*d*1.15))]}:REL==='cycle'?(t,v,k,j)=>{const a=t*6.283185*.97-1.2,d=(R(k+j+300,3)-.5)*(.02+o.w*.12);return[.5+(.36+d)*Math.cos(a),.5+(.33+d)*Math.sin(a)]}:(t,v)=>[t,v];\n const nb=Math.max(3,Math.round(5+o.d*10)),sc2=")
RP("blobs.push([t*PW+Math.cos(o.ph+k*1.3)*ob*PW,v*PH+Math.sin(o.ph+k*1.3)*ob*PH,rad,col,t0])","{const q=REM(t,v,k,0);blobs.push([q[0]*PW+Math.cos(o.ph+k*1.3)*ob*PW,q[1]*PH+Math.sin(o.ph+k*1.3)*ob*PH,rad,col,t0])}")
RP("pts.push([X0+t*PW,Y0+v*PH,o.hl&&R(k+50,9)<.22*o.hk])","{const q=REM(t,v,k,50);pts.push([X0+q[0]*PW,Y0+q[1]*PH,o.hl&&R(k+50,9)<.22*o.hk])}")
RP("f.beginPath();for(let i=0;i<=60;i++){const t=i/60,yy=(tY(t,b+20)+(b-1)*.05)*PH;i?f.lineTo(t*PW,yy):f.moveTo(t*PW,yy)}","f.beginPath();if(REL==='clusters'){for(const c of CL){const rr=Math.min(PW,PH)*(.07+.05*b);f.moveTo(c[0]*PW+rr,c[1]*PH);f.arc(c[0]*PW,c[1]*PH,rr,0,6.283185)}}else for(let i=0;i<=60;i++){const t=i/60;let xx=t*PW,yy=(tY(t,b+20)+(b-1)*.05)*PH;if(REL==='cycle'){const a=t*6.283185;xx=(.5+(.36+(b-1)*.05)*Math.cos(a))*PW;yy=(.5+(.33+(b-1)*.05)*Math.sin(a))*PH}i?f.lineTo(xx,yy):f.moveTo(xx,yy)}")
RP("else{for(const [bx,by,rad,col] of blobs){if(FS==='bubbles')","else if(FS!=='none'){for(const [bx,by,rad,col] of blobs){if(FS==='bubbles')")
RP("x.strokeStyle=inkA(.08);x.lineWidth=1;x.beginPath();for(let i=0;i<=dec;i++){const gx=X0+PW*i/dec;x.moveTo(gx,Y0);x.lineTo(gx,Y0+PH)}for(const v of yt){const gy=Y0+PH*lv(v);x.moveTo(X0,gy);x.lineTo(X0+PW,gy)}x.stroke();",
   "const AXM=S.chAxes||'log',XN=AXM==='linear'?5:dec,YT=AXM==='linear'?[0,20,40,60,80,100]:yt,LV=AXM==='linear'?v=>1-v/100:lv;if(S.chGrid!=='off'){x.strokeStyle=inkA(.08);x.lineWidth=1;x.beginPath();for(let i=0;i<=XN;i++){const gx=X0+PW*i/XN;x.moveTo(gx,Y0);x.lineTo(gx,Y0+PH)}for(const v of YT){const gy=Y0+PH*LV(v);x.moveTo(X0,gy);x.lineTo(X0+PW,gy)}x.stroke()}")
RP("const sup=['⁻⁴','⁻³','⁻²','⁻¹','',''];for(let i=0;i<dec;i++){const lab=i<4?'10'+sup[i]:i===4?'1':'10';x.fillText(lab,X0+PW*i/dec,Y0+PH+fs*.6)}\n x.textAlign='right';x.textBaseline='middle';for(const v of yt)x.fillText(String(v),X0-fs*.6,Y0+PH*lv(v));",
   "const sup=['⁻⁴','⁻³','⁻²','⁻¹','',''];if(AXM==='log'){for(let i=0;i<dec;i++){const lab=i<4?'10'+sup[i]:i===4?'1':'10';x.fillText(lab,X0+PW*i/dec,Y0+PH+fs*.6)}}else if(AXM==='linear'){for(let i=0;i<=XN;i++)x.fillText(String(i*20),X0+PW*i/XN,Y0+PH+fs*.6)}\n x.textAlign='right';x.textBaseline='middle';if(AXM!=='hidden')for(const v of YT)x.fillText(String(v),X0-fs*.6,Y0+PH*LV(v));")
RP("  else if(DS==='tick'){","  else if(DS==='none'){}\n  else if(DS==='tick'){")
# ---- Diagram ----
RP("NA=Math.round(S.dgN==null?18:+S.dgN);\n","NA=Math.round(S.dgN==null?18:+S.dgN);\n if(S.dgLay&&S.dgLay!=='lanes'&&window.__dgGraph){window.__dgGraph(x,W,H,r,C,o,{L,fs,cs,HD,AR,HT,NG,DM,NA});return}\n")
RP(" const arrow=(x1,y1,x2,y2,col)=>{ai++;"," const DN=rverAtLeast('2026-12-12.six'),rq=q=>DN?hr(o.sid,ai*13+q,211):r();\n const arrow=(x1,y1,x2,y2,col)=>{ai++;")
RP("const mxx=x1+(x2-x1)*(.5+(r()-.5)*","const mxx=x1+(x2-x1)*(.5+(rq(1)-.5)*")
RP("const lp=AR==='loop',mx=(x1+x2)/2+(r()-.5)*W*","const lp=AR==='loop',mx=(x1+x2)/2+(rq(2)-.5)*W*")
RP("my=Math.min(y1,y2)-r()*H*(lp?","my=Math.min(y1,y2)-rq(3)*H*(lp?")
RP("for(let i=0;i<NA;i++){const x1=bx+r()*bw,y1=by+r()*bh;arrow(x1,y1,bx+r()*bw,by+r()*bh,r()<.6?C.ink:C.acc);","for(let i=0;i<NA;i++){const sR=q=>DN?hr(o.sid,i,221+q):r();const x1=bx+sR(0)*bw,y1=by+sR(1)*bh,x2=bx+sR(2)*bw,y2=by+sR(3)*bh,cA=sR(4)<.6?C.ink:C.acc;arrow(x1,y1,x2,y2,cA);")
# identities as picker descriptions (Rin confirmed 12-12 5:05 PM)
RP("contours:{n:'Contours',d:'Map lines with shading, trails and labels',","contours:{n:'Contours',d:'Maps of places that don\\'t exist.',")
RP("city:{n:'City',d:'An isometric city of coloured blocks',","city:{n:'City',d:'Architecture nobody lives in.',")
RP("flow:{n:'Flow',d:'Curves flowing over a chart grid',","flow:{n:'Flow',d:'Direction without a destination.',")
RP("aurora:{n:'Aurora',d:'Curtains of northern light over a starry sky',","aurora:{n:'Aurora',d:'Light from a sun that isn\\'t there.',")
RP("chart:{n:'Chart',d:'A data chart with glowing colour clouds and labelled dots',","chart:{n:'Chart',d:'Evidence for nothing.',")
RP("diagram:{n:'Diagram',d:'Arrows, hatching and labels, like a design diagram'","diagram:{n:'Diagram',d:'Relationships between nothing.'")
RP("glyphs:{n:'Glyphs',d:'Letters from many alphabets'}","glyphs:{n:'Glyphs',d:'Writing that doesn\\'t say anything.'}")
RP(" const fs=Math.max(10,o.cs*1.05),num=(S.marks||'numbers')==='numbers',pad=g*.6;"," if(S.flGrid==='off')return;const fs=Math.max(10,o.cs*1.05),num=(S.marks||'numbers')==='numbers',pad=g*.6;")
RP("const N=Math.round(S.chN==null?14:+S.chN),TR=S.chTrend||'down',","const N=Math.round(S.chN==null?14:+S.chN),TR=S.chRel==='scatter'?'scatter':(S.chTrend||'down'),")

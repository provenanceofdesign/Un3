# City round 3, part 1 (Rin 12-14 02:38 UTC, City thread spec city-audit/r2/spec-round3.md): View angle (A) and Drawing modes (D/H2).
# All new behaviour hangs off NEW key values (cyRot/cyElev away from 45/35.264, cyRep hatched/silhouette), so saved art renders the same.
# The one change to an existing value (outline-only pieces get drawing ground + tree symbols) is gated by renderer '2026-12-14.cityview'.
# Generation (tiles, keep tests, greenery, heights, progression) keeps the iso projection; only drawing uses the view projection.
_i=src.find('function townCity(');assert _i>0 and src.count('function townCity(')==1
_j=src.find('\nfunction ',_i+10);_b=src[_i:_j]
def TR(a,b):
  global _b
  assert _b.count(a)==1,(_b.count(a),a[:80]);_b=_b.replace(a,b)

# --- projection: P = iso until VW (set after generation); then the view projection when the angle is not the default
TR("let FK=1,FX=0,FY=0;const P=(i,j,z)=>FK===1&&FX===0&&FY===0?[ox+(i-j)*hx,oy+(i+j)*hy-z]:[FX+FK*(ox+(i-j)*hx),FY+FK*(oy+(i+j)*hy-z)];",
 "let FK=1,FX=0,FY=0,VW=false;const CVS=rverAtLeast('2026-12-14.cityview'),VRd=S.cyRot==null||!isFinite(+S.cyRot)?45:((+S.cyRot%360)+360)%360,VEd=S.cyElev==null||!isFinite(+S.cyElev)?35.264:Math.max(0,Math.min(90,+S.cyElev)),VD=Math.abs(VRd-45)>1e-6||Math.abs(VEd-35.264)>.01,VAr=VRd*Math.PI/180,cA=VD?Math.cos(VAr):Math.SQRT1_2,sA=VD?Math.sin(VAr):Math.SQRT1_2,Lg=s*1.22474,kY=Math.sin(VEd*Math.PI/180),kZ=Math.cos(VEd*Math.PI/180)/.816497;"
 "const P0=(i,j,z)=>FK===1&&FX===0&&FY===0?[ox+(i-j)*hx,oy+(i+j)*hy-z]:[FX+FK*(ox+(i-j)*hx),FY+FK*(oy+(i+j)*hy-z)];"
 "const PVw=(i,j,z)=>{const di=i-c0,dj=j-c0;return[W/2+(di*cA-dj*sA)*Lg,H/2+(di*sA+dj*cA)*Lg*kY-z*kZ]};"
 "const P=(i,j,z)=>{if(!(VW&&VD))return P0(i,j,z);const q=PVw(i,j,z);return FK===1&&FX===0&&FY===0?q:[FX+FK*q[0],FY+FK*q[1]]};const DEP=(i,j)=>i*sA+j*cA;"
 "const RCAP=Math.hypot(W/(2*Lg),H/(2*Lg*.57735))*1.15+2,VVIS=(i,j)=>{if(Math.hypot(i+.5-c0,j+.5-c0)>RCAP)return false;const q=PVw(i,j,0);return q[0]>-s*3&&q[0]<W+s*3&&q[1]>-s*3&&q[1]<H+s*20};"
 # drawing-mode settings
 "const DM=k=>k==='outline'||k==='hatched'||k==='silhouette'||k==='wire',GDM=CRP.every(DM)&&(CRP.includes('hatched')||CRP.includes('silhouette')||CVS&&CRP.includes('outline')),SILg=GDM&&CRP.every(k=>k==='silhouette'),"
 "HSP=Math.max(.04,Math.min(.6,S.cyHsp==null?.15:+S.cyHsp)),HANG=(S.cyHang==null?45:+S.cyHang)*Math.PI/180,LWb=Math.max(.5,s/62)*({hairline:.5,fine:.75,pen:1,marker:1.5}[S.cyHlw]||1),SHD=Math.max(0,Math.min(1,S.cyShd==null?.5:+S.cyShd)),SKT=Math.max(0,Math.min(1,+S.cySkt||0));"
 "let QK=1,QS=-1,QT=1;"
 "const HIN=(pts,sp,ag,lw,al)=>{x.save();x.beginPath();x.moveTo(...pts[0]);for(let q=1;q<pts.length;q++)x.lineTo(...pts[q]);x.closePath();x.clip();let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of pts){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1])}const Lh=(b-a)+(d-c)+2,ca=Math.cos(ag),sa=Math.sin(ag),mx=(a+b)/2,my=(c+d)/2;sp=Math.max(.8,sp);x.beginPath();for(let t=-Lh;t<Lh;t+=sp){const cx=mx-sa*t,cy=my+ca*t;x.moveTo(cx-ca*Lh,cy-sa*Lh);x.lineTo(cx+ca*Lh,cy+sa*Lh)}x.strokeStyle=C.ink;x.globalAlpha=al;x.lineWidth=lw;x.stroke();x.restore()};"
 "const EDG=(pts,lw)=>{x.strokeStyle=C.ink;x.lineWidth=lw;x.lineJoin='round';x.lineCap='round';x.beginPath();if(SKT>0){const e=s*.035*SKT*3;for(let q=0;q<pts.length;q++){const a=pts[q],b=pts[(q+1)%pts.length],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,jt=(hr(sid,(Math.round(a[0]*3)*7919+Math.round(a[1]*3))|0,5)-.5)*e*.5;x.moveTo(a[0]-ux*e+uy*jt,a[1]-uy*e-ux*jt);x.lineTo(b[0]+ux*e+uy*jt,b[1]+uy*e-ux*jt)}}else{x.moveTo(...pts[0]);for(let q=1;q<pts.length;q++)x.lineTo(...pts[q]);x.closePath()}x.stroke()};"
 "const HPAINT=(pts,k,sg,top)=>{x.beginPath();x.moveTo(...pts[0]);for(let q=1;q<pts.length;q++)x.lineTo(...pts[q]);x.closePath();x.fillStyle=bgc;x.fill();if(k<.985){const base=s*HSP,sp=k>.86?base*1.3:k>.72?base*.8:base*.55;HIN(pts,sp,sg*HANG,LWb*.6,.75);if(k<.93*Math.min(1.08,SHD*2))HIN(pts,sp*1.05,-sg*HANG,LWb*.5,.55);if(k<.7*SHD*2)HIN(pts,sp*1.2,0,LWb*.4,.45)}EDG(pts,top?LWb:LWb*.9)};")

# --- reps: hatched + silhouette join the per-building share-out
TR("const CRPo=['solid','outline','wire'].filter(k=>CRP.includes(k))","const CRPo=['solid','outline','wire','hatched','silhouette'].filter(k=>CRP.includes(k))")

# --- field under a turned view: keep the tiles the view can see too (types are per-tile, so the city itself does not change)
TR("const [px,py]=P(i,j,0);if(px<-s*3||px>W+s*3||py<-s*3||py>H+s*20)continue;",
   "const [px,py]=P(i,j,0);if((px<-s*3||px>W+s*3||py<-s*3||py>H+s*20)&&!(VD&&CA==='field'&&VVIS(i,j)))continue;")

# --- ground: drawing modes (lots/parks = background, roads outlined, water outlined + strokes, silhouette = background only)
TR("const __gd=()=>{const GD=CA==='field'?ground:light?mix(bgc,.12,'#000000'):mix(bgc,.16,'#ffffff');x.fillStyle=CA==='field'?ground:bgc;x.fillRect(0,0,W,H);",
   "const __gd=()=>{const GD=CA==='field'?ground:light?mix(bgc,.12,'#000000'):mix(bgc,.16,'#ffffff');x.fillStyle=CA==='field'&&!GDM?ground:bgc;x.fillRect(0,0,W,H);")
TR("if(CA==='island'){const hz=s*1.6,L=mix(GD,light?.3:.45,'#000000'),Rr=mix(GD,light?.48:.6,'#000000'),has_=(i,j)=>{const t=tiles.get(i*4096+j);return t&&t.t!=='void'};for(const tl of tiles.values()){",
   "if(CA==='island'){const hz=s*1.6,L=mix(GD,light?.3:.45,'#000000'),Rr=mix(GD,light?.48:.6,'#000000'),has_=(i,j)=>{const t=tiles.get(i*4096+j);return t&&t.t!=='void'};"
   "if(VD||GDM){const F=[];for(const tl of tiles.values()){if(tl.t==='void')continue;const {i,j}=tl;const jv=cA>0?1:0;if(Math.abs(cA)>1e-6&&!has_(i,cA>0?j+1:j-1))F.push([DEP(i+.5,j+jv),[P(i,j+jv,0),P(i+1,j+jv,0),P(i+1,j+jv,-hz),P(i,j+jv,-hz)],L]);const iv=sA>0?1:0;if(Math.abs(sA)>1e-6&&!has_(sA>0?i+1:i-1,j))F.push([DEP(i+iv,j+.5),[P(i+iv,j,0),P(i+iv,j+1,0),P(i+iv,j+1,-hz),P(i+iv,j,-hz)],Rr])}"
   "F.sort((a,b)=>a[0]-b[0]);for(const f of F){const q=f[1];if(SILg){x.fillStyle=C.ink;x.beginPath();x.moveTo(...q[0]);for(let k=1;k<4;k++)x.lineTo(...q[k]);x.closePath();x.fill();continue}if(GDM){x.beginPath();x.moveTo(...q[0]);for(let k=1;k<4;k++)x.lineTo(...q[k]);x.closePath();x.fillStyle=bgc;x.fill();if(CRP.includes('hatched'))HIN(q,s*HSP*.8,Math.PI/2,LWb*.5,.6);EDG(q,LWb*.9);continue}x.fillStyle=f[2];x.beginPath();x.moveTo(...q[0]);for(let k=1;k<4;k++)x.lineTo(...q[k]);x.closePath();x.fill()}}else "
   "for(const tl of tiles.values()){")
TR("for(const tl of tiles.values()){const {i,j,t}=tl;if(t==='void')continue;dia(i,j,",
   "if(GDM){const isR=t=>t==='road'||t==='bridge',T_=(i,j)=>{const q=tiles.get(i*4096+j);return q?q.t:'void'},ed=(a,b)=>{x.moveTo(...a);x.lineTo(...b)};if(!SILg){x.save();x.strokeStyle=C.ink;x.lineWidth=LWb*.7;x.lineCap='round';x.globalAlpha=.8;x.beginPath();for(const tl of tiles.values()){const {i,j,t}=tl;if(!isR(t)&&t!=='water')continue;const same=q=>t==='water'?q==='water':isR(q);if(!same(T_(i,j-1)))ed(P(i,j,0),P(i+1,j,0));if(!same(T_(i,j+1)))ed(P(i,j+1,0),P(i+1,j+1,0));if(!same(T_(i-1,j)))ed(P(i,j,0),P(i,j+1,0));if(!same(T_(i+1,j)))ed(P(i+1,j,0),P(i+1,j+1,0))}x.stroke();x.globalAlpha=.45;x.lineWidth=LWb*.5;x.beginPath();for(const tl of tiles.values()){if(tl.t!=='water')continue;const {i,j}=tl;if(hr(sid,i*4096+j,11)<.35){ed(P(i+.2,j+.4,0),P(i+.7,j+.4,0));ed(P(i+.35,j+.65,0),P(i+.8,j+.65,0))}}x.stroke();x.restore()}}"
   "else for(const tl of tiles.values()){const {i,j,t}=tl;if(t==='void')continue;dia(i,j,")
TR("if(has('lines')){x.strokeStyle=LINE;","if(has('lines')&&!SILg){x.strokeStyle=GDM?C.ink:LINE;if(GDM)x.globalAlpha=.45;")
TR("x.setLineDash([s*.18,s*.22]);x.globalAlpha=.8;","x.setLineDash([s*.18,s*.22]);x.globalAlpha=GDM?.45:.8;")
TR("x.fillStyle=LINE;x.globalAlpha=.75;for(const tl of tiles.values()){if(!(tl.ri&&tl.rj)","x.fillStyle=GDM?C.ink:LINE;x.globalAlpha=GDM?.4:.75;for(const tl of tiles.values()){if(!(tl.ri&&tl.rj)")
# field ground is drawn after generation when the view is turned or drawing ground is on
TR("}};if(CA==='field')__gd();","}};if(CA==='field'&&!VD)__gd();")
TR("if(CA!=='field'){let x0=1e9","VW=true;if(CA!=='field'){let x0=1e9")
TR(" if(CA!=='field')__gd();\n"," if(CA!=='field'||VD)__gd();\n")
TR("for(const tl of tiles.values())if(tl.t==='plaza'){","if(!GDM)for(const tl of tiles.values())if(tl.t==='plaza'){")

# --- depth order under a turned view: lot depth + each object's own offset (equals today's order at the default)
TR("objs.sort((a,b)=>a.d-b.d);","if(VD)for(const ob of objs)ob.dd=DEP(ob.i,ob.j)+(ob.d-ob.i-ob.j)*(sA+cA)/2;objs.sort(VD?(a,b)=>a.dd-b.dd:(a,b)=>a.d-b.d);")

# --- quad: hatched + silhouette paint
TR("x.closePath();if(REPm==='wire'){",
   "x.closePath();if(REPm==='silhouette'){x.fillStyle=C.ink;x.fill();x.strokeStyle=C.ink;x.lineWidth=.6;x.stroke();return}if(REPm==='hatched'){HPAINT([a,b,c,d],QK,QS,QT);return}if(REPm==='wire'){")

# --- box: visible faces follow the view; Lambert shade; at the default the same faces and shades as today
TR("const box=(I,J,u0,v0,u1,v1,z0,z1,col)=>{const p_=(u,v,z)=>P(I+u,J+v,z);\n  quad(p_(u0,v1,z1),p_(u1,v1,z1),p_(u1,v1,z0),p_(u0,v1,z0),sh(col,.82));quad(p_(u1,v0,z1),p_(u1,v1,z1),p_(u1,v1,z0),p_(u1,v0,z0),sh(col,.64));quad(p_(u0,v0,z1),p_(u1,v0,z1),p_(u1,v1,z1),p_(u0,v1,z1),col);if(REPm==='outline'&&z1-z0>s*.6){x.beginPath();for(let z=z0+s*.34;z<z1-s*.12;z+=s*.34){x.moveTo(...p_(u0,v1,z));x.lineTo(...p_(u1,v1,z));x.lineTo(...p_(u1,v0,z))}",
   "const VF=VD?cA>0:true,UF=VD?sA>0:true,LAM=(nx,ny)=>{const sx=nx*cA-ny*sA,dp=nx*sA+ny*cA;return .55+.2546*dp-.1273*sx},KV=VD?LAM(0,VF?1:-1):.82,KU=VD?LAM(UF?1:-1,0):.64;"
   "const box=(I,J,u0,v0,u1,v1,z0,z1,col)=>{const p_=(u,v,z)=>P(I+u,J+v,z),vv=VF?v1:v0,uu=UF?u1:u0;\n  QK=KV;QS=-1;QT=0;quad(p_(u0,vv,z1),p_(u1,vv,z1),p_(u1,vv,z0),p_(u0,vv,z0),sh(col,KV));QK=KU;QS=1;quad(p_(uu,v0,z1),p_(uu,v1,z1),p_(uu,v1,z0),p_(uu,v0,z0),sh(col,KU));QK=1;QS=-1;QT=1;quad(p_(u0,v0,z1),p_(u1,v0,z1),p_(u1,v1,z1),p_(u0,v1,z1),col);if(REPm==='outline'&&z1-z0>s*.6){x.beginPath();for(let z=z0+s*.34;z<z1-s*.12;z+=s*.34){x.moveTo(...p_(UF?u0:u1,vv,z));x.lineTo(...p_(uu,vv,z));x.lineTo(...p_(uu,VF?v0:v1,z))}")

# --- per-object rep: cars follow the drawing mode when the ground is drawn
TR("REPm=ob.k==='tree'||ob.k==='car'?'solid':","REPm=ob.k==='tree'?'solid':ob.k==='car'?(GDM?(CRPo.find(DM)||'solid'):'solid'):")

# --- trees: symbols in drawing modes; heights follow elevation under a turned view
TR("if(ob.k==='tree'){const [tx,ty]=P(ob.i,ob.j,0),rr=s*(.16+ob.R(1)*.12),th=s*(.18+ob.R(2)*.15);",
   "if(ob.k==='tree'&&GDM){const [tx,ty]=P(ob.i,ob.j,0),rr=s*(.16+ob.R(1)*.12)*FK,th=s*(.18+ob.R(2)*.15)*FK*(VD?kZ:1),kd=ob.R(3);x.save();x.strokeStyle=C.ink;x.lineWidth=LWb*.8;x.lineCap='round';x.beginPath();x.moveTo(tx,ty);x.lineTo(tx,ty-th);x.stroke();const cy=ty-th-rr*.7;let pts=null;x.beginPath();if(kd<.4)x.arc(tx,cy,rr*.8,0,6.283185);else if(kd<.7){pts=[[tx,cy-rr*1.25],[tx+rr*.8,cy+rr*.55],[tx-rr*.8,cy+rr*.55]];x.moveTo(...pts[0]);x.lineTo(...pts[1]);x.lineTo(...pts[2]);x.closePath()}else x.ellipse(tx,cy-rr*.2,rr*.55,rr*1.05,0,0,6.283185);"
   "if(SILg||REPm0==='silhouette'){x.fillStyle=C.ink;x.fill()}else{x.fillStyle=bgc;x.fill();if(CRP.includes('hatched')){x.save();x.clip();x.beginPath();const sp=Math.max(1,s*HSP*1.1*FK);for(let t=-rr*3;t<rr*3;t+=sp){x.moveTo(tx+t-rr*2,cy-rr*2);x.lineTo(tx+t+rr*2,cy+rr*2)}x.globalAlpha=.5;x.lineWidth=LWb*.45;x.stroke();x.restore();x.beginPath();if(kd<.4)x.arc(tx,cy,rr*.8,0,6.283185);else if(kd<.7){x.moveTo(...pts[0]);x.lineTo(...pts[1]);x.lineTo(...pts[2]);x.closePath()}else x.ellipse(tx,cy-rr*.2,rr*.55,rr*1.05,0,0,6.283185)}x.lineWidth=LWb*.8;x.stroke()}x.restore();continue}"
   "if(ob.k==='tree'){const [tx,ty]=P(ob.i,ob.j,0),rr=s*(.16+ob.R(1)*.12),th=s*(.18+ob.R(2)*.15)*(VD?kZ:1);")
TR("for(const ob of objs){const {i,j}=ob;REPm=","for(const ob of objs){const {i,j}=ob;const REPm0=CRPm(hr(sid,i*4096+j,88));REPm=")

# --- windows: faces follow the view; in hatched they are ink decals
TR("const {u0,v0,u1,v1,h,col,R}=ob;","const {u0,v0,u1,v1,h,col,R}=ob;const wv_=VF?v1:v0,wu_=UF?u1:u0;")
TR("if(has('windows')&&REPm==='solid'){const fl=","if(has('windows')&&(REPm==='solid'||REPm==='hatched')){const fl=")
TR("const on=!light&&lit<.35&&flick;x.fillStyle=on?litC:winC;x.globalAlpha=on?.95:light?.28:.55;",
   "const on=REPm!=='hatched'&&!light&&lit<.35&&flick;x.fillStyle=REPm==='hatched'?C.ink:on?litC:winC;x.globalAlpha=REPm==='hatched'?.34:on?.95:light?.28:.55;")
TR("A=p2(uu0,v1,zz1);Bq=p2(uu1,v1,zz1);Cq=p2(uu1,v1,zz0);D=p2(uu0,v1,zz0)","A=p2(uu0,wv_,zz1);Bq=p2(uu1,wv_,zz1);Cq=p2(uu1,wv_,zz0);D=p2(uu0,wv_,zz0)")
TR("A=p2(u1,vv0,zz1);Bq=p2(u1,vv1,zz1);Cq=p2(u1,vv1,zz0);D=p2(u1,vv0,zz0)","A=p2(wu_,vv0,zz1);Bq=p2(wu_,vv1,zz1);Cq=p2(wu_,vv1,zz0);D=p2(wu_,vv0,zz0)")
# house windows (v1 face)
TR("const a=p2(uu,v1,z1),b=p2(uu+(u1-u0)*.14,v1,z1),c=p2(uu+(u1-u0)*.14,v1,z0),d=p2(uu,v1,z0);","const a=p2(uu,wv_,z1),b=p2(uu+(u1-u0)*.14,wv_,z1),c=p2(uu+(u1-u0)*.14,wv_,z0),d=p2(uu,wv_,z0);")

# --- house gable roofs under a turned view: far slope, gable end facing the viewer, near slope
TR("if(alongI){const vm=(v0+v1)/2;",
   "if(VD){const vm=(v0+v1)/2,um=(u0+u1)/2,tri=(a,b,c,f)=>{x.fillStyle=f;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.lineTo(...c);x.closePath();x.fill();line()};"
   "if(alongI){const S0=()=>quad(p_(u0,v0,wall),p_(u1,v0,wall),p_(u1,vm,wall+rh),p_(u0,vm,wall+rh),sh(roof,.9)),S1=()=>quad(p_(u0,v1,wall),p_(u1,v1,wall),p_(u1,vm,wall+rh),p_(u0,vm,wall+rh),roof),ue=UF?u1:u0;(VF?S0:S1)();tri(p_(ue,v0,wall),p_(ue,v1,wall),p_(ue,vm,wall+rh),sh(col,KU));(VF?S1:S0)()}"
   "else{const S0=()=>quad(p_(u0,v0,wall),p_(u0,v1,wall),p_(um,v1,wall+rh),p_(um,v0,wall+rh),sh(roof,.9)),S1=()=>quad(p_(u1,v0,wall),p_(u1,v1,wall),p_(um,v1,wall+rh),p_(um,v0,wall+rh),roof),ve=VF?v1:v0;(UF?S0:S1)();tri(p_(u0,ve,wall),p_(u1,ve,wall),p_(um,ve,wall+rh),sh(col,KV));(UF?S1:S0)()}}"
   "else if(alongI){const vm=(v0+v1)/2;")

# roof gardens: a drawn outline in drawing modes, not a green fill
TR("x.fillStyle=GRASS;x.beginPath();x.moveTo(...a2);x.lineTo(...b2);x.lineTo(...c2);x.lineTo(...d3);x.closePath();x.fill();",
   "if(GDM){if(REPm!=='silhouette'){x.fillStyle=bgc;x.beginPath();x.moveTo(...a2);x.lineTo(...b2);x.lineTo(...c2);x.lineTo(...d3);x.closePath();x.fill();EDG([a2,b2,c2,d3],LWb*.6)}}else{x.fillStyle=GRASS;x.beginPath();x.moveTo(...a2);x.lineTo(...b2);x.lineTo(...c2);x.lineTo(...d3);x.closePath();x.fill();}")
# --- H5 plinth (island): 'tiled' (today), 'round' (disc, smooth side band, content outside not drawn), 'none' (land floats).
#     The land is decided first; the plinth only hides what falls outside the disc.
TR("const DM=k=>","const PLN=CA==='island'&&(S.cyPlinth==='round'||S.cyPlinth==='none')?S.cyPlinth:'tiled',RNDc=PLN==='round';let PLc=null;const DM=k=>")
TR("VW=true;if(CA!=='field'){let x0=1e9",
   "if(RNDc){let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const tl of tiles.values()){if(tl.t==='void')continue;a0=Math.min(a0,tl.i);a1=Math.max(a1,tl.i+1);b0=Math.min(b0,tl.j);b1=Math.max(b1,tl.j+1)}if(a1>a0){PLc={i:(a0+a1)/2,j:(b0+b1)/2,r:.92*Math.min(a1-a0,b1-b0)/2};const ins=(i,j)=>Math.hypot(i-PLc.i,j-PLc.j)<=PLc.r;for(const tl of tiles.values())if(tl.t!=='void'&&!ins(tl.i+.5,tl.j+.5))tl.t='void';for(let q=objs.length-1;q>=0;q--){const ob=objs[q],cen=ob.k==='tower'||ob.k==='house';if(!ins(ob.i+(cen?.5:0),ob.j+(cen?.5:0)))objs.splice(q,1)}}}"
   "VW=true;if(CA!=='field'){let x0=1e9")
TR("if(CA==='island'){const hz=s*1.6,L=","if(CA==='island'&&PLN!=='tiled'){if(RNDc&&PLc){const hz=s*1.6,NS=96,ring=z=>{const o=[];for(let q=0;q<NS;q++){const t=q/NS*6.283185;o.push(P(PLc.i+PLc.r*Math.cos(t),PLc.j+PLc.r*Math.sin(t),z))}return o},th0=Math.atan2(cA,sA),fr=[],bk=[];"
   "for(let q=0;q<=48;q++){const t=th0-Math.PI/2+q/48*Math.PI;fr.push(P(PLc.i+PLc.r*Math.cos(t),PLc.j+PLc.r*Math.sin(t),0));bk.push(P(PLc.i+PLc.r*Math.cos(t),PLc.j+PLc.r*Math.sin(t),-hz))}"
   "x.beginPath();x.moveTo(...fr[0]);for(const q of fr)x.lineTo(...q);for(let q=bk.length-1;q>=0;q--)x.lineTo(...bk[q]);x.closePath();"
   "if(SILg){x.fillStyle=C.ink;x.fill()}else if(GDM){x.fillStyle=bgc;x.fill();if(CRP.includes('hatched')){const pts=[...fr,...bk.slice().reverse()];HIN(pts,s*HSP*.8,Math.PI/2,LWb*.5,.6)}EDG([...fr,...bk.slice().reverse()],LWb*.9)}"
   "else{let xa=1e9,xb=-1e9;for(const q of fr){xa=Math.min(xa,q[0]);xb=Math.max(xb,q[0])}const g=x.createLinearGradient(xa,0,Math.max(xa+1,xb),0);for(let q=0;q<=12;q++){const t=th0-Math.PI/2+q/12*Math.PI,nx=Math.cos(t),ny=Math.sin(t),sx=nx*cA-ny*sA,dp=nx*sA+ny*cA,k=.55+.2546*dp-.1273*sx,dk=light?.3+(.82-k)/.18*.18:.45+(.82-k)/.18*.15,px=P(PLc.i+PLc.r*nx,PLc.j+PLc.r*ny,0)[0];g.addColorStop(Math.max(0,Math.min(1,(px-xa)/Math.max(1,xb-xa))),mix(GD,Math.max(0,Math.min(.8,dk)),'#000000'))}x.fillStyle=g;x.fill()}"
   "const top=ring(0);x.beginPath();x.moveTo(...top[0]);for(const q of top)x.lineTo(...q);x.closePath();x.fillStyle=SILg?bgc:GD;x.fill();if(GDM&&!SILg)EDG(top,LWb*.9);x.save();x.clip()}}"
   "else if(CA==='island'){const hz=s*1.6,L=")
TR("x.globalAlpha=1}};if(CA==='field'&&!VD)__gd();","x.globalAlpha=1}if(RNDc&&PLc)x.restore()};if(CA==='field'&&!VD)__gd();")
src=src[:_i]+_b+src[_j:]

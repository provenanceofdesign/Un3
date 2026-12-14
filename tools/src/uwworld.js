/* City World: Miniature (H3, Rin approved 12-13 8:52 PM MT). A small world on a plinth inside City.
   Behaviour follows city-audit/r2/harness/xp2.js; rewritten for townCity. Placement is deterministic from the seed.
   Every road, river, lake, bridge, field and lamp spot is kept on UWW.state for future Motion. */
const UWW=(()=>{
const rgb=c=>{if(!c)return[128,128,128];if(c[0]==='#'){if(c.length===4)return[1,2,3].map(i=>parseInt(c[i]+c[i],16));return[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))}return(c.match(/[\d.]+/g)||[0,0,0]).slice(0,3).map(Number)};
const lum=c=>{const [r,g,b]=rgb(c);return(.299*r+.587*g+.114*b)/255};
const mixc=(a,b,k)=>{const A=rgb(a),B=rgb(b);return 'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*k)).join(',')+')'};
const shade=(c,k)=>k<=1?mixc(c,'#000000',1-k):mixc(c,'#ffffff',Math.min(1,k-1));
const LT=[.2,.6,1.0];
/* ---------- geometry: convex parts made of faces, z in tile units ---------- */
const face=(v,col,role)=>({v,col,role});
function finish(part){let c=[0,0,0],n=0;for(const f of part)for(const p of f.v){c[0]+=p[0];c[1]+=p[1];c[2]+=p[2];n++}c=c.map(q=>q/n);
 for(const f of part){const [a,b,d]=f.v,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let nn=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(nn[0],nn[1],nn[2])||1;nn=nn.map(q=>q/l);
  let fc=[0,0,0];for(const p of f.v){fc[0]+=p[0];fc[1]+=p[1];fc[2]+=p[2]}fc=fc.map(q=>q/f.v.length);f.c=fc;
  if(f.out)nn=f.out;else if((fc[0]-c[0])*nn[0]+(fc[1]-c[1])*nn[1]+(fc[2]-c[2])*nn[2]<0)nn=nn.map(q=>-q);f.n=nn}
 part.c=c;return part}
function boxP(ci,cj,hu,hv,z0,z1,col,th=0,rt='top'){const C=Math.cos(th),S=Math.sin(th),pt=(u,v,z)=>[ci+u*C-v*S,cj+u*S+v*C,z];
 const a=pt(-hu,-hv,z0),b=pt(hu,-hv,z0),c=pt(hu,hv,z0),d=pt(-hu,hv,z0),A=pt(-hu,-hv,z1),B=pt(hu,-hv,z1),Cc=pt(hu,hv,z1),D=pt(-hu,hv,z1);
 return finish([face([A,B,Cc,D],col,rt),face([a,b,B,A],col,'wall'),face([b,c,Cc,B],col,'wall'),face([c,d,D,Cc],col,'wall'),face([d,a,A,D],col,'wall'),face([d,c,b,a],col,'bottom')])}
function frustP(ci,cj,r0,r1,n,z0,z1,col,th=0){const P=[],Q=[];for(let k=0;k<n;k++){const a=th+k/n*6.283185;P.push([ci+Math.cos(a)*r0,cj+Math.sin(a)*r0,z0]);Q.push([ci+Math.cos(a)*r1,cj+Math.sin(a)*r1,z1])}
 const fs=[];for(let k=0;k<n;k++){const k2=(k+1)%n;fs.push(r1>1e-4?face([P[k],P[k2],Q[k2],Q[k]],col,'wall'):face([P[k],P[k2],Q[k]],col,'wall'))}if(r1>1e-4)fs.push(face(Q.slice(),col,'top'));fs.push(face(P.slice().reverse(),col,'bottom'));return finish(fs)}
function domeP(ci,cj,R,z,hk,col,rings=4,n=14){const out=[];for(let k=0;k<rings;k++){const t0=k/rings*Math.PI/2,t1=(k+1)/rings*Math.PI/2;out.push(frustP(ci,cj,R*Math.cos(t0),k===rings-1?0:R*Math.cos(t1),n,z+R*hk*Math.sin(t0),z+R*hk*Math.sin(t1),col))}return out}
function roofP(type,ci,cj,hu,hv,z,rh,col,th=0){const C=Math.cos(th),S=Math.sin(th),pt=(u,v,zz)=>[ci+u*C-v*S,cj+u*S+v*C,zz],U=hu*1.08,V=hv*1.08;
 const a=pt(-U,-V,z),b=pt(U,-V,z),c=pt(U,V,z),d=pt(-U,V,z),bot=face([d,c,b,a],col,'bottom');
 if(type==='gable'){const r0=pt(-U,0,z+rh),r1=pt(U,0,z+rh);return finish([face([a,b,r1,r0],col,'roof'),face([c,d,r0,r1],col,'roof'),face([b,c,r1],col,'gable'),face([d,a,r0],col,'gable'),bot])}
 if(type==='hip'){const k=Math.min(U,V)*.95,r0=pt(-U+k,0,z+rh),r1=pt(U-k,0,z+rh);return finish([face([a,b,r1,r0],col,'roof'),face([c,d,r0,r1],col,'roof'),face([b,c,r1],col,'roof'),face([d,a,r0],col,'roof'),bot])}
 if(type==='pyramid'){const t=pt(0,0,z+rh);return finish([face([a,b,t],col,'roof'),face([b,c,t],col,'roof'),face([c,d,t],col,'roof'),face([d,a,t],col,'roof'),bot])}
 if(type==='shed'){const A=pt(-U,-V,z+rh),B=pt(U,-V,z+rh);return finish([face([A,B,c,d],col,'roof'),face([a,b,B,A],col,'gable'),face([b,c,B],col,'gable'),face([d,a,A],col,'gable'),bot])}
 if(type==='saltbox'){const r0=pt(-U,-V*.35,z+rh),r1=pt(U,-V*.35,z+rh);return finish([face([a,b,r1,r0],col,'roof'),face([c,d,r0,r1],col,'roof'),face([b,c,r1],col,'gable'),face([d,a,r0],col,'gable'),bot])}
 return boxP(ci,cj,hu*1.02,hv*1.02,z,z+rh*.15,col,th)}
const WIN=(ci,cj,hu,hv,z0,z1,th,col,rows,cols)=>{const out=[],C=Math.cos(th),S=Math.sin(th),pt=(u,v,z)=>[ci+u*C-v*S,cj+u*S+v*C,z],e=.012;
 for(const [ax,sg] of [['u',1],['u',-1],['v',1],['v',-1]]){const span=ax==='u'?hv:hu,nC=Math.max(1,Math.round(cols*span/.5));for(let r=0;r<rows;r++)for(let c=0;c<nC;c++){const zA=z0+(z1-z0)*(r+.28)/rows,zB=z0+(z1-z0)*(r+.72)/rows,a0=-span+2*span*(c+.25)/nC,a1=-span+2*span*(c+.75)/nC;let q;
  if(ax==='u'){const u=sg*(hu+e);q=[pt(u,a0,zA),pt(u,a1,zA),pt(u,a1,zB),pt(u,a0,zB)]}else{const v=sg*(hv+e);q=[pt(a0,v,zA),pt(a1,v,zA),pt(a1,v,zB),pt(a0,v,zB)]}
  const f=face(q,col,'decal');f.out=ax==='u'?[sg*C,sg*S,0]:[-sg*S,sg*C,0];out.push(finish([f]))}}return out};
function house(o){const {ci,cj,hu,hv,th,wall,rh,roof,col,rcol,win,chim}=o,parts=[boxP(ci,cj,hu,hv,0,wall,col,th),roofP(roof,ci,cj,hu,hv,wall,rh,rcol,th)];
 if(chim){const C=Math.cos(th),S=Math.sin(th);parts.push(boxP(ci+hu*.45*C,cj+hu*.45*S,.06,.06,wall,wall+rh*1.05,shade(rcol,.8),th))}
 if(win)parts.push(...WIN(ci,cj,hu,hv,wall*.12,wall*.92,th,win,Math.max(1,Math.round(wall/.32)),1.2));return parts}
function tower(o){const {type,ci,cj,hu,hv,h,col,acc,win,th=0,rr}=o,P=[];
 if(type==='stepped'){const n=3+((rr(1)*2)|0);let z=0,u=hu,v=hv;for(let k=0;k<n;k++){const z1=k===0?h*.42:z+(h-h*.42)/(n-1);P.push(boxP(ci,cj,u,v,z,z1,col,th));if(win)P.push(...WIN(ci,cj,u,v,z,z1,th,win,Math.max(1,Math.round((z1-z)/.2)),1.6));z=z1;u*=.78;v*=.78}P.push(boxP(ci,cj,u*.4,v*.4,z,z+h*.12,acc,th))}
 else if(type==='tapered'){const m=Math.max(hu,hv);P.push(frustP(ci,cj,m*1.41,m*.62,4,0,h,col,th+.785398));P.push(frustP(ci,cj,m*.5,0,4,h,h*1.14,acc,th+.785398))}
 else if(type==='podium'){P.push(boxP(ci,cj,hu*1.35,hv*1.35,0,h*.16,col,th));P.push(boxP(ci,cj,hu*.55,hv*.55,h*.16,h,col,th));if(win)P.push(...WIN(ci,cj,hu*.55,hv*.55,h*.18,h*.98,th,win,Math.max(1,Math.round(h/.2)),1.8))}
 else if(type==='drum'){const r=Math.min(hu,hv)*1.05;P.push(frustP(ci,cj,r,r,18,0,h,col));P.push(...domeP(ci,cj,r,h,.5,acc,3,18))}
 else if(type==='crown'){P.push(boxP(ci,cj,hu,hv,0,h*.8,col,th));if(win)P.push(...WIN(ci,cj,hu,hv,h*.03,h*.78,th,win,Math.max(1,Math.round(h*.8/.2)),1.6));P.push(boxP(ci,cj,hu*.82,hv*.82,h*.8,h*.86,col,th));P.push(roofP('pyramid',ci,cj,hu*.76,hv*.76,h*.86,h*.2,acc,th));P.push(frustP(ci,cj,.025,.005,6,h*1.04,h*1.22,acc))}
 else if(type==='slab'){P.push(boxP(ci,cj,hu*1.5,hv*.5,0,h*.6,col,th));if(win)P.push(...WIN(ci,cj,hu*1.5,hv*.5,0,h*.6,th,win,Math.max(1,Math.round(h*.6/.18)),2.6))}
 else{P.push(boxP(ci,cj,hu,hv,0,h,col,th));if(win)P.push(...WIN(ci,cj,hu,hv,h*.04,h*.97,th,win,Math.max(1,Math.round(h/.2)),1.6))}
 return P}
const quiet=ps=>{ps.forEach(q=>q.forEach(f=>f.noEdge=1));return ps};
function tree(kind,ci,cj,sz,g1,g2,trunk){const P=[];if(kind==='conifer'){P.push(frustP(ci,cj,.035*sz,.03*sz,6,0,.15*sz,trunk),frustP(ci,cj,.26*sz,0,9,.12*sz,.62*sz,g1),frustP(ci,cj,.2*sz,0,9,.38*sz,.9*sz,g2))}
 else if(kind==='poplar'){P.push(frustP(ci,cj,.03*sz,.03*sz,6,0,.12*sz,trunk),frustP(ci,cj,.1*sz,.14*sz,9,.12*sz,.45*sz,g1),frustP(ci,cj,.14*sz,0,9,.45*sz,1.0*sz,g1))}
 else if(kind==='bush')P.push(...domeP(ci,cj,.16*sz,0,.8,g2,2,9));
 else{P.push(frustP(ci,cj,.035*sz,.03*sz,6,0,.22*sz,trunk),frustP(ci,cj,.16*sz,.26*sz,10,.18*sz,.34*sz,g1));P.push(...domeP(ci,cj,.26*sz,.34*sz,.9,g2,3,10))}
 const sym={kind,ci,cj,sz};quiet(P);P.forEach(p=>p.sym=sym);return P}
const figure=(ci,cj,col)=>quiet([frustP(ci,cj,.035,.03,6,0,.09,col),frustP(ci,cj,.022,.022,6,.09,.12,col)]);
const sheep=(ci,cj,th)=>quiet([boxP(ci,cj,.06,.035,.025,.07,'#f4f1ea',th),boxP(ci+.065*Math.cos(th),cj+.065*Math.sin(th),.02,.02,.04,.075,'#2a2622',th)]);
const car=(ci,cj,th,col)=>[boxP(ci,cj,.13,.065,.02,.075,col,th),boxP(ci-.01*Math.cos(th),cj-.01*Math.sin(th),.07,.055,.075,.12,shade(col,1.25),th)];
const boat=(ci,cj,th,col)=>[frustP(ci,cj,.16,.11,6,-.02,.04,'#f2efe8',th),boxP(ci,cj,.05,.04,.04,.1,col,th)];
const lamp=(ci,cj,col)=>quiet([frustP(ci,cj,.012,.012,5,0,.32,col),boxP(ci,cj,.03,.03,.32,.35,'#f7e7a8')]);
function fence(ci,cj,hu,hv,th,col){const C=Math.cos(th),S=Math.sin(th),P=[],t=.012,h=.07;for(const [u,v,a,b] of [[0,-hv,hu,t],[0,hv,hu,t],[-hu,0,t,hv],[hu,0,t,hv]])P.push(boxP(ci+u*C-v*S,cj+u*S+v*C,a,b,0,h,col,th));return quiet(P)}
/* ---------- drawing: faces through the City painter (same modes, line weight, hatch and sketch) ---------- */
const pathOf=(x,pts)=>{x.beginPath();x.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)x.lineTo(pts[i][0],pts[i][1]);x.closePath()};
function paint(gg,pts,k,f,M){const {x,s,C,bgc,light}=gg;
 if(f.role==='decal'){if(M==='solid'){pathOf(x,pts);x.fillStyle=f.col;x.fill()}else if(M==='outline'||M==='hatched'){pathOf(x,pts);x.fillStyle=C.ink;x.globalAlpha=M==='outline'?.3:.38;x.fill();x.globalAlpha=1}return}
 if(M==='silhouette'){pathOf(x,pts);x.fillStyle=C.ink;x.fill();x.strokeStyle=C.ink;x.lineWidth=.6;x.stroke();return}
 if(M==='solid'){pathOf(x,pts);x.fillStyle=shade(f.col,k);x.fill();if(!f.noEdge){x.strokeStyle=light?'rgba(20,16,16,.28)':'rgba(255,255,255,.14)';x.lineWidth=Math.max(.4,s/46);x.stroke()}return}
 if(M==='wire'){pathOf(x,pts);x.strokeStyle=light?shade(f.col,.62):shade(f.col,1.35);x.lineWidth=Math.max(.6,s/32);x.stroke();return}
 if(M==='hatched'){gg.HPAINT(pts,k,Math.abs(f.n[0])>Math.abs(f.n[1])?1:-1,f.role==='top'||f.role==='roof');return}
 pathOf(x,pts);x.fillStyle=bgc;x.fill();gg.EDG(pts,f.role==='top'||f.role==='roof'?gg.LWb:gg.LWb*.9)}
function symbol(gg,o,zb,M){const {x,s,C}=gg,lw=gg.LWb*.8,b=gg.P(o.ci,o.cj,zb*s),t=gg.P(o.ci,o.cj,(zb+o.sz*(o.kind==='bush'?.25:o.kind==='poplar'?1:.8))*s),hh=Math.max(4,b[1]-t[1]),w=s*gg.FK*o.sz*(o.kind==='poplar'?.12:o.kind==='bush'?.18:.26);
 x.save();if(M==='silhouette')x.globalAlpha=.6;x.strokeStyle=C.ink;x.lineWidth=lw;x.fillStyle=M==='silhouette'?C.ink:gg.bgc;x.lineCap='round';x.beginPath();
 if(o.kind==='conifer'){x.moveTo(t[0],t[1]);x.lineTo(b[0]+w,b[1]-hh*.18);x.lineTo(b[0]-w,b[1]-hh*.18);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(b[0],b[1]-hh*.18);x.lineTo(b[0],b[1]);x.stroke()}
 else if(o.kind==='poplar'){x.ellipse(b[0],b[1]-hh*.55,w,hh*.45,0,0,6.283);x.fill();x.stroke();x.beginPath();x.moveTo(b[0],b[1]-hh*.1);x.lineTo(b[0],b[1]);x.stroke()}
 else{const cy=b[1]-hh*(o.kind==='bush'?.5:.62),r=w;x.arc(b[0],cy,r,0,6.283);x.fill();x.stroke();if(o.kind!=='bush'){x.beginPath();x.moveTo(b[0],cy+r);x.lineTo(b[0],b[1]);x.stroke()}
  if(M==='hatched'){x.save();x.beginPath();x.arc(b[0],cy,r,0,6.283);x.clip();x.beginPath();for(let k=-r;k<r;k+=Math.max(1.6,r/3.2)){x.moveTo(b[0]+k*.2+r*.1,cy+k);x.lineTo(b[0]+r,cy+k-r*.8)}x.globalAlpha=.55;x.lineWidth=lw*.6;x.stroke();x.restore()}}
 x.restore()}
function drawParts(gg,parts,zb,M){const {s}=gg,dv=gg.dv,P2=p=>gg.P(p[0],p[1],(p[2]+zb)*s);
 for(const pt of parts)pt.dd=pt.c[0]*dv[0]+pt.c[1]*dv[1]+pt.c[2]*dv[2];parts.sort((a,b)=>a.dd-b.dd);
 const done=new Set();for(const part of parts){if(part.sym&&gg.GDM){if(done.has(part.sym))continue;done.add(part.sym);symbol(gg,part.sym,zb,M);continue}
  const Mp=part.sym?'solid':M,fs=part.filter(f=>f.n[0]*dv[0]+f.n[1]*dv[1]+f.n[2]*dv[2]>1e-3);for(const f of fs)f.dd=f.c[0]*dv[0]+f.c[1]*dv[1]+f.c[2]*dv[2];fs.sort((a,b)=>a.dd-b.dd);
  for(const f of fs){const k=Math.max(.42,Math.min(1.06,.55+.45*(f.n[0]*LT[0]+f.n[1]*LT[1]+f.n[2]*LT[2])));paint(gg,f.v.map(P2),k,f,Mp)}}}
/* ---------- polylines ---------- */
const smooth=(pts,n=6)=>{const out=[];for(let i=0;i<pts.length-1;i++){const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=q=>.5*((2*p1[q])+(-p0[q]+p2[q])*t+(2*p0[q]-5*p1[q]+4*p2[q]-p3[q])*t2+(-p0[q]+3*p1[q]-3*p2[q]+p3[q])*t3);out.push([f(0),f(1)])}}out.push(pts[pts.length-1]);return out};
const dSeg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1;let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)};
const dPoly=(p,L)=>{let m=1e9;for(let i=0;i<L.length-1;i++)m=Math.min(m,dSeg(p,L[i],L[i+1]));return m};
const segX=(a,b,c,d)=>{const r=[b[0]-a[0],b[1]-a[1]],q=[d[0]-c[0],d[1]-c[1]],den=r[0]*q[1]-r[1]*q[0];if(Math.abs(den)<1e-9)return null;const t=((c[0]-a[0])*q[1]-(c[1]-a[1])*q[0])/den,u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/den;return t>=0&&t<=1&&u>=0&&u<=1?[a[0]+t*r[0],a[1]+t*r[1],Math.atan2(r[1],r[0])]:null};
const MAXO=2400;
/* ---------- planner ---------- */
function plan(g){const XC=g.XC,{objs,tiles,hr,sid}=g,R=(a,b)=>hr(sid,a*7919+b*131+17,61),pick=(arr,k)=>arr[Math.min(arr.length-1,(k*arr.length)|0)];
 const XS={roads:[],rivers:[],lakes:[],bridges:[],fields:[],lamps:[],hills:[],sea:null};
 const land=[...tiles.values()].filter(t=>t.t!=='void');if(!land.length){UWW.state=XS;return}
 let i0=1e9,i1=-1e9,j0=1e9,j1=-1e9;for(const t of land){i0=Math.min(i0,t.i);i1=Math.max(i1,t.i+1);j0=Math.min(j0,t.j);j1=Math.max(j1,t.j+1)}
 const D=g.disc,ci=D?D.i:(i0+i1)/2,cj=D?D.j:(j0+j1)/2,rad=D?D.r:Math.min(i1-i0,j1-j0)/2;
 const isLand=D?(a,b)=>Math.hypot(a-ci,b-cj)<rad-.65:(a,b)=>{const t=tiles.get(Math.floor(a)*4096+Math.floor(b));return !!t&&t.t!=='void'};
 Object.assign(XS,{ci,cj,rad});
 const add=(parts,a,b,h,ex)=>{if(objs.length>=MAXO)return false;const I=Math.floor(a),J=Math.floor(b),zb=ex&&ex.zb||0,M=g.mode(a,b);objs.push(Object.assign({k:'x',i:I,j:J,d:0,dk:g.DEP(a,b),u0:a-I,u1:a-I,v0:b-J,v1:b-J,h:(h+zb)*g.s,draw:gg=>drawParts(gg,parts,zb,M)},ex||{}));return true};
 const fills=g.fills.length?g.fills.slice().sort((a,b)=>lum(b)-lum(a)):[g.C.ink],LTc=fills[0],DKc=fills[fills.length-1],ACC=g.acc&&g.acc!==g.bgc?g.acc:fills[Math.min(1,fills.length-1)],walls=[LTc,mixc(LTc,fills[Math.min(1,fills.length-1)],.12),mixc(LTc,'#ffffff',.12),mixc(LTc,ACC,.08)],RFc=lum(DKc)<.16?mixc(DKc,ACC,.45):DKc,roofs=fills.length>1?[RFc,mixc(RFc,ACC,.2)]:[shade(LTc,.6)];
 const G1=shade(g.GREEN,.8),G2=g.GREEN,G3=shade(g.GREEN,.62),TRK=shade(g.GREEN,.4);
 /* coast */
 if(XC.coast){const ang=R(3,1)*6.283,ph=R(3,2)*6;XS.sea={ang,ph};}
 const sea=(a,b)=>{if(!XS.sea)return false;const dx=a-ci,dy=b-cj;const t=Math.atan2(dy,dx);return dx*Math.cos(XS.sea.ang)+dy*Math.sin(XS.sea.ang)>rad*(.25+.25*Math.sin(t*3+XS.sea.ph)+.07*Math.sin(t*7+XS.sea.ph*2))};XS.inSea=sea;
 /* hills: contour-layer terraces */
 const HL=[];for(let q=0;q<XC.hills;q++){let c=null,a=0,dd=0;for(let t=0;t<12;t++){a=R(16,q+t*17)*6.283;dd=rad*(q?.35+.4*R(17,q+t*17):.62);c=[ci+Math.cos(a)*dd,cj+Math.sin(a)*dd];if(!sea(c[0],c[1]))break}const r=rad*(q?.28+.2*R(18,q):.3),lv=q?3+((R(19,q)*3)|0):4+((R(19,q)*3)|0);HL.push({c,r,lv,ph:R(20,q)*6,ph2:R(21,q)*6})}
 const hillR=(h,an,k)=>h.r*(1-k/(h.lv+.4))*(1+.16*Math.sin(an*2+h.ph+k*.7)+.09*Math.sin(an*3+h.ph2-k*.4));
 const hillLv=(h,p)=>{const an=Math.atan2(p[1]-h.c[1],p[0]-h.c[0]),d=Math.hypot(p[0]-h.c[0],p[1]-h.c[1]);let k=0;while(k<h.lv&&d<hillR(h,an,k))k++;return k};
 const TH=.22;XS.hills=HL.map(h=>({c:h.c,r:h.r,lv:h.lv}));
 const zAt=(a,b)=>{let z=0;for(const h of HL)z=Math.max(z,hillLv(h,[a,b])*TH);return z};
 /* rivers */
 if(XC.river){const ang=R(4,1)*3.1416,ux=Math.cos(ang),uy=Math.sin(ang),px=-uy,py=ux,pts=[],A=rad*XC.meander;for(let t=-1.3;t<=1.3;t+=.12){const off=A*Math.sin(t*2.6+R(4,2)*6)+A*.35*Math.sin(t*5.3+R(4,3)*6);pts.push([ci+ux*t*rad+px*off,cj+uy*t*rad+py*off])}
  const L=smooth(pts,6);XS.rivers.push({L,w:XC.riverW});if(XC.branch){const k=(L.length*(.35+.2*R(4,4)))|0,b0=L[k],a2=ang+(R(4,5)<.5?1:-1)*1.1,bp=[];for(let t=0;t<=1.4;t+=.12){const off=rad*.12*Math.sin(t*4+R(4,6)*5);bp.push([b0[0]+Math.cos(a2)*t*rad-Math.sin(a2)*off*t,b0[1]+Math.sin(a2)*t*rad+Math.cos(a2)*off*t])}XS.rivers.push({L:smooth(bp,6),w:XC.riverW*.6})}}
 if(XC.lake){const a=R(5,1)*6.283,dd=rad*.35;XS.lakes.push({c:[ci+Math.cos(a)*dd,cj+Math.sin(a)*dd],r:rad*.26,ph:R(5,2)*6})}
 const lakeR=(l,an)=>l.r*(1+.18*Math.sin(an*3+l.ph)+.08*Math.sin(an*5+l.ph*2));XS.lakeR=lakeR;
 const inWater=(p,m=0)=>{for(const r of XS.rivers)if(dPoly(p,r.L)<r.w+m)return true;for(const l of XS.lakes){const an=Math.atan2(p[1]-l.c[1],p[0]-l.c[0]);if(Math.hypot(p[0]-l.c[0],p[1]-l.c[1])<lakeR(l,an)+m)return true}return sea(p[0],p[1])};
 /* roads: one main road plus branches (Lanes), a cross road (Crossroads), a road over the river (River crossing) */
 {const rv=XS.rivers[0],ang=(rv?Math.atan2(rv.L[rv.L.length-1][1]-rv.L[0][1],rv.L[rv.L.length-1][0]-rv.L[0][0])+Math.PI/2:R(6,1)*3.14)+(R(6,2)-.5)*.5,pts=[];
  for(let t=-1.25;t<=1.25;t+=.25){const off=rad*.16*Math.sin(t*2.2+R(6,3)*6);pts.push([ci+Math.cos(ang)*t*rad-Math.sin(ang)*off,cj+Math.sin(ang)*t*rad+Math.cos(ang)*off])}XS.roads.push({L:smooth(pts,6),w:.17,main:1});
  if(XC.lay==='cross'){const a2=ang+Math.PI/2+(R(6,4)-.5)*.35,cp=[];for(let t=-1.25;t<=1.25;t+=.25){const off=rad*.1*Math.sin(t*2.6+R(6,5)*6);cp.push([ci+Math.cos(a2)*t*rad-Math.sin(a2)*off,cj+Math.sin(a2)*t*rad+Math.cos(a2)*off])}XS.roads.push({L:smooth(cp,6),w:.15,main:1})}
  for(let b=0;b<XC.br;b++){const M=XS.roads[b%XS.roads.length].L,k=(M.length*(.2+.6*R(7,b)))|0,b0=M[k],a2=ang+(R(8,b)<.5?1:-1)*(1.2+.4*R(9,b))+(XC.lay==='cross'&&b%2?Math.PI/2:0),bp=[b0];for(let t=.25;t<=1.5;t+=.25){const off=rad*.08*Math.sin(t*3+b);bp.push([b0[0]+Math.cos(a2)*t*rad-Math.sin(a2)*off,b0[1]+Math.sin(a2)*t*rad+Math.cos(a2)*off])}XS.roads.push({L:smooth(bp,6),w:.12})}}
 const nearRoad=(p,m)=>{for(const r of XS.roads)if(dPoly(p,r.L)<r.w+m)return true;return false};
 const free=(p,m)=>isLand(p[0],p[1])&&!inWater(p,m);
 /* bridges appear wherever a road crosses a river */
 for(const rd of XS.roads)for(const rv of XS.rivers)for(let i=0;i<rd.L.length-1;i++)for(let k=0;k<rv.L.length-1;k++){const X=segX(rd.L[i],rd.L[i+1],rv.L[k],rv.L[k+1]);if(X&&isLand(X[0],X[1])&&!XS.bridges.some(b=>Math.hypot(b.p[0]-X[0],b.p[1]-X[1])<.4))XS.bridges.push({p:[X[0],X[1]],th:X[2],len:rv.w*2+.6,w:rd.w+.1})}
 for(const b of XS.bridges){const C=Math.cos(b.th),S=Math.sin(b.th),zz=zAt(b.p[0],b.p[1])+.16,col=shade(walls[walls.length-1]||'#bbbbbb',.92),[px,py]=b.p;
  const parts=[boxP(px,py,b.len/2,b.w,zz-.11,zz,col,b.th),boxP(px-S*(b.w-.025),py+C*(b.w-.025),b.len/2,.025,zz,zz+.09,col,b.th),boxP(px+S*(b.w-.025),py-C*(b.w-.025),b.len/2,.025,zz,zz+.09,col,b.th)];
  for(const s2 of [-.5,0,.5])parts.push(boxP(px+C*b.len*s2*.62,py+S*b.len*s2*.62,.07,b.w*.85,-.02,zz-.11,shade(col,.85),b.th));add(parts,px,py,.3,{dk:g.DEP(px,py)+.05})}
 /* buildings along the roads */
 const placed=[],okSpot=(p,m)=>free(p,.18)&&!nearRoad(p,m)&&!placed.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<q[2]+m*1.05);
 const roofSet=XC.roofs.length?XC.roofs:['gable'],winC=g.light?shade(g.C.ink,1.5):'#1a1818',DT=k=>XC.det.includes(k);
 const mkHouse=(p,thh,big,side)=>{const q=placed.length,hu=(big?.42:.22)+.12*R(21,q),hv=(big?.28:.16)+.06*R(22,q),wall=(big?.42:.26)+.14*R(23,q),rt=pick(roofSet,R(24,q)),zb=zAt(p[0],p[1]);
  const parts=house({ci:p[0],cj:p[1],hu,hv,th:thh,wall,rh:rt==='shed'?.12:.2+.1*R(27,q),roof:rt,col:R(33,q)<.1?ACC:pick(walls,R(25,q)),rcol:pick(roofs,R(26,q)),win:winC,chim:R(28,q)<.4});
  placed.push([p[0],p[1],Math.max(hu,hv)+.08]);add(parts,p[0],p[1],wall+.3,{zb});
  if(DT('gardens')&&R(29,q)<.55){const gx=p[0]+Math.sin(thh)*(hv+.32)*side,gy=p[1]-Math.cos(thh)*(hv+.32)*side;if(free([gx,gy],.05)&&!nearRoad([gx,gy],.12)){const gz=zAt(gx,gy);add(fence(gx,gy,hu*.9,.24,thh,shade(walls[0],.92)),gx,gy,.1,{zb:gz});add(tree('bush',gx+.1,gy,1,G1,G2,TRK),gx+.1,gy,.2,{zb:gz})}}};
 if(XC.houses>0)for(const rd of XS.roads){let acc=0;for(let i=1;i<rd.L.length;i++){const a=rd.L[i-1],b=rd.L[i];acc+=Math.hypot(b[0]-a[0],b[1]-a[1]);if(acc<XC.spacing)continue;acc=0;const thh=Math.atan2(b[1]-a[1],b[0]-a[0]);
  for(const sg of [1,-1]){const off=rd.w+.36+.12*R(30,i*7+(sg>0?1:0)),p=[b[0]-Math.sin(thh)*off*sg,b[1]+Math.cos(thh)*off*sg];if(R(31,i*3+sg+5+XS.roads.indexOf(rd)*101)<XC.houses&&okSpot(p,.12))mkHouse(p,thh,R(32,i+sg)<.12,sg)}}}
 /* towers */
 if(XC.towers){const types=['stepped','tapered','crown','podium','drum','slab'];let nt=0;for(let q=0;q<XC.towers*8&&nt<XC.towers;q++){const a=R(40,q)*6.283,dd=Math.sqrt(R(41,q))*rad*.45,p=[ci+Math.cos(a)*dd,cj+Math.sin(a)*dd];if(!okSpot(p,.32))continue;
  const t=types[(R(42,q)*types.length)|0],h=2.2*(.35+.65*(1-dd/rad))*(.7+.6*R(43,q)),hu=.22+.14*R(44,q),col=pick(walls.slice(0,3),R(45,q));nt++;placed.push([p[0],p[1],hu*1.5]);
  add(tower({type:t,ci:p[0],cj:p[1],hu,hv:hu*(.8+.4*R(46,q)),h,col,acc:ACC,win:g.light?shade(col,.55):shade(col,.45),rr:k=>R(47+k,q)}),p[0],p[1],h*1.25,{zb:zAt(p[0],p[1])})}}
 /* fields (before woods so trees fill around them) */
 for(let q=0;q<XC.fields*6&&XS.fields.length<XC.fields;q++){const p=[i0+R(60,q)*(i1-i0),j0+R(61,q)*(j1-j0)],hu=.85+.6*R(62,q),hv=.6+.4*R(63,q),thh=R(64,q)*1.57;let ok=true;
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1],[0,0]]){const qq=[p[0]+u*hu*Math.cos(thh)-v*hv*Math.sin(thh),p[1]+u*hu*Math.sin(thh)+v*hv*Math.cos(thh)];if(!free(qq,.1)||nearRoad(qq,.08)||zAt(qq[0],qq[1])>0||placed.some(z=>Math.hypot(z[0]-qq[0],z[1]-qq[1])<z[2]+.05)){ok=false;break}}if(!ok)continue;
  XS.fields.push({p,hu,hv,th:thh,c:R(65,q)});placed.push([p[0],p[1],Math.min(hu,hv)*.9]);
  if(DT('sheep')&&R(66,q)<.6)for(let k=0;k<4;k++){const sp=[p[0]+(R(67,q*9+k)-.5)*hu,p[1]+(R(68,q*9+k)-.5)*hv];add(sheep(sp[0],sp[1],R(69,k)*6),sp[0],sp[1],.1)}}
 /* woods */
 if(XC.woods>0){const N=Math.round(70+XC.woods*200),thr=.58-XC.woods*.26,kd=XC.trees.length?XC.trees:['round'];for(let q=0;q<N*4;q++){const p=[i0+R(50,q)*(i1-i0),j0+R(51,q)*(j1-j0)];if(g.fbm2(g.n,p[0]*.25+9,p[1]*.25+3)<thr)continue;if(!okSpot(p,.04))continue;
  const sz=.8+.5*R(53,q);if(!add(tree(pick(kd,R(52,q)),p[0],p[1],sz,pick([G1,G2,G3],R(54,q)),pick([G2,G1],R(55,q)),TRK),p[0],p[1],sz,{zb:zAt(p[0],p[1])}))break;placed.push([p[0],p[1],.12])}}
 /* details */
 if(DT('cars'))for(const rd of XS.roads)for(let q=0;q<2;q++){const k=(R(70,q+rd.L.length*3+XS.roads.indexOf(rd)*13)*(rd.L.length-1))|0,a=rd.L[k],b=rd.L[k+1],thh=Math.atan2(b[1]-a[1],b[0]-a[0]),off=rd.w*.45*(q%2?1:-1),p=[a[0]-Math.sin(thh)*off,a[1]+Math.cos(thh)*off];if(inWater(p,0)||!isLand(p[0],p[1]))continue;add(car(p[0],p[1],thh,pick(fills,R(71,q+k))),p[0],p[1],.15,{zb:zAt(p[0],p[1])})}
 if(DT('lamps'))for(const rd of XS.roads.filter(r=>r.main)){let acc=0;for(let i=1;i<rd.L.length;i++){acc+=Math.hypot(rd.L[i][0]-rd.L[i-1][0],rd.L[i][1]-rd.L[i-1][1]);if(acc<1.4)continue;acc=0;const thh=Math.atan2(rd.L[i][1]-rd.L[i-1][1],rd.L[i][0]-rd.L[i-1][0]),p=[rd.L[i][0]-Math.sin(thh)*(rd.w+.07),rd.L[i][1]+Math.cos(thh)*(rd.w+.07)];if(free(p,.02)&&!XS.bridges.some(b=>Math.hypot(b.p[0]-p[0],b.p[1]-p[1])<b.len*.6)){XS.lamps.push(p);add(lamp(p[0],p[1],shade(g.C.ink,1.2)),p[0],p[1],.4,{zb:zAt(p[0],p[1])})}}}
 if(DT('boats'))for(const rv of XS.rivers)for(let q=0;q<3;q++){const k=((.2+.6*R(80,q+XS.rivers.indexOf(rv)*7))*(rv.L.length-1))|0,a=rv.L[k],b=rv.L[k+1],thh=Math.atan2(b[1]-a[1],b[0]-a[0]);if(XS.bridges.some(z=>Math.hypot(z.p[0]-a[0],z.p[1]-a[1])<.8)||!isLand(a[0],a[1]))continue;add(boat(a[0],a[1],thh,pick(fills,R(81,q))),a[0],a[1],.12)}
 if(DT('people')){let left=12;for(let q=0;q<60&&left>0;q++){const a=R(90,q)*6.283,dd=.3+R(91,q)*1.4,p=[ci+Math.cos(a)*dd,cj+Math.sin(a)*dd];if(!free(p,.02)||placed.some(z=>Math.hypot(z[0]-p[0],z[1]-p[1])<z[2]))continue;add(figure(p[0],p[1],pick(fills,R(92,q))),p[0],p[1],.12,{zb:zAt(p[0],p[1])});left--}}
 /* hills drawn as layered slabs before what stands on them */
 for(const h of HL)for(let k=0;k<h.lv;k++){const N=40,ring=[];for(let q=0;q<N;q++){const an=q/N*6.283185,rr=hillR(h,an,k);ring.push([h.c[0]+Math.cos(an)*rr,h.c[1]+Math.sin(an)*rr])}
  const z0=k*TH,z1=(k+1)*TH,top=k===h.lv-1&&XC.snow?'#f4f2ee':mixc(g.GRASS,g.GREEN,Math.min(.9,.15+k*.12)),side=shade(mixc(g.ground,'#8a6a48',.45),.95),fs=[];
  for(let q=0;q<N;q++){const A=ring[q],B=ring[(q+1)%N],f=face([[A[0],A[1],z0],[B[0],B[1],z0],[B[0],B[1],z1],[A[0],A[1],z1]],side,'wall'),am=Math.atan2((A[1]+B[1])/2-h.c[1],(A[0]+B[0])/2-h.c[0]);f.out=[Math.cos(am),Math.sin(am),0];f.noEdge=1;fs.push(f)}
  const tp=face(ring.map(p=>[p[0],p[1],z1]),top,'top');tp.out=[0,0,1];fs.push(tp);const part=finish(fs),M=g.ground_mode;
  objs.push({k:'x',i:Math.floor(h.c[0]),j:Math.floor(h.c[1]),d:0,dk:g.DEP(h.c[0],h.c[1])-h.r*.9+k*.01,u0:h.c[0]%1,u1:h.c[0]%1,v0:h.c[1]%1,v1:h.c[1]%1,h:z1*g.s,draw:gg=>drawParts(gg,[part],0,M)})}
 UWW.state=XS}
/* ---------- ground: land, sea, lakes, rivers, roads, fields ---------- */
function ground(g){const XS=UWW.state;if(!XS||XS.ci==null)return;const {x,P,s}=g,T=(a,b)=>P(a,b,0),draft=g.GDM,ink=g.C.ink;
 x.save();if(g.clipTiles){x.beginPath();for(const t of g.clipTiles.values()){if(t.t==='void')continue;const a=T(t.i,t.j),b=T(t.i+1,t.j),c=T(t.i+1,t.j+1),d=T(t.i,t.j+1);x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.lineTo(c[0],c[1]);x.lineTo(d[0],d[1]);x.closePath()}x.clip()}
 x.fillStyle=draft?g.bgc:mixc(g.GRASS,g.ground,.35);x.fillRect(0,0,g.W,g.H);
 const tl=Math.hypot(T(1,0)[0]-T(0,0)[0],T(1,0)[1]-T(0,0)[1]),lw=g.LWb;
 const wmarks=(clipFn)=>{if(!draft||g.SILg)return;x.save();clipFn();x.clip();x.beginPath();const sp=Math.max(6,tl*.55);let r=0;for(let y=0;y<g.H;y+=sp,r++)for(let xx=(r%2)*sp*1.2;xx<g.W;xx+=sp*2.4){x.moveTo(xx,y);x.lineTo(xx+sp*.9,y)}x.strokeStyle=ink;x.globalAlpha=.35;x.lineWidth=lw*.5;x.stroke();x.restore()};
 const rib=(L,w,col,dash)=>{x.beginPath();L.forEach((p,i)=>{const q=T(p[0],p[1]);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.strokeStyle=col;x.lineWidth=Math.max(.5,w);x.lineCap='round';x.lineJoin='round';if(dash)x.setLineDash(dash);x.stroke();x.setLineDash([])};
 for(const f of XS.fields){const C=Math.cos(f.th),S=Math.sin(f.th),pt=(u,v)=>T(f.p[0]+u*C-v*S,f.p[1]+u*S+v*C),q=[pt(-f.hu,-f.hv),pt(f.hu,-f.hv),pt(f.hu,f.hv),pt(-f.hu,f.hv)];pathOf(x,q);
  if(draft){if(!g.SILg){x.strokeStyle=ink;x.lineWidth=lw*.8;x.stroke()}}else{x.fillStyle=f.c<.4?mixc(g.GRASS,'#e8d48a',.45):f.c<.7?shade(g.GRASS,.9):mixc(g.GRASS,'#c9b27a',.3);x.fill()}
  if(!g.SILg){x.save();x.clip();x.beginPath();const n=Math.round(f.hu*14);for(let k=-n;k<=n;k++){const u=k/n*f.hu,a=pt(u,-f.hv),b=pt(u,f.hv);x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1])}x.strokeStyle=draft?ink:shade(g.GRASS,.78);x.globalAlpha=draft?.4:.55;x.lineWidth=draft?lw*.5:.7;x.stroke();x.restore()}}
 for(const l of XS.lakes){x.beginPath();for(let k=0;k<=64;k++){const an=k/64*6.283,rr=XS.lakeR(l,an),q=T(l.c[0]+Math.cos(an)*rr,l.c[1]+Math.sin(an)*rr);k?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])}x.closePath();x.fillStyle=draft?g.bgc:g.WATER;x.fill();wmarks(()=>{x.beginPath();for(let k=0;k<=64;k++){const an=k/64*6.283,rr=XS.lakeR(l,an),q=T(l.c[0]+Math.cos(an)*rr,l.c[1]+Math.sin(an)*rr);k?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])}x.closePath()});if(!g.SILg){x.strokeStyle=draft?ink:shade(g.WATER,1.25);x.lineWidth=draft?lw:tl*.05;x.stroke()}}
 for(const r of XS.rivers){if(draft){if(!g.SILg)rib(r.L,tl*r.w*2,ink);rib(r.L,tl*r.w*2-2*lw,g.bgc)}else{rib(r.L,tl*(r.w*2+.12),mixc(g.ground,'#d9c79a',.4));rib(r.L,tl*r.w*2,g.WATER);rib(r.L,tl*r.w*.5,shade(g.WATER,1.12),[tl*.3,tl*.5])}}
 for(const r of XS.roads){if(draft){if(!g.SILg)rib(r.L,tl*(r.w*2)+2*lw*.8,ink);rib(r.L,tl*r.w*2,g.bgc)}else{rib(r.L,tl*(r.w*2+.05),shade(g.ROAD,.85));rib(r.L,tl*r.w*2,g.ROAD);if(r.main&&g.lines)rib(r.L,Math.max(.6,tl*.025),g.LINE,[tl*.12,tl*.14])}}
 if(XS.sea){/* smooth shoreline: r(θ) = rad·f(θ)/cos(θ-ang) on the sea side, out to well past the plinth */const {ang,ph}=XS.sea,Ro=XS.rad*1.8,inner=[],outer=[];for(let k=0;k<=96;k++){const t=ang-1.5707+k/96*3.1415,c=Math.cos(t-ang),f=.25+.25*Math.sin(t*3+ph)+.07*Math.sin(t*7+ph*2),r=c>1e-3?Math.min(Ro,XS.rad*f/c):Ro;inner.push(T(XS.ci+Math.cos(t)*r,XS.cj+Math.sin(t)*r));outer.push(T(XS.ci+Math.cos(t)*Ro,XS.cj+Math.sin(t)*Ro))}
  const shore=()=>{x.beginPath();inner.forEach((q,k)=>k?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]))};
  if(!draft){shore();x.strokeStyle=mixc(g.ground,'#e9d9a6',.6);x.lineWidth=tl*.5;x.lineCap='round';x.lineJoin='round';x.stroke()}
  x.beginPath();inner.forEach((q,k)=>k?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));for(let k=outer.length-1;k>=0;k--)x.lineTo(outer[k][0],outer[k][1]);x.closePath();x.fillStyle=draft?g.bgc:g.WATER;x.fill();wmarks(()=>{x.beginPath();inner.forEach((q,k)=>k?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));for(let k=outer.length-1;k>=0;k--)x.lineTo(outer[k][0],outer[k][1]);x.closePath()});
  if(draft&&!g.SILg){shore();x.strokeStyle=ink;x.lineWidth=lw;x.stroke()}else if(!draft){shore();x.strokeStyle=shade(g.WATER,1.25);x.lineWidth=tl*.05;x.stroke()}}
 x.restore()}
return{plan,ground,state:null,MAXO}})();

/* ===== City scenes (Rin 12-25: "Explore several genuinely different visual directions before rebuilding its starting points").
   A second way for City to draw: a planned scene (real geometry) seen through a camera and lit by one sun, instead of one box per lot.
   Only runs when S.cyScene names a scene. Without that key City draws exactly as before.
   Everything is deterministic from the seed. Plain 2D canvas output, no GPU, no dependency.

   Order of work: plan (geometry) -> camera pass (which face is at each pixel) -> sun pass (cast shadows) -> height pass (soft contact shade)
   -> shade (palette colour x light, facade detail, haze, or ink) -> scaled onto the artwork canvas. ===== */
const CYS=(()=>{
const TAU=Math.PI*2,{sin,cos,abs,min,max,floor,sqrt,hypot,PI}=Math;
const cl=(v,a,b)=>v<a?a:v>b?b:v,mixn=(a,b,t)=>a+(b-a)*t,sst=(a,b,v)=>{const t=cl((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const rgbOf=c=>{if(Array.isArray(c))return c;c=String(c);if(c[0]==='#'){if(c.length===4)return[1,2,3].map(i=>parseInt(c[i]+c[i],16));return[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))}return(c.match(/[\d.]+/g)||[0,0,0]).slice(0,3).map(Number)};
const mix=(a,b,t)=>{a=rgbOf(a);b=rgbOf(b);return[0,1,2].map(i=>a[i]+(b[i]-a[i])*t)};
const lum=c=>{c=rgbOf(c);return(.299*c[0]+.587*c[1]+.114*c[2])/255};
const sat=c=>{c=rgbOf(c);const a=max(...c),b=min(...c);return a?(a-b)/a:0};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};

/* ---------- scene: convex faces ---------- */
function Scene(){const F=[];let obj=0;const mats=[];const A={F,mats};
 A.mat=(c,o)=>{mats.push(Object.assign({c:rgbOf(c)},o||{}));return mats.length-1};
 A.obj=()=>++obj;
 /* one convex face. out = a point inside the solid, to turn the normal outward; or opt.n */
 A.face=(v,m,o,ins)=>{let n=o&&o.n;if(!n){n=nrm(crs(sub(v[1],v[0]),sub(v[2],v[0])));if(!isFinite(n[0])||abs(n[0])+abs(n[1])+abs(n[2])<.5)return;if(ins&&dot(sub(v[0],ins),n)<0)n=[-n[0],-n[1],-n[2]]}
  const f={v,n,m,o:obj,d:dot(n,v[0]),fa:null,sm:null,nc:0};if(o){if(o.fa)f.fa=o.fa;if(o.sm)f.sm=o.sm;if(o.nc)f.nc=1;if(o.ne)f.ne=1}F.push(f);return f};
 /* vertical wall a→b (plan points), outward to the right of a→b when ccw=1 */
 A.wall=(a,b,z0,z1,m,fa,ins,o)=>{const L=hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-4||z1-z0<1e-4)return;const f=A.face([[a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1],[a[0],a[1],z1]],m,o,ins);if(f&&fa)f.fa=Object.assign({O:[a[0],a[1],z0],U:[(b[0]-a[0])/L,(b[1]-a[1])/L],w:L,h:z1-z0,s:(F.length*7919)%99991},fa);return f};
 const cen=(P,z)=>{let x=0,y=0;for(const p of P){x+=p[0];y+=p[1]}return[x/P.length,y/P.length,z]};
 /* extruded convex plan polygon */
 A.prism=(P,z0,z1,m,q)=>{q=q||{};const c=cen(P,(z0+z1)/2);for(let i=0;i<P.length;i++)A.wall(P[i],P[(i+1)%P.length],z0,z1,q.side==null?m:q.side,q.fa&&(!q.only||q.only(i))?q.fa:null,c,q);if(!q.open)A.face(P.map(p=>[p[0],p[1],z1]),q.top==null?m:q.top,{n:[0,0,1],nc:q.nc,ne:q.ne,fa:q.tf});};
 A.rect=(cx,cy,w,d,t=0)=>{const C=cos(t),S_=sin(t);return[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(p=>[cx+p[0]*C-p[1]*S_,cy+p[0]*S_+p[1]*C])};
 A.box=(cx,cy,w,d,z0,z1,m,t,q)=>A.prism(A.rect(cx,cy,w,d,t||0),z0,z1,m,q);
 /* box with a parapet: the roof sits a little below the rim */
 A.block=(cx,cy,w,d,z0,z1,m,t,q)=>{q=q||{};const k=q.rim||.06,pr=q.pr||.07;A.prism(A.rect(cx,cy,w,d,t||0),z0,z1,m,Object.assign({},q,{open:1}));const O=A.rect(cx,cy,w,d,t||0),I=A.rect(cx,cy,w-2*k,d-2*k,t||0),c=[cx,cy,z1+9];for(let i=0;i<4;i++){const j=(i+1)%4;A.face([[...O[i],z1],[...O[j],z1],[...I[j],z1],[...I[i],z1]],q.cap==null?m:q.cap,{n:[0,0,1]});const f=A.wall(I[i],I[j],z1-pr,z1,m,null,null);if(f){const mid=[(I[i][0]+I[j][0])/2-cx,(I[i][1]+I[j][1])/2-cy,0];if(dot(f.n,mid)>0){f.n=f.n.map(v=>-v);f.d=-f.d}}}A.face(I.map(p=>[...p,z1-pr]),q.roof==null?m:q.roof,{n:[0,0,1]})};
 /* pitched roofs over a rectangle; ov = overhang */
 A.roof=(kind,cx,cy,w,d,z,h,m,t=0,wm,ov=.05)=>{const C=cos(t),S_=sin(t),p=(u,v,zz)=>[cx+u*C-v*S_,cy+u*S_+v*C,zz],U=w/2+ov,V=d/2+ov,ins=[cx,cy,z+h*.2];const a=p(-U,-V,z),b=p(U,-V,z),c=p(U,V,z),e=p(-U,V,z),th=.035;
  if(kind==='gable'){const r0=p(-U,0,z+h),r1=p(U,0,z+h);A.face([a,b,r1,r0],m,{fa:tl(a,b)},ins);A.face([c,e,r0,r1],m,{fa:tl(c,e)},ins);const W=w/2;A.face([p(W,-V+ov,z),p(W,V-ov,z),p(W,0,z+h*(1-ov/V))],wm==null?m:wm,null,ins);A.face([p(-W,-V+ov,z),p(-W,V-ov,z),p(-W,0,z+h*(1-ov/V))],wm==null?m:wm,null,ins)}
  else if(kind==='hip'){const k=min(U,V),r0=p(-U+k,0,z+h),r1=p(U-k,0,z+h);if(U>V){A.face([a,b,r1,r0],m,{fa:tl(a,b)},ins);A.face([c,e,r0,r1],m,{fa:tl(c,e)},ins);A.face([b,c,r1],m,null,ins);A.face([e,a,r0],m,null,ins)}else{const s0=p(0,-V+k,z+h),s1=p(0,V-k,z+h);A.face([b,c,s1,s0],m,null,ins);A.face([e,a,s0,s1],m,null,ins);A.face([a,b,s0],m,null,ins);A.face([c,e,s1],m,null,ins)}}
  else if(kind==='pyr'){const q=p(0,0,z+h);A.face([a,b,q],m,null,ins);A.face([b,c,q],m,null,ins);A.face([c,e,q],m,null,ins);A.face([e,a,q],m,null,ins)}
  else if(kind==='shed'){const A1=p(-U,V,z+h),B1=p(U,V,z+h);A.face([a,b,B1,A1],m,null,ins);A.face([c,e,A1,B1],wm==null?m:wm,null,ins);A.face([b,c,B1],wm==null?m:wm,null,ins);A.face([e,a,A1],wm==null?m:wm,null,ins)}
  /* thin eave edge so roofs read as slabs */
  const O=[a,b,c,e];for(let i=0;i<4;i++){const q=O[i],r=O[(i+1)%4];A.wall([q[0],q[1]],[r[0],r[1]],z-th,z,m,null,[cx,cy,z])}};
 const tl=(a,b)=>{const L=hypot(b[0]-a[0],b[1]-a[1])||1;return{k:'tile',O:a,U:[(b[0]-a[0])/L,(b[1]-a[1])/L],w:L,h:9,s:1}};
 /* turned solids: profile [[r,z],...]; smooth shaded round the axis */
 A.turn=(cx,cy,prof,m,n=24,q)=>{q=q||{};const o0=q.a0||0;for(let k=0;k<prof.length-1;k++){const [r0,z0]=prof[k],[r1,z1]=prof[k+1];if(abs(r0-r1)<1e-6&&abs(z0-z1)<1e-6)continue;const mm=q.ms?q.ms[k]:m,nz=(r0-r1),nr=(z1-z0),l=hypot(nz,nr)||1;for(let i=0;i<n;i++){const a=o0+i/n*TAU,b=o0+(i+1)/n*TAU,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),am=(a+b)/2,v=[];if(r0>1e-5){v.push([cx+ca*r0,cy+sa*r0,z0],[cx+cb*r0,cy+sb*r0,z0])}else v.push([cx,cy,z0]);if(r1>1e-5){v.push([cx+cb*r1,cy+sb*r1,z1],[cx+ca*r1,cy+sa*r1,z1])}else v.push([cx,cy,z1]);if(v.length<3)continue;
   const cn=cos(PI/n);let nn=nrm([cos(am)*nr/l,sin(am)*nr/l,nz/l]);const f=A.face(v,mm,{n:nn});if(!f)continue;f.d=dot(nn,v[0]);if(!q.flat)f.sm=[cx,cy,nr/l,nz/l];if(q.fa&&q.fa[k]){const L=hypot(v[1][0]-v[0][0],v[1][1]-v[0][1]);f.fa=Object.assign({O:[v[0][0],v[0][1],z0],U:[(cb-ca)*r0/L,(sb-sa)*r0/L],w:L,h:z1-z0,s:(i*7919+k)%9973,rnd:i*L},q.fa[k])}}}};
 A.dome=(cx,cy,r,z,m,k=1,n=28,q)=>{const P=[];for(let i=0;i<=9;i++){const t=i/9*PI/2;P.push([r*cos(t),z+r*k*sin(t)])}P[9][0]=0;A.turn(cx,cy,P,m,n,q)};
 A.ball=(cx,cy,cz,r,m,k=1,n=10)=>{const o=[],R=5;for(let i=0;i<=R;i++){const t=-PI/2+i/R*PI;o.push([i===0||i===R?0:r*cos(t),cz+r*k*sin(t)])}const f0=F.length;A.turn(cx,cy,o,m,n);for(let i=f0;i<F.length;i++){F[i].sm=null;F[i].ball=[cx,cy,cz]}};
 /* wall with round-headed openings going right through: piers, curved heads, solid above */
 A.arcade=(a,b,z0,zs,z1,th,cnt,op,m,q)=>{q=q||{};const L=hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,bay=L/cnt,r=bay*op/2,P=(u,v,z)=>[a[0]+ux*u-uy*v,a[1]+uy*u+ux*v,z];zs=min(zs,z1-r-.03);
  const pr=(u0,u1,za,zb)=>{const R=[P(u0,-th/2,0),P(u1,-th/2,0),P(u1,th/2,0),P(u0,th/2,0)].map(p=>[p[0],p[1]]);A.prism(R,za,zb,m,{top:q.top})};
  const NN=q.n||8;for(let i=0;i<cnt;i++){const c=(i+.5)*bay;pr(c-bay/2,c-r,z0,zs);pr(c+r,c+bay/2,z0,zs);for(let k=0;k<NN;k++){const t0=PI-k/NN*PI,t1=PI-(k+1)/NN*PI,u0=c+r*cos(t0),u1=c+r*cos(t1),y0=zs+r*sin(t0),y1=zs+r*sin(t1);for(const s of[-1,1]){const v=s*th/2;A.face([P(u0,v,y0),P(u1,v,y1),P(u1,v,z1),P(u0,v,z1)],m,{n:[-uy*s,ux*s,0]})}
     const nn=nrm([ux*-cos((t0+t1)/2),uy*-cos((t0+t1)/2),-sin((t0+t1)/2)]);A.face([P(u0,-th/2,y0),P(u1,-th/2,y1),P(u1,th/2,y1),P(u0,th/2,y0)],m,{n:nn})}
    for(const s of[-1,1])for(const [q0,q1] of[[c-bay/2,c-r],[c+r,c+bay/2]])A.face([P(q0,s*th/2,zs),P(q1,s*th/2,zs),P(q1,s*th/2,z1),P(q0,s*th/2,z1)],m,{n:[-uy*s,ux*s,0]})}
  A.face([P(0,-th/2,z1),P(L,-th/2,z1),P(L,th/2,z1),P(0,th/2,z1)],q.top==null?m:q.top,{n:[0,0,1]});for(const [u,s] of[[0,-1],[L,1]])A.face([P(u,-th/2,zs),P(u,th/2,zs),P(u,th/2,z1),P(u,-th/2,z1)],m,{n:[ux*s,uy*s,0]})};
 return A}

/* ---------- plan polygons ---------- */
const area=P=>{let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]}return a/2};
const cenP=P=>{let x=0,y=0;for(const p of P){x+=p[0];y+=p[1]}return[x/P.length,y/P.length]};
/* inset every edge of a convex ccw polygon by d; null when nothing is left */
function inset(P,d){let Q=P.slice();for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;Q=clip(Q,[a[0]+nx*d,a[1]+ny*d],[nx,ny]);if(Q.length<3)return null}return area(Q)>1e-3?Q:null}
/* keep the part where (p-o)·n >= 0 */
function clip(P,o,n){const R=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],da=(a[0]-o[0])*n[0]+(a[1]-o[1])*n[1],db=(b[0]-o[0])*n[0]+(b[1]-o[1])*n[1];if(da>=0)R.push(a);if((da>=0)!==(db>=0)){const t=da/(da-db);R.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}const S_=[];for(const p of R)if(!S_.length||hypot(p[0]-S_[S_.length-1][0],p[1]-S_[S_.length-1][1])>1e-4)S_.push(p);if(S_.length>2&&hypot(S_[0][0]-S_[S_.length-1][0],S_[0][1]-S_[S_.length-1][1])<1e-4)S_.pop();return S_}
/* offset like inset(), but keeps corner k ↔ corner k (needed for perimeter blocks); null if it folds */
function insetC(P,d){const n=P.length,R=[];for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],e1=nrm([b[0]-a[0],b[1]-a[1],0]),e2=nrm([c[0]-b[0],c[1]-b[1],0]),n1=[-e1[1],e1[0]],n2=[-e2[1],e2[0]],k=1+n1[0]*n2[0]+n1[1]*n2[1];if(k<.25)return null;R.push([b[0]+(n1[0]+n2[0])*d/k,b[1]+(n1[1]+n2[1])*d/k])}for(let i=0;i<n;i++){const j=(i+1)%n;if((R[j][0]-R[i][0])*(P[j][0]-P[i][0])+(R[j][1]-R[i][1])*(P[j][1]-P[i][1])<=.02)return null}return R}
const inP=(P,q,m=0)=>{for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=hypot(b[0]-a[0],b[1]-a[1])||1;if(((b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]))/l<m)return false}return true};
const segD=(p,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],t=cl(((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1),0,1);return hypot(p[0]-a[0]-x*t,p[1]-a[1]-y*t)};
const polyD=(p,L)=>{let m=1e9;for(let i=0;i<L.length-1;i++)m=min(m,segD(p,L[i],L[i+1]));return m};

/* ---------- renderer ---------- */
function raster(F,sel,proj,W,H,ZB,IB){/* proj(p)->[x,y,d]; smaller d is nearer */
 const xs=new Float64Array(16),ys=new Float64Array(16);for(let q=0;q<F.length;q++){const f=F[q];if(!sel(f))continue;const v=f.v,n=v.length;let y0=1e9,y1=-1e9,x0=1e9,x1=-1e9,bad=0;const pr=[];for(let i=0;i<n;i++){const p=proj(v[i]);if(!p){bad=1;break}pr.push(p);xs[i]=p[0];ys[i]=p[1];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0]}if(bad||y1<0||y0>H||x1<0||x0>W)continue;
  /* depth plane from the widest triangle */
  let A=0,bi=1;for(let i=1;i<n-1;i++){const a=(xs[i]-xs[0])*(ys[i+1]-ys[0])-(xs[i+1]-xs[0])*(ys[i]-ys[0]);if(abs(a)>abs(A)){A=a;bi=i}}if(abs(A)<1e-7)continue;const d0=pr[0][2],d1=pr[bi][2]-d0,d2=pr[bi+1][2]-d0,ax=xs[bi]-xs[0],ay=ys[bi]-ys[0],bx=xs[bi+1]-xs[0],by=ys[bi+1]-ys[0],gx=(d1*by-d2*ay)/A,gy=(d2*ax-d1*bx)/A;
  const ya=max(0,Math.ceil(y0-.5)),yb=min(H-1,floor(y1-.5));for(let y=ya;y<=yb;y++){const yc=y+.5;let l=1e9,r=-1e9;for(let i=0;i<n;i++){const j=i+1===n?0:i+1,Y0=ys[i],Y1=ys[j];if((Y0<=yc)!==(Y1<=yc)){const xx=xs[i]+(yc-Y0)/(Y1-Y0)*(xs[j]-xs[i]);if(xx<l)l=xx;if(xx>r)r=xx}}if(r<l)continue;const xa=max(0,Math.ceil(l-.5)),xb=min(W-1,floor(r-.5));let d=d0+gx*(xa+.5-xs[0])+gy*(yc-ys[0]),k=y*W+xa;for(let x=xa;x<=xb;x++,k++,d+=gx)if(d<ZB[k]){ZB[k]=d;if(IB)IB[k]=q}}}}
function boxBlur(A,W,H,r){if(r<1)return A;const B=new Float32Array(A.length),C=new Float32Array(A.length),w=2*r+1;for(let y=0;y<H;y++){let s=0;const o=y*W;for(let x=-r;x<=r;x++)s+=A[o+cl(x,0,W-1)];for(let x=0;x<W;x++){B[o+x]=s/w;s+=A[o+min(W-1,x+r+1)]-A[o+max(0,x-r)]}}for(let x=0;x<W;x++){let s=0;for(let y=-r;y<=r;y++)s+=B[cl(y,0,H-1)*W+x];for(let y=0;y<H;y++){C[y*W+x]=s/w;s+=B[min(H-1,y+r+1)*W+x]-B[max(0,y-r)*W+x]}}return C}
const PDX=[],PDY=[];for(let i=0;i<48;i++){const r=sqrt((i+.5)/48),a=i*2.399963;PDX.push(r*cos(a));PDY.push(r*sin(a))}/* 12 taps x 4 interleaved sets */
const ORD=[];for(let s=0;s<4;s++)for(let i=0;i<12;i++)ORD.push(i*4+s);

/* cam: {R,U: screen axes in world (R·p = x right, U·p = y up, in world units), eye?: perspective}  */
function camera(o){const az=o.az,el=o.el,R=[cos(az),sin(az),0];let U,D;if(o.oblique){U=[-sin(az),cos(az),o.oblique];/* the ray keeps R·d = 0 and U·d = 0 */D=nrm([-sin(az)*o.oblique,cos(az)*o.oblique,-1])}else{U=[-sin(az)*sin(el),cos(az)*sin(el),cos(el)];D=[-sin(az)*cos(el),cos(az)*cos(el),-sin(el)]}
 return{R,U,D,persp:o.persp||0}}
function render(sc,P){const t0=performance.now(),{F,mats}=sc,{W,H,cam,sun,pal}=P,N=W*H,R=cam.R,U=cam.U,D=cam.D;
 const z=P.zoom,cx=P.cx,cy=P.cy,eye=cam.eye;let proj,vis;
 if(eye){const fl=P.fl;proj=p=>{const q=[p[0]-eye[0],p[1]-eye[1],p[2]-eye[2]],w=dot(q,D);if(w<.05)return null;return[W/2+cx+dot(q,R)*fl/w,H/2+cy-dot(q,U)*fl/w,-1/w]};vis=f=>dot(f.n,eye)-f.d>1e-6}
 else{proj=p=>[W/2+cx+dot(p,R)*z,H/2+cy-dot(p,U)*z,dot(p,D)];vis=f=>dot(f.n,D)<-1e-6}
 const ZB=new Float32Array(N).fill(1e9),IB=new Int32Array(N).fill(-1);raster(F,vis,proj,W,H,ZB,IB);const t1=performance.now();
 /* mirrored pass for water: what each water pixel would see reflected */
 let RB=null;if(P.reflect&&!eye){RB=new Int32Array(N).fill(-1);const Z2=new Float32Array(N).fill(1e9),wz=P.reflect.z;const mp=p=>proj([p[0],p[1],2*wz-p[2]]);raster(F,f=>!mats[f.m].water&&!f.ground&&(f.n[0]*D[0]+f.n[1]*D[1]-f.n[2]*D[2])<-1e-6&&max(...f.v.map(v=>v[2]))>wz,mp,W,H,Z2,RB)}
 /* sun pass */
 const L=sun.d,LR=nrm(crs([0,0,1],L)),LU=crs(L,LR);let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9,h0=1e9,h1=-1e9,g0=1e9,g1=-1e9;for(const f of F){if(f.ground||f.nc)continue;for(const v of f.v){const a=dot(v,LR),b=dot(v,LU);if(a<a0)a0=a;if(a>a1)a1=a;if(b<b0)b0=b;if(b>b1)b1=b;if(v[0]<h0)h0=v[0];if(v[0]>h1)h1=v[0];if(v[1]<g0)g0=v[1];if(v[1]>g1)g1=v[1]}}
 const SN=P.sn||1536,sk=(SN-4)/max(a1-a0,b1-b0,.01),SZ=new Float32Array(SN*SN).fill(1e9);raster(F,f=>!f.nc&&!f.ground,p=>[2+(dot(p,LR)-a0)*sk,2+(dot(p,LU)-b0)*sk,-dot(p,L)],SN,SN,SZ,null);const t2=performance.now();
 /* height pass for contact shade */
 const HN=384,hk=(HN-24)/max(h1-h0,g1-g0,.01),HZ=new Float32Array(HN*HN).fill(1e9);raster(F,f=>f.n[2]>.02,p=>[12+(p[0]-h0)*hk,12+(p[1]-g0)*hk,-p[2]],HN,HN,HZ,null);const HB=new Float32Array(HN*HN),zb0=P.z0||0;for(let i=0;i<HB.length;i++)HB[i]=HZ[i]>1e8?zb0:max(zb0,-HZ[i]);
 const AR=(P.ao||[.35,1.1,3]).map(r=>({r,m:boxBlur(HB,HN,HN,max(1,Math.round(r*hk)))}));const t3=performance.now();
 const img=new Uint8ClampedArray(N*4),AK=P.aok==null?.5:P.aok,T=P.shadow,soft=P.soft||.08,amb=P.amb==null?.3:P.amb,ink=P.ink,Lz=L[2],REF=P.ref||Lz,sky=P.sky,fog=P.fog;
 /* per-face constants */
 const nF=F.length,CD=new Float32Array(nF);if(!eye)for(let i=0;i<nF;i++)CD[i]=dot(F[i].n,D);
 const iz=1/z;/* a point on the pixel's ray: dual basis of R,U */const RU=dot(R,U),UU=dot(U,U),RR=dot(R,R),det=RR*UU-RU*RU,d1=[0,1,2].map(i=>(R[i]*UU-U[i]*RU)/det),d2=[0,1,2].map(i=>(U[i]*RR-R[i]*RU)/det);
 const out=[0,0,0],pxu=eye?0:z;
 const shadeAt=(id,ox,oy,oz,dx,dy,dz,x,y,wantLum)=>{const f=F[id],n=f.n;let nx=n[0],ny=n[1],nz=n[2];const t=(f.d-(nx*ox+ny*oy+nz*oz))/(nx*dx+ny*dy+nz*dz),px=ox+dx*t,py=oy+dy*t,pz=oz+dz*t;
  if(f.sm){const s=f.sm,ax=px-s[0],ay=py-s[1],l=sqrt(ax*ax+ay*ay)||1;nx=ax/l*s[2];ny=ay/l*s[2];nz=s[3]}else if(f.ball){const b=f.ball,ax=px-b[0],ay=py-b[1],az=pz-b[2],l=sqrt(ax*ax+ay*ay+az*az)||1;nx=ax/l;ny=ay/l;nz=az/l}
  const M=mats[f.m];let r=M.c[0],g=M.c[1],b=M.c[2],em=0,kk=1,hv=0;const ppu=eye?P.fl/max(.2,t):pxu;
  /* facade detail, drawn in the wall's own coordinates */
  const fa=f.fa;if(fa&&!M.noFa){const u=(px-fa.O[0])*fa.U[0]+(py-fa.O[1])*fa.U[1];let v=pz-fa.O[2];if(fa.k==='tile'){const vv=(pz-fa.O[2])*1.0;if(ppu*.09>3.2){const q=vv/.075;const fr=q-floor(q);if(fr<.22)kk*=.9;const s2=u/.16+(floor(q)&1)*.5,f2=s2-floor(s2);if(f2<.1)kk*=.95}}
   else if(fa.k==='pave'){const cu=fa.cu||.5,a=px/cu,c=py/cu,e=1.2/(ppu*cu);if(e<.25){const x1=a-floor(a),y1=c-floor(c);if(x1<e||y1<e)kk*=.93}}
   else if(fa.k==='water'){}
   else{const nb=max(1,Math.round((fa.w-2*(fa.mg||.06))/fa.cu)),cu=(fa.w-2*(fa.mg||.06))/nb,uu=u-(fa.mg||.06),base=fa.base||0,top=fa.top==null?.1:fa.top;
    if(base&&v<base){/* ground floor */if(fa.shop){const c2=cu*(fa.shop||1),i=floor(uu/c2),fu=uu/c2-i,fv=v/base;if(uu>0&&uu<fa.w-2*(fa.mg||.06)&&fu>.14&&fu<.86&&fv<(fa.garch?.0:.8)+(fa.garch?.52+.34*sqrt(max(0,1-((fu-.5)/.36)**2)):0)){const wc=fa.gc||fa.c;r=wc[0];g=wc[1];b=wc[2];if(fv>.66&&!fa.garch)kk*=.8;if(fa.glow){em=fa.glow}}}if(v>base*.94&&ppu*base*.06>.6)kk*=1.05}
    else{const H2=fa.h-base-top,nf=max(1,Math.round(H2/fa.cv)),cv=H2/nf,vv=v-base,i=floor(uu/cu),j=floor(vv/cv);if(i>=0&&i<nb&&j>=0&&j<nf){const fu=uu/cu-i,fv=vv/cv-j,ww=fa.ww,wh=fa.wh,pc=min(cu*ww,cv*wh)*ppu,al=cl((pc-1.1)/1.6,0,1);let inw=fu>(1-ww)/2&&fu<(1+ww)/2&&fv>(1-wh)*.45&&fv<(1-wh)*.45+wh;const ftop=(1-wh)*.45+wh;if(inw&&fa.arch){const rr=ww/2*cu/cv,yy=ftop-rr,q=(fu-.5)/(ww/2);if(fv>yy&&(fv-yy)/rr>sqrt(max(0,1-q*q)))inw=false}
      let hq=Math.imul(i+1,374761393)^Math.imul(j+7,668265263)^Math.imul(fa.s+f.o*31,1274126177);hq=Math.imul(hq^(hq>>>13),1103515245);hq^=hq>>>16;const hs=(hq>>>0)/4294967296;const wc=fa.c;
      if(al<1){const cov=ww*wh*(1-al);r+=(wc[0]-r)*cov*.8;g+=(wc[1]-g)*cov*.8;b+=(wc[2]-b)*cov*.8;if(fa.lit&&!wantLum)em=max(em,fa.lit*cov*.9)}
      if(inw&&al>0){let q=al,rec=(ftop-fv)*cv,side=(L[0]*fa.U[0]+L[1]*fa.U[1]>0?((1+ww)/2-fu):(fu-(1-ww)/2))*cu;const lit=fa.lit&&hs<fa.lit;if(lit){em=q;const gk=.72+.28*((hq>>>8&7)/7);const e=P.glowc;r+=(e[0]*gk-r)*q;g+=(e[1]*gk-g)*q;b+=(e[2]*gk-b)*q}else{const v2=.9+.2*hs;r+=(wc[0]*v2-r)*q;g+=(wc[1]*v2-g)*q;b+=(wc[2]*v2-b)*q;if(rec<fa.dp||side<fa.dp*.7)kk*=1-.35*q}
        if(fa.mull&&cu*ww*ppu>7&&abs(fu-.5)*cu*ppu<.7)kk*=1.15}
      else if(al>.6&&fa.sill&&!inw&&fu>(1-ww)/2-.05&&fu<(1+ww)/2+.05&&fv<(1-wh)*.45&&fv>(1-wh)*.45-.07)kk*=1.1;
      if(fa.pier){const e=min(fu,1-fu);if(e<fa.pier&&cu*fa.pier*2*ppu>1.2)kk*=1.09}
      if(fa.band&&fv<fa.band&&cv*fa.band*ppu>.8)kk*=1.08;
      if(fa.shut&&al>.5&&!inw&&fv>(1-wh)*.45&&fv<ftop){const e=abs(fu-.5)-ww/2;if(e<fa.shut&&e>0){const c=fa.sc;r=c[0];g=c[1];b=c[2]}}}
     else if(v>fa.h-top&&fa.corn&&v>fa.h-top*.5)kk*=1.06}}}
  /* light */
  let nl=nx*L[0]+ny*L[1]+nz*Lz,sh=0;if(nl>0){const bi=.012+.02*(1-nl),qx=px+n[0]*.02,qy=py+n[1]*.02,qz=pz+n[2]*.02,lx=2+(qx*LR[0]+qy*LR[1]+qz*LR[2]-a0)*sk,ly=2+(qx*LU[0]+qy*LU[1]+qz*LU[2]-b0)*sk,ld=-(qx*L[0]+qy*L[1]+qz*Lz)-bi;
   if(lx<1||ly<1||lx>SN-2||ly>SN-2)sh=1;else{const st=((x&1)|((y&1)<<1))*12;let bl=0,bn=0;const sr=soft*2.2*sk;for(let i=0;i<4;i++){const o=ORD[st+i*3],d=SZ[(cl(ly+PDY[o]*sr,0,SN-1)|0)*SN+(cl(lx+PDX[o]*sr,0,SN-1)|0)];if(d<ld){bl+=d;bn++}}const c0=SZ[(ly|0)*SN+(lx|0)];if(c0<ld){bl+=c0;bn++}if(!bn)sh=1;else{const rad=cl((ld-bl/bn)*soft,.012,soft*3)*sk+.6;let s=0;for(let i=0;i<12;i++){const o=ORD[st+i],d=SZ[(cl(ly+PDY[o]*rad,0,SN-1)|0)*SN+(cl(lx+PDX[o]*rad,0,SN-1)|0)];if(d>=ld)s++}sh=s/12}}}else nl=0;
  let ao=1;const hx0=12+(px-h0)*hk,hy0=12+(py-g0)*hk;for(const q of AR){const ox2=hx0+nx*q.r*.6*hk,oy2=hy0+ny*q.r*.6*hk;const hh=q.m[(cl(oy2,0,HN-1)|0)*HN+(cl(ox2,0,HN-1)|0)];const e=(hh-pz)/q.r;if(e>0)ao*=1-AK*min(1,e*.55)}
  const hemi=.72+.28*nz,lt=sh*min(1,nl/REF);let k=amb*hemi*ao+(1-amb)*lt*(.55+.45*ao);k=cl(k*1.02,0,1)*1;
  if(wantLum){out[0]=k*kk;out[1]=M.c===undefined?0:1;hv=0}
  if(M.flat)k=1-(1-k)*M.flat;if(M.em){em=M.em}
  const ke=em?max(k,em):k;r*=(T[0]+(1-T[0])*ke)*kk;g*=(T[1]+(1-T[1])*ke)*kk;b*=(T[2]+(1-T[2])*ke)*kk;
  if(P.warm&&!em){const w=P.warm*lt;r+=(P.warmc[0]-r)*w;g+=(P.warmc[1]-g)*w;b+=(P.warmc[2]-b)*w}
  out[0]=r;out[1]=g;out[2]=b;out[3]=k*kk;out[4]=px;out[5]=py;out[6]=pz;out[7]=t;out[8]=em;return M};
 const LUMB=ink?new Float32Array(N):null;
 for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){let ox,oy,oz,dx,dy,dz;const sx=x+.5-W/2-cx,sy=-(y+.5-H/2-cy);if(eye){ox=eye[0];oy=eye[1];oz=eye[2];const a=sx/P.fl,b=sy/P.fl;dx=D[0]+R[0]*a+U[0]*b;dy=D[1]+R[1]*a+U[1]*b;dz=D[2]+R[2]*a+U[2]*b}else{const a=sx*iz,b=sy*iz;ox=d1[0]*a+d2[0]*b;oy=d1[1]*a+d2[1]*b;oz=d1[2]*a+d2[2]*b;dx=D[0];dy=D[1];dz=D[2]}
  const id=IB[i],j=i*4;let r,g,b;if(id<0){const c=sky(x/W,y/H,dx,dy,dz);r=c[0];g=c[1];b=c[2]}else{const M=shadeAt(id,ox,oy,oz,dx,dy,dz,x,y,0);r=out[0];g=out[1];b=out[2];const k=out[3],px=out[4],py=out[5],pz=out[6],t=out[7],em=out[8];
   if(ink){const c=ink.at(F[id],mats[F[id].m],k,px,py,pz,pxu,r,g,b);r=c[0];g=c[1];b=c[2]}
   else{if(M.water&&RB){const wv=P.reflect,off=(sin(py*7+sin(px*2.1)*1.7)+sin(py*17.3+px*3.1)*.5)*wv.w*z,xx=cl(x+off,0,W-1)|0,q=RB[y*W+xx];let rr,rg,rb;if(q>=0){const f=F[q],n=f.n;/* reflected ray meets the mirrored face */const dn=n[0]*dx+n[1]*dy-n[2]*dz,on=n[0]*(ox+R[0]*off*iz)+n[1]*(oy+R[1]*off*iz)+n[2]*(2*wv.z-oz),tt=(f.d-on)/dn;const ax=ox+R[0]*off*iz+dx*tt,ay=oy+R[1]*off*iz+dy*tt,az=2*wv.z-(oz+dz*tt);shadeAt(q,ax,ay,az,-n[0],-n[1],-n[2],x,y,0);rr=out[0];rg=out[1];rb=out[2]}else{const c=sky(x/W,max(0,1-y/H)*.6,dx,dy,dz);rr=c[0];rg=c[1];rb=c[2]}const m=q>=0?wv.k:wv.k*.45;r+=(rr-r)*m;g+=(rg-g)*m;b+=(rb-b)*m;const gl=sin(py*9+sin(px*1.3+py*.7)*2.2)+sin(px*2.3-py*13)*.6;if(gl>1.32){r+=(255-r)*.16;g+=(255-g)*.16;b+=(255-b)*.16}}
    if(fog){const a=fog(px,py,pz,t,em,x/W,y/H);if(a>0){const c=sky(x/W,y/H,dx,dy,dz,1);r+=(c[0]-r)*a;g+=(c[1]-g)*a;b+=(c[2]-b)*a}}}}
  img[j]=r;img[j+1]=g;img[j+2]=b;img[j+3]=255}
 const t4=performance.now();
 /* ink: outlines from the face map. Edges between objects are heavier than folds within one. */
 if(P.lines){const Ln=P.lines,wt=Ln.w,E=new Uint8Array(N),LA=new Uint8Array(N);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x,a=IB[i];for(const j of[i+1,i+W]){const b=IB[j];if(a===b)continue;const fa=a<0?null:F[a],fb=b<0?null:F[b];if((fa&&fa.nl)||(fb&&fb.nl)||fa&&fb&&fa.ne&&fb.ne)continue;let k=0;if(!fa||!fb)k=(fa||fb).ground?0:3;else{const dz_=abs(ZB[i]-ZB[j]),same=fa.o===fb.o,flat=dot(fa.n,fb.n)>.995;if(fa.sm&&fb.sm&&same&&fa.sm[2]===fb.sm[2]&&fa.sm[3]===fb.sm[3]&&dz_<Ln.dz)k=0;else if(fa.ball&&fb.ball&&same&&dz_<Ln.dz)k=0;else if(dz_>Ln.dz*4)k=3;else if(dz_>Ln.dz)k=2;else if(!flat)k=same?1:2;else k=fa.m!==fb.m?1:0}if(k>E[i])E[i]=k}}
  const cI=Ln.c,al=Ln.a||[0,.62,.9,1],rad=[0,wt*.38,wt*.6,wt];for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const e=E[y*W+x];if(!e)continue;const r=rad[e],q=Math.ceil(r);for(let v=-q;v<=q;v++)for(let u=-q;u<=q;u++){const d=hypot(u,v);if(d>r+.5)continue;const X=x+u,Y=y+v;if(X<0||Y<0||X>=W||Y>=H)continue;const a=al[e]*cl(r+.5-d,0,1),j=(Y*W+X)*4;if(a*254>LA[Y*W+X]){const a0=LA[Y*W+X]/254,b=(a-a0)/(1-a0+1e-6);LA[Y*W+X]=a*254;img[j]=mixn(img[j],cI[0],b);img[j+1]=mixn(img[j+1],cI[1],b);img[j+2]=mixn(img[j+2],cI[2],b)}}}}
 return{img,ms:{faces:F.length,camera:t1-t0,sun:t2-t1,contact:t3-t2,shade:t4-t3,ink:performance.now()-t4,px:N}}}

/*SCENES*/
function draw(x,W,H,r,C,o,extra){const id=S.cyScene,B=SC[id];if(!B)return false;const k=x.getTransform().a||1,tm0=performance.now();
 const lim=o.live||window.__noFull?9e5:7e6;let ss=2;while(ss>.5&&W*k*ss*H*k*ss>lim)ss-=.25;const w=ss===2?2*max(1,Math.round(W*k)):max(2,Math.round(W*k*ss)),h=ss===2?2*max(1,Math.round(H*k)):max(2,Math.round(H*k*ss));
 const pp=PALE(),seed=o.sid,sc=Scene(),q={sid:seed,R:(a,b=0)=>hr(seed,a*7919+b*131+17,61),W:w,H:h,u:min(w,h),asp:w/h,ss:k*ss,pal:roles(pp,C),S:sc,noise:extra.noise};
 const V=B(q);const tp=performance.now();const im=render(sc,Object.assign({W:w,H:h},V));im.ms.plan=tp-tm0;
 let I=im.img,cw=w,ch=h;if(ss===2&&!(w&1)&&!(h&1)){/* exact 2x2 average */cw=w/2;ch=h/2;const D=new Uint8ClampedArray(cw*ch*4),w4=w*4;for(let y=0,j=0;y<ch;y++)for(let X=0,i=y*2*w4;X<cw;X++,i+=8,j+=4){D[j]=(I[i]+I[i+4]+I[i+w4]+I[i+w4+4])/4;D[j+1]=(I[i+1]+I[i+5]+I[i+w4+1]+I[i+w4+5])/4;D[j+2]=(I[i+2]+I[i+6]+I[i+w4+2]+I[i+w4+6])/4;D[j+3]=255}I=D}const c=document.createElement('canvas');c.width=cw;c.height=ch;c.getContext('2d').putImageData(new ImageData(I,cw,ch),0,0);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(c,0,0,cw,ch,0,0,W,H);im.ms.total=performance.now()-tm0;window.__CYT=im.ms;return true}
/* palette → parts. Colours are the palette's own; only light changes them. */
function roles(p,C){const bg=rgbOf(p.bg),L0=lum(bg),light=!!p.light||L0>.55;let s=S.mono?[C.ink,C.mid]:[...new Set([...p.s])];s=s.map(rgbOf).filter(c=>hypot(c[0]-bg[0],c[1]-bg[1],c[2]-bg[2])>14);if(!s.length)s=[light?[30,30,30]:[230,230,230]];const by=[...s].sort((a,b)=>lum(b)-lum(a)),acc=S.mono?rgbOf(C.ink):rgbOf(p.a),hot=[...s,acc].filter(c=>sat(c)>.25&&lum(c)>.16).sort((a,b)=>sat(b)-sat(a));
 const hue=(t,w)=>{let b=null,bd=w;for(const c of[...s,acc]){const m=max(...c),n=min(...c),d=m-n;if(d<18)continue;let h=m===c[0]?((c[1]-c[2])/d)%6:m===c[1]?(c[2]-c[0])/d+2:(c[0]-c[1])/d+4;h=(h*60+360)%360;const e=min(abs(h-t),360-abs(h-t));if(e<bd){bd=e;b=c}}return b};
 const dk=lum(by[by.length-1])>.42?mix(by[by.length-1],[24,20,40],.55):by[by.length-1];return{bg,L0,light,s,by,dk,hi:by[0],lo:by[by.length-1],acc,hot,ink:light?by[by.length-1]:by[0],green:hue(125,62),blue:hue(212,52),wall:light?mix(bg,[255,255,255],.45):by[0]}}
return{on:()=>!!SC[S.cyScene],draw,ids:()=>Object.keys(SC)}})();

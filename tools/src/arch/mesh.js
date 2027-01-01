// Architecture Lab: geometry builder. Every shape is a closed solid, so a section cut can be filled.
// Units are metres, z is up. Nothing here knows about style, camera or light.
(function(){
const MAT={wall:0,wall2:1,wall3:2,roof:3,roof2:4,trim:5,glass:6,ground:7,path:8,water:9,leaf:10,leaf2:11,accent:12,wood:13,stone:14,light:15,book:16,sand:17,floor:18,sky:19};
const PART={ground:0,structure:1,wall:2,floor:3,roof:4,stair:5,inside:6,ornament:7,plant:8,water:9,base:10,glass:11,rail:12,rubble:13,scaffold:14,crane:15};
function hash(...a){let h=2166136261;for(const v of a){const s=typeof v==='number'?String(v):v;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}h^=h>>>13;h=Math.imul(h,1540483477);}return (h^(h>>>15))>>>0;}
function rng(...a){let s=hash(...a);const f=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 f.r=(a,b)=>a+(b-a)*f();f.i=(a,b)=>Math.floor(a+(b-a+1)*f());f.pick=l=>l[Math.floor(f()*l.length)];f.p=q=>f()<q;
 f.w=o=>{let t=0;for(const k in o)t+=o[k];let x=f()*t;for(const k in o){x-=o[k];if(x<=0)return k;}return Object.keys(o)[0];};return f;}
function h2(x,y,s){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;}
function noise(x,y,s=0){const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);
 return (h2(i,j,s)*(1-a)+h2(i+1,j,s)*a)*(1-b)+(h2(i,j+1,s)*(1-a)+h2(i+1,j+1,s)*a)*b;}
function fbm(x,y,s=0,o=4){let v=0,a=.5,t=0;for(let k=0;k<o;k++){v+=a*noise(x,y,s+k*17);t+=a;a*=.5;x=x*2.03+11.7;y=y*2.03-5.3;}return v/t;}
const STRIDE=36;
class Mesh{
 constructor(cap=60000){this.cap=cap;this.n=0;this.buf=new ArrayBuffer(cap*STRIDE);this._v();this.ic=cap*2;this.idx=new Uint32Array(this.ic);this.ni=0;
  this.m=[1,0,0,0, 0,1,0,0, 0,0,1,0];this.st=[];this.warp=null;this.mat=0;this.part=2;this.level=0;this.id=1;this.v=128;this.dir=-128;this.pat=0;this.pa=0;this.pb=0;this.pc=0;this.gz=0;this.nextId=2;
  this.lo=[1e9,1e9,1e9];this.hi=[-1e9,-1e9,-1e9];this.bound=true;this.objs={};}
 _v(){this.f=new Float32Array(this.buf);this.i8=new Int8Array(this.buf);this.u8=new Uint8Array(this.buf);this.u16=new Uint16Array(this.buf);this.i16=new Int16Array(this.buf);}
 // lod: 0 everything, 1 rounder things get fewer sides and the thinnest furniture goes, 2 only the larger pieces stay.
 // Walls, floors, columns, stairs and roofs are never touched, and the random draws are the same, so it is still the same building.
 // max: the most points a scene may have. Going over it stops the build before the memory is used
 small(a,b,c){const p=this.part;if(p!==PART.inside&&p!==PART.rail&&p!==PART.ornament)return false;const L=this.lod,thin=(a<.075)+(b<.075)+(c<.075);if(p===PART.rail)return L>1&&thin>1&&c>.3&&(this._rl=(this._rl||0)+1)%3!==0;if(p===PART.ornament)return false;return thin>1||L>1&&(a*b*c<.02||thin&&Math.max(a,b,c)<.7);}
 sides(n){const p=this.part;return this.lod&&(p===PART.inside||p===PART.rail||p===PART.ornament||p===PART.plant)?Math.max(5,Math.round(n*(this.lod>1?.4:.6))):n;}
 grow(){if(this.max&&this.cap>=this.max){const e=new Error('too big');e.big=1;throw e;}this.cap=Math.ceil(this.cap*(this.cap>400000?1.5:2));if(this.max)this.cap=Math.min(this.cap,this.max);const b=new ArrayBuffer(this.cap*STRIDE);new Uint8Array(b).set(new Uint8Array(this.buf));this.buf=b;this._v();}
 set(o){Object.assign(this,o);return this;}
 newId(){this.id=this.nextId++;if(this.nextId>16000)this.nextId=2;return this.id;}
 push(){this.st.push(this.m.slice());return this;}
 pop(){this.m=this.st.pop();return this;}
 mul(b){const a=this.m,r=new Array(12);for(let i=0;i<3;i++)for(let j=0;j<4;j++)r[i*4+j]=a[i*4]*b[j]+a[i*4+1]*b[4+j]+a[i*4+2]*b[8+j]+(j===3?a[i*4+3]:0);this.m=r;return this;}
 tr(x,y,z=0){return this.mul([1,0,0,x,0,1,0,y,0,0,1,z]);}
 rz(a){const c=Math.cos(a),s=Math.sin(a);return this.mul([c,-s,0,0,s,c,0,0,0,0,1,0]);}
 rx(a){const c=Math.cos(a),s=Math.sin(a);return this.mul([1,0,0,0,0,c,-s,0,0,s,c,0]);}
 ry(a){const c=Math.cos(a),s=Math.sin(a);return this.mul([c,0,s,0,0,1,0,0,-s,0,c,0]);}
 sc(x,y=x,z=x){return this.mul([x,0,0,0,0,y,0,0,0,0,z,0]);}
 P(p){const m=this.m,x=p[0],y=p[1],z=p[2];let q=[m[0]*x+m[1]*y+m[2]*z+m[3],m[4]*x+m[5]*y+m[6]*z+m[7],m[8]*x+m[9]*y+m[10]*z+m[11]];return this.warp?this.warp(q):q;}
 vert(p,n,u,v){if(this.n>=this.cap)this.grow();const k=this.n++,o=k*9,b=k*STRIDE,f=this.f;f[o]=p[0];f[o+1]=p[1];f[o+2]=p[2];
  this.i8[b+12]=Math.round(n[0]*127);this.i8[b+13]=Math.round(n[1]*127);this.i8[b+14]=Math.round(n[2]*127);this.i8[b+15]=this.dir;
  this.u8[b+16]=this.mat;this.u8[b+17]=this.part;this.u8[b+18]=this.level;this.u8[b+19]=this.v;
  this.u16[(b+20)>>1]=this.id;this.u8[b+22]=this.pat;this.u8[b+23]=this.pa;f[o+6]=u;f[o+7]=v;this.u8[b+32]=this.pb;this.u8[b+33]=this.pc;this.i16[(b+34)>>1]=Math.round(this.gz*100);
  if(this.bound)for(let i=0;i<3;i++){if(p[i]<this.lo[i])this.lo[i]=p[i];if(p[i]>this.hi[i])this.hi[i]=p[i];}return k;}
 tri(a,b,c){if(this.ni+3>this.ic){this.ic*=2;const t=new Uint32Array(this.ic);t.set(this.idx);this.idx=t;}this.idx[this.ni++]=a;this.idx[this.ni++]=b;this.idx[this.ni++]=c;}
 // four corners counter-clockwise seen from outside
 quad(a,b,c,d,flip){const A=this.P(a),B=this.P(b),C=this.P(c),D=this.P(d);this.wq(A,B,C,D,flip);}
 wq(A,B,C,D){const e=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],g=[D[0]-B[0],D[1]-B[1],D[2]-B[2]];let n=[e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0]];const l=Math.hypot(...n);if(l<1e-9)return;n=n.map(x=>x/l);
  const w=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]),h=Math.hypot(D[0]-A[0],D[1]-A[1],D[2]-A[2]);
  const i=this.vert(A,n,0,0),j=this.vert(B,n,w,0),k=this.vert(C,n,w,h),m=this.vert(D,n,0,h);this.tri(i,j,k);this.tri(i,k,m);}
 det(){const m=this.m;return m[0]*(m[5]*m[10]-m[6]*m[9])-m[1]*(m[4]*m[10]-m[6]*m[8])+m[2]*(m[4]*m[9]-m[5]*m[8]);}
 box(x0,y0,z0,x1,y1,z1){if(x1-x0<1e-5||y1-y0<1e-5||z1-z0<1e-5||this.lod&&this.small(x1-x0,y1-y0,z1-z0))return;const s=this.warp&&this.warpStep;
  if(s){const nx=Math.max(1,Math.ceil((x1-x0)/s));if(nx>1){for(let i=0;i<nx;i++)this.hexa(x0+(x1-x0)*i/nx,y0,z0,x0+(x1-x0)*(i+1)/nx,y1,z1,i===0,i===nx-1);return;}}
  this.hexa(x0,y0,z0,x1,y1,z1,true,true);}
 hexa(x0,y0,z0,x1,y1,z1,L,R){const a=this.P([x0,y0,z0]),b=this.P([x1,y0,z0]),c=this.P([x1,y1,z0]),d=this.P([x0,y1,z0]),e=this.P([x0,y0,z1]),f=this.P([x1,y0,z1]),g=this.P([x1,y1,z1]),h=this.P([x0,y1,z1]);
  const q=this.det()<0?(p,r,s,t)=>this.wq(t,s,r,p):(p,r,s,t)=>this.wq(p,r,s,t);
  q(d,c,b,a);q(e,f,g,h);q(a,b,f,e);if(R)q(b,c,g,f);q(c,d,h,g);if(L)q(d,a,e,h);}
 // frustum: bottom rect to top rect
 taper(x0,y0,x1,y1,z0,X0,Y0,X1,Y1,z1){const a=[x0,y0,z0],b=[x1,y0,z0],c=[x1,y1,z0],d=[x0,y1,z0],e=[X0,Y0,z1],f=[X1,Y0,z1],g=[X1,Y1,z1],h=[X0,Y1,z1];this.quad(d,c,b,a);if(X1-X0>1e-4&&Y1-Y0>1e-4)this.quad(e,f,g,h);this.quad(a,b,f,e);this.quad(b,c,g,f);this.quad(c,d,h,g);this.quad(d,a,e,h);}
 // vertical prism on a counter-clockwise polygon (convex, or star-shaped about its centre)
 prism(poly,z0,z1,top=poly){const n=poly.length;let cx=0,cy=0,tx=0,ty=0;for(let i=0;i<n;i++){cx+=poly[i][0]/n;cy+=poly[i][1]/n;tx+=top[i][0]/n;ty+=top[i][1]/n;}
  for(let i=0;i<n;i++){const j=(i+1)%n,a=poly[i],b=poly[j],c=top[j],d=top[i];this.quad([a[0],a[1],z0],[b[0],b[1],z0],[c[0],c[1],z1],[d[0],d[1],z1]);
   this.tri3([d[0],d[1],z1],[c[0],c[1],z1],[tx,ty,z1]);this.tri3([b[0],b[1],z0],[a[0],a[1],z0],[cx,cy,z0]);}}
 tri3(a,b,c){const A=this.P(a),B=this.P(b),C=this.P(c),e=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],g=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];let n=[e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0]];const l=Math.hypot(...n);if(l<1e-10)return;n=n.map(x=>x/l);
  const i=this.vert(A,n,A[0],A[1]),j=this.vert(B,n,B[0],B[1]),k=this.vert(C,n,C[0],C[1]);this.tri(i,j,k);}
 // smooth surface of revolution. prof: [[r,z],...] from bottom to top, closed at both ends when r is 0
 lathe(prof,n=24,a0=0,a1=Math.PI*2,sharp){if(this.lod)n=this.sides(n);const full=a1-a0>6.28;const N=prof.length;
  const nr=(i,s)=>{const a=prof[Math.max(0,i-(s<=0?1:0))],b=prof[Math.min(N-1,i+(s>=0?1:0))];const dr=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dr,dz)||1;return[dz/l,-dr/l];};
  const pt=(i,k)=>{const t=a0+(a1-a0)*k/n;return[Math.cos(t)*prof[i][0],Math.sin(t)*prof[i][0],prof[i][1]];};
  const nn=(i,k,s)=>{const t=a0+(a1-a0)*k/n,q=nr(i,s),p=pt(i,k),d=[Math.cos(t)*q[0],Math.sin(t)*q[0],q[1]];const A=this.P(p),B=this.P([p[0]+d[0]*.01,p[1]+d[1]*.01,p[2]+d[2]*.01]);const v=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=Math.hypot(...v)||1;return v.map(x=>x/l);};
  const fl=this.det()<0;
  for(let i=0;i<N-1;i++){if(prof[i][0]<1e-6&&prof[i+1][0]<1e-6)continue;let row=[];for(let k=0;k<=n;k++){const u=k/n*(a1-a0)*Math.max(prof[i][0],prof[i+1][0]);const flat=sharp||Math.abs(prof[i+1][1]-prof[i][1])<1e-6||Math.abs(prof[i+1][0]-prof[i][0])<1e-6;
    row.push([this.vert(this.P(pt(i,k)),nn(i,k,flat?1:0),u,prof[i][1]),this.vert(this.P(pt(i+1,k)),nn(i+1,k,flat?-1:0),u,prof[i+1][1])]);}
   for(let k=0;k<n;k++){const a=row[k][0],b=row[k+1][0],c=row[k+1][1],d=row[k][1];if(fl){this.tri(b,a,c);this.tri(c,a,d);}else{this.tri(a,b,c);this.tri(a,c,d);}}}
  if(!full){for(const k of[0,n]){for(let i=0;i<N-1;i++){const a=pt(i,k),b=pt(i+1,k),c=[0,0,b[2]],d=[0,0,a[2]];k?this.quad(a,b,c,d):this.quad(d,c,b,a);}}}}
 cyl(x,y,z0,z1,r,r1=r,n=16){this.push().tr(x,y,0);this.lathe([[0,z0],[r,z0],[r1,z1],[0,z1]],n);this.pop();}
 // solid whose top is h, underside is curve(x), between x0..x1 and y0..y1 (used for arches and vault webs)
 under(x0,x1,y0,y1,top,curve,n=12){const xs=[];for(let i=0;i<=n;i++)xs.push(x0+(x1-x0)*i/n);const T=typeof top==='function'?top:()=>top;
  for(let i=0;i<n;i++){const a=xs[i],b=xs[i+1],za=Math.min(curve(a),T(a)-.001),zb=Math.min(curve(b),T(b)-.001),ta=T(a),tb=T(b);
   this.quad([a,y0,za],[b,y0,zb],[b,y0,tb],[a,y0,ta]);this.quad([b,y1,zb],[a,y1,za],[a,y1,ta],[b,y1,tb]);
   this.quad([a,y1,za],[b,y1,zb],[b,y0,zb],[a,y0,za]);this.quad([a,y0,ta],[b,y0,tb],[b,y1,tb],[a,y1,ta]);
   if(i===0)this.quad([a,y1,za],[a,y0,za],[a,y0,ta],[a,y1,ta]);if(i===n-1)this.quad([b,y0,zb],[b,y1,zb],[b,y1,tb],[b,y0,tb]);}}
 // thick sheet from a grid of points g[r][c], thickness downwards; smooth=true shares normals
 sheet(g,th,smooth=true){const R=g.length,C=g[0].length;const W=g.map(r=>r.map(p=>this.P(p))),B=g.map(r=>r.map(p=>this.P([p[0],p[1],p[2]-th])));
  const N=(G,s)=>{const o=[];for(let r=0;r<R;r++){o.push([]);for(let c=0;c<C;c++){const a=G[r][Math.min(C-1,c+1)],b=G[r][Math.max(0,c-1)],d=G[Math.min(R-1,r+1)][c],e=G[Math.max(0,r-1)][c];const u=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],v=[d[0]-e[0],d[1]-e[1],d[2]-e[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];let l=Math.hypot(...n);if(l<1e-12){/* a row that runs together in one point, such as the tip of a pagoda roof: take the direction of the row next to it */const q=r?r-1:1,a2=G[q][Math.min(C-1,c+1)],b2=G[q][Math.max(0,c-1)],w=[a2[0]-b2[0],a2[1]-b2[1],a2[2]-b2[2]];n=[w[1]*v[2]-w[2]*v[1],w[2]*v[0]-w[0]*v[2],w[0]*v[1]-w[1]*v[0]];l=Math.hypot(...n)||1;}o[r].push(n.map(x=>x/l*s));}}return o;};
  const nt=N(W,1),nb=N(B,-1);const V=[],X=[];let vv=0;
  for(let r=0;r<R;r++){V.push([]);X.push([]);const p=g[Math.max(0,r-1)][C>>1],q=g[r][C>>1];vv+=r?Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]):0;for(let c=0;c<C;c++){const a=g[r][0],b=g[r][c],uu=Math.hypot(b[0]-g[0][C>>1][0],b[1]-g[0][C>>1][1]);const ux=this.sheetU?this.sheetU(b):uu;V[r].push(this.vert(W[r][c],nt[r][c],ux,vv));X[r].push(this.vert(B[r][c],nb[r][c],ux,vv));}}
  for(let r=0;r<R-1;r++)for(let c=0;c<C-1;c++){this.tri(V[r][c],V[r][c+1],V[r+1][c+1]);this.tri(V[r][c],V[r+1][c+1],V[r+1][c]);this.tri(X[r][c],X[r+1][c+1],X[r][c+1]);this.tri(X[r][c],X[r+1][c],X[r+1][c+1]);}
  const p=this.pat;this.pat=0;for(let c=0;c<C-1;c++){this.wq(B[0][c],B[0][c+1],W[0][c+1],W[0][c]);this.wq(B[R-1][c+1],B[R-1][c],W[R-1][c],W[R-1][c+1]);}
  for(let r=0;r<R-1;r++){this.wq(B[r+1][0],B[r][0],W[r][0],W[r+1][0]);this.wq(B[r][C-1],B[r+1][C-1],W[r+1][C-1],W[r][C-1]);}this.pat=p;}
 // square-section bar from a to b
 bar(a,b,w,h=w){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d);if(l<1e-6)return;const az=Math.atan2(d[1],d[0]),el=Math.asin(Math.max(-1,Math.min(1,d[2]/l)));this.push().tr(...a).rz(az).ry(-el);this.box(0,-w/2,-h/2,l,w/2,h/2);this.pop();}
 ball(x,y,z,r,sz=1,n=12){this.push().tr(x,y,z);const p=[];const k=Math.max(5,n>>1);for(let i=0;i<=k;i++){const a=-Math.PI/2+Math.PI*i/k;p.push([Math.max(0,Math.cos(a)*r),Math.sin(a)*r*sz]);}p[0][0]=0;p[k][0]=0;this.lathe(p,n);this.pop();}
 done(){return{vb:new Uint8Array(this.buf,0,this.n*STRIDE),ib:this.idx.subarray(0,this.ni),n:this.n,ni:this.ni,lo:this.lo,hi:this.hi,objs:this.objs};}
}
// a value the person set, or the seeded one. The seeded one is always drawn, so setting a value never disturbs the rest
function or(o,k,v){const x=o[k]||v;(o._def=o._def||{})[k]=x;return x;}
window.AL={or,MAT,PART,Mesh,STRIDE,hash,rng,h2,noise,fbm};
})();

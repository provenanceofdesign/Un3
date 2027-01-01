// What a building stands in. Made after the building from its real footprint, so it follows when the building is resized.
// Everything here is ground, water or planting: it stays when the building is sliced, and is never part of its size.
(function(){
const {MAT,PART,rng}=AL,PI=Math.PI;
const g0=-.4;
const on=(M,m,p)=>{M.mat=m;M.part=p;M.newId();};
// trees that differ by outline, not only by height
const TREE={
 broad(M,x,y,z,h,r){M.push().tr(x,y,z).rz(r()*6.3);on(M,MAT.wood,PART.plant);M.cyl(0,0,0,h*.5,h*.032,h*.022,6);const k=3+(r()*3|0);for(let i=0;i<k;i++){on(M,r()<.7?MAT.leaf:MAT.leaf2,PART.plant);M.v=r()*255|0;const a=i/k*6.3,q=i?h*.16:0,s=h*(i?.15+.07*r():.25);M.ball(Math.cos(a)*q,Math.sin(a)*q,h*(i?.5+.22*r():.68),s,1.05,9);}M.pop();M.v=128;},
 cypress(M,x,y,z,h,r){on(M,MAT.leaf,PART.plant);M.v=r()*255|0;M.push().tr(x,y,z);const w=h*(.07+.03*r());M.lathe([[0,0],[w*.7,h*.05],[w*1.1,h*.25],[w*.85,h*.62],[0,h*1.05]],8);M.pop();M.v=128;},
 conifer(M,x,y,z,h,r){M.push().tr(x,y,z).rz(r()*6);on(M,MAT.wood,PART.plant);M.cyl(0,0,0,h*.3,h*.03,h*.025,5);const n=4;for(let i=0;i<n;i++){on(M,i%2?MAT.leaf2:MAT.leaf,PART.plant);M.v=r()*255|0;const q=h*(.2-.04*i),b=h*(.14+.2*i);M.lathe([[0,b],[q,b-h*.02],[0,b+h*.3]],7);}M.pop();M.v=128;},
 pine(M,x,y,z,h,r){AL.tree(M,x,y,z,h*1.1,r,{k:'pine'});},
 palm(M,x,y,z,h,r){M.push().tr(x,y,z).rz(r()*6.3);on(M,MAT.wood,PART.plant);const l=h*.14;M.bar([0,0,0],[l*.4,0,h*.5],h*.035);M.bar([l*.4,0,h*.5],[l,0,h*.95],h*.028);for(let i=0;i<9;i++){on(M,i%3?MAT.leaf:MAT.leaf2,PART.plant);M.v=r()*255|0;const a=i/9*2*PI,c=Math.cos(a),s=Math.sin(a),p=(d,u)=>[l+c*h*d,s*h*d,h*(.95+u)],w=(d,u,e)=>[l+c*h*d-s*h*e,s*h*d+c*h*e,h*(.95+u)],q=.05*r();M.tri3(p(0,0),w(.17,.07-q,-.045),w(.17,.07-q,.045));M.tri3(w(.17,.07-q,.045),w(.17,.07-q,-.045),p(.36,-.1-q));M.tri3(p(0,0),w(.17,.07-q,.045),w(.17,.07-q,-.045));M.tri3(w(.17,.07-q,-.045),w(.17,.07-q,.045),p(.36,-.1-q));}M.pop();M.v=128;}};
const KIND={medit:['cypress','broad','palm'],adobe:['palm'],islamic:['palm','cypress'],classical:['broad','cypress'],roman:['cypress','broad'],gothic:['broad','conifer'],fantasy:['conifer'],hanok:['pine'],japan:['pine','broad'],palace:['pine'],china:['broad','pine'],midcentury:['palm','broad'],bauhaus:['broad','conifer'],brutal:['broad']};
const kinds=B=>KIND[B.trad]||['broad'];
// a person is there for the scale
function person(M,x,y,z,r){const a=r()*6.3;M.push().tr(x,y,z).rz(a);on(M,r()<.4?MAT.accent:r()<.5?MAT.glass:MAT.wall3,PART.plant);M.cyl(0,0,0,1.32,.2,.15,7);on(M,MAT.trim,PART.plant);M.ball(0,0,1.56,.15,1.15,7);M.pop();}
function people(M,r,n,box,z=g0){for(let i=0;i<n;i++){const x=r.r(box[0],box[2]),y=r.r(box[1],box[3]);person(M,x,y,z,r);if(r()<.45)person(M,x+.7,y+.2,z,r);}}
function plane(M,z,mat,part){on(M,mat,part);M.box(-1400,-1400,z-3,1400,1400,z);}
function hedge(M,x0,y0,x1,y1,h=.9){on(M,MAT.leaf,PART.plant);M.box(x0,y0,g0,x1,y1,g0+h);}
function sheet(M,mat,x0,y0,x1,y1,z,part=PART.ground){on(M,mat,part);M.box(x0,y0,z-.3,x1,y1,z);}
// scatter: f says how dense it is at a place, 0..1. Nothing is ever put inside the keep-out box
function scatter(M,B,r,o){const[x0,y0,x1,y1]=o.in,ks=o.kinds||kinds(B);let n=0;for(let i=0;i<o.n*4&&n<o.n;i++){const x=r.r(x0,x1),y=r.r(y0,y1),k=o.keep;if(k&&x>k[0]&&x<k[2]&&y>k[1]&&y<k[3])continue;if(r()>o.f(x,y))continue;n++;TREE[ks[r()*ks.length|0]](M,x,y,o.z?o.z(x,y):g0,r.r(...o.h),r);}}
// a rock with a flat top, wide enough for the building
function rock(M,lo,hi,r,o){const cx=(lo[0]+hi[0])/2,cy=(lo[1]+hi[1])/2,w=(hi[0]-lo[0])/2+o.m,d=(hi[1]-lo[1])/2+o.m,N=40,a=r()*99|0,rings=[],lv=o.lv||[[0,1],[-.05,1.01],[-.34,1.03],[-.38,1.11],[-.66,1.13],[-.71,1.24],[-1,1.3]];
 const sup=t=>{const c=Math.cos(t),s=Math.sin(t),p=4;return Math.pow(Math.pow(Math.abs(c),p)+Math.pow(Math.abs(s),p),-1/p);};
 lv.forEach(([z,k],l)=>{const g=[];for(let i=0;i<N;i++){const t=i/N*2*PI,q=AL.noise(Math.cos(t)*2.2+a,Math.sin(t)*2.2,a)*.2+(l>1?(k-1)*1.3*AL.noise(Math.cos(t)*3.1+9,Math.sin(t)*3.1+(l>>1),a):0),R=sup(t)*(k+q);g.push([cx+Math.cos(t)*w*R,cy+Math.sin(t)*d*R,g0+z*o.h+(l>1&&l<lv.length-1?(AL.noise(i*.5,l*3,a)-.5)*o.h*.12:0)]);}rings.push(g);});
 on(M,o.top||MAT.leaf2,PART.ground);for(let i=0;i<N;i++){const j=(i+1)%N;M.tri3([cx,cy,g0],rings[0][i],rings[0][j]);}
 for(let l=0;l<rings.length-1;l++)for(let i=0;i<N;i++){const j=(i+1)%N;if(i%5===0)on(M,l<2?MAT.stone:(l%2?MAT.sand:MAT.stone),PART.ground);M.quad(rings[l+1][i],rings[l+1][j],rings[l][j],rings[l][i]);}
 return{top:rings[0],foot:rings[rings.length-1],w,d,cx,cy};}
const ENV={
 garden(M,B,r,lo,hi,sz){const e=7+sz*.12,x0=lo[0]-e,x1=hi[0]+e,y1=hi[1]+e*.8,dep=Math.max(16,(hi[1]-lo[1])*.9),y0=lo[1]-dep;plane(M,g0,MAT.ground,PART.ground);
  sheet(M,MAT.leaf2,x0,y0,x1,y1,g0+.06);sheet(M,MAT.path,lo[0]-2,lo[1]-2.5,hi[0]+2,hi[1]+2,g0+.1);const cx=(lo[0]+hi[0])/2,pw=Math.max(1.6,Math.min(3.4,sz*.06));sheet(M,MAT.path,cx-pw*2.6,y0,cx+pw*2.6,lo[1]-2.5,g0+.1);
  // a long pool on the way in, hedges beside it
  const a=y0+2.5,b=lo[1]-5;if(b-a>5){on(M,MAT.stone,PART.ground);M.box(cx-pw-.5,a-.5,g0-.2,cx+pw+.5,b+.5,g0+.3);on(M,MAT.water,PART.water);M.box(cx-pw,a,g0,cx+pw,b,g0+.34);}
  for(const s of[-1,1]){const u=cx+s*(pw*2.6+.3),v=s>0?x1-1:x0+1;const[p,q]=[Math.min(u,v),Math.max(u,v)];hedge(M,p,y0,q,y0+.8);const n=Math.max(1,Math.round((q-p)/9)),m=Math.max(1,Math.round((lo[1]-3-y0)/9));for(let i=0;i<n;i++)for(let j=0;j<m;j++){const X0=p+(q-p)*i/n+1.1,X1=p+(q-p)*(i+1)/n-1.1,Y0=y0+1.9+(lo[1]-4-y0)*j/m,Y1=y0+1+(lo[1]-4-y0)*(j+1)/m-1;if(X1-X0<2||Y1-Y0<2)continue;hedge(M,X0,Y0,X1,Y0+.5,.55);hedge(M,X0,Y1-.5,X1,Y1,.55);hedge(M,X0,Y0,X0+.5,Y1,.55);hedge(M,X1-.5,Y0,X1,Y1,.55);sheet(M,(i+j)%2?MAT.accent:MAT.leaf,X0+.9,Y0+.9,X1-.9,Y1-.9,g0+.34,PART.plant);}
   const k=kinds(B).includes('cypress')?'cypress':kinds(B)[0];for(let y=y0+2;y<y1;y+=6.5)TREE[k](M,s>0?x1+2.4:x0-2.4,y,g0,Math.min(sz*.5,r.r(6.5,8.5)),r);}
  people(M,r,5,[cx-pw*2.4,y0,cx-pw*1.4,lo[1]-3],g0+.1);return{m:[x0+2,y0+1,x1-2,y1]};},
 wood(M,B,r,lo,hi,sz){plane(M,g0,MAT.ground,PART.ground);const e=Math.max(14,sz*.55),k=[lo[0]-4,lo[1]-9,hi[0]+3,hi[1]+2.5],cx=(lo[0]+hi[0])/2,cy=(lo[1]+hi[1])/2;
  // closer together behind, a few in front, so the building stays readable
  const ht=hi[2]-g0,h=[Math.max(4.5,Math.min(11,ht*.75)),Math.max(7,Math.min(17,ht*1.35))];
  scatter(M,B,r,{n:Math.round(70+sz),in:[lo[0]-e*1.5,lo[1]-e*1.2,hi[0]+e*1.2,hi[1]+e*1.5],keep:k,h,f:(x,y)=>{const b=((y-cy)-(x-cx))/(sz+e);return Math.max(.035,Math.min(1,.25+b*1.5))*(.25+AL.noise(x*.09,y*.09,7));}});
  on(M,MAT.path,PART.ground);for(let i=0;i<9;i++){const y=lo[1]-1.2-i*2.1;M.box(cx-1+Math.sin(i*.7)*1.3,y-.7,g0-.1,cx+1+Math.sin(i*.7)*1.3,y+.7,g0+.05);}people(M,r,2,[cx-4,lo[1]-9,cx+4,lo[1]-3]);return{e:sz*.16};},
 water(M,B,r,lo,hi,sz){plane(M,g0-1.5,MAT.water,PART.water);const m=3.5+sz*.03;on(M,MAT.stone,PART.ground);M.box(lo[0]-m,lo[1]-m,g0-4,hi[0]+m,hi[1]+m,g0);const cx=(lo[0]+hi[0])/2;on(M,MAT.path,PART.ground);M.box(lo[0]-m+.5,lo[1]-m+.5,g0-.1,hi[0]+m-.5,hi[1]+m-.5,g0+.04);
  // steps down to the water and a landing
  for(let i=0;i<5;i++){on(M,MAT.stone,PART.ground);M.box(cx-3-i*.2,lo[1]-m-.5*(i+1),g0-4,cx+3+i*.2,lo[1]-m-.5*i,g0-.3*(i+1));}
  const L=Math.max(9,sz*.28),px=hi[0]-3;on(M,MAT.wood,PART.ground);M.box(px,lo[1]-m-L,g0-.5,px+2.2,lo[1]-m,g0-.25);for(let y=1;y<L;y+=2.6)for(const q of[0,2])M.box(px+q,lo[1]-m-y,g0-3,px+q+.22,lo[1]-m-y+.22,g0+.3);
  const boat=(x,y,a,s)=>{M.push().tr(x,y,g0-1.55).rz(a).sc(s);on(M,r()<.5?MAT.accent:MAT.wood,PART.ground);M.prism([[-2.1,-.6],[1.1,-.7],[2.7,0],[1.1,.7],[-2.1,.6]],0,.55,[[-2.4,-.8],[1.2,-.9],[3.1,0],[1.2,.9],[-2.4,.8]]);if(s>1.1){on(M,MAT.wood,PART.ground);M.box(-.05,-.05,.5,.05,.05,5.6);on(M,MAT.trim,PART.ground);M.tri3([.15,0,.95],[2.4,0,.95],[.15,0,5.4]);M.tri3([2.4,0,.95],[.15,0,.95],[.15,0,5.4]);}M.pop();};
  boat(px-3,lo[1]-m-L*.6,r.r(1.2,1.9),1);boat(px+5,lo[1]-m-L*.8,r.r(1.2,1.9),1);boat(lo[0]-m-sz*.08,lo[1]-m-sz*.3,r.r(-.4,.5),1.5);boat(hi[0]+m+sz*.25,lo[1]+sz*.1,r.r(.2,1.2),1.35);people(M,r,4,[lo[0]-m+1,lo[1]-m+.8,hi[0]+m-1,lo[1]-1.5]);
  const n=Math.round((hi[0]-lo[0])/9);if(m>4)for(let i=0;i<n;i++)TREE[kinds(B)[0]](M,lo[0]+(i+.5)*(hi[0]-lo[0])/n,hi[1]+m-1.6,g0,r.r(4.5,6.5),r);return{e:sz*.1};},
 square(M,B,r,lo,hi,sz){plane(M,g0,MAT.ground,PART.ground);const e=Math.max(9,sz*.28),x0=lo[0]-e,x1=hi[0]+e,y0=lo[1]-e*1.5,y1=hi[1]+e*.6,s=Math.max(2.6,sz/13),nx=Math.round((x1-x0)/s),ny=Math.round((y1-y0)/s),X=i=>x0+(x1-x0)*i/nx,Y=j=>y0+(y1-y0)*j/ny;
  for(const c of[0,1]){on(M,c?MAT.path:MAT.sand,PART.ground);for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)if((i+j)%2===c)M.box(X(i),Y(j),g0-.3,X(i+1),Y(j+1),g0+.05);}
  const lamp=(x,y)=>{on(M,MAT.glass,PART.plant);M.cyl(x,y,g0,4.2,.09,.06,6);on(M,MAT.light,PART.plant);M.v=0;M.ball(x,y,4.4,.32,1,8);M.v=128;};for(let x=x0+2;x<x1;x+=Math.max(7,sz*.2))lamp(x,y0+1.2);for(let y=y0+8;y<y1;y+=Math.max(7,sz*.2))lamp(x1-1.2,y);
  const k=kinds(B),n=Math.max(3,Math.round((y1-lo[1])/7));for(let i=0;i<n;i++)TREE[k[0]](M,x0+2.6,lo[1]+i*(y1-lo[1]-2)/n,g0,r.r(5.5,7.5),r);
  people(M,r,Math.round(10+sz*.18),[x0+2,y0+2,x1-2,lo[1]-1.5]);people(M,r,5,[hi[0]+1.5,lo[1],x1-1.5,y1-2]);return{m:[x0+e*.45,y0+e*.5,x1-e*.45,y1-e*.3]};},
 cliff(M,B,r,lo,hi,sz){const h=Math.max(9,sz*.42),q=rock(M,lo,hi,r,{h,m:3.2+sz*.06});plane(M,g0-h*.93,MAT.water,PART.water);const ks=kinds(B);for(let i=0;i<26;i++){const p=q.top[r()*q.top.length|0],u=r.r(.82,.95);const x=q.cx+(p[0]-q.cx)*u,y=q.cy+(p[1]-q.cy)*u;if(x>lo[0]-1.2&&x<hi[0]+1.2&&y>lo[1]-3&&y<hi[1]+1.2)continue;TREE[ks[r()*ks.length|0]](M,x,y,g0,r.r(3,Math.min(8,3+sz*.1)),r);}
  // rocks in the water
  for(let i=0;i<5;i++){const t=r()*6.3,R=1.5+r()*.45,s=r.r(1.2,3.2)*(1+sz*.02);on(M,MAT.stone,PART.ground);M.push().tr(q.cx+Math.cos(t)*q.w*R,q.cy+Math.sin(t)*q.d*R,g0-h*.93).rz(r()*6);M.taper(-s,-s*.7,s,s*.7,-1,-s*.3,-s*.25,s*.4,s*.2,s*.9);M.pop();}return{z:g0-h*.9,e:q.w*.22};},
 dunes(M,B,r,lo,hi,sz){plane(M,g0,MAT.sand,PART.ground);const a=r()*99|0;for(let i=0;i<9;i++){const t=.9+i*.33+r()*.2,R=sz*(.85+r()*.8),x=(lo[0]+hi[0])/2+Math.cos(t)*R,y=(lo[1]+hi[1])/2+Math.sin(t)*R,w=sz*r.r(.35,.7),h=w*r.r(.12,.2);on(M,i%2?MAT.sand:MAT.path,PART.ground);const N=18,K=7,g=[];for(let k=0;k<=K;k++){const row=[];for(let j=0;j<=N;j++){const c=j/N*2*PI,q=k/K,s=Math.pow(Math.cos(q*PI/2),1.4);row.push([x+Math.cos(c)*w*q-(1-q)*w*.25,y+Math.sin(c)*w*.55*q,g0-.05+h*s]);}g.push(row);}for(let k=0;k<K;k++)for(let j=0;j<N;j++)M.quad(g[k+1][j],g[k+1][j+1],g[k][j+1],g[k][j]);}
  scatter(M,B,r,{n:14,kinds:['palm'],in:[lo[0]-sz*.4,lo[1]-sz*.45,hi[0]+sz*.3,hi[1]+sz*.3],keep:[lo[0]-1.5,lo[1]-5,hi[0]+1.5,hi[1]+1.5],h:[5,9],f:(x,y)=>AL.noise(x*.1,y*.1,a)>.55?1:.06});people(M,r,3,[lo[0],lo[1]-9,hi[0],lo[1]-3]);return{e:sz*.1};},
 street(M,B,r,lo,hi,sz){plane(M,g0,MAT.ground,PART.ground);const w=Math.max(9,sz*.16);sheet(M,MAT.path,lo[0]-w*.35,lo[1]-w*.35,hi[0]+w*.35,hi[1]+w*.35,g0+.12);const H=Math.max(8,(hi[2]-g0)*.42);
  // neighbours are quiet masses: lower, plain, and mostly behind
  const bw=Math.max(10,sz*.3);for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const W=hi[0]-lo[0],D=hi[1]-lo[1],col=i===0?[lo[0],hi[0]]:i>0?[hi[0]+w+(i-1)*(bw+w),0]:[lo[0]-w+(i+1)*(bw+w)-bw,0],row=j===0?[lo[1],hi[1]]:j>0?[hi[1]+w+(j-1)*(bw+w),0]:[lo[1]-w+(j+1)*(bw+w)-bw,0];if(i)col[1]=col[0]+bw;if(j)row[1]=row[0]+bw;if(!i&&!j)continue;
   const d=j-i,f=d>0?r.r(.55,1.25):d===0?r.r(.16,.35):r.r(.05,.13);if(d<-2)continue;let x=col[0];const cut=Math.max(1,Math.round((col[1]-col[0])/r.r(8,13)));for(let c=0;c<cut;c++){const X0=x,X1=col[0]+(col[1]-col[0])*(c+1)/cut;x=X1;const h=H*f*r.r(.72,1.18);on(M,r.pick([MAT.wall3,MAT.wall3,MAT.stone]),PART.ground);M.box(X0,row[0],g0,X1-.25,row[1],g0+h);if(h>5){on(M,MAT.wall3,PART.ground);M.box(X0+1.4,row[0]+1.4,g0+h,Math.min(X1-1.6,X0+4.5),row[0]+4.5,g0+h+1.6);}}}
  for(let y=lo[1]-w*.1;y<hi[1];y+=7.5)TREE.broad(M,hi[0]+w*.27,y,g0+.1,r.r(4,5.5),r);people(M,r,9,[lo[0]-w*.2,lo[1]-w*.33,hi[0],lo[1]-1.2],g0+.12);return{e:sz*.06};}};
// returns the frame for the picture: the building with a little of its surroundings
AL.grounds=function(M,B,o){const k=o.env,f=ENV[k];if(!f)return null;const lo=M.lo.slice(),hi=M.hi.slice(),keep=M.warp;M.warp=null;M.bound=false;M.level=0;M.pat=0;M.dir=-128;M.gz=0;M.v=128;const r=rng(o.seed||1,'env',k),sz=Math.max(hi[0]-lo[0],hi[1]-lo[1],(hi[2]-lo[2])*.7);
 const q=f(M,B,r,lo,hi,sz)||{},L=lo.slice(),H=hi.slice();L[2]=q.z===undefined?Math.min(L[2],g0):q.z;if(q.m){L[0]=q.m[0];L[1]=q.m[1];H[0]=q.m[2];H[1]=q.m[3];}else if(q.e){L[0]-=q.e;L[1]-=q.e;H[0]+=q.e;H[1]+=q.e;}
 M.warp=keep;M.bound=true;M.v=128;return{box:{lo:L,hi:H},lightC:[0,1,2].map(i=>(L[i]+H[i])/2),lightR:Math.hypot(H[0]-L[0],H[1]-L[1],H[2]-L[2])*.72+4};};
AL.ENVS=['open',...Object.keys(ENV)];
})();

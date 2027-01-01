// Architecture Lab: the building site. Scaffolding, a tower crane and rubble, made only when a scene is not finished or is falling down.
(function(){
const {MAT,PART,rng}=AL;
function pole(M,x,y,z0,z1,r=.07){M.box(x-r,y-r,z0,x+r,y+r,z1);}
function bay(M,w,h,n){ // one bay of scaffolding on the outside of a wall, wall runs along +x and faces -y
 const o=-1.25,i=-.35;M.mat=MAT.wood;M.newId();
 pole(M,0,o,0,h);pole(M,0,i,0,h);if(n){pole(M,w,o,0,h);pole(M,w,i,0,h);}
 M.mat=MAT.accent;M.box(0,o-.05,h*.5+.9,w,o+.05,h*.5+1);M.mat=MAT.sand;M.newId();M.box(-.05,o-.1,h*.5-.08,w+.05,i+.1,h*.5);
 M.mat=MAT.wood;M.box(-.06,o-.06,h-.12,w+.06,o+.06,h);}
function crane(M,x,y,H,reach,to){const a=Math.atan2(to[1]-y,to[0]-x),t=.8;M.level=0;M.part=PART.crane;M.mat=MAT.accent;M.gz=0;M.newId();
 for(const[u,v]of[[-t,-t],[t,-t],[t,t],[-t,t]])pole(M,x+u,y+v,-.4,H,.12);for(let z=1;z<H;z+=2.4){M.box(x-t,y-t,z,x+t,y-t+.1,z+.12);M.box(x-t,y+t-.1,z,x+t,y+t,z+.12);M.box(x-t,y-t,z+1.2,x-t+.1,y+t,z+1.32);M.box(x+t-.1,y-t,z+1.2,x+t,y+t,z+1.32);}
 M.mat=MAT.stone;M.newId();M.box(x-2,y-2,-.4,x+2,y+2,.5);
 // everything marked with gz turns with the arm
 M.gz=1;M.mat=MAT.accent;M.newId();M.push().tr(x,y,H).rz(a);M.box(-1.1,-1.1,0,1.1,1.1,2);M.box(-reach*.32,-.5,1.7,reach,-.36,1.95);M.box(-reach*.32,.36,1.7,reach,.5,1.95);M.box(0,-.1,2.9,reach*.92,.1,3.1);for(let q=1.5;q<reach;q+=2)M.box(q,-.4,1.8,q+.12,.4,3);M.box(-.2,-.2,2,.2,.2,5.2);
 M.mat=MAT.stone;M.newId();M.box(-reach*.32,-.9,.3,-reach*.32+2.2,.9,1.7);
 const k=reach*.62;M.mat=MAT.wood;M.newId();M.box(k-.05,-.05,-3.2,k+.05,.05,1.7);M.mat=MAT.floor;M.newId();M.box(k-1.6,-1,-3.6,k+1.6,1,-3.2);M.pop();M.gz=0;}
function works(M,st,note){const s=st.seed||1,r=rng(s,'works');const B=(note||{}).B,lo=M.lo.slice(),hi=M.hi.slice();M.bound=false;M.pat=0;M.dir=-128;const keep=M.warp;
 if(st.kind==='building'){const occ=B&&B._occ;
  M.part=PART.scaffold;
  if(occ&&B.sh&&!B.place){const{nx,ny,nz}=B,b=B.bay,h=B.sh,z0=B.base===undefined?.6:B.base,at=(l,i,j)=>l>=0&&l<nz&&i>=0&&j>=0&&i<nx&&j<ny&&occ[l][j*nx+i],X=i=>(i-nx/2)*b,Y=j=>(j-ny/2)*b;
   for(let l=0;l<nz;l++){M.level=l+1;for(let k=0;k<4;k++){const di=[0,1,0,-1][k],dj=[-1,0,1,0][k];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(!at(l,i,j)||at(l,i+di,j+dj))continue;const x=[X(i),X(i+1),X(i+1),X(i)][k],y=[Y(j),Y(j),Y(j+1),Y(j+1)][k];M.push().tr(x,y,z0+l*h).rz(k*Math.PI/2);bay(M,b,h,1);M.pop();}}}}
  else{M.warp=null;const w=hi[0]-lo[0],d=hi[1]-lo[1],H=Math.max(4,hi[2]),n=Math.max(1,Math.round(H/3.4)),h=H/n;M.level=0;const one=H>45?2:1;for(let l=0;l<n;l+=one)for(let k=0;k<4;k++){const L=k%2?d:w,m=Math.max(1,Math.round(L/4)),q=L/m;M.gz=l*h;M.push().tr([lo[0],hi[0],hi[0],lo[0]][k],[lo[1],lo[1],hi[1],hi[1]][k],l*h-.3).rz(k*Math.PI/2);for(let i=0;i<m;i++){M.push().tr(i*q,0,0);bay(M,q,h,i===m-1);M.pop();}M.pop();}M.gz=0;}
  M.warp=null;const R=Math.hypot(hi[0]-lo[0],hi[1]-lo[1]),x=lo[0]-3.5,y=hi[1]+1.5;crane(M,x,y,hi[2]+3.5,Math.max(9,Math.min(R*.8,46)),[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2]);note.crane=[x,y];}
 if(st.kind==='settlement'&&note.lm){M.warp=null;const h=(note.C._lmZ||0),x=note.lm[0]-9,y=note.lm[1]+6;const top=h+30;M.push().tr(0,0,h);crane(M,x,y,30,20,note.lm);M.pop();note.crane=[x,y];}
 if(st.kind==='building'){M.warp=null;M.level=0;M.part=PART.rubble;const w=hi[0]-lo[0],d=hi[1]-lo[1],P=2*(w+d),n=Math.min(700,Math.round(P*4.5));const g=-.4;
  for(let i=0;i<n;i++){let t=r()*P,x,y,ox,oy;if(t<w){x=lo[0]+t;y=lo[1];ox=0;oy=-1;}else if((t-=w)<d){x=hi[0];y=lo[1]+t;ox=1;oy=0;}else if((t-=d)<w){x=hi[0]-t;y=hi[1];ox=0;oy=1;}else{t-=w;x=lo[0];y=hi[1]-t;ox=-1;oy=0;}
   const heap=.35+.65*AL.noise(x*.16,y*.16,s),f=Math.pow(r(),1.6),out=-1.6+f*(3+Math.min(4,hi[2]*.12))*heap*1.5,z=g+Math.max(0,(1-f)*heap*Math.min(3.2,.6+hi[2]*.09))*r();const q=.25+Math.pow(r(),3)*1.1;
   M.mat=r()<.72?MAT.wall:r()<.5?MAT.stone:MAT.roof;M.v=90+r()*90;M.newId();M.gz=g;M.push().tr(x+ox*out,y+oy*out,z+q*.3).rz(r()*6.3).rx((r()-.5)*1.1).ry((r()-.5)*1.1);M.box(-q,-q*.6,-q*.45,q,q*.6,q*.45);M.pop();}
  M.gz=0;M.v=128;}
 M.warp=keep;M.bound=true;}
AL.works=works;
})();

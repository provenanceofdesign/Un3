// Architecture Lab: one description in, one scene out. `st` says what is built, `S` how it is shown.
// The same st with a different S is the same architecture seen another way.
(function(){
const {MAT,PART,rng,hash}=AL;
const ground=(M,z)=>{M.bound=false;M.level=0;M.pat=0;M.part=PART.ground;M.mat=MAT.ground;M.newId();M.box(-1400,-1400,z-3,1400,1400,z);M.bound=true;};
// the ground with a pit in it, exactly as wide as the basements and the light wells in front of them.
// The earth close by is a block of its own, so a section finds its far side and can fill it in. Farther out there is only the surface
function dugGround(M,z,d){const all=[...d.cells,...d.wells],near=(a)=>[...new Set(a.map(v=>+v.toFixed(3)))].sort((p,q)=>p-q),R=4*Math.max(20,...all.flat().map(Math.abs)),xs=near([-1400,-R,R,1400,...all.flatMap(c=>[c[0],c[2]])]),ys=near([-1400,-R,R,1400,...all.flatMap(c=>[c[1],c[3]])]),nx=xs.length-1,ny=ys.length-1,kind=(i,j)=>{const x=(xs[i]+xs[i+1])/2,y=(ys[j]+ys[j+1])/2,on=c=>x>c[0]&&x<c[2]&&y>c[1]&&y<c[3];return d.cells.some(on)?2:d.wells.some(on)?1:Math.abs(x)>R||Math.abs(y)>R?3:0;};
 const g=[0,1,2,3].map(()=>new Uint8Array(nx*ny));for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)g[kind(i,j)][j*nx+i]=1;const lo=d.z-1.6;M.bound=false;M.level=0;M.pat=0;M.part=PART.ground;M.mat=MAT.ground;M.newId();[z,d.zw,d.z,z].forEach((t,k)=>{for(const q of AL.rects(g[k],nx,ny)){const x0=xs[q[0]],y0=ys[q[1]],x1=xs[q[2]],y1=ys[q[3]];k<3?M.box(x0,y0,lo,x1,y1,t):M.quad([x0,y0,t],[x1,y0,t],[x1,y1,t],[x0,y1,t]);}});M.bound=true;}
// counts are whole and in reach, sizes are numbers. What cannot be read is left out, so the seed decides
const COUNT={nx:[1,80],ny:[1,24],nz:[1,24],nb:[0,6]},SIZE={bay:[1,12],sh:[1.8,12],pitch:[.05,3],size:[.05,3]};
function clean(st){const o=Object.assign({},st);for(const k in COUNT)if(o[k]!==undefined){const v=Math.round(typeof o[k]==='number'?o[k]:NaN);if(v>=COUNT[k][0])o[k]=Math.min(COUNT[k][1],v);else delete o[k];}
 for(const k in SIZE)if(o[k]!==undefined){const v=o[k];if(typeof v==='number'&&isFinite(v)&&v>0)o[k]=Math.min(SIZE[k][1],Math.max(SIZE[k][0],v));else delete o[k];}return o;}
// how: {lod, max} from the size budget
function make(st,how={}){const M=new AL.Mesh(60000);M.lod=how.lod||0;M.max=how.max||0;let look={},box=null,note={};const o=clean(st);
 switch(st.kind){
 case'building':{const B=AL.spec(o);const q=AL.building(M,B);note={B,levels:q.levels,top:q.top};const e=!B._dig&&B.form!=='bridge'&&o.env&&AL.grounds?AL.grounds(M,B,o):null;if(o.ground!==0&&!e)B._dig?dugGround(M,-.4,B._dig):ground(M,B.form==='bridge'?-4.3:-.4);look=Object.assign({view:{type:'isometric'},levels:q.levels},e||{});break;}
 case'settlement':{const C=AL.settleSpec(Object.assign({},o,{kind:o.land||'harbour',land:undefined}));C.land=AL.KIND[o.land||'harbour'].land;const e=AL.settlement(M,C);note={C,hf:e.hf,lm:e.lm};{const q=rng(C.seeds.land,'frame');look={view:{type:'aerial',el:q.r(22,46),az:q.r(-38,38),fov:q.r(18,30),zoom:q.r(1.05,1.5),pan:[0,0]}};}if(o.edge==='open')box={lo:[-60,-60,0],hi:[60,60,20]};break;}
 case'plan':{const e=AL.cityPlan(M,o);const R=e.R;box={lo:[-R,-R,0],hi:[R,R,1]};look={view:{type:'plan'},turn:-45,time:9.6};note={R};break;}
 case'metropolis':{AL.metropolis(M,Object.assign({},o,{kind:o.form}));look={view:{type:'aerial',el:12,az:12,fov:28}};if(o.form==='underground')look={view:{type:'section'},cuts:[[0,-1,0,18]],levels:1};break;}
 case'facade':{const fo=Object.assign({},o,{kind:o.form}),q=AL.facade(M,fo);note={def:fo._def};box={lo:[q.x0,0,0],hi:[q.x1,3,q.z]};look={view:{type:'elevation'},turn:-42,time:9.4};break;}
 case'interior':look=AL.interior(M,Object.assign({},o,{kind:o.form}));break;
 case'impossible':look=AL.impossible(M,Object.assign({},o,{kind:o.form}));if(!look.noground)ground(M,-.05);break;
 case'ruin':look=AL.ruin(M,Object.assign({},o,{kind:o.form}));break;}
 if(!look.decayH)look.decayH=st.kind==='settlement'?7:Math.max(6,M.hi[2]);if(st.site)AL.works(M,st,note);
 const m=M.done();if(box){m.lo=box.lo;m.hi=box.hi;}m.look=look;m.note=note;return m;}
// one renderer call for a scene. view fields in S are merged over the scene's own
function look(m,S,w,h){const q=Object.assign({},m.look,S);q.view=Object.assign({},m.look.view&&(!S.view||!S.view.type||S.view.type===m.look.view.type)?m.look.view:{},S.view||{});const B=(m.note||{}).B;
 // one storey on its own fills the frame; from below, the ground steps aside
 if(q.solo&&!S.box&&B&&B.sh&&B.nz){const z=(B.base===undefined?.6:B.base)+(q.solo[0]>33?q.solo[0]-40:q.solo[0]-1)*B.sh;q.box={lo:[m.lo[0],m.lo[1],z],hi:[m.hi[0],m.hi[1],z+B.sh*(q.solo[1]-q.solo[0]+1)]};}
 if(q.view&&(q.view.type==='worm'&&!(q.view.el>0)||q.view.el<-1)&&m.levels!==0)q.show=(q.show===undefined?-1:q.show)&~1;
 // with basements, a straight cut opens the earth too, and pulling the floors apart lifts the ground out of the way
 if(B&&B._nb){if((q.cuts||[]).length&&!q.cutMeet&&q.cutGround===undefined)q.cutGround=1;if(q.pull)q.show=(q.show===undefined?-1:q.show)&~1;}
 return AL.describe(m,q,w,h);}
// ---------- the size budget. Triangles one room and one bay of outside wall cost in each tradition, at each level of detail (measured, tests/lod.js)
const COST={medit:[[217,154],[148,170],[107,185]],gothic:[[258,600],[194,556],[151,510]],roman:[[157,663],[129,590],[102,527]],classical:[[162,452],[122,354],[88,292]],islamic:[[127,1030],[89,963],[61,929]],nouveau:[[358,733],[254,742],[192,626]],deco:[[327,258],[204,242],[150,235]],bauhaus:[[147,381],[98,325],[79,243]],brutal:[[192,298],[128,210],[94,185]],midcentury:[[159,329],[118,255],[90,241]],metabolism:[[130,470],[97,458],[81,451]],minimal:[[153,205],[113,168],[84,164]],parametric:[[173,374],[116,364],[81,367]],future:[[181,157],[124,144],[97,140]],fantasy:[[281,442],[217,415],[174,388]],adobe:[[114,175],[91,160],[75,154]]};
// a triangle takes about 71 bytes with its points. While a scene changes there can be about four copies of it: two in the page, two on the graphics chip
const BYTES=71;
// what a building will cost, worked out from its rooms alone, before anything is made. null = not a building made of bays
function guess(st){if(st.kind!=='building')return null;const B=AL.spec(clean(st)),c=COST[B.trad];if(!c||!B.sh||AL.special&&AL.special[B.form])return null;const o=AL.massing(B,rng(B.seeds.mass,'mass')),{nx,ny,nz}=B;let n=0,w=0,g=0;for(let l=0;l<nz;l++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(o[l][j*nx+i]){n++;if(!l)g++;w+=(i===0||!o[l][j*nx+i-1])+(i===nx-1||!o[l][j*nx+i+1])+(j===0||!o[l][(j-1)*nx+i])+(j===ny-1||!o[l][(j+1)*nx+i]);}
 return c.map(q=>Math.round(q[0]*(n+g*(B.nb||0))+q[1]*w));}
// the finest level of detail that fits, or none
function fit(st,most){const g=guess(st);if(!g)return{lod:0,ok:true};const k=g.findIndex(v=>v<=most);return{lod:k<0?2:k,ok:k>=0,tri:g[k<0?2:k],mb:Math.round(g[0]*BYTES/1e6)};}
// build inside the budget. If the guess was too low the build stops at the limit and is tried again with less detail
function within(st,most){const f=fit(st,most);if(!f.ok){const e=new Error('too big');e.big=1;e.mb=f.mb;throw e;}for(let lod=f.lod;;lod++)try{const m=make(st,{lod,max:Math.round(most*2.4)});m.lod=lod;return m;}catch(e){if(!e.big||lod>1)throw e;}}
// a fingerprint of a finished shape: two scenes with the same one are the same
function print(vb,ni){const v=new Uint32Array(vb.buffer,vb.byteOffset,vb.byteLength>>2);let h=2166136261;for(let i=0;i<v.length;i++)h=Math.imul(h^v[i],16777619);return(h>>>0)+':'+ni;}
// which parts of a scene the seed really decides. A part that is not listed has nothing to shuffle (measured, tests/effect.js)
const PARTS={basilica:['mass','face','roof'],capsule:['mass','face'],cluster:['mass','face','roof'],hanok:['mass','face','roof'],palace:['mass','face'],japan:['mass','plan','face','roof'],china:['mass','face']};
function parts(st){if(st.kind==='settlement')return['land','grow','house'];if(st.kind==='facade')return['mass','face'];if(st.kind!=='building')return[];const B=AL.spec(clean(st)),t=AL.TRAD[B.trad];if(t.timber)return PARTS[B.trad];if(AL.special&&AL.special[B.form])return PARTS[B.form]||['mass'];return['mass','plan','face','roof'];}
// ---------- rooms taken out or added by hand, held against another shape. null = this shape has no room for them
const shapeOf=st=>{const B=AL.spec(clean(Object.assign({},st,{carve:undefined,add:undefined})));return B.sh&&!(AL.special&&AL.special[B.form])&&!AL.TRAD[B.trad].timber?{B,o:AL.massing(B,rng(B.seeds.mass,'mass'))}:null;};
function carry(from,to){const a=shapeOf(from),b=shapeOf(to);if(!b||!a)return null;const all=[...(from.carve||[]),...(from.add||[])],real=all.filter(c=>c.w<99),A=a.B,B=b.B;if(!all.length)return{};
 const span=(k,n)=>real.length?[Math.min(...real.map(c=>c[k])),Math.max(...real.map(c=>c[k]+(k==='i'?c.w:c.d)))]:[0,0],[i0,i1]=span('i'),[j0,j1]=span('j'),top=Math.max(...real.map(c=>c.l1));
 // a room at the far corner stays at the far corner, a room under the roof stays under the roof
 const dx=[i0+i1>A.nx?B.nx-A.nx:0,0],dy=[j0+j1>A.ny?B.ny-A.ny:0,0],dz=all.length===real.length&&top===A.nz-1&&A.nz>1?[B.nz-A.nz,0]:[0];
 for(const z of dz)for(const x of dx)for(const y of dy){const mv=c=>c.w<99?Object.assign({},c,{i:c.i+x,j:c.j+y,l:c.l+z,l1:c.l1+z}):c,on=(l,i,j)=>l>=0&&l<B.nz&&i>=0&&j>=0&&i<B.nx&&j<B.ny,cells=(c,f)=>{for(let l=c.l;l<=c.l1;l++)for(let j=c.j;j<c.j+c.d;j++)for(let i=c.i;i<c.i+c.w;i++)if(!f(l,i,j))return false;return true;};
  const cv=(from.carve||[]).map(mv),ad=(from.add||[]).map(mv);if(!cv.every(c=>c.w>=99||cells(c,(l,i,j)=>on(l,i,j)&&(c.v||b.o[l][j*B.nx+i]))))continue;if(!ad.every(c=>cells(c,on)))continue;const r={};if(cv.length)r.carve=cv;if(ad.length)r.add=ad;return r;}return null;}
Object.assign(AL,{make,print,parts,carry,clean,guess,fit,within,lookOf:look,groundPlane:ground});
})();

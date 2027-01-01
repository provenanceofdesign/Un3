// Architecture Lab: palettes, light and the scene description handed to the renderer
(function(){
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
// order: wall wall2 wall3 roof roof2 trim glass ground path water leaf leaf2 accent wood stone light book sand floor sky | cut
const P={
 plaster:{n:'Plaster',bg:'#e9e4da',bg2:'#d9d5cc',ink:'#2b2925',c:['#f3efe7','#e3ddd1','#d6cec0','#c9c1b3','#aaa294','#fbf8f2','#6f706c','#e9e4da','#d9d3c6','#bcc7c6','#a5ab95','#b9bba4','#d2472b','#b99d7c','#cfc8bb','#ffd98c','#b08e72','#dccfb4','#e8e1d4','#cfd8da','#4a4640'],sh:'#9a9aa6'},
 bone:{n:'Bone and vermilion',bg:'#f1e9da',bg2:'#e6dac4',ink:'#1f2a44',c:['#f7f0e3','#ecdcc4','#e3c9ab','#c4442c','#8f2f22','#fffaf0','#24345a','#f1e9da','#e4d6bd','#8fb3bd','#6d8468','#94a277','#c4442c','#a4623c','#cdbfa6','#ffc764','#8e4a30','#e0c793','#eadcc3','#bcd3d6','#1f2a44'],sh:'#8b86a5'},
 dusk:{n:'Dusk',bg:'#3b3560',bg2:'#f0a186',ink:'#1b1836',c:['#e9c3b4','#c58fa0','#8d6c94','#4a4478','#322d59','#f6dfcd','#2a2750','#6a5a86','#7b6890','#5a6da6','#4c5f74','#5f7480','#f2684a','#7a4b5f','#8a7597','#ffd27a','#8a4a56','#caa08c','#a98298','#d9869a','#211d40'],sh:'#565089',night:1},
 night:{n:'Night',bg:'#0d1430',bg2:'#33406f',ink:'#070b1c',c:['#6b779f','#535f8a','#414b75','#2a3258','#1f2645','#8792b8','#141a35','#1a2347','#242e57','#17264f','#22405a','#2c4a5c','#ff7a4d','#5e4a55','#48527c','#ffcf74','#6a4650','#555b7c','#4a5480','#2a3769','#05070f'],sh:'#262f5a',night:1},
 celadon:{n:'Celadon',bg:'#dfe8df',bg2:'#c6d8cf',ink:'#24352f',c:['#f4f1e6','#e2e6d8','#c8d3c2','#56706a','#3d544f','#fbf9f0','#33483f','#dfe8df','#cfdccb','#92b8ae','#5f8a6c','#89a878','#c65d3b','#8a5a3a','#b6beb0','#ffd58a','#8d5b3f','#d8cfae','#dcd6bf','#b9d4cd','#24352f'],sh:'#8aa0a0'},
 dancheong:{n:'Dancheong',bg:'#efe6d2',bg2:'#d9e2da',ink:'#1e2b33',c:['#f5ecd8','#e6d5b8','#cfb894','#3b4a52','#2a363d','#fbf5e6','#2b3b40','#efe6d2','#e2d5b9','#7fa7a8','#2f7a68','#5d9478','#b63a2b','#7c3b28','#c9c0ae','#ffcf78','#7c3b28','#dcc696','#d9b98a','#bfd3d2','#1e2b33'],sh:'#8d8fa3'},
 harbour:{n:'Harbour',bg:'#cfe0e4',bg2:'#f6ead9',ink:'#1d2b4a',c:['#fbf3e6','#f3d9c2','#e7b59f','#d5603f','#b0472f','#fffaf0','#2f4a73','#e9ddc6','#e2d2b4','#3f7f9c','#5b7f5f','#86a06c','#e8a53a','#8f5a3d','#cbbda4','#ffd98a','#99593c','#e6d2a4','#e4d3b8','#a9cfdb','#1d2b4a'],sh:'#7f8bb0'},
 citrus:{n:'Citrus',bg:'#f7c948',bg2:'#f59a3d',ink:'#1a2238',c:['#fff4dc','#ffd9b0','#f58f5c','#e2432f','#a92a2f','#fffaf0','#22335e','#f7c948','#f0b53a','#2f7fa8','#1f7a63','#46a07a','#d6336c','#8a3b2c','#f0d9a0','#fff0a8','#b8452f','#f3dd9c','#ffe3b0','#8fd0d6','#1a2238'],sh:'#b8689a'},
 rose:{n:'Rose garden',bg:'#f6dcd8',bg2:'#f0c4c4',ink:'#4a1f3a',c:['#fdeee6','#f4c9c2','#e59aa0','#a83a5b','#7b2748','#fff7f0','#5b2a4d','#f6dcd8','#efcbc6','#8fb8c4','#4f8a76','#83ab84','#e0563f','#8c4356','#dcb8b4','#ffd79a','#9c4257','#efd2b4','#f3d5cc','#c5dbe0','#4a1f3a'],sh:'#a184ae'},
 cobalt:{n:'Cobalt',bg:'#1f4fa3',bg2:'#173f87',ink:'#eaf3ff',c:['#2d62bd','#2558b0','#3a6fc6','#1b4690','#173c7c','#5a8bdb','#163a78','#1f4fa3','#2857ab','#2a66b8','#2f77b2','#3b83ba','#ffb04a','#2f5fae','#2a5aae','#ffe08a','#325fa8','#3465ab','#2b5bad','#2a5fb8','#eaf3ff'],sh:'#122f66'},
 vellum:{n:'Vellum',bg:'#efe5cd',bg2:'#e4d6b5',ink:'#231d18',c:['#f4ecd9','#e6d9bd','#d8c6a2','#b7705a','#8c5344','#faf4e6','#4b4a46','#efe5cd','#e6dabc','#9fb7b4','#8b9a75','#a7ad82','#2c5f9e','#a27b55','#cdbf9f','#e8b04a','#8c5f45','#dcc793','#e8dcc0','#c9d6d2','#231d18'],sh:'#9c94a0'},
 graphite:{n:'Graphite',bg:'#f4f3f0',bg2:'#dcdbd8',ink:'#232326',c:['#f0efec','#dddcd9','#c6c5c3','#8f8f92','#6c6c70','#fbfaf8','#55555a','#f4f3f0','#e3e2df','#c2c6c9','#aeb0ad','#bdbfba','#e0392b','#a7a5a1','#cccac6','#fff1c9','#9b9894','#d8d5cd','#e6e4e0','#d3d7da','#232326'],sh:'#94959e'},
 desert:{n:'Desert',bg:'#f3d9b1',bg2:'#f0b98a',ink:'#4a2418',c:['#e8b07a','#d99663','#c57e52','#b56a45','#95523a','#f4cfa0','#5a2b1f','#eac48f','#e3b67d','#5b9aa0','#6c8a52','#8d9c58','#2b7a86','#7d4630','#c99a6c','#ffd486','#8a4a30','#edc890','#dba877','#a9d2d3','#4a2418'],sh:'#a0657a'},
 noir:{n:'Noir',bg:'#15151a',bg2:'#2b2b33',ink:'#f1eee6',c:['#3a3a44','#31313a','#282830','#1f1f26','#18181e','#5a5a66','#0e0e12','#15151a','#1f1f26','#1c2733','#28332e','#323c33','#e2402e','#3d3530','#33333c','#ffcb6b','#4a3a34','#3c3a38','#34343d','#2b2b33','#f1eee6'],sh:'#0c0c10',night:1},
 mint:{n:'Mint and coral',bg:'#d8f0e6',bg2:'#f9efe1',ink:'#123c4a',c:['#fff6ea','#ffd9c9','#f7a893','#ef6a5a','#c94a4f','#ffffff','#1f5566','#d8f0e6','#c3e6d8','#5bb4c4','#2f9a83','#69bd97','#f2b134','#9a5a4a','#cfe0d2','#ffe08f','#b75a50','#f4deb0','#fae3d2','#a8dfe0','#123c4a'],sh:'#7fa0b8'}};
const cache={};
function pal(k){if(cache[k])return cache[k];const p=P[k];const a=p.c.map(hx);while(a.length<24)a.push([0,0,0]);a[22]=hx(p.sh);return cache[k]={pal:a,bg:hx(p.bg),bg2:hx(p.bg2),ink:hx(p.ink),night:p.night?1:0,n:p.n};}
// time 0..24 -> sun direction and colours. turn = direction the light comes from, degrees
function sun(time,turn,elMul=1){const t=(time-6)/12;const el=Math.max(.13,Math.sin(Math.PI*Math.min(1,Math.max(0,t)))*1.12*elMul);const a=turn*Math.PI/180;const c=Math.cos(Math.min(1.35,el));return AL.nrm([Math.sin(a)*c,-Math.cos(a)*c,Math.sin(Math.min(1.35,el))]);}
// a render description. S: {style,palette,time,turn,view,fog,...}
function describe(mesh,S,w,h){const p=S.pal||pal(S.palette||'plaster');const s=Object.assign({style:'model',lift:new Float32Array(40),show:-1},p,S.gl||{});s.pal=p.pal.map(x=>x.slice());s.style=S.style||'model';
 for(const k in S.colors||{})s.pal[AL.MAT[k]]=hx(S.colors[k]);if(S.bg)s.bg=hx(S.bg);if(S.bg2)s.bg2=hx(S.bg2);if(S.ink)s.ink=hx(S.ink);if(S.cutc)s.pal[20]=hx(S.cutc);
 const time=S.time===undefined?8.8:S.time;s.sun=sun(time,S.turn===undefined?-22:S.turn,S.sunEl||1);const low=1-Math.min(1,Math.max(0,(s.sun[2]-.13)/.5));const nt=S.night===undefined?(p.night?.75:Math.max(0,(time-18)/3)):S.night;s.night=Math.min(1,nt);
 const sd=S.contrast===undefined?1:S.contrast;const wm=[1,.97-.1*low,.92-.22*low],cl=[.9,.95,1.06];const n=s.night;s.sunD=(.52+.06*(1-low))*sd*(1-.35*n);const am=1-s.sunD*.98;s.sunC=wm.map((v,i)=>v*(1-n)+[.75,.82,1.05][i]*n);s.amb=cl.map((v,i)=>am*(v*(1-n*.0)));if(!['model','paper','watercolour'].includes(s.style)){}
 for(const k of['fog','mist','mistZ','wash','lw','hatch','grain','lit','sky','disc','cuts','decay','decayH','cutGround','cutMeet','built','ghost','show','soft','acc','refl','sel','selA','solo','shell','expo','open','fill','skyHide'])if(S[k]!==undefined)s[k]=S[k];
 if(S.ambMul)s.amb=s.amb.map(v=>v*S.ambMul);if(S.sunMul)s.sunD*=S.sunMul;if(S.discC)s.sunC=hx(S.discC);if(s.lit===undefined)s.lit=n>.3?.5*n:0;
 let sl=0;if(S.slide){s.slides=new Float32Array(80);for(const k in S.slide){s.slides.set(S.slide[k],k*2);sl=Math.max(sl,Math.hypot(...S.slide[k]));}}
 const lf=s.lift;if(S.pull){const g=S.pull;for(let l=2;l<40;l++)lf[l]=g*(l-1);const d=((mesh.note||{}).B||{})._nb||0;for(let k=1;k<=d;k++)lf[40-k]=-g*k;}if(S.lift)for(let i=0;i<S.lift.length;i++)lf[i]=S.lift[i];
 const box=S.box||{lo:mesh.lo.slice(),hi:mesh.hi.slice()};const bx={lo:box.lo.slice(),hi:box.hi.slice(),pts:box.pts};const mxl=S.pull?S.pull*((S.levels||8)-1):0;if(!S.box||S.grow)bx.hi[2]+=mxl+(S.lift?Math.max(0,...S.lift):0);
 s.cam=AL.camera(S.view||{type:'isometric'},bx,w/h,S.pad===undefined?.09:S.pad);
 const lo=mesh.lo,hi=mesh.hi;const c=[0,1,2].map(i=>(lo[i]+hi[i])/2);c[2]+=mxl/2;s.bound={c,r:Math.hypot(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]+mxl)/2+(s.shell||0)+sl};if(S.lightR){s.bound={c:S.lightC||[0,0,0],r:S.lightR};}
 if(s.pal[23][0]+s.pal[23][1]+s.pal[23][2]===0)s.pal[23]=s.bg;const N=mesh.note||{},b=N.B||{},gd=mesh.look&&mesh.look.levels&&b.trad;s.bld=[gd?0:N.C||S.kind==='plan'||N.R?1:2,(mesh.look||{}).levels||1,b._occ&&b.sh?b.sh:0,b.base===undefined?.6:b.base];s.bbox=[lo[0],lo[1],Math.max(1,hi[0]-lo[0]),Math.max(4,hi[2])];const cc=N.lm||[c[0],c[1]];s.bmid=[cc[0],cc[1],Math.max(20,Math.hypot(hi[0]-lo[0],hi[1]-lo[1])/2)];s.crane=N.crane||[0,0];s.dug=b._nb||0;if(S.pull&&s.dug)s.bound.r+=S.pull*s.dug;
 s.gseed=(S.gseed||1)%50+1;return s;}
// ---------- any five-colour palette of the app becomes materials. q: {bg,s:[5],a,light,derived}, style: how it is drawn
const mx=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),lum=c=>.299*c[0]+.587*c[1]+.114*c[2],chr=c=>Math.max(...c)-Math.min(...c),hue=c=>{const[r,g,b]=c,M=Math.max(r,g,b),d=M-Math.min(r,g,b);if(d<.04)return-1;return((M===r?(g-b)/d+6:M===g?(b-r)/d+2:(r-g)/d+4)%6)*60;};
const near=(l,h,w)=>{let b=null,v=w;for(const c of l){const q=hue(c);if(q<0||chr(c)<.1)continue;const d=Math.abs((q-h+540)%360-180);if(d<v){v=d;b=c;}}return b;};
const W=[1,1,1],warm=hx('#ffd98c');
function fromPalette(q,style){const s=q.s.slice(-5).map(hx),a=hx(q.a);while(s.length<5)s.push(s[s.length-1]||a);let bg=hx(q.bg);const all=[...s].sort((x,y)=>lum(x)-lum(y)),dk=all[0],lt=all[4],own=!!q.derived;
 let ink=mx(lum(bg)<lum(dk)?bg:dk,[0,0,0],lum(dk)>.35?.72:.25),light=lum(bg)>.45;
 if(style==='blueprint'&&light&&!own){const deep=[...s,a].sort((x,y)=>(chr(y)-Math.abs(lum(y)-.33)*1.3)-(chr(x)-Math.abs(lum(x)-.33)*1.3))[0];bg=mx(deep,[0,0,0],Math.max(0,1-.3/Math.max(.05,lum(deep))));light=false;}
 if(style==='watercolour'&&!light&&!own){bg=mx(mx(lt,W,.35),hx('#f6efdf'),.45);light=true;}
 const hues=[...s,a],cool=near(hues,205,50),green=near(hues,120,48),hot=near(s,20,45),vivid=[...s].filter(c=>lum(c)<.72&&lum(c)>.12).sort((x,y)=>chr(y)-chr(x))[0]||s[2];
 const body0=chr(vivid)>.12?mx(vivid,W,.35):mx(s[1],W,.1);const c=[];const put=(...v)=>c.push(...v);let bg2,sh,cutc;
 if(light){const wall=mx(mx(bg,W,.66),lt,.12),body=all[3]===vivid?all[2]:all[3];const roof=chr(vivid)>.12?vivid:mx(all[1],bg,.12),gl=mx(ink,cool||vivid,.3),wt=cool||mx(mx(all[2],hx('#7fa9b8'),.55),bg,.1),lf=green||mx(mx(all[1],hx('#6f9468'),.62),bg,.12);
  const w3=mx(mx(body,bg,.35),W,.1),st=mx(mx(bg,ink,.17),body,.12),sd=mx(mx(bg,hot||all[3],.2),body,.15);
  put(wall,mx(wall,w3,.42),w3,roof,mx(roof,ink,.32),mx(bg,W,.86),gl,bg,mx(bg,ink,.07),lum(wt)<.3?mx(wt,bg,.25):wt,lum(lf)>.7?mx(lf,ink,.35):lf,mx(lf,bg,.3),a,mx(mx(ink,hot||hx('#a4623c'),.55),bg,.12),st,mx(warm,a,.1),mx(ink,hot||vivid,.5),sd,mx(wall,sd,.5),mx(bg,wt,.35),ink);
  bg2=mx(bg,mx(cool||body,W,.35),.4);sh=mx(mx(ink,cool||hx('#6a72a8'),.5),bg,.42);}
 else{const wall=mx(s[3],s[4],.25),w2=mx(s[2],s[3],.6),w3=mx(s[2],s[1],.3),roof=mx(s[1],s[2],.42),wt=mx(mx(bg,cool||s[1],.5),s[1],.3),lf=green?mx(green,bg,.35):mx(mx(s[1],hx('#4d7a62'),.5),bg,.2);
  put(wall,w2,w3,roof,mx(roof,bg,.4),mx(s[4],wall,.3),mx(bg,s[0],.55),mx(bg,s[0],.62),mx(s[0],s[1],.38),wt,lf,mx(lf,s[2],.28),a,mx(mx(s[1],hx('#7a4b3a'),.45),bg,.15),mx(s[1],s[2],.45),mx(warm,a,.35),mx(s[1],bg,.3),mx(mx(s[1],s[2],.35),bg,.15),mx(w2,bg,.2),mx(bg,s[1],.5),mx(bg,[0,0,0],.35));
  bg2=mx(mx(bg,s[1],.72),s[2],.22);sh=mx(mx(bg,s[1],.55),s[2],.12);ink=mx(bg,[0,0,0],.45);}
 if(style==='blueprint'){ink=mx(light?ink:lt,light?ink:W,.55);c[20]=light?ink:mx(lt,W,.4);}
 const pl=c.slice();while(pl.length<24)pl.push([0,0,0]);pl[22]=sh;pl[23]=light?mx(bg,mx(cool||body0,W,.12),.55):mx(bg,s[1],.3);if(light)bg2=mx(bg,W,.45);return{pal:pl,bg:style==='blueprint'||light?bg:c[7],bg2,ink,night:light||style==='blueprint'?0:1};}
Object.assign(AL,{fromPalette,PAL:P,pal,sun,describe,hx});
})();

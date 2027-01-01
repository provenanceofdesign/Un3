// Architecture Lab: what is inside. A building gets a use from its tradition, every storey a purpose from that use,
// rooms are laid out on the building's own columns and windows, and the furniture belongs to the same period.
(function(){
const {MAT,PART,rng}=AL,PI=Math.PI;
// ---------- one use per building. g = ground floor, u = the storeys above, repeated upwards
const USES={
 medit:[{n:'Town house',g:['shop','cafe','flats'],u:['flats']},{n:'Small hotel',g:['cafe'],u:['hotel']}],
 gothic:[{n:'Abbey',g:['refectory','chapel'],u:['library','cells','cells']},{n:'College',g:['refectory'],u:['library','classroom','cells']}],
 roman:[{n:'Monastery',g:['refectory','chapel'],u:['cells','library']}],
 classical:[{n:'Museum',g:['lobby'],u:['gallery']},{n:'Mansion',g:['salon'],u:['flats','library']},{n:'Library',g:['lobby'],u:['library']}],
 islamic:[{n:'School',g:['prayer','majlis'],u:['cells','library']},{n:'Courtyard house',g:['majlis'],u:['flats']}],
 nouveau:[{n:'Apartment house',g:['shop','cafe'],u:['flats']},{n:'Hotel',g:['lobby','cafe'],u:['hotel']}],
 deco:[{n:'Hotel',g:['lobby'],u:['cafe','hotel','hotel','hotel','hotel']},{n:'Office tower',g:['lobby'],u:['office','office','meeting']}],
 bauhaus:[{n:'Design school',g:['workshop'],u:['studio','classroom']},{n:'Apartments',g:['cafe','lobby'],u:['flats']}],
 brutal:[{n:'University',g:['lobby'],u:['library','classroom','office']},{n:'Apartments',g:['lobby'],u:['flats']}],
 midcentury:[{n:'House',g:['flats'],u:['flats']}],metabolism:[{n:'Apartments',g:['lobby'],u:['flats']}],
 minimal:[{n:'Gallery',g:['gallery'],u:['gallery','studio']},{n:'Apartments',g:['lobby'],u:['flats']}],
 parametric:[{n:'Offices',g:['lobby'],u:['office','meeting']},{n:'Museum',g:['lobby'],u:['gallery']}],
 future:[{n:'Offices',g:['lobby'],u:['office','meeting']},{n:'Hotel',g:['lobby'],u:['hotel']}],
 fantasy:[{n:'Castle',g:['refectory'],u:['cells','library','flats']}],adobe:[{n:'Family house',g:['majlis'],u:['flats']}]};
const ERA={gothic:'old',roman:'old',fantasy:'old',medit:'medit',classical:'salon',nouveau:'salon',islamic:'islam',adobe:'islam',deco:'deco'};
const LABEL={flats:'homes',hotel:'hotel rooms',cells:'small bedrooms',classroom:'classrooms',meeting:'meeting rooms',office:'offices',shop:'shop',cafe:'café',lobby:'entrance hall',refectory:'dining hall',chapel:'chapel',library:'library',gallery:'gallery',salon:'reception rooms',prayer:'prayer hall',majlis:'sitting rooms',workshop:'workshop',studio:'studio'};
// split into rooms with walls between them, or one open floor
const SPLIT={flats:['living','kitchen','bed','bath','bed','study'],hotel:['bed','bed','bath'],cells:['cell'],classroom:['class'],meeting:['meet','desk'],salon:['living','dining','study'],majlis:['majlis','majlis','kitchen']};
function plan(B,seed){const r=rng(seed,'use'),list=USES[B.trad]||USES.minimal,u=r.pick(list),out=[];const g=r.pick(u.g);for(let l=0;l<B.nz;l++)out.push(l?u.u[(l-1)%u.u.length]:g);return{name:u.n,floors:out,era:ERA[B.trad]||'modern'};}

// ---------- furniture. Everything stands on z=0 in the frame it is given
function kit(M,era,r){const old=era==='old',salon=era==='salon',islam=era==='islam',modern=era==='modern',deco=era==='deco';const wood=MAT.wood,cloth=r()<.5?MAT.accent:MAT.roof2;
 const box=(m,x0,y0,z0,x1,y1,z1)=>{M.mat=m;M.newId();M.box(x0,y0,z0,x1,y1,z1);},at=(x,y,a,f)=>{M.push().tr(x,y,0).rz(a||0);f();M.pop();};
 const q={cloth,box,at,piece(f){f();},
 rug(x0,y0,x1,y1){if(x1-x0<.6||y1-y0<.6)return;box(islam||salon?cloth:MAT.sand,x0,y0,0,x1,y1,.025);if(islam||salon)box(MAT.sand,x0+.22,y0+.22,.025,x1-.22,y1-.22,.035);},
 table(x,y,w,d,h=.74){const e=.06;box(wood,x-w/2,y-d/2,h-.06,x+w/2,y+d/2,h);if(old){for(const s of[-1,1])M.box(x+s*(w/2-.3)-.05,y-d*.4,0,x+s*(w/2-.3)+.05,y+d*.4,h-.06);M.box(x-w/2+.3,y-.04,.25,x+w/2-.3,y+.04,.35);}else for(const s of[-1,1])for(const u of[-1,1])M.box(x+s*(w/2-.09)-e/2,y+u*(d/2-.09)-e/2,0,x+s*(w/2-.09)+e/2,y+u*(d/2-.09)+e/2,h-.06);},
 round(x,y,R,h=.74){M.mat=modern?MAT.trim:wood;M.newId();M.cyl(x,y,h-.05,h,R,R,16);M.cyl(x,y,0,h-.05,.05,.05,8);M.cyl(x,y,0,.04,R*.5,R*.5,12);},
 // a chair faces +y in its own frame
 chair(x,y,a){at(x,y,a,()=>{const m=modern?MAT.trim:wood;box(m,-.22,-.22,.4,.22,.22,.46);for(const s of[-1,1])for(const u of[-1,1])M.box(s*.19-.025,u*.19-.025,0,s*.19+.025,u*.19+.025,.4);if(!modern)box(cloth,-.19,-.19,.46,.19,.19,.5);box(m,-.22,-.24,.46,.22,-.19,old?1.15:.92);});},
 bench(x,y,w,a=0){at(x,y,a,()=>{box(wood,-w/2,-.17,.4,w/2,.17,.46);for(const s of[-1,1])M.box(s*(w/2-.2)-.04,-.14,0,s*(w/2-.2)+.04,.14,.4);});},
 sofa(x,y,a,w=2){at(x,y,a,()=>{const m=cloth;box(m,-w/2,-.42,.12,w/2,.42,.42);box(m,-w/2,-.42,.42,w/2,-.2,.82);for(const s of[0,1])box(m,s?w/2-.16:-w/2,-.42,.42,s?w/2:-w/2+.16,.42,.6);box(MAT.sand,-w/2+.18,-.18,.42,w/2-.18,.4,.5);box(wood,-w/2+.05,-.36,0,w/2-.05,.36,.12);});},
 armchair(x,y,a){q.sofa(x,y,a,.86);},
 lamp(x,y,h=1.5){M.mat=wood;M.newId();M.cyl(x,y,0,h-.25,.025,.025,6);M.cyl(x,y,0,.03,.15,.15,10);M.mat=MAT.light;M.newId();M.cyl(x,y,h-.25,h,.2,.13,12);},
 // hangs from the ceiling at height h
 hang(x,y,h){const z=Math.max(2.05,h-1.1);M.mat=wood;M.newId();M.cyl(x,y,z,h,.02,.02,6);if(salon||old||deco){M.cyl(x,y,z-.05,z,.42,.42,14);M.mat=MAT.light;M.newId();for(let i=0;i<6;i++)M.cyl(x+Math.cos(i*PI/3)*.36,y+Math.sin(i*PI/3)*.36,z,z+.18,.045,.03,6);}else{M.mat=MAT.light;M.newId();M.ball(x,y,z,islam?.17:.22,islam?1.4:.75,10);}},
 // the head of a bed is against y=0 and it reaches into +y
 bed(x,y,a,w=1.6){at(x,y,a,()=>{const m=wood;box(m,-w/2,0,.12,w/2,2.05,.34);box(m,-w/2,-.02,0,w/2,.06,old||salon?1.35:1);box(MAT.trim,-w/2+.04,.08,.34,w/2-.04,2,.52);box(cloth,-w/2+.02,.75,.4,w/2-.02,2.03,.56);for(const s of w>1.2?[-1,1]:[0])box(MAT.trim,s*w*.24-w*(w>1.2?.19:.36),.14,.52,s*w*.24+w*(w>1.2?.19:.36),.55,.66);
   if(w>1.2&&(old||salon)){M.mat=wood;M.newId();for(const s of[-1,1])for(const u of[.03,2.02])M.box(s*(w/2-.04)-.04,u-.04,0,s*(w/2-.04)+.04,u+.04,2.1);box(cloth,-w/2,-.02,2.1,w/2,2.08,2.24);}});},
 side(x,y){box(wood,x-.22,y-.2,0,x+.22,y+.2,.5);M.mat=MAT.light;M.newId();M.cyl(x,y,.55,.8,.12,.08,8);},
 // cupboards and shelves stand with their back to y=0
 cupboard(x,y,a,w=1.4,h=2){at(x,y,a,()=>{box(wood,-w/2,0,.06,w/2,.55,h);M.mat=MAT.trim;M.newId();const n=Math.max(2,Math.round(w/.6));for(let i=1;i<n;i++)M.box(-w/2+w*i/n-.012,.55,.12,-w/2+w*i/n+.012,.57,h-.08);if(salon||old)box(wood,-w/2-.06,0,h,w/2+.06,.62,h+.1);});},
 books(x,y,a,w,h=2.1){at(x,y,a,()=>AL.shelf(M,-w/2,0,w/2,.34,0,h));},
 desk(x,y,a){at(x,y,a,()=>{q.table(0,0,1.4,.68);if(modern){box(MAT.roof2,-.28,-.2,.8,.28,-.17,1.14);M.box(-.05,-.2,.74,.05,-.14,.8);}else{box(MAT.book,-.5,-.18,.74,-.2,.08,.8);M.mat=MAT.light;M.newId();M.cyl(.5,-.16,.74,1,.07,.1,8);}q.chair(0,.62,PI);});},
 hearth(x,y,a,h){at(x,y,a,()=>{const m=old?MAT.stone:MAT.trim;box(m,-.95,0,0,-.55,.45,1.2);M.box(.55,0,0,.95,.45,1.2);M.box(-1.05,0,1.2,1.05,.52,1.36);box(MAT.roof2,-.55,0,0,.55,.1,1.2);box(MAT.light,-.3,.14,.02,.3,.34,.22);if(old){M.mat=m;M.newId();M.taper(-.95,0,.95,.45,1.36,-.4,0,.4,.3,h);}else{box(wood,-.55,.02,1.55,.55,.06,2.35);box(MAT.sky,-.47,.06,1.63,.47,.07,2.27);}});},
 picture(x,y,a,w=.9,z=1.2){at(x,y,a,()=>{box(modern?MAT.roof2:wood,-w/2,0,z,w/2,.05,z+w*.78);box(r.pick([MAT.sky,MAT.leaf2,MAT.accent,MAT.sand]),-w/2+.07,.05,z+.07,w/2-.07,.06,z+w*.78-.07);});},
 pot(x,y,h=1.3){M.mat=MAT.accent;M.newId();M.cyl(x,y,0,.35,.16,.22,10);M.mat=MAT.leaf;M.newId();M.ball(x,y,.35+(h-.35)*.55,(h-.35)*.42,1.15,9);M.part=PART.inside;},
 counter(x,y,a,w){at(x,y,a,()=>{box(modern?MAT.wall:wood,-w/2,0,.08,w/2,.6,.86);box(MAT.stone,-w/2-.02,0,.86,w/2+.02,.64,.92);const s=w*.24;box(MAT.roof2,-s-.28,.08,.92,-s+.28,.54,.95);M.mat=MAT.trim;M.newId();M.cyl(-s-.1,.3,.95,1.13,.12,.12,10);box(MAT.water,s-.28,.12,.9,s+.28,.5,.935);if(old||islam)box(MAT.stone,-s-.5,0,1.7,-s+.5,.55,2.5);else box(modern?MAT.wall2:wood,-w/2,0,1.45,w/2,.34,2.05);});},
 divan(x,y,a,w){at(x,y,a,()=>{box(MAT.wall2,-w/2,0,0,w/2,.85,.26);box(cloth,-w/2,.02,.26,w/2,.85,.4);const n=Math.max(1,Math.floor(w/.75));for(let i=0;i<n;i++)box(i%2?MAT.sand:MAT.leaf2,-w/2+w*(i+.12)/n,.04,.4,-w/2+w*(i+.88)/n,.22,.78);});}};return q;}

// ---------- rooms. x runs along the window wall, y goes from the windows into the building
const ROOM={
 living(k,W,D,h,e,r){if(e==='islam')return ROOM.majlis(k,W,D,h,e,r);const cy=D*.52,cx=W/2;k.rug(Math.max(.5,cx-1.7),Math.max(1,cy-1.2),Math.min(W-.5,cx+1.7),Math.min(D-.7,cy+1.2));k.sofa(.62,cy,-PI/2,Math.min(2.1,D-1.9));k.table(cx-.1,cy,.6,1,.4);if(W>3.1){k.armchair(W-.75,cy-.62,PI/2-.15);if(D>3.3)k.armchair(W-.75,cy+.6,PI/2+.15);}if((e==='salon'||e==='old'||e==='medit')&&D>3)k.hearth(cx,D-.12,PI,h);else k.books(cx,D-.12,PI,Math.min(1.8,W-1.6),1.5);k.lamp(.45,Math.max(.6,cy-1.45));k.hang(cx,cy,h);if(W>3.8)k.pot(W-.5,.75);},
 dining(k,W,D,h,e,r){const cx=W/2,cy=D*.5,w=Math.min(W-1.9,3.4);k.rug(cx-w/2-.7,cy-1.15,cx+w/2+.7,cy+1.15);k.table(cx,cy,w,.95);const n=Math.max(1,Math.floor(w/.72));for(let i=0;i<n;i++){const x=cx-w/2+w*(i+.5)/n;k.chair(x,cy-.68,0);k.chair(x,cy+.68,PI);}k.hang(cx,cy,h);k.cupboard(cx,D-.12,PI,Math.min(1.8,W-1.4),1.1);k.picture(cx,D-.1,PI,.8,1.5);},
 kitchen(k,W,D,h,e,r){k.counter(.12,D*.5+.1,-PI/2,Math.max(1.4,D-1.5));const cx=W*.62,cy=D*.5;if(W>2.9){k.round(cx,cy,.52);for(let i=0;i<4;i++){const a=i*PI/2+.4;k.chair(cx+Math.cos(a)*.82,cy+Math.sin(a)*.82,a+PI/2);}k.hang(cx,cy,h);}if(W>3.4)k.cupboard(W-.75,D-.12,PI,1,1.9);},
 bed(k,W,D,h,e,r){const cy=D*.52,w=W>3?1.6:1.2;k.rug(1,cy-w/2-.5,Math.min(W-.5,2.7),cy+w/2+.5);k.bed(.14,cy,-PI/2,w);k.side(.42,cy-w/2-.32);if(cy+w/2+.6<D)k.side(.42,cy+w/2+.32);k.cupboard(W-.14,D*.62,PI/2,Math.min(1.5,D-1.8),2);if(W>3.6)k.table(W-.55,.95,.5,.9);k.picture(.1,cy,-PI/2,.8,1.5);},
 bath(k,W,D,h,e,r){const m=MAT;k.box(m.wall2,.14,.14,0,W-.14,D-.14,.02);k.box(m.trim,.2,D*.3,0,.95,D*.3+1.65,.56);k.box(m.water,.3,D*.3+.1,.5,.85,D*.3+1.55,.575);k.box(m.trim,W-.62,D*.35,.0,W-.14,D*.35+.8,.84);k.box(m.sky,W-.16,D*.35+.1,1.15,W-.13,D*.35+.7,1.95);k.box(m.trim,W-.8,D*.7,0,W-.32,D*.7+.4,.42);k.box(m.trim,W-.32,D*.7-.02,.0,W-.14,D*.7+.42,.85);},
 study(k,W,D,h,e,r){k.desk(W*.5,1.15,0);k.books(W/2,D-.12,PI,Math.max(1,W-1.7),Math.min(h-.7,2.4));k.rug(W/2-1.1,.8,W/2+1.1,Math.min(D-.8,2.7));if(W>3.2)k.armchair(.7,D*.62,-PI/2);},
 cell(k,W,D,h,e,r){k.bed(.14,D*.6,-PI/2,.9);k.desk(W*.62,1.1,0);k.cupboard(W-.14,D*.66,PI/2,.9,e==='old'||e==='islam'?1:1.9);if(e==='islam')k.rug(W*.4,D*.45,W-.8,D-.5);k.picture(W*.45,D-.1,PI,.45,1.5);},
 class(k,W,D,h,e,r){const n=Math.max(1,Math.floor((W-2)/1.3)),m=Math.max(1,Math.floor((D-1)/1.35));k.box(MAT.leaf,W-.16,D*.2,.9,W-.12,D*.8,2.1);k.box(MAT.wood,W-.18,D*.2-.05,.84,W-.08,D*.8+.05,.9);for(let i=0;i<n;i++)for(let j=0;j<m;j++){const x=.95+i*1.3,y=.6+(j+.5)*(D-1)/m;k.table(x+.42,y,.5,1.05,.72);k.chair(x,y,-PI/2);}k.table(W-.75,D*.24,.55,1.05);},
 meet(k,W,D,h,e,r){ROOM.dining(k,W,D,h,'modern',r);},
 desk(k,W,D,h,e,r){k.desk(W*.3,1.1,0);if(W>3.3)k.desk(W*.72,1.1,0);k.cupboard(W/2,D-.12,PI,Math.min(2.2,W-1.6),1.3);k.pot(W-.5,D-.6,1.2);},
 majlis(k,W,D,h,e,r){k.rug(.9,.95,W-.9,D-.9);k.divan(.12,D/2,-PI/2,D-.9);k.divan(W-.12,D/2,PI/2,D-.9);if(W>3)k.divan(W/2,.62,0,W-2.1);k.round(W/2,D*.56,.45,.34);k.hang(W/2,D*.56,h);}};

// ---------- open floors, one bay at a time, so nothing ever runs into a column. c = {edge, front, x, y, n}
const OPEN={
 shop(k,w,h,e,r,c){const y=w/2;if(c.front)return k.table(y,y,w*.5,.9,.8),k.box(k.cloth,y-w*.2,y-.3,.8,y-.05,y+.3,.98),k.box(MAT.leaf2,y+.05,y-.3,.8,y+w*.2,y+.3,1.05);if(c.edge)return k.books(y,.62,0,w-1.1,Math.min(2.3,h-.7));k.box(MAT.wood,.7,y-.3,0,w-.7,y+.3,1);k.box(MAT.light,.9,y-.2,1,1.2,y+.1,1.2);k.hang(y,y,h);},
 cafe(k,w,h,e,r,c){const y=w/2;if(c.bar){k.box(MAT.wood,.6,y-.3,0,w-.6,y+.3,1.05);for(let x=.9;x<w-.6;x+=.65)k.piece(()=>{M0.mat=MAT.accent;M0.newId();M0.cyl(x,y+.62,.62,.7,.17,.17,10);M0.cyl(x,y+.62,0,.62,.03,.03,6);});return k.hang(y,y,h);}for(const[x,z]of w>3.6?[[w*.29,w*.32],[w*.71,w*.68]]:[[y,y]]){k.round(x,z,.38);for(const a of[0,PI])k.chair(x+Math.cos(a)*.62,z,a+PI/2);}k.hang(y,y,h);},
 lobby(k,w,h,e,r,c){const y=w/2;if(c.door)return k.rug(.6,.6,w-.6,w-.4);if(c.behind){k.box(MAT.wood,.7,y-.35,0,w-.7,y+.3,1.08);k.box(MAT.stone,.62,y-.42,1.08,w-.62,y+.36,1.14);return k.hang(y,y,h);}if((c.i+c.j)%3===0){k.rug(.6,.7,w-.6,w-.6);k.sofa(y,w-1,PI,Math.min(2,w-1.4));k.table(y,y-.1,.9,.5,.38);k.armchair(y,.95,0);return k.lamp(.5,w-.7);}if((c.i+c.j)%3===1)k.pot(y,y,1.8);else k.hang(y,y,h);},
 refectory(k,w,h,e,r,c){const y=w/2,seats=()=>{k.bench(y,y-.72,w-.7);k.bench(y,y+.72,w-.7);};k.piece(()=>{k.table(y,y,w-.5,.85);if(!k.clear)seats();for(let x=.9;x<w-.6;x+=.8)for(const s of[-1,1]){M0.mat=MAT.trim;M0.newId();M0.cyl(x,y+s*.24,.74,.77,.12,.12,10);}});if(k.clear)seats();k.hang(y,y,h);},
 chapel(k,w,h,e,r,c){const y=w/2;if(c.back){k.box(MAT.stone,.5,.8,0,w-.5,w-.5,.25);k.box(MAT.trim,y-.9,y-.1,.25,y+.9,y+.6,1.15);k.box(k.cloth,y-.55,y-.14,.6,y+.55,y+.62,1.17);for(const s of[-1,1]){M0.mat=MAT.light;M0.newId();M0.cyl(y+s*.7,y+.25,1.15,1.55,.05,.04,8);}return;}for(let v=.6;v<w-.4;v+=1.05){k.box(MAT.wood,.55,v,.38,w-.55,v+.36,.44);k.box(MAT.wood,.55,v-.05,0,w-.55,v,.92);}},
 library(k,w,h,e,r,c){const y=w/2,H=Math.min(h-.8,2.6);if(c.edge){k.table(y,y,w-1.5,.9);for(let x=1.1;x<w-.9;x+=.75){k.chair(x,y-.66,0);k.chair(x,y+.66,PI);}k.box(MAT.light,y-.12,y-.12,.74,y+.12,y+.12,1.02);return;}for(let x=.85;x<w-.5;x+=1.25)k.books(x,y,PI/2,w-1.2,H);},
 gallery(k,w,h,e,r,c){const y=w/2;if((c.i+c.j)%2){k.box(MAT.wall,.5,y-.09,0,w-.5,y+.09,Math.min(2.8,h-.7));k.picture(y,y+.09,0,Math.min(1.5,w-1.6),1);k.picture(y,y-.09,PI,Math.min(1.3,w-1.8),1.1);return;}k.box(MAT.wall,y-.4,y-.4,0,y+.4,y+.4,.85);const q=r.i(0,2);M0.mat=q?MAT.stone:MAT.accent;M0.newId();q===0?M0.ball(y,y,1.25,.4,1,14):q===1?M0.cyl(y,y,.85,2,.26,.08,14):M0.taper(y-.25,y-.25,y+.25,y+.25,.85,y-.1,y-.3,y+.35,y+.1,1.9);if(c.i%2)k.bench(y,w-.7,1.4);},
 prayer(k,w,h,e,r,c){k.box(MAT.sand,.3,.3,0,w-.3,w-.3,.02);const n=Math.max(2,Math.floor((w-.8)/.8));for(let i=0;i<n;i++)for(const v of[.5,w/2+.1])k.box(i%2?k.cloth:MAT.leaf,.4+(w-.8)*(i+.08)/n,v,.02,.4+(w-.8)*(i+.92)/n,v+Math.min(1.25,w/2-.6),.04);k.hang(w/2,w/2,h);},
 office(k,w,h,e,r,c){const y=w/2;if(!c.edge&&(c.i+c.j)%3===0){k.sofa(y,.95,0,1.8);k.round(y,y+.1,.4,.4);k.pot(w-.7,w-.7,1.4);return;}for(const s of[-1,1]){if(w>4){k.desk(y-.78,y+s*.4,s<0?PI:0);k.desk(y+.78,y+s*.4,s<0?PI:0);}else k.desk(y,y+s*.4,s<0?PI:0);}},
 studio(k,w,h,e,r,c){const y=w/2;if(c.edge){k.piece(()=>k.at(y,y,.4,()=>{k.box(MAT.wood,-.45,0,.75,.45,.05,1.75);k.box(MAT.sky,-.38,-.02,.85,.38,0,1.65);M0.mat=MAT.wood;M0.newId();for(const s of[-.4,.4])M0.box(s-.03,0,0,s+.03,.06,1.9);M0.box(-.03,.4,0,.03,.46,1.2);}));k.piece(()=>{M0.mat=MAT.wood;M0.newId();M0.cyl(y+.2,y-.95,.42,.5,.18,.18,10);M0.cyl(y+.2,y-.95,0,.42,.03,.03,6);});return;}k.table(y,y,w-1.5,1.2,.85);k.box(MAT.wall,y-.5,y-.3,.85,y+.2,y+.3,.87);k.box(k.cloth,y+.35,y-.2,.85,y+.65,y+.1,1.1);},
 workshop(k,w,h,e,r,c){const y=w/2;k.table(y,y,w-1.4,1,.88);k.box(MAT.accent,.9,y-.2,.88,1.25,y+.2,1.2);k.box(MAT.stone,y,y-.15,.88,y+.7,y+.15,1);if(c.edge)k.books(y,.62,0,w-1.3,1.6);else k.hang(y,y,h);}};
let M0=null;

// furniture that keeps out of the way. ways = floor patches that have to stay free: inside a balcony door, the front door and every door between rooms.
// Whatever would stand in one is taken out again. Rugs and lamps overhead may stay
function polite(M,k,ways){k.clear=1;const q={};for(const n in k){q[n]=k[n];if(typeof k[n]!=='function'||n==='at'||n==='hang'||n==='rug')continue;const f=k[n];k[n]=q[n]=(...a)=>{const n0=M.n,i0=M.ni;f(...a);if(!ways.length||M.n===n0)return;const F=M.f,z=ways.z;for(let v=n0;v<M.n;v++){const x=F[v*9],y=F[v*9+1],h=F[v*9+2]-z;if(h<.12||h>2)continue;for(const w of ways)if(within(w,x,y)){M.n=n0;M.ni=i0;return;}}
  // a large piece can stand over a patch without a corner in it
  for(let i=i0;i<M.ni;i+=3){const p=[0,1,2].map(e=>M.idx[i+e]),zs=p.map(v=>F[v*9+2]-z);if(Math.max(...zs)<.12||Math.min(...zs)>2)continue;const T=p.map(v=>[F[v*9],F[v*9+1]]);for(const w of ways)for(const c of[...w,w.mid])if(within(T,c[0],c[1])){M.n=n0;M.ni=i0;return;}}};}return k;}
const within=(w,x,y)=>{let s=0;for(let i=0;i<w.length;i++){const a=w[i],b=w[(i+1)%w.length],c=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);if(Math.abs(c)<1e-9)continue;if(!s)s=Math.sign(c);else if(Math.sign(c)!==s)return false;}return s!==0;};
// ---------- one storey. free = floor cells with nothing else on them, core = the cells of a stair
function storey(M,o){const{kind,era,z,h,nx,ny,b,X,Y,at,free,core,door,r}=o,H=h-.28;M0=M;M.part=PART.inside;const ways=[],k=o.clear?polite(M,kit(M,era,r),ways):kit(M,era,r),ok=(i,j)=>i>=0&&j>=0&&i<nx&&j<ny&&free[j*nx+i],out=(i,j,s)=>!at(i+[0,1,0,-1][s],j+[-1,0,1,0][s]),edge=(i,j)=>[0,1,2,3].some(s=>out(i,j,s));
 const frame=(i0,j0,i1,j1,s,f)=>{const p=[[X(i0),Y(j0)],[X(i1),Y(j0)],[X(i1),Y(j1)],[X(i0),Y(j1)]][s];M.push().tr(p[0],p[1],z).rz(s*PI/2);M.part=PART.inside;f(s%2?j1-j0:i1-i0,s%2?i1-i0:j1-j0);M.pop();};
 // the patch in front of a door: the middle of side s of a room, half as wide as wd, dp deep
 const patch=(x0,x1,y0,y1)=>{const w=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(p=>M.P([p[0],p[1],z]));w.mid=[(w[0][0]+w[2][0])/2,(w[0][1]+w[2][1])/2];ways.z=w[0][2];ways.push(w);};
 for(const[,s,i,j]of o.clear||[])frame(i,j,i+1,j+1,s,(n)=>{M.push().tr(0,0,-z);patch(b/2-.5,b/2+.5,0,1.35);M.pop();});
 if(OPEN[kind]){let last=-1;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(ok(i,j))last=Math.max(last,j);let barJ=-1,barI=-1;for(let j=last;j>=0&&barJ<0;j--)for(let i=0;i<nx-1;i++)if(ok(i,j)&&ok(i+1,j)&&!(o.arc&&(edge(i,j)||edge(i+1,j)))){barJ=j;barI=i;break;}
  // behind an arcade there is a covered walk, and the room only starts after it
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(!ok(i,j)||o.arc&&edge(i,j))continue;const isDoor=door&&i===door[0]&&j===door[1];if(isDoor&&kind!=='lobby')continue;let s=[0,1,2,3].find(s=>out(i,j,s));const e=s!==undefined;if(kind==='refectory'||kind==='chapel'||kind==='prayer'||kind==='gallery')s=0;
   frame(i,j,i+1,j+1,s||0,()=>OPEN[kind](k,b,H,era,r,{i,j,edge:e,front:e&&s===0&&out(i,j,0),door:isDoor,behind:door&&i===door[0]&&j===door[1]+1,back:j===last&&Math.abs(i-(nx-1)/2)<1,bar:j===barJ&&i>=barI&&i<barI+2}));}return;}
 // rooms one bay deep along the outside walls, or two where the bays are small. What is left in the middle is the way through
 const id=new Int16Array(nx*ny).fill(-1),rooms=[],types=SPLIT[kind]||SPLIT.flats,wide={living:5,dining:5,majlis:5,class:7,meet:6,kitchen:3.6,bed:3.8,study:3.4,cell:3,bath:2.4,desk:3.6};let t=r.i(0,1)*(types.length>2?2:0)%types.length;
 const din=[[0,1],[-1,0],[0,-1],[1,0]],dal=[[1,0],[0,1],[-1,0],[0,-1]];
 for(const s of[0,2,1,3])for(let q=0;q<nx*ny;q++){const i=q%nx,j=Math.floor(q/nx);const take=(a,c)=>ok(a,c)&&id[c*nx+a]<0;if(!take(i,j)||!out(i,j,s))continue;const al=[Math.abs(dal[s][0]),Math.abs(dal[s][1])];const ty=types[t++%types.length];let n=1;const want=Math.max(1,Math.round(wide[ty]/b));while(n<want&&take(i+al[0]*n,j+al[1]*n)&&out(i+al[0]*n,j+al[1]*n,s))n++;
  let d=1;const[u,v]=din[s];if(n===1&&b<3.9&&take(i+u,j+v)&&take(i+2*u,j+2*v)&&!edge(i+u,j+v))d=2;if(o.arc&&d===1){let g=1;for(let a=0;a<n;a++)if(!take(i+al[0]*a+u,j+al[1]*a+v))g=0;if(g)d=2;}const c=[];for(let a=0;a<n;a++)for(let e=0;e<d;e++)c.push([i+al[0]*a+u*e,j+al[1]*a+v*e]);for(const[a,e]of c)id[e*nx+a]=rooms.length;const xs=c.map(a=>a[0]),ys=c.map(a=>a[1]);rooms.push({ty,s,i0:Math.min(...xs),j0:Math.min(...ys),i1:Math.max(...xs)+1,j1:Math.max(...ys)+1});}
 // edges between two different places: a wall, and one door for every room
 const E=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)for(const w of[0,1]){const a=w?i:i-1,c=w?j-1:j;if(a<0||c<0||!at(i,j)||!at(a,c))continue;const p=id[j*nx+i],q=id[c*nx+a];if(p===q)continue;const way=(x,y,n)=>n<0&&(free[y*nx+x]||core[y*nx+x]);E.push({w,i,j,p,q,way:way(i,j,p)||way(a,c,q),door:0});}
 const linked=new Set();for(const e of E)if(e.way){const n=e.p<0?e.q:e.p;if(!linked.has(n)){linked.add(n);e.door=1;}}for(let g=1;g;){g=0;for(const e of E)if(e.p>=0&&e.q>=0&&linked.has(e.p)!==linked.has(e.q)){e.door=1;linked.add(e.p);linked.add(e.q);g=1;}}
 const mat=era==='modern'||era==='deco'?MAT.wall:MAT.wall2,round=['old','medit','islam'].includes(era);for(const e of E){M.push();if(e.w)M.tr(X(e.i),Y(e.j),z);else M.tr(X(e.i),Y(e.j),z).rz(PI/2);M.part=PART.inside;M.mat=mat;M.newId();const T=.07;if(!e.door)M.box(0,-T,0,b,T,H);else{if(o.clear){M.push().tr(0,0,-z);patch(b/2-.42,b/2+.42,-.75,.75);M.pop();}const a=b/2-.48,c=b/2+.48,top=2.1;M.box(0,-T,0,a,T,H);M.box(c,-T,0,b,T,H);if(round)M.under(a,c,-T,T,H,AL.curve.round(a,c,top-.5),8);else{M.box(a,-T,top,c,T,H);k.box(MAT.wood,a-.07,-T-.03,0,a,T+.03,top+.07);M.box(c,-T-.03,0,c+.07,T+.03,top+.07);M.box(a,-T-.03,top,c,T+.03,top+.07);}}M.pop();}
 // furniture, clear of the wall thickness outside and the partitions inside
 for(const q of rooms)frame(q.i0,q.j0,q.i1,q.j1,q.s,(n,d)=>{const W=n*b,D=d*b,m=(o.arc?b*.42+.2:o.t)+.05;let ty=q.ty;if(ty==='bath'&&W*D>20)ty='bed';const e=.24;M.push().tr(e,m,0);if(W-2*e>1.9&&D-m-.16>1.9)ROOM[ty](k,W-2*e,D-m-.12,H,era,r);M.pop();});
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(ok(i,j)&&id[j*nx+i]<0&&(i+j)%2===0)frame(i,j,i+1,j+1,0,()=>k.hang(b/2,b/2,H));}

// ---------- timber houses: sliding walls between the posts, and low furniture on a raised floor
function timber(M,o){const{st,X0,Y0,nx,ny,bx,by,zf,ph,cell,r,faces}=o,D=ny*by;M0=M;M.part=PART.inside;const k=kit(M,'old',r),{box,at}=k,wood=MAT.wood;const cushion=(x,y)=>box(k.cloth,x-.28,y-.28,0,x+.28,y+.28,.09),low=(x,y,w,d,h=.34)=>{box(wood,x-w/2,y-d/2,h-.05,x+w/2,y+d/2,h);for(const s of[-1,1])for(const u of[-1,1])M.box(x+s*(w/2-.07)-.035,y+u*(d/2-.07)-.035,0,x+s*(w/2-.07)+.035,y+u*(d/2-.07)+.035,h-.05);};
 const screen=(x,y,w,h,m)=>{const n=Math.max(4,Math.round(w/.45));for(let i=0;i<n;i++){const s=i%2?1:-1,a=x-w/2+w*i/n;at(a+w/n/2,y,s*.32,()=>{box(wood,-w/n/2,-.02,.04,w/n/2,.02,h);box(m||(i%3?MAT.trim:MAT.sky),-w/n/2+.04,-.03,.12,w/n/2-.04,.03,h-.08);});}},lantern=(x,y)=>{M.mat=MAT.light;M.newId();M.box(x-.13,y-.13,.12,x+.13,y+.13,.62);M.mat=wood;M.newId();M.box(x-.16,y-.16,0,x+.16,y+.16,.12);M.box(x-.16,y-.16,.62,x+.16,y+.16,.67);},scroll=(x,y)=>{box(MAT.trim,x-.24,y-.03,.8,x+.24,y,1.95);box(MAT.leaf2,x-.17,y-.04,1.05,x+.17,y-.03,1.7);};
 // panels between two bays, x is a post line
 const slide=(i)=>{const p=st==='japan'?MAT.sand:MAT.trim,n=Math.max(2,Math.round(D/1.1));for(let q=0;q<n;q++){if(q===Math.floor(n/2))continue;const y=Y0+D*q/n;box(p,X0+i*bx-.03,y+.03,.05,X0+i*bx+.03,y+D/n-.03,ph*.78);M.mat=wood;M.newId();M.box(X0+i*bx-.045,y,.0,X0+i*bx+.045,y+.05,ph*.78);}box(wood,X0+i*bx-.06,Y0,ph*.78,X0+i*bx+.06,Y0+D,ph*.78+.1);box(MAT.wall,X0+i*bx-.04,Y0,ph*.78+.1,X0+i*bx+.04,Y0+D,ph);};
 M.push().tr(0,0,zf);
 if(st==='palace'){const y=Y0+D*.7,w=Math.min(5.4,bx*1.3);for(let s=0;s<3;s++)box(s%2?MAT.accent:wood,-w/2+s*.25,y-1.7+s*.3,s*.22,w/2-s*.25,y+1.4,(s+1)*.22);M.push().tr(0,0,.66);screen(0,y+1.05,w*.82,2.3,MAT.water);box(MAT.accent,-.65,y-.3,0,.65,y+.5,.5);box(k.cloth,-.58,y-.25,.5,.58,y+.4,.58);box(MAT.accent,-.65,y+.38,.5,.65,y+.5,1.5);for(const s of[-1,1])box(MAT.accent,s*.6-.06,y-.3,.5,s*.6+.06,y+.4,.8);M.pop();k.rug(-1.1,Y0+1,1.1,y-1.8);for(const s of[-1,1]){for(let q=0;q<3;q++)cushion(s*(1.9+q*.0),Y0+1.8+q*1.3);M.mat=MAT.stone;M.newId();M.cyl(s*(w/2+.5),y-1.4,0,.9,.22,.32,12);lantern(s*(w/2+.6),y+.4);}M.pop();return;}
 // runs of bays that belong together
 const runs=[];for(let i=0;i<nx;i++){const h=cell(i,0),l=runs[runs.length-1];if(l&&l.h===h&&(h||i-l.a<2))l.b=i+1;else runs.push({a:i,b:i+1,h});}runs.forEach((q,n)=>{if(n)slide(q.a);const x0=X0+q.a*bx+.2,x1=X0+q.b*bx-.2,W=x1-x0,cx=(x0+x1)/2,y1=Y0+D-.2,cy=Y0+D*.48;
  if(st==='japan'){if(q.h){lantern(x0+.3,y1-.3);return;}const big=W>3&&n%2===0;if(big){box(wood,cx-1.1,y1-.85,0,cx+.5,y1,.12);box(MAT.wall2,cx+.5,y1-.85,0,cx+.62,y1,ph*.8);scroll(cx-.4,y1);M.mat=MAT.leaf;M.newId();M.ball(cx+.15,y1-.42,.42,.16,1.2,8);M.mat=MAT.stone;M.newId();M.cyl(cx+.15,y1-.42,.12,.32,.1,.07,10);if(W>3)box(wood,cx+.7,y1-.4,.5,Math.min(x1,cx+1.7),y1,.56);}else{box(MAT.trim,cx-.5,y1-2.2,0,cx+.5,y1-.2,.14);box(k.cloth,cx-.48,y1-1.6,.14,cx+.48,y1-.18-2,.2);screen(Math.min(x1-.7,cx+1),y1-.35,1.2,1.3);}
   low(cx,cy-.2,1.3,.85);for(const[a,b]of[[-.98,0],[.98,0],[0,-.75],[0,.75]])cushion(cx+a,cy-.2+b);lantern(x0+.3,Y0+.6);return;}
  if(st==='china'){if(q.a<=nx/2&&q.b>nx/2-.01&&Math.abs((q.a+q.b)/2-nx/2)<1.1){box(wood,cx-1.1,y1-.45,.82,cx+1.1,y1-.05,.9);for(const s of[-1,1])M.box(cx+s*1-.05,y1-.42,0,cx+s*1+.05,y1-.1,.82);scroll(cx,y1);k.table(cx,y1-1,.9,.9,.8);for(const s of[-1,1])k.chair(cx+s*.85,y1-1,s*PI/2);if(D>5)for(const s of[-1,1])for(let v=0;v<2;v++)k.chair(cx+s*1.25,Y0+1.1+v*1,s*PI/2);return;}
   if(n%2){k.desk(cx,Y0+1.2,0);k.books(cx,y1,PI,Math.min(1.8,W-.6),2);}else{k.bed(cx,y1-.05,PI,Math.min(1.7,W-.6));k.cupboard(x0+.05,Y0+1.4,-PI/2,1.1,1.5);}return;}
  // hanok
  if(q.h){low(cx,cy,.9,.65,.3);for(const s of[-1,1])cushion(cx+s*.85,cy);if(D>3){box(wood,x0+.1,y1-.65,.12,x0+1,y1,.95);for(let i=0;i<3;i++){M.mat=MAT.stone;M.newId();M.push().tr(x1-.35-i*.55,y1-.3,0);M.lathe([[0,0],[.13,0],[.23,.22],[.16,.45],[.1,.5],[0,.5]],12);M.pop();}}return;}
  if(D>3&&n===0){box(MAT.stone,x0,y1-1,0,x1,y1-.1,.55);for(let i=0;i<2;i++){M.mat=MAT.roof2;M.newId();M.ball(x0+W*(i+.5)/2,y1-.55,.6,.34,.55,12);box(MAT.light,x0+W*(i+.5)/2-.16,y1-1.02,.05,x0+W*(i+.5)/2+.16,y1-.99,.3);}k.cupboard(x0+.02,Y0+D*.4,-PI/2,Math.min(1.4,D*.4),1.4);low(cx+.2,Y0+1.1,.6,.6,.3);return;}
  screen(cx,y1-.16,Math.min(2.2,W-.3),1.35);box(k.cloth,cx-.75,y1-1.05,0,cx+.75,y1-.45,.12);low(cx,y1-1.35,.95,.36,.3);box(MAT.trim,cx-.2,y1-1.45,.3,cx+.2,y1-1.25,.32);if(D>3){box(wood,x0+.02,Y0+.5,0,x0+.5,Y0+1.5,.8);box(k.cloth,x0+.05,Y0+.6,.8,x0+.46,Y0+1.4,1);box(MAT.trim,x0+.05,Y0+.6,1,x0+.46,Y0+1.4,1.14);}lantern(x1-.3,Y0+.5);});
 M.pop();}
AL.rooms={plan,storey,timber,LABEL};
})();

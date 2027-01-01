/* ===== Architecture: single buildings (Rin 01-01). The engine in arch/ comes from the Architecture Lab; this is how the app speaks to it.
   S.ar* say what stands there and how it is seen. AR.st() is the building itself, AR.show() how it is looked at: only a change to the first makes anything new.
   The engine is started the first time a building is drawn, so nobody else waits for it. ===== */
const ARD={arT:'classical',arF:'bar',arW:null,arD:null,arN:null,arB:0,arH:null,arY:'on',arEnv:'open',arSt:'model',arLw:1,arAz:45,arEl:35,arLens:0,arZoom:1,arPx:0,arPy:0,arSun:-22,arSunH:.5,
 arSl:0,arSlA:-45,arSlD:.5,arPull:0,arTime:0};
const AR=(()=>{let L=null,bad='',hold=null,more=0,last=null,tPlay=null;const eng=()=>{if(!L)L=arBoot();return L};
 const TR={classical:'Classical',gothic:'Gothic',roman:'Romanesque',islamic:'Islamic',medit:'Mediterranean',adobe:'Desert ksar',nouveau:'Art Nouveau',deco:'Art Deco',bauhaus:'Bauhaus',midcentury:'Mid-century',brutal:'Brutalist',minimal:'Minimal',parametric:'Parametric',future:'Futurist',hanok:'Hanok',palace:'Korean palace',japan:'Japanese',china:'Chinese'};
 /* shapes made of bays can be resized on every side; the others are made as one piece and carry their own sizes */
 const FR={kasbah:'Fortress',bar:'Block',L:'L shape',H:'H shape',cross:'Cross',court:'Courtyard',setback:'Stepped tower',terrace:'Terraces',stack:'Stacked boxes',tower:'Tower on a base',twin:'Twin towers',pinwheel:'Pinwheel',gate:'Gateway',wave:'Wave',helix:'Spiral',twist:'Twisted tower',round:'Ring',
  basilica:'Great hall',temple:'Temple',arena:'Arena',glasshouse:'Glasshouse',observatory:'Observatory',capsule:'Capsules',cluster:'Castle',bridge:'Bridge'};
 const ENVN={open:'Open ground',garden:'Garden',wood:'Trees',square:'Square',street:'Street',water:'Water',cliff:'Cliff',dunes:'Dunes'};
 const TIMBER={hanok:1,palace:1,japan:1,china:1},ONE={basilica:['nx'],temple:['nx','ny'],arena:['nx','nz'],glasshouse:['nx'],observatory:['nz'],capsule:['nz'],cluster:['nz'],bridge:['nx']},SOLID={capsule:1,cluster:1,bridge:1};
 const v=(k,o=S)=>o[k]==null?ARD[k]:o[k],timber=()=>!!TIMBER[v('arT')],grid=()=>!timber()&&!ONE[v('arF')],has=k=>timber()?(k==='nx'||k==='ny'&&v('arT')==='palace'||k==='nz'&&v('arT')==='palace'):grid()||ONE[v('arF')].includes(k);
 const LIM={arW:[2,24],arD:[2,24],arN:[1,24],arH:[2.6,6]},OWN={arena:{arW:[12,80],arN:[2,5]},capsule:{arN:[3,16]},cluster:{arN:[2,10]},bridge:{arW:[2,9]},observatory:{arN:[1,4]},temple:{arW:[3,16],arD:[3,24]}},lim=k=>grid()?k==='arN'?LIM.arN:LIM[k]:timber()?k==='arN'?[1,2]:[3,13]:(OWN[v('arF')]||{})[k]||(k==='arN'?[1,16]:[3,16]);
 const num=s=>{let h=0;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h%100000+1};
 const KEY={arW:'nx',arD:'ny',arN:'nz',arH:'sh'};
 function st(){const o={kind:'building',trad:v('arT'),seed:num(S.seed),eng:2};if(!timber())o.form=v('arF');for(const k in KEY)if(v(k)!=null&&(KEY[k]==='sh'?grid():has(KEY[k]))){const l=lim(k);o[KEY[k]]=Math.max(l[0],Math.min(l[1],+v(k)))}if(grid()&&+v('arB')>0&&digs())o.nb=+v('arB');
  if(v('arEnv')!=='open'&&!o.nb)o.env=v('arEnv');if(v('arY')==='off'){o.court=0;o.nowall=1}if(+v('arTime')!==0||tPlay!=null)o.site=1;return o}
 /* what pulling each side of the building changes. A side that is not here cannot be pulled, so nothing offers it */
 const SIDE={basilica:{y:'arW'},temple:{x:'arW',y:'arD'},glasshouse:{x:'arW'},bridge:{x:'arW'},round:{x:'arW',y:'arW'},helix:{x:'arW',y:'arW'}},side=n=>{if(n[2]<0)return digs()?'arB':'';const q=timber()?{x:'arW',y:'arD'}:grid()?SIDE[v('arF')]||{x:'arW',y:'arD'}:SIDE[v('arF')]||{},k=n[2]?'arN':q[n[0]?'x':'y'];return k&&has(KEY[k])?k:''},pulls=()=>[[1,0,0],[0,1,0],[0,0,1]].some(side);
 /* these shapes are made one way only. The great hall comes Gothic or Romanesque */
 const oneWay=()=>!timber()&&!grid(),trad=()=>!oneWay()?v('arT'):v('arF')==='basilica'?v('arT')==='roman'?'roman':'gothic':'';
 /* the temple's depth follows its width until either is changed */const pin=()=>{if(v('arF')==='temple'&&!timber()&&S.arD==null)S.arD=size('arD')};
 const digs=()=>grid()&&!['round','helix','wave'].includes(v('arF'));
 const sliceable=()=>!SOLID[v('arF')]||timber();
 const ST={model:'paper',watercolour:'watercolour',blueprint:'blueprint'};
 const rad=a=>a*Math.PI/180;
 /* the slice: a wedge out of the building, its tip between the near wall and the far one */
 function wedge(m){const b=m.bb,c=[0,1].map(i=>(b.lo[i]+b.hi[i])/2),h=[0,1].map(i=>(b.hi[i]-b.lo[i])/2),a=+v('arSlA'),d=[Math.cos(rad(a)),Math.sin(rad(a))],e=1/Math.max(Math.abs(d[0])/h[0],Math.abs(d[1])/h[1]),q=e*(1-2*Math.max(.04,Math.min(.94,+v('arSlD')))),t=[c[0]+d[0]*q,c[1]+d[1]*q],w=Math.max(4,Math.min(172,+v('arSl')))/2,A=rad(a-w),B=rad(a+w);
  return[[-Math.sin(A),Math.cos(A),0],[Math.sin(B),-Math.cos(B),0]].map(n=>[...n,n[0]*t[0]+n[1]*t[1]])}
 let palK='',palV=null;const palOf=()=>{let p=PALE();/* One colour: every surface is a step from the ground to one ink */if(S.mono){const a=hex(p.bg),b=hex(p.s[p.s.length-1]),h=c=>'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),L=[.3,.46,.62,.8,1].map(t=>h(a.map((v,i)=>v+(b[i]-v)*t)));p={...p,s:L,a:L[4]}}const s=ST[v('arSt')]||'paper',k=s+(p.derived?1:0)+p.bg+p.s.join()+p.a;if(k!==palK){palK=k;palV=eng().fromPalette(p,s)}return palV};
 /* how it is shown. t: time to show instead of the piece's own (Play) */
 function show(m,W,H,t,hold){const A=eng(),el=+v('arEl'),lens=+v('arLens'),pal=palOf(),tm=t==null?+v('arTime'):t,q={style:ST[v('arSt')]||'paper',pal,lw:1.05*+v('arLw'),turn:+v('arSun'),time:6.9+4.6*Math.max(0,Math.min(1,+v('arSunH'))),soft:.03,gseed:num(S.seed),pad:.07,
   view:lens>0?{type:'aerial',az:+v('arAz'),el,fov:lens,zoom:+v('arZoom'),pan:[+v('arPx'),+v('arPy')]}:{type:'isometric',az:+v('arAz'),el,zoom:+v('arZoom'),pan:[+v('arPx'),+v('arPy')]}};
  if(lens>0&&el<32)q.sky=1;if(+v('arPull')>0){q.pull=+v('arPull');q.levels=(m.look||{}).levels}
  if(+v('arSl')>=4&&sliceable()){q.cuts=wedge(m);q.cutMeet=1;q.fill=.42}
  if(tm<0)q.built=Math.max(0,1+tm);else if(tm>0)q.decay=.9*tm;
  const n=pal.night;q.lit=n?.34*(1-Math.max(0,Math.min(1,Math.abs(tm)*3))):0;q.night=n*.55;
  /* the frame is the building with a little of its ground, and the room the floors need when they are lifted */
  const f=hold||m.look.box||{lo:m.lo.slice(),hi:m.hi.slice()},b={lo:f.lo.slice(),hi:f.hi.slice()};if(!hold&&q.pull){const k=q.pull*Math.max(0,(q.levels||2)-1);b.hi[2]+=k;q.lightC=[0,1,2].map(i=>(b.lo[i]+b.hi[i])/2);q.lightR=Math.hypot(...[0,1,2].map(i=>b.hi[i]-b.lo[i]))*.62+4}q.box=b;
  const out=A.lookOf(m,q,W,H);out.frameBox=b;return out}
 /* the newest few buildings are kept, so stepping through settings or history doesn't make them again */
 const made=new Map();function mesh(lod,pic){const s=st(),k=JSON.stringify(s)+(lod?'~':'');let m=made.get(k);if(!m&&lod){m=made.get(JSON.stringify(s));if(m)return m}if(m){made.delete(k);made.set(k,m);return m}
  const A=eng(),most=lod?25e4:matchMedia('(pointer:coarse)').matches?6e5:1e6;try{m=A.within(s,most)}catch(e){/* too big for the quick one: the full one, if the device can */if(!lod||!e.big)throw e;return mesh(false,pic)}m.vb=m.vb.slice();m.ib=m.ib.slice();m.key=k;m.bb={lo:m.lo.slice(),hi:m.hi.slice()};if(pic&&made.size>3)made.delete([...made.keys()].find(q=>q.endsWith('~'))||'');made.set(k,m);if(made.size>6)made.delete(made.keys().next().value);return m}
 /* a small picture doesn't need every glazing bar */const lite=(W,H,k)=>Math.max(W,H)*k<520;
 /* one drawing surface for the picture on the screen, one for everything else (thumbnails, exports, the look at a Surprise) */
 const RR={};function surface(id){let r=RR[id];if(r&&!r.R.gl.isContextLost())return r;const c=document.createElement('canvas');r=RR[id]={c,R:new(eng().Renderer)(c),m:'',k:''};c.addEventListener('webglcontextlost',e=>{e.preventDefault();delete RR[id];if(id==='main')setTimeout(()=>req(),300)});return r}
 function paint(r,m,W,H,px,want,step){const w=Math.max(2,Math.round(W*px)),h=Math.max(2,Math.round(H*px)),ss=Math.min(w,h)<700?2:1;r.R.size(w,h,ss);if(r.m!==m.key){r.R.mesh(m);r.m=m.key}r.R.maxS=want;const s=show(m,W,H,tPlay,hold);r.set=s;let n;do{n=r.R.frame(s,step)}while(n<want&&step>=want);return n}
 /* on the screen: a first picture at once, then the light settles without holding anything up */
 function settle(){if(more)return;const go=()=>{more=0;const a=last;if(!a||S.kind!=='arch'||uwLive.on()||S.drift)return;const r=RR.main;if(!r||r.at!==a)return;const t=performance.now();let n=a.n;while(n<a.want&&performance.now()-t<22)n=r.R.frame(r.set,4);a.n=n;if(n>=a.want||a.n-a.shown>=20){a.shown=n;req();if(n>=a.want)return}more=requestAnimationFrame(go)};more=requestAnimationFrame(go)}
 function none(x,W,H,t){x.fillStyle=PALE().light?'#222':'#eee';x.textAlign='center';x.font=`500 ${Math.max(12,Math.min(W,H)*.032)}px Inter,sans-serif`;x.fillText(t,W/2,H/2)}
 function draw(x,W,H){const onS=x.canvas&&x.canvas.id==='cv',T=x.getTransform(),k=Math.max(.05,Math.hypot(T.a,T.b)),live=uwLive.on(),pl=!!S.drift,scr=onS||live&&!!uwLive.c&&x.canvas===uwLive.c;
  try{const m=mesh(live&&scr&&!!hold||!scr&&lite(W,H,k),!scr),top=4096/Math.max(W,H),rq=window.UW_ARQ/* a quick rough picture, for tests without a graphics card */,px=Math.min(k,top)*(rq||1);
   if(!scr){const r=surface('other'),want=rq?2:Math.max(W,H)*px<260?6:Math.min(W,H)*px<420?16:Math.max(W,H)*px>1200?64:32;paint(r,m,W,H,px,want,want);x.drawImage(r.c,0,0,W,H);return}
   const r=surface('main'),id=m.key+JSON.stringify([W,H,px,palOf(),Object.keys(ARD).map(q=>v(q)),S.seed,tPlay,hold]),want=rq?2:live||pl?10:64;
   if(r.at&&r.at.id===id&&r.at.want>=want){x.drawImage(r.c,0,0,W,H);if(r.at.n<r.at.want)settle();return}
   const n=paint(r,m,W,H,px,want,rq?2:live||pl?10:12);r.at=last={id,want,n,shown:n};x.drawImage(r.c,0,0,W,H);if(n<want)settle()
  }catch(e){if(e&&e.big)none(x,W,H,'This building is too big for this device.');else{if(!bad)console.error('Architecture',e);bad=String(e&&e.message||e);none(x,W,H,/WebGL2/.test(bad)?'This browser cannot draw buildings.':'This building could not be drawn.')}}}
 /* the real sizes of what stands there, for the controls */
 const specK={k:''};const spec=()=>{const s=st(),k=JSON.stringify(s);if(specK.k!==k){specK.k=k;let b={};try{b=eng().spec(s);if(!grid()){const m=mesh(true);b={...b,...(m.note&&m.note.B||{})._def}}}catch(_){}specK.b=b}return specK.b||{}};
 const DEFN={nx:{hanok:5,palace:5,japan:4,basilica:6,temple:6,arena:36,glasshouse:7,bridge:4},ny:{palace:4},nz:{palace:1,arena:3,capsule:10,cluster:5}},size=k=>{const q=KEY[k];if(v(k)!=null)return+v(k);const b=spec()[q];return b!=null?q==='sh'?b:Math.round(b):(DEFN[q]||{})[timber()?v('arT'):v('arF')]||(q==='sh'?3.6:4)};
  const age=t=>{if(t<=-.99)return'Bare ground';if(Math.abs(t)<.01)return'Finished';if(t>0)return t<.3?'Neglected':t<.65?'Coming down':'Ruin';const n=grid()?size('arN'):0;if(!n)return'Going up';const T=(1+t)*(n+6+(+v('arB')||0))-(+v('arB')||0);return T<0?'Digging the basement':T<.4?'Laying the base':T<n+1?'Floor '+Math.max(1,Math.min(n,Math.floor(T+.4)))+' going up':T<n+3.6?'Roof going on':'Fitting out'};
 return{eng,lim,age,TR,FR,ENVN,ST,v,st,show,mesh,draw,spec,size,has,grid,timber,side,pulls,trad,oneWay,pin,digs,sliceable,num,KEY,
  set hold(b){hold=b},get hold(){return hold},set play(t){tPlay=t},get play(){return tPlay},get main(){return RR.main},
  /* a new shape starts from its own proportions */
  fresh(){for(const k of['arW','arD','arN','arH'])S[k]=null;S.arB=0;S.arSl=0;S.arPull=0}}})();

KDRAW.arch=(x,W,H)=>AR.draw(x,W,H);
/* Play: Building time. From the moment the piece shows, on to ruin, then from bare ground up again. It rests where the building is finished. The first picture is the still */
function arTimeAt(v0,s){const P=8,R0=.8,at=[[R0,v0]];let t=R0,v=v0;const go=(to,rest)=>{if(to>v){t+=(to-v)*P;v=to;at.push([t,v])}if(rest){t+=rest;at.push([t,v])}};if(v0<0){go(0,1.5)}go(1,1.2);at.push([t+.001,-1]);v=-1;t+=.3;at.push([t,-1]);go(Math.min(0,v0),v0<0?0:1.5-R0);if(v0>0)go(v0,0);const q=s%t;if(q<=R0)return v0;for(let i=1;i<at.length;i++)if(q<=at[i][0]){const a=at[i-1],b=at[i];return a[1]+(b[1]-a[1])*(q-a[0])/Math.max(1e-6,b[0]-a[0])}return v0}
SIGPRE.arch=()=>{let t=arTimeAt(+AR.v('arTime'),SG);if(SIGT.amt>.01){const x=Math.max(-1,Math.min(1,(SIGT.x-.5)*2.3));t+=(x-t)*Math.min(1,SIGT.amt*1.6)}AR.play=t;return()=>{AR.play=null}};
SIGTOUCH.arch=1;
/* what a screen reader says about it */
const arSay=tone=>{const f=AR.timber()?'house':(AR.FR[AR.v('arF')]||'building').replace(/^[A-Z](?=[a-z])/,c=>c.toLowerCase()),e={garden:'in a garden',wood:'among trees',square:'on a square',street:'on a street',water:'beside water',cliff:'on a cliff',dunes:'among dunes'}[AR.v('arEnv')],t=+AR.v('arTime'),n=AR.grid()?AR.size('arN'):0,st=AR.v('arSt');
 return `${({model:'A paper model of',watercolour:'A watercolour of',blueprint:'A blueprint of'})[st]||'A drawing of'} ${(w=>(/^[aeiou]/i.test(w)?'an ':'a ')+w)((AR.trad()?AR.TR[AR.trad()]+' ':'')+f)}${n?', '+n+(n===1?' floor':' floors'):''}${e&&!(+S.arB>0)?', '+e:''}${t<0?', half built':t>.3?', falling into ruin':''}${+S.arSl>=5&&AR.sliceable()?', sliced open so the rooms show':''}${+S.arPull>0?', its floors lifted apart':''}, ${tone}.`};
if(typeof window!=='undefined')window.AR=AR;

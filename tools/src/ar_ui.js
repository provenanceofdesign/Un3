/* ===== Architecture on the art: one switch (Turn, Resize, Slice) says what a drag does. Turn is always the start.
   A drag only changes what is held, and is one step in History. Wheel and two fingers bring the building closer: here the camera is part of the piece.
   Everything a drag can do has a slider too (ar_rows.js). ===== */
const ARUI=(()=>{const B=document.body,D=document,cvE=()=>D.getElementById('cv'),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rad=a=>a*Math.PI/180,to=(v,s)=>+(Math.round(v/s)*s).toFixed(4),wrap=a=>((a+180)%360+360)%360-180;
 let mode='turn',g=null,skip=0,wT=0,P=new Map(),pin=null,lab='';
 const on=()=>S.kind==='arch'&&!S.drift&&!(window.UWWS&&UWWS.picking&&UWWS.picking())&&!B.classList.contains('album-open')&&!uwCovered(),rect=()=>cvE().getBoundingClientRect();
 const onArt=e=>{const t=e.target,c=cvE();if(!c||!t||!t.closest||t.closest('button,a,input,[role=button],.sm,.bench'))return false;const r=rect();return(t===c||t.contains(c)||!!t.closest('.stage'))&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};
 /* ---- the picture's own space ---- */
 const cam=()=>AR.main&&AR.main.set&&AR.main.set.cam,M4=()=>AR.eng().M4;
 const scr=p=>{const a=M4().ap(cam().m,p),r=rect();return[(a[0]+1)/2*r.width,(1-a[1])/2*r.height]};
 const ray=(x,y)=>{const r=rect(),I=M4().inv(cam().m),n=[x/r.width*2-1,1-y/r.height*2],a=M4().ap(I,[...n,-1]),b=M4().ap(I,[...n,1]),d=[0,1,2].map(i=>b[i]-a[i]),l=Math.hypot(...d);return{o:a.slice(0,3),d:d.map(v=>v/l)}};
 const box=()=>{const m=AR.mesh(),b={lo:m.bb.lo.slice(),hi:m.bb.hi.slice()},s=AR.main&&AR.main.set;if(s&&s.pull)b.hi[2]+=s.pull*Math.max(0,(s.levels||2)-1);return b};
 /* which side of the building is under the pointer, and where */
 function side(x,y){const r=ray(x,y),b=box();let t0=-1e9,t1=1e9,n=null;for(let k=0;k<3;k++){if(Math.abs(r.d[k])<1e-9){if(r.o[k]<b.lo[k]||r.o[k]>b.hi[k])return null;continue}let u=(b.lo[k]-r.o[k])/r.d[k],v=(b.hi[k]-r.o[k])/r.d[k],s=-1;if(u>v){[u,v]=[v,u];s=1}if(u>t0){t0=u;n=[0,0,0];n[k]=s}t1=Math.min(t1,v)}
  if(t0>t1||!n)return null;const q=r.o.map((v,i)=>v+r.d[i]*t0);if(!n[2]&&AR.digs()&&q[2]<b.lo[2]+Math.max(.9,(b.hi[2]-b.lo[2])*.13))n=[0,0,-1];return{q,n,b}}
 /* metres along n for a move on the screen, measured once when the drag starts */
 function grab(p,n){const o=scr(p),l=v=>{const q=scr(p.map((a,k)=>a+v[k]));return[q[0]-o[0],q[1]-o[1]]},v=l(n),big=Math.max(...[[1,0,0],[0,1,0],[0,0,1]].map(a=>Math.hypot(...l(a)))),[a,b]=Math.hypot(...v)<big*.3?[0,big*.7]:v;return(dx,dy)=>(dx*a+dy*b)/(a*a+b*b||1)}
 const planeAt=(x,y,z)=>{const r=ray(x,y);if(Math.abs(r.d[2])<.15)return null;const t=(z-r.o[2])/r.d[2];return[r.o[0]+r.d[0]*t,r.o[1]+r.d[1]*t]};
 /* ---- drags. Each gives back a move(dx, dy, x, y) that returns what to say ---- */
 const turn=()=>{const a=+AR.v('arAz'),e=+AR.v('arEl'),low=+AR.v('arLens')>0?2:0;return{move(dx,dy){S.arAz=wrap(a-dx*.35);S.arEl=cl(e+dy*.3,low,90);return''},end(){S.arAz=to(S.arAz,.5);S.arEl=to(S.arEl,.5)}}};
 const pan=()=>{const a=+AR.v('arPx'),b=+AR.v('arPy');return{move(dx,dy){const r=rect();S.arPx=cl(to(a+dx/r.width,.01),-.6,.6);S.arPy=cl(to(b-dy/r.height,.01),-.6,.6);return''}}};
 const keyOf=n=>n[2]>0?'arN':n[2]<0?'arB':n[0]?'arW':'arD',held=k=>k==='arB'?AR.digs():AR.has(AR.KEY[k])||!AR.grid()&&!AR.timber()&&k==='arD'&&AR.has('nx');
 const words=(k,v)=>k==='arB'?v?v+(v===1?' basement':' basements'):'Ground level':k==='arN'?v+(AR.grid()?v===1?' floor':' floors':v===1?' tier':' tiers'):v+(k==='arD'?' bays deep':AR.v('arF')==='arena'?' arches':' bays wide');
 function size(h){let k=keyOf(h.n);if(k==='arD'&&!AR.has('ny')&&AR.has('nx'))k='arW';if(k!=='arB'&&!AR.has(AR.KEY[k])){const t=turn();return{...t,move(dx,dy){t.move(dx,dy);return k==='arN'?'The height is part of this shape':'This side is part of the shape'}}}
  const ax=h.n[0]?0:h.n[1]?1:2,v0=k==='arB'?+S.arB||0:AR.size(k),lm=k==='arB'?[0,6]:AR.lim(k),sp=AR.spec(),span=h.b.hi[ax]-h.b.lo[ax],per=ax===2?AR.grid()?sp.sh||3.6:k==='arN'?Math.max(2.5,span/Math.max(1,v0)):3.6:AR.grid()?sp.bay||3.4:Math.max(.5,span/v0*.7),u=grab(h.q,h.n),f0=AR.main.set.frameBox,was=S[k];
  const z0={lo:f0.lo.slice(),hi:f0.hi.slice()};AR.hold=z0;
  return{n:h.n,k,move(dx,dy){const v=cl(Math.round(v0+u(dx,dy)/per),...lm);if(v!==(k==='arB'?+S.arB||0:AR.size(k))){const o=S[k];S[k]=v;let m;try{m=AR.mesh(true)}catch(e){S[k]=o;return'As big as this device can draw'}
     /* the other side stays where it is on the screen */if(ax<2){const far=h.n[ax]>0?'lo':'hi',d=m.bb[far][ax]-h.b[far][ax],q={lo:z0.lo.slice(),hi:z0.hi.slice()};q.lo[ax]+=d;q.hi[ax]+=d;AR.hold=q}}
    return words(k,v)},end(){if(S[k]===v0&&was==null)S[k]=was;settle()},back(){settle()}}}
 /* the camera comes back to the middle when a side is let go */
 function settle(){const a=AR.hold;if(!a)return;let b;try{{const m=AR.mesh(),f=m.look.box||m.bb;b={lo:f.lo.slice(),hi:f.hi.slice()};if(+S.arPull>0)b.hi[2]+=S.arPull*Math.max(0,((m.look||{}).levels||2)-1)}}catch(_){}if(!b||matchMedia('(prefers-reduced-motion:reduce)').matches){AR.hold=null;req();return}const t0=performance.now(),go=()=>{if(g||S.kind!=='arch'){AR.hold=null;req();return}const t=Math.min(1,(performance.now()-t0)/260),e=1-(1-t)**3;if(t>=1){AR.hold=null;req();return}AR.hold={lo:a.lo.map((v,i)=>v+(b.lo[i]-v)*e),hi:a.hi.map((v,i)=>v+(b.hi[i]-v)*e)};req();requestAnimationFrame(go)};requestAnimationFrame(go)}
 function slice(h){if(!AR.sliceable()){const t=turn();return{...t,move(dx,dy){t.move(dx,dy);return'This one is solid inside'}}}
  const b=h.b,c=[0,1].map(i=>(b.lo[i]+b.hi[i])/2),hw=[0,1].map(i=>(b.hi[i]-b.lo[i])/2),ang=p=>Math.atan2(p[1]-c[1],p[0]-c[0])*180/Math.PI,far=a=>1/Math.max(Math.abs(Math.cos(rad(a)))/hw[0],Math.abs(Math.sin(rad(a)))/hw[1]),a0=ang(h.q),open=+AR.v('arSl')>=5,o0=open?+S.arSl:0,d0=wrap(a0-AR.v('arSlA')),say=()=>+S.arSl<5?'Closed':'Open '+S.arSl+'°, '+Math.round(S.arSlD*100)+'% deep';
  const was=[S.arSl,S.arSlA,S.arSlD];
  /* an edge of the cut makes it wider; the cut itself moves round and in or out; anywhere else starts a cut there */
  if(open&&Math.abs(Math.abs(d0)-o0/2)<9&&o0<150)return{n:'cut',move(dx,dy,x,y){const p=planeAt(x,y,h.q[2]),a=p?ang(p):a0+dx*.25;S.arSl=cl(to(2*Math.abs(wrap(a-S.arSlA)),5),5,170);return say()}};
  if(open&&Math.abs(d0)<o0/2){const A=+S.arSlA,D0=+S.arSlD,r0=Math.hypot(h.q[0]-c[0],h.q[1]-c[1]),u=grab(h.q,[Math.cos(rad(a0)),Math.sin(rad(a0)),0]);return{n:'cut',move(dx,dy,x,y){const p=planeAt(x,y,h.q[2]);let a=A,out;if(p){const r=Math.hypot(p[0]-c[0],p[1]-c[1]);if(r>1)a=A+wrap(ang(p)-a0);out=r-r0}else{a=A+dx*.35;out=u(0,dy)}S.arSlA=to(wrap(a),5);const d=D0-out/(2*far(S.arSlA));if(d<.04){S.arSl=0;return'Closed'}S.arSl=o0;S.arSlD=cl(to(d,.02),.06,.94);return say()}}}
  const A=to(a0,5),u=grab(h.q,[Math.cos(rad(a0)),Math.sin(rad(a0)),0]),w=o0||85;return{n:'cut',move(dx,dy){const d=-u(dx,dy)/(2*far(A));if(d<.05){[S.arSl,S.arSlA,S.arSlD]=was;return open?'':'Push in to slice'}S.arSl=w;S.arSlA=A;S.arSlD=cl(to(d,.02),.06,.94);return say()}}}
 /* ---- what is being held, shown on the art ---- */
 const lay=D.createElement('div');lay.className='arL';lay.innerHTML='<svg aria-hidden="true"><path class="k"/><path class="w"/></svg><b role="status"></b>';lay.hidden=true;B.appendChild(lay);
 function mark(n,t,x,y){const r=rect(),sv=lay.firstChild,b=lay.lastChild;if(!n&&!t){lay.hidden=true;return}lay.hidden=false;Object.assign(lay.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});let d='';
  if(Array.isArray(n)&&cam())try{const q=box(),k=n.findIndex(Boolean),s=n[k]>0?q.hi[k]:q.lo[k],[i,j]=[0,1,2].filter(a=>a!==k),pt=(u,v)=>{const p=[0,0,0];p[k]=s;p[i]=u;p[j]=v;return scr(p).map(v=>v.toFixed(1)).join(' ')};d='M'+[pt(q.lo[i],q.lo[j]),pt(q.hi[i],q.lo[j]),pt(q.hi[i],q.hi[j]),pt(q.lo[i],q.hi[j])].join('L')+'Z'}catch(_){}
  for(const p of sv.children)p.setAttribute('d',d);b.textContent=t||'';b.hidden=!t;if(t){const w=b.offsetWidth/2+8;b.style.left=cl(x,w,r.width-w)+'px';b.style.top=cl(y-46,10,r.height-40)+'px'}}
 const xy=e=>{const r=rect();return[e.clientX-r.left,e.clientY-r.top]};
 const start=(e,f)=>{const[x,y]=xy(e);g={...f,id:e.pointerId,x,y,cx:e.clientX,cy:e.clientY,was:JSON.stringify(Object.keys(ARD).map(k=>S[k])),pre:S.preset,mv:0}};
 const finish=back=>{if(!g)return;const q=g;g=null;window.UW_DRAFT=0;mark();if(!q.mv)return;if(back){const w=JSON.parse(q.was);Object.keys(ARD).forEach((k,i)=>{S[k]=w[i]});S.preset=q.pre;if(q.back)q.back();else AR.hold=null;req()}else{if(q.end)q.end();done()}skip=performance.now();try{__krRefresh()}catch(_){}};
 const done=()=>{S.preset='';try{save()}catch(_){}req();try{record()}catch(_){}try{__krRefresh()}catch(_){}};
 addEventListener('pointerdown',e=>{if(window.__uwPass||!on()||!onArt(e)||!cam())return;if(e.pointerType==='mouse'&&e.button>2)return;
  P.set(e.pointerId,[e.clientX,e.clientY]);e.stopImmediatePropagation();
  if(P.size>1){finish(!!g&&g.mv<12);const a=[...P.values()].slice(0,2);pin={d:Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]),m:[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2],z:+AR.v('arZoom'),p:[+AR.v('arPx'),+AR.v('arPy')],mv:0};return}
  const[x,y]=xy(e),h=e.button||mode==='turn'?null:side(x,y);start(e,e.button===2||e.shiftKey?pan():!h||e.button?turn():mode==='size'?size(h):slice(h))},true);
 const near=(k,cx,cy,z0,p0,m0)=>{const r=rect(),z=cl(to(z0*k,.02),.5,3),f=z/z0,u=(m0[0]-r.left)/r.width-.5,v=.5-(m0[1]-r.top)/r.height;S.arZoom=z;S.arPx=cl(to(u-(u-p0[0])*f+(cx-m0[0])/r.width,.01),-.6,.6);S.arPy=cl(to(v-(v-p0[1])*f-(cy-m0[1])/r.height,.01),-.6,.6)};
 addEventListener('pointermove',e=>{if(P.has(e.pointerId)){P.set(e.pointerId,[e.clientX,e.clientY]);e.stopImmediatePropagation();
   if(pin&&P.size>1){const a=[...P.values()].slice(0,2),d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]),m=[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2];if(!pin.mv&&Math.abs(d-pin.d)<5&&Math.hypot(m[0]-pin.m[0],m[1]-pin.m[1])<5)return;pin.mv=1;window.UW_DRAFT=1;near(d/Math.max(20,pin.d),m[0],m[1],pin.z,pin.p,pin.m);req();return}
   if(!g||g.id!==e.pointerId)return;const dx=e.clientX-g.cx,dy=e.clientY-g.cy;g.mv=Math.max(g.mv,Math.hypot(dx,dy));if(g.mv<4)return;window.UW_DRAFT=1;const[x,y]=xy(e);lab=g.move(dx,dy,x,y);S.preset='';mark(g.n,lab,x,y);req();rows();return}
  /* the side you would take hold of */
  if(e.pointerType!=='mouse'||e.buttons)return;const c=cvE();if(!c||S.kind!=='arch')return;if(!on()||!onArt(e)||!cam()){if(!lay.hidden)mark();return}if(mode==='turn'){c.style.cursor='grab';mark();return}const[x,y]=xy(e),h=side(x,y);c.style.cursor=h?'pointer':'grab';if(!h){mark();return}if(mode==='size'){const k=keyOf(h.n);held(k)?mark(h.n,words(k,k==='arB'?+S.arB||0:AR.size(k==='arD'&&!AR.has('ny')?'arW':k)),x,y):mark()}else mark(null,AR.sliceable()?+AR.v('arSl')<5?'Push in to slice':'':'This one is solid inside',x,y)},true);
 let rT=0;const rows=()=>{if(!rT)rT=setTimeout(()=>{rT=0;try{__krRefresh()}catch(_){}},120)};
 const up=e=>{if(!P.delete(e.pointerId))return;e.stopImmediatePropagation();if(pin){if(P.size<2){const m=pin.mv;pin=null;window.UW_DRAFT=0;if(m){skip=performance.now();done()}}return}if(g&&g.id===e.pointerId)finish(e.type==='pointercancel')};
 addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);addEventListener('blur',()=>{P.clear();pin=null;finish(true)});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&g){e.preventDefault();e.stopImmediatePropagation();finish(true)}},true);
 for(const t of ['touchstart','touchmove'])addEventListener(t,e=>{if(P.size&&S.kind==='arch'){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()}},{capture:true,passive:false});
 addEventListener('click',e=>{if(skip&&performance.now()-skip<400&&onArt(e)){skip=0;e.stopPropagation();e.preventDefault()}},true);
 addEventListener('contextmenu',e=>{if(S.kind==='arch'&&onArt(e))e.preventDefault()},true);
 /* small steps of a trackpad add up: one turn of the wheel counts from where it began, and is one step in History */
 let wB=null;addEventListener('wheel',e=>{if(!on()||!onArt(e)||!cam())return;e.preventDefault();e.stopImmediatePropagation();window.UW_DRAFT=1;if(!wB)wB={k:1,z:+AR.v('arZoom'),p:[+AR.v('arPx'),+AR.v('arPy')],m:[e.clientX,e.clientY]};wB.k=cl(wB.k*Math.exp(-e.deltaY*(e.deltaMode?20:1)*(e.ctrlKey?.008:.0013)),.5/wB.z,3/wB.z);near(wB.k,...wB.m,wB.z,wB.p,wB.m);req();rows();clearTimeout(wT);wT=setTimeout(()=>{wB=null;window.UW_DRAFT=0;done()},320)},{passive:false,capture:true});
 /* ---- the switch ---- */
 const IC={turn:'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',size:'<path d="M15 3h6v6"/><path d="m21 3-7 7"/><path d="m3 21 7-7"/><path d="M9 21H3v-6"/>',slice:'<path d="M21 12a9 9 0 1 1-9-9v9z"/><path d="M16 3.5A9 9 0 0 1 20.5 8H16z"/>'},NMS={turn:'Turn',size:'Resize',slice:'Slice'};
 const pill=D.createElement('div');pill.className='arPill';pill.setAttribute('role','group');pill.setAttribute('aria-label','What a drag on the building does');pill.hidden=true;
 for(const k in NMS){const b=D.createElement('button');b.type='button';b.dataset.m=k;b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg><span>${NMS[k]}</span>`;b.onclick=e=>{e.stopPropagation();mode=k;sync()};pill.append(b)}
 function sync(){const c=cvE(),host=c&&(c.closest('#frame,figure')||c.parentNode),vis=S.kind==='arch'&&on()&&!!c.offsetWidth&&!D.querySelector('.smPick:not([hidden])');if(S.kind!=='arch'&&mode!=='turn')mode='turn';if(pill.hidden!==!vis)pill.hidden=!vis;if(!vis){if(!lay.hidden)mark();if(AR.hold&&!g&&S.kind!=='arch')AR.hold=null;if(c&&S.kind!=='arch'&&c.style.cursor==='grab')c.style.cursor='';return}
  if(pill.parentNode!==host)host.append(pill);const no=!AR.sliceable();for(const b of pill.children){const k=b.dataset.m,d=k==='slice'&&no;if(d&&mode==='slice')mode='turn';b.setAttribute('aria-pressed',k===mode);b.disabled=d;b.title=d?'This shape is solid inside':k==='turn'?'Drag to turn the building':k==='size'?'Drag a side to add or remove bays and floors':'Push into the building to cut a piece out'}
  const q=D.querySelector('.sigPill'),hr=host.getBoundingClientRect(),cr=c.getBoundingClientRect(),w=matchMedia('(max-width:820px)').matches;if(w){const hd=D.getElementById('smHead'),top=Math.max(cr.top,hr.top,hd?hd.getBoundingClientRect().bottom:0);pill.style.left=(Math.max(cr.left,0)+Math.min(cr.right,innerWidth))/2-hr.left-pill.offsetWidth/2+'px';pill.style.top=top-hr.top+10+'px'}else if(q){pill.style.left=(parseFloat(q.style.left)||12)+56+'px';pill.style.top=q.style.top}}
 setInterval(sync,300);
 return{sync,get mode(){return mode},set mode(m){mode=m;sync()},side,box,scr,cam,get held(){return g}}})();
if(typeof window!=='undefined')window.ARUI=ARUI;

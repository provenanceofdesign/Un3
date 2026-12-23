/* ===== Looking closer (v125, Rin 12-21: "two fingers navigate the view"). Zoom and pan move the view, never the artwork.
   Two fingers, a trackpad pinch or Ctrl + wheel zoom; when zoomed, a drag on empty art or a plain wheel moves around. Fit goes back.
   With the phone drawer open viewport.js does the same job, so this stands aside. ===== */
window.UWVIEW=(()=>{const D=document,cv=D.getElementById('cv'),st=D.getElementById('stage');if(!cv||!st)return{};
 let z=1,x=0,y=0,g=null,moved=false,stop=0;const P=new Map(),MAX=10;
 const fit=D.createElement('button');fit.type='button';fit.className='wsFit';fit.hidden=true;fit.title='Show the whole artwork';fit.onclick=e=>{e.stopPropagation();reset(true)};st.append(fit);
 const other=()=>!!(window.__uwVP&&__uwVP.state.geo&&D.body.classList.contains('shOpen'));
 const put=ease=>{const w=st.clientWidth,h=st.clientHeight;z=Math.min(MAX,Math.max(1,z));x=Math.min(0,Math.max(w*(1-z),x));y=Math.min(0,Math.max(h*(1-z),y));
  cv.style.transformOrigin='0 0';cv.style.transition=ease?'transform .22s cubic-bezier(.2,.8,.2,1)':'none';cv.style.transform=z>1.001?`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${z.toFixed(4)})`:'';fit.hidden=z<=1.001;fit.textContent='Fit · '+Math.round(z*100)+'%';for(const f of LS)f()};
 const reset=e=>{z=1;x=y=0;put(e)};
 const at=(px,py,k)=>{const r=st.getBoundingClientRect(),f=r.width/st.clientWidth||1,qx=(px-r.left)/f,qy=(py-r.top)/f,ax=(qx-x)/z,ay=(qy-y)/z;z=Math.min(MAX,Math.max(1,k));x=qx-ax*z;y=qy-ay*z};
 /* buttons do what the fingers do, around the middle */const by=k=>{const r=st.getBoundingClientRect();at(r.left+r.width/2,r.top+r.height/2,z*k);put(true)},LS=[];
 const on=e=>e.target===cv||e.target===st||e.target.closest&&e.target.closest('#stage')&&!e.target.closest('button,.uwsL,.uwcm .hit,.buHandles button');
 const mid=()=>{const a=[...P.values()];return a.length>1?{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}:{x:a[0].x,y:a[0].y,d:0}};
 const start=()=>{g=P.size?{...mid(),z,vx:x,vy:y,n:P.size}:null};
 addEventListener('pointerdown',e=>{if(other()||!on(e)||e.button>0)return;if(e.pointerType==='mouse'&&z<=1)return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size===1)moved=false;start()},true);
 addEventListener('pointermove',e=>{if(!P.has(e.pointerId)||!g)return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});const m=mid();if(!moved){if(Math.hypot(m.x-g.x,m.y-g.y)<5&&Math.abs(m.d-g.d)<5)return;moved=true}
  if(g.n>1&&g.d>10){z=g.z;x=g.vx;y=g.vy;at(g.x,g.y,g.z*m.d/g.d);x+=m.x-g.x;y+=m.y-g.y}else if(z>1){x=g.vx+m.x-g.x;y=g.vy+m.y-g.y}put()},true);
 const up=e=>{if(!P.delete(e.pointerId))return;if(moved)stop=performance.now();if(P.size)start();else g=null};
 addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
 addEventListener('click',e=>{if(performance.now()-stop<350&&on(e)){e.stopPropagation();e.preventDefault()}},true);
 addEventListener('wheel',e=>{if(other()||!on(e))return;if(e.ctrlKey||e.metaKey){e.preventDefault();at(e.clientX,e.clientY,z*Math.exp(-e.deltaY*(e.deltaMode?.05:.01)));put()}else if(z>1){e.preventDefault();x-=e.deltaX;y-=e.deltaY;put()}},{passive:false,capture:true});
 /* a different shape of canvas or another medium starts from the whole picture */
 new ResizeObserver(()=>reset()).observe(st);new MutationObserver(()=>{if(z>1)reset()}).observe(D.body,{attributes:true,attributeFilter:['data-kind']});
 return{reset,by,on:f=>LS.push(f),get z(){return z}}})();

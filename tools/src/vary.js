/* ===== Small pictures of "what if" (v127): the drawer's previews. One queue for all of them.
   A preview is the real renderer at the real frame size, drawn small: same composition, fewer pixels. It never touches the settings, the seed, History or storage:
   the state is swapped in, drawn and swapped back inside one task.
   Order: what you can see first, then outward. Anything you no longer need is dropped before it starts. The queue waits while a hand is on a control. ===== */
window.__VARY=(()=>{const copy=v=>JSON.parse(JSON.stringify(v)),jobs=[],cache=new Map(),st={drawn:0,hits:0,dropped:0,ms:[]};let bytes=0,run=0;const MAX=24e6;
 const ch=new MessageChannel();let next=null;ch.port1.onmessage=()=>{const f=next;next=null;f&&f()};
 /* one task per picture, so taps and drags are answered in between */
 const later=()=>{next=step;ch.port2.postMessage(0)};
 const busy=()=>window.UW_SCRUB||window.UW_DRAFT||(navigator.scheduling&&navigator.scheduling.isInputPending&&navigator.scheduling.isInputPending());
 const frame=()=>[W||1100,H||730];
 const key=o=>JSON.stringify([o.state,o.W,o.H,o.w]);
 function draw1(o){const keep=S,g0=G,t0=T,d0=window.UW_DRAFT,p0=PAL.__w,e0=PAL.__e,fl=typeof FM!=='undefined'?FM.last:null,c=document.createElement('canvas'),k=o.w/o.W;c.width=Math.round(o.w);c.height=Math.max(1,Math.round(o.H*k));
  try{S=copy(o.state);window.UW_DRAFT=0;window.UW_CPU=1;if(S.palette==='__w')try{pwBuild()}catch(_){}G=compute(o.W,o.H,S.drift?t0:0);if(typeof FM!=='undefined')FM.pv=k;draw(c.getContext('2d'),o.W,o.H,k)}
  catch(e){console.warn('preview',e)}
  finally{window.UW_CPU=0;S=keep;G=g0;T=t0;window.UW_DRAFT=d0;for(const [k,v] of [['__w',p0],['__e',e0]])if(v)PAL[k]=v;else delete PAL[k];if(typeof FM!=='undefined'){FM.pv=0;FM.last=fl}}return c}
 function put(k,c){cache.set(k,c);bytes+=c.width*c.height*4;while(bytes>MAX&&cache.size>1){const [k0,c0]=cache.entries().next().value;cache.delete(k0);bytes-=c0.width*c0.height*4}}
 function step(){if(!jobs.length){run=0;return}if(busy()){setTimeout(later,60);return}
  jobs.sort((a,b)=>a.p-b.p);const j=jobs.shift(),hit=cache.get(j.k);if(hit){st.hits++;j.f(hit);later();return}
  const t=performance.now(),c=draw1(j.o);st.ms.push([Math.round(performance.now()-t),j.o.state.kind]);if(st.ms.length>60)st.ms.shift();st.drawn++;put(j.k,c);j.f(c);later()}
 /* how much of a picture stands out from what is next to it, 0 to 1. Under .003 there is next to nothing to see: lines in the colour of the ground, light on a pale sky */
 const look=state=>{const [w,h]=frame(),c=draw1({state,W:w,H:h,w:220}),g=document.createElement('canvas');g.width=c.width;g.height=c.height;const x=g.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0);const n=c.width,m=c.height,d=x.getImageData(0,0,n,m).data;let k=0,t=0,px=0;const gw=24,gh=16,sig=new Float32Array(gw*gh);
  const far=(a,b)=>Math.abs(d[a]-d[b])>22||Math.abs(d[a+1]-d[b+1])>22||Math.abs(d[a+2]-d[b+2])>22;for(let j=0;j<m-4;j++)for(let i=0;i<n-4;i++){const a=(j*n+i)*4;t+=2;const q=(far(a,a+16)?1:0)+(far(a,a+n*16)?1:0);k+=q;if(q)sig[Math.floor(j/m*gh)*gw+Math.floor(i/n*gw)]+=q;px=(Math.imul(px,31)+d[a]*65793+d[a+1]*257+d[a+2])|0}return{seen:t?k/t:1,sig,px,
   /* inside a chart's panel: the share that stands well clear of the panel's own colour. Words and frame hardly count */
   get strong(){const x0=Math.floor(n*.12),x1=Math.floor(n*.95),y0=Math.floor(m*.12),y1=Math.floor(m*.9),H=new Map();let top=0,tk=0;for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const a=(j*n+i)*4,k=(d[a]>>3)<<10|(d[a+1]>>3)<<5|d[a+2]>>3,v=(H.get(k)||0)+1;H.set(k,v);if(v>top){top=v;tk=k}}const r=(tk>>10)*8+4,g=(tk>>5&31)*8+4,b=(tk&31)*8+4;let q=0;for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const a=(j*n+i)*4;if(Math.abs(d[a]-r)+Math.abs(d[a+1]-g)+Math.abs(d[a+2]-b)>130)q++}return q/((x1-x0)*(y1-y0))},
   /* the share of the picture that one flat colour covers, leaving out the ground: a stack of lines that has closed up into a blob */
   get blot(){let b=[-9,-9,-9];try{const h=parseInt(PALE().bg.slice(1),16);b=[h>>16,h>>8&255,h&255]}catch(_){}const H=new Map();let m=0;for(let a=0;a<d.length;a+=16){if(Math.abs(d[a]-b[0])+Math.abs(d[a+1]-b[1])+Math.abs(d[a+2]-b[2])<40)continue;const k=(d[a]>>4)<<8|(d[a+1]>>4)<<4|d[a+2]>>4,v=(H.get(k)||0)+1;H.set(k,v);if(v>m)m=v}return m/(d.length/16)}}};
 const seen=state=>look(state).seen;
 /* two looks with their marks in the same places, whatever their colours. Even textures all look alike this way, so they never count */
 const alike=(a,b)=>{const st=v=>{let s=0;for(const x of v)s+=x;s/=v.length;let q=0;for(const x of v)q+=(x-s)*(x-s);return[s,Math.sqrt(q)]},[ma,sa]=st(a),[mb,sb]=st(b);if(sa<ma*4||sb<mb*4)return false;let c=0;for(let i=0;i<a.length;i++)c+=(a[i]-ma)*(b[i]-mb);return c/(sa*sb)>.965};
 /* do two states draw the same picture? */
 const same=(a,b)=>{const [w,h]=frame(),px=state=>{const c=draw1({state,W:w,H:h,w:300}),g=document.createElement('canvas');g.width=c.width;g.height=c.height;const x=g.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0);return x.getImageData(0,0,c.width,c.height).data},A=px(a),B=px(b);for(let i=0;i<A.length;i++)if(Math.abs(A[i]-B[i])>3)return false;return true};
 return{st,frame,seen,look,alike,same,
  /* o: {state, w} ; p: smaller is sooner; group: dropped together */
  want(o,p,group,f){const [w,h]=frame();o={state:o.state,w:Math.round(o.w),W:w,H:h};const k=key(o),hit=cache.get(k);if(hit){cache.delete(k);cache.set(k,hit);st.hits++;f(hit);return true}jobs.push({o,k,p,g:group,f});if(!run){run=1;later()}return false},
  drop(group){for(let i=jobs.length;i--;)if(jobs[i].g===group){jobs.splice(i,1);st.dropped++}},
  idle:()=>!run,clear(){cache.clear();bytes=0},size:()=>[cache.size,bytes]}})();

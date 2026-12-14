/* ===== UWB: one blur for every engine (renderer '2026-12-13.diffuse', Rin approved 12-13).
   WebKit (iPhone, iPad, the Mac app) ignores ctx.filter, so blur(...) silently did nothing there while Chrome drew it.
   This blur never uses ctx.filter: it shrinks the image by halves (drawImage, 2x2 average) until the remaining
   radius is small, blurs that in JS with three box passes (a close Gaussian), and scales it back up.
   Radii are Gaussian standard deviations in the pixels of the canvas being blurred, like CSS blur(). Alpha is
   premultiplied while blurring, so transparent layers get no dark fringes. Same pixels in Chrome and WebKit to within
   rounding of the 2x reductions. */
window.UWB=(()=>{
 const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c};
 function boxes(sig){const n=3,wI=Math.floor(Math.sqrt(12*sig*sig/n+1));let wl=wI%2?wI:wI-1;if(wl<1)wl=1;const wu=wl+2,m=Math.round((12*sig*sig-n*wl*wl-4*n*wl-3*n)/(-4*wl-4));const o=[];for(let i=0;i<n;i++)o.push(((i<m?wl:wu)-1)/2);return o}
 /* box passes on premultiplied float values (colour*alpha, alpha*255), all four channels at once.
    Horizontal: sliding window along each row. Vertical: one running sum per column, rows visited in order (cache friendly).
    Edges are extended. */
 function passH(a,b,w,h,r){const iv=1/(2*r+1),r1=r+1;for(let y=0;y<h;y++){const o=y*w*4,L=o+(w-1)*4;let s0=a[o]*r1,s1=a[o+1]*r1,s2=a[o+2]*r1,s3=a[o+3]*r1;
   for(let i=1;i<=r;i++){const q=i<w?o+i*4:L;s0+=a[q];s1+=a[q+1];s2+=a[q+2];s3+=a[q+3]}
   for(let x=0,q=o;x<w;x++,q+=4){b[q]=s0*iv;b[q+1]=s1*iv;b[q+2]=s2*iv;b[q+3]=s3*iv;const ad=x+r1<w?o+(x+r1)*4:L,sb=x-r>0?o+(x-r)*4:o;
    s0+=a[ad]-a[sb];s1+=a[ad+1]-a[sb+1];s2+=a[ad+2]-a[sb+2];s3+=a[ad+3]-a[sb+3]}}}
 function passV(a,b,w,h,r){const iv=1/(2*r+1),r1=r+1,R=w*4,S=new Float32Array(R),Lr=(h-1)*R;for(let c=0;c<R;c++)S[c]=a[c]*r1;
   for(let i=1;i<=r;i++){const o=(i<h?i:h-1)*R;for(let c=0;c<R;c++)S[c]+=a[o+c]}
   for(let y=0;y<h;y++){const o=y*R,ad=y+r1<h?(y+r1)*R:Lr,sb=y-r>0?(y-r)*R:0;for(let c=0;c<R;c++){const v=S[c];b[o+c]=v*iv;S[c]=v+a[ad+c]-a[sb+c]}}}
 function blurData(d,w,h,sig){const N=w*h*4,a=new Float32Array(N),b=new Float32Array(N);
  for(let i=0;i<N;i+=4){const al=d[i+3];a[i]=d[i]*al;a[i+1]=d[i+1]*al;a[i+2]=d[i+2]*al;a[i+3]=al*255}
  for(const r of boxes(sig)){const R=Math.round(r);if(R<1)continue;passH(a,b,w,h,R);passV(b,a,w,h,R)}
  for(let i=0;i<N;i+=4){const A=a[i+3];if(A>=128){const k=255/A;d[i]=a[i]*k;d[i+1]=a[i+1]*k;d[i+2]=a[i+2]*k;d[i+3]=A/255}else{d[i]=d[i+1]=d[i+2]=0;d[i+3]=0}}}

 /* Gaussian on the GPU: pad by R with the edge pixels stretched outwards, then a horizontal and a vertical pass of 2R+1
    weighted copies (opaque sources only: used for Glow, which blurs the finished artwork). */
 function gpuGauss(src,w,h,s){const R=Math.max(1,Math.ceil(s*3)),wt=[];let t=0;for(let i=-R;i<=R;i++){const v=Math.exp(-i*i/(2*s*s));wt.push(v);t+=v}for(let i=0;i<wt.length;i++)wt[i]/=t;
  const P=mk(w+2*R,h+2*R),pq=P.getContext('2d');pq.imageSmoothingEnabled=false;pq.drawImage(src,0,0,w,h,R,R,w,h);
  pq.drawImage(src,0,0,w,1,R,0,w,R);pq.drawImage(src,0,h-1,w,1,R,h+R,w,R);pq.drawImage(P,R,0,1,h+2*R,0,0,R,h+2*R);pq.drawImage(P,w+R-1,0,1,h+2*R,w+R,0,R,h+2*R);
  /* running weighted average with source-over (alpha = this weight / weights so far): rounding errors stay unbiased,
     where adding small weighted copies with 'lighter' brightened the whole picture by ~5 levels. Needs an opaque source. */
  /* neighbouring taps are paired into one bilinear sample at their weighted offset: half the draws, half the rounding */
  const tp=[];for(let i=0;i<wt.length;i+=2){if(i+1<wt.length){const a=wt[i],b=wt[i+1];tp.push([a+b,i+b/(a+b)])}else tp.push([wt[i],i])}
  const ord=tp.map((v,i)=>i).sort((a,b)=>tp[a][0]-tp[b][0]);
  const pass=(S0,dw,dh,dx,dy)=>{const D=mk(dw,dh),q=D.getContext('2d');q.imageSmoothingEnabled=true;q.imageSmoothingQuality='low';let acc=0;for(const i of ord){const [v,off]=tp[i];acc+=v;q.globalAlpha=Math.min(1,v/acc);q.drawImage(S0,dx*off,dy*off,dw,dh,0,0,dw,dh)}return D};
  const A=pass(P,w,h+2*R,1,0),B=pass(A,w,h,0,1);
  return B}
 /* blur(src, sigma) -> new canvas, same size as src. opts.raw returns the reduced working canvas instead (draw it scaled up
    with smoothing: saves one full-size copy). opts.max caps the work canvas (pixels). */
 function blur(src,sig,opts){const W=src.width,H=src.height;if(!(sig>0.25)||!W||!H){const o=mk(W,H);o.getContext('2d').drawImage(src,0,0);return o}
  let cur=src,w=W,h=H,s=sig;const cap=opts&&opts.max||0;
  while((s>2.5||(cap&&w*h>cap))&&w>8&&h>8){const nw=Math.max(1,Math.round(w/2)),nh=Math.max(1,Math.round(h/2)),n=mk(nw,nh),q=n.getContext('2d');q.imageSmoothingEnabled=true;q.imageSmoothingQuality='low';q.drawImage(cur,0,0,w,h,0,0,nw,nh);
   /* halving with a 2x2 average adds about 0.5 px of blur at the new size: take it off the remaining radius */
   s=Math.sqrt(Math.max(0,(s/2)*(s/2)-0.25));cur=n;w=nw;h=nh}
  /* during a gesture (uwLive.on): no read-back. getImageData makes WebKit finish the whole frame on the GPU and copy it to
     the CPU, which was most of Glow's cost while dragging (Rin 12-14). Same reduction as below, then the same Gaussian done
     on the GPU as two passes of weighted shifted copies, with edges extended like the exact blur. Opt-in (opts.live):
     Glow only, whose source is the opaque finished frame. Within a few
     levels of 8-bit rounding of the exact result; the exact one is drawn again when the gesture ends (uwLive.ax). */
  if(s>0.25&&opts&&opts.live&&window.uwLive&&uwLive.on()){const o2=gpuGauss(cur,w,h,s);uwLive.ax=1;
   if(opts&&opts.raw||(w===W&&h===H))return o2;const o=mk(W,H),oq=o.getContext('2d');oq.imageSmoothingEnabled=true;oq.imageSmoothingQuality='low';oq.drawImage(o2,0,0,w,h,0,0,W,H);return o}
  let sm=cur;if(sm===src){sm=mk(w,h);sm.getContext('2d').drawImage(src,0,0)}
  const sq=sm.getContext('2d'),id=sq.getImageData(0,0,w,h);if(s>0.25)blurData(id.data,w,h,s);sq.putImageData(id,0,0);
  if(opts&&opts.raw||(w===W&&h===H))return sm;const o=mk(W,H),oq=o.getContext('2d');oq.imageSmoothingEnabled=true;oq.imageSmoothingQuality='low';oq.drawImage(sm,0,0,w,h,0,0,W,H);return o}
 /* draw src blurred at (dx,dy[,dw,dh]) (sigma in src pixels); the reduced canvas is scaled up straight onto x */
 function img(x,src,sig,dx,dy,dw,dh){const b=API.blur(src,sig,{raw:1}),sm=x.imageSmoothingEnabled;x.imageSmoothingEnabled=true;
  x.drawImage(b,0,0,b.width,b.height,dx||0,dy||0,dw==null?src.width:dw,dh==null?src.height:dh);x.imageSmoothingEnabled=sm}
 /* paint(x, sigma, fn[, box]): what fn draws is blurred as a layer, then composited onto x with x's composite mode and clip.
    sigma is in device pixels of x's canvas. box = [x0,y0,x1,y1] in device pixels limits the layer (faster for small marks).
    fn receives a context with x's transform, alpha and common styles; it must draw on that context. */
 const ST=['fillStyle','strokeStyle','lineWidth','lineCap','lineJoin','miterLimit','font','textAlign','textBaseline','globalAlpha','imageSmoothingEnabled'];
 function paint(x,sig,fn,box){const cw=x.canvas.width,ch=x.canvas.height,pad=Math.ceil(sig*3)+2;let bx0=0,by0=0,bx1=cw,by1=ch;
  if(box){bx0=Math.max(0,Math.floor(box[0])-pad);by0=Math.max(0,Math.floor(box[1])-pad);bx1=Math.min(cw,Math.ceil(box[2])+pad);by1=Math.min(ch,Math.ceil(box[3])+pad);if(bx1<=bx0||by1<=by0)return}
  const L=mk(bx1-bx0,by1-by0),q=L.getContext('2d');for(const k of ST)try{q[k]=x[k]}catch(_){}const t=x.getTransform();q.setTransform(t.a,t.b,t.c,t.d,t.e-bx0,t.f-by0);
  fn(q);const b=API.blur(L,sig,{raw:1});x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.imageSmoothingEnabled=true;x.drawImage(b,0,0,b.width,b.height,bx0,by0,L.width,L.height);x.restore()}
 /* device-pixel box of a user-space rectangle under x's current transform */
 function dbox(x,x0,y0,x1,y1){const t=x.getTransform(),P=[[x0,y0],[x1,y0],[x0,y1],[x1,y1]].map(([u,v])=>[t.a*u+t.c*v+t.e,t.b*u+t.d*v+t.f]);return[Math.min(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[0])),Math.max(...P.map(p=>p[1]))]}
 /* artwork-relative scale for radii that were tuned in CSS px: 1 at a 700x525 artwork (the size they were tuned at), grows with the artwork */
 const rel=(w,h)=>Math.sqrt(Math.max(1,w*h))/606;
 const API={blur,img,paint,dbox,rel,boxes,blurData};return API})();

function uwScrubOff(){document.body.classList.remove('uw-scrub');document.querySelectorAll('.uw-act').forEach(e=>e.classList.remove('uw-act'))}
/* ===== Ruler v2 (Rin 12-12 2:36 AM): the ruler scrubs under a fixed needle; hard end caps; thin full-range bar with a position dot;
   the default gets a long tick and an always-visible label (double-tap resets to it); tap the value to type an exact number.
   One state: ruler, value and tags all show the same quantized value; history records once, on release. ===== */
function uwDefOf(inp){if(inp.dataset.def!=null&&inp.dataset.def!=='')return +inp.dataset.def;const k=inp.dataset.key||inp.id;if(!k)return null;
 try{const p=k.split('.');let v;if(p.length===1)v=DV[k];else if(p[0]==='fmM')v=((FM.MD||{})[p[1]]||{})[p[2]];return typeof v==='number'&&isFinite(v)?v:null}catch(_){return null}}
function uwNum(s){const m=String(s).replace(/−/g,'-').match(/-?\d+(?:[.,]\d+)?/);return m?+m[0].replace(',','.'):NaN}
function makeTuner(inp,fmtv){const t=document.createElement('div');t.className='tuner';t.tabIndex=0;t.setAttribute('role','slider');
 const G=inp.closest('.grp');let L=inp.previousElementSibling;if(!L||!L.classList.contains('lbl'))L=(inp.id&&G&&G.querySelector('label.lbl[for="'+inp.id+'"]'))||null;
 t.setAttribute('aria-label',(L&&(L.querySelector('.lt,span')||L).textContent.trim())||inp.id);
 const cv2=document.createElement('canvas'),nd=document.createElement('i');nd.className='needle';t._fmt=fmtv;t.append(cv2,nd);inp.after(t);inp.classList.add('tunsrc');
 const stp=+inp.step||((+inp.max-+inp.min)/100);let mn=+inp.min,mx=+inp.max,span=mx-mn,vel=0,raf=0,drag=null,cur=+inp.value,lastTap=0;
 const Q=v=>{v=Math.min(mx,Math.max(mn,v));return +(Math.round((v-mn)/stp)*stp+mn).toFixed(6)};
 const ppr=()=>Math.max(t.clientWidth*1.7,320);
 const def=()=>{const d=uwDefOf(inp);return d!=null&&d>=mn-1e-9&&d<=mx+1e-9?d:null};
 const set=(v,emit)=>{v=Math.min(mx,Math.max(mn,v));cur=v;const q=Q(v);if(emit&&+inp.value!==q){inp.value=q;inp.dispatchEvent(new Event('input',{bubbles:true}))}draw()};
 const begin=()=>{window.UW_SCRUB=1};const moving=()=>{if(!window.UW_DRAFT){if(window.uwGest)uwGest('Preview quality until you let go');const G=inp.closest('.grp');if(G)G.classList.add('uw-act');document.body.classList.add('uw-scrub')}window.UW_DRAFT=1};
 const finish=()=>{if(window.uwGest)uwGest('');window.UW_SCRUB=0;window.UW_DRAFT=0;uwScrubOff();if(window.uwGest)uwGest('');cur=+inp.value;draw();try{req()}catch(_){}try{record()}catch(_){}};
 let bands;
 /* Default slider (Default UI, all sizes): track + thumb at the value, min/max under the ends; drag or tap sets the value directly */
 const DS=()=>{const c=document.body.classList;return c.contains('dfW')||c.contains('dfUI')},HY=()=>document.body.classList.contains('loH'),PD=()=>HY()?6:10,vAt=px=>{const r=t.getBoundingClientRect(),pad=PD();return mn+Math.min(1,Math.max(0,(px-r.left-pad)/Math.max(1,r.width-2*pad)))*span};
 /* 12-14 motion system (Rin approved): grab the thumb = relative 1:1 drag; touch the track elsewhere = the thumb glides there (220 ms) and then
    follows; stepped values: the thumb moves continuously and settles onto the step when you let go. Reduce Motion = no glide/settle. */
 let gl=null,sn=null;const RMo=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,EZ=window.uwBez?uwBez(.32,.72,0,1):(q=>1-Math.pow(1-q,3));
 const thumbPx=()=>{const r=t.getBoundingClientRect(),pad=PD();return r.left+pad+(r.width-2*pad)*Math.min(1,Math.max(0,(cur-mn)/span))};
 const glide=(to,done)=>{if(sn){cancelAnimationFrame(sn.id);sn=null}if(RMo()){set(to,true);done&&done();return}const from=cur,t0=performance.now();gl={to,done};
  const f=()=>{if(!gl)return;const p=Math.min(1,(performance.now()-t0)/220);set(from+(gl.to-from)*EZ(p),true);if(p<1)gl.id=requestAnimationFrame(f);else{const d=gl.done;gl=null;draw();d&&d()}};gl.id=requestAnimationFrame(f)};
 const settleDS=()=>{const q=Q(cur);if(RMo()||Math.abs(q-cur)<span/2000||span/stp>60){finish();return}const from=cur,t0=performance.now();sn={};
  const f=()=>{if(!sn)return;const p=Math.min(1,(performance.now()-t0)/180);cur=from+(q-from)*EZ(p);draw();if(p<1)sn.id=requestAnimationFrame(f);else{sn=null;finish()}};sn.id=requestAnimationFrame(f)};
 const dsGrab=px=>{if(Math.abs(px-thumbPx())<=22){drag.off=cur-vAt(px)}else{drag.off=0;glide(vAt(px))}};
 function draw(){const w=t.clientWidth,h=t.clientHeight;if(!w)return;const d=Math.min(3,devicePixelRatio||1);if(cv2.width!==Math.round(w*d)){cv2.width=Math.round(w*d);cv2.height=Math.round(h*d)}const x=cv2.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);
  const cs=getComputedStyle(t),ink=cs.color,TK='#5c5c58',P=ppr(),v=Q(drag||raf?cur:+inp.value),cx=w/2,X=val=>cx+(val-v)/span*P,FF=cs.fontFamily;
  if(DS()&&HY()){const bs=getComputedStyle(document.body),tok=(n,f)=>(bs.getPropertyValue(n)||'').trim()||f,PRI=tok('--df-pri','#111'),TKC=tok('--hy-tick','#8c8c8c'),y=h-6,f=Math.min(1,Math.max(0,((drag||gl||sn?cur:v)-mn)/span)),xw=w-12,tx=6+xw*f,at=q=>6+xw*(q-mn)/span,both=mn<0&&mx>0&&Math.abs(mn+mx)<span*.01;
   const ok=r=>{const p=Math.pow(10,Math.floor(Math.log10(r)));for(const m of [1,2,5,10])if(m*p>=r*.999)return m*p;return 10*p},dv=Math.max(stp>=1?stp:0,ok(span*6.5/w)),mj=dv*(Math.round(dv/Math.pow(10,Math.floor(Math.log10(dv)+1e-9)))===2?5:stp>=1&&span/dv<=12?1:5),big=h>=38?14:12;
   x.globalAlpha=1;x.fillStyle=TKC;x.fillRect(5,y,w-10,1);for(let k=Math.ceil(mn/dv-1e-9);k*dv<=mx+1e-9;k++){const M=Math.abs(k*dv/mj-Math.round(k*dv/mj))<1e-6,l=M?big:Math.round(big*.5);x.globalAlpha=M?1:.62;x.fillRect(Math.round(at(k*dv)-.5),y-l,1,l)}x.globalAlpha=1;for(const e of [5,w-6])x.fillRect(e,y-big,1,big);
   x.fillStyle=PRI;const z=both?at(0):5,a=Math.min(z,tx),l=Math.abs(tx-z);if(l>.5)x.fillRect(a,y-2,l,4);const nw=drag?3:2;x.fillRect(Math.round(tx-nw/2),y-big-6,nw,big+8);x.beginPath();x.moveTo(tx-5,y-big-9);x.lineTo(tx+5,y-big-9);x.lineTo(tx,y-big-2);x.fill();
   const dd=def();if(dd!=null&&Math.abs(dd-v)>stp*.6){const dx=at(dd);x.fillStyle=TKC;x.beginPath();x.moveTo(dx-3.5,h);x.lineTo(dx+3.5,h);x.lineTo(dx,h-4);x.fill()}
   t.setAttribute('aria-valuemin',mn);t.setAttribute('aria-valuemax',mx);t.setAttribute('aria-valuenow',inp.value);t.setAttribute('aria-valuetext',fmtv(+inp.value));return}
  if(DS()){const bs=getComputedStyle(document.body),tok=(n,f)=>(bs.getPropertyValue(n)||'').trim()||f,PRI=tok('--df-pri','#171717'),SEC=tok('--df-sec','#606060'),TR=tok('--df-ctrl','#E8E8EA'),BG=tok('--df-bg','#fff'),cp=h<48,R=cp?(h<36?7:9):10,pad=10,ty=cp?h/2:14,f=Math.min(1,Math.max(0,(((drag||gl||sn)?cur:v)-mn)/span)),tx=pad+(w-2*pad)*f;/* track runs edge to edge (aligned with the tile inset); the thumb stays inside */
   x.globalAlpha=1;x.fillStyle=TR;x.beginPath();x.roundRect?x.roundRect(0,ty-2,w,4,2):x.rect(0,ty-2,w,4);x.fill();x.fillStyle=PRI;x.beginPath();{/* a setting that goes both ways fills from its zero, not from the left end */const z=cp&&Math.abs(mn+mx)<span*.01?pad+(w-2*pad)*-mn/span:0,a=Math.min(z,tx),l=Math.abs(tx-z);x.roundRect?x.roundRect(a,ty-2,l,4,2):x.rect(a,ty-2,l,4)}x.fill();
   x.fillStyle=BG;x.beginPath();x.arc(tx,ty,R,0,7);x.fill();x.strokeStyle=PRI;x.lineWidth=cp?1.75:2;x.beginPath();x.arc(tx,ty,R,0,7);x.stroke();/* v125 property line: label left, value right, so the ends are not written under the track */if(cp){const dd=def();if(dd!=null&&Math.abs(dd-v)>stp*.6){x.fillStyle=SEC;x.globalAlpha=.55;const dx=pad+(w-2*pad)*(dd-mn)/span;x.beginPath();x.arc(dx,ty+8,1.5,0,7);x.fill();x.globalAlpha=1}t.setAttribute('aria-valuemin',mn);t.setAttribute('aria-valuemax',mx);t.setAttribute('aria-valuenow',inp.value);t.setAttribute('aria-valuetext',fmtv(+inp.value));return}
   x.font=`400 13px ${FF}`;x.fillStyle=SEC;x.textBaseline='alphabetic';x.textAlign='left';const W_=q=>{q=String(q);const m=q.match(/\b(tall|wide|narrow|short|low|high|soft|sharp)\s*$/i);if(m)return m[1][0].toUpperCase()+m[1].slice(1).toLowerCase();return q.replace(/\s*\([^)]*\)\s*$/,'')};x.fillText(inp.dataset.lo||W_(fmtv(+(+mn).toFixed(4))),0,h-3);x.textAlign='right';x.fillText(inp.dataset.hi||W_(fmtv(+(+mx).toFixed(4))),w,h-3);
   t.setAttribute('aria-valuenow',inp.value);t.setAttribute('aria-valuetext',fmtv(+inp.value));return}
  const intS=stp>=1&&span/stp<=40,_nice=r=>{const p=Math.pow(10,Math.floor(Math.log10(r)));for(const m of [1,2,5,10])if(m*p>=r*0.999)return m*p;return 10*p},dv=intS?stp:_nice(span/40),_v0=Math.ceil(mn/dv-1e-9)*dv,minorN=Math.floor((mx-_v0)/dv+1e-9);let _mj=Math.max(dv,_nice(span/10));if(Math.abs(_mj/dv-Math.round(_mj/dv))>1e-6)_mj=dv*Math.max(1,Math.round(_mj/dv));
  if(bands===undefined){bands=null;const B=[];for(let i=0;i<=160;i++){const vv=mn+span*i/160,s2=fmtv(+vv.toFixed(4));if(!B.length||B[B.length-1][2]!==s2)B.push([vv,vv,s2]);else B[B.length-1][1]=vv}if(B.length<8&&B.some(q=>!/\d/.test(q[2]))&&B.filter(q=>/\d/.test(q[2])).length<2){for(let i=0;i<B.length-1;i++){const m=(B[i][1]+B[i+1][0])/2;B[i][1]=m;B[i+1][0]=m}B[0][0]=mn;B[B.length-1][1]=mx;bands=B}}
  const base=h-1,LY=h-22,boxes=[];const place=(s,px,force,weight)=>{x.font=`${weight||500} 13px ${FF}`;const tw=x.measureText(s).width,a=px-tw/2,b=px+tw/2;if(!force){if(a<2||b>w-2||Math.abs(px-cx)<tw/2+10)return;if(boxes.some(q=>a<q[1]+8&&b>q[0]-8))return}boxes.push([a,b]);x.fillText(s,Math.min(w-2-tw/2,Math.max(2+tw/2,px)),LY)};
  x.textAlign='center';x.textBaseline='alphabetic';
  /* outside the range: a faint tint, no ticks */
  const p0=X(mn),p1=X(mx);x.fillStyle=ink;x.globalAlpha=.05;if(p0>0)x.fillRect(0,12,p0,h-12);if(p1<w)x.fillRect(p1,12,w-p1,h-12);
  /* default: long tick + label that never hides */
  const dd=bands?null:def();let dpx=null;if(dd!=null){dpx=X(dd);if(dpx>-40&&dpx<w+40){x.globalAlpha=1;x.fillStyle=ink;x.fillRect(Math.round(dpx)-1,h-19,2,19);x.globalAlpha=.9;{const ds=fmtv(+dd.toFixed(4));x.font=`650 13px ${FF}`;if(Math.abs(dpx-cx)>x.measureText(ds).width/2+8)place(ds,dpx,true,650)}}}
  if(!bands)for(let k=0;k<=minorN;k++){const val=_v0+k*dv,px=X(val);if(px<-20||px>w+20)continue;if(dpx!=null&&Math.abs(val-dd)<dv*1e-3)continue;const maj=Math.abs(val/_mj-Math.round(val/_mj))<1e-6;x.fillStyle=TK;x.globalAlpha=maj?1:.75;const th=maj?15:8;x.fillRect(Math.round(px)-(maj?1:.5),base-th,maj?2:1,th);
   if(maj){x.fillStyle=ink;x.globalAlpha=.75;place(fmtv(+val.toFixed(4)),px)}}
  if(bands)for(const [a0,a1,lab] of bands){const px0=X(a0),px1=X(a1),pm=(px0+px1)/2;if(px1<-60||px0>w+60)continue;if(a0>mn){x.fillStyle=TK;x.globalAlpha=1;x.fillRect(Math.round(px0)-1,base-18,2,18)}const on=v>=a0&&v<=a1;x.fillStyle=ink;x.globalAlpha=on?1:.75;x.font=`${on?650:500} 13px ${FF}`;const tw=x.measureText(lab).width,px=Math.min(Math.max(pm,px0+tw/2+6),px1-tw/2-6);x.fillText(lab,px,LY)}
  /* hard end caps */
  x.fillStyle=ink;x.globalAlpha=1;for(const pc of [p0,p1])if(pc>-4&&pc<w+4)x.fillRect(Math.round(pc)-1.5,h-19,3,19);
  x.globalAlpha=.3;x.fillRect(Math.max(0,p0),base,Math.min(w,p1)-Math.max(0,p0),1);
  /* full-range bar with position dot */
  const bx0=8,bx1=w-8,by=4,f=(v-mn)/span;x.globalAlpha=.22;x.fillRect(bx0,by-1,bx1-bx0,2);if(dd!=null){x.globalAlpha=.6;x.fillRect(Math.round(bx0+(bx1-bx0)*(dd-mn)/span)-.5,by-3,1,6)}x.globalAlpha=1;x.beginPath();x.arc(bx0+(bx1-bx0)*f,by,3.5,0,7);x.fill();
  x.globalAlpha=1;t.setAttribute('aria-valuenow',inp.value);t.setAttribute('aria-valuetext',fmtv(+inp.value))}
 inp._tun=()=>{if(+inp.min!==mn||+inp.max!==mx){mn=+inp.min;mx=+inp.max;span=mx-mn;bands=undefined}if(!drag&&!raf)cur=+inp.value;draw()};
 t.addEventListener('pointerdown',e=>{if(raf){cancelAnimationFrame(raf);raf=0;finish()}if(sn){cancelAnimationFrame(sn.id);sn=null}drag={x:e.clientX,y:e.clientY,v:cur,lt:performance.now(),lx:e.clientX,lock:e.pointerType==='mouse'?'h':'',id:e.pointerId};vel=0;begin();if(drag.lock){t.setPointerCapture(e.pointerId);t.classList.add('on');if(DS()){moving();dsGrab(e.clientX)}}});
 t.addEventListener('pointermove',e=>{if(!drag)return;if(!drag.lock){const ax=Math.abs(e.clientX-drag.x),ay=Math.abs(e.clientY-drag.y);if(ay>6&&ay>ax){drag=null;window.UW_SCRUB=0;window.UW_DRAFT=0;uwScrubOff();if(window.uwGest)uwGest('');return}if(ax<6)return;drag.lock='h';const x0=drag.x;drag.x=e.clientX;drag.lx=e.clientX;try{t.setPointerCapture(drag.id)}catch(_){}t.classList.add('on');if(DS()){moving();dsGrab(x0)}}const P=ppr(),now=performance.now(),dx=e.clientX-drag.lx;vel=.8*vel+.2*(dx/Math.max(1,now-drag.lt));drag.lx=e.clientX;drag.lt=now;if(Math.abs(e.clientX-drag.x)>2)moving();if(DS()){const tv=Math.min(mx,Math.max(mn,vAt(e.clientX)+(drag.off||0)));if(gl){gl.to=tv;return}set(tv,true);return}set(drag.v-(e.clientX-drag.x)/P*span,true)});
 const up=e=>{if(!drag)return;if(e.type==='pointercancel'){drag=null;t.classList.remove('on');finish();return}const moved=!!drag.lock&&Math.abs(e.clientX-drag.x)>3||drag.lock&&e.pointerType!=='mouse';drag=null;t.classList.remove('on');
  if(!moved){const now=performance.now(),dd=def();if(now-lastTap<340&&dd!=null){lastTap=0;set(dd,true);finish();return}lastTap=now;if(DS()){if(gl){gl.done=finish;return}glide(vAt(e.clientX),finish);return}window.UW_SCRUB=0;window.UW_DRAFT=0;uwScrubOff();if(window.uwGest)uwGest('');return}
  if(DS()){if(gl){gl.done=settleDS;return}settleDS();return}
  let v2=-vel*span/ppr()*16;const step=()=>{if(Math.abs(v2)<span/5000||cur<=mn||cur>=mx){raf=0;finish();return}set(cur+v2,true);v2*=.9;raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)};
 t.addEventListener('pointerup',up);t.addEventListener('pointercancel',up);
 t.addEventListener('dblclick',e=>{const dd=def();if(dd!=null){e.preventDefault();set(dd,true);finish()}});
 t.addEventListener('wheel',e=>{const hz=Math.abs(e.deltaX)>Math.abs(e.deltaY);if(!hz&&!e.shiftKey)return;e.preventDefault();set(cur+(hz?e.deltaX:e.deltaY)/ppr()*span,true);try{recordSoon(700)}catch(_){}},{passive:false});
 t.addEventListener('keydown',e=>{const k=e.key,m=e.shiftKey?10:1;let d=0;if(k==='ArrowRight'||k==='ArrowUp')d=stp*m;else if(k==='ArrowLeft'||k==='ArrowDown')d=-stp*m;else if(k==='Home'){set(mn,true);e.preventDefault();return}else if(k==='End'){set(mx,true);e.preventDefault();return}else if((k==='Backspace'||k==='Delete'||k==='0')&&def()!=null){e.preventDefault();set(def(),true);try{record()}catch(_){}return}else return;e.preventDefault();set(+inp.value+d,true);try{recordSoon(500)}catch(_){}});
 /* tap the value to type an exact number (only when the shown number maps linearly to the value) */
 const vb=L&&L.querySelector('b');
 if(vb&&!vb._ty){vb._ty=1;const fac=(()=>{const a=mn+span*.37,b=mn+span*.81,fa=uwNum(fmtv(+a.toFixed(4)))/a,fb=uwNum(fmtv(+b.toFixed(4)))/b;return isFinite(fa)&&isFinite(fb)&&fa&&Math.abs(fa-fb)/Math.abs(fa)<.03?fa:0})();
  if(fac){vb.classList.add('uwTyB');vb.setAttribute('role','button');vb.tabIndex=0;vb.title='Type a value';
   const open=e=>{e.preventDefault();e.stopPropagation();if(vb.hidden)return;const f=document.createElement('input');f.className='uwTy';f.type='text';f.setAttribute('inputmode','decimal');f.setAttribute('enterkeyhint','done');f.autocomplete='off';f.setAttribute('aria-label','Exact value');const n=uwNum(vb.textContent);f.value=isFinite(n)?String(n):'';const suf=vb.textContent.replace(/^[^\d−-]*-?[\d.,]+/,'').trim();f.placeholder=suf;if(vb.classList.contains('crVal')){f.classList.add('crVal');f.style.top=vb.style.top}vb.hidden=true;vb.after(f);f.focus();f.select();let done=0;
    const close=ok=>{if(done)return;done=1;const n2=uwNum(f.value);f.remove();vb.hidden=false;if(ok&&isFinite(n2)){set(n2/fac,true);cur=+inp.value;draw();try{record()}catch(_){}}};
    f.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='Enter'){ev.preventDefault();close(true)}else if(ev.key==='Escape'){ev.preventDefault();close(false)}});f.addEventListener('blur',()=>close(true));f.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation()})};
   vb.addEventListener('click',open);vb.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')open(e)})}}
 new ResizeObserver(draw).observe(t);draw()}

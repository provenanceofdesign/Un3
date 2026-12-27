/* ===== Motion: Movements + Timing (Round 2, 12-13). artwork = render(settings, t).
   Committed timing lives in S.mvs[kind] = {L:[movement], len, type, cover} (saved, undoable).
   Interface playback (playing, current time, preview speed) is never saved and never in history.
   Movement = {id, tg, sh, md:'around'|'between', a, lo, hi, r, o, on}. Targets come from a per-medium
   registry; a target that cannot act right now is kept dormant with its reason. No Movements = render untouched. */
const UWMV=(()=>{const D=document,B=D.body,TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,fr=x=>x-Math.floor(x);
 if(!KEEP.includes('mvs'))KEEP.push('mvs');DV.mvs=null;
 const KINDS=['formula','aurora','burst'];
 const supports=k=>KINDS.includes(k==null?S.kind:k);
 /* ---------- registry ---------- */
 const deg=v=>Math.round(v)+'°',f2=v=>(Math.abs(v)<10?v.toFixed(2):v.toFixed(1)).replace(/\.?0+$/,'')||'0',pc=v=>Math.round(v*100)+'%';
 const AU=[['Curtains','auRay','Ray height',.2,3,1,v=>v.toFixed(1)+'×'],['Curtains','auStr','Shimmer',0,1,.5,pc],['Curtains','auW','Curtain width',.4,3,1,v=>v.toFixed(2)+'×'],
  ['Stars','auStBr','Star brightness variation',0,.85,.6,pc],['Moon','auMPh','Moon phase',-1,1,.35,v=>Math.abs(v)<.03?'New':Math.abs(v)>.97?'Full':(v>0?'Waxing ':'Waning ')+pc(Math.abs(v))],
  ['Moon','auMSz','Moon size',.02,.2,.07,v=>pc(v/.2)],['Moon','auMHalo','Moon halo',0,1,.4,pc],['Clouds','auCldAmt','Cloud cover',0,1,.4,pc]];
 const BX=[['Cells','bxCell','Cell size',.2,3,1,pc],['Cells','bxAsp','Proportions',-2,2,0,f2],['Screen','bxAng','Grid angle',-90,90,0,deg],['Screen','bxBal','Midtone response',.2,3,1,f2],
  ['Screen','bxEmpty','Leave out faint cells',0,1,0,pc],['Form','bxFS','Form size',.2,2.5,1,pc],['Form','bxFR','Form rotation',-180,180,0,deg,360],['Plates','bxPlOff','Plates out of line',0,2,.3,v=>v.toFixed(2)+' cells'],['Plates','bxPlAng','Angle between plates',0,90,30,deg]];
 const auWhy=k=>/^auM/.test(k)&&S.auMoon!=='on'?'The moon is off':k==='auCldAmt'&&(S.auCld||'off')==='off'?'Clouds are off':null;
 const bxWhy=k=>{try{if(BU.legacy())return'This is an older Burst piece'}catch(_){}const v=BU.cfg();if(/^bxF/.test(k)&&(v.bxForm||'none')==='none')return'There is no form';if(/^bxPl/.test(k)&&(+v.bxPl||1)<2)return'Plates are off';return null};
 const BEH={drift:'Moves along on its own',breathe:'Swells and settles in a steady beat',swirl:'Sways back and forth'};
 const behOk=(k,kind)=>kind==='burst'?k==='drift':true;
 /* Drift that can close its loop: T-units for one full cycle (Formula: one full turn; Burst: the pattern repeats). 0 = never repeats */
 function behPer(kind){kind=kind||S.kind;if(kind==='formula')return TAU/(.004*6);if(kind==='burst'){try{const v=BU.cfg(),P=BU.pp(v),pt=v.bxPat;
   if(pt==='rays')return (TAU/Math.max(1,+P.rays||12))/.01/6;if(pt==='rings'||pt==='spiral')return 20/6;if(pt==='waves')return (Math.max(.004,+P.wavelength||.08)/.02)/6}catch(_){}}return 0}
 function behName(k,kind){const L=MOVEL[kind]||['Drift','Breathe','Swirl'];return L[['drift','breathe','swirl'].indexOf(k)]||MOVES[k]}
 function behDesc(k,kind){const n=behName(k,kind);return MOVET[n]||BEH[k]}
 /* target resolver: {id,n,g,lo,hi,base,set,fmt,cyc,beh,why} */
 function TG(id,kind){kind=kind||S.kind;if(!id)return null;const p=id.split(':');
  if(p[0]==='beh'){if(!behOk(p[1],kind))return null;return{id,beh:p[1],n:behName(p[1],kind),g:'Behaviours',why:null}}
  if(p[0]==='fm'&&kind==='formula'){const sys=p[1],k=p[2],Dd=FM.SYS[sys];if(!Dd||!Dd.P[k])return null;const q=Dd.P[k],cur=FM.cfg().fmSys;let base=+((FM.vals(sys,(S.fmP||{})[sys]).V[k]||{}).v);if(!isFinite(base))base=0;
   const ang=!!q.angle,w=Math.max(1,Math.abs(base));let why=cur!==sys?'Only for '+Dd.n:null;
   if(!why&&/^[Ap]\d+$/.test(k)){const N=+((FM.vals(sys,(S.fmP||{})[sys]).V.N||{}).v)||0;if(+k.slice(1)>N)why='Term '+k.slice(1)+' is not in use'}
   return{id,n:q.n,g:Dd.n,ang,chaos:(sys==='julia'&&/^c[ri]$/.test(k))||sys==='clifford',cyc:ang?TAU:0,lo:ang?base-TAU:Math.max(q.min,base-w),hi:ang?base+TAU:Math.min(q.max,base+w),base:()=>base,
    set:v=>{const o={...(S.fmP||{})};o[sys]={...(o[sys]||{}),[k]:String(Math.round(v*1e5)/1e5)};S.fmP=o},fmt:ang?v=>Math.round(v*180/Math.PI)+'°':f2,keys:['fmP'],why}}
  const T=kind==='aurora'&&p[0]==='au'?AU.find(r=>r[1]===p[1]):kind==='burst'&&p[0]==='bx'?BX.find(r=>r[1]===p[1]):null;if(!T)return null;
  const [g,k,n,lo,hi,df,fmt,cyc]=T;const base=()=>{const v=kind==='burst'?BU.cfg()[k]:S[k];return v==null||v===''||!isFinite(+v)?df:+v};
  return{id,n,g,lo,hi,base,set:v=>{S[k]=v},fmt,cyc:cyc||0,keys:[k],why:kind==='aurora'?auWhy(k):bxWhy(k)}}
 function targets(kind){kind=kind||S.kind;const out=[];
  for(const b of ['drift','breathe','swirl'])if(behOk(b,kind))out.push(TG('beh:'+b,kind));
  if(kind==='formula'){const v=FM.cfg(),s=v.fmSys,Dd=FM.SYS[s];for(const k in Dd.P){const q=Dd.P[k];if(q.freq||q.int||!(q.step<1))continue;const t=TG('fm:'+s+':'+k,kind);if(t&&!t.why)out.push(t)}}
  if(kind==='aurora')for(const r of AU){const t=TG('au:'+r[1],kind);if(!t.why)out.push(t)}
  if(kind==='burst'){let leg=false;try{leg=BU.legacy()}catch(_){}if(!leg)for(const r of BX){const t=TG('bx:'+r[1],kind);if(!t.why)out.push(t)}}
  return out.filter(Boolean)}
 /* ---------- shapes: g(p) in [-1,1]; around = base + a*g, between = lo + (hi-lo)*(g+1)/2 ---------- */
 const SH={sine:{n:'Sine',g:p=>Math.sin(TAU*p)},triangle:{n:'Triangle',g:p=>4*Math.abs(fr(p+.75)-.5)-1},rise:{n:'Rise',g:p=>2*fr(p)-1},
  steps:{n:'Steps',g:p=>[-1,-1/3,1/3,1][Math.min(3,Math.floor(fr(p)*4))]},steady:{n:'Steady',g:p=>2*p,cyc:1},
  wander:{n:'Wander',g:(p,h)=>{let s=0;for(let i=1;i<=3;i++)s+=Math.sin(TAU*(i*p+((h*(7+i*13))%1)))*[.62,.28,.14][i-1];return s/1.04}},
  settle:{n:'Settle',g:p=>{const f=fr(p);return Math.exp(-5*f)*Math.sin(TAU*3*f)*1.25}}};
 const SHK=Object.keys(SH);
 const hsh=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return((h>>>0)%10007)/10007};
 /* ---------- state ---------- */
 const M0={L:[],len:8,type:'loop',cover:0};
 const cur=k=>{const m=S.mvs&&S.mvs[k||S.kind];return m?{...M0,...m,L:(m.L||[]).slice()}:{...M0,L:[]}};
 const active=k=>{const m=S.mvs&&S.mvs[k||S.kind];return !!(m&&m.L&&m.L.some(x=>x.on!==false))&&supports(k)};
 function put(m,soft){const o={...(S.mvs||{})};o[S.kind]=JSON.parse(JSON.stringify(m));S.mvs=o;if(soft){window.UW_SCRUB=1;return}window.UW_SCRUB=0;try{save();record()}catch(_){}chk.dirty=1;schedChk()}
 /* ---------- evaluation ---------- */
 const P={q:localStorage.getItem('uwMvQ')||'smooth',slow:false,ms:0,playing:false,t:0,held:false,speed:+(localStorage.getItem('uwMvSpeed')||1)||1,last:0,raf:0,force:null};
 function uuAt(t,m){const u=t/Math.max(.5,m.len);switch(m.type){case'pingpong':{const q=fr(u/2)*2;return q<=1?q:2-q}case'once':return clamp(u,0,1);case'endless':return u;default:return fr(u)}}
 function valOf(mv,t,uu){const g=SH[mv.sh]||SH.sine,p=uu*(+mv.r||1)+(+mv.o||0),y=g.g(p,hsh(S.seed+'|'+mv.id));
  if(mv.md==='between'){const lo=+mv.lo,hi=+mv.hi;return g.cyc?lo+(hi-lo)*fr(p):lo+(hi-lo)*(clamp(y,-1,1)+1)/2}
  const b=t.base(),a=+mv.a||0;return g.cyc?b+(t.cyc||0)*p:b+a*y}
 /* apply movements at loop position uu; returns restore() */
 function apply(uu){const m=cur();const sv=[];const keep=(o,k)=>sv.push([o,k,Object.prototype.hasOwnProperty.call(o,k),o[k]]);
  let beh=null,legT=T,legPH=PH;
  for(const mv of m.L){if(mv.on===false)continue;const t=TG(mv.tg);if(!t||t.why)continue;
   if(t.beh){if(beh)continue;beh=[t.beh,mv];continue}
   let v=valOf(mv,t,uu);if(!t.cyc)v=clamp(v,Math.min(t.lo,t.hi),Math.max(t.lo,t.hi));for(const k of t.keys)keep(S,k);t.set(v)}
  if(beh){const [b,mv]=beh,a=clamp(+mv.a||.5,0,1),p=uu*(+mv.r||1)+(+mv.o||0);keep(S,'move');keep(S,'amt');keep(S,'drift');S.move=b;S.amt=a;
   if(b==='drift'){S.drift=true;const per=behPer();T=T+(per?per*p:.24*(.3+1.4*a)*p*Math.max(.5,m.len))}else{S.drift=false;PH=TAU*p/(S.kind==='aurora'&&b==='breathe'?1.3:1)}}
  return()=>{for(let i=sv.length-1;i>=0;i--){const [o,k,had,v]=sv[i];if(had)o[k]=v;else delete o[k]}T=legT;PH=legPH}}
 /* wrap the artwork draw: the main canvas shows the playhead, everything else (export, thumbs) the cover moment */
 const _draw=draw;draw=function(ctx,W_,H_,k){if(!active()||window.__mvOff)return _draw.apply(this,arguments);const m=cur();
  const uu=P.force!=null?P.force:(ctx&&ctx.canvas&&ctx.canvas.id==='cv'&&(P.playing||P.held))?uuAt(P.t,m):clamp(+m.cover||0,0,1);
  const r=apply(uu);try{return _draw.apply(this,arguments)}finally{r()}};
 /* ---------- playback ---------- */
 function frame(ts){P.raf=0;if(!P.playing)return;if(window.uwCovered&&uwCovered()){P.last=ts;P.raf=requestAnimationFrame(frame);return}const m=cur();const dt=P.last?Math.min(.25,(ts-P.last)/1000):0;P.last=ts;P.t+=dt*P.speed;
  if(m.type==='once'&&P.t>=m.len){P.t=m.len;P.playing=false}
  /* preview quality (interface only): Smooth draws Formula at preview density once full frames are too slow to play */
  const dr=S.kind==='formula'&&P.q!=='full'&&P.slow,t0=performance.now();if(dr)FM.draft=true;try{render()}catch(_){}finally{if(dr)FM.draft=false}
  if(!dr){const ms=performance.now()-t0;P.ms=P.ms?P.ms*.7+ms*.3:ms;if(P.ms>40)P.slow=true}if(!P.playing)req();pill.sync();P.raf=requestAnimationFrame(frame)}
 function play(on){if(on==null)on=!P.playing;if(on&&!active())return;if(on&&S.drift){try{setDrift(false)}catch(_){}}const m=cur();
  if(on&&m.type==='once'&&P.t>=m.len-.01)P.t=0;P.playing=on;P.held=true;P.last=0;if(on){P.slow=false;P.ms=0}if(on&&!P.raf)P.raf=requestAnimationFrame(frame);if(!on)req();pill.sync();ui.sync()}
 function seek(t){const m=cur();P.t=clamp(t,0,m.type==='endless'?1e9:m.len);P.held=true;req();pill.sync()}
 function stop(){P.playing=false;P.held=false;P.t=(+cur().cover||0)*cur().len;req();pill.sync()}
 /* ---------- loop check: config + rendered continuity at the seam ---------- */
 const chk={label:'',dirty:1,tm:0,busy:0};
 function shot(uu,w){const c=D.createElement('canvas'),k=w/W;c.width=w;c.height=Math.max(1,Math.round(H*k));const x=c.getContext('2d',{willReadFrequently:true});P.force=uu;try{draw(x,W,H,k)}finally{P.force=null}return x.getImageData(0,0,c.width,c.height).data}
 function dif(a,b){const n=a.length/4,h=new Uint32Array(256);let s=0,ch=0;for(let i=0;i<a.length;i+=4){const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));h[d]++;s+=d;if(d>10)ch++}
  let c=0,q=0;for(let i=255;i>=0;i--){c+=h[i];if(c>n*.005){q=i;break}}return{mean:s/n,p:q,share:ch/n}}
 const same=d=>d.p<24&&d.share<.004;
 function check(){const m=cur();if(!active())return'';if(m.type==='endless')return'Endless';
  const live=m.L.filter(x=>x.on!==false&&TG(x.tg)&&!TG(x.tg).why);if(!live.length)return'';
  const w=Math.min(220,W||220),e=.02,a0=shot(0,w),a1=shot(1,w);
  if(m.type==='pingpong')return same(dif(a0,shot(.5,w)))&&same(dif(a0,shot(.25,w)))&&same(dif(a0,a1))?'Seamless':'Loops with a turn';
  if(!same(dif(a0,a1)))return'Ends differ';
  const s1=shot(e,w),s9=shot(1-e,w),vs=dif(a0,s1).mean,ve=dif(s9,a1).mean;
  const ref=Math.max(...[.13,.25,.38,.5,.63,.75,.88].map(u=>dif(a0,shot(u,w)).mean));chk.dbg={vs,ve,ref};if(ref<.05)return'Nothing visible moves';
  if(ve>.25*ref&&ve>4*vs+.05)return'Ends differ';
  const w1=dif(shot(1-.08,w),a1).mean,w0=dif(a0,shot(.08,w)).mean;chk.dbg.w=[w0,w1];if(w1<.06*ref&&w0<.06*ref)return'Loops with a pause';
  const cross=dif(s9,s1).mean;chk.dbg.cross=cross;if(vs+ve>.1*ref&&cross<.3*(vs+ve))return'Loops with a turn';return'Seamless'}
 function schedChk(){clearTimeout(chk.tm);chk.tm=setTimeout(()=>{if(window.UW_SCRUB||chk.busy){schedChk();return}chk.busy=1;try{chk.label=check()}catch(_){chk.label=''}chk.busy=0;chk.dirty=0;ui.sync()},450)}
 /* ---------- video of one loop at real time ---------- */
 let recBusy2=false;
 async function video(){if(recBusy2||!active())return;const c=D.getElementById('cv');if(!c.captureStream||!window.MediaRecorder){note('This device can’t record video here');return}
  const types=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'],mt=types.find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';let rec;
  try{rec=new MediaRecorder(c.captureStream(30),mt?{mimeType:mt,videoBitsPerSecond:8e6}:{})}catch(e){note('This device can’t record video here');return}
  recBusy2=true;ui.sync();const chunks=[],sp=P.speed,m=cur();rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};const fin=new Promise(r=>rec.onstop=r);
  P.speed=1;P.t=0;rec.start(250);play(true);await new Promise(r=>setTimeout(r,Math.max(.5,m.len)*1000+120));rec.stop();await fin;P.speed=sp;play(false);recBusy2=false;ui.sync();
  const type=(rec.mimeType||mt||'video/webm').split(';')[0],ext=type.includes('mp4')?'mp4':'webm';try{saveFile(fname(ext),new Blob(chunks,{type}))}catch(_){}}
 function note(t){try{toast(t)}catch(_){}}
 /* ---------- UI ---------- */
 const mk=(t,c,h)=>{const e=D.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
 const IC=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
 const I={play:IC('<polygon points="6 3 20 12 6 21 6 3"/>'),pause:IC('<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>'),
  plus:IC('<path d="M5 12h14"/><path d="M12 5v14"/>'),back:IC('<path d="m15 18-6-6 6-6"/>'),chev:IC('<path d="m9 18 6-6-6-6"/>'),trash:IC('<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>'),
  video:IC('<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>'),move:IC('<path d="M2 12c2-6 4-6 6 0s4 6 6 0 4-6 6 0"/>')};
 function wave(c,sh,beh,col){const x=c.getContext('2d'),w=c.width,h=c.height;x.clearRect(0,0,w,h);x.strokeStyle=col||getComputedStyle(c).color;x.lineWidth=Math.max(1.5,h/14);x.lineCap='round';x.lineJoin='round';x.beginPath();
  const g=beh?(beh==='drift'?(p=>2*p-1):(p=>Math.sin(TAU*p))):(SH[sh]||SH.sine).g,cy=SH[sh]&&SH[sh].cyc&&!beh;
  for(let i=0;i<=60;i++){const p=i/60;let y=cy?(2*p-1):g(p,.37);y=clamp(y,-1.1,1.1);const X=3+p*(w-6),Y=h/2-y*(h/2-4);i?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke()}
 const fmtT=s=>{s=Math.max(0,s);const m=Math.floor(s/60),r=s-m*60;return m+':'+(r<10?'0':'')+r.toFixed(0)};
 function seg(opts,val,on){const w=mk('div','mvSeg');for(const [v,l] of opts){const b=mk('button','mvSegB',l);b.type='button';b.setAttribute('aria-pressed',String(v===val));b.onclick=()=>on(v);w.append(b)}return w}
 function slider(lab,mn,mx,st,val,fmt,on,end){const w=mk('div','mvSl');const h=mk('div','mvSlH');const l=mk('span','',lab),vb=mk('b','',fmt(val));h.append(l,vb);const r=mk('input');r.type='range';r.min=mn;r.max=mx;r.step=st;r.value=val;
  const pf=()=>r.style.setProperty('--f',((r.value-mn)/(mx-mn)*100)+'%');pf();r.oninput=()=>{vb.textContent=fmt(+r.value);pf();on(+r.value)};r.onchange=()=>end(+r.value);w.append(h,r);return w}
 /* track on the target's own range: base tick, travel band, thumbs */
 function track(t,mv,on,end){const w=mk('div','mvTr');const bar=mk('div','mvTrBar'),band=mk('div','mvTrBand'),base=mk('div','mvTrBase'),t1=mk('div','mvTrTh'),t2=mk('div','mvTrTh');bar.append(band,base,t1,t2);
  const lab=mk('div','mvTrL');w.append(bar,lab);const lo=t.lo,hi=t.hi,X=v=>clamp((v-lo)/(hi-lo),0,1)*100;
  const paint=()=>{const b=t.base();let a,c;if(mv.md==='between'){a=+mv.lo;c=+mv.hi}else{a=b-(+mv.a||0);c=b+(+mv.a||0)}
   band.style.left=Math.min(X(a),X(c))+'%';band.style.width=Math.abs(X(c)-X(a))+'%';base.style.left=X(b)+'%';base.hidden=mv.md==='between';
   t1.style.left=X(mv.md==='between'?a:c)+'%';t2.style.left=X(c)+'%';t2.hidden=mv.md!=='between';
   lab.innerHTML=mv.md==='between'?`<span>From <b>${t.fmt(a)}</b></span><span>To <b>${t.fmt(c)}</b></span>`:`<span>Base <b>${t.fmt(b)}</b></span><span>Travel <b>± ${t.cyc&&t.ang?Math.round((+mv.a||0)*180/Math.PI)+'°':t.fmt(+mv.a||0).replace(/^-/,'')}</b></span>`};
  let drag=null;const val=e=>{const r=bar.getBoundingClientRect();return lo+clamp((e.clientX-r.left)/r.width,0,1)*(hi-lo)};
  bar.addEventListener('pointerdown',e=>{e.preventDefault();bar.setPointerCapture(e.pointerId);const v=val(e);if(mv.md==='between')drag=Math.abs(v-mv.lo)<=Math.abs(v-mv.hi)?'lo':'hi';else drag='a';mv_(v)});
  const mv_=v=>{if(drag==='a')mv.a=Math.abs(v-t.base());else if(drag==='lo')mv.lo=v;else mv.hi=v;paint();on()};
  bar.addEventListener('pointermove',e=>{if(drag)mv_(val(e))});const up=()=>{if(!drag)return;drag=null;end()};bar.addEventListener('pointerup',up);bar.addEventListener('pointercancel',up);paint();w.paint=paint;return w}
 const ui=(()=>{let host=null,view='list',edit=null,wide=false;
  function head(title,backTo){const h=mk('div','mvHead');if(backTo){const b=mk('button','mvBack',I.back+'<span>'+backTo+'</span>');b.type='button';b.onclick=()=>{view='list';edit=null;draw_()};h.append(b)}h.append(mk('b','mvTitle',title));return h}
  function chip(){const m=cur();const c=mk('div','mvChk');c.textContent=(chk.label||'Checking…')+' · '+m.len+' s';if(!active())c.textContent='No movements yet';return c}
  function list(){const m=cur(),el=mk('div','mvList');el.append(head('Movements'));el.append(chip());
   if(!m.L.length){el.append(mk('p','mvEmpty','Nothing moves yet. Add a movement to bring a setting to life.'))}
   m.L.forEach((mv,i)=>{const t=TG(mv.tg),dorm=!t||t.why;const tile=mk('div','mvTile'+(dorm?' dorm':''));const c=mk('canvas','mvWave');c.width=112;c.height=56;
    const tx=mk('div','mvTx');tx.append(mk('b','',t?t.n:'Unavailable setting'),mk('span','',dorm?(t&&t.why?t.why:'Not in this medium'):summary(mv,t)));
    const sw=mk('button','mvSw');sw.type='button';sw.setAttribute('role','switch');sw.setAttribute('aria-checked',String(mv.on!==false));sw.setAttribute('aria-label','Movement on');
    sw.onclick=e=>{e.stopPropagation();const n=cur();n.L[i]={...n.L[i],on:n.L[i].on===false};put(n);if(active()&&!P.playing)play(true);if(!active())stop();draw_()};
    tile.append(c,tx,sw);tile.onclick=()=>{edit=mv.id;view='edit';draw_()};el.append(tile);requestAnimationFrame(()=>wave(c,mv.sh,t&&t.beh))});
   const add=mk('button','mvAdd',I.plus+'<span>Add movement</span>');add.type='button';add.onclick=()=>{view='add';draw_()};el.append(add);return el}
  function summary(mv,t){if(t.beh)return rateL(mv.r)+(t.beh==='drift'&&behPer()?'':' · '+pc(+mv.a||.5)+' amount');const s=(SH[mv.sh]||SH.sine).n,r=rateL(mv.r);
   return s+' · '+(mv.md==='between'?t.fmt(+mv.lo)+' to '+t.fmt(+mv.hi):'± '+(t.ang?Math.round((+mv.a||0)*180/Math.PI)+'°':t.fmt(+mv.a||0)))+' · '+r}
  const rateL=r=>({.5:'½',1:'1',2:'2',4:'4'}[+r||1]||String(r))+' per loop';
  function addV(){const el=mk('div','mvList');el.append(head('Add movement','Movements'));const ts=targets();const groups={};
   for(const t of ts){(groups[t.g]=groups[t.g]||[]).push(t)}
   for(const g in groups){el.append(mk('div','mvGrpH',g==='Behaviours'?'Behaviours':(g===Object.keys(groups).find(x=>x!=='Behaviours')?'Or move a setting · '+g:g)));
    for(const t of groups[g]){const b=mk('button','mvPick');b.type='button';const c=mk('canvas','mvWave');c.width=112;c.height=56;b.append(c);const tx=mk('div','mvTx');tx.append(mk('b','',t.n),mk('span','',t.beh?behDesc(t.beh,S.kind):(t.fmt(t.base())+' now')));b.append(tx);
     b.onclick=()=>addMv(t);el.append(b);requestAnimationFrame(()=>wave(c,'sine',t.beh))}}
   return el}
  function addMv(t){const m=cur();let mv;const id='m'+Date.now().toString(36).slice(-5);
   if(t.beh){m.L=m.L.map(x=>{const q=TG(x.tg);return q&&q.beh?{...x,on:false}:x});mv={id,tg:t.id,a:.5,r:t.beh==='drift'?1:2,o:0,on:true}}
   else{const span=t.hi-t.lo,b0=t.base();mv={id,tg:t.id,sh:'sine',md:'around',a:t.ang?Math.PI/2:t.chaos?span*.02:Math.min(span*.15,Math.max(span*.05,Math.abs(b0)*.3)),lo:t.lo+span*.3,hi:t.hi-span*.3,r:1,o:0,on:true}}
   if(t.beh==='drift'&&!behPer()&&!m.L.length&&m.type==='loop')m.type='endless';
   m.L.push(mv);put(m);edit=id;view='edit';P.t=0;play(true);draw_()}
  function editV(){const m=cur(),i=m.L.findIndex(x=>x.id===edit);if(i<0){view='list';return list()}const mv={...m.L[i]},t=TG(mv.tg);const el=mk('div','mvList');
   el.append(head(t?t.n:'Movement','Movements'));if(!t||t.why){el.append(mk('p','mvEmpty',(t&&t.why?t.why:'This setting is not in this medium')+'. The movement is kept and comes back when it can act again.'))}
   const set=(soft)=>{const n=cur(),j=n.L.findIndex(x=>x.id===edit);if(j<0)return;n.L[j]=mv;put(n,soft);if(soft&&!P.playing)req()};
   if(t&&!t.why){
    if(!t.beh){const sg=mk('div','mvGrp');sg.append(mk('div','mvGrpH','Shape'));const tl=mk('div','mvShapes');
     for(const k of SHK){if(SH[k].cyc&&!t.cyc)continue;const b=mk('button','mvShape');b.type='button';b.setAttribute('aria-pressed',String((mv.sh||'sine')===k));const c=mk('canvas','mvWave');c.width=112;c.height=56;b.append(c,mk('span','',SH[k].n));
      b.onclick=()=>{mv.sh=k;set();draw_()};tl.append(b);requestAnimationFrame(()=>wave(c,k))}sg.append(tl);el.append(sg);
     const rg=mk('div','mvGrp');rg.append(mk('div','mvGrpH','Range'));rg.append(seg([['around','Around base'],['between','Between']],mv.md||'around',v=>{mv.md=v;set();draw_()}));
     if(SH[mv.sh]&&SH[mv.sh].cyc&&(mv.md||'around')==='around')rg.append(mk('p','mvHint','Turns all the way round, '+rateL(mv.r)+'.'));else{const tr=track(t,mv,()=>set(true),()=>set(false));rg.append(tr)}el.append(rg)}
    else if(t.beh==='drift'&&behPer()){el.append(mk('p','mvHint','Comes back to where it started at the end of each cycle.'))}
    else{const ag=mk('div','mvGrp');ag.append(slider('Amount',0,1,.01,+mv.a||.5,pc,v=>{mv.a=v;set(true)},v=>{mv.a=v;set(false)}));el.append(ag)}
    const tg=mk('div','mvGrp');tg.append(mk('div','mvGrpH','Rate · times per loop'));tg.append(seg([[.5,'½'],[1,'1'],[2,'2'],[4,'4']],+mv.r||1,v=>{mv.r=v;set();draw_()}));
    tg.append(slider('Start later',0,.95,.05,+mv.o||0,v=>v?Math.round(v*100)+'% of the loop':'At the start',v=>{mv.o=v;set(true)},v=>{mv.o=v;set(false)}));el.append(tg)}
   const rm=mk('button','mvRm',I.trash+'<span>Remove movement</span>');rm.type='button';rm.onclick=()=>{const n=cur();n.L=n.L.filter(x=>x.id!==edit);put(n);view='list';edit=null;if(!active())stop();draw_()};el.append(rm);return el}
  function timing(){const m=cur(),el=mk('div','mvList');el.append(head('Timing'));el.append(chip());
   const set=(soft)=>{put(m,soft);if(soft&&!P.playing)req()};
   const g1=mk('div','mvGrp');g1.append(slider('Loop length',2,30,1,m.len,v=>v+' s',v=>{m.len=v;set(true)},v=>{m.len=v;set(false)}));
   g1.append(mk('div','mvGrpH','Loop type'));g1.append(seg([['loop','Loop'],['pingpong','Ping-pong'],['once','Once'],['endless','Endless']],m.type,v=>{m.type=v;set();draw_()}));el.append(g1);
   const g2=mk('div','mvGrp');g2.append(slider('Cover moment',0,1,.01,+m.cover||0,v=>fmtT(v*m.len)+' of '+fmtT(m.len),v=>{m.cover=v;P.t=v*m.len;P.held=true;set(true)},v=>{m.cover=v;set(false)}));
   g2.append(mk('p','mvHint','The still image of this artwork, used for saving and the Collection.'));el.append(g2);
   const g3=mk('div','mvGrp');g3.append(mk('div','mvGrpH','Preview speed'));g3.append(seg([[.5,'½×'],[1,'1×'],[2,'2×']],P.speed,v=>{P.speed=v;localStorage.setItem('uwMvSpeed',v);draw_()}));g3.append(mk('p','mvHint','Only for watching here. Saved videos play at real time.'));if(S.kind==='formula'){g3.append(mk('div','mvGrpH','Preview quality'));g3.append(seg([['smooth','Smooth'],['full','Full detail']],P.q,v=>{P.q=v;localStorage.setItem('uwMvQ',v);draw_()}));g3.append(mk('p','mvHint','Smooth uses lighter detail while playing when full detail is too slow. Paused and saved images are always full detail.'))}el.append(g3);
   const vb=mk('button','mvAdd',I.video+'<span>'+(recBusy2?'Recording one loop…':'Save video of one loop')+'</span>');vb.type='button';vb.disabled=recBusy2||!active();vb.onclick=video;el.append(vb);return el}
  function draw_(){if(!host)return;const y=host.scrollTop;host.innerHTML='';host.append(view==='timing'?timing():view==='add'?addV():view==='edit'?editV():list());host.scrollTop=y;tabs.sync()}
  return{mount(el,w){host=el;wide=!!w;el.classList.add('mvHost');if(chk.dirty)schedChk();draw_()},unmount(){host=null},show(v){view=v==='timing'?'timing':(view==='timing'?'list':view);draw_()},view:()=>view,
   sync(){if(!host)return;const c=host.querySelector('.mvChk');if(c){c.replaceWith(chip())}const vb=host.querySelector('.mvAdd[disabled]');if(view==='timing')draw_()},redraw:draw_}})();
 /* ---------- phone: Motion mode tabs + panel inside the footer ---------- */
 const panel=mk('div','mvPanel');panel.hidden=true;
 const tabs=(()=>{let alt=null;const T={};
  function build(a){alt=a;a.innerHTML='';for(const [k,l,ic] of [['list','Movements',I.move],['timing','Timing',IC('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M10 2h4"/>')]]){const b=mk('button','dfAltTab mvTab',ic+'<span>'+l+'</span>');b.type='button';b.dataset.v=k;
    b.onclick=()=>{const open=B.classList.contains('mvOpen'),same=(k==='timing')===(ui.view()==='timing');if(open&&same){close();return}openP(k)};a.append(b);T[k]=b}
   const bench=D.querySelector('.bench');if(bench&&panel.parentNode!==bench)bench.insertBefore(panel,a);sync()}
  let W2=null;function wide(el){el.innerHTML='';const sg=mk('div','mvSeg mvWSeg');W2={};for(const [k,l] of [['list','Movements'],['timing','Timing']]){const b=mk('button','mvSegB',l);b.type='button';b.onclick=()=>ui.show(k);sg.append(b);W2[k]=b}const h=mk('div');el.append(sg,h);return h}
  function sync(){const tv=ui.view()==='timing';if(W2)for(const k in W2)W2[k].setAttribute('aria-pressed',String((k==='timing')===tv));if(!alt)return;const open=B.classList.contains('mvOpen');for(const k in T)T[k].classList.toggle('on',open&&((k==='timing')===tv))}
  return{build,sync,wide}})();
 function openP(v){panel.hidden=false;B.classList.add('mvOpen');ui.mount(panel);ui.show(v);tabs.sync()}
 function close(){panel.hidden=true;B.classList.remove('mvOpen');ui.unmount();tabs.sync()}
 /* ---------- Play pill: floating row, right of Undo/Redo ---------- */
 const pill=(()=>{const el=mk('div','mvPill');el.hidden=true;const pb=mk('button','mvPlay',I.play);pb.type='button';pb.setAttribute('aria-label','Play');const tm=mk('button','mvTime','0:00');tm.type='button';tm.setAttribute('aria-label','Scrub');
  const sc=mk('div','mvScrub');sc.hidden=true;const bar=mk('div','mvScrubBar'),hd=mk('div','mvScrubHd');bar.append(hd);sc.append(bar);el.append(pb,tm,sc);
  pb.onclick=e=>{e.stopPropagation();play()};tm.onclick=e=>{e.stopPropagation();sc.hidden=!sc.hidden};
  let dr=false;const at=e=>{const r=bar.getBoundingClientRect(),m=cur();seek(clamp((e.clientX-r.left)/r.width,0,1)*m.len)};
  bar.addEventListener('pointerdown',e=>{e.stopPropagation();dr=true;bar.setPointerCapture(e.pointerId);if(P.playing)play(false);at(e)});bar.addEventListener('pointermove',e=>{if(dr)at(e)});bar.addEventListener('pointerup',()=>{dr=false});
  function place(){const ur=D.querySelector('body.dfW .dfwUR')||D.querySelector('.dfFloat .dfUR');if(ur&&el.previousSibling!==ur)ur.after(el)}
  function sync(){const view=B.classList.contains('pv')||B.classList.contains('preview')||B.classList.contains('album-open')||B.classList.contains('dfTopOpen')||B.classList.contains('dfSel')||B.classList.contains('dfwPick');
   const show=supports()&&(active()||B.dataset.dfMode==='motion'||B.dataset.dfwMode==='motion'&&B.classList.contains('dfW'))&&!view;el.hidden=!show;if(!show){sc.hidden=true;return}place();const m=cur();pb.disabled=!active();pb.innerHTML=P.playing?I.pause:I.play;pb.setAttribute('aria-label',P.playing?'Pause':'Play');
   const t=P.held?P.t:(+m.cover||0)*m.len;tm.textContent=m.type==='endless'?fmtT(t):fmtT(m.type==='loop'?t%m.len:Math.min(t,m.len))+' / '+fmtT(m.len);hd.style.left=(m.type==='endless'?0:clamp(uuAt(t,m),0,1)*100)+'%'}
  return{sync,el}})();
 /* ---------- keep in step with undo / medium change ---------- */
 let lastK=S.kind,lastM='';
 const _sync=sync;sync=function(){const r=_sync.apply(this,arguments);try{tick()}catch(_){}return r};
 function tick(){const k=S.kind,ms=JSON.stringify(S.mvs&&S.mvs[k]||null);if(k!==lastK){lastK=k;P.playing=false;P.held=false;P.t=0;close();try{dispatchEvent(new Event('uwmv-kind'))}catch(_){}}
  if(ms!==lastM){lastM=ms;chk.dirty=1;if(!active()&&P.playing){P.playing=false}if(B.classList.contains('mvOpen')||ui.view)ui.redraw();schedChk()}pill.sync()}
 uwBeat(()=>{try{tick();if(B.dataset.dfMode!=='motion'&&B.classList.contains('mvOpen'))close()}catch(_){}},700);
 /* styles */
 const st=mk('style');st.textContent=`
.mvPanel{max-height:min(46svh,440px);overflow:auto;padding:4px 16px 8px;font-family:var(--df-font,system-ui);color:var(--df-pri);-webkit-overflow-scrolling:touch}
body.dfW .mvHost{padding:0;max-height:none;overflow:visible}
.mvHost svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.mvList{display:flex;flex-direction:column;gap:6px;padding-bottom:6px}
.mvHead{display:flex;align-items:center;gap:8px;min-height:40px}
.mvTitle{font:650 22px/1.15 var(--df-font,system-ui);letter-spacing:-.01em}
.mvBack{display:flex;align-items:center;gap:2px;border:0;background:none;color:var(--df-sec);font:500 15px/1 var(--df-font,system-ui);padding:6px 6px 6px 0;cursor:pointer}
.mvBack+.mvTitle{margin-left:auto;font:600 17px/1.2 var(--df-font,system-ui)}
.mvChk{align-self:flex-start;font:500 13px/1 var(--df-font,system-ui);color:var(--df-sec);background:var(--df-surf);border-radius:999px;padding:7px 11px;margin-bottom:4px}
.mvEmpty,.mvHint{margin:2px 2px 4px;font:400 14px/1.4 var(--df-font,system-ui);color:var(--df-sec)}
.mvHint{font-size:13px;margin-top:6px}
.mvTile,.mvPick{display:flex;align-items:center;gap:12px;min-height:64px;padding:8px 12px;border:0;border-radius:14px;background:var(--df-surf);color:var(--df-pri);text-align:left;cursor:pointer;width:100%;font:inherit}
.mvTile.dorm{opacity:.55}
.mvWave{width:56px;height:28px;flex:none;color:var(--df-pri)}
.mvTx{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}
.mvTx b{font:500 15px/1.2 var(--df-font,system-ui)}
.mvTx span{font:400 13px/1.3 var(--df-font,system-ui);color:var(--df-sec)}
.mvSw{flex:none;width:48px;height:30px;border-radius:999px;border:0;background:var(--df-ctrl);position:relative;cursor:pointer;transition:background .18s}
.mvSw::after{content:'';position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:var(--df-thumb,#fff);box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .18s cubic-bezier(.2,.8,.2,1)}
.mvSw[aria-checked=true]{background:var(--df-sel)}.mvSw[aria-checked=true]::after{transform:translateX(18px);background:var(--df-onsel)}
.mvAdd,.mvRm{display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;border:0;border-radius:14px;background:var(--df-surf);color:var(--df-pri);font:500 15px/1 var(--df-font,system-ui);cursor:pointer;margin-top:4px}
.mvAdd[disabled]{opacity:.5}
.mvRm{color:#C9372C;background:transparent}
html[data-df-mode=dark] .mvRm{color:#FF7A6E}
.mvGrpH{font:500 13px/1.2 var(--df-font,system-ui);color:var(--df-sec);margin:10px 2px 6px}
.mvGrp{background:var(--df-surf);border-radius:14px;padding:4px 12px 12px}
.mvShapes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.mvShape{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 2px 6px;border:0;border-radius:10px;background:var(--df-ctrl);color:var(--df-pri);font:500 12px/1 var(--df-font,system-ui);cursor:pointer}
.mvShape[aria-pressed=true]{background:var(--df-sel);color:var(--df-onsel)}
.mvShape[aria-pressed=true] .mvWave{color:var(--df-onsel)}
.mvSeg{display:flex;background:var(--df-ctrl);border-radius:10px;padding:2px;gap:2px}
.mvSegB{flex:1;white-space:nowrap;padding:0 4px;min-height:32px;border:0;border-radius:8px;background:transparent;color:var(--df-pri);opacity:.72;font:500 14px/1 var(--df-font,system-ui);cursor:pointer;transition:background .16s}
.mvSegB[aria-pressed=true]{background:var(--df-thumb,#fff);opacity:1;box-shadow:0 0 0 .5px var(--df-line,rgba(0,0,0,.1))}
.mvSl{margin-top:8px}.mvSlH{display:flex;justify-content:space-between;font:400 15px/1.2 var(--df-font,system-ui);margin:8px 2px}.mvSlH b{font-weight:500;color:var(--df-sec)}
.mvSl input{-webkit-appearance:none;appearance:none;width:100%;height:28px;background:transparent;margin:0}
.mvSl input::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(90deg,var(--df-pri) var(--f),var(--df-ctrl) var(--f))}
.mvSl input::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-10px;border-radius:50%;background:var(--df-bg);box-shadow:0 0 0 2px var(--df-pri),0 1px 4px rgba(0,0,0,.2)}
.mvTr{margin-top:12px}.mvTrBar{position:relative;height:30px;touch-action:none;cursor:pointer}
.mvTrBar::before{content:'';position:absolute;left:0;right:0;top:12px;height:6px;border-radius:3px;background:var(--df-ctrl)}
.mvTrBand{position:absolute;top:12px;height:6px;border-radius:3px;background:var(--df-pri)}
.mvTrBase{position:absolute;top:6px;width:2px;height:18px;margin-left:-1px;background:var(--df-sec);border-radius:1px}
.mvTrTh{position:absolute;top:2px;width:26px;height:26px;margin-left:-13px;border-radius:50%;background:var(--df-bg);box-shadow:0 0 0 2px var(--df-pri),0 1px 4px rgba(0,0,0,.2)}
.mvTrBase[hidden],.mvTrTh[hidden]{display:none}
.mvTrL{display:flex;justify-content:space-between;font:400 13px/1.2 var(--df-font,system-ui);color:var(--df-sec);margin-top:6px}.mvTrL b{color:var(--df-pri);font-weight:500}
.mvTab.on{background:var(--df-sel)!important;color:var(--df-onsel)!important}
body.mvOpen .dfShuf{display:none!important}
.mvPill{position:relative;display:flex;align-items:center;gap:2px;height:44px;padding:0 6px 0 4px;margin-left:8px;border-radius:999px;background:var(--df-bg);box-shadow:0 0 0 .5px var(--df-line,rgba(0,0,0,.12)),0 2px 10px rgba(0,0,0,.08);color:var(--df-pri);font-family:var(--df-font,system-ui)}
.mvPill[hidden]{display:none}
.mvPlay[disabled]{opacity:.4}
.mvPill svg{width:20px;height:20px;fill:currentColor;stroke:none}
.mvPlay{width:36px;height:36px;border:0;border-radius:50%;background:transparent;color:inherit;display:flex;align-items:center;justify-content:center;cursor:pointer}
.mvTime{border:0;background:transparent;color:inherit;font:500 14px/1 var(--df-font,system-ui);font-variant-numeric:tabular-nums;padding:8px 6px;cursor:pointer}
.mvScrub{position:absolute;left:0;right:0;bottom:calc(100% + 8px);height:36px;border-radius:12px;background:var(--df-bg);box-shadow:0 0 0 .5px var(--df-line,rgba(0,0,0,.12)),0 2px 10px rgba(0,0,0,.08);padding:0 14px;min-width:200px}
.mvScrub[hidden]{display:none}
.mvScrubBar{position:relative;height:36px;touch-action:none;cursor:pointer}
.mvScrubBar::before{content:'';position:absolute;left:0;right:0;top:16px;height:4px;border-radius:2px;background:var(--df-ctrl)}
.mvScrubHd{position:absolute;top:8px;width:20px;height:20px;margin-left:-10px;border-radius:50%;background:var(--df-pri)}
body.dfW .mvPill{position:absolute;left:136px;bottom:16px;z-index:6;margin:0}
.dfwAlt>[hidden]{display:none!important}.dfwMv{flex-basis:100%;min-width:0}
.mvWSeg{margin:4px 0 10px}
`;D.head.appendChild(st);
 /* shell + desk hooks */
 const hooks={tabs:a=>{if(!supports())return false;tabs.build(a);return true},mountWide:el=>{if(!supports())return false;ui.mount(tabs.wide(el),1);return true},unmountWide:()=>{if(!B.classList.contains('mvOpen'))ui.unmount()},showWide:v=>ui.show(v)};
 return{supports,active,play,seek,stop,close,openP,targets,TG,check:()=>check(),frame:(uu,w)=>{const c=D.createElement('canvas'),k=w/W;c.width=w;c.height=Math.round(H*k);P.force=uu;try{draw(c.getContext('2d'),W,H,k)}finally{P.force=null}return c},dbg:()=>chk.dbg,apply,state:()=>({...P,label:chk.label}),cur,put,video,...hooks}})();
window.UWMV=UWMV;

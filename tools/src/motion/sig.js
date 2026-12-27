/* ===== Signature motion (Rin 12-27: "All of them GOOD!!!!!"). Play keeps the piece where it is and moves what belongs to its medium.
   The layout clock T and the phase PH stay put while it plays, so nothing reshuffles; each medium reads SG, seconds of play.
   Only playback: a still, a saved piece and an export are drawn exactly as before. Mediums without one keep the older Drift. ===== */
let SG=0,SIGF=null,SIGD=null,SIGS=null,SIGC=null,SIGB=null,SIGK=null,SIGM=null;const SIGPRE={},SIGPOST={},SIGG={},SIGO={},SIGT={x:0,y:0,down:false,amt:0,tap:0};
const sigKind=()=>S.kind||'glyphs';
/* a new piece starts from its still. Checked only where the piece itself is drawn: thumbnails borrow S.kind for a moment */
let SIGKEY='';function sigSeen(){const ky=S.kind+'|'+S.seed+'|'+S.preset;if(ky!==SIGKEY){SIGKEY=ky;if(!S.drift)SG=0}}
function sigOn(){return(!!S.drift||SG>0)&&(!S.move||S.move==='drift')&&!!(SIGPRE[sigKind()]||SIGPOST[sigKind()]||SIGG[sigKind()]||SIGO[sigKind()])}
const sigTri=(t,p)=>{const u=((t/p)%1+1)%1;return u<.5?u*2:2-u*2},sigEase=u=>u*u*(3-2*u);
/* Contours: Tide. The land stays; the sea climbs through the lines and falls back. Labels and lines stay where they are (fixed-height lines with a Sea height). */
SIGPRE.contours=()=>{const k=S.ctSeaH,has=k!=null&&k!=='';let b=has?+k:0;if(!has)try{b=Math.max(0,+(UWGEO.HS.get(UWGEO.sig(S))||0))}catch(_){}
 const w=Math.sin(SG*Math.PI*2/16);let v=b>0?Math.max(.01,Math.min(.95,b+.09*w)):.16*(1-Math.cos(SG*Math.PI*2/16))/2;if(SIGT.amt>.01){const hi=Math.min(.6,Math.max(b,.05)+.22),lo=Math.max(.005,b-.15);v+=(lo+(hi-lo)*Math.max(0,Math.min(1,(.9-SIGT.y)/.8))-v)*SIGT.amt}
 if(Math.abs(v-b)<1e-4)return null;let hq=null,h0;try{hq=UWGEO.sig(S);h0=UWGEO.HS.get(hq)}catch(_){}S.ctSeaH=+v.toFixed(4);return()=>{S.ctSeaH=k;if(hq!=null)try{if(h0===undefined)UWGEO.HS.delete(hq);else UWGEO.HS.set(hq,h0)}catch(_){}}};
/* Glyphs: Rewriting. Every letter keeps its place, size and tone. A slow wave passes down the page and writes each one over with another
   letter of the same piece, a little brighter as it is written. Nothing has been rewritten at the start, so the first frame is the still. */
const sigH=(a,b)=>{let h=Math.imul(a,374761393)+Math.imul(b,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
SIGG.glyphs=g=>{if(!g||!g.C||!g.cols)return g;const P=9,n=g.C.length,C=g.C.slice(),A=g.A.slice(),pool=[...new Set(C.filter(Boolean))];if(pool.length<2)return g;const wt=c=>{try{return(GL[c]||{}).w||.5}catch(_){return .5}};pool.sort((a,b)=>wt(a)-wt(b));const at=new Map(pool.map((c,i)=>[c,i])),sp=Math.max(2,Math.round(pool.length*.07));
 for(let q=0;q<n;q++){if(!C[q])continue;const i=q%g.cols,j=(q/g.cols)|0,ph=j/g.rows*.85+i/g.cols*.2+sigH(i,j+7)*.06,u=SG/P+1-ph,gen=Math.floor(u);if(gen<1)continue;
  C[q]=pool[Math.max(0,Math.min(pool.length-1,at.get(g.C[q])+Math.round((sigH(q,gen)-.5)*2*sp)))];const f=u-gen;if(f<.12)A[q]=Math.min(1,A[q]+(1-f/.12)*.45)}
 if(SIGT.amt>.01){const r=.06+.22*SIGT.amt,asp=g.rows/g.cols;for(let q=0;q<n;q++){if(!g.C[q])continue;const i=q%g.cols,j=(q/g.cols)|0,dx=(i+.5)/g.cols-SIGT.x,dy=((j+.5)/g.rows-SIGT.y)*(SIGT.ar||1),d=Math.hypot(dx,dy);if(d>r)continue;const k=Math.floor(SIGT.clk*6-d*30);C[q]=pool[Math.max(0,Math.min(pool.length-1,at.get(g.C[q])+Math.round((sigH(q,k+911)-.5)*2*sp)))];A[q]=Math.min(1,A[q]+.5*SIGT.amt*(1-d/r))}}
 return Object.assign({},g,{C,A})};
/* Flow: Currents. The lines stay; water runs along them. Each line carries a few soft drops with short trails, quicker where the
   lines are short and tight, slower where they are long. They fade in over the first second, so the first frame is the still. */
SIGPRE.flow=()=>{SIGF=[];return()=>{SIGF=null}};
SIGPOST.flow=(x,W,H)=>{const L=SIGF||[],fade=Math.min(1,SG/1.2);if(!L.length||fade<=0)return;x.lineCap='round';
 L.forEach(([p,col,lw,ds],k)=>{const N=p.length/2;if(N<8)return;let len=0;const cum=new Float32Array(N);for(let i=1;i<N;i++){len+=Math.hypot(p[2*i]-p[2*i-2],p[2*i+1]-p[2*i-1]);cum[i]=len}
  const gap=Math.max(ds*5,90),n=Math.max(1,Math.round(len/gap)),v=Math.max(ds*1.6,32)*(.75+.5*sigH(k,3)),at=d=>{let a=0,b=N-1;while(b-a>1){const m=(a+b)>>1;cum[m]<d?a=m:b=m}const f=(d-cum[a])/((cum[b]-cum[a])||1);return[p[2*a]+(p[2*b]-p[2*a])*f,p[2*a+1]+(p[2*b+1]-p[2*a+1])*f]};
  x.strokeStyle=col;x.fillStyle=col;
  for(let m=0;m<n;m++){const head=(((SG+SIGT.fl)*v+(m+sigH(k,m))*len/n)%len+len)%len,tl=Math.min(head,ds*1.8);
   const e=Math.min(1,Math.min(head,len-head)/(ds*1.5));if(e<=.02)continue;
   const hp=SIGT.amt>.01?at(head):null,nr=hp?SIGT.amt*Math.exp(-((hp[0]-SIGT.x*W)**2+(hp[1]-SIGT.y*H)**2)/(.04*W*W)):0;for(let s=0;s<6;s++){const d0=head-tl*(1+nr)*s/6,d1=head-tl*(1+nr)*(s+1)/6;if(d1<0)break;const a=at(d0),b=at(d1),f=1-s/6;x.globalAlpha=Math.min(1,fade*e*f*.9*(1+nr));x.lineWidth=Math.max(.8,lw*(1.2+1.6*f)*(1+1.2*nr));x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}}})};
/* Diagram: Signals. A signal leaves every node that nothing points to, runs down each arrow in turn and lights the node it reaches,
   so the relationships happen in order. Then a pause, and again. Before the first signal leaves, the picture is the still. */
SIGPRE.diagram=()=>{SIGD={e:[],n:null};return()=>{SIGD=null}};
SIGPOST.diagram=(x,W,H)=>{const D=SIGD;if(!D||!D.n||!D.e.length)return;const n=D.n.length,hop=1.1,inn=new Array(n).fill(0);for(const e of D.e)inn[e[1]]++;
 const dep=new Array(n).fill(1e9),tp=SIGT.tap>0&&SG-SIGT.tap<12;let src=-1;if(tp){let bd=1e18;D.n.forEach((p,i)=>{const d=(p[0]-SIGT.tx*W)**2+(p[1]-SIGT.ty*H)**2;if(d<bd){bd=d;src=i}});dep[src]=0}else{for(let i=0;i<n;i++)if(!inn[i])dep[i]=0;if(!dep.some(v=>!v))dep[0]=0}
 for(let k=0;k<n;k++)for(const e of D.e){if(dep[e[0]]+1<dep[e[1]])dep[e[1]]=dep[e[0]]+1;if(tp&&dep[e[1]]+1<dep[e[0]])dep[e[0]]=dep[e[1]]+1}
 const md=Math.max(...dep.filter(v=>v<1e9)),per=(md+1)*hop+2.2,t=tp?SG-SIGT.tap:SG<.6?-1:((SG-.6)%per),L=D.L||8;
 for(const [a0,b0,P0,col,lw] of D.e){const rev=tp&&dep[b0]<dep[a0],a=rev?b0:a0,pts=rev?P0.slice().reverse():P0;if(dep[a]>=1e9||!pts.length)continue;const q=(t-dep[a]*hop)/hop;if(q<0||q>1)continue;const i=Math.min(pts.length-1,q*(pts.length-1)),i0=Math.floor(i),f=i-i0,p0=pts[i0],p1=pts[Math.min(pts.length-1,i0+1)],px=p0[0]+(p1[0]-p0[0])*f,py=p0[1]+(p1[1]-p0[1])*f;
  x.fillStyle=col;x.globalAlpha=.22;x.beginPath();x.arc(px,py,L*.75,0,6.2832);x.fill();x.globalAlpha=1;x.beginPath();x.arc(px,py,Math.max(2.2,lw*2.2,L*.34),0,6.2832);x.fill()}
 for(let i=0;i<n;i++){if(dep[i]>=1e9)continue;const q=t-dep[i]*hop;if(q<0||q>1.6)continue;const g=Math.exp(-q*2.2),p=D.n[i],col=(D.e.find(e=>e[1]===i||e[0]===i)||[])[3]||'#888';
  x.globalAlpha=.35*g;x.strokeStyle=col;x.lineWidth=Math.max(1.5,L*.22);x.beginPath();if(D.box&&D.box[i]){const b=D.box[i],m=L*.35*(1+q);x.rect(b[0]-m,b[1]-m,b[2]+2*m,b[3]+2*m)}else x.arc(p[0],p[1],D.nr[i]+L*.3*(1+q*2),0,6.2832);x.stroke()}
 x.globalAlpha=1};
/* Score: Playhead. The piece is read like music: a playhead travels along each staff in turn, and every mark it passes swells and
   brightens, leaves a short echo and settles back to exactly how it was drawn. */
SIGPRE.score=()=>{SIGS={glow:[],ph:null};return()=>{SIGS=null}};
function sigScore(G,W,H){const B=G&&G.bands&&G.bands.length?G.bands.slice().sort((a,b)=>a-b):null,R=B?B.length:Math.max(3,Math.min(6,Math.round(H/W*3.2))),per=3.2,tot=R*per+1.6;let t=SG<.5?-1:(SG-.5)%tot;
 if(SIGT.amt>.5){const rr=B?(()=>{let bi=0;for(let i=1;i<R;i++)if(Math.abs(B[i]-SIGT.y*H)<Math.abs(B[bi]-SIGT.y*H))bi=i;return bi})():Math.max(0,Math.min(R-1,Math.floor(SIGT.y*R)));t=rr*per+Math.max(0,Math.min(.999,SIGT.x))*per}
 const row=py=>{if(B){let bi=0;for(let i=1;i<R;i++)if(Math.abs(B[i]-py)<Math.abs(B[bi]-py))bi=i;return bi}return Math.max(0,Math.min(R-1,Math.floor(py/H*R)))};
 const r0=Math.floor(t/per);if(t>=0&&r0<R)SIGS.ph=[(t-r0*per)/per*W,B?B[r0]:(r0+.5)*H/R,B&&B.length>1?(B[1]-B[0])*.42:H/R*.42];
 return mk=>{const r=row(mk.py),hx=(t-r*per)/per*W,pass=hx-mk.px;if(t<0||pass<0)return 0;const L=Math.max(6,(mk.fam==='a'?mk.sz:mk.F)*.9),g=pass<L?1:Math.exp(-(pass-L)/(W*.05));if(g>.03)SIGS.glow.push([mk.px,mk.py,L,mk.col,g]);return g}}
SIGPOST.score=(x,W,H)=>{const S0=SIGS;if(!S0)return;for(const [px,py,L,col,g] of S0.glow){if(typeof col!=='string')continue;const rr=L*1.1,gr=x.createRadialGradient(px,py,0,px,py,rr);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=.22*g;x.fillStyle=gr;x.beginPath();x.arc(px,py,rr,0,6.2832);x.fill()}
 if(S0.ph){const [hx,hy,hh]=S0.ph,c=(PALE()||{}).s;x.globalAlpha=.45;x.strokeStyle=c?c[c.length-1]:'#888';x.lineWidth=Math.max(1,W/400);x.beginPath();x.moveTo(hx,hy-hh);x.lineTo(hx,hy+hh);x.stroke()}x.globalAlpha=1};
/* Chart: Sampling. The evidence is collected again: the samples clear, then arrive one by one from left to right, each dropping into the
   exact place it belongs, and the set holds. Every sample keeps its value, so what the chart says never changes. The still comes first. */
SIGPRE.chart=()=>{SIGC=1;return()=>{SIGC=null}};
function sigChart(X0,Y0,PW,PH){const per=13,u=(SG%per)/per;return(px,py)=>{if(u<.34)return py;const a=.37+Math.max(0,Math.min(1,(px-X0)/PW))*.5;if(u<a)return null;const k=Math.min(1,(u-a)/.035);return py-(1-sigEase(k))*PH*.07}}
/* Burst: Pulse through cells. Rings of intensity leave each source and travel out through the cells: every cell swells as a ring
   reaches it and shrinks back. The pattern never moves, only the light inside it. It fades in over the first second. */
SIGPRE.burst=()=>{SIGB=1;return()=>{SIGB=null}};
function sigBurst(cells,src,W,H,g){const fade=Math.min(1,SG/1.2);if(fade<=0||!cells.length)return;const S0=(src&&src.length?src:[[.5,H/W/2]]).map(q=>[q[0]*W,q[1]*W]),tq=SIGT.tap>0?SG-SIGT.tap:9,lam=Math.max(W,H)*.32,per=3.2,ph=SG/per,cap=g*.62;
 for(const q of cells){let d=1e18;for(const s of S0){const e=(q.x-s[0])**2+(q.y-s[1])**2;if(e<d)d=e}d=Math.sqrt(d);const w=Math.pow(Math.max(0,Math.cos(6.2832*(d/lam-ph))),6)*fade;let w2=w;if(tq<4){const dt=Math.hypot(q.x-SIGT.tx*W,q.y-SIGT.ty*H),r=tq*lam/per;w2=Math.max(w,Math.pow(Math.max(0,Math.cos(Math.min(Math.PI/2,Math.abs(dt-r)/(lam*.18)*Math.PI/2))),4)*(1-tq/4))}if(w2>.01)q.s=Math.min(Math.max(q.s,cap),q.s*(1+.6*w2))}}
/* Aurora: Folds travel. What already reads as aurora, made to travel: a fold runs along each curtain, the rays lengthen as it
   passes and the light drifts slowly sideways. The folds fade in, so the first frame is the still. */
SIGO.aurora=o=>{const f=Math.min(1,SG/1.5);o.t=o.t+SG*1.2;o.br=.55*f;o.ph=(o.ph||0)+SG*1.15};
/* City: Dusk. The buildings never move; the light does. The evening comes down and goes back up, windows switch on one by one as
   it darkens, and the cars drive along their streets with their lights on. At the start it is the still. */
SIGPRE.city=()=>{SIGK={dk:.5-.5*Math.cos(SG*6.2832/22),wins:[],cars:[]};return()=>{SIGK=null}};
const sigWM=new Map(),sigWarm=c=>{let w=sigWM.get(c);if(!w){let a=[255,200,120];try{const h=hex(c[0]==='#'?c:'#ffcc80');a=[255,210,140].map((v,i)=>Math.round(v*.72+h[i]*.28))}catch(_){}w=`rgb(${a.join(',')})`;sigWM.set(c,w)}return w};
SIGPOST.city=(x,W,H)=>{const K=SIGK;if(!K||K.dk<.003)return;const d=K.dk;x.globalCompositeOperation='multiply';const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(30,34,92,${.8*d})`);g.addColorStop(.6,`rgba(58,46,108,${.74*d})`);g.addColorStop(1,`rgba(96,58,86,${.68*d})`);x.fillStyle=g;x.fillRect(0,0,W,H);
 x.globalCompositeOperation='source-over';for(const [A,B,C,D,c] of K.wins){x.globalAlpha=Math.min(1,.2+d*1.1);x.fillStyle=sigWarm(c);x.beginPath();x.moveTo(...A);x.lineTo(...B);x.lineTo(...C);x.lineTo(...D);x.fill()}
 x.globalCompositeOperation='lighter';for(const [p,c,s] of K.cars){const r=Math.max(2,s*.22),gr=x.createRadialGradient(p[0],p[1],0,p[0],p[1],r);gr.addColorStop(0,`rgba(255,236,200,${.85*d})`);gr.addColorStop(1,'rgba(255,236,200,0)');x.globalAlpha=1;x.fillStyle=gr;x.beginPath();x.arc(p[0],p[1],r,0,6.2832);x.fill()}
 x.globalCompositeOperation='source-over';x.globalAlpha=1};
/* Formula: Harmonics. Each layer sways inside its own gap at a whole-number rate (1 to 4 per 24 s), so the figure breathes
   and is exactly itself again after one cycle; the whole drawing turns slowly with it. The live renderer already drops to a lighter preview when a frame is slow. */
SIGPRE.formula=()=>{const f=Math.min(1,SG/2);SIGM=(c,N)=>N>1?(1.9/N)*f*Math.sin(6.2832*(SG/24)*(1+(c*3)%4)+c*1.7):0;return()=>{SIGM=null}};
SIGO.formula=o=>{o.live=true;o.t=SG*14};
/* Touch while playing: temporary, never saved. One finger on the art plays with the motion; it never edits the piece, and two fingers
   still zoom. Glyphs: hold to write a ripple. Contours: drag up or down to move the tide. Score: drag along a staff to scrub.
   Diagram: tap a word and a signal leaves from it. Flow: hold to stir. Burst: tap to send a ring out. */
Object.assign(SIGT,{clk:0,fl:0,ar:1,tx:0,ty:0,id:null});const SIGTOUCH={glyphs:1,contours:1,score:1,diagram:1,flow:1,burst:1};
function sigTick(dt){const T=SIGT;T.amt=T.down?Math.min(1,T.amt+dt*3):Math.max(0,T.amt-dt*1.5);if(T.amt>0)T.clk+=dt;T.fl+=dt*2.5*T.amt}
(()=>{const cvE=()=>document.getElementById('cv'),pos=e=>{const r=cvE().getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,r]},live=new Set();
 const mine=e=>{const c=cvE();if(!c||!S.drift||!sigOn()||!SIGTOUCH[sigKind()])return false;const t=e.target;if(t!==c&&!(t&&t.closest&&t.closest('canvas,svg')&&!t.closest('button,[role=button],input,select,textarea,.sm,.bench')))return false;const [x,y]=pos(e);return x>=0&&x<=1&&y>=0&&y<=1};
 addEventListener('pointerdown',e=>{if(!mine(e)){return}live.add(e.pointerId);if(live.size>1){SIGT.down=false;SIGT.id=null;return}const [x,y,r]=pos(e);Object.assign(SIGT,{id:e.pointerId,down:true,x,y,tx:x,ty:y,t0:performance.now(),ar:r.height/r.width});e.stopImmediatePropagation();e.preventDefault()},true);
 addEventListener('pointermove',e=>{if(SIGT.id!==e.pointerId||!SIGT.down)return;const [x,y]=pos(e);SIGT.x=x;SIGT.y=y;e.stopImmediatePropagation()},true);
 const end=e=>{live.delete(e.pointerId);if(SIGT.id!==e.pointerId)return;if(SIGT.down&&performance.now()-SIGT.t0<350&&Math.hypot(SIGT.x-SIGT.tx,SIGT.y-SIGT.ty)<.04)SIGT.tap=SG||1e-3;SIGT.down=false;SIGT.id=null;e.stopImmediatePropagation()};
 addEventListener('pointerup',end,true);addEventListener('pointercancel',end,true);
 for(const t of ['click','touchstart','mousedown'])addEventListener(t,e=>{if((SIGT.down||SIGT.id!=null)&&e.target===cvE())e.stopImmediatePropagation()},true)})();
/* Nothing is drawn while the art can't be seen: another page over it (Choose a medium, the Collection, History, Settings), or the
   app in the background. Time stands still meanwhile, so it carries on from the same moment. */
function uwCovered(){if(document.hidden)return true;const c=document.getElementById('cv');if(!c||!c.offsetWidth)return true;const B=document.body.classList;if(B.contains('album-open')||B.contains('histOpen')||B.contains('sheet-more')||B.contains('smAway'))return true;const pk=document.getElementById('smPick');return!!(pk&&!pk.hidden&&pk.offsetWidth)}
window.uwCovered=uwCovered;
window.__SIG={get SG(){return SG},set SG(v){SG=v},render:()=>render(),on:()=>sigOn(),touch:SIGT,tick:sigTick,hold:v=>{SG=+v||0;SIGKEY=S.kind+'|'+S.seed+'|'+S.preset}};

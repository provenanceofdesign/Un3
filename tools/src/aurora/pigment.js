/* ===== Aurora on a background that is not dark (2026-12-25.palette).
   On a dark sky light adds up, so auroraDraw paints with 'lighter'. On a pale sky there is nothing left to add to: every colour ran to white.
   Here the same curtains, in the same places, are laid down as pigment: the palette's colours cover the sky instead of brightening it, and
   where rays overlap they deepen in their own hue. The colours are the palette's own, strongest at the foot and nearest the sky at the tips. ===== */
/* null = dark sky, light adds up · 'pale' = pigment · 'mid' = body colour on a coloured ground (Klein, Dusk, Fog), where the light colours carry it */
let AUGF;/* the ground being painted right now, while a sky between two ways of painting is drawn both ways */
function auGround(){if(S.kind!=='aurora'||!tnNew())return null;if(AUGF!==undefined)return AUGF;const [q,g,k]=auMix(relL(hex(PALE().bg)));return k<.5?q:g}
/* [ground, next ground, how far between them]. A background that sits between two of them is painted both ways and mixed, so a small change of background
   is always a small change of picture. Every built-in palette sits clear of the two mixing ranges */
function auMix(L){return L<.18?[null,'mid',sstep(.038,.066,L)]:['mid','pale',sstep(.3,.44,L)]}
/* the glow that goes with it: [does it add light, its strength] */
function auHalo(L){const u=L<.18?0:auMix(L)[2],m=L<.18?auMix(L)[2]:1;return u<.5?[true,(.42-.16*m)*(1-2*u)]:[false,.6*(2*u-1)]}
let AUBC=null;
function auBoth(x,W,H,r,C,o,q,g,k){const tape=[];let i=0;AUGF=q;try{auroraDraw(x,W,H,()=>{const v=r();tape.push(v);return v},C,o);
  const cw=x.canvas.width,ch=x.canvas.height;if(!AUBC)AUBC=document.createElement('canvas');if(AUBC.width!==cw||AUBC.height!==ch){AUBC.width=cw;AUBC.height=ch}const y=AUBC.getContext('2d');y.setTransform(1,0,0,1,0,0);y.globalAlpha=1;y.globalCompositeOperation='source-over';y.clearRect(0,0,cw,ch);y.setTransform(x.getTransform());
  AUGF=g;auroraDraw(y,W,H,()=>i<tape.length?tape[i++]:r(),C,o);x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=k;x.drawImage(AUBC,0,0);x.restore()}finally{AUGF=undefined}}
/* [foot, middle, tip] for curtain c. Near-black stays with the stars and the land while the palette has anything else to paint with */
/* the palette without its near-blacks, unless that is all it has */
function auSoft(L){const M=L.filter(h=>relL(hex(h))>.06);return M.length?M:L}
/* which colour goes where depends on which are lighter than the sky and which stand out most. Read a little to each side of the chosen background and averaged,
   so a colour that changes place does it gradually. Palettes that are not near such a change get exactly their own colours */
function auPigCols(p,c,hi){const [l,ch,h]=toLCh(p.bg),R=[-1,-.67,-.33,0,.33,.67,1].map(d=>auPigPick(d?{...p,bg:fromLCh(Math.max(0,Math.min(1,l+d*.025)),ch,h)}:p,c,hi)),W=[1,2,3,4,3,2,1];
 return[0,1,2].map(i=>{if(R.every(q=>q[i]===R[3][i]))return R[3][i];const q=[0,0,0];R.forEach((r,j)=>hex(r[i]).forEach((v,z)=>q[z]+=v*W[j]/16));return'#'+q.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')})}
function auPigPick(p,c,hi){let L=tnList(p,.05);if(L.length>2){const M=auSoft(L);if(M.length>1)L=M}
 if(L.length<2&&hexOk(p.a)&&tnGap(p.a,p.bg)>.05&&!L.includes(p.a))L.push(p.a);
 /* on a coloured ground the light stays light: the colours on the other side of the ground wait for the land and the accent */
 if(auGround()==='mid'){const b=relL(hex(p.bg)),M=L.filter(h=>relL(hex(h))>b);if(M.length>1)L=M}
 /* a palette of several hues gives each curtain its own; a palette of tones fades from its strongest */
 const hues=L.filter(h=>toLCh(h)[1]>.035),many=hues.length>2,G=many?hues:L,n=G.length,f=many?c%n:Math.min(c%2,n-1);
 const foot=hi&&hexOk(p.a)?p.a:G[f],rest=G.filter(h=>h!==foot).sort((a,b)=>tnGap(a,foot)-tnGap(b,foot));
 const mid=many?rest[0]:G[Math.min(n-1,f+1)],tip=many?rest[1]||rest[0]:G[Math.min(n-1,f+2)];return[foot,mid||foot,tip||mid||foot]}
/* the palette's colour nearest the sky, for the glow low over the horizon. Where two are equally near they are mixed, so it never jumps from one to the other */
function auPigNear(p){const L=tnList(p,.05),d=L.map(h=>tnGap(h,p.bg)),m=Math.min(...d),q=[0,0,0];let n=0;L.forEach((h,i)=>{const w=Math.exp((m-d[i])/.012)*(L.length>1?.001+sstep(.05,.062,d[i]):1);n+=w;hex(h).forEach((v,j)=>q[j]+=v*w)});return'#'+q.map(v=>Math.round(v/n).toString(16).padStart(2,'0')).join('')}
function auPigSky(x,W,H,p,g){const soft=auPigNear(p),b=x.createLinearGradient(0,0,0,H),at=k=>pwMixHex(p.bg,soft,k);
 b.addColorStop(0,p.bg);b.addColorStop(.5,p.bg);b.addColorStop(1,at(g==='pale'?.3:.38));x.fillStyle=b;x.fillRect(0,0,W,H)}
function auPigCurtain(a,F,K){const {W,H,n,t,drift,o,AT,lo,CWd,step,rw,fq,amp,few,rgba,g,ex}=F,{c,x,base,tall,col}=K,
 grad=(s)=>{const q=a.createLinearGradient(0,.1,0,-1);q.addColorStop(0,rgba(col[0],0));q.addColorStop(.05,rgba(col[0],.3));q.addColorStop(.1,rgba(col[0],1));q.addColorStop(.24,rgba(col[0],.72));q.addColorStop(.5,rgba(col[1],.52*s));q.addColorStop(.78,rgba(col[2],.26*s));q.addColorStop(1,rgba(col[2],0));return q},body=grad(1),R=[];
 for(let px=-40;px<W+40;px+=step){const u=px/W-x;let e=sstep(lo-.22,lo+.3,n(u/CWd*1.7+c*5.1+drift*.4,9.3+c*2.7))*sstep(lo-.2,lo+.3,n(u/CWd*.7+c*2.3+40,3.1+c));if(few)e=.3+.7*e;e=Math.min(1,e*ex);if(e<.01)continue;
  const py=base+amp*((fbm2(n,u*fq+c*3.3+drift,c*1.7)-.5)*2.4+.35*Math.sin(u*fq*7+c*2+(o.sw?o.sw*1.5*Math.sin(o.ph+u*5):0))),
   hh=tall*(.55+fbm2(n,u*2.2+c*2.2+drift*1.3,4+c)*.9)*(o.br?1+o.br*.5*Math.sin(o.ph*1.3+u*9+c):1)*(.25+.75*e),
   str=Math.pow(fbm2(n,u*55+c*11+drift*4,c*.7+t*.02),.6+AT*3)*(1+AT*1.3);R.push([px,py,hh,e,str])}
 a.fillStyle=body;const ray=(q,al,w)=>{if(al<.012)return;a.globalAlpha=Math.min(1,al);a.save();a.translate(q[0],q[1]);a.scale(1,q[2]);a.fillRect(-w/2,-1,w,1.1);a.restore()};
 /* an even wash first, so a pale colour covers the sky in its own value; then the rays. A pale colour deepens where they gather, a strong one is already strong */
 a.globalCompositeOperation='source-over';for(const q of R)ray(q,(.1+.34*q[4])*q[3],rw);
 const mu=g==='pale'?1-sstep(.33,.39,tnGap(col[0],PALE().bg)):0;for(const [op,k] of [['multiply',mu],['source-over',1-mu]])if(k>.004){a.globalCompositeOperation=op;for(const q of R)ray(q,(.02+.5*q[4])*q[3]*k,rw)}a.globalCompositeOperation='source-over'}
/* the strongest colour that is darker than the sky, or the sky's own colour in shade when the palette only goes lighter */
function auPigDeep(p){const b=relL(hex(p.bg)),L=tnList(p,.12).filter(h=>relL(hex(h))<b*.8);if(L.length)return L[0];const [l,c,h]=toLCh(p.bg);return fromLCh(l*.55,c*.9,h)}
function auPigLand(x,a,W,H,HZ,p,g){const Hy=H*(1-HZ),k=a.getTransform().a||1,cw=a.canvas.width,ch=a.canvas.height,hp=Math.round(Hy*k),deep=auPigDeep(p),q=x.createLinearGradient(0,Hy,0,H);
 /* the land belongs to the same air as the sky: the palette's strongest colour seen through distance, deeper toward the viewer */
 const wet=S.auRef==='on';q.addColorStop(0,pwMixHex(p.bg,deep,wet?.2:.42));q.addColorStop(1,pwMixHex(p.bg,deep,wet?.5:.72));x.fillStyle=q;x.fillRect(0,Hy,W,H-Hy);
 a.save();a.setTransform(1,0,0,1,0,0);let tmp=null;if(wet){tmp=document.createElement('canvas');tmp.width=cw;tmp.height=ch;tmp.getContext('2d').drawImage(a.canvas,0,0)}a.clearRect(0,hp,cw,ch-hp);
 if(tmp){const sh=Math.max(2,Math.round(3*k)),sq=hp/Math.max(1,ch-hp);for(let y=hp;y<ch;y+=sh){const d=y-hp,sy=Math.round(hp-(d+sh)*sq);if(sy<0)break;a.globalAlpha=Math.min(1,.8*(1-d/Math.max(1,ch-hp))+.1);const off=Math.sin(d*.09/k)*Math.min(6*k,d*.05);a.drawImage(tmp,0,sy,cw,Math.max(1,Math.round(sh*sq)),off,y,cw,sh)}}
 a.restore();x.save();x.globalAlpha=.4;x.strokeStyle=pwMixHex(p.bg,deep,.7);x.lineWidth=Math.max(1,W/900);x.beginPath();x.moveTo(0,Hy);x.lineTo(W,Hy);x.stroke();x.restore()}
function auPigDraw(x,W,H,r,o,g){const p=PALE(),t=o.t||0,HZ=AUO.hz(),NC=AUO.count(o.d),step=Math.max(1,W/650),sid=o.sid,rgba=(h,al)=>{const [R,G,B]=hex(h);return`rgba(${R},${G},${B},${al})`};
 auPigSky(x,W,H,p,g);
 /* stars are small, so they take the palette's strongest colour, held to a readable difference from the sky */
 const L=tnList(p,.05),star=tnHold(L[0],p.bg,g==='pale'?4.5:3),rest=L.slice(1,4).map(h=>tnHold(h,p.bg,3));auStarsDraw(x,W,H,o,g==='pale'?[star,...rest]:[...rest,star]);
 if(window.__auPost)try{window.__auPost(x,W,H,o,'behind')}catch(e){console.warn(e)}
 const cw=x.canvas.width,ch=x.canvas.height;if(!AOC)AOC=document.createElement('canvas');if(AOC.width!==cw||AOC.height!==ch){AOC.width=cw;AOC.height=ch}const a=AOC.getContext('2d');a.setTransform(1,0,0,1,0,0);a.globalAlpha=1;a.globalCompositeOperation='source-over';a.clearRect(0,0,cw,ch);a.setTransform(x.getTransform());
 const F={W,H,o,t,n:vnz(r),drift:t*.035,few:!!+S.auCur,AT:S.auStr==null?.5:+S.auStr,lo:.36+(S.auGap==null?.5:+S.auGap)*.3,CWd:S.auW?Math.max(.2,+S.auW):1,step,rw:step*2.2,fq:.5+o.sc*.35,amp:H*(.05+.07*Math.min(2,o.w)),rgba,g,ex:AUO.lift(NC)};
 const LXP=Array.isArray(S.lxPaths)&&S.lxPaths.length&&(+S.lxPathOn===1||+S.lxPathOn===2);
 for(let c=0;c<(LXP&&+S.lxPathOn===1?0:NC);c++){const K=auCurtainAt(c,NC,F,[p.bg,p.bg],HZ);K.col=auPigCols(p,c,o.hl&&hr(sid,c*97+5,9)<.12*o.hk);auPigCurtain(a,F,K)}
 /* v171 shaped light on a pale or coloured sky: painted with the same colours the curtains take, tip first, foot last (the order light.js reads) */
 const LXG=LXP?(()=>{const q=[];for(let c=0;c<3;c++){const k=auPigCols(p,c,false);for(const h of [k[2],k[1],k[0]])if(!q.includes(h))q.push(h)}return q})():null;
 if(LXP)try{lxPaths(a,{rgba},LXG,W,H,o,F.n,0)}catch(e){console.warn(e)}
 a.globalAlpha=1;if(HZ>0)auPigLand(x,a,W,H,HZ,p,g);if(LXP)try{lxPaths(a,{rgba},LXG,W,H,o,F.n,1)}catch(e){console.warn(e)}
 const sc=x.getTransform().a||1;x.save();x.setTransform(1,0,0,1,0,0);const lay=(b,al)=>{x.globalAlpha=al;if(!b)x.drawImage(AOC,0,0);else if(uwDif())UWB.img(x,AOC,b*sc*UWB.rel(cw/sc,ch/sc));else{x.filter=`blur(${Math.max(1,Math.round(b*sc))}px)`;x.drawImage(AOC,0,0);x.filter='none'}};
 /* less blur than on a dark sky: a halo carries light there, here it only greys the paper */
 lay(16,.4);lay(3,.45);lay(0,.8);x.restore();x.globalAlpha=1;x.globalCompositeOperation='source-over';
 if(window.__auPost)try{window.__auPost(x,W,H,o,'front')}catch(e){console.warn(e)}}

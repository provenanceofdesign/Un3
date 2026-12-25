/* ===== Burst v2 (Rin 12-12, spec type-burst.md "Revision 12-12"): "A halftone of nothing."
   One direction: tone field -> screen -> cell -> colour -> plates. Pieces stamped before rver burst2 keep the old symbol renderer (buSym). ===== */
const BU=(()=>{const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v;
 const SH=['dot','square','line','cross','diamond','triangle','heart','star','letter'],SHN={dot:'Dots',square:'Squares',line:'Lines',cross:'Crosses',diamond:'Diamonds',triangle:'Triangles',heart:'Hearts',star:'Stars',letter:'Letters'};
 /* Hearts + Stars (Rin 12-12 9:56 PM): unit outlines, scaled by cell size like the other shapes */
 const HEARTU=(()=>{const P=[];for(let i=0;i<28;i++){const t=i/28*Math.PI*2,sx=Math.sin(t);P.push([16*sx*sx*sx/16,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/16+.18])}return P})(),STARU=(()=>{const P=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?.5:1.25;P.push([Math.cos(a)*r,Math.sin(a)*r+.1])}return P})();
 const STRETCH={square:1,line:1,diamond:1,triangle:1,heart:1,star:1};
 const PAT={rays:{n:'Rays',src:1,d:'Spokes from each source.'},rings:{n:'Rings',src:1,d:'Concentric waves from each source.'},spiral:{n:'Spiral',src:1,d:'Arms winding out from each source.'},waves:{n:'Waves',d:'Parallel bands.'},gradient:{n:'Gradient',d:'One smooth ramp.'},cloud:{n:'Cloud',d:'Soft noise.'},grain:{n:'Grain',d:'Per-cell noise.'}};
 const PP={rays:{rays:12,sharp:3,falloff:.6,rayvar:0,curve:0,ring:0,ringr:.7,twist:0},rings:{spacing:.05,falloff:1},spiral:{spacing:.06,arms:3},waves:{direction:0,wavelength:.08,warp:.5},gradient:{direction:90},cloud:{scale:.6,seed:3},grain:{rough:1.4,seed:3}};
 const SCR={square:'Square',staggered:'Staggered',radial:'Radial',scattered:'Scattered'},COMB={brightest:'Brightest',add:'Add',interfere:'Interfere'};
 const MIX={shuffled:'Shuffled',tone:'By tone',source:'By source'},APP={solid:'Solid',outline:'Outline',soft:'Soft'},MOD={size:'Size',opacity:'Opacity',weight:'Weight',density:'Density'};
 const ORI={upright:'Upright',screen:'Along the grid',field:'Along the pattern',radial:'Outward',tangential:'Around the source',random:'Random'};
 const MAPS={intensity:{n:'By light and dark',ord:1,d:'Colour follows how strong the tone is at each cell.'},position:{n:'By position',ord:1,d:'Colour runs across the canvas.'},source:{n:'By source',d:'Each source takes the next palette colour.'},shape:{n:'By shape',d:'Each cell shape takes its own colour.'},region:{n:'By region',d:'Soft patches of colour, independent of the tone.'},random:{n:'Random',d:'Each cell picks a palette colour at random.'},function:{n:'In ripples',ord:1,d:'A wave of the light and dark picks the colour.'}};
 const DV0={bxShape:['dot'],bxChars:'UNWRITTEN',bxCharsAll:false,bxMix:'shuffled',bxApp:'solid',bxCell:1,bxLo:0,bxHi:1.1,bxAsp:0,bxMod:'size',bxForm:'none',bxFX:null,bxFY:null,bxFS:1,bxFR:0,bxFN:1,bxFG:1.15,bxFA:'row',bxPat:'rays',bxP:{},bxSrc:[[.5,.45,1,1]],bxComb:'brightest',bxScr:'staggered',bxAng:0,bxDen:60,bxRc:'each',bxSpokes:'off',bxOri:'upright',bxEmpty:0,bxBal:1,bxPl:1,bxPlOff:.3,bxPlAng:30,bxRng:{},bxOrder:[],bxOref:'nearest',bxResp:null};
 /* burst3 (Rin's Marks review 12-12): a range per modulation, explicit shape order, stretch + rotation from the resulting geometry */
 const RLIM={size:[0,1.5],opacity:[0,1],weight:[0,1.5],density:[0,1]},RDEF={size:[0,1.1],opacity:[.15,1],weight:[.1,1.1],density:[.15,1]};
 const SALT={density:7001,orient:7013,shape:7027,colour:7039};
 const v5=v=>{const i=RVERS.indexOf(v.rver||'legacy');return(i<0?RVERS.length:i)>=RVERS.indexOf('2026-12-12.burst5')};
 const v4=v=>{const i=RVERS.indexOf(v.rver||'legacy');return(i<0?RVERS.length:i)>=RVERS.indexOf('2026-12-12.burst4')};
 const COMBOK=p=>p==='rays'?['brightest','add']:['brightest','add','interfere'];
 const v3=v=>{const i=RVERS.indexOf(v.rver||'legacy');return(i<0?RVERS.length:i)>=RVERS.indexOf('2026-12-12.burst3')};
 const rng=(v,mod)=>{const r=(v.bxRng||{})[mod];if(r&&isFinite(r.lo)&&isFinite(r.hi))return[+r.lo,+r.hi];if(Array.isArray(r)&&r.length===2&&isFinite(r[0])&&isFinite(r[1]))return[+r[0],+r[1]];if(mod==='size'||mod==='weight')return[v.bxLo==null?0:+v.bxLo,v.bxHi==null?1.1:+v.bxHi];return RDEF[mod].slice()};
 const order=v=>{if(!v3(v)||v.bxMix==='shuffled')return v.bxShape;const O=Array.isArray(v.bxOrder)?v.bxOrder:[];return[...O.filter((s,i)=>v.bxShape.includes(s)&&O.indexOf(s)===i),...v.bxShape.filter(s=>!O.includes(s))]};
 const CAP=60000,CAPFX=36000;
 /* Response curve (Rin 12-14 Round 2 A: response relationship kept separate from cell size, property and cutoff).
   bxResp {p:[x1,y1,x2,y2], n:steps}: a cubic curve from (0,0) to (1,1) through two handles, optional steps. null = no curve. */
 const respFn=R=>{if(!R||!Array.isArray(R.p)||R.p.length!==4)return null;const [x1,y1,x2,y2]=R.p.map(Number),n=Math.round(+R.n||0);
  if(Math.abs(x1-y1)<1e-4&&Math.abs(x2-y2)<1e-4&&n<2)return null;
  const bx=t=>3*(1-t)*(1-t)*t*x1+3*(1-t)*t*t*x2+t*t*t,by=t=>3*(1-t)*(1-t)*t*y1+3*(1-t)*t*t*y2+t*t*t;
  return u=>{u=u<0?0:u>1?1:u;let lo=0,hi=1,t=u;for(let k=0;k<22;k++){t=(lo+hi)/2;if(bx(t)<u)lo=t;else hi=t}let y=by(t);y=y<0?0:y>1?1:y;if(n>=2)y=Math.round(y*(n-1))/(n-1);return y}};
 const cfg=ov=>{const o={},src={...S,...(ov||{})};o.rver=src.rver;for(const k in DV0)o[k]=src[k]==null?(typeof DV0[k]==='object'?JSON.parse(JSON.stringify(DV0[k])):DV0[k]):src[k];o.bxShape=SH.filter(k=>(o.bxShape||[]).includes(k));if(!o.bxShape.length)o.bxShape=['dot'];if(!PAT[o.bxPat])o.bxPat='rays';if(!Array.isArray(o.bxSrc)||!o.bxSrc.length)o.bxSrc=[[.5,.45,1,1]];return o};
 const pp=v=>({...PP[v.bxPat],...((v.bxP||{})[v.bxPat]||{})});
 const usesSrc=v=>!!PAT[v.bxPat].src;
 /* Letters from every bundled alphabet (bxCharsAll); otherwise the typed characters in JetBrains Mono */
 const ALLK=['latin','greek','cyrillic','cjk','kana','hangul','arabic','hebrew','devanagari','thai','georgian','runic'];let ALLC=null;
 const chars=v=>{if(v.bxCharsAll){if(!ALLC){ALLC=[];try{for(const k of ALLK)if(SETS[k])ALLC.push(...[...SETS[k].c].filter(c=>c.trim()))}catch(e){}}if(ALLC.length)return ALLC}const s=[...String(v.bxChars||'')].filter(c=>/^[\x21-\x7E\xA1-\xFF]$/.test(c));return s.length?s:['A']};
 const ALLF='"JetBrains Mono","Noto Sans","Noto Sans JP","Noto Sans KR","Noto Sans Arabic","Noto Sans Hebrew","Noto Sans Devanagari","Noto Sans Thai","Noto Sans Georgian","Noto Sans Runic"';let ALLL=0;const allFonts=()=>{if(ALLL)return ALLL===2;ALLL=1;try{Promise.all(['Noto Sans','Noto Sans JP','Noto Sans KR','Noto Sans Arabic','Noto Sans Hebrew','Noto Sans Devanagari','Noto Sans Thai','Noto Sans Georgian','Noto Sans Runic'].map(f=>document.fonts.load('16px "'+f+'"'))).then(()=>{ALLL=2;try{req()}catch(_){}},()=>{ALLL=2})}catch(e){ALLL=2}return false};
 const symmetric=v=>v3(v)?v.bxShape.every(s=>s==='dot')&&!(+v.bxAsp):v.bxShape.every(s=>s==='dot')&&v.bxMod!=='weight';
 const legacy=()=>typeof rverAtLeast==='function'&&!rverAtLeast('2026-12-12.burst2');
 /* deterministic hash noise */
 const h2=(i,j,s)=>{let h=(i*374761393+j*668265263+s*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
 const vnoise=(x,y,sc,seed)=>{let out=0,amp=1,tot=0;for(let o=0;o<4;o++){const n=4*Math.pow(2,o)*sc+2,gx=x*n,gy=y*n,i=Math.floor(gx),j=Math.floor(gy);let fx=gx-i,fy=gy-j;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);const s2=seed*31+o;const v=h2(i,j,s2)*(1-fx)*(1-fy)+h2(i+1,j,s2)*fx*(1-fy)+h2(i,j+1,s2)*(1-fx)*fy+h2(i+1,j+1,s2)*fx*fy;out+=v*amp;tot+=amp;amp*=.5}return out/tot};
 /* tone field at points (x,y in units of canvas width) */
 /* Form placement/size/rotation/copies (12-13). All defaults = identity: the original form object is returned untouched. */
 function formCopies(f,v,W,H){const bb=f.bb,ox=(bb[0]+bb[2])/2,oy=(bb[1]+bb[3])/2,bw=bb[2]-bb[0],bh=bb[3]-bb[1],sc=v.bxFS==null?1:Math.max(.05,+v.bxFS),rt=(+v.bxFR||0)*Math.PI/180,n=Math.max(1,Math.min(24,Math.round(+v.bxFN||1))),gp=v.bxFG==null?1.15:+v.bxFG,ar=v.bxFA||'row',cx=v.bxFX==null?ox:+v.bxFX*W,cy=v.bxFY==null?oy:+v.bxFY*H,co=Math.cos(rt),si=Math.sin(rt),L=[];
  for(let i=0;i<n;i++){let dx=0,dy=0;if(n>1){if(ar==='grid'){const c=Math.ceil(Math.sqrt(n)),r=Math.ceil(n/c),q=i%c,j=Math.floor(i/c);const inR=j<r-1?c:n-c*(r-1),lx=(q-(inR-1)/2)*gp*bw*sc,ly=(j-(r-1)/2)*gp*bh*sc;dx=lx*co-ly*si;dy=lx*si+ly*co}else if(ar==='ring'){const R=gp*Math.max(bw,bh)*sc*.5/Math.sin(Math.PI/Math.max(2,n)),a=rt+i/n*Math.PI*2-Math.PI/2;dx=Math.cos(a)*R;dy=Math.sin(a)*R}else{const lx=(i-(n-1)/2)*gp*bw*sc;dx=lx*co;dy=lx*si}}L.push({x:cx+dx,y:cy+dy})}
  return{ox,oy,sc,co,si,L}}
 function formXf(f,v,W,H){if(!f)return f;const id=v.bxFX==null&&v.bxFY==null&&(v.bxFS==null||+v.bxFS===1)&&!+v.bxFR&&!(+v.bxFN>1);if(id)return f;const C=formCopies(f,v,W,H);
  return{...f,copies:C,inside:(x,y)=>{for(const c of C.L){const px=x-c.x,py=y-c.y,lx=(px*C.co+py*C.si)/C.sc+C.ox,ly=(-px*C.si+py*C.co)/C.sc+C.oy;if(f.inside(lx,ly))return true}return false}}}
 function field(v,X,Y,N,aspH,tt){const p=v.bxPat,P=pp(v),T=new Float32Array(N),D=new Float32Array(N),I=new Uint8Array(N),src=v.bxSrc,V4=v4(v);let comb=src.length<2?'brightest':v.bxComb;if(V4&&!COMBOK(p).includes(comb))comb='add';
  if(!PAT[p].src){const ang=(+P.direction||0)*Math.PI/180,ca=Math.cos(ang),sa=Math.sin(ang);let mn=1e9,mx=-1e9;
   for(let i=0;i<N;i++){const x=X[i],y=Y[i],u=x*ca+y*sa,w=-x*sa+y*ca;let t;
    if(p==='waves'){const wl=Math.max(.004,+P.wavelength||.08),wp=+P.warp||0;t=.5+.5*Math.sin(TAU*(u+tt*.02+wp*.05*Math.sin(TAU*w/(wl*4)))/wl)}
    else if(p==='gradient'){t=u;if(u<mn)mn=u;if(u>mx)mx=u}
    else if(p==='grain'){t=Math.pow(h2(Math.round(x*9973),Math.round(y*9973),(+P.seed|0)+11),+P.rough||1.4)}
    else{t=vnoise(x,(y/aspH)+tt*.004,+P.scale||.6,+P.seed|0);t=clamp((t-.25)/.5,0,1)}
    T[i]=t;D[i]=ang}
   if(p==='gradient'){const r=mx-mn||1;for(let i=0;i<N;i++)T[i]=clamp((T[i]-mn)/r,0,1)}return{T,D,I}}
  const ns=src.length,V=comb==='brightest'?null:new Float32Array(N),Q=V4&&comb==='add'?new Float32Array(N).fill(1):null,fall=P.falloff==null?1:+P.falloff;
  let seen=false;
  for(let si=0;si<ns;si++){const[cx,cy,sc0,it0]=src[si],sc=Math.max(.01,+sc0||1),it=it0==null?1:+it0;let LR=null;
   if(p==='rays'&&+P.rayvar){const n=Math.max(1,Math.round(+P.rays||12));LR=new Float32Array(n+1);for(let q=0;q<=n;q++)LR[q]=1-(+P.rayvar)*h2(si*977+q,q,(+v.seedN|0)+3)}
   for(let i=0;i<N;i++){const dx=(X[i]-cx)/sc,dy0=(Y[i]-cy)/sc,cu=+P.curve||0,dy=dy0-cu*dx*dx*.6,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx);let t;
    if(p==='rays'){const n=Math.max(1,+P.rays||12),sharp=+P.sharp||0,aa=a+(+P.twist||0)*r+tt*.01,k=(((aa/TAU*n)%1)+1)%1,ri=((Math.floor((aa+Math.PI)/TAU*n)%Math.max(1,Math.round(n)))+Math.round(n))%Math.max(1,Math.round(n)),Lr=LR?LR[ri]:1,an=sharp>0?Math.pow(Math.max(0,Math.cos(k*TAU)),sharp):1;
     t=an*Math.pow(clamp(1-r/Math.max(.01,Lr),0,1),fall);const rc=+P.ring||0;if(rc)t=t*(1-rc)+rc*Math.exp(-Math.pow((r-(+P.ringr||.7)*Lr)/.06,2))*Math.sqrt(an)}
    else if(p==='rings'){const sp=Math.max(.002,+P.spacing||.05);t=.5+.5*Math.cos(TAU*(r*sc/sp-tt*.05));if(comb!=='interfere')t*=Math.pow(clamp(1-r/1.6,0,1),fall*.3)}
    else{const sp=Math.max(.002,+P.spacing||.06),arms=+P.arms||3;t=.5+.5*Math.cos(arms*a+TAU*(r*sc/sp-tt*.05))}
    t*=it;
    if(!seen||t>T[i])I[i]=si;
    if(comb==='brightest'){if(!seen||t>T[i]){T[i]=t;D[i]=a}}else{if(Q)Q[i]*=1-clamp(t,0,1);else if(V4)V[i]+=(2*t/Math.max(1e-6,it)-1)*it/ns;else V[i]+=comb==='add'?t:t/ns;if(!seen||t>T[i]){D[i]=a;T[i]=Math.max(T[i],t)}}}
   seen=true}
  if(Q)for(let i=0;i<N;i++)T[i]=1-Q[i];
  else if(V4&&comb==='interfere')for(let i=0;i<N;i++)T[i]=clamp((V[i]+1)/2,0,1);
  else if(comb==='add')for(let i=0;i<N;i++)T[i]=clamp(V[i],0,1);
  else if(comb==='interfere'){let mn=1e9,mx=-1e9;for(let i=0;i<N;i++){if(V[i]<mn)mn=V[i];if(V[i]>mx)mx=V[i]}const r=mx-mn||1;for(let i=0;i<N;i++)T[i]=(V[i]-mn)/r}
  else for(let i=0;i<N;i++)T[i]=clamp(T[i],0,1);
  return{T,D,I}}
 /* screen lattice */
 function screen(v,W,H,g,angDeg,seed){const sc=v.bxScr,ang=angDeg*Math.PI/180,X=[],Y=[],R=[],own=[],KA=[],KB=[];
  if(sc==='square'||sc==='staggered'){const Rn=Math.ceil(Math.hypot(W,H)/g/2)+2,ca=Math.cos(ang),sa=Math.sin(ang);for(let jj=-Rn;jj<=Rn;jj++)for(let ii0=-Rn;ii0<=Rn;ii0++){let ii=ii0,j2=jj;if(sc==='staggered'){ii=ii0+.5*(((jj%2)+2)%2);j2=jj*.866}const x=W/2+(ii*ca-j2*sa)*g,y=H/2+(ii*sa+j2*ca)*g;if(x<-g||x>W+g||y<-g||y>H+g)continue;X.push(x);Y.push(y);R.push(ang);KA.push(ii0);KB.push(jj)}}
  else if(sc==='radial'){const src=v.bxSrc,rc=v4(v)?rcOf(v):(v.bxRc==='first'?'s0':'each'),cen=(rc==='art'?[[.5,H/W/2]]:rc==='each'?src:[src[Math.min(src.length-1,+rc.slice(1)||0)]]).map(s=>[s[0]*W,s[1]*W]),n=Math.max(1,Math.round(+pp(v).rays||12)),sp=v.bxSpokes==='on'&&v.bxPat==='rays';
   cen.forEach(([cx,cy],ci)=>{const Rm=Math.hypot(Math.max(Math.abs(cx),Math.abs(W-cx)),Math.max(Math.abs(cy),Math.abs(H-cy)))+g;for(let ri=0;ri<=Rm/g+1;ri++){const r=ri*g;let k=ri?Math.max(6,Math.floor(TAU*r/g)):1;if(sp&&ri)k=n*Math.max(1,Math.round(TAU*r/g/n));const off=sp?0:ri*.37;for(let q=0;q<k;q++){const a=q/k*TAU+off+ang,x=cx+r*Math.cos(a),y=cy+r*Math.sin(a);if(x<-g||x>W+g||y<-g||y>H+g)continue;X.push(x);Y.push(y);R.push(a);own.push(ci);KA.push(ri+ci*4099);KB.push(q)}}});
   if(cen.length>1){const keep=[];for(let i=0;i<X.length;i++){let b=0,bd=1e18;cen.forEach(([cx,cy],ci)=>{const d=(X[i]-cx)**2+(Y[i]-cy)**2;if(d<bd){bd=d;b=ci}});if(b===own[i])keep.push(i)}return{X:keep.map(i=>X[i]),Y:keep.map(i=>Y[i]),R:keep.map(i=>R[i]),KA:keep.map(i=>KA[i]),KB:keep.map(i=>KB[i])}}}
  else{const n=Math.ceil(W/g)+2,m=Math.ceil(H/g/.866)+2,jit=.42;for(let jj=-1;jj<m;jj++)for(let ii=-1;ii<n;ii++){const x=(ii+.5*(((jj%2)+2)%2)+(h2(ii,jj,seed)*2-1)*jit)*g,y=(jj*.866+(h2(ii,jj,seed+7)*2-1)*jit)*g;if(x<-g||x>W+g||y<-g||y>H+g)continue;X.push(x);Y.push(y);R.push(h2(jj,ii,seed+3)*TAU);KA.push(ii);KB.push(jj)}}
  return{X,Y,R,KA,KB}}
 /* sources have a lasting identity (Rin 12-12): src[4] is the id; pieces saved without ids use position+1, so they render the same */
 const sid=(src,i)=>src[i]&&src[i][4]!=null?+src[i][4]:i+1;
 const posOfRef=(v,r)=>{if(/^i\d+$/.test(r||'')){const id=+r.slice(1);for(let i=0;i<v.bxSrc.length;i++)if(sid(v.bxSrc,i)===id)return i;return -1}if(/^s\d+$/.test(r||'')){const k=+r.slice(1);return k<v.bxSrc.length?k:-2}return -3};
 function rcOf(v){if(!usesSrc(v))return'art';const r=v.bxRc||'each';if(r==='first')return's0';if(r==='art'||r==='each')return r;const k=posOfRef(v,r);return k>=0?'s'+k:k===-2?'s0':'each'}
 function orefOf(v){const r=v.bxOref||'nearest';if(r==='nearest'||r==='strongest')return r;const k=posOfRef(v,r);return k>=0?'s'+k:k===-2?'s0':'nearest'}
 const v6=v=>{const i=RVERS.indexOf(v.rver||'legacy');return(i<0?RVERS.length:i)>=RVERS.indexOf('2026-12-12.burst6')};
 const v7=v=>{const i=RVERS.indexOf(v.rver||'legacy');return(i<0?RVERS.length:i)>=RVERS.indexOf('2026-12-25.starts')};
 const STROKED=v=>v.bxShape.filter(s=>s==='line'||s==='cross'||v.bxApp==='outline');
 const modOf=v=>v.bxMod==='weight'&&v6(v)&&!STROKED(v).length?'size':v.bxMod;
 function count(v,W,H,g){return(v.bxScr==='staggered'||v.bxScr==='scattered'?1.155:v.bxScr==='radial'?1.1:1)*W*H/(g*g)}
 /* the drawing */
 function layer(x,W,H,v,C,o,plate,info,LJ){const k=Math.abs(x.getTransform().a)||1,den=clamp(+v.bxDen||60,1,600);let g=W/den;
  const fx=(+S.bloom>0)||v.bxApp==='soft',cap=(fx?CAPFX:CAP)/Math.max(1,LJ.n);let est=count(v,W,H,g);if(est>cap){g*=Math.sqrt(est/cap);info.lim=true;let cd=Math.floor(W/g);while(cd>1&&count(v,W,H,W/cd)>cap)cd--;info.capDen=cd}
  const seed=(o.sid|0)%100000,sp=screen(v,W,H,g,(+v.bxAng||0)+(plate?plate.ang:0),seed+(plate?plate.i*101:0)),N=sp.X.length,aspH=1,X=new Float32Array(N),Y=new Float32Array(N);
  for(let i=0;i<N;i++){X[i]=sp.X[i]/W;Y[i]=sp.Y[i]/W}
  const tt=o.still?0:(o.t||0),F=field(v,X,Y,N,H/W,tt);let fd=null;
  if(v.bxOri==='field'&&!symmetric(v)){const e=.002,Xe=X.map(q=>q+e),Ye=Y.map(q=>q+e),Fx=field(v,Xe,Y,N,H/W,tt).T,Fy=field(v,X,Ye,N,H/W,tt).T;fd=new Float32Array(N);for(let i=0;i<N;i++)fd[i]=Math.atan2(Fy[i]-F.T[i],Fx[i]-F.T[i])+Math.PI/2}
  const form=formXf(v.bxForm&&v.bxForm!=='none'&&SV.formOf?SV.formOf({svForm:v.bxForm},W,H,o.sid):null,v,W,H);if(info){info.form=form;info.W=W;info.H=H}
  const bal=Math.max(.05,+v.bxBal||1),empty=clamp(+v.bxEmpty||0,0,1),V3=v3(v),V4=v4(v),V6=v6(v),V7=v7(v),R3=rng(v,modOf(v)),lo=V3?Math.max(0,R3[0]):Math.max(0,+v.bxLo||0),hi=V3?Math.max(0,R3[1]):Math.max(0,v.bxHi==null?1.1:+v.bxHi),cellk=Math.max(0,v.bxCell==null?1:+v.bxCell),mod=modOf(v),shapes=order(v),mix=v.bxMix,app=v.bxApp,asp=Math.pow(2,+v.bxAsp||0);
  const pal=(typeof PALE==='function'?PALE():PAL[S.palette])||{bg:'#111',s:['#fff'],a:'#f80'},P0=palCols(pal),bgc=hex(pal.bg),P1=P0.filter(c=>cRatio(hex(c),bgc)>=2),P=P1.length>=2?P1:P0,m=mapEff(v),col=cmColourer(m,P,C.ink,pal.bg),src=v.bxSrc,ch=chars(v),ori=symmetric(v)?'upright':(v4(v)&&((v.bxOri==='screen'&&v.bxScr==='scattered')||((v.bxOri==='radial'||v.bxOri==='tangential')&&!usesSrc(v))))?'upright':v.bxOri;
  const nearest=(px,py)=>{let b=0,bd=1e18;for(let s=0;s<src.length;s++){const d=(px-src[s][0])**2+(py-src[s][1])**2;if(d<bd){bd=d;b=s}}return b};
  const regionK=Math.max(1,col.list.length);
  const posIn=(fin,px,py,u)=>fin==='y'?py/H:fin==='r'?Math.hypot(px-W/2,py-H/2)/Math.hypot(W/2,H/2):fin==='a'?((Math.atan2(py-H/2,px-W/2)/TAU+1.25)%1):fin==='i'?u:px/W;
  const hl0=m.hl,hl=!plate&&hl0&&hl0.c!=null&&hl0.c!=='off'?{c:hl0.c==='white'?'#ffffff':hl0.c==='accent'?(pal.a||'#ffd166'):(col.list[(+hl0.c|0)%col.list.length]||'#fff'),th:hl0.th!=null?+hl0.th:.85,amt:hl0.amt!=null?+hl0.amt:1}:null;
  /* per-cell records */
  const RF=respFn(v.bxResp),cells=[];for(let i=0;i<N;i++){if(empty>=1)continue;let u;if(V6){const t0=clamp(F.T[i],0,1);if(t0<=empty)continue;u=Math.pow(t0,bal)}else if(V4){const t0=clamp(F.T[i],0,1);if(t0<=empty)continue;u=Math.pow((t0-empty)/(1-empty+1e-9),bal)}else{const t=Math.pow(clamp(F.T[i],0,1),bal);if(t<=empty)continue;u=(t-empty)/(1-empty+1e-9)}if(RF)u=RF(u);
   const V5=v5(v),ka=V5?sp.KA[i]:i,kb=V5?sp.KB[i]:0,rr=V5?h2(ka,kb,seed*3+SALT.density+(plate?plate.i*17:0)):h2(i,7,seed+(plate?plate.i:0)),ro=V5?h2(ka,kb,seed*3+SALT.orient):rr,rs=V5?h2(ka,kb,seed*3+SALT.shape):h2(i,13,seed),rc=V5?h2(ka,kb,(m.rseed!=null?(+m.rseed|0)*101:seed*3)+SALT.colour):rs;let s,al=1;
   if(V3&&mod==='density'){if(rr>clamp(lo+(hi-lo)*u,0,1))continue;s=g*cellk*(v6(v)?1:.8)}else if(V3&&mod==='opacity'){s=g*cellk;al=clamp(lo+(hi-lo)*u,0,1)}else if(V3&&mod==='weight'){s=g*cellk}else if(mod==='density'){if(rr>u)continue;s=g*cellk*(lo+(hi-lo)*.7)}else if(mod==='opacity'){s=g*cellk*hi;al=clamp(lo+(hi-lo)*u,0,1)}else if(mod==='weight'){s=g*cellk*.5*2}else s=g*cellk*(lo+(hi-lo)*u);
   if(mod!=='weight'&&s<.25/k)continue;if(al<=.004)continue;
   const px=sp.X[i],py=sp.Y[i];if(form&&!form.inside(px,py)&&(V7||!form.inside(px*k,py*k)))continue;/* V7: the form is in frame units. Older pieces also tested it in screen pixels, which drew it a second time on sharp screens */
   let si=0;if(shapes.length>1){if(mix==='tone')si=Math.min(shapes.length-1,Math.floor(u*shapes.length));else if(mix==='source')si=(sid(src,nearest(X[i],Y[i]))-1)%shapes.length;else si=Math.floor(rs*shapes.length)%shapes.length}
   const sh=shapes[si];let c;
   if(plate)c=plate.col;else{const by=m.by,rev=q=>m.rev?1-q:q,AS=m.assign||{},asg=(L,k,d)=>{const a=Array.isArray(L)?L[k]:null;return a!=null&&isFinite(a)?col.cat(+a,col.list.length):d()};
    if(by==='intensity')c=col.ord(rev(m.gam&&+m.gam!==1?Math.pow(u,+m.gam):u));
    else if(by==='position')c=col.ord(rev(posIn(m.fin==='i'?'x':m.fin,px,py,u)));
    else if(by==='source'){const si2=m.src==='strongest'?Math.min(src.length-1,F.I[i]):nearest(X[i],Y[i]),id=sid(src,si2),own=AS.sid&&AS.sid[id];c=own!=null&&isFinite(own)?col.cat(+own,col.list.length):asg(AS.source,si2,()=>col.cat(id-1,src.length))}
    else if(by==='shape'){const k2=SH.indexOf(sh);c=asg(AS.shape,k2,()=>col.cat(k2,SH.length))}
    else if(by==='region'){const q=vnoise(X[i],Y[i]/(H/W),m.rsc!=null?+m.rsc:.45,m.rseed!=null?(+m.rseed|0)*13+5:(o.sid|0)%997+4),va=m.rvar!=null?+m.rvar:1;c=col.cat(Math.floor(clamp((q-.5)*va/.4+.5,0,.999)*regionK),regionK)}
    else if(by==='random')c=col.cat(Math.floor((V5?rc:m.rseed!=null?h2(i,17,(+m.rseed|0)*7+1):rs)*7919),col.list.length);
    else c=col.ord(V4&&m.fin?posIn(m.fin,px,py,u):u);
    if(hl&&u>=hl.th){c=hl.amt>=1?hl.c:(()=>{try{return cmHex(cmMixOk(cmRgbOf(c),cmRgbOf(hl.c),hl.amt))}catch(_){return hl.c}})()}}
   let a=0;if(ori==='screen')a=sp.R[i]+(v.bxScr==='radial'?Math.PI/2:0);else if(ori==='field')a=fd?fd[i]:F.D[i];else if(ori==='radial'||ori==='tangential'){const OR=V4?orefOf(v):'nearest',s0=src[OR==='nearest'?nearest(X[i],Y[i]):OR==='strongest'?Math.min(src.length-1,F.I[i]):+OR.slice(1)];a=Math.atan2(py-s0[1]*W,px-s0[0]*W)+(ori==='tangential'?Math.PI/2:0)}else if(ori==='random')a=ro*TAU;
   const lw=mod==='weight'?Math.max(.6/k,g*.5*cellk*(lo+(hi-lo)*u)):Math.max(.6/k,s*.5*.35);
   cells.push({x:px,y:py,s:s/2,u,c,al,a,sh,lw,ci:Math.floor(rs*997)%ch.length})}
  cells.sort((p,q)=>p.u-q.u);info.cells=cells.length;{let h=info.gh||0;for(const q of cells){h=(Math.imul(h,31)+Math.round(q.x*10)*7+Math.round(q.y*10)*13+Math.round(q.s*100)+SH.indexOf(q.sh)*101+Math.round(q.a*100))|0}info.g=g;info.gh=h}{let h=info.ph||0,ms=0;for(const q of cells){h=(Math.imul(h,31)+Math.round(q.x*10)*7+Math.round(q.y*10)*13)|0;ms+=q.s*2/g}info.ph=h;info.rs=cells.length?ms/cells.length:0}
  const outlineOf=sh=>app==='outline'||(!V3&&mod==='weight'&&(sh==='dot'||sh==='square'||sh==='diamond'||sh==='triangle'));
  let run=null,key='';const flush=()=>{if(!run)return;x.globalAlpha=run.al;if(run.st){x.strokeStyle=run.c;x.lineWidth=run.lw;x.stroke(run.p)}else{x.fillStyle=run.c;x.fill(run.p)}run=null;key=''};/* key reset: after a letter flushes, the next shape must open a new path (was a null crash that blanked mixed letter+shape Bursts) */
  const poly=(p,pts,c0,s0,a0,x0,y0)=>{const ca=Math.cos(a0),sa=Math.sin(a0);pts.forEach(([qx,qy],j)=>{const X1=x0+qx*ca-qy*sa,Y1=y0+qx*sa+qy*ca;j?p.lineTo(X1,Y1):p.moveTo(X1,Y1)});p.closePath()};
  for(const q of cells){if(q.sh==='letter'){flush();x.globalAlpha=q.al;x.save();x.translate(q.x,q.y);x.rotate(q.a);if(V3&&asp!==1)x.scale(asp,1);if(v.bxCharsAll)allFonts();x.font=v.bxCharsAll?`700 ${Math.max(2,q.s*2.2)}px ${ALLF}`:`700 ${Math.max(2,q.s*2.2)}px "JetBrains Mono"`;x.textAlign='center';x.textBaseline='middle';if(app==='outline'){x.strokeStyle=q.c;x.lineWidth=V3&&mod==='weight'?q.lw:Math.max(.5/k,q.s*.12);x.strokeText(ch[q.ci],0,0)}else{x.fillStyle=q.c;x.fillText(ch[q.ci],0,0)}x.restore();continue}
   const st=outlineOf(q.sh)||q.sh==='cross'||(q.sh==='line'&&mod==='weight'),lw=q.sh==='cross'&&mod!=='weight'?Math.max(.6/k,q.s*.55):q.lw,kk=q.c+'|'+q.al.toFixed(3)+'|'+(st?1:0)+'|'+(st?lw.toFixed(2):'');
   if(kk!==key){flush();key=kk;run={p:new Path2D(),c:q.c,al:q.al,st,lw}}
   const p=run.p,S2=q.s,x0=q.x,y0=q.y,a0=q.a;
   if(q.sh==='dot'){if(asp===1&&!st){p.moveTo(x0+S2,y0);p.arc(x0,y0,S2,0,TAU)}else{p.moveTo(x0+S2*asp*Math.cos(a0),y0+S2*asp*Math.sin(a0));p.ellipse(x0,y0,Math.max(.01,S2*asp),Math.max(.01,S2),a0,0,TAU)}}
   else if(q.sh==='square')poly(p,[[-S2*asp,-S2],[S2*asp,-S2],[S2*asp,S2],[-S2*asp,S2]],0,0,a0,x0,y0);
   else if(q.sh==='diamond')poly(p,[[0,-S2*1.2],[S2*1.2*asp,0],[0,S2*1.2],[-S2*1.2*asp,0]],0,0,a0,x0,y0);
   else if(q.sh==='triangle')poly(p,[[0,-S2*1.15],[S2*1.1*asp,S2*.8],[-S2*1.1*asp,S2*.8]],0,0,a0,x0,y0);
   else if(q.sh==='heart')poly(p,HEARTU.map(([a,b])=>[a*S2*1.15*asp,b*S2*1.15]),0,0,a0,x0,y0);
   else if(q.sh==='star')poly(p,STARU.map(([a,b])=>[a*S2*asp,b*S2]),0,0,a0,x0,y0);
   else if(q.sh==='line'){const G2=g/2*cellk*asp;if(st){const ca=Math.cos(a0),sa=Math.sin(a0);p.moveTo(x0-G2*ca,y0-G2*sa);p.lineTo(x0+G2*ca,y0+G2*sa)}else poly(p,[[-G2,-S2*.9],[G2,-S2*.9],[G2,S2*.9],[-G2,S2*.9]],0,0,a0,x0,y0)}
   else if(q.sh==='cross'){const ca=Math.cos(a0),sa=Math.sin(a0);p.moveTo(x0-S2*ca,y0-S2*sa);p.lineTo(x0+S2*ca,y0+S2*sa);p.moveTo(x0+S2*sa,y0-S2*ca);p.lineTo(x0-S2*sa,y0+S2*ca)}}
  flush();x.globalAlpha=1;return g}
 function mapEff(v){const m=S.cmBurst||{},av=Object.keys(MAPS);let by=m.by&&av.includes(m.by)?m.by:'intensity';if(by==='source'&&v4(v)&&!usesSrc(v))by='intensity';const FN=['x','y','r','a','i'];return{...m,by,fin:FN.includes(m.fin)?m.fin:by==='function'?(v4(v)?'i':'x'):'x',out:m.out||'disc'}}
 function plates(v){const n=clamp(Math.round(+v.bxPl||1),1,3);if(n<2)return null;const pal=(typeof PALE==='function'?PALE():PAL[S.palette]),bg=hex(pal.bg),light=relL(bg)>.35;
  let L=S.mono?[kindCols(pal).ink]:palCols(pal).filter(c=>cRatio(hex(c),bg)>=1.4);if(!L.length)L=[kindCols(pal).ink];L=[...L].sort((a,b)=>cRatio(hex(b),bg)-cRatio(hex(a),bg));
  const PA=((S.cmBurst||{}).assign||{}).plate||[],PC=palCols(pal),V6=v6(v);const out=[],seen=new Set();for(let i=0;i<n;i++){const c=V6&&PA[i]!=null&&PC.length&&!S.mono?PC[(+PA[i]|0)%PC.length]:L[i%L.length],ang=i*(+v.bxPlAng||0),off=i*(+v.bxPlOff||0),dir=V6?(off?0.6:0):i*2.1,key=c+'|'+(((ang%360)+360)%360).toFixed(3)+'|'+(off===0?'0':off.toFixed(3)+'|'+dir);if(seen.has(key))continue;seen.add(key);out.push({i,col:c,ang,off,dir})}
  return out.length>1?{list:out,light}:null}
 function draw(x,W,H,C,o,ov,opt){o=o||{};opt=opt||{};const v=cfg(ov),info={lim:false,cells:0};
  if(opt.still)o={...o,still:1};
  const pl=plates(v);
  if(!pl){const L={n:1};if(v.bxApp==='soft'){soft(x,W,H,()=>{},q=>layer(q,W,H,v,C,o,null,info,L))}else layer(x,W,H,v,C,o,null,info,L)}
  else{const L={n:pl.list.length},k=Math.abs(x.getTransform().a)||1,cw=Math.max(1,Math.round(W*k)),chh=Math.max(1,Math.round(H*k));
   for(const p of pl.list){const c=document.createElement('canvas');c.width=cw;c.height=chh;const q=c.getContext('2d');q.setTransform(k,0,0,k,0,0);q.lineCap='round';
    if(v.bxApp==='soft')soft(q,W,H,()=>{},qq=>layer(qq,W,H,v,C,o,p,info,L));else{const g=layer(q,W,H,v,C,o,p,info,L);p.g=g}
    const g=p.g||W/(+v.bxDen||60),dx=Math.cos(p.dir)*p.off*g,dy=Math.sin(p.dir)*p.off*g;x.save();x.globalCompositeOperation=pl.light?'multiply':'screen';x.setTransform(1,0,0,1,0,0);x.drawImage(c,dx*k,dy*k);x.restore()}}
  if(!ov&&!window.UW_DRAFT&&(!x.canvas||x.canvas.id==='cv'||window.__buTesting)){const p=BU.last;BU.last=info;if(!p||p.lim!==info.lim||p.capDen!==info.capDen){clearTimeout(BU._rt);BU._rt=setTimeout(()=>{try{window.__buRefresh&&__buRefresh()}catch(_){}},30)}}return info}
 function soft(x,W,H,_,paint){const k=Math.abs(x.getTransform().a)||1,c=document.createElement('canvas');c.width=Math.max(1,Math.round(W*k));c.height=Math.max(1,Math.round(H*k));const q=c.getContext('2d');q.setTransform(k,0,0,k,0,0);q.lineCap='round';const g=paint(q)||W/60;
  const br=Math.max(.5,g*.25*k);x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=.15;x.drawImage(c,0,0);x.globalAlpha=.85;if((typeof uwDif==='function'&&uwDif()))x.drawImage(UWB.blur(c,br),0,0);else if(canFilter()){x.filter=`blur(${br.toFixed(2)}px)`;x.drawImage(c,0,0)}else x.drawImage(blurFallback(c,br),0,0);x.restore()}
 /* Safari/WKWebView ignore ctx.filter, so Soft looked like Solid there: blur by down- and up-sampling instead (browsers with filter keep the exact old path) */
 let _cf=null;function canFilter(){if(_cf!==null)return _cf;try{const t=document.createElement('canvas');t.width=t.height=5;const q=t.getContext('2d');q.fillStyle='#000';q.fillRect(0,0,5,5);q.filter='blur(1px)';q.fillStyle='#fff';q.fillRect(2,2,1,1);q.filter='none';_cf=q.getImageData(0,2,1,1).data[0]>0||q.getImageData(1,2,1,1).data[0]>0}catch(e){_cf=false}return _cf}
 function blurFallback(c,r){const w=c.width,h=c.height,f=Math.max(1,r/1.6),sw=Math.max(1,Math.round(w/f)),sh=Math.max(1,Math.round(h/f));const a=document.createElement('canvas');a.width=sw;a.height=sh;const qa=a.getContext('2d');qa.imageSmoothingEnabled=true;qa.imageSmoothingQuality='high';qa.drawImage(c,0,0,sw,sh);const b=document.createElement('canvas');b.width=sw;b.height=sh;const qb=b.getContext('2d');qb.imageSmoothingEnabled=true;qb.imageSmoothingQuality='high';for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){qb.globalAlpha=.25;qb.drawImage(a,dx,dy)}const o=document.createElement('canvas');o.width=w;o.height=h;const qo=o.getContext('2d');qo.imageSmoothingEnabled=true;qo.imageSmoothingQuality='high';qo.drawImage(b,0,0,w,h);return o}
 return{respFn,formCopies,HEARTU,STARU,plates,RLIM,RDEF,rng,order,v3,v4,v5,v6,sid,modOf,STROKED,COMBOK,rcOf,orefOf,SH,SHN,STRETCH,PAT,PP,SCR,COMB,MIX,APP,MOD,ORI,MAPS,DV0,CAP,CAPFX,cfg,pp,usesSrc,symmetric,chars,legacy,draw,mapEff,field,screen,last:null}})();
{const _old=KDRAW.burst;KDRAW.burst=(x,W,H,r,C,o)=>BU.legacy()?_old.call(KDRAW,x,W,H,r,C,o):BU.draw(x,W,H,C,o)}

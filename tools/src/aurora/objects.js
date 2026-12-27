/* ===== Aurora objects (v124, Rin 12-21: "Aurora: object manipulation and information architecture").
   One description of where every movable thing in the sky is, read by the renderer (draw.js, sky.js) and by the handles on the art (kr_ui.js).
   auCurP  [[across, base, tall] | null, ...]  one entry per curtain: across = shift in frame widths, base = fraction of the sky, tall = multiplier. null = where the seed puts it
   auSymP  [[kind, x, y, size, variant], ...]  symbols placed by hand, used when auSymMode is 'placed'. x, y = fractions of the frame, size = fraction of the short side
   auCldX  sideways shift of the clouds in frame widths
   auStN   how many stars, null = the older count that Fullness also changed
   auFH    the Fold the ray height was measured at, null = Ray height still follows Fold (older pieces)
   Every key is null, empty or 0 by default and then draws exactly what it drew before. ===== */
const AUO=(()=>{let ns='',nf=null;
 const noise=()=>{if(ns!==S.seed){ns=S.seed;nf=vnz(rng(hash(S.seed+'|aurora')))}return nf},sid=()=>hash(S.seed+'|k'),hz=()=>Math.max(0,Math.min(.6,+S.auHz||0));
 const count=d=>+S.auCur?Math.max(1,Math.min(3,Math.round(+S.auCur))):1+Math.round(d*4);
 const placed=c=>{const L=S.auCurP;return Array.isArray(L)&&Array.isArray(L[c])?L[c]:null};
 const seedBase=(id,c,NC)=>{const r1=hr(id,c*97+5,1);return .32+.42*(NC>1?(+S.auCur?.04+c/(NC-1)*.62+r1*.06:c/(NC-1)*.8+r1*.2):r1)};
 /* how strongly curtain c glows at u (0 to 1 across the frame) when nothing has moved it: the same envelope auCurtain uses, without time */
 const env=(c,u)=>{const n=noise(),AG=S.auGap==null?.5:+S.auGap,lo=.36+AG*.3,w=S.auW?Math.max(.2,+S.auW):1;return sstep(lo-.22,lo+.3,n(u/w*1.7+c*5.1,9.3+c*2.7))*sstep(lo-.2,lo+.3,n(u/w*.7+c*2.3+40,3.1+c))};
 /* some seeds leave every curtain in a thin part of the field and the whole sky came out dim. One gain for the frame, so the brightest curtain is always properly lit and the others keep their place behind it */
 const lift=NC=>{let m=0;for(let c=0;c<NC;c++)for(let i=0;i<=60;i++)m=Math.max(m,env(c,i/60));if(+S.auCur)m=.3+.7*m;/* a counted curtain keeps a floor of light: see auCurtain */return m>0?Math.max(1,Math.min(2.4,.92/m)):1};
 const rayFold=()=>S.auFH!=null?+S.auFH:(+S.scale||2.4);
 /* curtains as things you can hold: x = where the light is strongest, y = its base, h = its height, all fractions of the frame */
 const curtains=()=>{const NC=count(1-S.sparsity),id=sid(),HZ=hz(),AR=S.auRay==null?1:+S.auRay,out=[];
  for(let c=0;c<NC;c++){const p=placed(c),dx=p?+p[0]:0,b=p&&p[1]!=null?+p[1]:seedBase(id,c,NC),k=p&&p[2]!=null?+p[2]:1;let bu=.5,bv=-1;for(let i=0;i<=40;i++){const u=.1+.8*i/40,v=env(c,u)*(1-Math.abs(u-.5)*.35);if(v>bv){bv=v;bu=u}}
   const unit=(.1+.08*rayFold())*AR*(.7+.6*hr(id,c*97+5,2));out.push({c,x:bu+dx,y:(1-HZ)*b,h:unit*k,u0:bu,unit,k,dx,b})}return out};
 /* is (x, y) inside the light of this curtain? Same foot, height and envelope as auCurtain at rest. Answers how weakly it is lit there, or null */
 const lit=(c,x,y)=>{const n=noise(),few=!!+S.auCur,u=x-c.dx;let e=env(c.c,u);if(few)e=.3+.7*e;if(e<.12)return null;const sc=+S.scale||2.4,w=S.warp==null?1:+S.warp,am=.05+.07*Math.min(2,w),fq=.5+sc*.35,
  py=c.y+am*((fbm2(n,u*fq+c.c*3.3,c.c*1.7)-.5)*2.4+.35*Math.sin(u*fq*7+c.c*2)),hh=c.h*(.55+fbm2(n,u*2.2+c.c*2.2,4+c.c)*.9)*(.25+.75*e),t=(py-y)/hh;return t<-.06||t>.75?null:100+(1-e)*40+Math.max(0,t)*60};
 const kinds=()=>Array.isArray(S.auSym)?S.auSym:[];
 const symbols=()=>{if(S.auSymMode==='placed')return(Array.isArray(S.auSymP)?S.auSymP:[]).map(v=>({k:v[0],x:+v[1],y:+v[2],s:+v[3],i:v[4]|0}));
  const L=kinds();if(!L.length)return[];const hero=(S.auSymMode||'scatter')==='hero',n=hero?1:Math.max(1,Math.min(12,Math.round(S.auSymN==null?3:+S.auSymN))),id=sid(),R=(i,q)=>hr(id^0x27d4eb2d,i,q);
  return Array.from({length:n},(_,i)=>({k:L[(R(i,1)*L.length)|0],s:hero?.085:(.029+.035*R(i,2)),x:hero?.25+.5*R(i,3):.08+.84*R(i,3),y:hero?.18+.2*R(i,4):.06+.5*R(i,4),i}))};
 const starsOld=d=>(140+d*220)*(S.auStars==null?.5:+S.auStars)*2;
 return{lit,lift,count,placed,seedBase,rayFold,curtains,symbols,starsOld,stars:d=>S.auStN!=null?Math.max(0,+S.auStN):starsOld(d),hz}})();

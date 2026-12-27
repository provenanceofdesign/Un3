/* ===== Glyphs: typography and distribution (v124, Rin 12-21 "Glyphs: typography and distribution").
   GLS.share : Empty space means the share of the form that is blank. Before, the number was a brightness cut-off, so the same 20% left anything from 11% to 85% blank
               depending on Arrangement, Contrast and Form. gShare null or 'follow' = the old cut-off (existing pieces and starting points), which follows the pattern; 'keep' = that share, held.
               The first touch of Empty space, or of a setting that shapes the pattern, turns null into 'keep' at the amount on screen.
   GLS.place : gPut = [[type, x, y, reach, strength]], x and y in frame fractions, reach in units of sqrt(W*H). Gather and Clear move the empty space around
               without changing how much there is. Large makes the letters big there.
   GLS.track / lead : space between letters and between lines, as multiples of the normal cell. The letters keep their size.
   GLS.big   : large letters. A block of n x n cells holds one character (gBig share of the cells, gBigN largest size, gBigAt anywhere | heavy).
   Every key is off by default and draws the old picture. ===== */
const GLS=(()=>{const cl=(v,a,b)=>v<a?a:v>b?b:v,T={gather:'Gather',clear:'Clear',large:'Large'};
 const keep=()=>S.gShare==='keep',on=()=>!S.kind||S.kind==='glyphs',put=()=>on()&&Array.isArray(S.gPut)?S.gPut:[];
 const track=()=>on()&&S.gTrk!=null?cl(+S.gTrk||1,.7,3):1,lead=()=>on()&&S.gLead!=null?cl(+S.gLead||1,.7,3):1;
 const fall=(d,r)=>{const t=cl(1-d/Math.max(1e-6,r),0,1);return t*t*(3-2*t)};
 /* the form the empty space is counted in: cells the shape mostly covers */
 const inside=(MM,p)=>MM[p]>.5;
 function cut(R,MM,share){const a=[];for(let p=0;p<R.length;p++)if(inside(MM,p))a.push(R[p]);if(!a.length)return 0;const s=Float32Array.from(a).sort(),i=Math.round(cl(share,0,1)*s.length);return i<=0?-1e9:i>=s.length?1e9:s[i]}
 /* called once the pattern (V), its raw value (V0) and the form (MM) are known. null = the old cut-off, untouched */
 function field(V,V0,MM,cols,rows,cw,ch,sp){if(!on())return null;const P=put().filter(p=>p[0]!=='large'),sh=keep();if(!sh&&!P.length)return null;
  const W=cols*cw,H=rows*ch,Q=Math.sqrt(W*H),R=new Float32Array(V.length);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const p=j*cols+i;let d=0;for(const o of P)d+=(o[0]==='gather'?1:-1)*(+o[4])*fall(Math.hypot((i+.5)*cw-o[1]*W,(j+.5)*ch-o[2]*H)/Q,+o[3]);
   if(d&&inside(MM,p))V[p]=cl(V[p]+d,0,1);R[p]=V[p]+(V0[p]-.5)*.001+(inside(MM,p)?d*.01:0)}
  const q=sh?cut(R,MM,sp):sp,lo=cl(q,-1e9,.15),t=cl(q,0,.98);
  return{q,blank:p=>R[p]<(inside(MM,p)?q:Math.max(q,Math.max(lo,.15))),u:p=>cl((V[p]-t)/(1-t+1e-6),0,1)}}
 /* how much of the form is blank right now, as drawn */
 function share(g){if(!g||!g.MM)return +S.sparsity;if(g.shr!=null)return g.shr;let a=0,b=0;for(let p=0;p<g.V.length;p++)if(inside(g.MM,p)){a++;if(g.cut?g.cut.blank(p):g.V[p]<g.sp)b++}return g.shr=a?b/a:0}
 /* freeze what is on screen as a true share, so another setting can change without moving the amount of empty space */
 function pin(force){if(!on()||keep()||(S.gShare!=null&&!force))return;S.sparsity=+cl(share(G),0,.95).toFixed(3);S.gShare='keep'}
 /* the other way: the cut-off that gives what is on screen, which then follows the pattern */
 function loose(){if(on()&&keep()&&G&&G.cut)S.sparsity=+cl(G.cut.q,0,.95).toFixed(2);S.gShare='follow'}
 const bigOn=()=>on()&&S.gGrid!=='radial'&&(+S.gBig>0||put().some(p=>p[0]==='large'));
 /* the order in which places are tried for a letter n cells wide. Each place's chance and its number are packed into one figure, so the sort is a plain numeric one; the order is the same as before. Kept for the next frame */
 const oC=new Map();const glOrd=(cols,rows,n,h)=>{const k=[cols,rows,n,h].join();let r=oC.get(k);if(r)return r;const w=cols-n+1,t=rows-n+1,A=new Float64Array(Math.max(0,w)*Math.max(0,t));for(let j=0,q=0;j<t;j++)for(let i=0;i<w;i++,q++)A[q]=glH(i,j,h^n*7919)*4294967296*1048576+q;A.sort();r=Array.from(A,v=>{const q=v%1048576;return[0,q%w,Math.floor(q/w)]});if(oC.size>28)oC.clear();oC.set(k,r);return r};
 /* A very large letter close to an edge runs off it, by 12 to 38% of itself (Rin 12-27: "Centre, and crop on purpose"). Before, every letter was drawn half its width too far left, so only the left edge cropped.
    Returns [side across, side down, share outside] or null. The cells between the letter and the edge are emptied. A letter someone placed by hand (Places > Large) never moves. */
 const hangOn=()=>rverAtLeast('2026-12-27.centre');
 function hang(i,j,n,g,used,h){const {cols,rows,cw,ch}=g;if(!hangOn()||Math.min(n*cw,n*ch)<Math.sqrt(cols*cw*rows*ch)*.27)return null;const near=Math.max(1,Math.round(n*.17)),mix=e=>e[0]+3*glH(i,j,h^(e[1]*3+e[2]*5+11));
  for(const [d,sx,sy] of [[i,-1,0],[cols-n-i,1,0],[j,0,-1],[rows-n-j,0,1]].filter(e=>e[0]<=near).sort((a,b)=>mix(a)-mix(b))){const L=[];let free=true;for(let a=0;free&&a<d;a++)for(let b=0;b<n;b++){const p=(sy<0?a:sy>0?rows-1-a:j+b)*cols+(sx<0?a:sx>0?cols-1-a:i+b);if(used[p]){free=false;break}L.push(p)}
   if(free){for(const p of L)used[p]=1;const r=glH(i,j,h^91);return[sx,sy,sy?.12+.16*r:.16+.22*r]}}return null}
 function big(g){if(!bigOn())return null;const {cols,rows,cw,ch,C,K,A,Q,V}=g,N=Math.max(2,Math.min(24,Math.round(+S.gBigN||4))),LP=put().filter(p=>p[0]==='large'),W=cols*cw,H=rows*ch,D=Math.sqrt(W*H),h=hash(sdA()+'|big'),used=new Uint8Array(cols*rows),out=[];
  const ord=n=>glOrd(cols,rows,n,h);
  const take=(i,j,n,put)=>{let full=0,best=-1,bv=-1;for(let y=j;y<j+n;y++)for(let x=i;x<i+n;x++){const p=y*cols+x;if(used[p])return false;if(C[p]){full++;const v=V[p]+(x===i+(n>>1)&&y===j+(n>>1)?.05:0);if(v>bv&&Q[p]!==2){bv=v;best=p}}}
   if(best<0||full<n*n*.6)return false;const o=[i,j,n,C[best],K[best],A[best],Q[best],null,put?1:0];out.push(o);for(let y=j;y<j+n;y++)for(let x=i;x<i+n;x++)used[y*cols+x]=1;if(!put)o[7]=hang(i,j,n,g,used,h);return true};
  if(LP.length)for(let n=N;n>1;n--)for(const [,i,j] of ord(n)){const x=(i+n/2)*cw,y=(j+n/2)*ch;let m=0;for(const o of LP){const f=fall(Math.hypot(x-o[1]*W,y-o[2]*H)/D,+o[3]);if(f>0)m=Math.max(m,1+(N-1)*Math.min(1,f*1.25)*(+o[4]))}if(m>=n-.35)take(i,j,n,true)}
  const B=cl(+S.gBig||0,0,1);if(B){let tot=0;for(const c of C)if(c)tot++;let hv=0;if(S.gBigAt==='heavy'){const s=Float32Array.from(V.filter((_,p)=>C[p])).sort();hv=s.length?s[Math.floor(s.length*(1-Math.min(1,B*1.15+.05)))]||0:0}
   for(let n=N;n>1;n--){let area=tot*B/(N-1),got=0;for(const [,i,j] of ord(n)){if(got>=area)break;if(hv&&V[(j+(n>>1))*cols+i+(n>>1)]<hv)continue;if(take(i,j,n))got+=n*n}}}
  for(let p=0;p<C.length;p++)if(used[p])C[p]='';return out}
 return{T,on,put,track,lead,field,share,pin,loose,keep,big,bigOn,hang,hangOn,ord:glOrd}})();

/* ===== Signature motion (Rin 12-27: "All of them GOOD!!!!!"). Play keeps the piece where it is and moves what belongs to its medium.
   The layout clock T and the phase PH stay put while it plays, so nothing reshuffles; each medium reads SG, seconds of play.
   Only playback: a still, a saved piece and an export are drawn exactly as before. Mediums without one keep the older Drift. ===== */
let SG=0;const SIGPRE={},SIGPOST={},SIGG={},SIGT={x:0,y:0,down:false,amt:0,tap:0};
const sigKind=()=>S.kind||'glyphs';
function sigOn(){return!!S.drift&&(!S.move||S.move==='drift')&&!!(SIGPRE[sigKind()]||SIGPOST[sigKind()]||SIGG[sigKind()])}
const sigTri=(t,p)=>{const u=((t/p)%1+1)%1;return u<.5?u*2:2-u*2},sigEase=u=>u*u*(3-2*u);
/* Contours: Tide. The land stays; the sea climbs through the lines and falls back. Labels and lines stay where they are (fixed-height lines with a Sea height). */
SIGPRE.contours=()=>{const k=S.ctSeaH,has=k!=null&&k!=='';let b=has?+k:0;if(!has)try{b=Math.max(0,+(UWGEO.HS.get(UWGEO.sig(S))||0))}catch(_){}
 const w=Math.sin(SG*Math.PI*2/16),v=b>0?Math.max(.01,Math.min(.95,b+.09*w)):.16*(1-Math.cos(SG*Math.PI*2/16))/2;
 if(Math.abs(v-b)<1e-4)return null;S.ctSeaH=+v.toFixed(4);return()=>{S.ctSeaH=k}};
/* Glyphs: Rewriting. Every letter keeps its place, size and tone. A slow wave passes down the page and writes each one over with another
   letter of the same piece, a little brighter as it is written. Nothing has been rewritten at the start, so the first frame is the still. */
const sigH=(a,b)=>{let h=Math.imul(a,374761393)+Math.imul(b,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
SIGG.glyphs=g=>{if(!g||!g.C||!g.cols)return g;const P=9,n=g.C.length,C=g.C.slice(),A=g.A.slice(),pool=[...new Set(C.filter(Boolean))];if(pool.length<2)return g;const wt=c=>{try{return(GL[c]||{}).w||.5}catch(_){return .5}};pool.sort((a,b)=>wt(a)-wt(b));const at=new Map(pool.map((c,i)=>[c,i])),sp=Math.max(2,Math.round(pool.length*.07));
 for(let q=0;q<n;q++){if(!C[q])continue;const i=q%g.cols,j=(q/g.cols)|0,ph=j/g.rows*.85+i/g.cols*.2+sigH(i,j+7)*.06,u=SG/P+1-ph,gen=Math.floor(u);if(gen<1)continue;
  C[q]=pool[Math.max(0,Math.min(pool.length-1,at.get(g.C[q])+Math.round((sigH(q,gen)-.5)*2*sp)))];const f=u-gen;if(f<.12)A[q]=Math.min(1,A[q]+(1-f/.12)*.45)}
 return Object.assign({},g,{C,A})};
window.__SIG={get SG(){return SG},set SG(v){SG=v},render:()=>render(),on:()=>sigOn(),touch:SIGT};

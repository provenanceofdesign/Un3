/* Glyphs and Score: how far each starting point may wander and still be itself (Rin 12-25: "Surprise another" stays close to the starting point but varies its structure).
   r() gives 0 to 1. Only settings the visible controls reach; no palette, seed or effects. Read by the randomizer in ws_core.js. */
window.UW_FAM=Object.assign(window.UW_FAM||{},(()=>{
 const f=(r,a,b)=>+(a+(b-a)*r()).toFixed(2),n=(r,a,b)=>a+Math.floor(r()*(b-a+1)),one=(r,L)=>L[Math.floor(r()*L.length)],some=(r,L,k)=>{const P=L.slice(),o=[];while(o.length<k&&P.length)o.push(P.splice(Math.floor(r()*P.length),1)[0]);return L.filter(q=>o.includes(q))};
 return{
  scripture:r=>({field:one(r,['strata','strata','flow','ridges']),scale:f(r,.9,2),warp:f(r,.3,1.3),cell:n(r,9,13),gBig:f(r,.25,.65),scripts:some(r,['arabic','hebrew','devanagari','georgian'],n(r,2,4))}),
  deep:r=>({field:one(r,['flow','flow','ridges','rings']),scale:f(r,.7,1.6),warp:f(r,1.2,2),cell:n(r,8,11),gBig:f(r,.05,.25),gBigAt:one(r,['heavy','heavy','any'])}),
  desert:r=>({field:one(r,['strata','strata','ridges','waves']),scale:f(r,1.6,3.6),warp:f(r,.8,1.8),cell:n(r,8,12),gBig:f(r,.03,.16),scripts:one(r,[['arabic'],['arabic'],['arabic','hebrew']])}),
  sigil:r=>({field:one(r,['cells','cells','ridges']),scale:f(r,.5,1.3),cell:n(r,7,11),gBig:f(r,.15,.5),gPut:[['large',f(r,.25,.75),f(r,.3,.7),f(r,.2,.45),1]],scripts:one(r,[['runic','geo'],['runic'],['runic','math']])}),
  hymn:r=>({field:one(r,['rings','strata','flow']),scale:f(r,.6,1.4),cell:n(r,11,18),gBig:f(r,.65,1),sparsity:f(r,.28,.45)}),
  spill:r=>({field:one(r,['flow','cells','rings']),scale:f(r,.6,1.5),cell:n(r,11,18),gRotA:f(r,.2,.7),gBig:f(r,.45,.85),scripts:some(r,['latin','hangul','cjk','greek','cyrillic'],n(r,2,4))}),
  palimpsest:r=>({gGiN:n(r,2,3),gGiS:f(r,1.4,2.2),cell:n(r,9,12),field:one(r,['waves','flow','strata']),scripts:one(r,[['cjk','kana'],['cjk'],['kana'],['hangul','cjk']])}),
  score1:r=>({svMot:n(r,1,3),svDev:f(r,.4,.9),svAbs:some(r,['circles','triangles','semicircles','stripes'],2),svSzN:f(r,.6,.9),svBal:f(r,.5,.9),svFocus:n(r,1,2)}),
  score6:r=>({svArr:one(r,['diagonal','diagonal','cascade','scattered']),svAbs:some(r,['circles','semicircles','triangles','arches','stripes','squares'],n(r,3,5)),svSP:{slant:{n:n(r,5,9),sp:1.4,ang:one(r,[-32,-32,-20,-45])}},svMot:n(r,2,4),svFocus:n(r,1,3),svBal:f(r,.2,.55),svEmpty:f(r,.25,.5)}),
  score7:r=>({svSP:{staff:{count:n(r,3,6),lines:5,lsp:f(r,.8,1.2)}},svAbs:some(r,['circles','semicircles','bars','arches','squares','stripes','triangles'],n(r,3,6)),svMot:n(r,2,4),svFocus:n(r,1,3),svBal:f(r,.2,.5),svSzA:f(r,.7,.95)}),
  score8:r=>({svSP:{grid:{rows:n(r,5,9),cols:n(r,6,11)}},svAbs:some(r,['bars','semicircles','triangles','arches','stripes','diamonds','circles'],n(r,2,5)),svBal:f(r,.75,.95),svEmpty:f(r,.1,.45),svFocus:one(r,[1,1,1,2]),svPhr:one(r,['even','even','phrased','accel'])}),
  score9:r=>({svSP:{staff:{count:n(r,2,4),lsp:f(r,1.3,2.4)}},svMot:n(r,1,3),svDev:f(r,.4,.95),svSzN:f(r,.55,.8),svVar:one(r,['some','some','dramatic'])}),
  score10:r=>({svSP:{staff:{count:n(r,2,4),lines:1}},svArr:one(r,['rows','rows','cascade','scattered']),svMot:n(r,2,4),svDev:f(r,.6,1),svFocus:n(r,1,3),svEmpty:f(r,.25,.55),svBal:f(r,.6,.95)}),
  score11:r=>({svAbs:some(r,['circles','arches','semicircles','diamonds'],2),svMot:n(r,2,4),svDev:f(r,.2,.6),svEmpty:f(r,.05,.35),svBal:f(r,.35,.7),svSzA:f(r,.45,.75)})}
})());

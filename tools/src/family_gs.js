/* Glyphs and Score: how far each starting point may wander and still be itself (Rin 12-25: "Surprise another" stays close to the starting point but varies its structure).
   r() gives 0 to 1. Only settings the visible controls reach; no palette, seed or effects. Read by the randomizer in ws_core.js. */
/* Illuminated letters on a narrow frame (Rin 12-27: it should vary more on phones). A letter 24 lines high is wider than a phone, so there was one place for it and every seed put
   the same huge letter at the left edge. There the largest letter takes about three quarters of the width, which leaves it room to move and others room beside it. Wide frames keep 24.
   The number lands in the ordinary setting, Largest letter. */
const roomy=(n,cell)=>{let w=1066;try{w=__VARY.frame()[0]||w}catch(_){}return Math.max(8,Math.min(n,Math.round(n*w*.74/(24*cell))))};
window.UW_FAM=Object.assign(window.UW_FAM||{},(()=>{
 const f=(r,a,b)=>+(a+(b-a)*r()).toFixed(2),n=(r,a,b)=>a+Math.floor(r()*(b-a+1)),one=(r,L)=>L[Math.floor(r()*L.length)],some=(r,L,k)=>{const P=L.slice(),o=[];while(o.length<k&&P.length)o.push(P.splice(Math.floor(r()*P.length),1)[0]);return L.filter(q=>o.includes(q))};
 return{
  /* the five originals: one of a few arrangements each, always in their own scripts, type and darkness */
  scripture:r=>({cell:n(r,11,15),scale:f(r,1.3,2.2),...one(r,[
    ()=>({mask:'orb',field:one(r,['rings','rings','strata']),sparsity:f(r,.25,.42)}),/* a circular inscription */
    ()=>({mask:'vignette',field:'ridges',gTrk:f(r,1.8,2.6),gLead:.85,gShare:'keep',sparsity:f(r,.4,.6)}),/* columns */
    ()=>({mask:'none',field:'flow',scale:f(r,.9,1.6),gShare:'keep',sparsity:f(r,.62,.76)}),/* a page in fragments */
    ()=>({mask:'vignette',field:'strata',gShare:'keep',sparsity:f(r,.1,.25),gLead:f(r,1,1.5)}),/* a dense passage */
    ()=>({mask:'none',field:'strata',gShare:'keep',sparsity:f(r,.86,.93),gPut:[['gather',f(r,.25,.75),f(r,.25,.75),f(r,.2,.34),1]]})/* one passage alone */])()}),
  deep:r=>({cell:n(r,9,13),warp:f(r,1.1,1.9),...one(r,[
    ()=>({mask:'none',field:'cells',scale:f(r,.8,1.4),gGrid:'irregular',gShare:'keep',sparsity:f(r,.66,.8)}),/* drifting clusters */
    ()=>({mask:'none',field:'flow',gShare:'keep',sparsity:f(r,.9,.95),gPut:Array.from({length:n(r,1,3)},()=>['gather',f(r,.15,.85),f(r,.2,.8),f(r,.12,.24),1])}),/* lights on their own */
    ()=>({mask:'vignette',field:'strata',scale:f(r,1,1.8),gDir:'field',gGrid:one(r,['regular','irregular']),gShare:'keep',sparsity:f(r,.5,.68)}),/* a current */
    ()=>({mask:'horizon',scale:f(r,1,1.9),sparsity:f(r,.25,.5)})/* the empty deep */])()}),
  desert:r=>({cell:n(r,10,16),...one(r,[
    ()=>({mask:'horizon',scale:f(r,.9,2),warp:f(r,.8,1.7),sparsity:f(r,.25,.42)}),/* low dunes */
    ()=>({mask:'none',field:'strata',scale:f(r,.7,1.2),warp:f(r,1,1.7),gShare:'keep',sparsity:f(r,.6,.76)}),/* ridge after ridge */
    ()=>({mask:'vignette',field:'ridges',gLead:f(r,1.5,2),gBend:f(r,.5,.9),gShare:'keep',sparsity:f(r,.45,.65)}),/* wind lines */
    ()=>{const a=f(r,.2,.8),b=f(r,.55,.8),d=a<.5?.16:-.16;return{mask:'none',field:'waves',gShare:'keep',sparsity:f(r,.88,.94),gPut:[0,1,2].map(q=>['gather',+(a+d*q).toFixed(2),+(b-.13*q).toFixed(2),+(.17-.04*q).toFixed(2),1])}}/* tracks going off */])()}),
  sigil:r=>({cell:n(r,8,12),scale:f(r,1.4,2.6),...one(r,[
    ()=>({mask:'glyph',gGiN:1,gGiS:one(r,[1,1,1.5]),sparsity:f(r,.15,.3)}),/* one great sign */
    ()=>({mask:'glyph',gGiN:n(r,3,6),gGiS:f(r,.6,.9),gShare:'keep',sparsity:f(r,.15,.35)}),/* several */
    ()=>({mask:'glyph',gGiN:2,gGiS:f(r,1.3,2),gShare:'keep',sparsity:f(r,.15,.35)}),/* one inside another */
    ()=>({mask:'glyph',gGiN:n(r,1,2),gGiS:f(r,1.1,1.6),field:'cells',scale:f(r,1,1.8),gShare:'keep',sparsity:f(r,.45,.62)})/* worn to fragments */])()}),
  hymn:r=>({cell:n(r,11,16),...one(r,[
    ()=>({mask:'glyph',gGiS:one(r,[1,1,1.4]),sparsity:f(r,.2,.32)}),/* one letter made of many */
    ()=>({mask:'none',scripts:['latin'],field:'strata',cell:n(r,9,11),gLead:f(r,1.2,1.6),gShare:'keep',sparsity:f(r,.3,.5),gPut:[['large',f(r,.14,.34),f(r,.22,.4),.14,1]],gBigN:n(r,14,20)}),/* an illuminated initial */
    ()=>({mask:one(r,['orb','vignette']),field:'rings',cell:n(r,16,22),gGrid:'radial',gDir:'circles',gVar:f(r,.2,.5),gShare:'keep',sparsity:f(r,.2,.4)}),/* ornament */
    ()=>({mask:'none',scripts:['latin'],field:'cells',gPick:'ink',gBig:f(r,.8,1),gBigN:n(r,7,12),gShare:'keep',sparsity:f(r,.12,.3)}),/* a dense broadside */
    ()=>({mask:'none',scripts:['latin'],field:'flow',scale:f(r,.8,1.3),gPick:'random',gBig:f(r,.5,.8),gBigN:n(r,12,20),gBigAt:'heavy',gShare:'keep',sparsity:f(r,.8,.9)})/* a few letters alone */])()}),
  tongues:r=>({field:one(r,['strata','strata','flow','ridges']),scale:f(r,.9,2),warp:f(r,.3,1.3),cell:n(r,9,13),gBig:f(r,.25,.65),gBigN:n(r,7,16),scripts:some(r,['arabic','hebrew','devanagari','georgian'],n(r,3,4))}),
  biolum:r=>({field:one(r,['flow','flow','ridges','rings']),scale:f(r,.7,1.6),warp:f(r,1.2,2),cell:n(r,8,11),gBig:f(r,.05,.25),gBigAt:one(r,['heavy','heavy','any'])}),
  sirocco:r=>({field:one(r,['strata','strata','ridges','waves']),scale:f(r,.9,2),warp:f(r,1.4,2),sparsity:f(r,.25,.45),cell:n(r,8,12),gBig:f(r,.03,.16),gBend:f(r,.5,1)}),
  caravan:r=>({field:one(r,['strata','strata','waves','ridges']),scale:f(r,.6,1.5),warp:f(r,.8,1.9),cell:n(r,8,11),gGrid:one(r,['regular','regular','irregular']),sparsity:f(r,.42,.72),gBig:f(r,.05,.14),gBigN:n(r,8,18)}),
  runestone:r=>({field:one(r,['cells','cells','ridges']),scale:f(r,.5,1.3),cell:n(r,7,11),gBig:f(r,.15,.5),gPut:[['large',f(r,.25,.75),f(r,.3,.7),f(r,.2,.45),1]],scripts:one(r,[['runic','geo'],['runic'],['runic','math']])}),
  standing:r=>({gGiN:n(r,1,5),gGiS:f(r,1.1,2.1),cell:n(r,7,11),sparsity:f(r,.2,.45),gBig:f(r,.1,.4),field:one(r,['waves','cells','strata'])}),
  broadside:r=>({field:one(r,['rings','strata','flow']),scale:f(r,.6,1.4),cell:n(r,17,26),gBig:f(r,.7,1),gBigN:n(r,5,9),gTrk:f(r,.75,.9),gLead:f(r,.75,.9),sparsity:f(r,.04,.2)}),
  illumined:r=>{const c=n(r,15,21);return{field:one(r,['flow','flow','rings','cells']),scale:f(r,.5,1.1),cell:c,gBig:f(r,.14,.34),gBigN:roomy(n(r,19,24),c),sparsity:f(r,.25,.5)}},
  spill:r=>({field:one(r,['flow','cells','rings']),scale:f(r,.6,1.5),cell:n(r,11,18),gRotA:f(r,.2,.7),gBig:f(r,.45,.85),scripts:some(r,['latin','hangul','cjk','greek','cyrillic'],n(r,2,4))}),
  palimpsest:r=>({gGiN:n(r,2,3),gGiS:f(r,1.4,2.2),cell:n(r,9,12),field:one(r,['waves','flow','strata']),scripts:one(r,[['cjk','kana'],['cjk'],['kana'],['hangul','cjk']])}),
  moonlit:r=>({sparsity:f(r,.84,.905),scale:f(r,.6,.9),warp:f(r,.8,1.8),field:one(r,['rings','rings','cells','waves']),gBig:f(r,.1,.3),gBigN:n(r,17,24)}),
  stepping:r=>({field:one(r,['flow','ridges','cells']),scale:f(r,.7,1.5),sparsity:f(r,.72,.88),gBig:f(r,.6,.95),gBigN:n(r,12,24),cell:n(r,11,16)}),
  scrolls:r=>({gTrk:f(r,1.6,2.8),cell:n(r,12,20),field:one(r,['ridges','cells','flow']),scale:f(r,.8,1.8),sparsity:f(r,.25,.7),gBig:f(r,0,.3),gBigN:n(r,2,6)}),
  marble:r=>({field:one(r,['waves','strata','cells']),scale:f(r,.6,1.5),cell:n(r,9,14),gLead:f(r,1.4,2.2),sparsity:f(r,.15,.55),gBig:f(r,.05,.3),gBigN:n(r,4,12)}),
  procession:r=>({field:one(r,['strata','flow','ridges']),scale:f(r,.6,1.4),warp:f(r,.3,1.4),cell:n(r,11,18),gLead:f(r,1.8,2.8),sparsity:f(r,.25,.6),gBig:f(r,.15,.45),gBend:one(r,[0,0,.4,.8])}),
  gate:r=>({gGiS:f(r,.9,1.1),cell:n(r,7,10),gBig:f(r,.2,.5),gBigN:n(r,2,4),sparsity:f(r,0,.06),field:one(r,['strata','strata','waves','ridges'])}),/* one whole letter; how far to crop it is the maker's choice */
  theatre:r=>({field:one(r,['cells','rings','ridges']),scale:f(r,.7,2),cell:n(r,16,30),sparsity:f(r,.15,.6),gVar:f(r,.2,.7),gDir:one(r,['circles','circles','out'])}),
  veil:r=>({field:one(r,['flow','ridges','waves']),scale:f(r,1.1,2.4),warp:f(r,.8,2),gBend:f(r,.6,1),gLead:f(r,1.1,1.8),cell:n(r,8,12),sparsity:f(r,.2,.55)}),
  woven:r=>({field:one(r,['waves','cells','rings','strata']),scale:f(r,1.2,3),gBend:f(r,0,.6),cell:n(r,9,15),mix:one(r,['layers','layers','zones'])}),
  switchboard:r=>({scale:f(r,.9,2.4),cell:n(r,9,15),sparsity:f(r,.1,.55),gBig:f(r,.15,.7),gBigN:n(r,4,14),field:one(r,['cells','cells','strata'])}),
  storm:r=>({field:one(r,['ridges','flow','waves']),scale:f(r,.7,1.8),gRotA:f(r,.4,1),sparsity:f(r,.3,.65),gBig:f(r,.2,.6),gBigN:n(r,8,20),cell:n(r,9,14)}),
  soup:r=>({field:one(r,['flow','flow','cells','rings']),scale:f(r,.45,.9),sparsity:f(r,.4,.65),cell:n(r,12,18),gBig:f(r,.4,.7),gBigN:n(r,9,15),scripts:some(r,['latin','kana','devanagari','thai','geo','greek'],n(r,3,5))}),
  market:r=>({field:one(r,['cells','flow','strata']),scale:f(r,.8,1.8),cell:n(r,9,14),gBigN:n(r,8,24),gBig:f(r,.7,1),sparsity:f(r,0,.25),scripts:some(r,['latin','cjk','hangul','thai','cyrillic','arabic'],n(r,2,4))}),
  score1:r=>({svMot:n(r,1,3),svDev:f(r,.4,.9),svAbs:some(r,['circles','triangles','semicircles','stripes'],2),svSzN:f(r,.6,.9),svBal:f(r,.5,.9),svFocus:n(r,1,2)}),
  score6:r=>({svArr:one(r,['diagonal','diagonal','cascade','scattered']),svAbs:some(r,['circles','semicircles','triangles','arches','stripes','squares'],n(r,3,5)),svSP:{slant:{n:n(r,5,9),sp:1.4,ang:one(r,[-32,-32,-20,-45])}},svMot:n(r,2,4),svFocus:n(r,1,3),svBal:f(r,.2,.55),svEmpty:f(r,.25,.5)}),
  score7:r=>({svSP:{staff:{count:n(r,3,6),lines:5,lsp:f(r,.8,1.2)}},svAbs:some(r,['circles','semicircles','bars','arches','squares','stripes','triangles'],n(r,3,6)),svMot:n(r,2,4),svFocus:n(r,1,3),svBal:f(r,.2,.5),svSzA:f(r,.7,.95)}),
  score8:r=>({svSP:{grid:{rows:n(r,5,9),cols:n(r,6,11)}},svAbs:some(r,['bars','semicircles','triangles','arches','stripes','diamonds','circles'],n(r,2,5)),svBal:f(r,.75,.95),svEmpty:f(r,.1,.45),svFocus:one(r,[1,1,1,2]),svPhr:one(r,['even','even','phrased','accel'])}),
  score9:r=>({svSP:{staff:{count:n(r,2,4),lsp:f(r,1.3,2.4)}},svMot:n(r,1,3),svDev:f(r,.4,.95),svSzN:f(r,.55,.8),svVar:one(r,['some','some','dramatic'])}),
  score10:r=>({svSP:{staff:{count:n(r,2,4),lines:1}},svArr:one(r,['rows','rows','cascade','scattered']),svMot:n(r,2,4),svDev:f(r,.6,1),svFocus:n(r,1,3),svEmpty:f(r,.25,.55),svBal:f(r,.6,.95)}),
  score11:r=>({svAbs:some(r,['circles','arches','semicircles','diamonds'],2),svMot:n(r,2,4),svDev:f(r,.2,.6),svEmpty:f(r,.05,.35),svBal:f(r,.35,.7),svSzA:f(r,.45,.75)})}
})());
window.UW_FIT=Object.assign(window.UW_FIT||{},{illumined:p=>({gBigN:roomy(p.gBigN,p.cell)})});

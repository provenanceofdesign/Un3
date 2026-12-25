/* Glyphs starting points, recomposed 12-25 (Rin's brief, section 04). Five keep their names and get a new composition; two are candidates.
   Everything here is set with the ordinary controls. Palimpsest needs the Giant letters row (a proposal); the others use controls that were already there. */
(()=>{const keep={kind:'glyphs',marks:'',scComp:false,contours:0,gShare:'keep'},set=(k,o)=>{const p=PRESETS[k]||{};for(const q in p)delete p[q];PRESETS[k]=Object.assign(p,{...keep,...o})};
 set('scripture',{n:'Manuscript',scripts:['arabic','hebrew','devanagari','georgian'],mix:'zones',field:'strata',scale:1.2,warp:.6,contrast:1.2,sparsity:.36,mask:'none',cell:11,palette:'gilt',font:'book',gPick:'random',gBig:.45,gBigN:12,gBigAt:'heavy'});
 set('deep',{n:'Deep sea',scripts:['braille','geo'],mix:'blend',field:'flow',scale:1,warp:1.8,contrast:1.5,sparsity:.4,mask:'none',cell:9,palette:'tide',font:'clean',gGrid:'irregular',gPick:'ink',gBig:.12,gBigN:12,gBigAt:'heavy'});
 set('desert',{n:'Desert script',scripts:['arabic'],mix:'blend',field:'strata',scale:3,warp:1.2,contrast:.8,sparsity:.2,mask:'none',cell:10,palette:'ember',font:'book',gDir:'field',gPick:'ink',gVar:.2,gBig:.08,gBigN:12,gBigAt:'any'});
 set('sigil',{n:'Sigil',scripts:['runic','geo'],mix:'zones',field:'cells',scale:.7,warp:.6,contrast:1.2,sparsity:.42,mask:'none',cell:8,palette:'ultra',font:'clean',gPick:'random',gBig:.45,gBigN:12,gBigAt:'any'});
 set('hymn',{n:'Blackletter hymn',scripts:['latin'],mix:'blend',field:'rings',scale:.9,warp:.8,contrast:1.4,sparsity:.35,mask:'none',cell:16,palette:'gilt',font:'gothic',gPick:'ink',gBig:1,gBigN:12,gBigAt:'any'});
 set('spill',{n:'Spill',scripts:['latin','hangul','cjk','greek'],mix:'zones',field:'flow',scale:.9,warp:1.2,contrast:1.5,sparsity:.5,mask:'none',cell:15,palette:'ember',font:'clean',gGrid:'irregular',gRot:'scattered',gRotA:.35,gVar:.5,gPick:'random',gBig:.7,gBigN:9,gBigAt:'heavy'});
 set('palimpsest',{n:'Palimpsest',scripts:['cjk','kana'],mix:'blend',field:'waves',scale:1,warp:.6,contrast:1,sparsity:.3,mask:'glyph',cell:10,palette:'neon',font:'brush',gPick:'ink',gGiN:2,gGiS:1.9});
})();

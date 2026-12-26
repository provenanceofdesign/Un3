/* Glyphs starting points added 12-25 (Rin, briefs of 20:12 and 20:56 UTC). The originals stay exactly as they were, in kr_presets and the base; everything here stands beside them.
   Each one is only settings the visible controls reach. The order puts related compositions next to each other. */
(()=>{const keep={kind:'glyphs',marks:'',scComp:false,contours:0,gShare:'keep',mask:'none'};
 /* approved by Rin 12-25 20:56 UTC */
 const A={
 tongues:{n:'Many tongues',scripts:['arabic','hebrew','devanagari','georgian'],mix:'zones',field:'strata',scale:1.2,warp:.6,contrast:1.2,sparsity:.36,cell:11,palette:'gilt',font:'book',gPick:'random',gBig:.45,gBigN:12,gBigAt:'heavy'},
 biolum:{n:'Bioluminescence',scripts:['braille','geo'],mix:'blend',field:'flow',scale:1,warp:1.8,contrast:1.5,sparsity:.4,cell:9,palette:'tide',font:'clean',gGrid:'irregular',gPick:'ink',gBig:.12,gBigN:12,gBigAt:'heavy'},
 sirocco:{n:'Sirocco',scripts:['arabic'],mix:'blend',field:'strata',scale:1.3,warp:2,contrast:1.5,sparsity:.35,cell:10,palette:'ember',font:'book',gDir:'field',gBend:.8,gPick:'ink',gVar:.2,gBig:.08,gBigN:12,gBigAt:'any'},
 caravan:{n:'Caravan',scripts:['arabic'],mix:'blend',field:'strata',scale:1.1,warp:1.5,contrast:1.2,sparsity:.5,cell:9,palette:'ember',font:'book',gDir:'field',gPick:'ink',gVar:.2,gBig:.09,gBigN:13,gBigAt:'heavy'},
 runestone:{n:'Rune stone',scripts:['runic','geo'],mix:'zones',field:'cells',scale:.7,warp:.6,contrast:1.2,sparsity:.42,cell:8,palette:'ultra',font:'clean',gPick:'random',gBig:.45,gBigN:12,gBigAt:'any'},
 standing:{n:'Standing stones',scripts:['runic'],mix:'blend',field:'waves',scale:1,warp:.6,contrast:1,sparsity:.3,mask:'glyph',cell:8,palette:'ultra',font:'clean',gPick:'random',gBig:.25,gBigN:10,gBigAt:'any',gGiN:3,gGiS:1.5},
 broadside:{n:'Broadside',scripts:['latin'],mix:'blend',field:'rings',scale:.9,warp:.8,contrast:1.4,sparsity:.08,cell:21,palette:'gilt',font:'gothic',gPick:'ink',gCase:'upper',gTrk:.8,gLead:.8,gBig:1,gBigN:7,gBigAt:'any'},
 illumined:{n:'Illuminated letters',scripts:['latin'],mix:'blend',field:'flow',scale:.7,warp:.8,contrast:1.2,sparsity:.35,cell:18,palette:'gilt',font:'gothic',gPick:'ink',gBig:.22,gBigN:24,gBigAt:'heavy'},
 spill:{n:'Spill',scripts:['latin','hangul','cjk','greek'],mix:'zones',field:'flow',scale:.9,warp:1.2,contrast:1.5,sparsity:.5,cell:15,palette:'ember',font:'clean',gGrid:'irregular',gRot:'scattered',gRotA:.35,gVar:.5,gPick:'random',gBig:.7,gBigN:9,gBigAt:'heavy'},
 palimpsest:{n:'Palimpsest',scripts:['cjk','kana'],mix:'blend',field:'waves',scale:1,warp:.6,contrast:1,sparsity:.3,mask:'glyph',cell:10,palette:'neon',font:'brush',gPick:'ink',gGiN:2,gGiS:1.9}};
 /* candidates from "how far can Glyphs go" (section 03), waiting for Rin */
 const B={
 moonlit:{n:'Moonlit',scripts:['cjk'],mix:'blend',field:'rings',scale:.6,warp:1.2,contrast:1,sparsity:.9,cell:12,palette:'klein',font:'brush',gPick:'random',gBig:.12,gBigN:24,gBigAt:'heavy'},
 stepping:{n:'Stepping stones',scripts:['cjk'],mix:'blend',field:'flow',scale:1,warp:1.2,contrast:1,sparsity:.8,cell:14,palette:'bleach',font:'brush',gPick:'random',gBig:.8,gBigN:24,gBigAt:'heavy'},
 scrolls:{n:'Hanging scrolls',scripts:['cjk','kana'],mix:'blend',field:'ridges',scale:1.2,warp:.5,contrast:1.4,sparsity:.45,cell:15,palette:'paper',font:'brush',gTrk:2.2,gLead:.8,gPick:'ink',gBig:.12,gBigN:3},
 marble:{n:'Marble',scripts:['greek'],mix:'blend',field:'waves',scale:1,warp:0,contrast:1.4,sparsity:.3,cell:11,palette:'news',font:'book',gCase:'upper',gTrk:.85,gLead:1.8,gPick:'ink',gBig:.1,gBigN:6},
 procession:{n:'Procession',scripts:['devanagari'],mix:'blend',field:'strata',scale:.9,warp:.6,contrast:1.3,sparsity:.35,cell:14,palette:'ember_3',font:'clean',gTrk:.8,gLead:2.4,gPick:'random',gBig:.3,gBigN:3},
 gate:{n:'Hangul gate',scripts:['hangul'],mix:'blend',field:'strata',scale:.6,warp:.3,contrast:.8,sparsity:0,mask:'glyph',cell:8,palette:'bauhaus',font:'clean',gGiS:1.05,gPick:'ink',gBig:.35,gBigN:3},
 theatre:{n:'Amphitheatre',scripts:['hangul'],mix:'blend',field:'cells',scale:1.2,warp:.3,contrast:1.6,sparsity:.3,cell:24,palette:'neon_4',font:'round',gGrid:'radial',gDir:'circles',gPick:'random',gVar:.5},
 veil:{n:'Veil',scripts:['thai','georgian'],mix:'blend',field:'flow',scale:1.8,warp:1.6,contrast:1.3,sparsity:.35,cell:9,palette:'sakura_3',font:'clean',gGrid:'staggered',gBend:1,gTrk:.7,gLead:1.4,gPick:'ink'},
 woven:{n:'Woven',scripts:['thai','georgian'],mix:'layers',field:'waves',scale:2.2,warp:.3,contrast:1.3,sparsity:0,cell:12,palette:'sakura',font:'clean',gGrid:'staggered',gTrk:.75,gLead:.75,gPick:'ink',gBend:.35},
 switchboard:{n:'Switchboard',scripts:['box','blocks'],mix:'layers',field:'cells',scale:1.6,warp:.1,contrast:1.6,sparsity:.3,cell:12,palette:'moss',font:'clean',gPick:'random',gBig:.4,gBigN:8},
 storm:{n:'Equation storm',scripts:['greek','math'],mix:'zones',field:'ridges',scale:1.1,warp:1.6,contrast:1.6,sparsity:.45,cell:12,palette:'ink',font:'clean',gRot:'tilted',gRotA:.8,gPick:'random',gBig:.4,gBigN:14,gBigAt:'heavy',gVar:.3},
 soup:{n:'Alphabet soup',scripts:['latin','kana','devanagari','thai','geo'],mix:'blend',field:'flow',scale:.6,warp:1,contrast:1.4,sparsity:.55,cell:15,palette:'pastel',font:'round',gGrid:'irregular',gRot:'scattered',gRotA:1,gPick:'random',gBig:.55,gBigN:12,gVar:.7},
 market:{n:'Market street',scripts:['latin','cjk','hangul','thai'],mix:'zones',field:'cells',scale:1.1,warp:.4,contrast:1.6,sparsity:0,cell:12,palette:'process',font:'round',gPick:'random',gBig:1,gBigN:16,gTrk:.85,gLead:.9}};
 const N={...A,...B},after={scripture:['tongues','scrolls'],deep:['biolum'],desert:['sirocco','caravan'],sigil:['runestone','standing'],hymn:['broadside','illumined']};
 const old={...PRESETS},put=k=>{PRESETS[k]={...keep,...N[k]}};for(const k in PRESETS)delete PRESETS[k];
 let glyphsDone=0;const rest=Object.keys(N).filter(k=>!Object.values(after).flat().includes(k));
 for(const k in old){const g=(old[k].kind||'glyphs')==='glyphs';if(!g&&!glyphsDone){glyphsDone=1;rest.forEach(put)}PRESETS[k]=old[k];(after[k]||[]).forEach(put)}
 if(!glyphsDone)rest.forEach(put);
 /* Before 12-26 these five were set differently (Rin chose the new versions, asked for a whole letter in Hangul gate, and to keep the earlier ones internally). Pieces made from them carry their own settings and draw as they did */
 const was={sirocco:{scale:3,warp:1.2,contrast:.8,sparsity:.2,gBend:undefined},
  broadside:{sparsity:.35,cell:16,gBigN:12,gCase:undefined,gTrk:undefined,gLead:undefined},
  illumined:{field:'rings',sparsity:.3,cell:11,gBig:.9,gBigAt:'any'},
  gate:{contrast:1,sparsity:.1,cell:12,gGiS:2,gPick:'random',gBig:.5,gBigN:5},/* the giant letter was cropped so far that it could not be recognized, least of all on a phone */
  soup:{field:'cells',scale:.8,sparsity:.1,cell:13,gBig:.6,gBigN:8,gVar:.6}};
 window.UW_RETIRED=window.UW_RETIRED||{};for(const k in was){const o=UW_RETIRED[k+'_v160']={...PRESETS[k],...was[k]};for(const q in o)if(o[q]===undefined)delete o[q]}
})();

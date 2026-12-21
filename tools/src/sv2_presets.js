/* Score starting points in the new model (Rin: Smear, Ink, Poster, Pulse, Silence, Polyphony) */
(()=>{const base={kind:'score'};
 const P={
 score0:{n:'Smear',palette:'pastel',svNot:['notes'],svAbs:['bars'],svAsp:2.5,svPropVar:.3,svApCfg:'independent',svApN:'standard',svApA:'soft',svBal:.22,svSzA:.42,svSzN:.4,svVar:'dramatic',svArr:'rows',svScf:'staff',svSP:{staff:{count:5,lines:5,lsp:.8}},svLnA:.3,svPl:'mixed',svAtt:.55,svPhr:'phrased',svDen:.7,svEmpty:.12},
 score1:{n:'Ink',palette:'paper',svNot:['notes','rests','curves'],svAbs:['circles','triangles','stripes'],svApCfg:'independent',svApN:'hand',svApA:'hand',svBal:.55,svSzA:.38,svVar:'some',svArr:'lifeline',svScf:'staff',svSP:{staff:{count:2,lines:5,lsp:.9}},svLnA:.5,svLn:'sketch',svPl:'free',svPhr:'clustered',svDen:.6,svEmpty:.1},
 score2:{n:'Poster',palette:'bauhaus',svNot:['notes','clefs','dynamics'],svAbs:['circles','semicircles','bars','arches','squares','stripes','triangles'],svPropVar:.25,svApCfg:'independent',svApN:'standard',svApA:'flat',svBal:.22,svSzA:.85,svSzN:.6,svVar:'dramatic',svArr:'grid',svScf:'staff',svSP:{staff:{count:4,lines:5,lsp:.9}},svLnA:.2,svPl:'free',svPhr:'phrased',svDen:.55,svEmpty:.15},
 score3:{n:'Pulse',palette:'news',svNot:['notes','artic'],svAbs:['bars'],svAsp:-2,svApCfg:'independent',svApN:'standard',svApA:'flat',svBal:.5,svSzA:.3,svVar:'even',svArr:'rows',svScf:'dotgrid',svSP:{dotgrid:{rows:7,cols:16,sp:.9}},svLnA:.6,svPl:'on',svPhr:'offbeat',svDen:.85,svEmpty:.05},
 score4:{n:'Silence',palette:'paper',svNot:['notes','rests','fermatas'],svAbs:['circles'],svApCfg:'independent',svApN:'standard',svApA:'flat',svBal:.75,svSzA:.3,svSzN:.55,svVar:'some',svArr:'scattered',svScf:'staff',svSP:{staff:{count:3,lines:5,lsp:.8}},svLnA:.22,svPl:'on',svPhr:'phrased',svDen:.22,svEmpty:.55},
 score5:{n:'Polyphony',palette:'tide',svNot:['notes','curves','accidentals'],svAbs:['waves','circles'],svApCfg:'independent',svApN:'standard',svApA:'outline',svBal:.65,svSzA:.35,svVar:'some',svArr:'voices',svScf:'staff',svSP:{staff:{count:3,lines:5}},svLnA:.3,svPl:'mixed',svAtt:.5,svOrN:'upright',svOrA:'upright',svPhr:'phrased',svDen:.45,svEmpty:.1}};
 const ks=Object.keys(PRESETS),out={};let done=false;for(const k of ks){if(/^score\d/.test(k)){if(!done){for(const q in P)out[q]={...base,...P[q]};done=true}continue}out[k]=PRESETS[k]}
 for(const k of Object.keys(PRESETS))delete PRESETS[k];Object.assign(PRESETS,out);
 /* starting points are configuration: drop values no control of that medium can reach (they had no effect on the art) */
 for(const k in PRESETS){const p=PRESETS[k],kd=p.kind||'glyphs';delete p.flStyle;if(kd!=='glyphs')['scripts','mix','field','mask'].forEach(q=>delete p[q]);if(['burst','city','aurora','chart'].includes(kd))delete p.marks;if(kd==='diagram')delete p.sparsity}
})();

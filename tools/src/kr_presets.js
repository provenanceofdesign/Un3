/* Six mediums starting points (12-12 5:05 PM). Visible controls only. */
(()=>{SIX=RVER;
 delete PRESETS.flow2;delete PRESETS.dia2;
 Object.assign(PRESETS,{
  flow3:{n:'Drain',kind:'flow',marks:'plain',flField:'vortex',flTaper:'tip',flGrid:'off',palette:'ink',sparsity:.32,scale:1.6,warp:.5,flW:1.1},
  flow4:{n:'Delta',kind:'flow',marks:'plain',flField:'diverge',flConv:.6,flCtr:[.5,-.05],flGrid:'off',palette:'moss',sparsity:.15,scale:2,warp:.7,flW:1.1},
  flow5:{n:'Marbling',kind:'flow',marks:'plain',flField:'waves',flTaper:'tip',flW:1.6,flGrid:'off',palette:'pastel',sparsity:0,scale:2,warp:1.2},
  cont4:{n:'Caldera',kind:'contours',marks:'digits',ctSh:[],ctTr:0,palette:'blueprint_3',sparsity:.75,scale:2.4,warp:.8,cell:12,ctLv:16,ctW:1,ctSrc:[['island',.5,.52,.3,.75,0,0,'cone',1],['crater',.5,.5,.1,.8,0,0,'smooth',2],['spine',.36,.66,.07,.3,140,.2,'smooth',3],['island',.82,.3,.06,.4,0,0,'dome',4],['island',.16,.24,.045,.35,0,0,'dome',5]],ctBase:.1,ctRough:.6,ctSeaH:.5,ctDepth:'bands',ctRelief:'shade',ctFurn:['coords','compass','scale']},
  cont6:{n:'Dune sea',kind:'contours',marks:'none',ctSh:[],ctTr:0,palette:'bauhaus_4',scale:1.2,warp:.6,ctLand:'dunes',ctLv:30,ctW:1.6},
  cont7:{n:'Moonscape',kind:'contours',marks:'none',ctSh:[],ctTr:0,palette:'tide_3',scale:2,warp:.8,ctLand:'crater',ctLv:14,ctW:.5,ctRelief:'shade'},
  cont9:{n:'Lone hill',kind:'contours',marks:'none',ctSh:[],ctTr:0,palette:'paper_3',scale:1.2,warp:.5,ctLv:14,ctW:1.4,ctSrc:[['peak',.62,.58,.2,.55,0,0,'smooth',1]],ctBase:0,ctRough:.5},
  dia3:{n:'Orbit',kind:'diagram',rver:SIX,dgLay:'radial',dgNodes:11,dgN:16,dgDir:'cycles',dgNode:'dots',dgArr:'curve',dgHead:'filled',dgHatch:'none',dgGuide:0,dgDim:'none',palette:'drafting',scale:2,warp:.3,cell:13},
  dia4:{n:'Lineage',kind:'diagram',rver:SIX,dgLay:'tree',dgNodes:10,dgDir:'up',dgNode:'boxes',dgArr:'elbow',dgHead:'open',dgHatch:'slant',dgGuide:0,dgDim:'total',palette:'paper',scale:2.4,warp:.3,cell:12},
  dia7:{n:'Constellation',kind:'diagram',rver:RVER,dgLay:'network',dgNodes:14,dgN:16,dgDir:'mixed',dgNode:'dots',dgArr:'straight',dgHead:'none',dgHatch:'none',dgGuide:0,dgDim:'none',palette:'klein',scale:2,warp:.3,cell:10,chType:'hand',chWt:'light',chCase:'as',lex:'space'},
  dia8:{n:'Mycelium',kind:'diagram',rver:RVER,dgLay:'network',dgNodes:20,dgN:34,dgDir:'mixed',dgNode:'dots',dgArr:'loop',dgHead:'none',dgHatch:'none',dgGuide:0,dgDim:'none',palette:'moss',scale:2,warp:.9,cell:11,chType:'rounded',chWt:'light',chCase:'upper',lex:'mood'},
  dia5:{n:'Switchboard',kind:'diagram',rver:SIX,dgLay:'network',dgNodes:16,dgN:26,dgDir:'mixed',dgNode:'labels',dgArr:'straight',dgHead:'open',dgHatch:'none',dgGuide:2,dgDim:'none',palette:'blueprint',scale:2,warp:.3,cell:12},
  chart3:{n:'Isobar',kind:'chart',chRel:'cycle',chTrend:'down',chField:'bands',chLab:'none',chDot:'none',chAxes:'hidden',chGrid:'off',chN:14,chGrain:.3,palette:'spectrum_2',sparsity:.2,scale:3,warp:.6,cell:13},
  aur4:{n:'Twin curtains',kind:'aurora',auCur:'2',auHz:.16,auRef:'off',auW:2.4,auSky:['glints'],auRay:1.7,auGap:.15,auStr:.5,auStars:.5,palette:'aurora',sparsity:.4,scale:2.2,warp:1,cell:14}});
 for(const k in PRESETS)if(PRESETS[k].kind==='aurora')delete PRESETS[k].cell;/* Aurora never used Mark size */
 /* v124: the star count is its own setting, so Fullness no longer stands in for it. The numbers below are the counts these starting points always drew. */
 for(const k in PRESETS){const p=PRESETS[k];if(p.kind!=='aurora')continue;const a=p.auStars==null?.5:p.auStars,sk=p.auSky||[];p.auStN=Math.round((140+(1-p.sparsity)*220)*a*2);if(sk.includes('shoot')&&p.auMet==null)p.auMet=1+Math.round(a*3);if(!sk.includes('milky'))delete p.auStars;if(+p.auCur)delete p.sparsity}
 for(const k in PRESETS)if(PRESETS[k].kind==="chart"&&(PRESETS[k].chField==="bands"||PRESETS[k].chField==="none"))delete PRESETS[k].sparsity;/* no clouds, no Field amount */
 PRESETS.dia1.rver=SIX;PRESETS.chart2.scale=1.2;PRESETS.chart2.chRel='scatter';PRESETS.chart2.chTrend='down';delete PRESETS.dia1.marks;Object.assign(PRESETS.cont2,{marks:'digits',sparsity:.8,ctLv:11,rver:SIX});PRESETS.cont1.rver=SIX;
 /* 12-14 originality policy (Rin): 'Design process' (dia1) is reference-derived, so it leaves the starting-point list. Definition kept, unlisted. Diagram opens on Switchboard; order Switchboard, Orbit, Lineage. */
 window.UW_RETIRED=Object.assign(window.UW_RETIRED||{},{dia1:PRESETS.dia1,flow1:PRESETS.flow1});delete PRESETS.dia1;delete PRESETS.flow1;/* Contours 'Field map' (cont0) and 'Night ops' (cont3) reproduce a stock camouflage map pattern (REFERENCE_REGISTER R-003). Contours opens on Survey map. */UW_RETIRED.cont0=PRESETS.cont0;UW_RETIRED.cont3=PRESETS.cont3;delete PRESETS.cont0;delete PRESETS.cont3;/* 'Weather chart' (flow1) too: reproduces a Pinterest reference (REFERENCE_REGISTER R-001f). Flow opens on Drain. */{const o3=PRESETS.dia3,o4=PRESETS.dia4;delete PRESETS.dia3;delete PRESETS.dia4;PRESETS.dia3=o3;PRESETS.dia4=o4;const o7=PRESETS.dia7,o8=PRESETS.dia8;delete PRESETS.dia7;delete PRESETS.dia8;PRESETS.dia7=o7;PRESETS.dia8=o8}
 /* Every Diagram starting point sets its own word topic, so the picker preview always matches the result (lex otherwise carries over from the previous piece). */
 for(const k in PRESETS)if(PRESETS[k].kind==='diagram'&&!PRESETS[k].lex)PRESETS[k].lex='field';
 /* Flow audit F1 (12-14): Flow starting points carry their own Highlights (sparks), the value they were verified with in v60, instead of inheriting the previous piece's. */
 for(const k of ['flow3','flow4','flow5'])if(PRESETS[k])PRESETS[k].sparks=.5;/* v124: the same for every medium that draws accents; they came over unseen from the piece before */for(const k in PRESETS)if(['score','aurora','chart','city','contours','diagram'].includes(PRESETS[k].kind)&&PRESETS[k].sparks==null)PRESETS[k].sparks=.5;UW_RETIRED.flow1.sparks=.5;/* 12-25: lines only, so Glow greyed the inks on pale grounds. These four start without it (Glow is still in Flair); Drain says its own, or it would open with whatever the piece before had */PRESETS.flow3.bloom=.6;for(const k of ['flow4','flow5','cont1','cont2'])PRESETS[k].bloom=0;Object.assign(PRESETS.cont2,{scale:1.8,warp:.7,ctSeaH:.45,ctDepth:'bands'});/* 12-25, approved by Rin: four new landscapes, plus the values the four refined starts had up to v141 (unlisted, for old pieces that name them) */for(const k of ['cont4','cont6','cont7','cont9']){PRESETS[k].sparks=0;PRESETS[k].bloom=0}Object.assign(UW_RETIRED,{flow4_v141:{...PRESETS.flow4,bloom:.6,flField:'converge',flEnds:'arrows',flCtr:null,sparsity:.3},flow5_v141:{...PRESETS.flow5,bloom:.6,flField:'turb',flSeed:'random',flLen:.3,sparsity:.15,scale:2.4},cont1_v141:{...PRESETS.cont1,bloom:.6},cont2_v141:{...PRESETS.cont2,bloom:.6,scale:3.5,warp:1.2,ctSeaH:null,ctDepth:'flat'}});
})();
/* 12-12 refinement: hidden REVIEW configs for the design check. Not in PRESETS, not shown anywhere.
   window.__uwReview(id) applies one exactly like a starting point (DV first, then the base preset, then the config); #review=<id> on load does the same. */
(()=>{const SIX=RVER,RV={
 'aur-engraving':{b:'aur0',auStShape:['sparkle','cross'],auStSz:.9,auStDist:'zenith',auStBr:.6,auMoon:'on',auMPh:.22,auMSz:.07,auMHalo:.7,auSky:['glints','const'],auCur:'1',auGap:.68,auStars:.65},
 'aur-almanac':{b:'aur0',palette:'paper',auSkyT:'palette',auStShape:['dot','cross','star'],auStSz:.6,auMoon:'on',auMPh:-.7,auMHalo:0,auStr:.3,auSky:['glints','const','shoot'],auMet:4,auCld:'wispy',auCldAmt:.35,auCldY:.55},
 'aur-meteor':{b:'aur2',auSky:['shoot','milky'],auMet:18,auMetDir:'one',auStShape:['dot'],auStSz:0,auCur:'1',auGap:.7},
 'aur-veil':{b:'aur0',auMoon:'on',auMPh:1,auMSz:.1,auMHalo:.9,auMY:.18,auCld:'layered',auCldAmt:.45,auCldPos:'front',auCldY:.62,auStShape:['dot','diamond'],auStSz:.3},
 'aur-visiting':{b:'aur1',auSym:['planet','saucer'],auSymN:3,auStShape:['star','sparkle'],auStSz:.5,auCld:'fluffy',auCldAmt:.4,auCldY:.84,auMoon:'on',auMPh:.25,auCur:'2'},
 'city-civic':{b:'city0',cyArr:'cluster',cyNeg:.6,cyProg:'centre',cyOrd:1,cySky:'flat',cyEmph:.7,cyTone:'one',cyDet:[],rver:SIX},
 'city-drawing':{b:'city0',cyArr:'cluster',cyNeg:.35,cyRep:['outline','wire'],cyBlock:7,cyDet:['lines'],rver:SIX},
 'city-miniature':{b:'city0',cyArr:'island',cyNeg:.5,cySky:'low',cyDet:['windows','roofs'],rver:SIX},
 'city-rise':{b:'city2',cyArr:'cluster',cyNeg:.35,cyProg:'centre',cySky:'mixed',cyOrd:.97,cyEmph:.2,sparsity:.4,cyDet:['windows','roofs'],rver:SIX},
 'city-composition':{b:'city0',cyArr:'cluster',cyNeg:.55,sparsity:.88,cyGreen:0,cyProg:'centre',cyOrd:1,cySky:'flat',cyEmph:.7,cyRep:['solid','wire'],cyTone:'one',cyDet:['windows'],cyBlock:6,rver:SIX},
 'city-needles':{b:'city0',cyArr:'scattered',cyNeg:.5,marks:'towers',cyProp:-.9,sparsity:.6,cySky:'towers',rver:SIX},
 'chart-specimens':{b:'chart0',chRel:'cycle',chSer:3,chCon:'line',chDot:'tone',chDot2:'ring',chDot3:'diamond'},
 'chart-species':{b:'chart2',chRel:'clusters',chClu:3,chDot:'ring',chMSz:'vary',chField:'clouds',rver:'2026-12-12.refine'},
 'chart-projection':{b:'chart0',chRel:'trend',chSer:2,chBand:'2',chCon:'smooth'},
 'chart-polar-year':{b:'chart1',chCoord:'polar',chRel:'trend',chTrend:'arc',chCol:'on',chDot:'tone'},
 'chart-rainfall':{b:'chart0',chField:'bands',chRel:'trend',chTrend:'arc',chCol:'on',chCon:'line',chDot:'tone',chN:12},
 'chart-field-trend':{b:'chart0',chField:'bands',chRel:'trend',chBand:'1'}};
 window.UW_REVIEW=RV;
 window.__uwReview=id=>{const c=RV[id];if(!c)return false;const {b,...o}=c;presetApply(b);Object.assign(S,JSON.parse(JSON.stringify(o)));if(typeof record==='function')record();if(typeof sync==='function')sync();if(typeof req==='function')req();return true};
 const h=(location.hash||'').match(/review=([\w-]+)/);if(h)setTimeout(()=>window.__uwReview(h[1]),600) /* 12-25 (Rin's ten-medium review, section 09): each Aurora start now has its own structure instead of the same drifting curtain, and Diagram's starts have words and lines that carry the frame.
    Values only, all of them visible controls. Proposal: waits for Rin's review. Saved pieces hold their own values and don't change. */
 const RECOMP={
  aur0:{"auCur":"1","auHz":0.24,"auRef":"on","auRay":2,"auW":3,"auGap":0.1},
  aur1:{"auCur":"3","auRay":0.7,"auW":3,"auGap":0,"auStr":0.12,"auMoon":"on","auMPh":0.98,"auMSz":0.085,"auMHalo":0.7,"auMX":0.7,"auMY":0.16,"auCld":"layered","auCldAmt":0.55,"auCldY":0.84,"auSky":["glints"],"warp":1.6,"scale":4,"auCurP":[[0,0.45,1],[0,0.62,1],[0,0.78,1]]},
  aur2:{"auCur":"1","auRay":3,"auW":3,"auStr":1,"auGap":0.1,"scale":6,"warp":0.3,"auCurP":[[0,0.93,1.3]],"auStars":0.9,"auFH":3.5},
  aur3:{"auStN":720,"auCur":"1","auW":3,"auRay":0.6,"auGap":0.1,"auHz":0.1,"auCurP":[[0,0.9,0.9]],"auStSz":0.6},
  aur4:{"auCur":"2","auCurP":[[0,0.42,1.1],[0,0.95,1.1]],"warp":2,"scale":1.4,"auW":3,"auGap":0,"auRay":1.9,"auHz":0},
  dia5:{"dgNodes":11,"dgN":17,"cell":14,"dgTxt":1.25,"dgLw":1.7,"chWt":"bold"},
  dia3:{"dgNodes":14,"dgN":19,"cell":13,"dgNs":1.9,"dgLw":1.6,"dgAh":1.2,"dgTxt":1.1},
  dia4:{"dgNodes":9,"cell":13,"dgTxt":1.1,"dgLw":1.6,"scale":5},
  dia7:{"dgNodes":12,"dgN":13,"cell":13,"dgTxt":1.4,"dgNs":1.8,"dgLw":1.5},
  dia8:{"dgNodes":18,"dgN":28,"cell":12,"dgLw":1.4,"dgNs":1.7,"warp":1.4,"dgTxt":1}};
 for(const k in RECOMP)if(PRESETS[k]){UW_RETIRED[k]={...PRESETS[k]};Object.assign(PRESETS[k],RECOMP[k]);if(PRESETS[k].kind==='aurora')delete PRESETS[k].sparsity}
})();

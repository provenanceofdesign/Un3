/* Six mediums starting points (12-12 5:05 PM). Visible controls only. */
(()=>{SIX='2026-12-12.six';
 delete PRESETS.flow2;delete PRESETS.dia2;
 Object.assign(PRESETS,{
  flow3:{n:'Drain',kind:'flow',marks:'plain',flField:'vortex',flTaper:'tip',flGrid:'off',palette:'ink',sparsity:.32,scale:1.6,warp:.5,cell:12},
  flow4:{n:'Delta',kind:'flow',marks:'plain',flField:'converge',flConv:.6,flEnds:'arrows',flGrid:'off',palette:'moss',sparsity:.3,scale:2,warp:.7,cell:12},
  flow5:{n:'Marbling',kind:'flow',marks:'plain',flField:'turb',flSeed:'random',flLen:.3,flTaper:'tip',flW:1.6,flGrid:'off',palette:'pastel',sparsity:.15,scale:2.4,warp:1.2,cell:12},
  dia3:{n:'Orbit',kind:'diagram',rver:SIX,dgLay:'radial',dgNodes:11,dgN:16,dgDir:'cycles',dgNode:'dots',dgArr:'curve',dgHead:'filled',dgHatch:'none',dgGuide:0,dgDim:'none',palette:'drafting',scale:2,warp:.3,cell:13},
  dia4:{n:'Lineage',kind:'diagram',rver:SIX,dgLay:'tree',dgNodes:10,dgDir:'up',dgNode:'boxes',dgArr:'elbow',dgHead:'open',dgHatch:'slant',dgGuide:0,dgDim:'total',palette:'paper',scale:2.4,warp:.3,cell:12},
  dia5:{n:'Switchboard',kind:'diagram',rver:SIX,dgLay:'network',dgNodes:16,dgN:26,dgDir:'mixed',dgNode:'labels',dgArr:'straight',dgHead:'open',dgHatch:'none',dgGuide:2,dgDim:'none',palette:'blueprint',scale:2,warp:.3,cell:12},
  chart3:{n:'Isobar',kind:'chart',chRel:'cycle',chTrend:'down',chField:'bands',chLab:'none',chDot:'none',chAxes:'hidden',chGrid:'off',chN:14,chGrain:.3,palette:'spectrum_2',sparsity:.2,scale:3,warp:.6,cell:13},
  aur4:{n:'Twin curtains',kind:'aurora',auCur:'2',auHz:.16,auRef:'off',auW:2.4,auSky:['glints'],auRay:1.7,auGap:.15,auStr:.5,auStars:.5,palette:'aurora',sparsity:.4,scale:2.2,warp:1,cell:14}});
 for(const k in PRESETS)if(PRESETS[k].kind==='aurora')delete PRESETS[k].cell;/* Aurora never used Mark size */
 PRESETS.dia1.rver=SIX;PRESETS.chart2.scale=1.2;PRESETS.chart2.chRel='scatter';PRESETS.chart2.chTrend='down';delete PRESETS.dia1.marks;Object.assign(PRESETS.cont2,{marks:'digits',sparsity:.8,ctLv:11,rver:SIX});PRESETS.cont1.rver=SIX;
})();

/* ===== Workspace sections (v125 redesign): what each medium's settings are called and where they live.
   One level: Medium > section > property. A section is named after the part of the artwork it changes.
   [id, name, icon, host panel, rows]. '#Text' starts a small group. Rows are the modules' own rows (data-row), only placed here. ===== */
const WS_ICON={
 text:'<path d="M12 4v16"/><path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2"/><path d="M9 20h6"/>',
 languages:'<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
 shapes:'<path d="M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z"/><rect x="3" y="14" width="7" height="7" rx="1"/><circle cx="17.5" cy="17.5" r="3.5"/>',
 grid:'<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 3v18"/><path d="M15 3v18"/>',
 music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
 pen:'<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
 lines:'<path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/>',
 spread:'<path d="m15 15 6 6"/><path d="m15 9 6-6"/><path d="M21 16v5h-5"/><path d="M21 8V3h-5"/><path d="M3 16v5h5"/><path d="m3 21 6-6"/><path d="M3 8V3h5"/><path d="M9 9 3 3"/>',
 mountain:'<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>',
 water:'<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
 spline:'<circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><path d="M5 17A12 12 0 0 1 17 5"/>',
 shade:'<circle cx="12" cy="12" r="10"/><path d="M12 18a6 6 0 0 0 0-12v12z"/>',
 map:'<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>',
 frame:'<path d="M22 6H2"/><path d="M22 18H2"/><path d="M6 2v20"/><path d="M18 2v20"/>',
 bars:'<path d="M5 21v-6"/><path d="M12 21V3"/><path d="M19 21V9"/>',
 road:'<path d="M12 2v4"/><path d="M12 10v4"/><path d="M12 18v4"/><path d="M4 22 7 2"/><path d="m20 22-3-20"/>',
 building:'<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>',
 scatter:'<circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="18.5" cy="5.5" r=".5" fill="currentColor"/><circle cx="11.5" cy="11.5" r=".5" fill="currentColor"/><circle cx="7.5" cy="16.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="14.5" r=".5" fill="currentColor"/><path d="M3 3v16a2 2 0 0 0 2 2h16"/>',
 dot:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/>',
 layers:'<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>',
 sigma:'<path d="M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2"/>',
 burst:'<path d="M12 2v4"/><path d="m16.2 7.8 2.9-2.9"/><path d="M18 12h4"/><path d="m16.2 16.2 2.9 2.9"/><path d="M12 18v4"/><path d="m4.9 19.1 2.9-2.9"/><path d="M2 12h4"/><path d="m4.9 4.9 2.9 2.9"/>',
 dots:'<circle cx="5" cy="5" r="1.4" fill="currentColor"/><circle cx="12" cy="5" r="1.4" fill="currentColor"/><circle cx="19" cy="5" r="1.4" fill="currentColor"/><circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/><circle cx="5" cy="19" r="1.4" fill="currentColor"/><circle cx="12" cy="19" r="1.4" fill="currentColor"/><circle cx="19" cy="19" r="1.4" fill="currentColor"/>',
 wind:'<path d="M12.8 19.6A2 2 0 1 0 14 16H2"/><path d="M17.5 8a2.5 2.5 0 1 1 2 4H2"/><path d="M9.8 4.4A2 2 0 1 1 11 8H2"/>',
 route:'<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
 net:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/>',
 arrow:'<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
 box:'<rect width="18" height="18" x="3" y="3" rx="2"/>',
 spark:'<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/>',
 palette:'<path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/>',
 motion:'<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
 message:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M13 8H7"/><path d="M17 12H7"/>',
 surprise:'<rect width="12" height="12" x="2" y="10" rx="2"/><path d="m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"/><path d="M6 18h.01"/><path d="M10 14h.01"/><path d="M15 6h.01"/><path d="M18 9h.01"/>',
 shuffle:'<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-7.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.972a4 4 0 0 1 3.6 2.2"/><path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"/>',
 redraw:'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
 image:'<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>'};
/* Where every setting lives. Each medium: section id > [a short description, its rows, the most influential first]. The order stays the same everywhere.
   All ten mediums have the editor of 12-27 (Rin's brief "Design the controls around making art"; the other seven joined with v171, Rin 2027-01-01). */
const SMG={
 score:{notation:['Notes and shapes',['svsys','svnot','svabs','svbal']],arrangement:['Arrangement, staff',['svarr','svform','svscf','svaln']],rhythm:['Motifs and rests',['svdist','svmot']],drawing:['Size, solid or outline',['svsize','svapp','svline']]},
 burst:{pattern:['The pattern',['bpat','bform']],sources:['Where it starts',['bsrc']],cells:['What it is made of',['bshape','bmix','bsize','bscr','bori','bprop']],tone:['Light to dark',['bapp','bmod','brng','bdist']]},
 city:{architecture:['Buildings',['kr_cyForm','kr_cyShape','kr_cyMArch','kr_cyWin','kr_cyRoof','kr_cyProp','kr_cyMDet']],streets:['Blocks and street life',['kr_cyLay','kr_cyBlock','kr_cyDen','kr_cyMass','kr_cyLife','kr_cyMSt','kr_cyMLand']],skyline:['Where the tall ones stand',['kr_cySky','kr_cyProg','kr_cyPut']],camera:['Angle and position',['kr_cyView','kr_cyWorld','kr_cyArr']],drawing:['Solid, outlined, hatched',['kr_cyRep','kr_cyDraw']]},
 flow:{current:['The current',['kr_flField']],forces:['Whirls and pulls you place',['kr_flSrc']],paths:['Where paths begin',['kr_flSeed','kr_flLen','kr_flSp','kr_flConv']],lines:['Weight and ends',['kr_flW','kr_flTaper','kr_flEnds','kr_flAnn','kr_flGrid']]},
 aurora:{lights:['Curtains and rays',['kr_auCur','kr_auFold','kr_auRay','kr_auGap']],sky:['Moon, clouds, stars',['kr_auMoon','kr_auCld','kr_auStars','kr_auStar','kr_auSky','kr_auSym']],horizon:['Land and water',['kr_auHz']]},
 chart:{data:['What the points do',['kr_chRel','kr_chN','kr_chCorr']],axes:['Axes, grid, spread',['kr_chAxes','kr_chBand']],markers:['Markers, joining lines',['kr_chDot','kr_chCon']],backdrop:['Colour field',['kr_chField']],words:['Words and font',['kr_chWords','kr_chLab','kr_chType']]},
 diagram:{nodes:['Shape and number',['kr_dgNode','kr_dgHatch','kr_dgNodes']],connections:['Lines and arrowheads',['kr_dgArr','kr_dgN','kr_dgBend']],layout:['Arrangement, direction',['kr_dgLay','kr_dgLanes','kr_dgDir']],words:['Words and font',['kr_dgWords','kr_dgAnn']]},
 formula:{shape:['The shape and its equation',['mshape']],layers:['How the shape repeats',['mrepeat','lay','disp']],drawing:['Lines, dots or fills',['mlook','dom','mapp','msamp','mvar']],framing:['Size and position',['frm']],rest:['',['.fmSys','eq','.fmAdapt','mrep','mscale']]},
 glyphs:{characters:['Writing systems and symbols',['ws','sym','mix','gpick','gcase']],layout:['Pattern, empty space, grid',['arr','dist','gmove','ggrid','gdir','gput']],silhouette:['The shape that holds it',['out','ggiant','gedge']],type:['Font, size, spacing',['font','size','gspc','gvar','grot','gbig']]},
 contours:{terrain:['The land',['kr_ctLand','kr_ctTer']],peaks:['Landforms you place',['kr_ctSrcR']],water:['Sea, rivers, lakes',['kr_ctSea','kr_ctWat']],lines:['Contour lines and shading',['kr_ctLv','kr_ctW','kr_ctRel','kr_ctSh']],map:['Labels, trails, frame',['kr_ctLab','kr_ctTr','kr_ctFurn']]}};
/* names say what changes, in each medium's own words */
const SMN={score:{notation:'Notation',arrangement:'Arrangement',rhythm:'Rhythm',drawing:'Drawing'},
 burst:{pattern:'Pattern',sources:'Sources',cells:'Cells',tone:'Tone'},
 city:{architecture:'Architecture',streets:'Streets',skyline:'Skyline',camera:'Camera',drawing:'Drawing'},
 flow:{current:'Current',forces:'Whirls & pulls',paths:'Paths',lines:'Lines'},
 aurora:{lights:'Lights',sky:'Sky',horizon:'Horizon'},
 chart:{data:'Data',axes:'Axes',markers:'Markers',backdrop:'Backdrop',words:'Words'},
 diagram:{nodes:'Nodes',connections:'Connections',layout:'Layout',words:'Words'},
 formula:{shape:'Shape & equation',layers:'Layers',drawing:'Drawing',framing:'Framing'},glyphs:{characters:'Characters',layout:'Layout',silhouette:'Silhouette',type:'Typography'},contours:{terrain:'Terrain',peaks:'Peaks & valleys',water:'Water',lines:'Lines & shading',map:'Map details'}};
/* two sections the editor does not list: Formula's exact settings, and the accent colour, which it shows under Colour (accents() in editor/shell.js) */
const SM_ACC={score:['svacc'],contours:['kr_ctAcc'],city:['kr_cyTone','kr_cyAcc'],flow:['kr_flAcc'],aurora:['kr_auAcc'],chart:['kr_chAcc'],diagram:['kr_dgAcc']};
const WS_SEC={};for(const k in SMG)WS_SEC[k]=[...Object.entries(SMG[k]).map(([id,[,r]])=>[id,SMN[k][id]||'Exact settings','box','marks',r]),...(SM_ACC[k]?[['accent','Accent colour','box','marks',SM_ACC[k]]]:[])];
/* a property that sat in a mixed row goes to the row it belongs with: [row it was in, its label, new row, first or last] */
const WS_MOVE=[['svdist','Density','svsize'],['bscr','Cells across','bsize'],['kr_dgAnn','Size','kr_dgNodes'],['kr_dgAnn','Guide lines','kr_dgLay'],['kr_dgAnn','Measuring lines','kr_dgLay'],
 ['kr_dgSz','Nodes','kr_dgNode'],['kr_dgSz','Arrowheads','kr_dgArr'],['kr_dgSz','Line weight','kr_dgArr'],['kr_dgSz','Words','kr_dgAnn'],
 ['kr_cyProp','Overall height','kr_cySky'],/* v161: how close the city is belongs with the camera, how wide the light is with the curtains */['kr_cyBlock','Scale','kr_cyView'],['kr_auRay','Curtain width','kr_auCur'],['kr_ctRel','Water','kr_ctSea']];
/* names that say what changes in the picture. Row id or 'row/label' */
const WS_NAME={'kr_dgAnn/Typeface':'Font','kr_chType/Typeface':'Font','kr_chType/Text size':'Size of the words','svline/Weight':'Line weight',gvar:'Size variety',gput:'Places',out:'Form',arr:'Pattern',dist:'Empty space and detail',ggrid:'Grid',grot:'Rotation of each letter',gdir:'Direction of the lines',gpick:'Which letter goes where',
 svscf:'Lines behind the notes',svaln:'How notes sit on the lines',svbal:'Notes and shapes',svacc:'Notes in the accent colour',svform:'Form',svarr:'Arrangement',svmot:'Motifs and focal marks',svdist:'Empty space and density','svdist/Phrasing':'Rhythm',
 kr_ctTer:'Relief of the land',kr_ctSrcR:'Peaks and valleys',kr_ctLv:'Contour lines','kr_ctSrcR/Background land':'Land around them',kr_ctAcc:'Labels in the accent colour',kr_ctTr:'Summits and trails',
 kr_cyWorld:'City or miniature',kr_cyArr:'Position in the frame',kr_cyPut:'Placed by you',kr_cySky:'Building heights',kr_cyProg:'Where the tall ones stand',kr_cyDen:'Built-up area',kr_cyMass:'Buildings per block',kr_cyRep:'Drawn as',kr_cyTone:'Colour by',kr_cyAcc:'Buildings in the accent colour',
 'kr_cyProg/Order':'How strictly','kr_cyProg/Emphasis':'Extra height at the peak',
 kr_chRel:'What the points do',kr_chCorr:'How far they stray',kr_chN:'How many',kr_chBand:'Spread around the line',kr_chAcc:'Points in the accent colour',kr_chCon:'Joined by',
 dom:'How much is drawn',disp:'Wobble',frm:'How close, and where',lay:'How many layers',mrep:'Drawn as',mscale:'Thickness and dot size',mapp:'Finish',msamp:'Precision',mvar:'Changes along the way',
 bscr:'Grid of cells',bpat:'Pattern',bsrc:'Sources',bform:'Form',bdist:'Which cells are drawn',bmod:'Brightness shown by',brng:'From light to dark',bmix:'Mixing shapes',bprop:'Stretch',bori:'Which way cells face',
 'bdist/Intensity cutoff':'Leave out faint cells','bdist/Midtone response':'Midtones','bdist/Response curve':'Curve','bpl/Misregistration':'Out of line','bpl/Screen angle between plates':'Angle between plates',
 kr_flField:'Current',kr_flSrc:'Placed by you',kr_flSeed:'Where paths begin',kr_flConv:'Merging',kr_flAcc:'Paths in the accent colour',kr_flAnn:'Numbers',kr_flGrid:'Grid behind',
 kr_dgLay:'Arrangement',kr_dgNodes:'Nodes',kr_dgN:'How many connections',kr_dgArr:'Shape of connections',kr_dgBend:'Bend',kr_dgNode:'Nodes',kr_dgAcc:'Nodes in the accent colour',kr_dgHatch:'Hatching',kr_dgAnn:'Lettering',
 'kr_dgAnn/Size':'Size of everything','kr_dgSz/Words':'Size of the words','kr_dgN/Connections':'How many connections','kr_flField/Turbulence':'Turbulence strength',kr_flSp:'Space between paths','kr_flSp/Spacing':'Space between paths','kr_auRay/Curtain width':'Width of every curtain','kr_chRel/Trend':'Direction','kr_dgSz/Nodes':'Node size','kr_dgSz/Arrowheads':'Arrowhead size'};
/* the editor's own names (12-27) */
Object.assign(WS_NAME,{kr_chType:'Font',svsize:'How big, how full',svdist:'Empty space and rhythm','svsize/Variation':'Size variety',bscr:'Grid',bsize:'How big, how many',kr_dgNodes:'Nodes: how many, how big',kr_dgNode:'Node shape',kr_dgArr:'Lines and arrowheads',lay:'From the first layer to the last',frm:'Size, position and rotation',out:'Shape',ggiant:'Giant letter',gedge:'Edge',gbig:'Emphasis characters',arr:'Pattern',dist:'Empty space',kr_ctTer:'Scale and ruggedness',kr_ctTr:'Summits and trails',kr_ctFurn:'Frame and compass',mlook:'Drawn as',disp:'Wobble',mvar:'Changes along the line',kr_auStar:'Star shape',kr_auStars:'Stars',kr_cyView:'View'});
/* rows with a lot inside open on demand, everything else is always in view */
const WS_FOLD=new Set(['ws','sym','gput','svnot','svabs','svapp','kr_ctSrcR','kr_cyPut','kr_auCur','kr_auMoon','kr_auCld','kr_auSym','kr_flSrc','msamp','mvar','bsrc','bform','bpl','ways','map','hl','fill']);
const WS_MULTI=['scripts','marks','svNot','svAbs','bxShape','kr_ctSh_ctSh','kr_ctFurn_ctFurn','kr_cyForms_cyShape','kr_cyRep_cyRep','kr_auSym_auSym','kr_auSky_auSky','svPoolN','svPoolA','kr_cyDet_cyLife'];

/* settings whose controls don't carry their key: row > keys (used by a section's Randomize) */
const WS_KEYS={kr_ctLv:['ctLv'],kr_ctW:['ctW'],ws:['scripts'],sym:['scripts'],mix:['mix'],kr_cyView:['cyRot','cyElev','cell'],kr_cyLife:['cyDet','cyGreen'],kr_cyWin:['cyDet'],kr_cyRoof:['cyDet'],kr_cyDraw:['cyHang'],mshape:['fmSys','fmP','fmFrame'],mrepeat:['fmEv','fmCopies','fmL','fmTurn','fmShrink','fmDisp'],mlook:['fmM','fmFrame'],eq:['fmP','fmEv'],dom:['fmD'],frm:['fmFrame'],lay:['fmCopies','fmL','fmEv'],mrep:['fmM'],mscale:['fmM'],mapp:['fmM'],msamp:['fmM'],mvar:['fmM'],disp:['fmDisp'],bpat:['bxPat','bxSrc'],bori:['bxOri','bxRot'],font:['gFont','gFonts','font'],arr:['field'],out:['mask'],dist:['sparsity','scale','warp'],size:['cell'],svscf:['svScf','svSP']};
/* trial of the shared control model: one name for one idea, in every medium */
Object.assign(WS_NAME,{svacc:'Accent colour',kr_ctAcc:'Accent colour',kr_cyAcc:'Accent colour',kr_flAcc:'Accent colour',kr_auAcc:'Accent colour',kr_chAcc:'Accent colour',kr_dgAcc:'Accent colour',
 'kr_cyArr/Negative space':'Empty space',kr_cyPut:'Add to the city',kr_flSrc:'Add a whirl or pull',gput:'Add to the layout',bsrc:'Sources',kr_auGap:'Empty space',kr_cyArr:'Position in the frame',kr_flSp:'Empty space','kr_flSp/Spacing':'Empty space','kr_flSp/Space between paths':'Empty space'});

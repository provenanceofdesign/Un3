 /* ---- Architecture (ar_core.js). Building = what it is, Size = its real bays and floors, Inside = opened up, Time = when, then how it is drawn and seen ---- */
 if(typeof AR!=='undefined'){const arS=k=>({get:()=>AR.size(k),hide:()=>!AR.has(AR.KEY[k])&&!(k==='arH'&&AR.grid()),auto:1,lim:()=>AR.lim(k)}),arN=(a,b)=>v=>Math.round(v)+' '+(Math.round(v)===1?a:b),arW=f=>({...arS('arW'),hide:()=>!AR.has('nx')||(AR.timber()||!['basilica','arena'].includes(AR.v('arF'))?0:AR.v('arF'))!==f}),deg=v=>Math.round(v)+'°',fresh=k=>v=>{S[k]=v;AR.fresh()},still=()=>+AR.v('arSl')<4;
  K6.push('arch');
  LAYOUT.arch=[
   {id:'arW',n:'Wide',q:'How many bays along the front?',hide:()=>arW(0).hide(),ctl:[T('arW','Wide',2,24,1,arN('bay','bays'),{...arW(0),set:v=>{AR.pin();S.arW=v}})]},
   {id:'arLong',n:'Long',q:'How many bays from the door to the altar?',hide:()=>arW('basilica').hide(),ctl:[T('arW','Long',2,24,1,arN('bay','bays'),arW('basilica'))]},
   {id:'arArch',n:'Arches around',q:'How many arches go round it?',hide:()=>arW('arena').hide(),ctl:[T('arW','Arches around',12,80,1,arN('arch','arches'),arW('arena'))]},
   {id:'arD',n:'Deep',q:'How many bays deep?',ctl:[T('arD','Deep',2,24,1,arN('bay','bays'),arS('arD'))]},
   {id:'arN',n:'Floors',q:'How many floors?',ctl:[T('arN','Floors',1,24,1,v=>AR.grid()?arN('floor','floors')(v):arN('tier','tiers')(v),arS('arN'))]},
   {id:'arH',n:'Height of a floor',q:'How tall is each floor?',ctl:[T('arH','Height of a floor',2.6,6,.1,v=>(+v).toFixed(1)+' m',arS('arH'))]},
   {id:'arB',n:'Basements',q:'How far down does it go?',ctl:[T('arB','Basements',0,6,1,v=>v?arN('basement','basements')(v):'None',{hide:()=>!AR.digs()})],why:()=>+S.arB>0?'The ground is cut away to show them, so the surroundings step aside.':''},
   {id:'arCam',n:'Turn and height',q:'From where do you look?',ctl:[T('arAz','Turn',-180,180,.5,deg,{nodice:1}),T('arEl','Camera height',0,90,.5,deg,{nodice:1}),T('arLens','Perspective',0,60,2,v=>v?deg(v):'None',{nodice:1})]},
   {id:'arFrame',n:'Place in the frame',q:'How close, and where?',ctl:[T('arZoom','Size in the frame',.5,3,.02,v=>(+v).toFixed(2)+'×',{nodice:1}),T('arPx','Across',-.6,.6,.01,v=>(+v).toFixed(2),{nodice:1}),T('arPy','Centre height',-.6,.6,.01,v=>(+v).toFixed(2),{nodice:1})]},
   {id:'arLight',n:'Sun',q:'Where does the light come from?',hide:()=>AR.v('arSt')==='blueprint',ctl:[T('arSun','Direction of the sun',-180,180,2,deg),T('arSunH','Time of day',0,1,.02,v=>{const m=Math.round((6.9+4.6*v)*12)*5;return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')})]}];
  MARKS.arch=[
   {id:'arTrad',n:'Tradition',q:'Who built it?',ctl:[C('arT',null,AR.TR,{get:()=>AR.trad(),set:k=>{if(AR.oneWay()&&!(AR.v('arF')==='basilica'&&(k==='gothic'||k==='roman')))S.arF='bar';fresh('arT')(k)}})]},
   {id:'arForm',n:'Shape',q:'What shape is it?',hide:()=>AR.timber(),ctl:[C('arF',null,AR.FR,{set:fresh('arF')})]},
   {id:'arPlace',n:'Around it',q:'Where does it stand?',hide:()=>+S.arB>0&&AR.digs()||AR.oneWay()&&AR.v('arF')==='bridge',ctl:[C('arEnv',null,AR.ENVN)]},
   {id:'arYard',n:'Courtyard wall',q:'Is there a wall around it?',hide:()=>!AR.timber()||AR.v('arT')==='japan',ctl:[C('arY',null,ONOFF)]},
   {id:'arSlice',n:'Slice it open',q:'Cut a piece out to see inside',hide:()=>!AR.sliceable(),ctl:[T('arSl','Opening',0,170,5,v=>v<5?'Closed':deg(v)),T('arSlA','Which side',-180,180,5,deg,{dis:()=>still()?'Open it first.':''}),T('arSlD','Depth of the cut',.06,.94,.02,pct,{dis:()=>still()?'Open it first.':''})]},
   {id:'arApart',n:'Lift the floors apart',q:'How far apart are the floors?',ctl:[T('arPull','Lift the floors apart',0,8,.25,v=>v?(+v).toFixed(1)+' m':'Together')]},
   {id:'arWhen',n:'Time',q:'Being built, finished, or falling down?',ctl:[T('arTime','Time',-1,1,.01,v=>AR.age(+v),{nodice:1})]},
   {id:'arStyle',n:'Drawn as',q:'How is it drawn?',ctl:[C('arSt',null,{model:'Paper model',watercolour:'Watercolour',blueprint:'Blueprint'})]},
   {id:'arLine',n:'Line weight',q:'How heavy are the lines?',hide:()=>AR.v('arSt')==='model',ctl:[T('arLw','Line weight',.4,2.4,.05,v=>(+v).toFixed(2)+'×')]}];
  /* a row with nothing left to set is put away, not left empty */for(const r of[...LAYOUT.arch,...MARKS.arch])if(!r.hide&&r.ctl.every(c=>c.hide))r.hide=()=>r.ctl.every(c=>c.hide());
  setTimeout(()=>{try{Object.assign(NM,{arT:'Tradition',arF:'Shape',arW:'Wide',arD:'Deep',arN:'Floors',arB:'Basements',arH:'Floor height',arY:'Courtyard wall',arEnv:'Around it',arSt:'Drawn as',arLw:'Line weight',arAz:'Turn',arEl:'Camera height',arLens:'Perspective',arZoom:'Size in the frame',arPx:'Across',arPy:'Centre height',arSun:'Sun',arSunH:'Time of day',arSl:'Slice',arSlA:'Side of the slice',arSlD:'Depth of the slice',arPull:'Floors apart',arTime:'Time'})}catch(_){}},0)}

/* ===== Six mediums foundation pass (Rin 4:44 PM + 5:05 PM, 12-12): Flow, Diagram, Chart, City, Aurora, Contours.
   Same collapsed-row kit as Formula/Burst. Marks = how it is drawn; Composition = how it comes together.
   Every new key defaults to today's look (render changes RVER-gated where a default could differ). ===== */
(()=>{const B=document.body,{mk,grp,chipset,tuner,mount,refreshRows}=UWR,K6=['flow','diagram','chart','city','aurora','contours'];
 const NEW={flField:'waves',flSeed:'even',flConv:0,flW:null,flLen:null,flTaper:'ends',flEnds:'none',flGrid:'on',
  dgLay:'lanes',dgNodes:9,dgDir:'up',dgNode:'dots',chRel:'',chClu:3,chAxes:'log',chGrid:'on',cyProp:0,auCur:'0',auHz:0,auRef:'off',auW:1,ctLv:null,ctW:null};
 for(const k in NEW){if(!KEEP.includes(k))KEEP.push(k);DV[k]=NEW[k]}
 const NAMES={flField:'Field',flSeed:'Seeding',flConv:'Path overlap',flW:'Line weight',flLen:'Path length',flTaper:'Taper',flEnds:'Ends',flGrid:'Chart grid',dgLay:'Arrangement',dgNodes:'Nodes',dgDir:'Direction',dgNode:'Node style',chRel:'Relationship',chClu:'Clusters',chAxes:'Axes',chGrid:'Grid',cyProp:'Proportions',auCur:'Curtains',auHz:'Horizon height',auRef:'Reflection',auW:'Curtain width',ctLv:'Contour interval',ctW:'Line weight'};
 setTimeout(()=>{try{Object.assign(NM,NAMES)}catch(_){}},0);
 const STRUCT=new Set(['dgLay','dgNodes','dgN','dgDir']),FORM=new Set(['marks','cyProp']);
 const val=k=>S[k]==null?(k in DV?DV[k]:undefined):S[k],pct=q=>Math.round(q*100)+'%',on6=()=>K6.includes(S.kind);
 const commit=(k,ms,soft)=>{S.preset='';if(S.kind==='diagram'&&STRUCT.has(k))S.rver=RVER;if(S.kind==='city'&&FORM.has(k))S.rver=RVER;if(S.kind==='contours'&&k==='marks')S.rver=RVER;try{save()}catch(_){}req();try{recordSoon(ms==null?400:ms)}catch(_){}if(!soft)refresh();else if(!commit._r)commit._r=requestAnimationFrame(()=>{commit._r=0;refresh()})};
 /* control specs: C chips, T ruler, G multi-select (array key), O on/off of one item in an array key */
 const C=(k,l,o,x)=>({t:'c',k,l,o,...(x||{})}),T=(k,l,mn,mx,st,f,x)=>({t:'t',k,l,mn,mx,st,f,...(x||{})}),G=(k,l,o,x)=>({t:'g',k,l,o,...(x||{})}),O=(k,item,l,x)=>({t:'o',k,item,l,...(x||{})});
 const ONOFF={on:'On',off:'Off'},num=v=>String(Math.round(v));
 const getv=c=>c.get?c.get():val(c.k),setv=(c,v)=>{if(c.set)c.set(v);else S[c.k]=v};
 const tagOf=c=>{if(c.tag)return c.tag();const v=getv(c);if(c.t==='c'){const o=opts(c);return o[v]!=null?o[v]:String(v)}if(c.t==='t')return c.f(+v);if(c.t==='g'){const oo=opts(c),L=(Array.isArray(v)?v:[]).map(q=>oo[q]).filter(Boolean);return L.length?L.join(', '):'None'}if(c.t==='o')return(Array.isArray(v)?v:[]).includes(c.item)?c.l+' on':c.l+' off';return''};
 const LAYOUT={},MARKS={},opts=c=>typeof c.o==='function'?c.o():c.o;
 /* ---- Flow: Field = which direction; Seeding = where paths start; Path length = how far; Spacing = how close; Path overlap = may paths merge ---- */
 LAYOUT.flow=[
  {id:'flField',n:'Field',q:'Which direction do the paths follow?',ctl:[C('flField',null,{waves:'Waves',vortex:'Vortex',converge:'Converge',diverge:'Diverge',turb:'Turbulence'}),T('scale','Field scale',.6,8,.1,v=>v.toFixed(1)),T('warp','Turbulence',0,2,.02,v=>Math.round(v*50)+'%')]},
  {id:'flSeed',n:'Seeding',q:'Where do paths begin?',ctl:[C('flSeed',null,{even:'Even',random:'Random',edge:'From an edge'})]},
  {id:'flLen',n:'Path length',q:'How far does each path travel?',ctl:[T('flLen','Path length',.05,1,.01,v=>v>=1?'Full':pct(v),{auto:1,get:()=>S.flLen==null?1:+S.flLen,set:v=>{S.flLen=v>=1?null:v}})]},
  {id:'flSp',n:'Spacing',q:'How closely do paths start and run?',ctl:[T('sparsity','Spacing',0,.8,.01,v=>v<.15?'Tight':v>.6?'Open':pct(v))]},
  {id:'flConv',n:'Path overlap',q:'May paths merge into each other?',ctl:[T('flConv','Path overlap',0,1,.01,v=>v<=0?'Keep apart':v>=1?'Allow merging':pct(v))]}];
 MARKS.flow=[
  {id:'flW',n:'Line weight',q:'How heavy is each path?',ctl:[T('flW','Line weight',.2,4,.05,v=>v.toFixed(2)+'×',{auto:1,get:()=>S.flW==null?+(.7+(+S.cell||12)/30).toFixed(2):+S.flW})]},
  {id:'flTaper',n:'Taper',q:'How does the width change along a path?',ctl:[C('flTaper',null,{ends:'Both ends',none:'None',tip:'Toward the tip'})]},
  {id:'flEnds',n:'Ends',q:'How do paths begin and end?',ctl:[C('flEnds',null,{none:'None',arrows:'Arrows',dots:'Dots'})]},
  {id:'flAnn',n:'Annotation',q:'What sits on the grid?',ctl:[C('marks',null,{numbers:'Numbers',plain:'Plain'},{get:()=>S.marks==='plain'?'plain':'numbers'})]},
  {id:'flGrid',n:'Chart grid',q:'Is there a grid behind the paths?',ctl:[C('flGrid',null,ONOFF),T('cell','Grid size',5,64,1,v=>Math.round(v)+'px',{set:v=>{if(S.flW==null)S.flW=+(.7+(+S.cell||12)/30).toFixed(2);S.cell=v}})]}];
 /* ---- Diagram: structure (Arrangement, Nodes, Connections, Direction) never depends on appearance ---- */
 const lanes=()=>(S.dgLay||'lanes')==='lanes';
 LAYOUT.diagram=[
  {id:'dgLay',n:'Arrangement',q:'How are things laid out?',ctl:[C('dgLay',null,{lanes:'Lanes',radial:'Radial',tree:'Tree',network:'Network'})]},
  {id:'dgNodes',n:'Nodes',q:'How many things are related?',hide:lanes,ctl:[T('dgNodes','Nodes',3,24,1,num)]},
  {id:'dgN',n:'Connections',q:'How many connections are there?',hide:()=>S.dgLay==='tree',ctl:[T('dgN','Connections',0,40,1,v=>v?num(v):'None')]},
  {id:'dgDir',n:'Direction',q:'Which way do connections point?',hide:lanes,ctl:[C('dgDir',null,{forward:'Forward',up:'Upward',mixed:'Mixed',cycles:'Cycles'})]},
  {id:'dgBend',n:'Bend',q:'How much do connections curve?',ctl:[T('warp','Bend',0,2,.02,v=>Math.round(v*50)+'%')]}];
 MARKS.diagram=[
  {id:'dgArr',n:'Connection style',q:'How is each connection drawn?',ctl:[C('dgArr',null,()=>DGARR,{get:()=>S.dgArr||(S.marks==='loops'?'loop':'curve')}),C('dgHead','Arrowheads',()=>DGHEAD)]},
  {id:'dgNode',n:'Nodes',q:'How is each thing shown?',hide:lanes,ctl:[C('dgNode',null,{dots:'Dots',boxes:'Boxes',labels:'Labels only'})]},
  {id:'dgHatch',n:'Hatching',q:'How are areas filled?',ctl:[C('dgHatch',null,()=>DGHATCH),T('scale','Hatch spacing',.6,8,.1,v=>v.toFixed(1))]},
  {id:'dgAnn',n:'Annotation',q:'How do the words and guides look?',ctl:[C('chType','Typeface',()=>Object.fromEntries(Object.entries(CHTYPE).map(([k,v])=>[k,v.n])),{get:()=>S.chType||'grotesk'}),C('chWt','Weight',()=>CHWT),C('chCase','Case',()=>CHCASE),T('dgGuide','Guide lines',0,7,1,v=>v?num(v):'None'),C('dgDim','Measuring lines',()=>DGDIM),T('cell','Size',5,64,1,v=>Math.round(v)+'px')]},
  {id:'dgWords',n:'Words',q:'Which words appear?',words:['lex','newWords','dgSide','dgBot'],ctl:[]}];
 /* ---- Chart: creative relationships, never a spreadsheet ---- */
 const rel=()=>S.chRel||(S.chTrend==='scatter'?'scatter':'trend');
 LAYOUT.chart=[
  {id:'chRel',n:'Relationship',q:'How do the points relate?',ctl:[C('chRel',null,{trend:'Trend',clusters:'Clusters',scatter:'Scatter',cycle:'Cycle'},{get:rel,set:k=>{S.chRel=k;if(k==='scatter')S.chTrend='scatter';else if(S.chTrend==='scatter')S.chTrend='down'}}),
   C('chTrend','Trend',{down:'Falling',up:'Rising',arc:'Hill'},{hide:()=>rel()!=='trend'}),T('chClu','Clusters',1,6,1,num,{hide:()=>rel()!=='clusters'})]},
  {id:'chCorr',n:'Correlation',q:'How tightly do points follow it?',ctl:[T('warp','Correlation',0,2,.02,v=>v<.3?'Tight':v>1.4?'Loose':Math.round(v*50)+'%'),T('scale','Spread',.6,8,.1,v=>v.toFixed(1))]},
  {id:'chN',n:'Points',q:'How many points?',ctl:[T('chN','Points',0,30,1,v=>v?num(v):'None')]},
  {id:'chAxes',n:'Axes',q:'How is the chart measured?',ctl:[C('chAxes',null,{log:'Logarithmic',linear:'Linear',hidden:'Hidden'}),C('chGrid','Grid',ONOFF)]}];
 MARKS.chart=[
  {id:'chDot',n:'Markers',q:'How is each point marked?',ctl:[C('chDot',null,()=>({...CHDOT,none:'None'}))]},
  {id:'chField',n:'Colour field',q:'What colour sits behind the points?',ctl:[C('chField',null,()=>({...CHFIELD,none:'None'})),T('sparsity','Field amount',0,.8,.01,v=>pct(1-v),{get:()=>+S.sparsity,set:v=>{S.sparsity=v}})]},
  {id:'chGrain',n:'Grain',q:'How rough is the colour?',ctl:[T('chGrain','Grain',0,1,.01,v=>v?pct(v):'Smooth')]},
  {id:'chLab',n:'Labels',q:'What names the points?',ctl:[C('chLab',null,()=>CHLAB),T('cell','Size',5,64,1,v=>Math.round(v)+'px')]},
  {id:'chType',n:'Typeface',q:'How do the words look?',ctl:[C('chType',null,()=>Object.fromEntries(Object.entries(CHTYPE).map(([k,v])=>[k,v.n])),{get:()=>S.chType||'mono'}),C('chWt','Weight',()=>CHWT),C('chCase','Case',()=>CHCASE)]},
  {id:'chWords',n:'Words',q:'Which words appear?',words:['lex','chNames','chXT','chYT','chXlo','chXhi','chYlo','chYhi'],ctl:[]}];
 /* ---- City: the building (Marks) vs the city (Composition) ---- */
 const town=()=>(S.cyLay||'grid')!=='abstract';
 MARKS.city=[
  {id:'cyForm',n:'Building form',q:'What kind of buildings?',ctl:[C('marks',null,{blocks:'Blocks',towers:'Towers',slabs:'Slabs'},{get:()=>['towers','slabs'].includes(S.marks)?S.marks:'blocks'})]},
  {id:'cyProp',n:'Proportions',q:'Slender or broad?',hide:()=>!town(),ctl:[T('cyProp','Proportions',-1,1,.05,v=>Math.abs(v)<.03?'As built':v<0?'Slender '+pct(-v):'Broad '+pct(v))]},
  {id:'cyWin',n:'Windows',q:'Do buildings have windows?',ctl:[O('cyDet','windows','Windows',{nokey:1,tag:()=>has('windows')?'On':'Off'})]},
  {id:'cyRoof',n:'Rooftops',q:'Is there anything on the roofs?',ctl:[O('cyDet','roofs','Rooftops',{nokey:1,tag:()=>has('roofs')?'On':'Off'})]}];
 const has=q=>(Array.isArray(S.cyDet)?S.cyDet:DV.cyDet).includes(q);
 LAYOUT.city=[
  {id:'cySky',n:'Height distribution',q:'Where do buildings rise?',ctl:[C('cySky',null,()=>CYSKY)]},
  {id:'cyDen',n:'Density',q:'How built-up is it?',ctl:[T('sparsity','Density',0,.8,.01,v=>pct(1-v)+' built',{get:()=>+S.sparsity,set:v=>{S.sparsity=v}})]},
  {id:'cyLay',n:'Street layout',q:'How are the streets arranged?',ctl:[C('cyLay',null,{grid:'Grid',irregular:'Offset',river:'River',island:'Island',abstract:'Abstract field'}),T('scale','Height noise',.6,8,.1,v=>v.toFixed(1),{hide:town}),T('warp','Distortion',0,2,.02,v=>Math.round(v*50)+'%',{hide:town}),T('scale','Building detail',.6,8,.1,v=>v.toFixed(1),{hide:()=>!town()}),T('warp','Height ripple',0,2,.02,v=>v?Math.round(v*50)+'%':'None',{hide:()=>!town()})]},
  {id:'cyBlock',n:'Block size',q:'How big is each block?',hide:()=>!town(),ctl:[T('cyBlock','Block size',1,14,1,num),T('cell','Scale',5,64,1,v=>Math.round(v)+'px')]},
  {id:'cyLife',n:'Street life',q:'What fills the streets?',hide:()=>!town(),ctl:[G('cyDet',null,{trees:'Trees',cars:'Cars',lines:'Road lines'},{fm:1}),T('cyGreen','Greenery',0,1,.01,pct)]}];
 /* ---- Aurora: the light (Marks) vs the sky (Composition) ---- */
 MARKS.aurora=[
  {id:'auRay',n:'Ray height',q:'How tall is the light?',ctl:[T('auRay','Ray height',.2,3,.05,v=>v.toFixed(1)+'×')]},
  {id:'auStr',n:'Shimmer',q:'How streaky is the light?',ctl:[T('auStr','Shimmer',0,1,.01,pct)]},
  {id:'auW',n:'Curtain width',q:'How far does each curtain stretch?',ctl:[T('auW','Curtain width',.4,3,.05,v=>v.toFixed(2)+'×')]}];
 LAYOUT.aurora=[
  {id:'auCur',n:'Curtains',q:'How many curtains of light?',ctl:[C('auCur',null,{0:'Auto',1:'1',2:'2',3:'3'},{get:()=>String(+S.auCur||0)}),T('sparsity','Fullness',0,.8,.01,v=>pct(1-v),{get:()=>+S.sparsity,set:v=>{S.sparsity=v}})],tagx:()=>+S.auCur?[]:[(1+Math.round((1-S.sparsity)*4))+' now'],why:()=>'Fullness sets how many curtains Auto draws, and how many stars.'},
  {id:'auFold',n:'Fold and sway',q:'How do the curtains bend?',ctl:[T('scale','Fold',.6,8,.1,v=>v.toFixed(1)),T('warp','Sway',0,2,.02,v=>Math.round(v*50)+'%')]},
  {id:'auGap',n:'Open sky',q:'How much sky between the light?',ctl:[T('auGap','Open sky',0,1,.01,pct)]},
  {id:'auHz',n:'Horizon',q:'Where does the sky end?',ctl:[T('auHz','Horizon height',0,.5,.01,v=>v<=0?'None':pct(v)),C('auRef','Reflection',ONOFF,{off:()=>!(+S.auHz>0)})],why:()=>+S.auHz>0?'':'Reflection needs a horizon.'},
  {id:'auSky',n:'Sky',q:'What else is in the night sky?',ctl:[G('auSky',null,()=>AUSKY),T('auStars','Stars',0,1,.01,v=>v?pct(v):'None')]}];
 /* ---- Contours: interval, weight and labels redraw the same terrain; only Terrain scale × Ruggedness (or the seed) regenerates it ---- */
 const lvNow=()=>S.ctLv!=null?Math.round(+S.ctLv):4+Math.round((1-S.sparsity)*11);
 LAYOUT.contours=[
  {id:'ctTer',n:'Terrain',q:'What does the land look like?',ctl:[T('scale','Terrain scale',.6,8,.1,v=>v.toFixed(1)),T('warp','Ruggedness',0,2,.02,v=>Math.round(v*50)+'%')]},
  {id:'ctLv',n:'Contour interval',q:'How many lines across the rise?',ctl:[T('ctLv','Contour lines',2,30,1,num,{auto:1,get:lvNow})]}];
 MARKS.contours=[
  {id:'ctLab',n:'Labels',q:'What is written on the map?',ctl:[C('marks',null,{map:'Map labels',digits:'Elevation numbers',letters:'Letters',none:'None'},{get:()=>S.marks==='ones'?'digits':(S.marks||'digits')}),T('sparsity','Label density',0,.8,.01,v=>pct(1-v),{hide:()=>S.marks==='none',get:()=>+S.sparsity,set:v=>{if(S.ctLv==null)S.ctLv=lvNow();S.sparsity=v}}),T('cell','Label size',5,64,1,v=>Math.round(v)+'px',{hide:()=>S.marks==='none',set:v=>{if(S.ctW==null)S.ctW=+(.6+(+S.cell||12)/22).toFixed(2);S.cell=v}})]},
  {id:'ctW',n:'Line weight',q:'How heavy are the contour lines?',ctl:[T('ctW','Line weight',.3,3,.05,v=>v.toFixed(2)+'×',{auto:1,get:()=>S.ctW==null?+(.6+(+S.cell||12)/22).toFixed(2):+S.ctW})]},
  {id:'ctSh',n:'Shading',q:'Which areas are filled in?',ctl:[G('ctSh',null,()=>CTSH),T('ctPatch','Patches',0,1,.01,v=>v?pct(v):'None')]},
  {id:'ctTr',n:'Trails',q:'Any routes across the land?',ctl:[T('ctTr','Trails',0,10,1,v=>v?num(v):'None')]}];
 /* ---- build rows ---- */
  function build(row){return b=>{const ctrls=[];let G0=null;for(const c of row.ctl){const Gx=c.l||!G0?grp(b,c.t==='t'?null:c.l):G0;G0=Gx;let api;
   if(c.t==='c'){const o=opts(c);api=chipset(Gx,c.k,o,{get:()=>String(getv(c)),set:k=>setv(c,k),commit:()=>commit(c.k,0),off:k=>c.off?c.off(k):false});if(c.fm){delete api.box.dataset.key;api.box.dataset.fmkey=c.k;const r0=api.refresh;api.refresh=()=>{r0();api.box.dataset.val=String(getv(c))}}else api.box.dataset.key=c.k;if(c.k.length>2&&!document.getElementById(c.k)&&!['marks','scale','warp','cell','sparsity'].includes(c.k))api.box.id='kr_'+c.k}
   else if(c.t==='t'){api=tuner(Gx,c.k,c.l,c.mn,c.mx,c.st,c.f,()=>+getv(c),v=>setv(c,v),(ms,soft)=>commit(c.k,ms,soft))}
   else if(c.t==='g'||c.t==='o'){const o=c.t==='o'?{off:'Off',on:'On'}:opts(c),box=mk('div','chips');if(c.fm){box.dataset.fmkey=c.k}else if(!c.nokey){box.dataset.key=c.k;if(c.t==='g'){box.id='kr_'+c.k+'_'+row.id;try{MULTI.add(box.id)}catch(_){}}}Gx.insertBefore(box,Gx.querySelector('.why'));const btn={};
    for(const k in o){const bt=mk('button','chip');bt.type='button';bt.dataset.k=k;bt.innerHTML=`<span>${esc(o[k])}</span>`;bt.onclick=e=>{e.stopPropagation();const L=(Array.isArray(val(c.k))?val(c.k):[]).slice();const item=c.t==='o'?c.item:k,i=L.indexOf(item);
      if(c.t==='o'){if(k==='on'&&i<0)L.push(item);if(k==='off'&&i>=0)L.splice(i,1)}else{if(i>=0)L.splice(i,1);else L.push(item)}S[c.k]=L;commit(c.k,0)};box.appendChild(bt);btn[k]=bt}
    api={box,refresh(){const L=Array.isArray(val(c.k))?val(c.k):[];if(c.fm)box.dataset.val=JSON.stringify(L);for(const k in btn)btn[k].setAttribute('aria-pressed',c.t==='o'?(k==='on')===L.includes(c.item):L.includes(k))}}}
   ctrls.push([c,api,Gx])}row._c=ctrls;if(row.words){row._wb=b}}}
 function up(row){return()=>{for(const [c,api,Gx] of row._c){const hid=!!(c.hide&&c.hide());if(c.t==='t'){api.L.hidden=hid;api.inp.hidden=hid;if(c.auto){if(S[c.k]==null)delete api.inp.dataset.key;else api.inp.dataset.key=c.k}if(!hid)api.refresh()}else{if(api.box)api.box.hidden=hid;if(!hid)api.refresh()}const w=Gx.querySelector('.why');if(w)w.textContent=row.why?row.why():''}
  if(row.words&&row._wb){for(const id of row.words){const e=document.getElementById(id),g=e&&e.closest('.grp');if(g&&g.parentNode!==row._wb)row._wb.appendChild(g)}}}}
 const open=new Set(JSON.parse(localStorage.getItem('glyphloom-krrows')||'[]')),ctx={open,saveOpen:()=>{try{localStorage.setItem('glyphloom-krrows',JSON.stringify([...open]))}catch(_){}},refresh:()=>refresh()};
 const pL=document.querySelector('.panel[data-panel="layout"]'),pM=document.querySelector('.panel[data-panel="marks"]'),MT={};
 const rowify=list=>list.map(r=>({id:'kr_'+r.id,n:r.n,q:r.q,hide:r.hide?(()=>r.hide()):null,tags:()=>r.words?['Word pack and your own words']:[...r.ctl.filter(c=>!(c.hide&&c.hide())).map(tagOf),...(r.tagx?r.tagx():[])],build:null,up:null,_r:r})).map(o=>{o.build=build(o._r);o.up=up(o._r);return o});
 for(const k of K6){MT[k]={L:mount(pL,'krWrap kr-'+k,rowify(LAYOUT[k]),ctx),M:mount(pM,'krWrap kr-'+k,rowify(MARKS[k]),ctx)}}
 function refresh(){if(!on6())return;const m=MT[S.kind];refreshRows(m.L.rows,S,open);refreshRows(m.M.rows,S,open)}
 window.__krRefresh=refresh;const soon=()=>{clearTimeout(refresh._t);refresh._t=setTimeout(refresh,50);clearTimeout(refresh._t2);refresh._t2=setTimeout(refresh,380)};
 new MutationObserver(soon).observe(B,{attributes:true,attributeFilter:['data-kind']});document.addEventListener('click',e=>{if(!e.target.closest||!e.target.closest('.krWrap'))soon()});
 [pL,pM].forEach(p=>new MutationObserver(()=>setTimeout(refresh,30)).observe(p,{attributes:true,attributeFilter:['hidden']}));setTimeout(refresh,300);setTimeout(refresh,1500);
 try{const _s=sync;sync=function(){const r=_s.apply(this,arguments);soon();return r}}catch(_){}
 /* Shuffle this tab: randomise this medium's own visible controls (same scope as the rows) */
 try{const _d=diceMod;diceMod=function(k,quiet){if(!on6()||(k!=='marks'&&k!=='layout'))return _d.apply(this,arguments);const R=Math.random,pick=a=>a[Math.floor(R()*a.length)],list=(k==='marks'?MARKS:LAYOUT)[S.kind];
   for(const r of list){if(r.hide&&r.hide())continue;for(const c of r.ctl){if(c.hide&&c.hide())continue;if(c.k==='cell')continue;
    if(c.t==='c'){const ks=Object.keys(opts(c)).filter(q=>!(c.off&&c.off(q)));setv(c,pick(ks))}
    else if(c.t==='t'){let v=c.mn+R()*(c.mx-c.mn);v=Math.round((v-c.mn)/c.st)*c.st+c.mn;setv(c,+v.toFixed(4))}
    else if(c.t==='g'){const all=Object.keys(opts(c)),keep=(Array.isArray(val(c.k))?val(c.k):[]).filter(q=>!all.includes(q)),pickd=all.filter(()=>R()<.45);S[c.k]=[...keep,...pickd]}
    else if(c.t==='o'){const L=(Array.isArray(val(c.k))?val(c.k):[]).filter(q=>q!==c.item);if(R()<.6)L.push(c.item);S[c.k]=L}}}
   if(S.kind==='diagram')S.rver=RVER;S.preset='';try{save()}catch(_){}sync();req();try{record()}catch(_){}refresh()}}catch(e){console.warn('kr dice',e)}
})();

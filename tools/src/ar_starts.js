/* Architecture starting points: ordinary settings, each with its own ground, view, light, colours and way of drawing, so no two look alike */
Object.assign(PRESETS,(()=>{const P=(n,o)=>({kind:'arch',n,sparks:0,bloom:0,...o});return{
 ar1:P('Cathedral rock',{arT:'gothic',arF:'basilica',arEnv:'cliff',palette:'ember',arLens:26,arEl:12,arAz:38,arW:7}),
 ar2:P('Terraces',{arT:'medit',arF:'terrace',arW:8,arD:7,arN:5,arEnv:'water',arSt:'watercolour',palette:'bauhaus_3',arAz:52}),
 ar3:P('Night tower',{arT:'deco',arF:'setback',arEnv:'street',palette:'ember_4',arLens:34,arEl:16,arAz:36,arN:16}),
 ar4:P('Hanok in pines',{arT:'hanok',arEnv:'wood',palette:'paper',arSt:'watercolour',arAz:38,arEl:38}),
 ar5:P('Garden palace',{arT:'classical',arF:'H',arW:11,arD:7,arN:2,arEnv:'garden',palette:'bauhaus',arEl:42}),
 ar6:P('Castle',{arT:'gothic',arF:'cluster',arEnv:'cliff',palette:'pastel_3',arLens:24,arEl:16,arAz:30}),
 ar7:P('Courtyard',{arT:'islamic',arF:'court',arW:9,arD:9,arN:2,arEnv:'square',palette:'pastel_2',arEl:52}),
 ar8:P('Twist',{arT:'parametric',arF:'twist',arEnv:'water',palette:'neon',arLens:36,arEl:8,arAz:30}),
 ar9:P('Ksar',{arT:'adobe',arF:'kasbah',arW:6,arD:6,arN:5,arEnv:'dunes',palette:'blueprint_2',arLens:30,arEl:13,arAz:34,arSunH:.24}),
 ar10:P('Capsules',{arT:'bauhaus',arF:'capsule',arEnv:'street',palette:'news_4',arAz:40,arEl:30}),
 ar11:P('Grand hall',{arT:'palace',arN:2,arY:'off',palette:'bauhaus_2',arEnv:'square',arLens:28,arEl:14,arAz:32,arZoom:1.3}),
 ar12:P('Open library',{arT:'classical',arF:'bar',arW:7,arD:5,arN:6,palette:'blueprint',arSl:100,arSlA:-45,arSlD:.62,arEl:28}),
 ar13:P('Floors apart',{arT:'bauhaus',arF:'pinwheel',arW:7,arD:7,arN:4,arPull:4.5,arSt:'blueprint',palette:'drafting'}),
 ar14:P('Below ground',{arT:'midcentury',arF:'bar',arW:6,arD:5,arN:3,arB:3,arSl:90,arSlA:-45,arSlD:.5,arSt:'watercolour',palette:'pastel_2',arEl:26}),
 ar15:P('Half built',{arT:'brutal',arF:'stack',arTime:-.42,palette:'news_2',arAz:48,arZoom:.78,arPy:-.06}),
 ar16:P('Left to the trees',{arT:'roman',arF:'temple',arTime:.55,arEnv:'wood',arSt:'watercolour',palette:'moss'})}})());
/* ---- what a surprise and a variation may move (ws_core.js). Every number is a place on its slider ---- */
(()=>{const n=(r,a,b,s)=>+(Math.round((a+(b-a)*r())/s)*s).toFixed(3),pick=(r,L)=>L[Math.min(L.length-1,Math.floor(r()*L.length))],i=(r,a,b)=>Math.min(b,a+Math.floor(r()*(b-a+1)));
 const ROOM={bar:[[4,9],[3,6],[2,6]],L:[[6,10],[6,9],[2,5]],H:[[9,13],[6,8],[2,4]],cross:[[7,10],[7,10],[2,6]],court:[[7,11],[7,11],[2,4]],setback:[[6,9],[6,8],[10,20]],terrace:[[7,10],[6,8],[4,7]],stack:[[6,9],[6,8],[5,9]],tower:[[6,8],[6,8],[9,16]],twin:[[8,10],[5,6],[10,16]],pinwheel:[[6,9],[6,9],[3,7]],gate:[[7,10],[4,5],[6,10]],kasbah:[[5,8],[5,8],[3,6]],twist:[[5,7],[5,7],[12,20]],wave:[[9,14],[4,5],[3,6]],round:[[9,12],[9,12],[3,6]],helix:[[7,10],[7,10],[4,7]],basilica:[[5,9]],temple:[[5,8]],arena:[[28,48],0,[2,4]],glasshouse:[[6,10]],capsule:[0,0,[7,13]],cluster:[0,0,[4,7]],bridge:[[3,6]]};
 const TALL=new Set(['setback','tower','twin','twist','gate','capsule']);
 /* what suits each tradition, so a surprise is a building and not an accident */
 const SUIT={classical:['bar','H','court','temple','basilica','gate','cross'],gothic:['basilica','cluster','court','setback','cross'],roman:['basilica','arena','temple','court','kasbah','bridge'],islamic:['court','cross','gate','bar','cluster'],medit:['terrace','L','court','stack','bridge'],adobe:['kasbah','terrace','court','stack'],nouveau:['bar','L','wave','glasshouse','court'],deco:['setback','tower','twin','gate','bar'],bauhaus:['pinwheel','L','bar','capsule','stack','H'],midcentury:['bar','L','pinwheel','round','H'],brutal:['stack','terrace','gate','tower','capsule','pinwheel'],minimal:['stack','bar','L','court','observatory'],parametric:['twist','wave','helix','round','glasshouse'],future:['twist','round','capsule','observatory','helix','twin']};
 const GROUND={cliff:['gothic','roman','brutal','future','medit','adobe'],dunes:['adobe','islamic','minimal','future'],water:['medit','parametric','minimal','midcentury','classical','china'],wood:['hanok','japan','midcentury','roman','gothic','minimal','china'],garden:['classical','nouveau','palace','islamic','japan'],square:['classical','islamic','palace','brutal','bauhaus','deco'],street:['deco','bauhaus','brutal','nouveau','future','capsule']};
 const sized=(r,o)=>{const z=ROOM[o.arF];for(const k of['arW','arD','arN','arH'])o[k]=null;if(['hanok','palace','japan','china'].includes(o.arT)){if(o.arT==='palace')o.arN=i(r,1,3);return o}if(z)['arW','arD','arN'].forEach((k,q)=>{if(z[q])o[k]=i(r,...z[q])});return o};
 const eye=(r,o)=>{const low=r()<.5||TALL.has(o.arF)&&r()<.7;o.arLens=low?n(r,20,38,2):0;o.arEl=low?n(r,7,18,.5):n(r,26,50,.5);o.arAz=n(r,24,62,.5)*(r()<.35?-1:1);o.arSun=n(r,-60,40,2);o.arSunH=n(r,.1,.9,.02);o.arZoom=1;o.arPx=0;o.arPy=0;return o};
 const ground=(r,t)=>pick(r,Object.keys(GROUND).filter(g=>GROUND[g].includes(t)).concat('open'));
 const whole=(r,o)=>{o.arB=0;o.arSl=0;o.arPull=0;o.arTime=0;const q=r();if(q<.14&&!['cluster','capsule','bridge'].includes(o.arF)){o.arSl=n(r,70,115,5);o.arSlA=o.arAz>0?-45:-135;o.arSlD=n(r,.44,.64,.02);o.arLens=0;o.arEl=n(r,24,34,.5)}else if(q<.2)o.arTime=n(r,.4,.7,.01);else if(q<.27){o.arTime=n(r,-.6,-.35,.01);o.arZoom=.8;o.arPy=-.06;o.arLens=0;o.arEl=n(r,26,38,.5)}return o};
 /* the same building in another light: its tradition, shape and drawing stay */
 const near=(v,r)=>{const o={arSun:n(r,-60,40,2),arSunH:n(r,.1,.9,.02),arAz:Math.max(-180,Math.min(180,Math.round((+v.arAz||45)+(r()-.5)*44))),arEl:Math.max(6,Math.min(60,Math.round((v.arEl==null?35:+v.arEl)+(r()-.5)*10)))};for(const [k,q] of [['arW',0],['arD',1],['arN',2]])if(v[k]!=null){const z=(ROOM[v.arF]||[])[q];o[k]=Math.max(1,z?Math.min(z[1]+1,Math.max(z[0]-1,Math.round(+v[k]+(r()-.5)*4))):+v[k])}if(!(+v.arB>0)&&r()<.5)o.arEnv=ground(r,v.arT||'classical');return o};
 const fam={};for(const k in PRESETS)if(PRESETS[k].kind==='arch')fam[k]=r=>near(PRESETS[k],r);
 window.UW_FAM=Object.assign(window.UW_FAM||{},fam);
 window.UW_CROSS=Object.assign(window.UW_CROSS||{},{arch:r=>{const t=pick(r,Object.keys(AR.TR)),o={arT:t,arF:SUIT[t]?pick(r,SUIT[t]):'bar',arY:r()<.6?'on':'off',arSt:pick(r,['model','model','model','watercolour','watercolour','blueprint']),arLw:1};sized(r,o);o.arEnv=ground(r,t);eye(r,o);return whole(r,o)}});
 window.UW_ALIKE=Object.assign(window.UW_ALIKE||{},{arch:(v,r)=>Object.assign(JSON.parse(JSON.stringify(v)),near(v,r||Math.random),{preset:'',rver:RVER})});
 window.UW_ARCH={sized,eye}})();

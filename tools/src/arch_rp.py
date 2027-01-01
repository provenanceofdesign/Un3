# Architecture, a medium of its own (Rin 2027-01-01: single buildings, resizing, slicing open, Time, watercolour and blueprint). City and everything saved in it stay as they are.
# The engine is the Architecture Lab's (arch/, each file as it is there; wins.js and grounds.js are new). ar_core.js speaks to it, ar_rows.js are its sections, ar_ui.js the drags on the art, ar_starts.js the starting points.
# This runs after everything else and only adds: one entry in each list of mediums.
def ar_(a,b,n=1):
    global out
    assert out.count(a)==n,(out.count(a),a)
    out=out.replace(a,b)
_eng='\n'.join(open('arch/'+f+'.js').read().replace('window.AL','AL') for f in ('mesh','gl','arch','rooms','space','wins','works','grounds','look','scenes'))
assert '</script' not in _eng
# lists of mediums
ar_("'chart','diagram','formula'].includes(S.kind))S.kind='glyphs'","'chart','diagram','formula','arch'].includes(S.kind))S.kind='glyphs'")
ar_(" aurora:{n:'Aurora',d:"," arch:{n:'Architecture',d:'Buildings with nobody\\'s address.',pal:'paper',marks:{building:'Building'}},\n aurora:{n:'Aurora',d:")
ar_("'city','flow','aurora','chart','diagram','formula']; // all ten","'city','arch','flow','aurora','chart','diagram','formula']; // all of them")
ar_("  flow:['currents','current',","  arch:['house','houses','architecture','building','tower','palace','temple','castle','cathedral','home','interior','ruin','blueprint'],\n  flow:['currents','current',")
ar_("const KN={glyphs:'Glyphs',","const KN={arch:'Architecture',glyphs:'Glyphs',")
ar_("['formula','fs3']],TABS=","['formula','fs3'],['arch','ar1']],TABS=")
ar_("{const PFX={score:'sv',","{const PFX={arch:'ar',score:'sv',")
ar_("function glowOf(kind,pal){if(kind==='city')","function glowOf(kind,pal){if(kind==='city'||kind==='arch')")
ar_("  chart:`A field-guide chart","  arch:S.kind==='arch'?arSay(tone):'',\n  chart:`A field-guide chart")
ar_(" aurora:['Folds travel',"," arch:['Building time','It falls to ruin, then goes up again from bare ground.','Drag across the art to move through time.'],\n aurora:['Folds travel',")
# the message: a title block, as on an architect's sheet
ar_("city:{neon:'Neon sign',","arch:{title:'Title block',centred:'Caption'},city:{neon:'Neon sign',")
ar_(" if(kind==='score'&&L==='marking'){",""" if(kind==='arch'){const c2=L==='centred',fs=Math.max(12,Math.min(W,H)*(c2?.034:.026));ctx.font=`${c2?'500':'600'} ${fs}px Inter`;const lines=secWrap(ctx,msg,c2?W*.7:Math.min(W*.5,fs*22)),lh=fs*1.35,tw=Math.max(...lines.map(l=>ctx.measureText(l).width)),pd=fs*.9,bw=tw+pd*2,bh=lines.length*lh+pd*1.5;ctx.textBaseline='middle';
  const [bx,by]=c2?[(W-bw)/2,pos==='top'?fs*1.4:pos==='centre'?(H-bh)/2:H-bh-fs*1.4]:[W-bw-Math.max(14,fs*1.2),pos==='top'?Math.max(14,fs*1.2):H-bh-Math.max(14,fs*1.2)];if(!c2){ctx.globalAlpha=A*Math.min(1,v+.25);ctx.fillStyle=p.bg;ctx.fillRect(bx,by,bw,bh);ctx.globalAlpha=A;ctx.strokeStyle=ink;ctx.lineWidth=Math.max(1,fs*.06);ctx.strokeRect(bx,by,bw,bh);ctx.beginPath();ctx.moveTo(bx,by+fs*.35);ctx.lineTo(bx+bw,by+fs*.35);ctx.stroke()}
  ctx.textAlign=c2?'center':'left';ctx.globalAlpha=A*(hiV?1:.6+.4*v);lines.forEach((l,q)=>{const y=by+pd*.95+lh*(q+.5),x=c2?W/2:bx+pd;if(c2)halo(l,x,y,fs*.4);ctx.fillStyle=ink;ctx.fillText(l,x,y)});return true}
 if(kind==='score'&&L==='marking'){""")
# what it needs in the app's own scope
# the engine and its voice come before the settings: a saved building is drawn and described while the app is still starting
_core,_tail=open('ar_core.js').read().split('KDRAW.arch=',1)
ar_("\nlet S={kind:'glyphs',","\n/* The Architecture engine. Nothing in it runs until the first building is drawn */\nfunction arBoot(){let AL={};\n"+_eng+"\nreturn AL}\n"+_core+"\nlet S={kind:'glyphs',")
ar_("const SIGTOUCH={glyphs:1,contours:1,score:1,diagram:1,flow:1,burst:1};\n","const SIGTOUCH={glyphs:1,contours:1,score:1,diagram:1,flow:1,burst:1};\nKDRAW.arch="+_tail+"\n")
ar_("/* ===== Six mediums foundation pass",open('ar_ui.js').read()+"\n/* ===== Six mediums foundation pass")
ar_(" const NEW={flField:'waves',"," const NEW={...ARD,flField:'waves',")
ar_(" /* ---- build rows ---- */",open('ar_rows.js').read()+" /* ---- build rows ---- */")
ar_("/* Six mediums starting points (12-12 5:05 PM). Visible controls only. */",open('ar_starts.js').read()+"\n/* Six mediums starting points (12-12 5:05 PM). Visible controls only. */")
ar_("window.UW_GROUPS={\n","window.UW_GROUPS={\n arch:[['Buildings',['ar1','ar2','ar3','ar4','ar5','ar6','ar7','ar8','ar9','ar10','ar11']],['Opened up',['ar12','ar13','ar14']],['In time',['ar15','ar16']]],\n")
# its sections
ar_("const SMG={\n score:","""const SMG={
 arch:{building:['Tradition, shape, surroundings',['kr_arTrad','kr_arForm','kr_arPlace','kr_arYard']],size:['Bays, floors, basements',['kr_arW','kr_arLong','kr_arArch','kr_arD','kr_arN','kr_arH','kr_arB']],inside:['Slice it, lift its floors',['kr_arSlice','kr_arApart']],time:['Built, finished, ruined',['kr_arWhen']],drawing:['Model, watercolour, blueprint',['kr_arStyle','kr_arLine']],view:['Camera and sun',['kr_arCam','kr_arFrame','kr_arLight']]},
 score:""")
ar_("const SMN={score:","const SMN={arch:{building:'Building',size:'Size',inside:'Look inside',time:'Time',drawing:'Drawing style',view:'View & light'},\n score:")
ar_("PI=new Set(['formula','glyphs','contours'])","PI=new Set(['formula','glyphs','contours','arch'])")
ar_("REP={glyphs:'runestone',","REP={arch:'ar1',glyphs:'runestone',")
ar_(" contours:{terrain:()=>val('kr_ctLand'),"," arch:{building:()=>two(AR.trad()?AR.TR[AR.trad()]:'',AR.timber()?'':AR.FR[AR.v('arF')]),size:()=>{const g=AR.grid(),w=AR.has('nx')?AR.size('arW'):0,d=AR.has('ny')?AR.size('arD'):0,f=AR.has('nz')?AR.size('arN'):0;return two(w&&d?w+' by '+d+(g?' bays':''):w?w+(AR.timber()?' wide':({basilica:' long',arena:' arches'})[AR.v('arF')]||' wide'):'',f?nn(f,g?'floor':'tier'):'',+S_().arB?nn(+S_().arB,'basement'):'')||'Set by its shape'},inside:()=>two(+S_().arSl>=5&&AR.sliceable()?'Sliced open':'',+S_().arPull>0?'Floors apart':'')||'Closed',time:()=>AR.age(+AR.v('arTime')),drawing:()=>val('kr_arStyle'),view:()=>two(Math.round(AR.v('arAz'))+'° round',Math.round(AR.v('arEl'))+'° up',+AR.v('arLens')?'Perspective':'')},\n contours:{terrain:()=>val('kr_ctLand'),")
ar_("const AGAIN={glyphs:","const AGAIN={arch:{building:['Another one like it',()=>'The tradition, shape and size stay.',()=>__WS.version()]},glyphs:")
# pictures of the choices
ar_(" const PIC={\n",""" const PIC={
 arF:(()=>{const b=(...a)=>()=>a.map(q=>r(...q)).join(''),i=(x,y,w,h)=>L(iso(x,y,w,h)+isoIn(x,y,w,h));return{kasbah:()=>L('M12 27V9H17V13H21V6H27V13H31V9H36V27ZM12 6V9M17 6V9M21 3V6M27 3V6M31 6V9M36 6V9'),bar:b([9,11,30,16]),L:()=>L('M10 4V26H38V17H20V4Z'),H:()=>L('M9 4V26H17V19H31V26H39V4H31V11H17V4Z'),cross:()=>L('M19 3V10H10V20H19V27H29V20H38V10H29V3Z'),court:b([9,4,30,22],[17,10,14,10]),setback:b([11,20,26,7],[15,12,18,8],[19,5,10,7]),terrace:()=>L('M7 27V21H15V15H23V9H31V4H41V27Z'),stack:b([12,19,24,8],[8,11,20,8],[18,3,20,8]),tower:b([9,20,30,7],[18,3,12,17]),twin:b([11,5,9,22],[28,3,9,24],[20,14,8,3]),pinwheel:b([9,12,13,6],[21,3,6,13],[26,13,13,6],[21,18,6,10]),gate:()=>L('M9 27V4H39V27H31V12H17V27Z'),wave:()=>L('M5 24V12C12 4 18 20 26 12S38 6 43 11V23C36 18 32 24 25 24S12 18 5 24Z'),helix:()=>L('M10 25C10 18 38 18 38 22S14 20 14 15S34 11 34 14S18 12 18 8S30 5 30 8'),twist:()=>L('M17 27L20 20L17 12L21 3H30L28 11L31 19L29 27ZM20 20H31M17 12H28'),round:()=>c(24,15,12)+c(24,15,6),
  basilica:()=>L('M9 27V16L16 12V27M39 27V16L32 12V27M16 27V9L24 3L32 9V27Z'),temple:()=>L('M7 11L24 3L41 11ZM8 27H40M11 11V27M17.5 11V27M24 11V27M30.5 11V27M37 11V27'),arena:()=>'<ellipse cx="24" cy="15" rx="18" ry="11"/><ellipse cx="24" cy="15" rx="9" ry="5"/>',glasshouse:()=>L('M7 27V15C7 5 41 5 41 15V27ZM15 27V9M24 27V7.5M33 27V9M7 17H41'),observatory:()=>L('M12 27V17H36V27ZM14 17A10 10 0 0 1 34 17M27 8L32 3'),capsule:b([18,2,12,26],[9,6,9,6,0,1],[30,10,9,6,0,1],[9,16,9,6,0,1],[30,20,9,6,0,1]),cluster:()=>L('M8 27V14H15V27M15 27V19H27V27M27 27V9H35V27M35 27V17H41V27M8 27H41M7 14L11.5 8L16 14M26 9L31 2L36 9'),bridge:()=>L('M3 12H45V17H3ZM8 27V21A4 4 0 0 1 18 21V27M20 27V21A4 4 0 0 1 30 21V27M32 27V21A4 4 0 0 1 42 21V27M3 17V27M45 17V27')}})(),
 arEnv:{open:()=>l(6,24,42,24)+r(19,13,10,11),garden:()=>r(7,15,34,10)+l(24,15,24,25)+c(14,9,3.4)+c(34,9,3.4)+r(20,5,8,10),wood:()=>L('M8 25L13 8L18 25ZM30 25L35 6L40 25ZM20 25L24 14L28 25Z')+l(5,25,43,25),square:()=>r(18,5,12,10)+L('M6 26L14 15H34L42 26ZM10 20.5H38M24 15V26'),street:()=>r(18,6,12,13)+r(5,10,10,9)+r(33,10,10,9)+l(4,26,44,26)+L('M8 22.5H14M21 22.5H27M34 22.5H40'),water:()=>r(18,5,12,11)+wave(20,2.6,3)+wave(25.5,2.6,3),cliff:()=>r(19,4,10,8)+L('M12 12H36L34 18L38 22L36 28H10L14 21L11 17Z'),dunes:()=>L('M3 24C12 24 15 14 22 13C20 19 24 25 30 25C36 25 38 18 42 17C41 21 43 24 45 25')+r(19,5,9,7)},
 arSt:{model:()=>F(iso(15,11,9,10)),watercolour:()=>`<path class="f" opacity=".28" d="M11 24C7 17 14 9 23 7S41 11 38 20S16 30 11 24Z"/>`+L(iso(16,11,8,9)),blueprint:()=>r(5,3,38,24)+L('M12 21V12H25V21ZM18 12V21M12 24H25M30 9H37M30 13H37')},
""")
ar_("const WS_NAME={","const WS_NAME={kr_arTrad:'Tradition',kr_arSlice:'Slice it open',")
_i=out.rfind('</style>');out=out[:_i]+'\n'+open('ar.css').read()+'\n'+out[_i:]
# what the two ends of a slider are (mobile/clear.js)
ar_(" put('svbal','Notation"," put('kr_arWhen','Time=bare ground=ruin');put('kr_arSlice','Depth of the cut=a sliver=right through');put('kr_arApart','Lift the floors apart=together=far apart');put('kr_arCam','Camera height=eye level=straight above;Perspective=flat=close up');put('kr_arFrame','Across=left=right;Centre height=lower=higher');put('kr_arLight','Time of day=early=noon');put('kr_arLine','Line weight=fine=bold');\n put('svbal','Notation")
ar_(" window.UW_CROSS={"," window.UW_CROSS={arch:(window.UW_CROSS||{}).arch,")

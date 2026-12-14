# City H3 World: City | Miniature (Rin approved 12-13 8:52 PM MT; "lets go with recommended" 02:52 UTC 12-14).
# New key cyWorld ('city' default when missing, so saved pieces are unchanged). No renderer stamp needed: miniature is a new key value only.
_W=open('uwworld.js').read()
assert src.count('function townCity(')==1
src=src.replace('function townCity(',_W+'\nfunction townCity(',1)
_i=src.find('function townCity(');_j=src.find('\nfunction ',_i+10);_b=src[_i:_j]
def TW(a,b):
  global _b
  assert _b.count(a)==1,(_b.count(a),a[:80]);_b=_b.replace(a,b)
# miniature always sits on a plinth (island arrangement), streets come from its own planner
TW("const CA=S.cyArr||'field',CNg=Math.max(0,Math.min(1.08,+S.cyNeg||0))",
   "const MW=S.cyWorld==='miniature',CA=MW?'island':S.cyArr||'field',CNg=MW?0:Math.max(0,Math.min(1.08,+S.cyNeg||0))")
TW("lay=S.cyLay||'grid'","lay=S.cyWorld==='miniature'?'grid':S.cyLay||'grid'")
TW("PLN=CA==='island'&&(S.cyPlinth==='round'||S.cyPlinth==='none')?S.cyPlinth:'tiled'",
   "PLN=MW?(S.cyMPlinth==='tiled'||S.cyMPlinth==='none'?S.cyMPlinth:'round'):CA==='island'&&(S.cyPlinth==='round'||S.cyPlinth==='none')?S.cyPlinth:'tiled'")
# painter context for world parts (same drawing modes, line weight, hatch, sketch)
TW(" const tiles=new Map(),T=(i,j)=>tiles.get(i*4096+j);",
   " let _wg=null;const WMODE=(a,b)=>CRPm(hr(sid,(Math.floor(a*4)*7919+Math.floor(b*4))|0,88)),WG=()=>_wg||(_wg={x,P,s,W,H,C,bgc,light,FK,GRASS,GREEN,WATER,ROAD,ground,LINE,HPAINT,EDG,LWb,GDM,SILg,lines:has('lines'),tiles,clipTiles:RNDc&&PLc?null:tiles,dv:[sA*Math.cos(VEd*Math.PI/180),cA*Math.cos(VEd*Math.PI/180),Math.sin(VEd*Math.PI/180)]});\n"
   " const tiles=new Map(),T=(i,j)=>tiles.get(i*4096+j);")
# no tiled-city buildings in a miniature
TW(" for(const tl of tiles.values()){const {i,j,t}=tl,R=q=>hr(sid,i*4096+j,q);",
   " if(!MW)for(const tl of tiles.values()){const {i,j,t}=tl,R=q=>hr(sid,i*4096+j,q);")
# plan the world before the plinth crop and the fit
_A=lambda k,d:"(Array.isArray(S.%s)?S.%s:%s)"%(k,k,d)
TW(" if(RNDc){let a0=1e9",
   " if(MW){let dsc=null;if(RNDc){let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const tl of tiles.values()){if(tl.t==='void')continue;a0=Math.min(a0,tl.i);a1=Math.max(a1,tl.i+1);b0=Math.min(b0,tl.j);b1=Math.max(b1,tl.j+1)}if(a1>a0)dsc={i:(a0+a1)/2,j:(b0+b1)/2,r:.92*Math.min(a1-a0,b1-b0)/2*WSC}}else{let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const tl of tiles.values()){if(tl.t==='void')continue;a0=Math.min(a0,tl.i);a1=Math.max(a1,tl.i+1);b0=Math.min(b0,tl.j);b1=Math.max(b1,tl.j+1)}const qi=(a0+a1)/2,qj=(b0+b1)/2,qr=Math.min(a1-a0,b1-b0)/2*WSC;for(const tl of tiles.values())if(tl.t!=='void'&&Math.hypot(tl.i+.5-qi,tl.j+.5-qj)>qr)tl.t='void'}"
   "const ML=S.cyMLay==='cross'||S.cyMLay==='river'?S.cyMLay:'lanes',nm=(k,d,a,b)=>{const v=S[k]==null||!isFinite(+S[k])?d:+S[k];return Math.max(a,Math.min(b,v))};"
   "UWW.plan({objs,tiles,hr,sid,fbm2,n,DEP,s,acc:C.acc,fills:ONEc?[ONEc]:fills,GREEN,GRASS:GRASSw,WATER:WATERw,ROAD,ground,bgc,light,C,disc:dsc,mode:WMODE,ground_mode:GDM?(CRP.includes('hatched')?'hatched':'outline'):'solid',"
   "XC:{lay:ML,br:Math.round(nm('cyMBr',2,0,3)),houses:nm('cyMHouse',.8,0,1),spacing:nm('cyMSpace',.62,.4,1.4),roofs:"+_A('cyMRoofs',"['gable','hip','pyramid','saltbox','shed']")+",towers:Math.round(nm('cyMTow',0,0,6)),"
   "river:ML==='river'||!!S.cyMRiver,meander:nm('cyMMean',.28,0,.6),riverW:nm('cyMRw',.42,.15,.8),branch:!!S.cyMRbr,lake:!!S.cyMLake,coast:!!S.cyMCoast,hills:Math.round(nm('cyMHills',1,0,4)),snow:!!S.cyMSnow,"
   "woods:nm('cyMWoods',.5,0,1),trees:"+_A('cyMTrees',"['round','conifer','poplar','bush']")+",fields:Math.round(nm('cyMFields',3,0,6)),det:"+_A('cyMDet',"['gardens','lamps','cars','sheep']")+"}})}\n"
   " if(RNDc){let a0=1e9")
TW("const ob=objs[q],cen=ob.k==='tower'||ob.k==='house';if(!ins(","const ob=objs[q],cen=ob.k==='tower'||ob.k==='house';if(ob.k!=='x'&&!ins(")
# miniatures may scale up to fill the frame
TW("const k=Math.min(1,W*.9/(x1-x0),H*.9/(y1-y0))","const k=Math.min(MW?4:1,W*.9/(x1-x0),H*.9/(y1-y0))")
# ground: the world's own land, water, roads and fields
TW(" if(GDM){const isR=t=>t==='road'"," if(MW){_wg=null;const _g=WG();_g.GRASS=GRASSw;_g.WATER=WATERw;UWW.ground(_g);if(RNDc&&PLc)x.restore();return}if(GDM){const isR=t=>t==='road'")
# depth: world objects carry their own depth key
TW("if(VD)for(const ob of objs)ob.dd=DEP(ob.i,ob.j)+(ob.d-ob.i-ob.j)*(sA+cA)/2;objs.sort(VD?",
   "if(VD||MW)for(const ob of objs)ob.dd=ob.dk!=null?ob.dk:DEP(ob.i,ob.j)+(ob.d-ob.i-ob.j)*(sA+cA)/2;objs.sort(VD||MW?")
TW(" for(const ob of objs){const {i,j}=ob;"," _wg=null;for(const ob of objs){if(ob.k==='x'){ob.draw(WG());continue}const {i,j}=ob;")
src=src[:_i]+_b+src[_j:]

_i=src.find('function townCity(');_j=src.find('\nfunction ',_i+10);_b=src[_i:_j]
TW("const fills=PS.filter(c=>c!==bgc)","const WSC=.65,WATERw=hd(BLUE,210)>60?mix(WATER,.6,'#7fb6d9'):WATER,GRASSw=hd(GREEN,120)>60?mix(GRASS,.35,'#b5d6a7'):GRASS,fills=PS.filter(c=>c!==bgc)")
TW("r:.92*Math.min(a1-a0,b1-b0)/2};","r:.92*Math.min(a1-a0,b1-b0)/2*(MW?WSC:1)};")
TW("if(SILg){x.fillStyle=C.ink;x.fill()}else if(GDM){x.fillStyle=bgc;x.fill();if(CRP.includes('hatched')){const pts=","if(SILg){x.fillStyle=MW?mix(C.ink,.5,bgc):C.ink;x.fill()}else if(GDM){x.fillStyle=bgc;x.fill();if(CRP.includes('hatched')){const pts=")
# defect: with Sketch on, the round plinth clipped to the sketch strokes instead of the disc (grey land in line modes)
TW("if(GDM&&!SILg)EDG(top,LWb*.9);x.save();x.clip()","if(GDM&&!SILg)EDG(top,LWb*.9);x.beginPath();x.moveTo(...top[0]);for(const q of top)x.lineTo(...q);x.closePath();x.save();x.clip()")
src=src[:_i]+_b+src[_j:]

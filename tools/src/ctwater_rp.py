# Contours geography step 2 (Rin approved 12-14 16:49 UTC): rivers, lakes and river valleys, from the geography model (uwgeo.js).
# Runs after ctgeo_rp.py. New keys only: ctRiv (Rivers), ctLake (Lakes), ctCarve (River valleys); missing = 0 = none, so saved pieces are unchanged.
_i=src.find('contours(x,W,H,r,C,o){const CTF');_j=src.find('\ncity(x,W,H,r,C,o){',_i);_b=src[_i:_j]
def TV(a,b,cnt=1):
  global _b
  assert _b.count(a)==cnt,(_b.count(a),a[:80]);_b=_b.replace(a,b)
TV("GEO=CLD!=='rolling'||CSEA>0?","CRV=Math.max(0,Math.min(1,+S.ctRiv||0)),CLK=Math.max(0,Math.min(1,+S.ctLake||0)),CCV=Math.max(0,Math.min(1,+S.ctCarve||0)),GEO=CLD!=='rolling'||CSEA>0||CRV>0||CLK>0||CCV>0?")
TV("UWGEO.get({W,H,land:CLD,sea:CSEA,sc,wp,ph,sid,n,f:f0})","UWGEO.get({W,H,land:CLD,sea:CSEA,sc,wp,ph,sid,n,f:f0,riv:CRV,lake:CLK,carve:CCV})")
# lakes count as water for shading, trails and labels
TV("const UW=(px,py)=>HS>=0&&gI(V,px,py)<HS;",
   "const LKg=GEO&&GEO.lakeAt?(()=>{const a=new Float32Array(V.length);for(let j=0;j<=gy;j++)for(let i=0;i<=gx;i++)a[j*(gx+1)+i]=GEO.lakeAt(i*st,j*st);return a})():null;"
   "const UW=(px,py)=>HS>=0&&gI(V,px,py)<HS||LKg!==null&&gI(LKg,px,py)>.5;")
TV("if(Math.abs(v-t)>.006)continue;","if(Math.abs(v-t)>.006||UW(px,py))continue;")
# lakes (flat water: contour lines stop at the shore) and rivers (continuous, widening downstream), drawn over the contour lines
TV("if(P){const core=(px,py)=>",
   "if(GEO&&(LKg||GEO.rivers.length)){const cc=q=>{q=String(q);return q[0]==='#'?hex(q):q.match(/[\\d.]+/g).slice(0,3).map(Number)},bgc=cc(PALE().bg),ikc=cc(ink),wsh=S.mono?C.ink:lu[54];x.save();"
   "if(LKg){const lf=[0,1,2].map(k=>Math.round(bgc[k]+(ikc[k]-bgc[k])*.14)),gw=gx+1,gh=gy+1,oc=window.__ctLc||(window.__ctLc=document.createElement('canvas'));oc.width=gw;oc.height=gh;const oq=oc.getContext('2d'),im=oq.createImageData(gw,gh),D=im.data;"
   "for(let q=0;q<gw*gh;q++){const a=Math.max(0,Math.min(1,(LKg[q]-.3)/.4));if(!a)continue;D[q*4]=lf[0];D[q*4+1]=lf[1];D[q*4+2]=lf[2];D[q*4+3]=Math.round(a*255)}oq.putImageData(im,0,0);x.imageSmoothingEnabled=true;x.drawImage(oc,-st/2,-st/2,gw*st,gh*st);"
   "x.strokeStyle=wsh;x.lineWidth=bw*1.25;x.lineJoin='round';x.beginPath();ms(LKg,.5,(a,b,c,d)=>{x.moveTo(a,b);x.lineTo(c,d)});x.stroke()}"
   "if(GEO.rivers.length){const n7=vnz(rng(sid^0x9e3779b9)),MM=Math.sqrt(W*H),WA=GEO.st*5.5,wf=MM/12,wq=pt=>[pt[0]+WA*(fbm2(n7,pt[0]/wf,pt[1]/wf)-.5)*2,pt[1]+WA*(fbm2(n7,pt[0]/wf+17.3,pt[1]/wf+5.1)-.5)*2,pt[2]],"
   "ch=pp=>{let q=pp;for(let it=0;it<2;it++){const o2=[q[0]];for(let i=0;i<q.length-1;i++){const a=q[i],b2=q[i+1];o2.push([a[0]*.75+b2[0]*.25,a[1]*.75+b2[1]*.25,a[2]],[a[0]*.25+b2[0]*.75,a[1]*.25+b2[1]*.75,b2[2]])}o2.push(q[q.length-1]);q=o2}return q};"
   "x.strokeStyle=wsh;x.lineCap='round';x.lineJoin='round';for(const rv of GEO.rivers){const pp=ch(rv.map(wq));for(let i=1;i<pp.length;i++){x.lineWidth=bw*Math.min(3.2,.75+.9*Math.sqrt(pp[i][2]));x.beginPath();x.moveTo(pp[i-1][0],pp[i-1][1]);x.lineTo(pp[i][0],pp[i][1]);x.stroke()}}}"
   "x.restore()}\n if(P){const core=(px,py)=>")
src=src[:_i]+_b+src[_j:]
# Composition row "Rivers and lakes" and the rver stamp live in kr_ui.js (applied by the build thread).

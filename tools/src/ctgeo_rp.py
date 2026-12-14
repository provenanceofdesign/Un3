# Contours geography step 1 (Rin approved 12-14 16:49 UTC): geography model (uwgeo.js), Landform, Sea level.
# New keys only: ctLand (missing = 'rolling' = today's terrain), ctSea (missing = automatic: none, except Island/Archipelago).
# Saved pieces never carry these keys, so they render exactly as before; no renderer stamp is needed for the drawing itself.
_G=open('uwgeo.js').read()
_i=src.find('contours(x,W,H,r,C,o){const CTF');assert _i>0 and src.count('contours(x,W,H,r,C,o){const CTF')==1
_j=src.find('\ncity(x,W,H,r,C,o){',_i);assert _j>_i;_b=src[_i:_j]
def TG(a,b,cnt=1):
  global _b
  assert _b.count(a)==cnt,(_b.count(a),a[:80]);_b=_b.replace(a,b)
# 1 geography: the land is computed once per geography setting; drawing reads it (h) and never changes it
TG("const f=(px,py)=>{const u=px/CW*sc+ph,v=py/CH*sc;return fbm2(n,u+wp*fbm2(n,v+3.1,u),v+wp*fbm2(n,u+7.3,v))};",
   "const f0=(px,py)=>{const u=px/CW*sc+ph,v=py/CH*sc;return fbm2(n,u+wp*fbm2(n,v+3.1,u),v+wp*fbm2(n,u+7.3,v))};"
   "const CLD=UWGEO.LANDS.includes(S.ctLand)?S.ctLand:'rolling',CSEA=UWGEO.seaOf(CLD,S.ctSea),GEO=CLD!=='rolling'||CSEA>0?UWGEO.get({W,H,land:CLD,sea:CSEA,sc,wp,ph,sid,n,f:f0}):null,f=GEO?GEO.h:f0,HS=GEO?GEO.hs:-1;")
# 2 sea: water tint deepens with depth (provisional palette use until the Colour thread's elevation/depth ramps exist)
TG("if(has('haze'))",
   "const UW=(px,py)=>HS>=0&&gI(V,px,py)<HS;"
   "if(HS>=0){const cc=q=>{q=String(q);return q[0]==='#'?hex(q):q.match(/[\\d.]+/g).slice(0,3).map(Number)},wc=cc(ink),gw=gx+1,gh=gy+1,oc=window.__ctWc||(window.__ctWc=document.createElement('canvas'));oc.width=gw;oc.height=gh;const oq=oc.getContext('2d'),im=oq.createImageData(gw,gh),D=im.data;"
   "for(let q=0;q<gw*gh;q++){const v=V[q];if(v>=HS)continue;const dp=HS-v,a=Math.min(1,dp/.004)*(.07+.13*Math.min(1,dp/.3));D[q*4]=wc[0];D[q*4+1]=wc[1];D[q*4+2]=wc[2];D[q*4+3]=Math.round(a*255)}"
   "oq.putImageData(im,0,0);x.save();x.imageSmoothingEnabled=true;x.drawImage(oc,-st/2,-st/2,gw*st,gh*st);x.restore()}\n if(has('haze'))")
TG("if(h<Th||inP(px,py))continue","if(h<Th||inP(px,py)||UW(px,py))continue")
TG("if(gI(V,px,py)<tp||inP(px,py))continue","if(gI(V,px,py)<Math.max(tp,HS)||inP(px,py))continue")
# patches follow the land (decision G): with a geography setting, Patches shade the highest share of the land instead of an unrelated noise
TG("T1=.71-.3*PA;T2=has('dots')&&CORE?T1+.075:T1}",
   "if(GEO){const Ls=[];for(let q=0;q<V.length;q++)if(V[q]>=HS)Ls.push(V[q]);Ls.sort((a,b)=>a-b);const nL=Ls.length||1,rk=v=>{let lo=0,hi=Ls.length;while(lo<hi){const m=(lo+hi)>>1;Ls[m]<v?lo=m+1:hi=m}return lo/nL};"
   "for(let j=0;j<=gy;j++)for(let i=0;i<=gx;i++){const q=j*(gx+1)+i;P[q]=V[q]<HS?0:rk(V[q])*.94+.06*fbm2(n2,i*st/CW*s2*3+5,j*st/CH*s2*3+2)}}"
   "T1=.71-.3*PA;T2=has('dots')&&CORE?T1+.075:T1}")
# patches stay on land
TG("const inP=(px,py)=>P!==null&&gI(P,px,py)>T1;","const inP=(px,py)=>P!==null&&gI(P,px,py)>T1&&!UW(px,py);")
TG("if(g<T1+.012||CORE&&g>T2-.008)continue","if(g<T1+.012||CORE&&g>T2-.008||UW(px,py))continue")
TG("gI(P,px,py)>T2+.01&&kindAt(px,py)===want","gI(P,px,py)>T2+.01&&!UW(px,py)&&kindAt(px,py)===want")
TG("ms(P,T1,(a,b,c,d)=>{x.moveTo(a,b);x.lineTo(c,d)});if(T2>T1)ms(P,T2,(a,b,c,d)=>{x.moveTo(a,b);x.lineTo(c,d)})",
   "const PS=(a,b,c,d)=>{if(UW(a,b)||UW(c,d))return;x.moveTo(a,b);x.lineTo(c,d)};ms(P,T1,PS);if(T2>T1)ms(P,T2,PS)")
# 3 contour lines: with a sea, one line is the shoreline and every interval counts from it (heights stay round numbers); depth lines are thin and light
_L0="for(let L=1;L<lv;L++){const t=.15+.7*L/lv+o.br*.06*Math.sin(o.ph-L*.45);x.strokeStyle=S.mono?C.ink:lu[Math.round(26+22*L/lv)];x.lineWidth=bw*(SH.length&&L%4===0?1.9:1);x.beginPath();ms(V,t,SEG);x.stroke()}"
TG(_L0,"if(HS<0){"+_L0+"if(GEO&&GEO.top>.86)for(let L=lv;.15+.7*L/lv<GEO.top;L++){const t=.15+.7*L/lv;x.strokeStyle=S.mono?C.ink:lu[Math.min(63,Math.round(26+22*L/lv))];x.lineWidth=bw*(SH.length&&L%4===0?1.9:1);x.beginPath();ms(V,t,SEG);x.stroke()}}else{const dt=.7/lv,LN=(a,b,c,d)=>{x.moveTo(a,b);x.lineTo(c,d)};"
   "for(let k=1;HS+k*dt<GEO.top;k++){const t0=HS+k*dt,t=t0+o.br*.06*Math.sin(o.ph-k*.45);x.strokeStyle=S.mono?C.ink:lu[Math.max(0,Math.min(63,Math.round(26+22*(t0-.15)/.7)))];x.lineWidth=bw*(SH.length&&k%4===0?1.9:1);x.beginPath();ms(V,t,SEG);x.stroke()}"
   "x.save();x.globalAlpha=.7;x.lineWidth=bw*.7;for(let k=1;HS-k*dt>0;k++){x.strokeStyle=S.mono?C.ink:lu[Math.max(8,Math.round(30-4*k))];x.beginPath();ms(V,HS-k*dt,LN);x.stroke()}x.restore();"
   "x.strokeStyle=S.mono?C.ink:lu[54];x.lineWidth=bw*1.8;x.lineJoin='round';x.beginPath();ms(V,HS,LN);x.stroke()}")
# 4 trails start on land and end at the shore
TG("let px=W*(.08+.84*R(1)),py=H*(.08+.84*R(2));",
   "let px=W*(.08+.84*R(1)),py=H*(.08+.84*R(2));for(let a=0;a<24&&UW(px,py);a++){px=W*(.08+.84*R(20+a*2));py=H*(.08+.84*R(21+a*2))}if(UW(px,py))continue;")
TG("if(px<-30||py<-30||px>W+30||py>H+30)break","if(px<-30||py<-30||px>W+30||py>H+30||UW(px,py))break")
# 5 elevation numbers: heights above the shoreline when there is a sea (land lines only for now; depth soundings come with the labels step)
TG("L=Math.round((v-.15)*lv/.7);if(L<1||L>=lv)continue;const t=.15+.7*L/lv;",
   "L=HS<0?Math.round((v-.15)*lv/.7):Math.round((v-HS)*lv/.7);if(L<1||(HS<0&&L>=lv))continue;const t=HS<0?.15+.7*L/lv:HS+.7*L/lv;")
src=src[:_i]+_b+src[_j:]
assert src.count('\nfunction townCity(')==1 or src.count('function townCity(')==1
_k=src.find('function townCity(');src=src[:_k]+_G+'\n'+src[_k:]
# Composition rows (Landform, Sea level) and the rver stamp on edit live in kr_ui.js (applied there by the build thread; kr_ui is concatenated after the rp step).

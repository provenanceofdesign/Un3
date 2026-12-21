# Contours Summits + Map furniture (Rin 12-14: picks D and F, round 2 step 4). Runs after ctlines_rp.py.
# Hands the drawn terrain to ct_furn.js just before the labels: summits are drawn there (under the labels),
# map furniture is drawn by ct_furn.js's wrapper after the labels. Both are off by default.
A="\n const mk=S.marks||'digits';if(mk==='none')return;\n if(mk==='map'){"
assert src.count(A)==1, src.count(A)
src=src.replace(A,"\n try{window.__ctL={V,gx,gy,st,HS,UW,lv,bw,ink,sid,W,H,o,BL:HS<0?.15:BLf()};CT_SUM(x,window.__ctL)}catch(e){console.warn('summits',e)}"+A)
A=" if(has('haze')){"
assert src.count(A)==1, src.count(A)
src=src.replace(A," if((S.ctTint&&S.ctTint!=='none')||(S.ctRelief&&S.ctRelief!=='none')||S.ctDepth==='bands')try{CT_REL(x,{V,gx,gy,st,HS,UW,lv,lu,ink,sid,W,H,gI})}catch(e){console.warn('relief',e)}\n"+A)

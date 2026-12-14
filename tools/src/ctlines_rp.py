# Contours: fixed-height contour lines with Sea height (Rin chose "Fixed-height lines", 12-14 19:54 UTC).
# With a Sea height (ctSeaH > 0) land and depth lines sit at fixed heights (the same lattice as a map without sea), so moving the water only
# floods or drains land: no line moves. Elevation numbers still count from the coast (first line above the water = one interval).
# A line closer than a fifth of an interval to the coast is left out, so it never doubles the coastline.
# Pieces using the older Sea level share (no ctSeaH) keep coast-relative lines, unchanged. Old pieces with water redraw their land lines once,
# the first time Sea height really moves (their coast does not move).
_i=src.find('contours(x,W,H,r,C,o){const CTF');_j=src.find('\ncity(x,W,H,r,C,o){',_i);assert _i>0 and _j>_i;_b=src[_i:_j]
def TL(a,b):
  global _b
  assert _b.count(a)==1,(_b.count(a),a[:70]);_b=_b.replace(a,b)
TL("f=GEO?GEO.h:f0,HS=GEO?GEO.hs:-1;","f=GEO?GEO.h:f0,HS=GEO?GEO.hs:-1;const FXL=HS>=0&&+S.ctSeaH>0,K0f=()=>FXL?Math.floor((HS-.15)*lv/.7+.2)+1:1,KBf=()=>Math.ceil((HS-.15)*lv/.7-.2)-1,B0f=()=>FXL?.15:HS,BLf=()=>FXL?.15+(K0f()-1)*.7/lv:HS;")
TL("for(let k=1;HS+k*dt<GEO.top;k++){const t0=HS+k*dt,","const B0=B0f(),K0=K0f(),KB=KBf(),DL=k=>FXL?.15+(KB-k+1)*dt:HS-k*dt;for(let k=K0;B0+k*dt<GEO.top;k++){const t0=B0+k*dt,")
TL("for(let k=1;HS-k*dt>0;k++){","for(let k=1;DL(k)>0;k++){")
TL("ms(V,HS-k*dt,LN)","ms(V,DL(k),LN)")
TL("Math.round((v-HS)*lv/.7)","Math.round((v-BLf())*lv/.7)")
TL("HS+.7*L/lv","BLf()+.7*L/lv")
src=src[:_i]+_b+src[_j:]

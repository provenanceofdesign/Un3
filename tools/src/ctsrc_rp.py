# Contours spatial sources (Rin approved 12-14 18:00 UTC, "Intentional Geography Decisions" D1). Renderer '2026-12-14.ctsrc'.
# Runs after ctwater_rp.py (and after dgfix_rp/pal_rp: it finds the current RVER itself).
# New keys only, so saved pieces render exactly as before:
#   ctSrc   list of sources [type, x, y, reach, strength, direction deg, length, edge]  (missing/empty = none)
#   ctBase  Background land 0..1 (missing = 1 = the whole landform)
#   ctRough Edge detail 0..1 (missing = 0; only bends sources)
#   ctSeaH  Sea height: the water's own height on the land's scale, 0 = no sea (missing = the older Sea level share, unchanged)
import re as _re
_i=src.find('contours(x,W,H,r,C,o){const CTF');_j=src.find('\ncity(x,W,H,r,C,o){',_i);assert _i>0 and _j>_i;_b=src[_i:_j]
def TS(a,b,cnt=1):
  global _b
  assert _b.count(a)==cnt,(_b.count(a),a[:80]);_b=_b.replace(a,b)
# the prototype hook (ctsrc prototype) is replaced by the approved keys
TS("CCV>0?UWGEO.get(","CCV>0||CTGX?UWGEO.get(")
TS("riv:CRV,lake:CLK,carve:CCV})","riv:CRV,lake:CLK,carve:CCV,src:CTSRC,base:S.ctBase,rough:S.ctRough,seaH:S.ctSeaH})")
TS("const CLD=UWGEO.LANDS.includes(S.ctLand)?S.ctLand:'rolling',",
   "const CTSRC=Array.isArray(S.ctSrc)&&S.ctSrc.length?S.ctSrc:null,CTGX=!!CTSRC||S.ctBase!=null&&+S.ctBase<1||S.ctSeaH!=null&&S.ctSeaH!=='',CLD=UWGEO.LANDS.includes(S.ctLand)?S.ctLand:'rolling',")
# the Sea height row reads the height the renderer used for this piece (keyed by the piece's geography settings, so previews of other pieces never leak in)
TS("f=GEO?GEO.h:f0,HS=GEO?GEO.hs:-1;","f=GEO?GEO.h:f0,HS=GEO?GEO.hs:-1;try{UWGEO.HS.set(UWGEO.sig(S),HS)}catch(_){}")
src=src[:_i]+_b+src[_j:]
# renderer version (new pieces that use these keys are stamped; old pieces keep theirs)
_m=_re.search(r"const RVER='([^']+)';",src);assert _m
_old=_m.group(1);src=src.replace("const RVER='%s';"%_old,"const RVER='2026-12-14.ctsrc';",1)
assert src.count("'%s'];"%_old)==1
src=src.replace("'%s'];"%_old,"'%s','2026-12-14.ctsrc'];"%_old,1)

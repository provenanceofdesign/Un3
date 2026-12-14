# Contours defects C1/C3/C4 (Rin approved 12-14, decisions A and E). Renderer '2026-12-14.contours'; older art renders as before.
_i=src.find('contours(x,W,H,r,C,o){');assert _i>0 and src.count('contours(x,W,H,r,C,o){')==1
_j=src.find('\ncity(x,W,H,r,C,o){',_i);assert _j>_i;_b=src[_i:_j]
def TC(a,b,cnt=1):
  global _b
  assert _b.count(a)==cnt,(_b.count(a),a[:80]);_b=_b.replace(a,b)
TC("contours(x,W,H,r,C,o){","contours(x,W,H,r,C,o){const CTF=rverAtLeast('2026-12-14.contours'),CW=CTF?Math.sqrt(W*H):W,CH=CTF?Math.sqrt(W*H):H;")
# C1: noise in square units (sqrt(W*H)) so land isn't stretched by the canvas aspect
TC("const u=px/W*sc+ph,v=py/H*sc;","const u=px/CW*sc+ph,v=py/CH*sc;")
TC("u=px/W*s2+ph*.8,v=py/H*s2;","u=px/CW*s2+ph*.8,v=py/CH*s2;")
TC("fbm2(n2,px/W*s2*4+13,py/H*s2*4+7)","fbm2(n2,px/CW*s2*4+13,py/CH*s2*4+7)")
TC("fbm2(n3,px/W*s3-ph*.5+3.3,py/H*s3+9.1)","fbm2(n3,px/CW*s3-ph*.5+3.3,py/CH*s3+9.1)")
TC("fbm2(nq,px/W*2.2+40,py/H*2.2+40)","fbm2(nq,px/CW*2.2+40,py/CH*2.2+40)")
# C3: shading size no longer follows Label size
TC("const ds=Math.max(3.2,W/240)*(.7+o.cs/36)","const ds=Math.max(3.2,W/240)*(.7+(CTF?12:o.cs)/36)")
# C4: Letters use Latin only (no Contours control for writing systems); final Letters decision deferred to Expression
TC("chars=mk==='letters'?S.scripts.flatMap(k=>Array.from(SETS[k].c)):null","chars=mk==='letters'?(CTF?Array.from(SETS.latin.c):S.scripts.flatMap(k=>Array.from(SETS[k].c))):null")
src=src[:_i]+_b+src[_j:]
assert src.count("'2026-12-14.cityrank'];")==1
src=src.replace("'2026-12-14.cityrank'];","'2026-12-14.cityrank','2026-12-14.contours'];",1)
assert src.count("const RVER='2026-12-14.cityrank';")==1
src=src.replace("const RVER='2026-12-14.cityrank';","const RVER='2026-12-14.contours';")
# C2 follow-up: Patches is hidden when no shading uses it; these two starting points carried an unused Patches value (.4 = the default), so drop it
for _a in ("marks:'digits',ctSh:['peaks'],ctPatch:.4,","marks:'ones',ctSh:[],ctPatch:.4,"):
  assert src.count(_a)==1,_a;src=src.replace(_a,_a.replace("ctPatch:.4,",""))

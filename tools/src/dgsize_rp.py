# Diagram R1-R4 rework (Rin 12-14): (R1 curvature vs hatching is already separate in Lanes 2: its hatch no longer follows Bend), independent node size, type size,
# line weight and arrowhead size (R2). All new keys default to null = today's derivation from Size and Bend.
# Applied to the assembled page (the V2 renderers live in kr_draw.js, appended after the rp stage).
def DGSIZE(t):
  def _ra(a,b,n):
    nonlocal t
    assert t.count(a)==n,(a,t.count(a))
    t=t.replace(a,b)
  _ra("const L=Math.max(9,o.cs*1.1),fs=Math.max(10,o.cs*.9)","const L=Math.max(9,o.cs*1.1),fs=Math.max(10,o.cs*.9)*(S.dgTxt!=null?+S.dgTxt:1)",1)
  _ra("x.lineWidth=Math.max(1,o.cs/11);","x.lineWidth=Math.max(1,o.cs/11)*(S.dgLw!=null?+S.dgLw:1);",1)
  _ra("nr=NS==='dots'?Math.max(3,L*.42):0","nr=NS==='dots'?Math.max(3,L*.42*(S.dgNs!=null?+S.dgNs:1)):0",2)
  _ra("const hl=L*.6","const hl=L*.6*(S.dgAh!=null?+S.dgAh:1)",4)
  return t

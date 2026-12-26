# Diagram keeps its proportions at every canvas size (Rin 12-25, ten-medium review section 09: legibility, text scale, visual presence).
# Words, nodes and lines were a fixed number of pixels, so a diagram that filled a phone was a few specks on a desktop canvas and in a large export.
# New pieces measure them against the canvas: uwRel, the same measure City has used since 2026-12-14.relscale, is 1 on Rin's phone canvas, so on a phone Size means what it always meant.
# Applied to the assembled page, after DGSIZE.
def DGFRAME(t):
 def PG_(a,b,n=1):
  nonlocal t
  assert t.count(a)==n,('dgframe_rp',a[:90],t.count(a));t=t.replace(a,b)
 PG_("const RVER='2026-12-25.hold';","const RVER='2026-12-25.dgframe';")
 PG_("'2026-12-25.hold'];","'2026-12-25.hold','2026-12-25.dgframe'];")
 PG_("diagram(x,W,H,r,C,o){const L=Math.max(9,o.cs*1.1),fs=Math.max(10,o.cs*.9)*","diagram(x,W,H,r,C,o){const q=rverAtLeast('2026-12-25.dgframe')?uwRel(W,H):1;if(q!==1)o={...o,cs:o.cs*q};const L=Math.max(9*q,o.cs*1.1),fs=Math.max(10*q,o.cs*.9)*")
 PG_("x.lineWidth=Math.max(1,o.cs/11)*(S.dgLw","x.lineWidth=Math.max(Math.min(1,q),o.cs/11)*(S.dgLw")
 # A new palette or a new structure moves an older piece to the version it needs and no further, so its words and lines keep the size they had
 _n="S.rver=rverAtLeast('2026-12-25.palette')?S.rver:'2026-12-25.palette'"
 PG_("&&rverAtLeast('2026-12-21.sems'))S.rver=RVER;","&&rverAtLeast('2026-12-21.sems'))"+_n+";",2)
 PG_("if(S.kind==='diagram'&&STRUCT.has(k))S.rver=RVER;","if(S.kind==='diagram'&&STRUCT.has(k))"+_n+";")
 PG_("if(S.kind==='diagram')S.rver=RVER;S.preset='';","if(S.kind==='diagram')"+_n+";S.preset='';")
 PG_("T('cell','Size',5,64,1,v=>Math.round(v)+'px')]},\n  {id:'dgWords'","T('cell','Size',5,64,1,v=>Math.round(v)+(rverAtLeast('2026-12-25.dgframe')?'':'px'))]},\n  {id:'dgWords'")
 return t

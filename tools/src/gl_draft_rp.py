# Glyphs drawn lighter while a control or the art is held (gl_draft.js, Rin 12-26 21:42 UTC). The picture after release is the full one, as before.
def GD(a,b,n=1):
  global src
  assert src.count(a)==n,('gl_draft_rp',a[:80],src.count(a));src=src.replace(a,b)
GD("*(_gv?_gv(i,j):1),x=_c","*(_gv?GLD.size(_gv(i,j)):1),x=_c")
GD("{const ra=_gr?_gr(i,j,x,y):0;if(ra){const cs=Math.cos(ra),sn=Math.sin(ra),dx=-m.cx*Fz*f,dy=-m.cy*Fz*f;ctx.setTransform(k*f*cs/FQ,k*f*sn/FQ,-k*f*sn/FQ,k*f*cs/FQ,k*(x+cs*dx-sn*dy),k*(y+sn*dx+cs*dy))}else ctx.setTransform(k*f/FQ,0,0,k*f/FQ,k*(x-m.cx*Fz*f),k*(y-m.cy*Fz*f));",
 "{const ra=_gr?GLD.ang(_gr(i,j,x,y)):0;if(ra){const cs=Math.cos(ra),sn=Math.sin(ra),dx=-m.cx*Fz*f,dy=-m.cy*Fz*f;ctx.setTransform(k*f*cs/FQ,k*f*sn/FQ,-k*f*sn/FQ,k*f*cs/FQ,GLD.px(k*(x+cs*dx-sn*dy)),GLD.px(k*(y+sn*dx+cs*dy)))}else ctx.setTransform(k*f/FQ,0,0,k*f/FQ,GLD.px(k*(x-m.cx*Fz*f)),GLD.px(k*(y-m.cy*Fz*f)));")
GD("try{draw(q,W,H,k)}finally{if(fd)FM.draft=false}","GLD.on=GLD.want(G);try{draw(q,W,H,k)}finally{GLD.on=false;if(fd)FM.draft=false}")
# a screen whose own resolution is already the lowest a preview uses draws straight onto the canvas; that is a preview too, and the full picture follows
GD("{const t0=performance.now();draw(cx,W,H,dpr);uwLive.cost(performance.now()-t0,dpr);if(uwLive.ax)","{const t0=performance.now(),gd=GLD.on=uwLive.on()&&GLD.want(G);try{draw(cx,W,H,dpr)}finally{GLD.on=false}uwLive.cost(performance.now()-t0,dpr);if(uwLive.ax||gd)")

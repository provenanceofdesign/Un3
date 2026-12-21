# Glyphs Rotation: Aligned / Tilted / Scattered (Rin 12-11 Glyphs spec). Default Aligned draws exactly as before.
A="const mono=p.s[p.s.length-1];"
assert src.count(A)==1, src.count(A)
src=src.replace(A,A+"const _gr=typeof glRotFn==='function'?glRotFn():null;")
A="ctx.setTransform(k*f,0,0,k*f,k*(x-m.cx*Fz*f),k*(y-m.cy*Fz*f));ctx.fillText(c,0,0);"
assert src.count(A)==1, src.count(A)
src=src.replace(A,"{const ra=_gr?_gr(i,j):0;if(ra){const cs=Math.cos(ra),sn=Math.sin(ra),dx=-m.cx*Fz*f,dy=-m.cy*Fz*f;ctx.setTransform(k*f*cs,k*f*sn,-k*f*sn,k*f*cs,k*(x+cs*dx-sn*dy),k*(y+sn*dx+cs*dy))}else ctx.setTransform(k*f,0,0,k*f,k*(x-m.cx*Fz*f),k*(y-m.cy*Fz*f));ctx.fillText(c,0,0)}")

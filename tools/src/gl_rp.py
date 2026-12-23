# Glyphs, Rin 12-11 spec (glyph-loom/specs/type-glyphs.md). Every new key defaults to today's drawing.
# Rotation + Direction (gRot, gRotA, gDir), Size variety (gVar), Grid style (gGrid): draw loop, via gl_ui.js helpers.
# Character choice (gPick), Case (gCase), Edge softness (gEdge): compute().
def _r(a,b):
    global src
    assert src.count(a)==1,(a,src.count(a))
    src=src.replace(a,b)
_r("const mono=p.s[p.s.length-1];","const mono=p.s[p.s.length-1];const _gr=typeof glRotFn==='function'?glRotFn(g,W,H):null,_gv=typeof glVarFn==='function'?glVarFn():null,_gs=S.gGrid==='staggered'&&(!S.kind||S.kind==='glyphs');")
_r("ctx.setTransform(k*f,0,0,k*f,k*(x-m.cx*Fz*f),k*(y-m.cy*Fz*f));ctx.fillText(c,0,0);",
   "{const ra=_gr?_gr(i,j,x,y):0;if(ra){const cs=Math.cos(ra),sn=Math.sin(ra),dx=-m.cx*Fz*f,dy=-m.cy*Fz*f;ctx.setTransform(k*f*cs,k*f*sn,-k*f*sn,k*f*cs,k*(x+cs*dx-sn*dy),k*(y+sn*dx+cs*dy))}else ctx.setTransform(k*f,0,0,k*f,k*(x-m.cx*Fz*f),k*(y-m.cy*Fz*f));ctx.fillText(c,0,0)}")
_r("const f=fit(m,Fz,g.cw*0.96,g.ch*0.96),x=ox+(i+0.5)*g.cw,",
   "const f=fit(m,Fz,g.cw*0.96,g.ch*0.96)*(_gv?_gv(i,j):1),x=ox+(i+0.5+(_gs&&(j&1)?.5:0))*g.cw-(_gs?g.cw*.25:0),")
_r(" const V=new Float32Array(cols*rows),V0=new Float32Array(cols*rows),",
   " const _ge=S.gEdge==null||(S.kind&&S.kind!=='glyphs')?null:+S.gEdge,_gc=typeof glCaseFn==='function'?glCaseFn():null;\n const V=new Float32Array(cols*rows),V0=new Float32Array(cols*rows),")
_r("if(S.mask==='orb')m=1-sstep(orb[2]*0.75,orb[2]*1.15,R);",
   "if(S.mask==='orb')m=_ge==null?1-sstep(orb[2]*0.75,orb[2]*1.15,R):1-sstep(orb[2]*(0.97-0.44*_ge),orb[2]*(1.0+0.3*_ge),R);\n  else if(S.mask==='none'&&_ge>0)m=1-sstep(0.78-0.55*_ge,0.8,Math.hypot(X/asp*1.2,Y));")
_r("if(S.mask!=='none')v=S.mask==='glyph'","if(S.mask!=='none'||_ge>0)v=S.mask==='glyph'")
_r("const idx=Math.max(0,","const idx=S.gPick==='random'&&(!S.kind||S.kind==='glyphs')?Math.min(ramp.length-1,Math.floor(cellR(i+oi+7,j+oj+3)*ramp.length)):Math.max(0,")
_r("C[p]=ramp[idx];","C[p]=ramp[idx];if(_gc)C[p]=_gc(C[p]);")

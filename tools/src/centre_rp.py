# Glyphs letters stand in the middle of their place (Rin 12-27 18:15 UTC). Their size and centre were measured from the left edge but they were drawn from the middle,
# so each stood half its width too far left: big letters were cut off at the left edge only and lay over their neighbours. Renderer 2026-12-27.centre; older pieces draw as they did.
def CE(a,b,n=1):
  global src
  assert src.count(a)==n,('centre_rp',a[:80],src.count(a));src=src.replace(a,b)
CE("ctx.font=`${Fz*FQ}px ${STACK}`;ctx.textAlign='center';","ctx.font=`${Fz*FQ}px ${STACK}`;ctx.textAlign=GLS.hangOn()?'left':'center';")
# a very large letter that runs off an edge (GLS.hang): O = [side across, side down, share outside]
CE("for(const [i,j,n,c,K,A,Q] of g.B)","for(const [i,j,n,c,K,A,Q,O] of g.B)")
CE("if(bd)[x,y]=bd(x,y);","if(bd)[x,y]=bd(x,y);if(O){const r=_gr?_gr(i+(n>>1),j+(n>>1),x,y):0,a=Math.abs(Math.cos(r)),b=Math.abs(Math.sin(r)),w=(m.w*a+m.h*b)*Fz*f*(.5-O[2]),h=(m.w*b+m.h*a)*Fz*f*(.5-O[2]);if(O[0])x=O[0]<0?w:W-w;if(O[1])y=O[1]<0?h:H-h}")

# Palette size defect (spec palette-colourway-fixes.md section 1, Rin approved 12-13): palettes with fewer than 5 colours
# crashed every medium. 5-colour output is unchanged by construction; more than 5 now uses every colour in kindCols mediums.
RP("const st=p.s.map(hex),bg=hex(p.bg)","const st0=p.s.map(hex),st=st0.length>1?st0:[st0[0]||hex(p.a||p.bg),st0[0]||hex(p.a||p.bg)],bg=hex(p.bg)")
RP("cols:mono?[ink]:[safe(p.s[1]),safe(p.s[2]),safe(p.s[3]),safe(p.s[4]),safe(p.a)],raw:mono?[p.s[4],p.s[3]]:",
   "cols:mono?[ink]:[...(p.s.length>1?p.s.slice(1):p.s).map(safe),safe(p.a)],raw:mono?[p.s[p.s.length-1],p.s[Math.max(0,p.s.length-2)]]:")
RP(":byL.slice(1),rgba:(h,al)=>",":(byL.length>1?byL.slice(1):byL),rgba:(h,al)=>")
RP("byL[1+((hr(sid,i,16)*(byL.length-1))|0)]","byL[Math.min(byL.length-1,1+((hr(sid,i,16)*(byL.length-1))|0))]")

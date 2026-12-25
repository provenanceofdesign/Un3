# Creative review (Rin 12-25): Aurora and Diagram on every palette. New pieces only; anything saved before keeps its own version and draws as it did.
import re as _re
def PT_(a,b,n=1):
  global src
  assert src.count(a)==n,('palette_rp',a[:90],src.count(a));src=src.replace(a,b)
_old=_re.search(r"const RVER='([^']+)';",src).group(1)
PT_("const RVER='%s';"%_old,"const RVER='2026-12-25.palette';")
PT_("'%s'];"%_old,"'%s','2026-12-25.palette'];"%_old)
# Glow. On a pale background it laid a blurred copy over the picture, which took up to 45% of the contrast out of every fine line; on a coloured
# background it added the background to itself and changed the colour that was chosen. For these two mediums the halo now stays around the marks:
# Diagram's marks are drawn again on top of it, crisp and in their own colours, and Aurora's halo is the light alone, with the background taken out of it, so the curtains shine and the sky keeps its colour. Dark skies keep the light that adds up.
PT_("ctx.globalCompositeOperation=p.light?(nG?'source-over':'multiply'):'lighter';ctx.globalAlpha=Math.min(1,(p.light?(nG?0.34:0.18):0.42)*bq*1.7);",
 "const tg=(S.kind==='aurora'||S.kind==='diagram')&&tnNew()?relL(hex(p.bg)):0,tH=tg>.012||S.kind==='diagram'&&tnNew(),tL=S.kind==='aurora'&&tg>.012&&tg<=.3;if(tL){bx.globalCompositeOperation='difference';bx.fillStyle=p.bg;bx.fillRect(0,0,b.width,b.height)}ctx.globalCompositeOperation=tL?'lighter':tH?(S.kind==='diagram'?'source-over':'darken'):p.light?(nG?'source-over':'multiply'):'lighter';ctx.globalAlpha=Math.min(1,(tL?(tg>.05?.26:.42):tH?.6:p.light?(nG?0.34:0.18):0.42)*bq*1.7);")
PT_("  ctx.drawImage(b,0,0,W*k,H*k);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;","  ctx.drawImage(b,0,0,W*k,H*k);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;\n  if(tH&&S.kind==='diagram'){ctx.setTransform(k,0,0,k,0,0);drawKind(ctx,W,H);ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1}")
# Choosing a palette for a piece from v124 or later gives it this renderer (nothing else about these two mediums changed since then), so a pale palette doesn't wash out an older piece. Undo brings back its version too.
PT_("function pickMood(k){if(!PAL[k])return;S.pwBase=k;","function pickMood(k){if(!PAL[k])return;if((S.kind==='aurora'||S.kind==='diagram')&&rverAtLeast('2026-12-21.sems'))S.rver=RVER;S.pwBase=k;")
PT_("S={...keep,palette:k,bloom:0,sparks:0,secret:'',mono:false};","S={...keep,palette:k,bloom:0,sparks:0,secret:'',mono:false};if((S.kind==='aurora'||S.kind==='diagram')&&rverAtLeast('2026-12-21.sems'))S.rver=RVER;")

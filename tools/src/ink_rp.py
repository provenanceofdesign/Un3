# Glyphs picks its characters by ink, and sizes and centres them, from one table (ink.js), so a seed shows the same characters on every device (renderer 2026-12-26.ink).
# Older pieces keep the order their device measures, as before.
def IK(a,b,n=1):
  global src
  assert src.count(a)==n,('ink_rp',a[:80],src.count(a));src=src.replace(a,b)
IK("/* ---------- glyph metrics ---------- */\n","/* ---------- glyph metrics ---------- */\n"+open('ink.js').read()+
"""const inkFont=s=>glEach()?(SYMSET.has(s)?'clean':glFontFor(s)):S.font,inkOn=()=>rverAtLeast('2026-12-26.ink'),inkM={};
function rampOf(s){if(!inkOn())return SETS[s].ramp;const f=inkFont(s),k=f+'|'+s;if(!inkM[k]){const m=INK(f),a=Array.from(SETS[s].c).filter(c=>m.has(c)&&m.get(c).ink>0).sort((x,y)=>m.get(x).ink-m.get(y).ink);inkM[k]=a.length<3?Array.from(SETS[s].c):a}return inkM[k]}
/* a character's size and centre, for the font it is being drawn in */
function GM(c){if(!inkOn())return GL[c];const m=CHSTACK?glFKMap(curFont):null;return INK(m?m[glScriptOf(c)]||'clean':curFont).get(c)||GL[c]}
""")
IK("S.scripts.flatMap(k=>SETS[k].ramp.slice(-Math.ceil(SETS[k].ramp.length*0.4))).filter(c=>GL[c]&&GL[c].w>0.3)",
   "S.scripts.flatMap(k=>{const a=rampOf(k).slice(-Math.ceil(rampOf(k).length*0.4));if(!inkOn())return a;const m=INK(inkFont(k));return a.filter(c=>m.get(c).w>.3)}).filter(c=>GL[c]&&(inkOn()||GL[c].w>0.3))")
IK("const merged=[...new Set(order.flatMap(s=>SETS[s].ramp))].sort((a,b)=>GL[a].cov-GL[b].cov);",
   "const merged=inkOn()?[...new Map(order.flatMap(s=>{const m=INK(inkFont(s));return rampOf(s).map(c=>[c,(m.get(c)||{ink:0}).ink])})).entries()].sort((a,b)=>a[1]-b[1]).map(e=>e[0]):[...new Set(order.flatMap(s=>SETS[s].ramp))].sort((a,b)=>GL[a].cov-GL[b].cov);")
IK("(jit-0.5)*0.06)*k))]].ramp","(jit-0.5)*0.06)*k))])")
IK("ramp=SETS[order[GR[p]=Math.min(k-1,Math.floor(clamp(z+","ramp=rampOf(order[GR[p]=Math.min(k-1,Math.floor(clamp(z+")
IK("(jit-0.5)*0.08)*k))]].ramp","(jit-0.5)*0.08)*k))])")
IK("ramp=SETS[order[GR[p]=Math.min(k-1,Math.floor(clamp(u+","ramp=rampOf(order[GR[p]=Math.min(k-1,Math.floor(clamp(u+")
IK("g=GL[c]||GL[pool[0]],mc=","g=GM(c)||GM(pool[0]),mc=")
IK("const g=GL[gch];const Fz=","const g=GM(gch);const Fz=")
# The giant letter behind the grid is drawn eight times finer than the grid and averaged down: on the grid itself every device rounds its edges differently.
IK("function GM(c){","""const GQ=8,gfM=new Map();/* the last few letters are kept, so a moving piece does not make them again for every frame */
function gFine(mc,key){const hit=gfM.get(key);if(hit)return hit;const w=mc.width/GQ,h=mc.height/GQ,o=document.createElement('canvas');o.width=w;o.height=h;const x=o.getContext('2d'),I=x.createImageData(w,h),d=mc.getContext('2d').getImageData(0,0,mc.width,mc.height).data;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){let a=0;for(let v=0;v<GQ;v++)for(let u=0;u<GQ;u++)a+=d[((j*GQ+v)*mc.width+i*GQ+u)*4+3];const p=(j*w+i)*4;I.data[p]=I.data[p+1]=I.data[p+2]=255;I.data[p+3]=Math.round(a/GQ/GQ)}
 x.putImageData(I,0,0);const b=UWB.blur(o,.8);if(document.fonts.status==='loaded'){gfM.set(key,b);if(gfM.size>12)gfM.delete(gfM.keys().next().value)}return b}
function GM(c){""")
IK("mc=document.createElement('canvas');mc.width=cols;mc.height=rows;const m=mc.getContext('2d'),Fz=H0*.82","mc=document.createElement('canvas'),gq=inkOn()?GQ:1;mc.width=cols*gq;mc.height=rows*gq;const m=mc.getContext('2d'),Fz=H0*.82")
IK("m.scale(1/cw,1/ch);m.font=","m.scale(gq/cw,gq/ch);m.font=")
IK("const d=UWB.blur(mc,.8)","const d=(gq>1?gFine(mc,[c,curFont,cols,rows,cw,ch,x,y,turn,f].join()):UWB.blur(mc,.8))")
IK("const mc=document.createElement('canvas');mc.width=cols;mc.height=rows;const m=mc.getContext('2d');","const mc=document.createElement('canvas'),gq=inkOn()?GQ:1;mc.width=cols*gq;mc.height=rows*gq;const m=mc.getContext('2d');")
IK("m.scale(1/cw,1/ch);if(!uwDif())m.filter","m.scale(gq/cw,gq/ch);if(!uwDif()&&gq===1)m.filter")
IK("const d=(uwDif()?UWB.blur(mc,.8).getContext('2d'):m)","const d=(gq>1?gFine(mc,[gch,curFont,cols,rows,cw,ch,f].join()).getContext('2d'):uwDif()?UWB.blur(mc,.8).getContext('2d'):m)")
IK("const m=GL[c];if(!m)continue;","const m=GM(c);if(!m)continue;",src.count("const m=GL[c];if(!m)continue;"))
# Letters are set at sixteen times their size and scaled back, so small-size rounding of the font does not reach the picture.
IK("ctx.font=`${Fz}px ${STACK}`;ctx.textAlign='center';ctx.textBaseline='alphabetic';\n const mono","const FQ=inkOn()?16:1;ctx.font=`${Fz*FQ}px ${STACK}`;ctx.textAlign='center';ctx.textBaseline='alphabetic';\n const mono")
IK("_lf=s;ctx.font=`${Fz}px ${s}`","_lf=s;ctx.font=`${Fz*FQ}px ${s}`")
IK("ctx.setTransform(k*f*cs,k*f*sn,-k*f*sn,k*f*cs,k*(x+cs*dx-sn*dy),k*(y+sn*dx+cs*dy))}else ctx.setTransform(k*f,0,0,k*f,","ctx.setTransform(k*f*cs/FQ,k*f*sn/FQ,-k*f*sn/FQ,k*f*cs/FQ,k*(x+cs*dx-sn*dy),k*(y+sn*dx+cs*dy))}else ctx.setTransform(k*f/FQ,0,0,k*f/FQ,")
IK("if(CHSTACK)ctx.font=`${Fz}px ${CHSTACK(c)}`;","if(CHSTACK)ctx.font=`${Fz*FQ}px ${CHSTACK(c)}`;")
IK("ctx.setTransform(k*cs,k*sn,-k*sn,k*cs,k*(x+cs*dx-sn*dy)","ctx.setTransform(k*cs/FQ,k*sn/FQ,-k*sn/FQ,k*cs/FQ,k*(x+cs*dx-sn*dy)")

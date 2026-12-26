# Glyphs recomposition 12-25 (Rin), PROPOSAL, waits for approval: several giant letters that overlap, and their size (Shape > Letter), and large letters up to 24 lines.
# One letter at size 1 and large letters up to 12 lines draw exactly as before.
def G25(a,b,n=1):
  global src
  assert src.count(a)==n,('gl25_rp',a[:80],src.count(a));src=src.replace(a,b)
# Placement and characters have a chance of their own (sdPin, gl_ui.js). Without it both are the piece's seed and nothing moves.
G25("const base=hash(S.seed),r=rng(base)","const base=hash(sdA()),mbase=hash(sdM()),mown=glOn()&&sdM()!==S.seed,gbase=SDO?hash(S.seed):mbase,r=rng(base)")
G25("hash(a+S.seed)-hash(b+S.seed)","hash(a+sdM())-hash(b+sdM())")
G25("const jr=rng(base^0x77),cellR=(a,b)=>{let h=(Math.imul(a,0x27d4eb2d)^Math.imul(b,0x165667b1)^base)|0;","const jr=rng(base^0x77),cellR=(a,b,bs=base)=>{let h=(Math.imul(a,0x27d4eb2d)^Math.imul(b,0x165667b1)^bs)|0;")
G25("cellR(i+oi+7,j+oj+3)*ramp.length","cellR(i+oi+7,j+oj+3,mbase)*ramp.length")
# by ink amount: other characters of much the same weight
G25("(jit-0.5)*ramp.length*0.12)));","((mown?cellR(i+oi+7,j+oj+3,mbase):jit)-0.5)*ramp.length*(mown?.3:.12))));")
G25("  const gch=pool[Math.floor(rng(base^0xabc)()*pool.length)]||'永';\n",

"""  const gch=pool[Math.floor(rng(gbase^0xabc)()*pool.length)]||'永',giN=Math.max(1,Math.min(6,Math.round(+S.gGiN||1))),giS=+S.gGiS||1;
  if(giN>1||giS!==1){/* each letter is measured and placed on its own; where two overlap the tone turns over, so both outlines stay readable */
   const R=rng(base^0x61a),W0=cols*cw,H0=rows*ch,r0=rng(gbase^0xabc),RM=rng(gbase^0x61a);gm=new Float32Array(cols*rows);const at=[];
   for(let q=0;q<giN;q++){if(q)R();const c=pool[Math.floor((q?RM():r0())*pool.length)]||'永',g=GL[c]||GL[pool[0]],mc=document.createElement('canvas');mc.width=cols;mc.height=rows;const m=mc.getContext('2d'),Fz=H0*.82,f=fit(g,Fz,W0*.86,H0*.86)*giS*(giN>1?.62+.5*R():1),turn=giN>1?(R()-.5)*.5:0;
    let x=.5,y=.5;if(giN>1){let bd=-1;for(let t=0;t<12;t++){const a=.2+.6*R(),b=.22+.56*R(),d=at.length?Math.min(...at.map(p=>Math.abs(Math.hypot((p[0]-a)*W0/H0,p[1]-b)-.42))):0;if(bd<0||d<bd){bd=d;x=a;y=b}}at.push([x,y])}
    for(let t=0;t<26;t++)RM();/* the letters' own chance keeps step with the placement's */
    m.scale(1/cw,1/ch);m.font=`${Fz}px ${CHSTACK?CHSTACK(c):STACK}`;m.textAlign='left';m.fillStyle='#fff';m.translate(x*W0,y*H0);m.rotate(turn);m.scale(f,f);m.fillText(c,-g.cx*Fz,-g.cy*Fz);
    const d=UWB.blur(mc,.8).getContext('2d').getImageData(0,0,cols,rows).data;for(let i=0;i<gm.length;i++){const a=d[i*4+3]/255;gm[i]=gm[i]+a-2*gm[i]*a*.82}}
  }else{
""")
G25("m.fillText(gch,0,0);","m.fillText(gch,0,0);",1)
G25("getImageData(0,0,cols,rows).data;gm=new Float32Array(cols*rows);for(let i=0;i<gm.length;i++)gm[i]=d[i*4+3]/255;\n","getImageData(0,0,cols,rows).data;gm=new Float32Array(cols*rows);for(let i=0;i<gm.length;i++)gm[i]=d[i*4+3]/255;}\n")
G25("v=S.mask==='glyph'?v*(0.06+0.94*m)+0.22*m:","v=S.mask==='glyph'?+S.gGiN>1||S.gGiS&&+S.gGiS!==1?v*.4*m+.66*m:v*(0.06+0.94*m)+0.22*m:")

# What a re-roll keeps (glCast, gl_ui.js) needs the drawing's raw places and which script each letter came from.
G25("function compute0(W,H,t){\n","function compute0(W,H,t){return glCast(W,H,t)||compute1(W,H,t)}\nfunction compute1(W,H,t){\n")
G25("Q=new Uint8Array(cols*rows);\n","Q=new Uint8Array(cols*rows),GR=new Uint8Array(cols*rows);\n")
G25("ramp=SETS[order[Math.min(k-1,Math.floor(clamp(z+(jit-0.5)*0.06)*k))]].ramp;","ramp=SETS[order[GR[p]=Math.min(k-1,Math.floor(clamp(z+(jit-0.5)*0.06)*k))]].ramp;")
G25("ramp=SETS[order[Math.min(k-1,Math.floor(clamp(u+(jit-0.5)*0.08)*k))]].ramp;","ramp=SETS[order[GR[p]=Math.min(k-1,Math.floor(clamp(u+(jit-0.5)*0.08)*k))]].ramp;")
G25("fh:Math.round(S.cell*1.12)};g.B=GLS.big(g);return g;","fh:Math.round(S.cell*1.12)};if(SDO){g.GR=GR;g.Zz=Z}g.B=SDO&&SDO[2]?null:GLS.big(g);return g;")

# Glow over a pale ground veils small letters (glowOf, tone.js), and a dark starting point brings Glow. Choosing a pale palette for Glyphs or Score puts away the Glow the piece came with, and a dark one brings it back.
# A Glow someone set by hand is never touched. One step in History covers both.
G25("S.pwBase=k;pwReset();S.palette=k;S.preset='';sync();req();record()}",
 "glowFit(palBase(),k);S.pwBase=k;pwReset();S.palette=k;S.preset='';sync();req();record()}",1)

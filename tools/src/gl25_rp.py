# Glyphs recomposition 12-25 (Rin), PROPOSAL, waits for approval: several giant letters that overlap, and their size (Shape > Letter), and large letters up to 24 lines.
# One letter at size 1 and large letters up to 12 lines draw exactly as before.
def G25(a,b,n=1):
  global src
  assert src.count(a)==n,('gl25_rp',a[:80],src.count(a));src=src.replace(a,b)
G25("  const gch=pool[Math.floor(rng(base^0xabc)()*pool.length)]||'永';\n",
"""  const gch=pool[Math.floor(rng(base^0xabc)()*pool.length)]||'永',giN=Math.max(1,Math.min(6,Math.round(+S.gGiN||1))),giS=+S.gGiS||1;
  if(giN>1||giS!==1){/* each letter is measured and placed on its own; where two overlap the tone turns over, so both outlines stay readable */
   const R=rng(base^0x61a),W0=cols*cw,H0=rows*ch,r0=rng(base^0xabc);gm=new Float32Array(cols*rows);const at=[];
   for(let q=0;q<giN;q++){const c=pool[Math.floor((q?R():r0())*pool.length)]||'永',g=GL[c]||GL[pool[0]],mc=document.createElement('canvas');mc.width=cols;mc.height=rows;const m=mc.getContext('2d'),Fz=H0*.82,f=fit(g,Fz,W0*.86,H0*.86)*giS*(giN>1?.62+.5*R():1),turn=giN>1?(R()-.5)*.5:0;
    let x=.5,y=.5;if(giN>1){let bd=-1;for(let t=0;t<12;t++){const a=.2+.6*R(),b=.22+.56*R(),d=at.length?Math.min(...at.map(p=>Math.abs(Math.hypot((p[0]-a)*W0/H0,p[1]-b)-.42))):0;if(bd<0||d<bd){bd=d;x=a;y=b}}at.push([x,y])}
    m.scale(1/cw,1/ch);m.font=`${Fz}px ${CHSTACK?CHSTACK(c):STACK}`;m.textAlign='left';m.fillStyle='#fff';m.translate(x*W0,y*H0);m.rotate(turn);m.scale(f,f);m.fillText(c,-g.cx*Fz,-g.cy*Fz);
    const d=UWB.blur(mc,.8).getContext('2d').getImageData(0,0,cols,rows).data;for(let i=0;i<gm.length;i++){const a=d[i*4+3]/255;gm[i]=gm[i]+a-2*gm[i]*a*.82}}
  }else{
""")
G25("m.fillText(gch,0,0);","m.fillText(gch,0,0);",1)
G25("getImageData(0,0,cols,rows).data;gm=new Float32Array(cols*rows);for(let i=0;i<gm.length;i++)gm[i]=d[i*4+3]/255;\n","getImageData(0,0,cols,rows).data;gm=new Float32Array(cols*rows);for(let i=0;i<gm.length;i++)gm[i]=d[i*4+3]/255;}\n")
G25("v=S.mask==='glyph'?v*(0.06+0.94*m)+0.22*m:","v=S.mask==='glyph'?+S.gGiN>1||S.gGiS&&+S.gGiS!==1?v*.4*m+.66*m:v*(0.06+0.94*m)+0.22*m:")

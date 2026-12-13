/* ===== Aurora sky materials (12-12 refinement): star shapes, moon, soft clouds, vector symbols.
   All default off / today's values; the base renderer calls these only when a key is set. ===== */
(()=>{const TAU=Math.PI*2;
 const rgbA=(h,a)=>{const [R,G,B]=hex(h);return`rgba(${R},${G},${B},${a})`},mixH=(a,b,k)=>{const A=hex(a),B=hex(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')};
 /* star shapes (r = the dot radius the base would use) */
 window.__auStar=(x,sh,sx,sy,r,i,sid)=>{if(sh==='mixed')sh=['dot','dot','cross','diamond','sparkle','star'][(hr(sid,i,20)*6)|0];
  if(sh==='dot'||!sh){x.beginPath();x.arc(sx,sy,r,0,TAU);x.fill();return}const s=r*2.4;x.beginPath();
  if(sh==='cross'){x.save();x.strokeStyle=x.fillStyle;x.lineWidth=Math.max(.5,r*.55);x.lineCap='round';x.moveTo(sx-s,sy);x.lineTo(sx+s,sy);x.moveTo(sx,sy-s);x.lineTo(sx,sy+s);x.stroke();x.restore();return}
  if(sh==='diamond'){x.moveTo(sx,sy-s);x.lineTo(sx+s*.55,sy);x.lineTo(sx,sy+s);x.lineTo(sx-s*.55,sy);x.closePath();x.fill();return}
  if(sh==='sparkle'){const k=s*.18;x.moveTo(sx,sy-s);x.quadraticCurveTo(sx+k,sy-k,sx+s,sy);x.quadraticCurveTo(sx+k,sy+k,sx,sy+s);x.quadraticCurveTo(sx-k,sy+k,sx-s,sy);x.quadraticCurveTo(sx-k,sy-k,sx,sy-s);x.fill();return}
  for(let q=0;q<10;q++){const a=-Math.PI/2+q*Math.PI/5,rr=q%2?s*.42:s;q?x.lineTo(sx+Math.cos(a)*rr,sy+Math.sin(a)*rr):x.moveTo(sx+Math.cos(a)*rr,sy+Math.sin(a)*rr)}x.closePath();x.fill()};
 /* layered sky: 'behind' (after stars, before curtains) and 'front' (after the curtains) */
 window.__auPost=(x,W,H,o,layer)=>{const p=PALE(),sid=o.sid,P=p.s.filter(Boolean),lum=h=>relL(hex(h)),byL=[...P].sort((a,b)=>lum(a)-lum(b)),top=byL[byL.length-1],bg=p.bg,light=lum(bg)>.4,mn=Math.min(W,H);
  if(layer==='behind'){if(S.auMoon==='on')moon(x,W,H,mn,top,bg,light);if(Array.isArray(S.auSym)&&S.auSym.length)symbols(x,W,H,mn,sid,byL,top,bg)}
  const CL=S.auCld||'off';if(CL!=='off'&&(S.auCldPos||'front')===layer)clouds(x,W,H,mn,sid,CL,byL,top,bg,light)};
 function moon(x,W,H,mn,top,bg,light){const ph=Math.max(-1,Math.min(1,S.auMPh==null?.35:+S.auMPh)),r=mn*(S.auMSz==null?.07:+S.auMSz),cx=W*(S.auMX==null?.74:+S.auMX),cy=H*(S.auMY==null?.2:+S.auMY),halo=S.auMHalo==null?.4:+S.auMHalo,lit=light?mixH(top,'#000000',.35):mixH(top,'#ffffff',.42),k=Math.abs(ph);
  if(halo>0){x.save();x.globalCompositeOperation=light?'source-over':'lighter';const g=x.createRadialGradient(cx,cy,r*.9,cx,cy,r*(2+halo*6));g.addColorStop(0,rgbA(lit,.28*halo));g.addColorStop(.35,rgbA(lit,.1*halo));g.addColorStop(1,rgbA(lit,0));x.fillStyle=g;x.fillRect(cx-r*9,cy-r*9,r*18,r*18);x.restore()}
  if(k<.02)return;const sc=x.getTransform().a||1,c=document.createElement('canvas'),R=Math.ceil(r*sc)+2;c.width=c.height=R*2;const m=c.getContext('2d');m.translate(R,R);m.scale(sc,sc);
  /* lit shape = half disc on the lit side + terminator ellipse (removed for a crescent, added past half) */
  const sd=ph>=0?1:-1,ex=r*Math.abs(1-2*k);m.fillStyle=lit;m.beginPath();m.arc(0,0,r,-Math.PI/2,Math.PI/2,sd<0);m.closePath();m.fill();
  m.beginPath();m.ellipse(0,0,Math.max(.01,ex),r,0,0,TAU);if(k<.5){m.globalCompositeOperation='destination-out';m.fill()}else{m.fill()}
  m.globalCompositeOperation='source-atop';const g2=m.createRadialGradient(-r*.3*sd,-r*.3,r*.1,0,0,r*1.05);g2.addColorStop(0,'rgba(255,255,255,.12)');g2.addColorStop(1,'rgba(0,0,0,.12)');m.fillStyle=g2;m.fillRect(-r,-r,r*2,r*2);
  for(let q=0;q<5;q++){m.fillStyle='rgba(0,0,0,.07)';m.beginPath();m.arc((hr(7,q,1)-.5)*r*1.2,(hr(7,q,2)-.5)*r*1.2,r*(.08+.12*hr(7,q,3)),0,TAU);m.fill()}
  x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=.9;x.drawImage(c,Math.round(cx*sc-R),Math.round(cy*sc-R));x.restore()}
 /* clouds: many translucent soft shapes on their own layer, blurred, lit from above by the brightest palette colour */
 function clouds(x,W,H,mn,sid,CL,byL,top,bg,light){const amt=S.auCldAmt==null?.4:+S.auCldAmt,yc=H*(S.auCldY==null?.72:+S.auCldY),sc=x.getTransform().a||1,c=document.createElement('canvas');c.width=Math.ceil(W*sc);c.height=Math.ceil(H*sc);const m=c.getContext('2d');m.scale(sc,sc);
  const sat=h=>{const [r,g,b]=hex(h),mx=Math.max(r,g,b),mn2=Math.min(r,g,b);return mx?(mx-mn2)/mx*(mx/255):0},aur=[...byL].sort((a,b)=>sat(b)-sat(a))[0]||top,body=light?mixH(bg,'#000000',.12):mixH(bg,'#000000',.35),rim=light?mixH(bg,'#ffffff',.6):mixH(mixH(aur,top,.35),bg,.35),R=(i,q)=>hr(sid^0x1b873593,i,q),band=H*(.08+.22*amt);
  const puff=(px,py,rx,ry,al)=>{const g=m.createLinearGradient(0,py-ry,0,py+ry);if(light){g.addColorStop(0,rgbA(rim,al));g.addColorStop(.45,rgbA(body,al));g.addColorStop(1,rgbA(body,al*.85))}else{g.addColorStop(0,rgbA(body,al*1.1));g.addColorStop(.55,rgbA(mixH(body,rim,.35),al));g.addColorStop(1,rgbA(rim,al*1.05))}m.fillStyle=g;m.beginPath();m.ellipse(px,py,rx,ry,0,0,TAU);m.fill()};
  if(CL==='haze'){const g=m.createLinearGradient(0,yc-band*1.6,0,yc+band*1.6);g.addColorStop(0,rgbA(body,0));g.addColorStop(.5,rgbA(body,.55*amt+.15));g.addColorStop(1,rgbA(body,0));m.fillStyle=g;m.fillRect(0,0,W,H);for(let i=0;i<40;i++)puff(W*R(i,1),yc+(R(i,2)-.5)*band*2,W*(.15+.2*R(i,3)),band*(.3+.4*R(i,4)),.12*amt+.04);m.filter='none'}
  else{const n=Math.round((CL==='fluffy'?3:CL==='wispy'?6:4)*(.5+amt*1.5));
   for(let i=0;i<n;i++){const cx=W*(-.1+1.2*R(i,1)),cy=yc+(R(i,2)-.5)*band*2;
    if(CL==='wispy'){const len=W*(.3+.4*R(i,3)),th=H*(.009+.014*R(i,4)),sl=(R(i,5)-.5)*.12;for(let q=0;q<9;q++){const t=q/8-.5;puff(cx+t*len,cy+t*len*sl+Math.sin(q*1.7+i)*th*.8,len*(.12+.1*R(i*9+q,6)),th*(.7+.6*R(i*9+q,7)),.22+.2*amt)}}
    else if(CL==='layered'){const len=W*(.5+.5*R(i,3)),th=H*(.016+.024*R(i,4));for(let q=0;q<14;q++){const t=q/13-.5;puff(cx+t*len,cy+Math.sin(t*3+i)*th*.6,len*(.09+.06*R(i*14+q,6)),th*(.8+.5*R(i*14+q,7)),.2+.18*amt)}}
    else{const wd=mn*(.3+.3*R(i,3)),ht=wd*.32;for(let q=0;q<16;q++){const t=R(i*16+q,6),bx=cx+(t-.5)*wd,hump=Math.sin(Math.PI*t),rr=ht*(.35+.65*hump)*(.6+.5*R(i*16+q,7));puff(bx,cy-rr*.55*hump,rr*1.15,rr,.14+.12*amt);puff(bx+rr*.3,cy-rr*.3*hump,rr*.7,rr*.55,.06+.06*amt)}m.fillStyle=rgbA(body,.18+.1*amt);m.beginPath();m.ellipse(cx,cy+ht*.15,wd*.55,ht*.28,0,0,TAU);m.fill()}}}
  x.save();x.setTransform(1,0,0,1,0,0);x.filter=`blur(${Math.max(1,Math.round((CL==='fluffy'?2.5:CL==='haze'?12:3)*sc*Math.max(1,W/700)))}px)`;x.globalAlpha=1;x.drawImage(c,0,0);x.filter='none';x.restore()}
 /* vector symbols lit by the sky: soft glow, palette tint, never flat stickers */
 function symbols(x,W,H,mn,sid,byL,top,bg){const L=S.auSym,hero=(S.auSymMode||'scatter')==='hero',n=hero?1:Math.max(1,Math.min(12,Math.round(S.auSymN==null?3:+S.auSymN))),R=(i,q)=>hr(sid^0x27d4eb2d,i,q),cols=byL.slice(1);
  for(let i=0;i<n;i++){const k=L[(R(i,1)*L.length)|0],s=mn*(hero?.085:(.029+.035*R(i,2))),cx=hero?W*(.25+.5*R(i,3)):W*(.08+.84*R(i,3)),cy=hero?H*(.18+.2*R(i,4)):H*(.06+.5*R(i,4)),col=cols[(R(i,5)*cols.length)|0]||top,hi=mixH(col,'#ffffff',.55),dk=mixH(col,bg,.6);
   x.save();x.globalCompositeOperation='lighter';const gl=x.createRadialGradient(cx,cy,0,cx,cy,s*3);gl.addColorStop(0,rgbA(col,.22));gl.addColorStop(1,rgbA(col,0));x.fillStyle=gl;x.fillRect(cx-s*3,cy-s*3,s*6,s*6);x.restore();x.save();
   if(k==='planet'){const tl=-.35+R(i,6)*.3,ring=(back)=>{x.save();x.translate(cx,cy);x.rotate(tl);x.beginPath();x.ellipse(0,0,s*1.9,s*.48,0,back?Math.PI:0,back?TAU:Math.PI);x.strokeStyle=rgbA(hi,.75);x.lineWidth=Math.max(.8,s*.12);x.stroke();x.lineWidth=Math.max(.5,s*.05);x.strokeStyle=rgbA(hi,.4);x.beginPath();x.ellipse(0,0,s*1.55,s*.38,0,back?Math.PI:0,back?TAU:Math.PI);x.stroke();x.restore()};
    ring(true);const g=x.createRadialGradient(cx-s*.4,cy-s*.4,s*.1,cx,cy,s);g.addColorStop(0,hi);g.addColorStop(.7,col);g.addColorStop(1,dk);x.fillStyle=g;x.beginPath();x.arc(cx,cy,s,0,TAU);x.fill();x.save();x.beginPath();x.arc(cx,cy,s,0,TAU);x.clip();x.globalAlpha=.18;x.fillStyle=dk;for(let q=-2;q<=2;q++){x.fillRect(cx-s,cy+q*s*.36-s*.06,s*2,s*.12)}x.restore();ring(false)}
   else if(k==='saucer'){const g=x.createLinearGradient(cx,cy-s*.3,cx,cy+s*.3);g.addColorStop(0,hi);g.addColorStop(1,dk);x.fillStyle=g;x.beginPath();x.ellipse(cx,cy,s*1.5,s*.34,0,0,TAU);x.fill();x.fillStyle=rgbA(hi,.55);x.beginPath();x.ellipse(cx,cy-s*.18,s*.6,s*.5,0,Math.PI,TAU);x.fill();
    x.globalCompositeOperation='lighter';for(let q=-2;q<=2;q++){x.fillStyle=rgbA(hi,.9);x.beginPath();x.arc(cx+q*s*.5,cy+s*.05,Math.max(.6,s*.07),0,TAU);x.fill()}const bm=x.createLinearGradient(cx,cy,cx,cy+s*3);bm.addColorStop(0,rgbA(col,.18));bm.addColorStop(1,rgbA(col,0));x.fillStyle=bm;x.beginPath();x.moveTo(cx-s*.4,cy+s*.2);x.lineTo(cx+s*.4,cy+s*.2);x.lineTo(cx+s*1.1,cy+s*3);x.lineTo(cx-s*1.1,cy+s*3);x.closePath();x.fill()}
   else if(k==='comet'){const a=Math.PI*(.1+.25*R(i,7)),tl=s*(6+4*R(i,8));x.globalCompositeOperation='lighter';for(let q=0;q<3;q++){const g=x.createLinearGradient(cx,cy,cx-Math.cos(a)*tl,cy-Math.sin(a)*tl);g.addColorStop(0,rgbA(q?col:hi,.5-q*.12));g.addColorStop(1,rgbA(col,0));x.strokeStyle=g;x.lineWidth=s*(.9-q*.25);x.lineCap='round';x.beginPath();x.moveTo(cx,cy);x.lineTo(cx-Math.cos(a+(q-1)*.05)*tl,cy-Math.sin(a+(q-1)*.05)*tl);x.stroke()}x.fillStyle=hi;x.beginPath();x.arc(cx,cy,s*.32,0,TAU);x.fill()}
   else{x.globalCompositeOperation='lighter';x.fillStyle=hi;window.__auStar(x,'sparkle',cx,cy,s*.45,i,sid);x.globalAlpha=.5;window.__auStar(x,'sparkle',cx+s*1.1,cy-s*.8,s*.18,i,sid)}
   x.restore()}}
})();

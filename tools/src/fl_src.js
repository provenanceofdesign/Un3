/* ===== Flow: where the field's centre is, and the sources that bend it (v124, Rin 12-21: "Flow: creative control and intuitive behaviour").
   flCtr [x, y] or null (the seed picks it). flSrc [[type, x, y, reach, strength, direction], ...], empty = the field alone, drawn exactly as before.
   A source takes over smoothly inside its reach and has no effect past it, so what you place changes only what is near it.
   rock (12-25): a round body the paths flow round; FLO.ROCK is its share of the reach. ===== */
const FLO={ROCK:.42,centre(){const c=S.flCtr;if(Array.isArray(c))return c;const id=hash(S.seed+'|k');return[.3+.4*hr(id,7,1),.3+.4*hr(id,7,2)]},
 bend(ang,W,H){const L=(Array.isArray(S.flSrc)?S.flSrc:[]).filter(s=>Array.isArray(s)&&+s[4]>0);if(!L.length)return ang;const M=Math.sqrt(W*H),Q=L.map(s=>({k:s[0],x:s[1]*W,y:s[2]*H,r:Math.max(1,s[3]*M),w:Math.min(1,+s[4]),a:(+s[5]||0)*Math.PI/180}));
  return(px,py)=>{const a=ang(px,py);let x=Math.cos(a),y=Math.sin(a);for(const s of Q){const dx=px-s.x,dy=py-s.y,d=Math.hypot(dx,dy),t=d/s.r;if(t>=1)continue;const f=1-t*t,w=Math.min(1,s.w*f*f*1.6);let ux,uy;
   if(s.k==='rock'){/* paths part round it: the flow past a round body, faded out at its reach */const b=s.r*FLO.ROCK*s.w,q=d||1,n1=dx/q,n2=dy/q,g=Math.min(1,b*b/(q*q))*Math.min(1,(1-t)*2.2),dn=2*(x*n1+y*n2);x+=g*(x-dn*n1);y+=g*(y-dn*n2);continue}
   if(s.k==='stream'){ux=Math.cos(s.a);uy=Math.sin(s.a)}else{const q=d||1,rx=dx/q,ry=dy/q;if(s.k==='pull'){ux=-rx;uy=-ry}else if(s.k==='push'){ux=rx;uy=ry}else{const g=s.k==='whirlL'?-1:1;ux=-ry*g-rx*.12;uy=rx*g-ry*.12}}
   x=x*(1-w)+ux*w;y=y*(1-w)+uy*w}return Math.atan2(y,x)}}};

/* ===== Flow anchored paths (Rin 12-17). Each path has a fixed id from its anchor cell, counted from the centre of the
   artwork in spacing units, so changing density, length or the frame moves paths instead of reshuffling them.
   Paths are never dropped for crowding: where many run together they fade, counted once per path per cell. ===== */
function FL_ANCHOR(g){const {W,H,M,OUT,FIN,dsep,st,Lmax,ang,sid,ov}=g;const out=[];
 const nI=Math.ceil((W/2+M)/dsep),nJ=Math.ceil((H/2+M)/dsep),cs=dsep*.5,GW=Math.ceil((W+2*M)/cs)+1,cnt=new Map();
 for(let gj=-nJ;gj<=nJ;gj++)for(let gi=-nI;gi<=nI;gi++){const k=((gi+2048)*4099+(gj+2048))|0,R=q=>hr(sid^0x2f6b,k,q);
  const sx=W/2+(gi+R(2)-.5)*dsep,sy=H/2+(gj+R(3)-.5)*dsep;if(sx<-M||sx>W+M||sy<-M||sy>H+M||FIN!=null&&OUT(sx,sy))continue;
  const pts=[];for(const dir of [-1,1]){let px=sx,py=sy;const arr=[];for(let i=0;i<Lmax;i++){const a2=ang(px,py);px+=Math.cos(a2)*st*dir;py+=Math.sin(a2)*st*dir;if(OUT(px,py))break;arr.push(px,py)}
   if(dir<0){for(let i=arr.length-2;i>=0;i-=2)pts.push(arr[i],arr[i+1]);pts.push(sx,sy)}else pts.push(...arr)}
  const N=pts.length/2;if(N<6)continue;const pr=R(9),cells=new Int32Array(N),seen=new Set();for(let i=0;i<N;i++){const c=Math.floor((pts[2*i+1]+M)/cs)*GW+Math.floor((pts[2*i]+M)/cs);cells[i]=c;if(!seen.has(c)){seen.add(c);let a=cnt.get(c);if(!a)cnt.set(c,a=[]);a.push(pr)}}
  out.push({k,pts,cells,pr})}
 /* each cell lets its highest-priority paths show (priority comes from the path id, so the result never depends on drawing order);
    the rest fade out there and come back where they have room. Path overlap lets more through. */
 const allow=1+Math.round(3*Math.max(0,Math.min(1,ov)));
 for(const P of out){const N=P.cells.length,fa=new Float32Array(N);for(let i=0;i<N;i++){const a=cnt.get(P.cells[i]);let rk=0;for(const q of a)if(q>P.pr)rk++;fa[i]=rk<allow?1:0}
  for(let pass=0;pass<3;pass++)for(let i=1;i<N-1;i++)fa[i]=Math.min(fa[i],(fa[i-1]+fa[i]*2+fa[i+1])/4);P.fa=fa;delete P.cells}
 return out}

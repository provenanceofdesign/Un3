/* ===== City Forms + Massing (Rin 12-13 decision C; mechanisms approved 12-14, visuals still open for art review).
   Forms (cyForms): which shapes a tower may take. Empty = today's towers. Plain keeps today's tower in the mix.
   Massing (cyMass): Per lot (today) or Per block = one volume per street block, with Terraces (cyTerr 1-4).
   Abstract field and Miniature are untouched. ===== */
const CY_WIN={zig:.3,spire:.55,portal:0,wedge:.45,terr:.4};
function CY_POST(objs,g){if(S.kind!=='city'||(S.cyLay||'grid')==='abstract')return;const F=(Array.isArray(S.cyForms)?S.cyForms:[]).filter(f=>f!=='plain'||1);
 const H32=(a,b,c)=>{let h=(a*374761393+b*668265263+c*2147483647)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296};
 if(S.cyMass==='blocks'){const grp=new Map();for(const ob of objs){if(ob.k!=='tower'&&ob.k!=='house')continue;if(ob.i===g.LMi&&ob.j===g.LMj)continue;const [bi,bj]=g.blockId(Math.floor(ob.i),Math.floor(ob.j));const k=bi+'_'+bj;if(!grp.has(k))grp.set(k,[]);grp.get(k).push(ob)}
  const rm=new Set(),add=[];for(const L of grp.values()){if(L.length<2)continue;let i0=1e9,i1=-1e9,j0=1e9,j1=-1e9,hm=0,hs=0;for(const o of L){i0=Math.min(i0,o.i);i1=Math.max(i1,o.i);j0=Math.min(j0,o.j);j1=Math.max(j1,o.j);hm=Math.max(hm,o.h);hs+=o.h;rm.add(o)}
   const U=i1-i0+1,V=j1-j0+1,m=.1,h=Math.min(hm,hs/L.length*1.4),n=Math.max(1,Math.min(4,+S.cyTerr||1));
   add.push({k:'tower',i:i0,j:j0,u0:m,v0:m,u1:U-m,v1:V-m,h,col:L[0].col,R:L[0].R,d:i1+j1+1,dk:g.DEP(i1+.5,j1+.5),form:n>1?'terr':null,tiers:n})}
  for(let q=objs.length-1;q>=0;q--)if(rm.has(objs[q]))objs.splice(q,1);objs.push(...add)}
 if(F.length)for(const ob of objs){if(ob.k!=='tower'||ob.form||(ob.i===g.LMi&&ob.j===g.LMj))continue;const f=F[(H32(Math.round(ob.i*7),Math.round(ob.j*7),11)*F.length)|0];if(f&&f!=='plain')ob.form=f}}
function CY_FORM(f,G,ob){const {box,quad,sh,P,VF,UF,KV,KU,qk}=G,{i,j,u0,v0,u1,v1,h,col}=ob;const p_=(u,v,z)=>P(i+u,j+v,z);
 const rr=k=>{let x=(Math.round(ob.i*7)*374761393+Math.round(ob.j*7)*668265263+k*2147483647)|0;x=Math.imul(x^(x>>>13),1274126177);x^=x>>>16;return(x>>>0)/4294967296};
 if(f==='terr'){const n=ob.tiers||2,sz=Math.min(u1-u0,v1-v0);let z=0;for(let t=0;t<n;t++){const ins=t*sz*.36/Math.max(1,n-1),z1=h*(t===0?.45:.45+.55*t/(n-1));box(i,j,u0+ins,v0+ins,u1-ins,v1-ins,z,z1,t%2?sh(col,.94):col);z=z1}return h}
 if(f==='zig'){const n=3+((rr(12)*3)|0);let z=0;for(let t=0;t<n;t++){const ins=t*.075,z1=h*(t+1)/n;box(i,j,u0+ins,v0+ins,u1-ins,v1-ins,z,z1,col);z=z1}return h}
 if(f==='portal'){const a=rr(13)<.5,w=.22,zl=h*.68;if(a){box(i,j,u0,v0,u0+w*(u1-u0),v1,0,zl,col);box(i,j,u1-w*(u1-u0),v0,u1,v1,0,zl,col)}else{box(i,j,u0,v0,u1,v0+w*(v1-v0),0,zl,col);box(i,j,u0,v1-w*(v1-v0),u1,v1,0,zl,col)}box(i,j,u0,v0,u1,v1,zl,h,col);return h}
 if(f==='wedge'){const a=rr(14)<.5,zA=a?h:h*.45,zB=a?h*.45:h,vv=VF?v1:v0,uu=UF?u1:u0,zu=UF?zB:zA;
  qk(KV,-1,0);quad(p_(u0,vv,zA),p_(u1,vv,zB),p_(u1,vv,0),p_(u0,vv,0),sh(col,KV));qk(KU,1,0);quad(p_(uu,v0,zu),p_(uu,v1,zu),p_(uu,v1,0),p_(uu,v0,0),sh(col,KU));qk(1,-1,1);quad(p_(u0,v0,zA),p_(u1,v0,zB),p_(u1,v1,zB),p_(u0,v1,zA),sh(col,a?1.08:.96));return Math.max(zA,zB)}
 if(f==='spire'){box(i,j,u0,v0,u1,v1,0,h*.55,col);const c=(u0+u1)/2,d=(v0+v1)/2;box(i,j,c-.12,d-.12,c+.12,d+.12,h*.55,h*1.25,col);box(i,j,c-.03,d-.03,c+.03,d+.03,h*1.25,h*1.7,col);return h*1.7}
 box(i,j,u0,v0,u1,v1,0,h,col);return h}

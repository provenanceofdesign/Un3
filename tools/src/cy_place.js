/* ===== City: things you place, and where the city sits (v124, Rin 12-21: "City: composition and spatial manipulation").
   cyPut [[type, u, v, amount], ...]  type: tower | park | lake | square. u, v = ground position around the middle of the city, in short sides of the frame, so a
         place stays with its streets when you turn the view and keeps its spot when the frame or the scale changes. amount = tower height or radius, in short sides.
   cyPk  [u, v]  where the heights rise towards (Toward a centre, Ripple). null = the middle of the frame, as before
   cyCtr [x, y, size]  where a cluster, island, scattered city or miniature sits in the frame, and how big. null = centred and fitted, as before
   townCity leaves the projection of its last picture in CYP.view, so the handles sit exactly on what is drawn. ===== */
const CYP=(()=>{const view={},key=(W,H)=>Math.round(W/H*200);let last=null;
 const note=v=>{view[key(v.W,v.H)]=v;last=v};
 const cur=()=>{const c=document.getElementById('cv'),r=c&&c.getBoundingClientRect();return r&&r.height&&view[key(r.width,r.height)]||last};
 const list=()=>Array.isArray(S.cyPut)?S.cyPut.filter(p=>Array.isArray(p)&&p.length>3):[];
 const toF=(v,a,b)=>{const m=Math.min(v.W,v.H),x=v.W/2+(a*v.cA-b*v.sA)*m,y=v.H/2+(a*v.sA+b*v.cA)*m*v.kY;return[(v.FX+v.FK*x)/v.W,(v.FY+v.FK*y)/v.H]};
 const toG=(v,fx,fy)=>{const m=Math.min(v.W,v.H),x=(fx*v.W-v.FX)/v.FK,y=(fy*v.H-v.FY)/v.FK,p=(x-v.W/2)/m,q=(y-v.H/2)/m/Math.max(.12,v.kY);return[+(p*v.cA+q*v.sA).toFixed(4),+(-p*v.sA+q*v.cA).toFixed(4)]};
 /* renderer side: turn the places into tiles. g: {tiles, c0, Lg, W, H} */
 const tile=(g,p)=>{const m=Math.min(g.W,g.H)/g.Lg;return[g.c0+p[1]*m,g.c0+p[2]*m]};
 function ground(g){for(const p of list()){if(p[0]==='tower')continue;const [ci,cj]=tile(g,p),R=Math.max(.6,p[3]*Math.min(g.W,g.H)/g.Lg);for(const t of g.tiles.values()){if(t.t==='void'||Math.hypot(t.i+.5-ci,t.j+.5-cj)>R)continue;t.t=p[0]==='park'?'park':p[0]==='lake'?'water':'plaza'}}}
 function towers(g){const M=new Map();for(const p of list()){if(p[0]!=='tower')continue;const [ci,cj]=tile(g,p);let b=null,bd=1e9;for(const t of g.tiles.values()){if(t.t==='void'||M.has(t.i*4096+t.j))continue;const d=Math.hypot(t.i+.5-ci,t.j+.5-cj)+(t.t==='lot'?0:.45);if(d<bd){bd=d;b=t}}if(b&&bd<4){b.t='lot';M.set(b.i*4096+b.j,Math.max(.01,p[3])*Math.min(g.W,g.H))}}return M}
 return{note,cur,list,toF,toG,ground,towers}})();

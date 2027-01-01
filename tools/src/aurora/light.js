/* ===== Shaped light (from the Aurora lab, 12-22; in the app from v171). Light drawn from a path instead of a curtain row.
   A formation = a path + how light leaves it. It draws into the same light layer as the curtains (AOC), so the sky,
   stars, moon, horizon, reflection, land and glow all treat it exactly like curtain light.
   S.lxPathOn  0 off · 1 paths replace the curtains · 2 paths and curtains together
   S.lxPaths   [formation, ...] (up to 6). Positions are fractions of the frame (0..1).
     t     'line' | 'curve' (smooth through points) | 'wave' | 'circle' | 'ellipse' | 'spiral' | 'radial' | 'blob' | 'free' | 'bezier'
     p     points [[x,y],...] for line / curve / wave / free / bezier (bezier: start, handle, handle, end)
     cx,cy,rx,ry,rot   centre, radii, rotation in degrees (circle / ellipse / spiral / radial / blob)
     turns spiral turns · irr blob irregularity · amp, fq  wave height and count
     em    'up' | 'down' | 'normal' (away from the path) | 'source' (away from the light source) · two  1 = both sides
     len   ray length (fraction of the short side) · den density 0..1 · th thickness · fall 'classic' | 'soft' | 'beam'
     turb  turbulence 0..1 · fold folding 0..1 · frag fragmentation 0..1 · br brightness · col 'one' | 'along' | 'cycle' · ci colour offset
     wind  1 = leans with the shared wind · layer 'back' | 'mid' | 'front' (front sits in front of the land and is not reflected)
   S.lxShare   {sync:1} = every formation uses the same noise, so folds and gaps line up
   S.lxSrc     {x,y,glow,fade} an optional light source: 'source' emission points away from it, fade dims light far from it,
               glow 0 keeps it invisible ===== */
function lxPathPts(f,W,H){if(f.t==='curtain'){/* a curtain light: drawn by the curtain renderer; here only its baseline, for selecting and moving it */const HZ=Math.max(0,Math.min(.6,+S.auHz||0)),y=(1-HZ)*(f.cy==null?.5:+f.cy)*H,x0=(+f.cx||0)*W,P=[];for(let i=0;i<=24;i++)P.push([x0+W*(.04+.92*i/24),y]);return{P,closed:false}}const N=f.t==='free'?Math.max(60,(f.p||[]).length*6):360,P=[],mn=Math.min(W,H),pts=(f.p||[[.2,.6],[.8,.6]]).map(q=>[q[0]*W,q[1]*H]);
 const cx=(f.cx==null?.5:+f.cx)*W,cy=(f.cy==null?.5:+f.cy)*H,rx=(f.rx==null?.25:+f.rx)*mn,ry=(f.ry==null?(f.rx==null?.25:+f.rx):+f.ry)*mn,ro=(+f.rot||0)*Math.PI/180,cr=Math.cos(ro),sr=Math.sin(ro);
 const rot=(x,y)=>[cx+x*cr-y*sr,cy+x*sr+y*cr];let closed=false;
 const cat=(ps,u)=>{const n=ps.length-1;if(n<1)return ps[0]||[W/2,H/2];const s=Math.min(n-1e-9,u*n),i=Math.floor(s),t=s-i,p0=ps[Math.max(0,i-1)],p1=ps[i],p2=ps[i+1],p3=ps[Math.min(n,i+2)],t2=t*t,t3=t2*t;
  return[0,1].map(k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3))};
 for(let i=0;i<=N;i++){const u=i/N;let q;
  switch(f.t){
   case'line':{const a=pts[0],b=pts[pts.length-1];q=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];break}
   case'wave':{const a=pts[0],b=pts[pts.length-1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,A=(f.amp==null?.06:+f.amp)*mn*Math.sin(u*Math.PI*2*(f.fq==null?2:+f.fq));q=[a[0]+dx*u-dy/L*A,a[1]+dy*u+dx/L*A];break}
   case'bezier':{const [a,b,c,d]=[pts[0],pts[1]||pts[0],pts[2]||pts[pts.length-1],pts[3]||pts[pts.length-1]],v=1-u;q=[0,1].map(k=>v*v*v*a[k]+3*v*v*u*b[k]+3*v*u*u*c[k]+u*u*u*d[k]);break}
   case'circle':case'radial':{closed=true;const th=u*Math.PI*2;q=rot(Math.cos(th)*rx,Math.sin(th)*rx);break}
   case'ellipse':{closed=true;const th=u*Math.PI*2;q=rot(Math.cos(th)*rx,Math.sin(th)*ry);break}
   case'spiral':{const tu=f.turns==null?2.2:+f.turns,th=u*Math.PI*2*tu,r=rx*(.08+.92*u);q=rot(Math.cos(th)*r,Math.sin(th)*r*(ry/rx));break}
   case'blob':{closed=true;const th=u*Math.PI*2,ir=f.irr==null?.35:+f.irr,sd=(f.sd||7)|0;let m=0;for(let k=1;k<=4;k++)m+=Math.sin(th*(k+1)+hr(sd,k,3)*6.283)*(hr(sd,k,4)*.5+.2)/k;q=rot(Math.cos(th)*rx*(1+ir*m),Math.sin(th)*ry*(1+ir*m));break}
   default:{q=cat(pts,u)}}
  P.push(q)}
 if(closed)P[P.length-1]=P[0].slice();return{P,closed}}
/* Sample allocation (12-22 round 3): every formation asks for samples from its own length and density in frame units, so the count is the same
   at every resolution (preview, full size and export draw the same composition). If the total is over the budget, every formation is scaled down
   by the same share, and none gets fewer than its minimum, so a visible formation is never dropped. Fewer samples = wider spacing, and the light
   per stroke grows with the spacing, so the formation keeps its brightness. */
const LX_BUDGET=24000,LX_CAP=4500,LX_MIN=160;/* strokes per frame (a two-sided sample is two strokes) */
/* Give every light a persistent identity without changing how it looks: vs = its current index (what it rendered with), id = unique within the scene. Safe to run any time. */
function lxStamp(L){if(!Array.isArray(L))return L;const ids=new Set();L.forEach((f,i)=>{if(!f)return;if(f.vs==null||!isFinite(+f.vs))f.vs=i;if(!f.id||ids.has(f.id)){let k=i,id;do{id='L'+(k++)}while(ids.has(id)||L.some(g=>g&&g!==f&&g.id===id));f.id=id}ids.add(f.id)});return L}
function lxNewId(L){const u=new Set((L||[]).map(f=>f&&f.id));let id;do{id='L'+Math.random().toString(36).slice(2,8)}while(u.has(id));return id}
function lxNewVs(){return Math.round(Math.random()*16000)/1000+6}
function lxAlloc(L,W,H){const step0=W/650,out=L.map(f=>{if(!f||f.t==='curtain')return null;const g=lxPathPts(f,W,H),P=g.P,Lc=[0];for(let i=1;i<P.length;i++)Lc.push(Lc[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const den=f.den==null?.7:+f.den,sp=step0*(3.4-3*Math.max(0,Math.min(1,den))),TL=Lc[Lc.length-1],k=+f.two?2:1;return{g,Lc,TL,k,want:TL<2||f.hide?0:Math.max(1,Math.ceil(TL/sp))}});for(const q of out)if(q)q.full=q.want;
 /* Identity (12-22): each light gets what it needs up to its own cap, so adding or deleting one light never thins the others.
    Only past the hard limit (several very dense lights) are all lights scaled together, as before. */
 for(const q of out)if(q)q.want=Math.min(q.want,Math.ceil(LX_CAP/q.k));
 /* while a light is being dragged: a lighter preview (half the strokes), full quality again when the finger lifts */
 if(window.__lxDrag)for(const q of out)if(q)q.want=Math.max(1,Math.ceil(q.want*.5));
 const tot=out.reduce((s,q)=>s+(q?q.want*q.k:0),0);
 if(tot>LX_BUDGET){const mins=out.reduce((s,q)=>s+(q?Math.min(q.want,LX_MIN)*q.k:0),0),rest=Math.max(0,LX_BUDGET-mins),over=out.reduce((s,q)=>s+(q?Math.max(0,q.want-Math.min(q.want,LX_MIN))*q.k:0),0),sh=over?Math.min(1,rest/over):0;
  for(const q of out)if(q){const m=Math.min(q.want,LX_MIN);q.n=m+Math.floor((q.want-m)*sh)}}else for(const q of out)if(q)q.n=q.want;
 window.__lxLast=out.map(q=>q?{want:q.want,n:q.n}:null);return out}
function lxPaths(a,AX,G,W,H,o,n,front){const L=S.lxPaths;if(!Array.isArray(L)||!L.length||!+S.lxPathOn)return;const mn=Math.min(W,H),t=o.t||0,drift=t*.035,sid=o.sid,wind=+S.lxWind||0,SH=S.lxShare||{},SRC=S.lxSrc&&typeof S.lxSrc==='object'?S.lxSrc:null,sx=SRC?(SRC.x==null?.5:+SRC.x)*W:0,sy=SRC?(SRC.y==null?.3:+SRC.y)*H:0;
 const G0=G,gl0=G.length,step0=W/650,AL=lxAlloc(L,W,H),M0=a.getTransform(),MK=M0.a,ME=M0.e,MF=M0.f;
 if(SRC&&+SRC.glow>0&&!front){const c=G0[gl0-1],r=mn*(.08+.5*+SRC.glow),g=a.createRadialGradient(sx,sy,0,sx,sy,r);g.addColorStop(0,AX.rgba(c,Math.min(1,.9*+SRC.glow*1.4)));g.addColorStop(.25,AX.rgba(c,.3));g.addColorStop(1,AX.rgba(c,0));a.save();a.globalAlpha=1;a.fillStyle=g;a.fillRect(sx-r,sy-r,2*r,2*r);a.restore()}
 for(const lay of ['back','mid','front']){if((lay==='front')!==!!front)continue;
 L.forEach((f,fi)=>{if(!f||f.t==='curtain'||(f.layer||'mid')!==lay||f.hide)return;const A=AL[fi];if(!A||!A.n)return;const pid=f.vs!=null&&isFinite(+f.vs)?+f.vs:fi,fs=SH.sync?0:pid,/* identity: the light's own variation seed (vs), not its place in the list. Old saved art has no vs and keeps using its index, so it renders exactly as before */{P,closed}=A.g,Lc=A.Lc,TL=A.TL,NS=A.n;
  const th=f.th==null?1:+f.th,sp=TL/NS,/* v171: a long light that reached its stroke limit gets wider strokes instead of gaps between them (a large spiral showed stripes at full size) */rw=step0*2.2*th*Math.min(2.5,Math.max(1,(A.full||NS)/NS)),len=(f.len==null?.22:+f.len)*mn,turb=f.turb==null?.4:+f.turb,fold=+f.fold||0,frag=+f.frag||0,br=Math.max(0,f.br==null?1:+f.br),two=+f.two?1:0,em=f.em||'up',lf=f.fall||'classic',col=f.col||'one',ci0=f.ci|0,lyA=lay==='back'?.55:1,
   tilt=(+f.tilt||0)*Math.PI/180,ct=Math.cos(tilt),st=Math.sin(tilt),flow=(+f.flow||0)*t*.06,pul=+f.pulse||0;
  const G=Array.isArray(f.hg)&&f.hg.length?f.hg:G0,gl=G.length;/* a kept light can carry its own light colours (hg) through a palette change */
  const NB=col==='one'?1:8,grads=[];for(let b=0;b<NB;b++){const k=col==='one'?ci0:col==='along'?ci0+Math.floor(b/NB*gl):ci0+b,c0=G[((gl-1-(k%gl))+gl)%gl],c1=G[((gl-k%gl)+gl)%gl],c2=G[0],gr=a.createLinearGradient(0,.1,0,-1);
   if(lf==='soft'){gr.addColorStop(0,AX.rgba(c0,0));gr.addColorStop(.12,AX.rgba(c0,.5));gr.addColorStop(.45,AX.rgba(c1,.28));gr.addColorStop(1,AX.rgba(c2,0))}
   else if(lf==='beam'){gr.addColorStop(0,AX.rgba(c0,0));gr.addColorStop(.03,AX.rgba(c0,.7));gr.addColorStop(.8,AX.rgba(c1,.45));gr.addColorStop(.97,AX.rgba(c1,.2));gr.addColorStop(1,AX.rgba(c1,0))}
   else{gr.addColorStop(0,AX.rgba(c0,0));gr.addColorStop(.06,AX.rgba(c0,.35));gr.addColorStop(.09,AX.rgba(c0,.95));gr.addColorStop(.22,AX.rgba(c0,.5));gr.addColorStop(.55,AX.rgba(c1,.2));gr.addColorStop(1,AX.rgba(c2,0))}grads.push(gr)}
  const pm=pul?1+pul*.6*Math.sin(t*.45+pid*1.7):1;let j=1;
  for(let s=0;s<NS;s++){const d=(s+.5)/NS*TL;while(j<Lc.length-1&&Lc[j]<d)j++;const k0=j-1,k1=j,seg=(Lc[k1]-Lc[k0])||1,w=(d-Lc[k0])/seg,u=d/TL;
   let px=P[k0][0]+(P[k1][0]-P[k0][0])*w,py=P[k0][1]+(P[k1][1]-P[k0][1])*w,tx=(P[k1][0]-P[k0][0])/seg,ty=(P[k1][1]-P[k0][1])/seg;const nx=ty,ny=-tx;
   const uu=u*TL/mn-flow;let e=1;if(frag>0){const fz=n(uu*1.7+fs*5.1+drift*.4,9.3+fs*2.7)*.6+n(uu*.6+fs*2.3+40,3.1+fs)*.4,lo=.08+frag*.45;e=sstep(lo-.18,lo+.22,fz)}if(e<.01)continue;
   if(fold>0){const fo=fold*mn*.05*((fbm2(n,uu*2.4+fs*3.3+drift,fs*1.7)-.5)*2.4+.35*Math.sin(uu*9+fs*2+(o.sw?o.sw*1.5*Math.sin(o.ph+uu*5):0)));px+=nx*fo;py+=ny*fo}
   const hh=len*(1-turb*.6+fbm2(n,uu*2.2+fs*2.2+drift*1.3,4+fs)*turb*1.2)*(.25+.75*e)*(o.br?1+o.br*.5*Math.sin(o.ph*1.3+uu*9+fs):1),
    str=Math.pow(fbm2(n,uu*30+fs*11+drift*4,fs*.7+t*.02),.6+(S.auStr==null?.5:+S.auStr)*3)*(1+(S.auStr==null?.5:+S.auStr)*1.3);
   /* brightness above 1 is allowed in the setting; the canvas ignores globalAlpha above 1, so the product is clamped here (it saturates) */
   let al=(.04+str*.55)*e*(sp/rw)*1.6*br*lyA*pm;if(!closed&&f.t!=='spiral'){const ed=Math.min(u,1-u)*TL/mn;if(ed<.14)al*=sstep(0,.14,ed)}else if(f.t==='spiral'){const ed=(1-u)*TL/mn;if(ed<.14)al*=sstep(0,.14,ed)}
   if(SRC&&+SRC.fade>0){const dd=Math.hypot(px-sx,py-sy)/mn;al*=Math.max(.08,1-+SRC.fade*Math.max(0,dd-.08)*1.2)}al=Math.min(1,al);if(!(al>=.015))continue;
   for(let side=0;side<=two;side++){let dx,dy;if(em==='down'){dx=0;dy=1}else if(em==='normal'){dx=nx;dy=ny}else if(em==='source'&&SRC){const q=Math.hypot(px-sx,py-sy)||1;dx=(px-sx)/q;dy=(py-sy)/q}else{dx=0;dy=-1}
    if(tilt){const rx=dx*ct-dy*st,ry=dx*st+dy*ct;dx=rx;dy=ry}if(side){dx=-dx;dy=-dy}if(wind&&f.wind!==0){dx+=wind*.55;const q=Math.hypot(dx,dy)||1;dx/=q;dy/=q}
    a.globalAlpha=al;a.fillStyle=grads[NB===1?0:Math.min(NB-1,Math.floor(u*NB))];/* one setTransform instead of save/translate/rotate/scale/restore: same matrix, much cheaper */const c=-dy,sn=dx;a.setTransform(MK*c,MK*sn,-MK*sn*hh,MK*c*hh,MK*px+ME,MK*py+MF);a.fillRect(-rw/2,-1,rw,1.1)}}a.setTransform(M0)})}
 a.globalAlpha=1}

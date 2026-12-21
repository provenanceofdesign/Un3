# v124 (Rin 12-21): hidden dependencies between settings, and hands-on editing for Aurora, Chart, Flow, City and Glyphs.
# Renderer changes that could alter an existing piece are gated on '2026-12-21.sems'. Everything else is a key that draws the old picture until it is set.
import re as _re
def MD_(a,b,n=1):
  global src
  assert src.count(a)==n,('medium_rp',a[:90],src.count(a));src=src.replace(a,b)
_old=_re.search(r"const RVER='([^']+)';",src).group(1)
MD_("const RVER='%s';"%_old,"const RVER='2026-12-21.sems';")
MD_("'%s'];"%_old,"'%s','2026-12-21.sems'];"%_old)
# ---- Aurora: curtains can be placed one by one; the star count is its own setting; Ray height no longer follows Fold once Fold is touched ----
MD_("base=(1-HZc)*H*(.32+.42*(NC>1?(+S.auCur?.04+c/(NC-1)*.62+R(1)*.06:c/(NC-1)*.8+R(1)*.2):R(1))),hi=",
    "cP=AUO.placed(c),cX=cP?+cP[0]:0,cK=cP&&cP[2]!=null?+cP[2]:1,base=(1-HZc)*H*(cP&&cP[1]!=null?+cP[1]:AUO.seedBase(sid,c,NC)),hi=")
MD_("const hb=H*(.1+.08*o.sc)*AR*(.7+.6*R(2)),","const hb=H*(.1+.08*(S.auFH!=null?+S.auFH:o.sc))*AR*(.7+.6*R(2))*cK,")
MD_("for(let px=-40;px<W+40;px+=step){const u=px/W,e=","for(let px=-40;px<W+40;px+=step){const u=px/W-cX,e=")
MD_("const ns=Math.round((140+o.d*220)*AS*2*(EX.includes('trails')?.45:1))","const ns=Math.round(AUO.stars(o.d)*(EX.includes('trails')?.45:1))")
# ---- Chart: a colour field that is off, or drawn as bands, no longer lends its hidden clouds to the markers; Trend only counts for a trend ----
MD_("TR=S.chRel==='scatter'?'scatter':(S.chTrend||'down'),FS=S.chField||'clouds'","SEM=rverAtLeast('2026-12-21.sems'),TR=S.chRel==='scatter'?'scatter':SEM&&S.chRel&&S.chRel!=='trend'?'down':(S.chTrend||'down'),FS=S.chField||'clouds'")
MD_("near=(px,py)=>{let bb=blobs[0];","near=(px,py)=>{if(SEM&&(FS==='none'||FS==='bands')){const f=Math.max(0,Math.min(.999,(px-X0)/PW));return P[Math.floor((TR==='up'?.999-f:f)*P.length)]}let bb=blobs[0];")
MD_("for(let b=0;b<3;b++){const gr=f.createLinearGradient(0,0,PW,0);","const BNN=S.chBdN==null?3:Math.max(1,Math.min(6,Math.round(+S.chBdN))),BS=b=>BNN===3?b-1:b-(BNN-1)/2,BK=BNN===3?.28:.84/BNN;for(let b=0;b<BNN;b++){const gr=f.createLinearGradient(0,0,PW,0);")
MD_("(.16+.1*o.sc/2.4)*(1-b*.28);","(.16+.1*o.sc/2.4)*(1-b*BK);")
MD_("yy=(tY(t,b+20)+(b-1)*.05)*PH;if(REL==='cycle'){const a=t*6.283185;xx=(.5+(.36+(b-1)*.05)*Math.cos(a))*PW;yy=(.5+(.33+(b-1)*.05)*Math.sin(a))*PH}",
    "yy=(tY(t,b+20)+BS(b)*.05)*PH;if(REL==='cycle'){const a=t*6.283185;xx=(.5+(.36+BS(b)*.05)*Math.cos(a))*PW;yy=(.5+(.33+BS(b)*.05)*Math.sin(a))*PH}")
MD_("const dr=Math.max(2.6,fs*.3),pts=[];","const dr=S.chMk==null?Math.max(2.6,fs*.3):Math.max(1.2,Math.max(W/110,Math.min(o.cs/Math.max(2,+S.cell||14)*13*.85,W/45))*.3*(+S.chMk/13)),pts=[];")
# ---- Flow: the field centre can be placed, sources bend the field, paths can stop inside the frame ----
MD_("fx=W*(.3+.4*hr(sid,7,1)),fy=H*(.3+.4*hr(sid,7,2)),","FCn=FLO.centre(),fx=W*FCn[0],fy=H*FCn[1],")
MD_(" const ang=FF==='vortex'?"," const ang0=FF==='vortex'?")
MD_("(fbm2(n,px/W*sc,py/H*sc)-.5)*tb;\n","(fbm2(n,px/W*sc,py/H*sc)-.5)*tb,ang=AU?ang0:FLO.bend(ang0,W,H);const FIN=!AU&&S.flEdge==='inside'?Math.min(W,H)*.045:null,OUT=FIN==null?(px,py)=>px<-M||px>W+M||py<-M||py>H+M:(px,py)=>px<FIN||px>W-FIN||py<FIN||py>H-FIN;\n")
MD_("if(px<-M||px>W+M||py<-M||py>H+M||near(px,py,dtS))break;","if(OUT(px,py)||near(px,py,dtS))break;")
MD_("if(near(sx,sy,dsep))continue;","if(near(sx,sy,dsep)||FIN!=null&&OUT(sx,sy))continue;")
MD_("FL_ANCHOR({W,H,M,dsep,","FL_ANCHOR({W,H,M,OUT,FIN,dsep,")
# ---- City: placed towers, parks, lakes and squares; where the heights rise; where the city sits; overall height apart from Building detail ----
MD_("oy=-H*.14,dl=Math.max(.4,o.sc/2.4),hs=Math.pow(dl,.35);","oy=-H*.14,dl=Math.max(.4,o.sc/2.4),hs=S.cyHt!=null?Math.max(.1,+S.cyHt):Math.pow(dl,.35);")
MD_("for(let q=0;q<ord.length;q++)ord[q].t=q<nk?'park':'lot'}\n const dia=","for(let q=0;q<ord.length;q++)ord[q].t=q<nk?'park':'lot'}\n const CPT=!MW&&CYP.list().length?(CYP.ground({tiles,c0,Lg,W,H}),CYP.towers({tiles,c0,Lg,W,H})):null,PKm=Math.min(W,H)/Lg,PKc=Array.isArray(S.cyPk)?[c0+S.cyPk[0]*PKm,c0+S.cyPk[1]*PKm]:null;\n const dia=")
MD_("else if(pr==='centre')sc=1-Math.hypot(q[0]-W/2,(q[1]-H/2)*1.3)/Math.min(W,H);","else if(pr==='centre'){const pk=PKc?P(PKc[0],PKc[1],0):[W/2,H/2];sc=1-Math.hypot(q[0]-pk[0],(q[1]-pk[1])*1.3)/Math.min(W,H)}")
MD_("sc=.5+.5*Math.cos(Math.hypot(i-ci,j-cj)*.75);","sc=.5+.5*Math.cos(Math.hypot(i-(PKc?PKc[0]:ci),j-(PKc?PKc[1]:cj))*.75);")
MD_("const heightAt=(i,j,R)=>{const d=","const heightAt=(i,j,R)=>{if(CPT&&CPT.has(i*4096+j))return CPT.get(i*4096+j);const d=")
MD_("if(ev>.22+.62*o.d&&!(i===LMi&&j===LMj)){tl.t='plaza'","if(ev>.22+.62*o.d&&!(i===LMi&&j===LMj)&&!(CPT&&CPT.has(i*4096+j))){tl.t='plaza'")
MD_("FK=k;FX=W/2-k*(x0+x1)/2;FY=H/2-k*(y0+y1)/2}}","const Q=Array.isArray(S.cyCtr)?S.cyCtr:null,kq=Q?k*Math.max(.1,+Q[2]||1):k;FK=kq;FX=W*(Q?+Q[0]:.5)-kq*(x0+x1)/2;FY=H*(Q?+Q[1]:.5)-kq*(y0+y1)/2;CBX=[(x1-x0)*k,(y1-y0)*k]}}CYP.note({W,H,FK,FX,FY,cA,sA,kY,kZ,CBX});")
MD_("let FK=1,FX=0,FY=0,VW=false;const CVS","let FK=1,FX=0,FY=0,VW=false,CBX=null;const CVS")
# ---- Contours: Background land belongs to the sources; with none left it stops thinning the whole landform (its value is kept for the next source) ----
MD_("base:S.ctBase,rough:","base:CTSRC||!rverAtLeast('2026-12-21.sems')?S.ctBase:null,rough:")
MD_("CTGX=!!CTSRC||S.ctBase!=null&&+S.ctBase<1||","CTGX=!!CTSRC||S.ctBase!=null&&+S.ctBase<1&&!rverAtLeast('2026-12-21.sems')||")
# starting-point previews draw the accents the starting point has, in every medium
MD_("S.sparks=S.kind==='flow'&&PRESETS[b.dataset.k].sparks!=null?PRESETS[b.dataset.k].sparks:0;","S.sparks=PRESETS[b.dataset.k].sparks!=null?PRESETS[b.dataset.k].sparks:0;")
# ---- Glyphs: honest Empty space, places, letter and line spacing, large letters (gl_space.js) ----
MD_("const cw=S.cell,ch=Math.round(S.cell*1.12),cols=","const cw=S.cell*GLS.track(),ch=Math.round(S.cell*1.12*GLS.lead()),cols=")
MD_("  Z[j*cols+i]=clamp(0.9*nz(fX*0.75+3.1,fY*0.75-7.7,t*0.3)*1.5+0.5);\n }\n","  Z[j*cols+i]=clamp(0.9*nz(fX*0.75+3.1,fY*0.75-7.7,t*0.3)*1.5+0.5);\n }\n const _cut=GLS.field(V,V0,MM,cols,rows,cw,ch,S.sparsity);\n")
MD_("  if(v<sp)continue;\n  const u=(v-sp)/(1-sp+1e-6);","  if(_cut?_cut.blank(p):v<sp)continue;\n  const u=_cut?_cut.u(p):(v-sp)/(1-sp+1e-6);")
MD_(" return{cols,rows,cw,ch,C,K,A,Q,V};"," const g={cols,rows,cw,ch,C,K,A,Q,V,MM,sp,cut:_cut,fs:S.cell,fh:Math.round(S.cell*1.12)};g.B=GLS.big(g);return g;")
MD_("Fz=g.cw*0.92;","Fz=(g.fs||g.cw)*0.92;")
MD_("fit(m,Fz,g.cw*0.96,g.ch*0.96)*(_gv?","fit(m,Fz,(g.fs||g.cw)*0.96,(g.fh||g.ch)*0.96)*(_gv?")
_t="else ctx.setTransform(k*f,0,0,k*f,k*(x-m.cx*Fz*f),k*(y-m.cy*Fz*f));ctx.fillText(c,0,0)}\n }\n"
MD_(_t,_t+""" if(g.B){const bd=glBendFn(W,H);for(const [i,j,n,c,K,A,Q] of g.B){const m=GL[c];if(!m)continue;if(CHSTACK)ctx.font=`${Fz}px ${CHSTACK(c)}`;const bw=n*g.cw,bh=n*g.ch,F=Math.min(bw,bh/1.12)*.92,f=fit(m,F,bw*.96,bh*.96)*F/Fz;let x=ox+i*g.cw+bw/2,y=oy+j*g.ch+bh/2;if(bd)[x,y]=bd(x,y);
  ctx.fillStyle=Q?p.a:S.mono?mono:lu[Math.round((0.2+0.8*K)*63)];ctx.globalAlpha=Math.max(0.55,S.mono&&!Q?A*0.95:A);const ra=_gr?_gr(i+(n>>1),j+(n>>1),x,y):0,cs=Math.cos(ra)*f,sn=Math.sin(ra)*f,dx=-m.cx*Fz,dy=-m.cy*Fz;ctx.setTransform(k*cs,k*sn,-k*sn,k*cs,k*(x+cs*dx-sn*dy),k*(y+sn*dx+cs*dy));ctx.fillText(c,0,0)}}
""")
MD_('id="sparsity" min="0" max="0.8"','id="sparsity" min="0" max="0.95"')
MD_("tags:()=>[Math.round(S.sparsity*100)+'% empty',","tags:()=>[Math.round(((S.kind||'glyphs')==='glyphs'&&!GLS.keep()?GLS.share(G):S.sparsity)*100)+'% empty',")

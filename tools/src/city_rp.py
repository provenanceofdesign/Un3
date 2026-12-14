# City fixes (City thread, 12-14). Saved art renders the same.
# C5 hardening: a cell size of 0, empty, text or negative (old save or import) must not reach the city engines.
RP("cs:+S.cell||14,t:T*6","cs:Math.max(2,+S.cell||14),t:T*6")
# E (Rin 12-14): whole-block parks stay; the one marginal block fills lot by lot as Greenery moves (no flat steps).
# Blocks turn green in their usual order; the park lot count follows Greenery exactly (Greenery x .45 of visible lots),
# so only the one block in progress is partly green. Lots grow from a seeded side of the block. Gated by the '2026-12-14.city' renderer stamp.
RP("if(!keep)tl.t='void'}}",
   "if(!keep)tl.t='void'}}\n if(rverAtLeast('2026-12-14.city')){const f=gr*.45,BK=new Map();"
   "for(const tl of tiles.values()){if(tl.t!=='lot'&&tl.t!=='park')continue;const q=P(tl.i+.5,tl.j+.5,0);if(q[0]<-s||q[0]>W+s||q[1]<-s||q[1]>H+s*.5)continue;const [bi,bj]=blockId(tl.i,tl.j),k=bi*131+bj;let b=BK.get(k);if(!b){const a=hr(sid,k,13)*6.2832;b={h:hr(sid,k,9),ca:Math.cos(a),sa:Math.sin(a),L:[]};BK.set(k,b)}b.L.push(tl)}"
   "const ord=[];for(const b of [...BK.values()].sort((a,c)=>a.h-c.h)){b.L.sort((a,c)=>(a.i*b.ca+a.j*b.sa+(hr(sid,a.i*977+a.j*31,11)-.5)*1.6)-(c.i*b.ca+c.j*b.sa+(hr(sid,c.i*977+c.j*31,11)-.5)*1.6));for(const tl of b.L)ord.push(tl)}"
   "const nk=Math.round(f*ord.length);for(let q=0;q<ord.length;q++)ord[q].t=q<nk?'park':'lot'}")

# F (Rin 12-14): Negative space can go past .95 to 1.08 (renders: 1.08 leaves 1-3 buildings on cluster, island and scattered; island goes empty by 1.1). Values up to .95 render the same.
# Not stamp-gated: the track and dice never produced values above .95, and a gate would leave a dead zone on older pieces.
RP("CNg=Math.max(0,Math.min(.95,+S.cyNeg||0))","CNg=Math.max(0,Math.min(1.08,+S.cyNeg||0))")

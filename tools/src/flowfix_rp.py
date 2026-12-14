# Flow audit defects F1/F2 (12-14, [Medium] Flow thread). No renderer change.
# F2: an invalid Mark size (0, NaN, null, '', below 1) made compute throw (typed array length). Valid values are untouched, so saved art is unchanged.
_a="function compute(W,H,t){const _sc=S.scripts;"
assert src.count(_a)==1,src.count(_a)
src=src.replace(_a,"function compute(W,H,t){{const _cn=+S.cell;if(!isFinite(_cn)||_cn<1)S.cell=Math.min(64,Math.max(5,+DV.cell||12))}const _sc=S.scripts;",1)
# F1: starting-point thumbnails zeroed Highlights (sparks). Flow's composition depends on it, so Flow thumbnails now use the starting point's own value.
_b="if(pk){presetApply(pk,S);S.seed=keep.seed}else{const q=KD[val];if(q.pal)S.palette=q.pal;S.marks=q.marks?Object.keys(q.marks)[0]:''}S.bloom=0;S.sparks=0;"
assert src.count(_b)==1,src.count(_b)
src=src.replace(_b,"if(pk){presetApply(pk,S);S.seed=keep.seed}else{const q=KD[val];if(q.pal)S.palette=q.pal;S.marks=q.marks?Object.keys(q.marks)[0]:''}S.bloom=0;S.sparks=val==='flow'&&pk&&PRESETS[pk].sparks!=null?PRESETS[pk].sparks:0;",1)
_c="S.secret='';S.bloom=0;S.sparks=0;if((S.kind||'glyphs')!=='glyphs'){const TW=c.width*2"
assert src.count(_c)==1,src.count(_c)
src=src.replace(_c,"S.secret='';S.bloom=0;S.sparks=S.kind==='flow'&&PRESETS[b.dataset.k].sparks!=null?PRESETS[b.dataset.k].sparks:0;if((S.kind||'glyphs')!=='glyphs'){const TW=c.width*2",1)

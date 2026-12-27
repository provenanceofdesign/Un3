# Signature motion per medium (Rin 12-27 "GO"): motion/sig.js, Play keeps the layout and moves what belongs to the medium. Playback only.
def sg_(a,b):
    global out
    assert out.count(a)==1,a
    out=out.replace(a,b)
sg_("function loop(ts){if(!S.drift){anim=0;return}if(ts-lastT>45){const sp=S.speed||1;SCLK+=Math.min(.25,Math.max(0,ts-lastT)/1000)*sp;if(!S.move||S.move==='drift')T+=",
    "function loop(ts){if(!S.drift){anim=0;return}if(ts-lastT>(sigOn()?33:45)){const sp=S.speed||1,dt=Math.min(.25,Math.max(0,ts-lastT)/1000)*sp;SCLK+=dt;if(sigOn())SG+=dt;else if(!S.move||S.move==='drift')T+=")
sg_("function withMotion(f){","function withMotion(f){if(sigOn()){const k=sigKind(),pre=SIGPRE[k],back=pre&&pre();try{const r=f();if(SIGPOST[k])try{cx.save();cx.setTransform(dpr,0,0,dpr,0,0);SIGPOST[k](cx,W,H)}finally{cx.restore()}return r}finally{if(back)back()}}")
sg_("withMotion(()=>{G=compute(W,H,T);","withMotion(()=>{G=compute(W,H,T);if(sigOn()&&SIGG[sigKind()])G=SIGG[sigKind()](G);")
sg_("function loop(ts){",open('motion/sig.js').read()+"\nfunction loop(ts){")

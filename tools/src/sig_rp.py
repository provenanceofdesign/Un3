# Signature motion per medium (Rin 12-27 "GO"): motion/sig.js, Play keeps the layout and moves what belongs to the medium. Playback only.
def sg_(a,b):
    global out
    assert out.count(a)==1,a
    out=out.replace(a,b)
sg_("function loop(ts){if(!S.drift){anim=0;return}if(ts-lastT>45){const sp=S.speed||1;SCLK+=Math.min(.25,Math.max(0,ts-lastT)/1000)*sp;if(!S.move||S.move==='drift')T+=",
    "function loop(ts){if(!S.drift){anim=0;return}if(ts-lastT>(sigOn()?33:45)){const sp=S.speed||1,dt=Math.min(.25,Math.max(0,ts-lastT)/1000)*sp;SCLK+=dt;if(sigOn())SG+=dt;else if(!S.move||S.move==='drift')T+=")
sg_("function withMotion(f){","function withMotion(f){if(sigOn()){const k=sigKind(),pre=SIGPRE[k],back=pre&&pre();try{const r=f();if(SIGPOST[k])try{cx.save();cx.setTransform(dpr,0,0,dpr,0,0);SIGPOST[k](cx,W,H)}finally{cx.restore()}return r}finally{if(back)back()}}")
sg_("withMotion(()=>{G=compute(W,H,T);","withMotion(()=>{G=compute(W,H,T);if(sigOn()&&SIGG[sigKind()])G=SIGG[sigKind()](G);")
sg_("live:!!S.drift&&(!S.move||S.move==='drift'),sid:hash(S.seed+'|k'),hl:SPK()>0,hk:SPK()*2};","live:!!S.drift&&(!S.move||S.move==='drift'),sid:hash(S.seed+'|k'),hl:SPK()>0,hk:SPK()*2};if(sigOn()){o.live=false;if(SIGO[S.kind])SIGO[S.kind](o)}")
_f="x.strokeStyle=(o.hl&&hr(sid,k,57)<.3*o.hk)?C.acc:C.ink;\n  const TP=S.flTaper||'ends';"
assert out.count(_f)==2,out.count(_f)
out=out.replace(_f,"x.strokeStyle=(o.hl&&hr(sid,k,57)<.3*o.hk)?C.acc:C.ink;if(SIGF)SIGF.push([pts,x.strokeStyle,lw,dsep]);\n  const TP=S.flTaper||'ends';")
sg_("x.stroke();x.setLineDash([]);head(p1[0],p1[1],an,col);ENDS.push([a,b,p0,p1]);SMP.push(...pts)});","x.stroke();x.setLineDash([]);head(p1[0],p1[1],an,col);ENDS.push([a,b,p0,p1]);SMP.push(...pts);if(SIGD)SIGD.e.push([a,b,pts,col,lwE])});")
sg_(" window.__dgLast={ends:ENDS,"," if(SIGD){SIGD.n=N.map(p=>[p[0],p[1]]);SIGD.nr=NS==='dots'?N.map((_,i)=>nrOf(i)):N.map((_,i)=>Math.max(BW[i],BHn[i])/2);SIGD.box=NS!=='dots'?BX:null;SIGD.L=L}\n window.__dgLast={ends:ENDS,")
sg_(" const mov=(mk)=>{const d=live?"," const SGF=SIGS?sigScore(G,W,H):null;const mov=(mk)=>{if(SGF){const g=SGF(mk),r=movS(mk);r[2]*=1+.5*g;return r}return movS(mk)},movS=(mk)=>{const d=live?")
sg_("function loop(ts){",open('motion/sig.js').read()+"\nfunction loop(ts){")

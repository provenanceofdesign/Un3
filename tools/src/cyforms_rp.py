# City Forms + Massing (Rin 12-13 6:50 PM MT decision C: "priority Forms + Massing, then Assembly";
# 12-14 2:38 UTC: mechanisms approved, current visual execution not). Both off by default: today's drawing is unchanged.
def _r(a,b):
    global src
    assert src.count(a)==1,(a,src.count(a))
    src=src.replace(a,b)
_r(" if(VD||MW)for(const ob of objs)ob.dd=ob.dk"," if(!MW&&typeof CY_POST==='function')try{CY_POST(objs,{blockId,DEP,s,LMi,LMj})}catch(e){console.warn('cy forms',e)}\n if(VD||MW)for(const ob of objs)ob.dd=ob.dk")
_r("const setback=h>s*3&&R(70)<.5;let top=h;if(setback){","const FMx=ob.form;const setback=!FMx&&h>s*3&&R(70)<.5;let top=h;if(FMx){top=CY_FORM(FMx,{box,quad,sh,P,s,VF,UF,KV,KU,qk:(a,b,c)=>{QK=a;QS=b;QT=c}},ob)}else if(setback){")
_r("bh=setback?h*.62:h;","bh=FMx?h*(CY_WIN[FMx]==null?.45:CY_WIN[FMx]):setback?h*.62:h;")
_r("if(has('roofs')){const rb=R(72),","if(has('roofs')&&!FMx){const rb=R(72),")

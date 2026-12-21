# Flow anchored path identity (Rin 12-17 "Then yes", via Motion thread): fixed path ids + anchors on a jittered grid
# from the seed; crowding fades lines through an order-independent density grid instead of dropping them.
# New Seeding option "Anchored" (flSeed 'anchored'); every other option draws exactly as before.
_a="let k=0;for(let gy=-M/2;gy<H+M/2;gy+=dsep)for(let gx=-M/2;gx<W+M/2;gx+=dsep){k++;"
assert src.count(_a)==1, src.count(_a)
_i=src.index(_a);_j=_i+len(_a)-5
assert src[_j]=='{'
_d=0
for _q in range(_j,len(src)):
    _c=src[_q]
    if _c=='{':_d+=1
    elif _c=='}':
        _d-=1
        if _d==0:break
_body=src[_j+1:_q]
_b0=_body.index('  // sway (Swirl)')
_draw=_body[_b0:]
assert _draw.count('x.globalAlpha=.2+.8*e;')==1
_draw=_draw.replace('x.globalAlpha=.2+.8*e;','x.globalAlpha=(.2+.8*e)*FA[i];')
_pre="const ANC=FSD==='anchored'&&!AU?FL_ANCHOR({W,H,M,dsep,st,Lmax,ang,sid,ov:+S.flConv||0}):null;\n if(ANC){for(const P0 of ANC){const k=P0.k,pts=P0.pts,N=pts.length/2,FA=P0.fa;\n"+_draw+"}}else{"
src=src[:_i]+_pre+src[_i:_q+1]+"}"+src[_q+1:]

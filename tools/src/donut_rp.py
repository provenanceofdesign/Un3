# Donuthomo inside Colour (trial, Rin 12-26: "Could we try bringing in donuthomo and trying its logic and design, one layer/level of the understanding one by one?")
# donut/donuthomo.js is the built Café Edition 0.2.0, copied unchanged: the shared colour engine and the approved donut. No second engine.
# Un³ needs one thing the café does not: a palette with a fixed number of colours, whose colours are changed, never added or removed. That is the option `retint`, added here.
def donut(src):
    def r(a, b, n=1):
        nonlocal src
        assert src.count(a) == n, ('donut', a[:70], src.count(a)); src = src.replace(a, b)
    r("const LIM=5,RED=29;", "const LIM=(opts&&opts.max)||5,RED=29;")
    r("retint", "retint", 0)
    r("actions:null,onChange:null}", "actions:null,onChange:null,retint:false}")
    # pressing the icing sends the chosen sprinkle there; it can be dragged on from that spot
    r("const t=iceAt(x,y);if(t){drag={k:'ice',id:ev.pointerId};", "const t=iceAt(x,y);if(t&&O.retint){if(sel<0)return;const e=PAL[sel];drag={k:'spr',i:sel,id:ev.pointerId,x0:x-99,y0:y,dx:0,dy:0,was:{H:e.H,C:e.C},moved:false,slop:0};ghost=null;hv=-1;cvO.style.cursor='grabbing';move(ev);return}if(t){drag={k:'ice',id:ev.pointerId};")
    r("drag={k:'none',id:ev.pointerId};if(selId!==-1){", "drag={k:'none',id:ev.pointerId};if(selId!==-1&&!O.retint){")
    r("ghost=null;hv=-1;cvO.style.cursor='grabbing';changed();return}\n", "ghost=null;hv=-1;cvO.style.cursor='grabbing';changed();if(O.retint)emit('select');return}\n")
    r("const i=hitSpr(x,y),t=i<0&&PAL.length<LIM?iceAt(x,y):null,g=ghost;", "const i=hitSpr(x,y),t=i<0&&!O.retint&&PAL.length<LIM?iceAt(x,y):null,g=ghost;if(O.retint)cvO.style.cursor=i>=0?'grab':iceAt(x,y)?'pointer':'default';")
    # it never leaves the donut: past the edge it stays on the edge
    r("armed=!p||far;", "armed=!O.retint&&(!p||far);")
    r("if(cancel&&e){e.H=d.was.H;e.C=d.was.C;changed();return}", "if(cancel&&e){e.H=d.was.H;e.C=d.was.C;changed();if(O.retint)emit('move');return}")
    # the palette was changed elsewhere (a slider, Undo): the same sprinkles take the new colours, each keeping its own way of lying
    r("const api={version:VERSION,", "function tint(list,at){const n=list.length,held=drag&&drag.k==='spr'?drag.i:-1,out=list.map((c,i)=>{const o=PAL[i];if(o&&(i===held||HEX(o)===String(c).toUpperCase()))return o;const e=parse(c);if(o)e.id=o.id;if(dispC(e.L,e.C,e.H)<.012){/* a grey has no hue: greys stand side by side along the hole instead of on one spot */e.C=0;e.H=o&&share(o)<.02?o.H:wrap(RED+i*360/n)}return e});PAL=out;anim=null;selId=PAL[at]?PAL[at].id:-1;changed()}\nconst api={version:VERSION,tint,at:()=>sel,")
    assert '</script' not in src.lower()
    return src

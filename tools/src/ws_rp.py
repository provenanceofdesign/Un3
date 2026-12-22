# v125 workspace redesign (Rin 12-21): small changes inside the app's own code that the workspace layer needs
def WS_(a,b,n=1):
  global src
  assert src.count(a)==n,('ws_rp',a[:90],src.count(a));src=src.replace(a,b)
# Colour's Hue, Warmth, Vivid and Contrast use the same line as every other number (they were four stacked vertical faders)
WS_("else makeFader(el,fmt[k])});xyInit()","else{makeFader(el,fmt[k]);const d=el._tun;makeTuner(el,fmt[k]);const t=el._tun;el._tun=()=>{d&&d();t()}}});xyInit()")
# two fingers look closer (mobile/ws_view.js); they used to resize every letter, or move the pattern, without saying so. Both are settings: Letter size, and Shape > Pattern position
WS_("if(e.pointerType!=='touch'||['burst','formula','score'].includes(S.kind))return;","if(window.UWWS||e.pointerType!=='touch'||['burst','formula','score'].includes(S.kind))return;")
# Chart's words stop growing and shrinking at a share of the picture's width: tell the slider where, so all of its range does something
WS_("const fs=Math.max(W/110,Math.min(o.cs*.85,W/45)),MONO=","if(W>=300)window.__chFs=[Math.floor(W/110/.85),Math.ceil(W/45/.85)];const fs=Math.max(W/110,Math.min(o.cs*.85,W/45)),MONO=")
WS_('placeholder="← low end"','placeholder="Left end"');WS_('placeholder="high end →"','placeholder="Right end"');WS_('placeholder="↓ low end"','placeholder="Bottom end"');WS_('placeholder="high end ↑"','placeholder="Top end"');WS_('placeholder="Across the top"','placeholder="Title across the top"');WS_('placeholder="Up the side"','placeholder="Title up the side"')

# looking at mediums and starting points is a transaction (ws_core.js look/lookEnd): nothing is recorded or stored while it is open
WS_("function record(){if(window.__noRec)return;","function record(){if(window.__noRec||window.__uwHold)return;")
WS_("function recordSoon(ms){if(window.__noRec)return;","function recordSoon(ms){if(window.__noRec||window.__uwHold)return;")
WS_("const save=()=>{try{","const save=()=>{if(window.__uwHold)return;try{")
WS_("o.bxPat='rays';TMEM[S.kind]=o;try{","o.bxPat='rays';TMEM[S.kind]=o;if(!window.__uwHold)try{")
for _f in("function histGo(d){","function histJump(i){"):WS_(_f,_f+"if(window.__uwHold){if(window.UWWS)UWWS.pickEnd(false);return}")
WS_("{const idx=hi,ref=hist[hi];setTimeout(()=>{if(hist[idx]!==ref)return;try{const c=$('cv')","{const idx=hi,ref=hist[hi];let _th=0;const _go=()=>{if(_th||hist[idx]!==ref)return;_th=1;try{const c=$('cv')")
WS_("window.__hpRender&&window.__hpRender()}catch(_){}},700)}histUI()}","window.__hpRender&&window.__hpRender()}catch(_){}};window.__thNow=_go;setTimeout(_go,700)}histUI()}")

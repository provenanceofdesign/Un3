# The editor (Rin 12-27): editor/shell.js and editor/pilots.js over the finished page, last of all. Inlined at the end of svb.py
import base64 as _b64
_ed='editor/'
_js=open(_ed+'shell.js').read();assert _js.count('/*PILOTS*/')==1 and _js.count('/*RINLOGO*/')==1
_js=_js.replace('/*PILOTS*/',open(_ed+'pilots.js').read()).replace('/*RINLOGO*/',open('opening/logo.json').read().strip())
assert '</script' not in _js and 'localStorage' not in _js  # storage goes through UWStore
_ff=''.join("@font-face{font-family:'Un3 Read';font-weight:%d;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}\n"%(w,_b64.b64encode(open(_ed+'barlow-latin-%d-normal.woff2'%w,'rb').read()).decode()) for w in (400,500,600))
_i=out.rindex('</body>')
out=out[:_i]+'<style>\n/* Barlow, SIL OFL 1.1, (c) 2017 The Barlow Project Authors */\n'+_ff+open(_ed+'shell.css').read()+'\n'+open(_ed+'pilots.css').read()+'\n</style>\n<script>\n'+_js+'</script>\n'+out[_i:]

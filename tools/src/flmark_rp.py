# Flow marks (review build 12-25): one branch in Flow's drawing hands the field to fl_marks.js when a new key is set. The old code stays as it was.
_a=" const ANC=FSD==='anchored'&&!AU?FL_ANCHOR("
assert src.count(_a)==1,src.count(_a)
src=src.replace(_a," const FLMK=!AU&&FLM.on();if(FLMK)FLM.draw({x,W,H,ang,sid,C,o,n});\n"+_a)
_b=" if(ANC){for(const P0 of ANC){"
assert src.count(_b)==1,src.count(_b)
src=src.replace(_b," if(FLMK){}else if(ANC){for(const P0 of ANC){")

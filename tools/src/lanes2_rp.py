# Diagram R6 (Rin approved 12-14 20:13 UTC): rebuilt general-purpose Lanes in kr_draw.js, gated on '2026-12-14.lanes2'. Older Lanes pieces keep the old path.
import re as _re
_m=_re.search(r"const RVER='([^']+)';",src);assert _m
_old=_m.group(1);src=src.replace("const RVER='%s';"%_old,"const RVER='2026-12-14.lanes2';",1)
assert src.count("'%s'];"%_old)==1
src=src.replace("'%s'];"%_old,"'%s','2026-12-14.lanes2'];"%_old,1)

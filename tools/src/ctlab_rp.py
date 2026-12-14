# Contours: stable elevation labels while the geography is being shaped (Rin 12-14 19:04 UTC, "label stability during continuous manipulation").
# Before: labels were taken from one global list of candidate spots with a total cap, so a new valid spot near a moved source used up the cap
# and a label far away vanished. With sources or a Sea height (pieces from 12-14 on), the map is split into cells and each cell picks its own
# label from its own candidates, kept away from the cell edges: a change in one place can only move the labels near it.
# Pieces without sources and without Sea height draw exactly as before (no renderer stamp needed).
_i=src.find('contours(x,W,H,r,C,o){const CTF');_j=src.find('\ncity(x,W,H,r,C,o){',_i);assert _i>0 and _j>_i;_b=src[_i:_j]
_a="for(let k=0,got=0;k<cnt*60&&got<cnt;k++){const px=W*(.05+.9*hr(sid,k,301)),py=H*(.05+.9*hr(sid,k,302)),"
assert _b.count(_a)==1,_b.count(_a)
_n=("const STB=!!CTSRC||+S.ctSeaH>0,NCx=Math.max(1,Math.round(Math.sqrt(cnt*W/H))),NCy=Math.max(1,Math.round(cnt/NCx)),CWc=W/NCx,CHc=H/NCy,Mg=Math.min(CWc,CHc)*.22,DN=new Uint8Array(NCx*NCy);"
    "for(let k=0,got=0;STB?k<NCx*NCy*40:(k<cnt*60&&got<cnt);k++){const ce=(k/40)|0;if(STB&&DN[ce])continue;"
    "const px=STB?(ce%NCx)*CWc+Mg+(CWc-2*Mg)*hr(sid,ce*977+k%40,301):W*(.05+.9*hr(sid,k,301)),py=STB?((ce/NCx)|0)*CHc+Mg+(CHc-2*Mg)*hr(sid,ce*977+k%40,302):H*(.05+.9*hr(sid,k,302)),")
_b=_b.replace(_a,_n)
_a2="bx.push(bb);got++;const hi=o.hl&&hr(sid,k,303)"
assert _b.count(_a2)==1
_b=_b.replace(_a2,"bx.push(bb);got++;if(STB)DN[ce]=1;const hi=o.hl&&hr(sid,k,303)")
src=src[:_i]+_b+src[_j:]

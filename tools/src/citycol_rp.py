# City colour fix H1 (Rin 12-14 02:38 UTC, City thread). Cause: global hex() parses only #rrggbb, so townCity's
# mix(...,'#000'/'#fff') gave 'rgb(r,g,NaN)'; the canvas rejected it and reused the previous fill/stroke
# (River town roads painted water blue, Night city street lines and lit windows missing).
# Fix, townCity only, behind renderer '2026-12-14.citycol': the short codes become K0/K1 = full 6-digit codes.
# Older pieces keep the short codes, so saved art renders the same.
import re as _re
_i=src.find('function townCity(');assert _i>0 and src.count('function townCity(')==1
_j=src.find('\nfunction ',_i+10);_b=src[_i:_j]
_n=len(_re.findall(r"'#(?:000|fff)'",_b));assert _n==13,_n
_b=_b.replace("'#000'","K0").replace("'#fff'","K1")
_k=_b.find('{')+1
_b=_b[:_k]+"const CCF=rverAtLeast('2026-12-14.citycol'),K0=CCF?'#000000':'#000',K1=CCF?'#ffffff':'#fff';"+_b[_k:]
src=src[:_i]+_b+src[_j:]

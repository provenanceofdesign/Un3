# City scenes (Rin 12-25 brief, section 03): planned scenes with a camera and one sun. Off unless S.cyScene names a scene.
_s=open('cy_scene.js').read();assert _s.count('/*SCENES*/')==1
_s=_s.replace('/*SCENES*/',open('cy_scene_plans.js').read())
def _r(a,b):
    global src
    assert src.count(a)==1,(a,src.count(a))
    src=src.replace(a,b)
_r("function townCity(x,W,H,r,C,o){",_s+"\nfunction townCity(x,W,H,r,C,o){if(S.cyScene&&CYS.on()&&CYS.draw(x,W,H,r,C,o,{noise:vnz(r)}))return;")

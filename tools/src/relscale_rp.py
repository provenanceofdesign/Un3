# Artwork-relative scale (Rin 12-14 6:50 PM, City decision G; shared renderer approach owned by the renderer thread).
# Cause: City's Scale (S.cell -> o.cs, tile = max(10, cs*2)) was in screen points, so the same settings showed ~2.7x more city
# on the Mac canvas than on iPhone, and small previews showed a different, zoomed-in city.
# Fix: from renderer 2026-12-14.relscale, City's cell is multiplied by uwRel(W,H) = sqrt(W*H)/503 (503 = sqrt of Rin's iPhone canvas 390x648,
# so iPhone keeps its look and every other size shows the same city, bigger or smaller). Older pieces keep the point size
# until "Update look". Other mediums are unchanged (audit only; each needs its own approval).
RP("\nfunction rverAtLeast(v){","\nfunction uwRelOn(){return rverAtLeast('2026-12-14.relscale')}\nfunction uwRel(W,H){return Math.sqrt(Math.max(1,W*H))/503}\nfunction uwCellK(W,H){return S.kind==='city'&&uwRelOn()?uwRel(W,H):1}\nfunction rverAtLeast(v){")
RP("cs:Math.max(2,+S.cell||14),t:T*6","cs:Math.max(2,+S.cell||14)*uwCellK(W,H),t:T*6")
# the tile floor (10 pt) must scale too, or small canvases (previews, palette cards) still show a zoomed-in city
RP("const s=Math.max(10,(o.cs||14)*2)","const s=Math.max(10*uwCellK(W,H),(o.cs||14)*2)")

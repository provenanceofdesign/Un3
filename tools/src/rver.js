const RVER='2026-12-14.cityview';
/* Renderer versions in order. A saved piece keeps the behaviour of the version it was made with; a piece with no stamp is 'legacy'. */
const RVERS=['legacy','2026-12-12.formula1','2026-12-12.contrast2','2026-12-12.burst2','2026-12-12.burst3','2026-12-12.burst4','2026-12-12.burst5','2026-12-12.burst6','2026-12-12.fmframe','2026-12-12.fmart','2026-12-12.six','2026-12-12.refine','2026-12-13.flair','2026-12-13.diffuse','2026-12-14.relscale','2026-12-14.city','2026-12-14.citycol','2026-12-14.cityview'];
function rverAtLeast(v){const i=RVERS.indexOf(S&&S.rver||'legacy');return(i<0?RVERS.length:i)>=RVERS.indexOf(v)}

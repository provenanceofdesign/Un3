/* Glyphs while something is being dragged (Rin 12-26 21:42 UTC: "temporarily simplified rendering during interaction, followed by full-quality rendering upon release").
   Almost all the time went into four or five thousand small letters, each at its own size and angle, so the browser had to shape every one of them afresh in every frame.
   While dragging, angles go in steps of 10 degrees, size variety in sixths, and letters sit on whole pixels, so it can use a shape again. The same letters, places, colours and
   large letters are there. Only render() turns it on, and only while a control or the art is held: small pictures, saving, export, motion and the picture after release never use it. */
const GLD=(()=>{const MIN=600,A=Math.PI/18,V=6;const api={on:false,
 want:g=>{if(!glOn()||!g||!g.C)return false;let q=0;for(const c of g.C)if(c&&++q>=MIN)return true;return false},
 ang:a=>api.on?Math.round(a/A)*A:a,size:v=>api.on?Math.max(1,Math.round(v*V))/V:v,px:v=>api.on?Math.round(v):v};window.GLD=api;return api})();

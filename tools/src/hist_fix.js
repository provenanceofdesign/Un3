/* ===== v83 History fixes: a shuffle is ONE history entry (was 10-30: every control it touched recorded its own) ===== */
(()=>{const one=fn=>function(){window.__noRec=(window.__noRec||0)+1;let r;try{r=fn.apply(this,arguments)}finally{window.__noRec--}if(!window.__noRec){try{clearTimeout(recT)}catch(_){}try{record()}catch(_){}}return r};
 setTimeout(()=>{try{diceMod=one(diceMod)}catch(_){}try{surpriseAll=one(surpriseAll)}catch(_){}},0);
 /* History sheet: swipe down on its header closes it, like other drawers */
 let y0=null;document.addEventListener('touchstart',e=>{const h=e.target.closest&&e.target.closest('.hp .hpHead');y0=h?e.touches[0].clientY:null},{passive:true});
 document.addEventListener('touchend',e=>{if(y0==null)return;const dy=e.changedTouches[0].clientY-y0;y0=null;if(dy>50){const x=document.querySelector('.hp:not([hidden]) .hpX');x&&x.click()}},{passive:true})})();

/* ===== Work that is not in the Collection but would be missed (v134): steps starred in History, and what is on the canvas.
   A backup holds them as pieces with their own names, so any device can restore them into the Collection. ===== */
{const same=(a,b)=>KEEP.every(k=>JSON.stringify(a[k]??null)===JSON.stringify(b[k]??null)),
  small=(st,p)=>{try{return UWST.renderTo(st,p.palData||p.palBase,W,H,Math.min(320/W,320/H)).toDataURL('image/jpeg',.7)}catch(e){return''}},step=(st,m,id,name)=>{const p=pieceOf(st);return{id,created:m.t||Date.now(),thumb:m.th||small(st,p),...p,name}};
 UWStore.loose({all(){const o=[],got=st=>favs.some(f=>f.settings&&same(f.settings,st))||o.some(f=>same(f.settings,st));
   hist.forEach((st,i)=>{if(HM[i]&&HM[i].star&&!got(st))o.push(step(st,HM[i],'h'+HQ[i],'Starred step'))});
   if(hist.length>1&&hist[hi]&&!got(snap()))o.push(step(snap(),{t:(HM[hi]||{}).t,th:''},'h'+HQ[hi],'From the canvas'));return o},
  has:r=>/^h\d+$/.test(r.id)&&hist.some(st=>same(st,r.settings||{}))})}

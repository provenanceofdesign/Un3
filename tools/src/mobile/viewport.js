/* Unwritten. viewport layer: picture-chip grids never leave one lone option on a row.
   Picks the column count per grid from its real width (every screen size). */
(()=>{const GAP=8;
 const vis=c=>getComputedStyle(c).display!=='none';
 function bal(g){if(getComputedStyle(g).display!=='grid'||!g.clientWidth)return;const n=[...g.children].filter(vis).length;if(n<2)return;
  const ph=innerWidth<520,w=g.clientWidth,min=ph?88:100,sh=ph?1:.85,fit=m=>Math.max(1,Math.floor((w+GAP)/(m+GAP)));
  const even=c=>{c=Math.min(c,n);const r=Math.ceil(n/c);return Math.ceil(n/r)};
  const lone=c=>n>c&&n%c===1;
  let c=fit(min*sh)>=n?n:even(fit(min));if(lone(c)){const c2=even(fit(min*sh));if(!lone(c2))c=c2;else if(c>2&&!lone(c-1))c=c-1}
  const v=`repeat(${c},minmax(0,1fr))`;if(g.style.gridTemplateColumns!==v)g.style.gridTemplateColumns=v}
 const RO=new ResizeObserver(es=>es.forEach(e=>bal(e.target))),seen=new WeakSet();
 let q=0;const run=()=>{q=0;document.querySelectorAll('.panel .chips.pvs').forEach(g=>{if(!seen.has(g)){seen.add(g);RO.observe(g)}if(g.offsetParent)bal(g)})};
 const soon=()=>{if(!q)q=requestAnimationFrame(run)};
 addEventListener('resize',soon);document.addEventListener('click',()=>setTimeout(soon,30),true);
 new MutationObserver(soon).observe(document.body,{childList:true,subtree:true});soon()})();

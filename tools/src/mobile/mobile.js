(()=>{if(!matchMedia('(max-width:820px)').matches)return;const B=document.body;let q=0;
// m-rowopen: lets the half sheet grow while a row is open (the panel's hidden attribute does not reflect visibility, so CSS :has can't do it)
// m-hs / m-end: marks option rows that scroll sideways so CSS can show an edge fade (discoverable horizontal scroll)
const hs=()=>{for(const e of document.querySelectorAll('.bench .chips,.bench .svList,.bench .prow')){if(!e.offsetParent)continue;const s=e.scrollWidth>e.clientWidth+2;e.classList.toggle('m-hs',s);e.classList.toggle('m-end',s&&e.scrollLeft+e.clientWidth>=e.scrollWidth-2)}};
const upd=()=>{q=0;const o=[...document.querySelectorAll('.crow.open')].some(c=>c.offsetParent);if(B.classList.contains('m-rowopen')!==o)B.classList.toggle('m-rowopen',o);hs()};
const sch=()=>{if(!q)q=requestAnimationFrame(upd)};
new MutationObserver(sch).observe(B,{subtree:true,attributes:true,attributeFilter:['class','hidden','data-sh','data-slot']});
addEventListener('click',()=>setTimeout(sch,40),true);addEventListener('scroll',e=>{const t=e.target;if(t.classList&&t.classList.contains('m-hs'))sch()},true);addEventListener('resize',sch);sch()})();

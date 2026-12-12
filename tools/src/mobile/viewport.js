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
/* Marks tab icon names each medium's material (Lucide, ISC): Glyphs type, Burst dot grid, Score note, Formula sigma */
(()=>{const T='<path d="M12 4v16"/><path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2"/><path d="M9 20h6"/>',
 I={burst:[[5,5],[12,5],[19,5],[5,12],[12,12],[19,12],[5,19],[12,19],[19,19]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.6"/>`).join(''),
  score:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  formula:'<path d="M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2"/>'};
 let last='';const up=()=>{const n=((document.querySelector('.phTN')||document.querySelector('.typeRow .trN')||{}).textContent||'').trim().toLowerCase(),k=n;if(k===last)return;last=k;const h=I[k]||T;document.querySelectorAll('button[data-st=marks]>svg,button.tab[data-tab=marks]>svg').forEach(s=>{s.innerHTML=h;s.classList.toggle('mkDots',k==='burst')})};
 const st=document.createElement('style');st.textContent='svg.mkDots circle{fill:currentColor;stroke:none}[aria-selected=true] svg.mkDots circle{fill:#fff}';document.head.appendChild(st);
 document.addEventListener('click',()=>setTimeout(up,60),true);setInterval(up,800);up()})();

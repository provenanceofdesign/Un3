/* ===== Control layout and comfort settings (v127, Rin 12-22) =====
   One app, two presentations of the same controls. Hybrid: the control has the shape of the property. Compose: every number is one straight line with its number beside it, every choice is words.
   Switching only changes classes on <body>. It never reads or writes the piece, the seed, History, the view or the selection. */
window.UWLAY=(()=>{const D=document,B=D.body,LK='uwLayout',PK='uwComfort',L=[];
 const LAY=[['hybrid','Hybrid','Interactive instruments and precision controls.'],['compose','Compose','Consistent linear controls and numerical inputs.']];
 const PREF=[['big','Larger controls','Bigger targets and text'],['strong','Stronger contrast','Darker text and lines'],['still','Less movement','No sliding or fading in the interface']];
 const rd=(k,d)=>{try{return localStorage.getItem(k)||d}catch(_){return d}},wr=(k,v)=>{try{(window.UWStore&&UWStore.lsSet?UWStore.lsSet(k,v):localStorage.setItem(k,v))}catch(_){}};
 let lay=rd(LK,'hybrid')==='compose'?'compose':'hybrid',pref={};try{pref=JSON.parse(rd(PK,'{}'))||{}}catch(_){}
 const paint=()=>{B.classList.toggle('loH',lay==='hybrid');B.classList.toggle('loC',lay==='compose');for(const [k] of PREF)B.classList.toggle('co-'+k,!!pref[k])};
 const tell=()=>{for(const f of L)try{f(lay,pref)}catch(e){console.warn(e)}};
 const set=l=>{l=l==='compose'?'compose':'hybrid';if(l===lay)return;lay=l;wr(LK,lay);paint();tell()},setPref=(k,on)=>{pref={...pref,[k]:on?1:0};wr(PK,JSON.stringify(pref));paint();tell()};
 /* "Less movement" answers the same question the system setting does, so everything that already asks the system hears it */
 const mm=window.matchMedia.bind(window);window.matchMedia=q=>{const m=mm(q);return/prefers-reduced-motion:\s*reduce/.test(q)&&pref.still?{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:m};
 paint();
 /* Settings > Accessibility */
 const mk=(t,c,h)=>{const e=D.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
 function mount(){const ms=D.getElementById('moreSheet');if(!ms||ms.querySelector('.hyAcc'))return!!ms;const w=mk('section','hyAcc');w.setAttribute('aria-labelledby','hyAccH');w.innerHTML='<h3 id="hyAccH">Accessibility</h3><p class="hyAccL" id="hyLayL">Control layout</p>';
  const g=mk('div','hyLay');g.setAttribute('role','radiogroup');g.setAttribute('aria-labelledby','hyLayL');const R=[];
  for(const [k,n,d] of LAY){const b=mk('button','hyLayB',`<i></i><span><b>${n}</b><em>${d}</em></span>`);b.type='button';b.setAttribute('role','radio');b.dataset.v=k;b.onclick=()=>set(k);R.push(b);g.append(b)}
  g.addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const i=(LAY.findIndex(q=>q[0]===lay)+d+LAY.length)%LAY.length;set(LAY[i][0]);R[i].focus()});
  w.append(g);const P=[];for(const [k,n,d] of PREF){const b=mk('button','hyPref',`<span><b>${n}</b><em>${d}</em></span><i></i>`);b.type='button';b.setAttribute('role','switch');b.onclick=()=>setPref(k,!pref[k]);P.push([b,k]);w.append(b)}
  const up=()=>{R.forEach(b=>{const on=b.dataset.v===lay;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1});P.forEach(([b,k])=>b.setAttribute('aria-checked',!!pref[k]))};L.push(up);up();
  const a=ms.querySelector('.dfSetA');if(a)a.after(w);else ms.append(w);return true}
 /* sits under Appearance, whichever order the other parts of Settings are built in */
 const place=()=>{const ms=D.getElementById('moreSheet'),w=ms.querySelector('.hyAcc'),a=ms.querySelector('.dfSetA');if(a&&w&&a.nextElementSibling!==w)a.after(w)};
 const go=n=>{if(mount()){place();new MutationObserver(place).observe(D.getElementById('moreSheet'),{childList:true})}else if(n<40)setTimeout(()=>go(n+1),250)};go(0);
 return{get layout(){return lay},get pref(){return{...pref}},set,setPref,on:f=>L.push(f),LAY,PREF}})();

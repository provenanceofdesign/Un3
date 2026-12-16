/* ===== iPhone navigation round 5 (Rin's review 12-12 2:28 AM): medium picker mode, sheet header, toolbar, gesture chip ===== */
(()=>{const B=document.body,ph=()=>B.classList.contains('ph2');
 /* A. medium picker is its own mode */
 const kp=document.querySelector('.panel[data-panel="kind"]');
 const CHK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
 function deco(){if(!kp)return;kp.querySelectorAll('.chip.pv[data-k]').forEach(b=>{const k=b.dataset.k;if(!b.querySelector('.kId')){const s=document.createElement('small');s.className='kId';s.textContent=((KD[k]||{}).d||'').replace(/\.$/,'');b.appendChild(s);const c=document.createElement('i');c.className='kChk';c.innerHTML=CHK;b.appendChild(c)}});
  const sp=[...kp.querySelectorAll('.grp')].find(g=>g.querySelector('.chip.sty'));if(sp){const l=sp.querySelector('.lbl');if(l){const n=(KD[S.kind]||{}).n||'';let t=l.querySelector('.kSpT');if(!t){t=document.createElement('span');t.className='kSpT';l.insertBefore(t,l.firstChild);[...l.childNodes].forEach(nd=>{if(nd.nodeType===3&&nd.textContent.trim())nd.textContent=''})}t.textContent='Starting points for '+n}}}
 let lastSel=null;function mode(){const pz=document.querySelector('.bench .panels');const on=ph()&&B.classList.contains('shOpen')&&pz&&pz.dataset.st==='kind';B.classList.toggle('m-sel',!!on);if(on)deco();if(on!==lastSel){lastSel=on;dispatchEvent(new Event('resize'))}}
 setInterval(mode,200);document.addEventListener('click',()=>setTimeout(mode,30),true);
 /* gesture chip: shows only while a gesture on the art is under way */
 const gc=document.createElement('div');gc.className='uwGest';gc.setAttribute('aria-live','polite');B.appendChild(gc);let gT=0;
 window.uwGest=m=>{clearTimeout(gT);if(!m){gT=setTimeout(()=>gc.classList.remove('on'),150);return}gc.textContent=m;gc.classList.add('on')};
 /* toolbar scrim behind the status bar and buttons */
 const sc=document.createElement('div');sc.className='uwScrim';B.appendChild(sc);
 /* Settings lists the gestures on the art */
 const ms=document.getElementById('moreSheet');if(ms&&!ms.querySelector('.uwGes')){const sec=document.createElement('section');sec.className='keys uwGes';sec.innerHTML='<div class="lbl">Gestures on the art</div><dl class="klist"><dt>Pinch</dt><dd>Mark size (Letter size in Glyphs)</dd><dt>Two-finger drag</dt><dd>Move the art (Glyphs)</dd><dt>Drag a ring</dt><dd>Move a Burst source while Sources is open</dd><dt>Tap the art</dt><dd>Leave Preview</dd></dl>';const k=ms.querySelector('.keys');ms.insertBefore(sec,k||ms.querySelector('.credits'))}
})();
/* Default UI shell bridge (12-12 7:30 PM): the shell layer (mobile/shell.js) runs outside the main script */
window.__uwShell={S:()=>S,hist:()=>({n:hist.length,hi}),go:d=>histGo(d),album:on=>openAlbum(on),drift:on=>{if(on===undefined)return !!S.drift;setDrift(on)},PALE:()=>PALE(),KD:()=>KD,cv:()=>document.getElementById('cv'),undoAt:h0=>{let n=0;while(hi!==h0&&n++<80){const b=hi;histGo(-1);if(hi===b)break}},inColl:()=>{try{const st0=JSON.stringify(Object.fromEntries(KEEP.map(k=>[k,S[k]])));return favs.some(f=>JSON.stringify(f.settings)===st0)}catch(_){return false}},trunc:n0=>{if(n0>0&&hist.length>n0&&hi<n0){hist.length=n0;HM.length=Math.min(HM.length,n0);{const q=HQ[n0];HQ.length=Math.min(HQ.length,n0);if(q!==undefined&&hReady)UWStore.hist.trim(null,q)}try{histUI&&histUI()}catch(_){}}}};

/* Copy cleanup helpers, every size: hide a group heading when its group has only one row; whole Formula family row opens the picker */
(()=>{const D=document;
 const solo=()=>{D.querySelectorAll('.crows').forEach(w=>{let h=null,n=0;const fin=()=>{if(h)h.classList.toggle('dfSolo',n<2)};w.querySelectorAll(':scope>.crH').forEach(c=>c.classList.toggle('dfRel',c.textContent.trim()==='Relationship'));[...w.children].forEach(c=>{if(c.classList.contains('crH')){fin();h=c;n=0}else if(c.classList.contains('crow')&&!c.hidden&&getComputedStyle(c).display!=='none'){n++;/* heading that only repeats its first row's name */if(h){const t=c.querySelector('.crTx b');if(t&&t.textContent.trim().toLowerCase()===h.textContent.trim().toLowerCase())n=-99}}});fin()})};
 D.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('.fmSys');if(c&&!e.target.closest('.fmChg')){const b=c.querySelector('.fmChg');b&&b.click()}},true);
 let q=0;const soon=()=>{if(!q)q=setTimeout(()=>{q=0;solo()},120)};new MutationObserver(soon).observe(D.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});solo();
 /* medium picker: headings say Mediums / <Medium> starting points; each starting point shows its system on one line */
 const pk=()=>{const kp=D.querySelector('.panel[data-panel=kind]');if(!kp)return;const ls=kp.querySelectorAll('.grp>.lbl .lt, .grp>.lbl');const kg=D.getElementById('kindk'),pr=D.getElementById('presets');
  const setT=(g,t)=>{if(!g)return;const l=g.parentNode.querySelector(':scope>.lbl');if(!l)return;const lt=l.querySelector('.lt')||l;const tn=[...lt.childNodes].find(n=>n.nodeType===3&&n.nodeValue.trim());if(tn){if(tn.nodeValue.trim()!==t)tn.nodeValue=t}else if(lt.textContent.trim()!==t)lt.prepend(t)};
  setT(kg,'Mediums');const on=kg&&kg.querySelector('.chip[aria-pressed=true] span');setT(pr,(on?on.textContent.trim()+' ':'')+'starting points');
};
 setInterval(pk,700);pk()})();
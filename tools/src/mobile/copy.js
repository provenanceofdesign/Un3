/* Copy cleanup helpers, every size: hide a group heading when its group has only one row; whole Formula family row opens the picker */
(()=>{const D=document;
 const solo=()=>{D.querySelectorAll('.crows').forEach(w=>{let h=null,n=0;const fin=()=>{if(h)h.classList.toggle('dfSolo',n<2)};[...w.children].forEach(c=>{if(c.classList.contains('crH')){fin();h=c;n=0}else if(c.classList.contains('crow')&&!c.hidden&&getComputedStyle(c).display!=='none')n++});fin()})};
 D.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('.fmSys');if(c&&!e.target.closest('.fmChg')){const b=c.querySelector('.fmChg');b&&b.click()}},true);
 let q=0;const soon=()=>{if(!q)q=setTimeout(()=>{q=0;solo()},120)};new MutationObserver(soon).observe(D.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});solo()})();

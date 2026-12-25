/* ===== Properties (v127): one definition per setting =====
   A module declares a setting once: a hidden slider (range, step, default, key, how its number is written) or a row of choices. This file reads that declaration into one plain description
   and says how each layout presents it. Hybrid, Compose, Try things, Randomize's summaries and the audit all read this; none of them keeps its own copy of a range, a value or a rule. ===== */
window.UWPROP=(()=>{const D=document,$$=(s,r)=>[...(r||D).querySelectorAll(s)];
 /* what kind of property : how Hybrid shows it, how Compose shows it. The words are the presentation names used in ws_props.js and hy.css */
 const SHOW={amount:['ruler','line'],count:['steps','line'],angle:['dial','line'],place:['pad','line'],range:['range','line'],picture:['pictures','words'],choice:['words','words'],several:['words','words'],onoff:['switch','switch']};
 const present=(kind,layout)=>SHOW[kind][(layout||UWLAY.layout)==='compose'?1:0];
 const labOf=i=>{const l=i.previousElementSibling;return l&&l.matches('.lbl')?l:null},grpOf=e=>e.closest('.grp'),rowOf=e=>e.closest('.crow'),secOf=e=>e.closest('.wsSec');
 const txt=l=>{const e=l&&(l.querySelector('.lt')||l);return e?(e._n||[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim()||e.textContent.trim()):''};
 const rowName=r=>{const b=r&&r.querySelector('.crTx>b');return b?b.textContent.trim():''};
 /* a slider's kind follows from what it measures: degrees turn, small whole numbers step, everything else is an amount */
 const numKind=inp=>{const L=labOf(inp),b=L&&L.querySelector('b'),span=+inp.max-+inp.min,st=+inp.step||1,deg=b&&/°/.test(b.textContent);return deg&&(Math.abs(span-360)<=1||span===180)&&!inp.closest('.oSel')?'angle':st>=1&&span<=14&&!deg&&b?'count':'amount'};
 const nice=(i,v)=>{const a=+i.min,b=+i.max,s=+i.step||(b-a)/100;return Math.min(b,Math.max(a,+(Math.round((v-a)/s)*s+a).toFixed(6)))};
 function num(inp){if(inp._prop)return inp._prop;const t=inp.nextElementSibling&&inp.nextElementSibling.matches('.tuner')?inp.nextElementSibling:null;
  return inp._prop={el:inp,tuner:t,key:inp.dataset.key||inp.dataset.fmkey||inp.id||'',get kind(){return inp._pk||(t&&t._ws==='pad'?'place':t&&t._ws==='range'?'range':numKind(inp))},
   get name(){return txt(labOf(inp))||rowName(rowOf(inp))},get row(){return rowName(rowOf(inp))},get min(){return+inp.min},get max(){return+inp.max},get step(){return+inp.step||(inp.max-inp.min)/100},
   get def(){const d=typeof uwDefOf==='function'?uwDefOf(inp):inp.dataset.def!==''&&inp.dataset.def!=null?+inp.dataset.def:null;return d},get value(){return+inp.value},
   set(v){v=nice(inp,v);if(+inp.value===v)return;inp.value=v;inp.dispatchEvent(new Event('input',{bubbles:true}));if(inp._tun)inp._tun()},
   say(v){const f=t&&t._fmt;return f?String(f(v==null?+inp.value:v)):String(v==null?inp.value:v)},get applies(){return applies(inp)}}}
 const MUL=new Set(typeof WS_MULTI==='undefined'?[]:WS_MULTI),chipsOf=c=>[...c.children].filter(x=>x.matches('.chip')&&!x.hidden),word=b=>{const s=[...b.querySelectorAll(':scope>span:not(.kId):not([aria-hidden=true])')].pop();return((s||b).textContent||'').trim()||b.getAttribute('aria-label')||b.dataset.k||''};
 function pickOf(c){if(c._prop)return c._prop;return c._prop={el:c,key:c.dataset.key||c.id||'',get kind(){const L=chipsOf(c);return c.classList.contains('wsMul')||MUL.has(c.id)||/^\[/.test(c.dataset.val||'')?'several':c.classList.contains('wsSw')?'onoff':c.matches('.wsPics,.pvs')?'picture':'choice'},
   get name(){const g=grpOf(c);let l=c.previousElementSibling;while(l&&!l.matches('.lbl'))l=l.previousElementSibling;return txt(l||(g&&g.querySelector(':scope>.lbl')))||rowName(rowOf(c))},get row(){return rowName(rowOf(c))},
   get options(){return chipsOf(c).map(b=>({k:b.dataset.k,n:word(b),on:b.getAttribute('aria-pressed')==='true',el:b}))},get value(){const o=this.options.find(o=>o.on);return o?o.k:null},
   set(k){const o=this.options.find(o=>o.k===k);if(o&&(!o.on||c.classList.contains('wsMul')))o.el.click()},say(v){const O=this.options;if(v!=null){const o=O.find(o=>o.k===v);return o?o.n:''}const L=O.filter(o=>o.on);return L.length>2?L.length+' on':L.map(o=>o.n).join(', ')},get applies(){return applies(c)&&chipsOf(c).length>1}}}
 /* a setting applies when nothing on the way up to its section has been put away. Works for sections that are not open */
 const gone=e=>e.hidden||e.style.display==='none'||e.matches('.tuner,.chips,.grp')&&!e.matches('.wsHide,.wsHid2,.wsNil')&&getComputedStyle(e).display==='none';
 function applies(e){if(gone(e)&&!e.matches('.tunsrc'))return false;const t=e.nextElementSibling;if(e.matches('.tunsrc')&&t&&t.matches('.tuner')&&gone(t))return false;const l=e.matches('.tunsrc')&&labOf(e);if(l&&gone(l)&&!l.classList.contains('wsHid2'))return false;
  for(let p=e.parentElement;p&&!p.matches('.wsSec,.panel');p=p.parentElement)if(gone(p)||p.matches('.oSel[hidden]'))return false;return true}
 const boxes=(k,s)=>$$('.wsSec').filter(b=>b.dataset.k===k&&(!s||b.dataset.s===s)),within=b=>$$('.tunsrc,.chips',b).filter(e=>!e.closest('.eq,.eqEd,.fmEd,.fmKeys,.srcActs,.oAct,.oAdd,.oList,.uwObj,.ctSrcBox')).map(e=>e.matches('.chips')?pickOf(e):num(e));
 const list=(k,s,all)=>boxes(k||D.body.dataset.kind,s).flatMap(b=>within(b).map(p=>Object.assign(p,{section:b.dataset.s,medium:b.dataset.k}))).filter(p=>all||p.applies);
 const of=e=>{const i=e.closest('.chips');if(i)return pickOf(i);const t=e.closest('.tuner');if(t)return num(t.previousElementSibling);const o=e.closest('.wsPad,.wsRg,.wsDial,.wsStep');if(o){let q=o;while(q&&!q.matches('.tunsrc'))q=q.previousElementSibling;return q?num(q):null}return null};
 /* a closed section in a few words: its first choice, then its first number */
 const sum=(k,s)=>{const L=list(k,s),C=L.filter(p=>['picture','choice'].includes(p.kind)),set=p=>!/^(none|off|)$/i.test(p.say()),a=C.find(set)||C.length&&L.find(p=>p.kind==='several'&&set(p))||C[0]/* "None" only when every choice says none */,b=L.find(p=>['amount','count','angle'].includes(p.kind)&&!/(\.lo|\.hi|Lo|Hi)$/.test(p.key)/* half a range says nothing on its own */),o=[];if(a)o.push(a.say());if(b&&(!a||o[0].length<14)){const v=b.say();o.push(a||L.length>1&&!/[a-z]/i.test(v)?b.name+' '+v:v)}return o.filter(Boolean).join(', ')};
 return{SHOW,present,numKind,num,pick:pickOf,list,of,sum,applies}})();

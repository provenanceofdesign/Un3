/* Install the bigger word lists (Rin 12-13). Saved artworks made before this keep their old words:
   S.lexV 1 = original lists, 2 = expanded lists. New work, starting points and topic or word changes use 2. */
(()=>{if(typeof LEX==='undefined'||typeof LEXW==='undefined')return;
 const dd=a=>{const s=new Set;return a.filter(x=>{const k=JSON.stringify(x).toLowerCase();if(s.has(k))return false;s.add(k);return true})};
 if(!KEEP.includes('lexV'))KEEP.push('lexV');DV.lexV=2;if(S.lexV==null)S.lexV=2;
 try{if(typeof HIDE!=='undefined'&&HIDE.add)HIDE.add('lexV')}catch(_){}
 for(const k of Object.keys(LEX)){const O=LEX[k],w=LEXW[k];if(!w)continue;
  const N={...O,A:dd(w.A),B:dd(w.B),X:dd(w.X),Y:dd(w.Y),D:dd(w.D)};
  Object.defineProperty(LEX,k,{enumerable:true,configurable:true,get:()=>(typeof S!=='undefined'&&S&&S.lexV===1)?O:N})}
 window.__lexOld=k=>{const v=S.lexV;S.lexV=1;try{return LEX[k]}finally{S.lexV=v}};
 const oA=applyFav;applyFav=function(f){const st=(f&&f.settings)||{};const r=oA.apply(this,arguments);if(st.lexV===undefined){S.lexV=1;try{req()}catch(_){}}return r};
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#lex,#newWords')&&S.lexV!==2){S.lexV=2;try{save()}catch(_){}}},true);
 try{req()}catch(_){}
})();

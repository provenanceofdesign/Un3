# v123 integration pass (12-21): History panel stays on screen and says what it keeps, truthful randomize wording, tab randomize scoped to the current medium.
def IG(a,b,n=1):
  global src
  assert src.count(a)==n,('integ_rp',a[:80],src.count(a));src=src.replace(a,b)
# History: the panel sat at the top of a scrolling inspector, so on Mac it opened out of view after scrolling. It now covers what you see of the inspector, and focus goes in and comes back.
IG("hp.classList.toggle('sheet',h===document.body);hp.hidden=false;hb.setAttribute('aria-pressed','true');render()}else{hp.hidden=true;hb.setAttribute('aria-pressed','false')}B.classList.toggle('histOpen',on)}",
   "hp.classList.toggle('sheet',h===document.body);const was=hp.hidden;hp.hidden=false;hpFit();hb.setAttribute('aria-pressed','true');render();if(was){hpBack=document.activeElement;try{hp.querySelector('.hpX').focus({preventScroll:true})}catch(_){}}}else{const had=hp.contains(document.activeElement);hp.hidden=true;hb.setAttribute('aria-pressed','false');if(had){const f=hpBack&&hpBack.isConnected&&hpBack.offsetParent?hpBack:null;try{f&&f.focus({preventScroll:true})}catch(_){}}hpBack=null}B.classList.toggle('histOpen',on)}\n"
   " let hpBack=null;function hpFit(){if(hp.hidden)return;const h=hp.parentNode;if(hp.classList.contains('sheet')||!h||h===document.body){hp.style.cssText='';return}const r=h.getBoundingClientRect();hp.style.cssText=`position:fixed;inset:auto;left:${r.left+h.clientLeft}px;top:${r.top}px;width:${h.clientWidth}px;height:${r.height}px;border-radius:0`}\n"
   " addEventListener('resize',hpFit);if(window.ResizeObserver)new ResizeObserver(hpFit).observe(document.querySelector('.insp')||document.body);")
IG("Every version you\\'ve made. Nothing here is ever deleted.","Your last 300 steps. Collect a version to keep it for good.")
# Randomize all changes the medium too; the words said it did not
IG('title="Randomize everything except the medium (S)"','title="Randomize everything, including the medium (S)"')
IG('title="Randomize everything except the medium"','title="Randomize everything, including the medium"')
# Randomize this tab: other mediums' rows are in the same panel, hidden by their wrapper, and were being rolled as well. Unavailable choices are not picked.
IG("function diceMod0(k,quiet){const pn=","function diceMod0(k,quiet){if(window.__tabDice&&window.__tabDice(k,quiet))return;const pn=")
IG(" const vis=g=>getComputedStyle(g).display!=='none';const ids="," const vis=g=>{if(getComputedStyle(g).display==='none'||g.closest('.crow[hidden]'))return false;const w=g.closest('.crows');return !(w&&getComputedStyle(w).display==='none')};const ids=")
IG("const cs=[...el.querySelectorAll('.chip')];if(!cs.length)continue;","const cs=[...el.querySelectorAll('.chip')].filter(c=>!c.hidden&&c.style.display!=='none'&&!c.disabled&&c.getAttribute('aria-disabled')!=='true');if(!cs.length)continue;")
# Glyphs: Font per script (gl_font.js) and the Radial, Irregular and bent grids (gl_ui.js). With the defaults every line below does what it did before.
IG("function ensureFont(){if(fontBusy||S.font===curFont)return;fontBusy=true;const k=S.font;if(curFont)toast(`Setting the type in ${TYPES[k].n}…`);","function ensureFont(){if(fontBusy||glFK()===curFont)return;fontBusy=true;const k=glFK();")
IG("then(()=>{fontBusy=false;if(S.font!==curFont)ensureFont();","then(()=>{fontBusy=false;if(glFK()!==curFont)ensureFont();")
IG("function render(){if(ready&&S.font!==curFont)ensureFont();","function render(){if(ready&&glFK()!==curFont)ensureFont();")
IG("const all=ALLCH(),fams=[...TYPES[fk].f,...FONTS],STK=stackOf(fk);","const all=ALLCH(),fams=[...glFams(fk),...FONTS],CHF=glChFont(fk),STK=CHF?stackOf('clean'):stackOf(fk);")
IG("const list=all.map(ch=>{const m=mx.measureText(ch);","const list=all.map(ch=>{if(CHF)mx.font=`${R}px ${CHF(ch)}`;const m=mx.measureText(ch);")
IG("list.forEach((g,i)=>{const f=fit(g,F,cs*0.92,cs*0.92);const x=","list.forEach((g,i)=>{if(CHF)mx.font=`${F}px ${CHF(g.ch)}`;const f=fit(g,F,cs*0.92,cs*0.92);const x=")
IG("STACK=STK;curFont=fk;","STACK=STK;CHSTACK=CHF;curFont=fk;")
IG("let STACK=stackOf('clean'),","let CHSTACK=null,STACK=stackOf('clean'),")
IG("c.font=`100px ${STACK}`;const m=c.measureText(ch);","c.font=`100px ${CHSTACK?CHSTACK(ch):STACK}`;const m=c.measureText(ch);")
IG("m.font=`${Fz}px ${STACK}`;m.textAlign='center';m.fillStyle='#fff';","m.font=`${Fz}px ${CHSTACK?CHSTACK(gch):STACK}`;m.textAlign='center';m.fillStyle='#fff';")
IG(" for(let j=0;j<g.rows;j++)for(let i=0;i<g.cols;i++){\n  const q=j*g.cols+i,c=g.C[q];if(!c)continue;const m=GL[c];if(!m)continue;\n",
   " const _cl=typeof glCells==='function'?glCells(g,W,H):null,_nc=_cl?_cl.length:g.rows*g.cols;let _lf='';\n for(let _n=0;_n<_nc;_n++){const _c=_cl?_cl[_n]:null,j=_c?_c[1]:(_n/g.cols)|0,i=_c?_c[0]:_n%g.cols;\n  const q=j*g.cols+i,c=g.C[q];if(!c)continue;const m=GL[c];if(!m)continue;if(CHSTACK){const s=CHSTACK(c);if(s!==_lf){_lf=s;ctx.font=`${Fz}px ${s}`}}\n")
IG("x=ox+(i+0.5+(_gs&&(j&1)?.5:0))*g.cw-(_gs?g.cw*.25:0),y=oy+(j+0.5)*g.ch;","x=_c?_c[2]:ox+(i+0.5+(_gs&&(j&1)?.5:0))*g.cw-(_gs?g.cw*.25:0),y=_c?_c[3]:oy+(j+0.5)*g.ch;")
# A font that cannot write the picked scripts used to be swapped for Clean behind your back. The Clean letters fill in either way, so the choice is kept.
IG("if(!fontOK(S.font)){const was=TYPES[S.font].n;S.font='clean';try{toast(`${was} can't write those alphabets, so the type is now Clean`)}catch(_){}}","")
IG("for(const k in TYPES)if(fontOK(k))TT[k]=TYPES[k];","for(const k in TYPES)if(fontOK(k)||k===S.font)TT[k]=TYPES[k];")
# Undo then reopen: the first automatic step differs from the stored one only in fields nobody had set yet (undefined against their default), so it was
# stored as a new step and redo was lost. Steps are now compared by what they mean.
# v129: the same for palCur, the last curated palette. The Colour row fills it in from the palette by itself, so not having it yet is no difference.
IG("const snap=()=>Object.fromEntries(","const hSame=(a,b)=>{if(!a||!b)return false;const n=(o,k,p)=>o[k]!==undefined?o[k]:k in DV?DV[k]:p[k]===''||p[k]===false||p[k]===0||p[k]===null?p[k]:undefined;return KEEP.every(k=>a[k]===b[k]||k==='palCur'&&(a[k]===undefined||b[k]===undefined)||JSON.stringify(n(a,k,b))===JSON.stringify(n(b,k,a)))};\nconst snap=()=>Object.fromEntries(")
IG("if(hi>=0&&JSON.stringify(hist[hi])===JSON.stringify(cur))return histUI();","if(hi>=0&&hSame(hist[hi],cur))return histUI();")
IG("if(sh.length&&lhi>=0&&JSON.stringify(sh[0])===JSON.stringify(nh[lhi]))skip=1;","if(sh.length&&lhi>=0&&hSame(sh[0],nh[lhi]))skip=1;")
# A palette of one colour stopped Chart's bands (0/0 along the gradient)
IG("gr.addColorStop(TR==='up'?1-i/(P.length-1):i/(P.length-1),","gr.addColorStop(P.length<2?0:TR==='up'?1-i/(P.length-1):i/(P.length-1),")

# History for the keyboard and screen readers: a version and its star are two buttons side by side (one held the other, so Enter on the star also jumped to that version), and the two lists are tabs
IG('data-i="${i}" role="button" tabindex="0">','data-i="${i}"><button type="button" class="hpGo" aria-label="${(t+(sub?\', \'+sub:\'\')+(tm(m.t)?\', \'+tm(m.t):\'\')).replace(/[<"&]/g,\' \')}"${i===hi?\' aria-current="true"\':\'\'}></button>')
IG('aria-label="Star" aria-pressed="${!!m.star}"','aria-label="Star ${t.replace(/[<"&]/g,\' \')}" aria-pressed="${!!m.star}"')
IG("HM[i].star=!HM[i].star;hmSave(i);render();return}histJump(i)};r.onkeydown=e=>{if(e.key==='Enter')r.click()}})}","HM[i].star=!HM[i].star;hmSave(i);render();const s=list.querySelector(`.hpRow[data-i=\"${i}\"] .hpStar`);(s||hp.querySelector('.hpSeg [aria-selected=true]')).focus({preventScroll:true});return}const k=e.detail===0;histJump(i);if(k){const g=list.querySelector(`.hpRow[data-i=\"${i}\"] .hpGo`);g&&g.focus({preventScroll:true})}}})}")
IG("sg.forEach(b=>b.setAttribute('aria-selected',b.dataset.f===filt));","sg.forEach(b=>{b.setAttribute('role','tab');b.setAttribute('aria-selected',b.dataset.f===filt)});")

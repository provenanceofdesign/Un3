# Small pictures stay put (Rin 12-26: "It's kinda glitchy on my phone.").
# Every tap on a starting point threw the ten medium cards away and drew them again, and a starting point with another typeface did the same to
# all the starting points: the drawer went blank, then filled in one by one. Now a row of picture buttons is kept while its choices are the same,
# a picture is only ever replaced by a finished one, and none changes while the medium drawer is open.
def st_(a,b):
    global out
    assert out.count(a)==1,a
    out=out.replace(a,b)
st_("""  el.onclick=null;return}el.innerHTML=Object.keys(obj).map(k=>`<button class="chip${pv?' pv':''}" """.rstrip(' ')+" ","""  el.onclick=null;return}
 const same=pv&&el._pv===pv&&el.children.length===Object.keys(obj).length&&Object.keys(obj).every((k,i)=>{const b=el.children[i],n=b.querySelector(':scope>span:not(.g)');return b.dataset.k===k&&n&&n.textContent===String(label(k))});if(pv)el._pv=pv;
 if(same)for(const b of el.children)b.setAttribute('aria-pressed',!!isOn(b.dataset.k));else el.innerHTML=Object.keys(obj).map(k=>`<button class="chip${pv?' pv':''}" """.rstrip(' ')+" ")
# medium cards: drawn once, one at a time while nothing is being touched, so opening the drawer does not wait for ten pictures
st_("if(!c.getClientRects().length)return;PVN=","if(window.__pvOne?c!==window.__pvOne:c.dataset.pv.startsWith('kind:')){kindSoon();return}if(!window.__pvOne&&!c.getClientRects().length)return;PVN=")
st_("{const kk=val+'|'+keep.seed+'|'+c.width+'|'+curFont+'|'+(window.RVER||'');if(c.dataset.pvk===kk)return;c.dataset.pvk=kk}","c.dataset.pvk='1';c.width=c.width;")
st_("let pvT=0;function previewsSoon(){","""let kpT=0;function kindSoon(){if(kpT)return;const step=()=>{kpT=0;const c=[...document.querySelectorAll('#kindk canvas[data-pv]')].find(c=>!c.dataset.pvk);if(!c)return;if(!ready||uwBusy()||document.hidden){kpT=setTimeout(step,250);return}
 window.__pvOne=c;try{previews()}finally{window.__pvOne=null;c.dataset.pvk='1'}kpT=setTimeout(step,60)};kpT=setTimeout(step,60)}
let pvT=0;function previewsSoon(){""")
# starting points: another typeface draws them again in place, and not while someone is choosing
st_("function buildCrate(){const el=$('presets');if(!ready||crateBuilt===curFont)return;crateBuilt=curFont;","""function buildCrate(){const el=$('presets');if(!ready||crateBuilt===curFont)return;if(el.children.length){if(document.body.classList.contains('wsPicking'))return;crateBuilt=curFont;for(const b of el.children)delete b.dataset.dn;return}crateBuilt=curFont;""")
st_("if(!el)return;if(!el.children.length)buildCrate();","if(!el)return;buildCrate();")
st_("const c=b.querySelector('canvas'),keep=JSON.stringify(S),g0=G,t0=T;","const c=b.querySelector('canvas'),keep=JSON.stringify(S),g0=G,t0=T;c.width=c.width;")

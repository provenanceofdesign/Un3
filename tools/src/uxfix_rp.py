# MVP audit build defects BD2/BD3 (12-15, [Foundation] Audit Un3 for MVP launch): approved 12-12 renames + readable History labels. Words only, no render change.
def UX(a,b,n=1):
  global src
  assert src.count(a)==n,(a[:70],src.count(a));src=src.replace(a,b)
UX('</svg>Back to studio</button>','</svg>Back to Create</button>')
UX('Tap a piece to hang it back in the studio.','Tap a piece to open it in Create.')
UX('aria-label="Shuffle everything"','aria-label="Randomize all"',2)
UX('title="Shuffle everything except the kind: marks, layout, colour, effects and arrangement (S)"','title="Randomize everything except the medium (S)"')
UX('title="Shuffle everything except the kind"','title="Randomize everything except the medium"')
UX("d.setAttribute('aria-label','Shuffle '+(MODN[k]||'')+' only')","d.setAttribute('aria-label','Randomize '+(MODN[k]||'')+' only')")
UX("{p:'New arrangement',s:'Surprise me',v:'Saved'}[k]","{p:'New arrangement',s:'Randomize all',v:'Saved'}[k]")
UX("const sl=$('surLbl');if(sl){sl.textContent='Surprise me';","const sl=$('surLbl');if(sl){sl.textContent='Randomize all';")
UX("toast('Added to Masterpieces')","toast('Added to Collection')")
# History: readable names, medium wording, and a randomize that also touched other mediums' hidden keys only lists this medium's settings
UX("if(m.sur)return['Surprise me','Everything except Secret'];","if(m.sur)return['Randomize all','Everything except Secret'];")
UX("if(ch.includes('kind'))return['Changed type',","if(ch.includes('kind'))return['Changed medium',")
UX("if(!ch.length)return['No change',''];\n  const pa=HM[hPar(i)]||{};",
   "if(!ch.length)return['No change',''];\n  {const PFX={score:'sv',burst:'bx',contours:'ct',flow:'fl',diagram:'dg',aurora:'au',city:'cy',chart:'ch',formula:'fm'},own=PFX[b.kind],oth=Object.entries(PFX).filter(([kd])=>kd!==b.kind&&!(kd==='chart'&&b.kind==='diagram')).map(e=>e[1]),foreign=k=>oth.some(p=>k.startsWith(p)&&k.length>p.length&&k[p.length]===k[p.length].toUpperCase()&&!(own&&k.startsWith(own)));if(!ch.includes('kind')){const f2=ch.filter(k=>!foreign(k));if(f2.length&&f2.length<ch.length){ch.length=0;ch.push(...f2)}}}\n  const pa=HM[hPar(i)]||{};")
# BD2 root cause: "Randomize this tab" on Score recorded ~24 entries (controls that call record() directly). Inside a one-entry action (hist_fix __noRec) record waits; the action records once at the end.
UX("function record(){save();const cur=snap();","function record(){if(window.__noRec)return;save();const cur=snap();")
# The hist_fix/kr wrappers never reach the base diceMod (it is re-bound after they run), so the one-entry guard goes into the base function itself.
UX("function diceMod(k,quiet){const pn=","function diceMod(k,quiet){window.__noRec=(window.__noRec||0)+1;try{return diceMod0.apply(this,arguments)}finally{window.__noRec--;if(!window.__noRec){try{clearTimeout(recT)}catch(_){}try{record()}catch(_){}}}}\nfunction diceMod0(k,quiet){const pn=")

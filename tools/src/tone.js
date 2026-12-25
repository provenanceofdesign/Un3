/* ===== Tone (2026-12-25.palette): how a palette's own colours are laid on its own background, for Aurora and Diagram.
   A pale colour is never swapped for a brown or a black. When a mark has to be readable the colour moves away from the background in
   lightness only, on its own hue; when it only has to be seen it gets more width or more coverage and keeps its exact value. ===== */
function tnNew(){return rverAtLeast('2026-12-25.palette')}
/* how far two colours are apart to the eye (OKLab), so a pale pink on cream counts for its hue as well as its lightness */
function tnGap(a,b){const A=toLCh(a),B=toLCh(b);return Math.hypot(A[0]-B[0],A[1]*Math.cos(A[2])-B[1]*Math.cos(B[2]),A[1]*Math.sin(A[2])-B[1]*Math.sin(B[2]))}
/* the same hue, moved away from the background only as far as the contrast ratio asks. A colour that already has it comes back untouched */
function tnHold(h,bg,need){const b=hex(bg);if(cRatio(hex(h),b)>=need)return h;const [L,C,H]=toLCh(h),far=cRatio([255,255,255],b),/* a colour lighter than the background gets lighter, a darker one darker, while there is room */up=relL(b)<.18||relL(hex(h))>relL(b)&&far>=need*.85,/* a yellow that deepens turns to gold, not to olive */gold=(a,k)=>a>1.2&&a<2.15?a-(a-1.2)*Math.min(1,k*3):a;let q=h;for(let i=1;i<=40;i++){q=fromLCh(up?L+(1-L)*i/40:L*(1-i/40),C,up?H:gold(H,i/40));if(cRatio(hex(q),b)>=need)return q}return up||far>cRatio([0,0,0],b)?'#ffffff':'#111111'}
/* the palette's own colours that can be told from the background, the most distinct first. The accent is kept apart, it has its own control */
function tnList(p,min){const L=[...new Set(p.s)].filter(c=>hexOk(c)&&tnGap(c,p.bg)>=min).sort((a,b)=>tnGap(b,p.bg)-tnGap(a,p.bg));if(!L.length)L.push(hexOk(p.a)?p.a:tnHold(p.s[0]||p.bg,p.bg,2));return L}
/* the palette's clearly different hues (25 degrees apart or more), in palette order; [] for a palette of tones */
function tnHues(p){const o=[];for(const h of new Set(p.s)){if(!hexOk(h)||tnGap(h,p.bg)<(relL(hex(p.bg))<.18?.3:.05))continue;const [,c,a]=toLCh(h);if(c<.04)continue;if(o.every(q=>Math.abs(Math.atan2(Math.sin(a-toLCh(q)[2]),Math.cos(a-toLCh(q)[2])))>.44))o.push(h)}return o.length>2?o:[]}
/* a line in a pale colour gets more width instead of more darkness: 1 at full contrast, up to 1.8 for the palest */
function tnWide(h,bg){return Math.max(1,Math.min(1.8,Math.sqrt(5/cRatio(hex(h),hex(bg)))))}
/* what a Diagram draws with. Three steps back from the words: words, then nodes and connections, then hatching and guides.
   deg = how many connections each node has, src = the node each connection starts from */
function dgTones(p,mono,sid,deg){const bg=p.bg,bgc=hex(bg),r=h=>cRatio(hex(h),bgc),S1=[...new Set(p.s)].filter(hexOk).sort((a,b)=>r(b)-r(a)),strong=S1[0]||p.a,top=r(strong)<4.6&&hexOk(p.a)&&r(p.a)>=4.6?p.a:strong,dark=relL(bgc)<.18,ink=tnHold(top,bg,4.6),hues=mono?[]:tnHues(p),
  tones=S1.filter(h=>h!==top&&tnGap(h,bg)>.12),mid=mono?ink:tnHold(tones[Math.min(1,tones.length-1)]||top,bg,3),acc=mono||!hexOk(p.a)?ink:p.a,mx=Math.max(1,...deg),hub=deg.indexOf(mx);
 /* On a dark background (Rin, 12-25): the lightest colour is kept for what leads, the busiest word, the connections that touch it and the ones between busy words.
    Everything else shares the rest of the palette, near-blacks left out, held far enough from the background to be followed at phone size. A palette of tones stays in its tones */
 if(dark&&!mono){const own=hexOk(p.a)?p.a:top,lead=tnHold(r(own)>r(top)?own:top,bg,4.6),rest=S1.filter(h=>h!==lead&&tnGap(h,bg)>.25),/* a coloured ground has less room above it than a black one, so less is asked there and the colours stay themselves */need=Math.max(2.6,Math.min(4.2,r('#ffffff')*.36)),few=rest,busy=i=>i===hub||deg[i]>=3&&deg[i]>mx*.6,of=i=>few.length?few[(hr(sid,i,56)*few.length)|0]:mid,ac=tnHold(own===lead&&rest.length?rest[0]:own,bg,need),soft=tnHold(pwMixHex(lead,bg,.2),bg,4.6);
  return{ink:lead,hub,acc:ac,node:i=>i===hub?lead:of(i),edge:h=>tnHold(h,bg,need),text:(h,i)=>busy(i)?lead:tnHold(h,bg,4.6),wide:h=>h===lead?1:tnWide(h,bg),lead:(a,b)=>a===hub||b===hub||busy(a)&&busy(b),line:(a,b,q)=>tnHold(q<.75?of(a):ac,bg,need),word:i=>busy(i)?lead:soft,
   size:i=>.86+.5*(deg[i]/mx),C:{ink:lead,acc:ac,back:tnHold(tones[tones.length-1]||hues[0]||top,bg,2),guide:tnHold(tones[tones.length-1]||top,bg,2.4)}}}
 const node=i=>hues.length?hues[(hr(sid,i,56)*hues.length)|0]:i===hub||deg[i]>mx*.6?ink:mid;
 return{ink,hub,node,acc,edge:h=>tnHold(h,bg,dark?4.2:2.1),text:h=>tnHold(h,bg,4.6),wide:h=>tnWide(h,bg),
  size:i=>.86+.5*(deg[i]/mx),C:{ink,acc:tnHold(acc,bg,3),back:mono?ink:tnHold(tones[tones.length-1]||hues[0]||top,bg,2),guide:mono?ink:tnHold(tones[tones.length-1]||top,bg,2.4)}}}

/* Glow a new piece starts with (reviewed medium by medium, 25 December 2026). On a dark ground light spills and the marks gain from it. On a pale ground there is no light to spill:
   it only thins the ink, black notes turn grey and halftone dots lose their edge, so it starts off. City paints its whole frame, and there it bleaches the walls: off on both.
   Aurora is light itself and keeps it. Only a starting value: the slider is the person's from then on */
function glowOf(kind,pal){if(kind==='city')return 0;if(kind==='aurora')return .6;const p=PAL[pal];return p&&hexOk(p.bg)&&relL(hex(p.bg))>.35?0:.6}
/* the palette a piece is on, under any edits, and the Glow that goes with it when that palette changes (Glyphs and Score): a pale ground puts away the Glow the piece came with, a dark one brings it back. A Glow set by hand stays */
const palBase=()=>S.palette==='__w'||S.palette==='__e'?S.pwBase:S.palette;
function glowFit(from,to){if(S.kind!=='glyphs'&&S.kind!=='score')return;const a=glowOf(S.kind,from),b=glowOf(S.kind,to),g=+S.bloom||0;
 if(a>b&&g===a){S.bloom=b;glowFit.put=1;return}if(b>a&&glowFit.put&&!g)S.bloom=b;if(a>b||b)glowFit.put=0}

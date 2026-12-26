# Chart words anyone can read (Rin 12-25: phone sizes, Tomato, Terracotta, Fog). Works on `out`, the finished page. Gated by 2026-12-25.starts: anything saved before draws as it did.
# Measured causes: (1) text size follows the frame's width alone, so a phone drew 7 px words; (2) the ink was always the palette's last colour, which on Terracotta is a teal
# as dark as the ground (contrast 1.1) and on Fog a white at 2.6; (3) Glow lays a blurred copy over a pale chart, which took up to 45% of the contrast out of every letter.
def _CH(a,b,n=1):
  global out
  i=out.index("\nchart(x,W,H,r,C,o){");j=out.index("\ndiagram(x,W,H,r,C,o){",i);s=out[i:j]
  assert s.count(a)==n,('chart_rp',a[:90],s.count(a));out=out[:i]+s.replace(a,b)+out[j:]
# every word goes through tf(), which draws it and keeps a note of it
_CH("x.fillText(","tf(",10)
_CH("light=C.light,ink=C.ink,ws=S.wseed||0,","light=C.light,V7=rverAtLeast('2026-12-25.starts'),ink=V7?chInk(C.ink,p,light):C.ink,TU=V7?chTall(W,H):1,ws=S.wseed||0,")
_CH(" const N=Math.round(S.chN==null"," const TX=V7&&BLM()?(SECA.chT=[]):null,tf=(t,a,b)=>{x.fillText(t,a,b);if(TX)TX.push([t,a,b,x.font,x.textAlign,x.textBaseline,x.fillStyle,x.getTransform()])};\n const N=Math.round(S.chN==null")
_CH("const fs=Math.max(W/110,Math.min(o.cs*.85,W/45)),","const fs=Math.max(W/110,Math.min(o.cs*.85,W/45))*TU,")
_CH("ml=Math.max(W*.1,fs*7.5),mr=Math.max(W*.04,fs*2),","ml=TU>1?(S.chCoord==='polar'?W*.05:S.chAxes==='hidden'?fs*4.6:fs*6):Math.max(W*.1,fs*7.5),mr=TU>1?W*.05:Math.max(W*.04,fs*2),")
_CH("ink.match(/\\d+/g);return`rgba(${m[0]},${m[1]},${m[2]},${a})`}","ink.match(/\\d+/g);return`rgba(${m[0]},${m[1]},${m[2]},${a})`},inkT=a=>V7?ink:inkA(a)")
# the panel is ground too: Glow must not light it (svb.py, 2026-12-25.glow)
_CH("x.fillStyle=pl;x.fillRect(X0,Y0,PW,PH)","SECA.chP=pl;x.fillStyle=pl;x.fillRect(X0,Y0,PW,PH)")
_CH("x.fillStyle=inkA(.9)","x.fillStyle=inkT(.9)")
_CH("x.fillStyle=inkA(.8)","x.fillStyle=inkT(.8)",2)
_CH("Math.max(2.6,fs*.3)","Math.max(2.6,fs/TU*.3)")
# the words above the picture: the two ends move under the title when the three would touch
_CH("tf(cs(XL[1]),X0+PW/2,ty);","const tw3=TU>1&&S.chCoord!=='polar'?x.measureText(cs(XL[1])+(XL[0]||'')+(XL[2]||'')+'← → mm').width:0,tU=tw3>PW?fs*1.45:0;tf(cs(XL[1]),X0+PW/2,ty-tU);")
# a toned mark on a bright cloud goes darker than the cloud, whatever the ground (it went white on cream)
_CH("shadeC(near(px,py),light?.55:1.35)","shadeC(near(px,py),light||V7&&chLum(near(px,py))>.4?.55:1.35)")
_CH("x.translate(X0-fs*4.4,","x.translate(X0-fs*(TU>1&&AXM==='hidden'?3:4.4),")
# labels pick the dark or the light by the contrast it gives, not by a fixed halfway point
_CH("dk=lb>.48,","dk=lb>(V7?.42:.48),")
# 2026-12-26.read: a label over a cloud is measured against the pixels behind it, not their average. Its halo grows only as strong as the hardest tenth of them needs
_CH("let sum=0,n=0;for(let iy=0;iy<3;iy++)","let sum=0,n=0;LS=[];for(let iy=0;iy<3;iy++)")
_CH("sum+=L2(c)/255;n++}","sum+=L2(c)/255;n++;LS.push(c)}")
_CH("const fdat=f.getImageData","let LS=[];const RD=rverAtLeast('2026-12-26.read'),ldRGB=c=>(c[0]==='#'?hex(c):c.match(/\\d+/g).slice(0,3).map(Number)),worst=(c,h,a)=>{const q=LS.map(b=>cRatio(ldRGB(c),b.map(v=>v+(h-v)*a))).sort((u,v)=>u-v);return q[LS.length*.1|0]};const fdat=f.getImageData")
_CH("dk=lb>(V7?.42:.48),tc=dk?DARK:LITE,hc=dk?'rgba(255,255,255,.6)':'rgba(0,0,0,.55)';","dk=lb>(V7?.42:.48),tc=dk?DARK:LITE;let hA=dk?.6:.55;if(RD)while(hA<.95&&worst(tc,dk?255:0,hA)<5.5)hA+=.05;const hc=dk?`rgba(255,255,255,${hA})`:`rgba(0,0,0,${hA})`;")
_CH("x.lineWidth=fs*.2;x.strokeStyle=hc;","x.lineWidth=fs*(RD?.2+(hA-.55)*.6:.2);x.strokeStyle=hc;")
_i=out.index("function drawKind(x,W,H)")
out=out[:_i]+"""const chLum=c=>relL(c[0]==='#'?hex(c):c.match(/\\d+/g).slice(0,3).map(Number));
const chTall=(W,H)=>H>W?Math.min(1.5,1+(H/W-1)):1;
/* The palette's own ink when it reads on this ground (4.5 to 1); otherwise the palette colour that reads best, moved towards black or white only as far as it must */
function chInk(ink,p,light){const bg=hex(p.bg),pl=light?bg.map(v=>(v+510)/3):bg.map(v=>Math.min(255,v*1.25+8)),R=c=>Math.min(cRatio(c,bg),cRatio(c,pl)),rgb=c=>`rgb(${c.map(Math.round).join(',')})`,own=(ink.match(/\\d+/g)||[]).slice(0,3).map(Number);
 const k=own.length===3?own:hex(ink);if(R(k)>=4.5)return rgb(k);let c=[...p.s,p.a].map(hex).sort((a,b)=>R(b)-R(a))[0];const far=R([10,10,12])>=R([255,255,255])?[10,10,12]:[255,255,255];if(R(c)<4.5&&(relL(c)<relL(bg))!==(far[0]<99))c=[...p.s,p.a].map(hex).filter(q=>(relL(q)<relL(bg))===(far[0]<99)).sort((a,b)=>R(b)-R(a))[0]||far;
 for(let n=0;n<24&&R(c)<4.5;n++)c=c.map((v,j)=>v+(far[j]-v)*.15);return rgb(c)}
"""+out[_i:]
_g="  if(tH&&S.kind==='diagram'){ctx.setTransform(k,0,0,k,0,0);drawKind(ctx,W,H);";assert out.count(_g)==1
out=out.replace(_g,"  if(S.kind==='chart'&&SECA.chT){ctx.save();for(const t of SECA.chT){const m=t[7];ctx.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);ctx.font=t[3];ctx.textAlign=t[4];ctx.textBaseline=t[5];ctx.fillStyle=t[6];ctx.fillText(t[0],t[1],t[2])}ctx.restore();SECA.chT=null}\n"+_g)

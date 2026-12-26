/* ===== Score v2 engine: Rin's composition model (specs/type-score.md, 12-11) ===== */
const SV=(()=>{const TAU=Math.PI*2;
const SVD={svSys:'modern',svNot:['notes','rests','clefs','accidentals','dynamics'],svAbs:['circles','bars','semicircles'],svApCfg:'independent',svApT:'clean',svApN:'standard',svApA:'flat',svSzN:.5,svSzA:.5,svVar:'some',svBal:.6,svLn:'solid',svLnW:1,svLnA:.45,svForm:'none',svFormC:'both',svArr:'rows',svScf:'staff',svSP:{},svPl:'on',svAtt:.6,svOrN:'upright',svOrA:'upright',svEmpty:.2,svDen:.55,svPhr:'phrased',svAsp:0,svPropVar:0,svLvT:'uniform',svLvN:'uniform',svLvA:'uniform',svPoolT:['clean','outline'],svPoolN:['standard','outline'],svPoolA:['flat','outline'],svPerN:{},svPerA:{},svPaths:'drawn',svTeth:'drawn',svFill:'solid',svFillDir:'along',svFillOn:'all',svFillLn:'off',svSoft:0,
/* 12-25 recomposition (Rin): phrases built from repeated motifs, focal marks, and separate seeds for arrangement and marks. The defaults draw exactly as before. */
svMot:0,svDev:.4,svFocus:0};
const FILLS={solid:'Solid',lighter:'Lighter',fade:'Fade',next:'Next colour',piece:'Across the piece'},FDIR={along:'Along mark',across:'Across mark'},FON={all:'Every mark',n:'Notation',a:'Shapes'};
const PROP={'-2':'1:4','-1':'1:2','0':'1:1','1':'2:1','2':'4:1'},ASPF=q=>{const a=Math.pow(2,q);return a>=1?(Math.round(a*10)/10)+':1':'1:'+(Math.round(10/a)/10)},STRETCH=new Set(['circles','semicircles','bars','triangles','squares','arches','stripes','diamonds']),LVL={uniform:'Uniform',mixed:'Mixed',per:'Per material'};
const SYS={modern:{n:'Modern',d:'Today’s staff notation'},medieval:{n:'Medieval',d:'Square chant notes on four red lines'},mensural:{n:'Mensural',d:'Renaissance diamond notes'},graphic:{n:'Graphic',d:'Clusters, glissandi and gestures'},pianoroll:{n:'Piano roll',d:'Notes as bars on pitch lanes'},jeong:{n:'Jeongganbo',d:'Korean pitch names in columns of squares'}};
const NOTC={
 notes:{n:'Notes & beamed notes',d:'Quarters, halves, eighths and beamed groups',G:'Core',g:['noteQuarterUp','noteHalfUp','note8thUp','note16thUp','noteWhole','noteheadBlack','@beam','@beam'],w:4,m:'base'},
 rests:{n:'Rests',d:'Silences of every length',G:'Core',g:['restWhole','restHalf','restQuarter','rest8th','rest16th'],w:1.4,m:'base'},
 clefs:{n:'Clefs',d:'Treble, bass, alto and percussion',G:'Core',g:['gClef','fClef','cClef','unpitchedPercussionClef1'],w:.7,m:'box'},
 dynamics:{n:'Dynamics',d:'p, f, mf, sfz and friends',G:'Core',g:['dynamicPiano','dynamicForte','dynamicMP','dynamicMF','dynamicPP','dynamicFF','dynamicSforzando1','dynamicFortePiano'],w:1,m:'box'},
 accidentals:{n:'Accidentals',d:'Sharps, flats and naturals',G:'Core',g:['accidentalSharp','accidentalFlat','accidentalNatural','accidentalDoubleSharp','accidentalDoubleFlat'],w:1.2,m:'base'},
 fermatas:{n:'Fermatas',d:'Pauses held as long as you like',G:'Core',g:['fermataAbove','fermataBelow','fermataShortAbove','fermataLongAbove'],w:.7,m:'box'},
 barlines:{n:'Barlines',d:'Single, double, final and dashed',G:'Core',g:['barlineSingle','barlineDouble','barlineFinal','barlineDashed'],w:.8,m:'box'},
 curves:{n:'Curves & connecting lines',d:'Slurs and ties that join marks',G:'Expressive',g:['@slur','@tie','@slur'],w:1,m:'box'},
 artic:{n:'Articulations',d:'Accents, staccato, tenuto, marcato',G:'Expressive',g:['articAccentAbove','articStaccatoAbove','articTenutoAbove','articMarcatoAbove','articStaccatissimoAbove'],w:1,m:'box'},
 orn:{n:'Ornaments',d:'Trills, turns and mordents',G:'Expressive',g:['ornamentTrill','ornamentTurn','ornamentMordent','ornamentShortTrill'],w:.8,m:'box'},
 gest:{n:'Gestural markings',d:'Hairpins, breaths, caesuras, glissandi',G:'Expressive',g:['dynamicCrescendoHairpin','dynamicDiminuendoHairpin','breathMarkComma','caesura','@gliss'],w:.9,m:'box'},
 timesig:{n:'Time signatures',d:'4/4, 3/4, common and cut time',G:'Structure',g:['timeSigCommon','timeSigCutCommon','@ts','@ts'],w:.6,m:'box'},
 repeats:{n:'Repeats & navigation',d:'Repeat signs, segno and coda',G:'Structure',g:['repeatLeft','repeatRight','segno','coda','repeat1Bar'],w:.6,m:'box'},
 brackets:{n:'Brackets & grouping',d:'Braces and brackets that gather staves',G:'Structure',g:['@bracket','brace'],w:.5,m:'box'},
 alt:{n:'Alternative noteheads',d:'Cross, diamond, triangle and square heads',G:'Bridge to shapes',g:['noteheadXBlack','noteheadDiamondBlack','noteheadTriangleUpBlack','noteheadSquareBlack','noteheadSlashHorizontalEnds','noteheadCircleX'],w:1.2,m:'base'}};
/* Jeongganbo: the twelve yul (pitch names), plus higher-octave forms; drawn with the bundled Noto Serif TC subset (OFL) */
const JGY=[...'黃大太夾姑仲蕤林夷南無應黃太仲林南潢汰淋湳'];
const SYSG={medieval:{notes:['chantPunctum','chantPunctum','chantPunctumVirga','chantPunctumInclinatum','chantPodatusLower','chantQuilisma'],clefs:['chantCclef','chantFclef'],barlines:['chantDivisioMaior','chantDivisioMinima','chantDivisioFinalis']},
 mensural:{notes:['mensuralBlackMinima','mensuralBlackSemiminima','mensuralWhiteMinima','mensuralWhiteSemibrevis','mensuralBlackSemibrevis','mensuralBlackBrevis'],rests:['mensuralRestSemibrevis','mensuralRestMinima','mensuralRestBrevis','mensuralRestSemiminima'],clefs:['mensuralCclef','mensuralFclef','mensuralGclef'],accidentals:['accidentalSharp','accidentalFlat'],barlines:['barlineSingle']}};
const ABS={circles:'Circles',semicircles:'Semicircles',bars:'Bars',triangles:'Triangles',squares:'Squares',arches:'Arches',stripes:'Stripes',diamonds:'Diamonds',crosses:'Crosses',waves:'Waves',zigzags:'Zigzags'};
const APT={clean:'Clean',outline:'Outline',hand:'Hand-drawn'},APN={standard:'Standard',light:'Light',heavy:'Heavy',hand:'Hand-drawn',outline:'Outline'},APA={flat:'Flat',outline:'Outline',soft:'Soft',hand:'Hand-drawn',hatched:'Hatched'};
const PATHV={drawn:'Drawn',faint:'Faint',hidden:'Hidden'},TETHV={drawn:'Drawn',faint:'Faint',hidden:'Hidden',perch:'Perched'},VARS={even:'Even',some:'Some variety',dramatic:'Dramatic'},LNS={solid:'Solid',dashed:'Dashed',dotted:'Dotted',sketch:'Sketch',double:'Double',invisible:'Invisible'};
const FORMS={none:'None',rect:'Rectangle',circle:'Circle',arch:'Arch',diamond:'Diamond',organic:'Organic'},FORMC={marks:'Marks only',scaffold:'Scaffolding only',both:'Both'};
const ARR={rows:['Rows','Long horizontal phrases with wide gaps'],scattered:['Scattered','Marks float freely across the page'],lifeline:['Lifeline','One drawn line with marks hanging off it'],grid:['Grid','A strict lattice, one mark per cell'],cascade:['Cascade','Short phrases stepping down like stairs'],radial:['Radial','Phrases radiating out from a centre'],diagonal:['Diagonal','Parallel phrases on a slant'],voices:['Voices','Several coloured strands that cross'],columns:['Columns','Read down the page, from right to left']};
const PHR={even:'Even',phrased:'Phrased',clustered:'Clustered',accel:'Accelerating',decel:'Decelerating',offbeat:'Offbeat'};
const PL={on:'On',between:'Between',free:'Free',mixed:'Mixed'},OR={upright:'Upright',follow:'Follow scaffold',random:'Random'};
const N=(l,mn,mx,st,v,f)=>({l,mn,mx,st,v,f:f||(q=>String(Math.round(q)))}),O=(l,o,v)=>({l,o,v}),X=q=>q.toFixed(1)+'×',PC=q=>Math.round(q*100)+'%';
const SCF={
 staff:{n:'Staff',p:{lines:N('Lines per staff',1,9,1,5),count:N('Staff count',1,8,1,4),lsp:N('Line spacing',.4,2.5,.05,1,X),ssp:N('Staff spacing',.5,2,.05,1,X)}},
 wave:{n:'Wave',p:{n:N('Line count',1,24,1,7),sp:N('Spacing',.3,2.5,.05,1,X),amp:N('Amplitude',0,1,.01,.4,PC),freq:N('Frequency',.5,8,.1,2,q=>q.toFixed(1))}},
 bend:{n:'Bend',p:{n:N('Line count',1,24,1,7),sp:N('Spacing',.3,2.5,.05,1,X),curv:N('Curvature',-1,1,.01,.5,q=>(q>0?'+':'')+Math.round(q*100)+'%')}},
 slant:{n:'Slant',p:{n:N('Line count',1,30,1,9),sp:N('Spacing',.3,2.5,.05,1,X),ang:N('Angle',-60,60,1,-18,q=>Math.round(q)+'°')}},
 contour:{n:'Contour',p:{n:N('Line count',1,24,1,8),sp:N('Spacing',.3,2.5,.05,1,X),cx:N('Complexity',0,1,.01,.5,PC)}},
 rings:{n:'Rings',p:{n:N('Ring count',1,24,1,7),sp:N('Spacing',.3,2.5,.05,1,X),ctr:O('Centre',{middle:'Middle',left:'Left',right:'Right',top:'Top',bottom:'Bottom',corner:'Corner'},'middle')}},
 fan:{n:'Fan',p:{n:N('Ray count',2,40,1,13),spread:N('Spread',20,360,1,110,q=>Math.round(q)+'°'),org:O('Origin',{bottom:'Bottom',left:'Left',top:'Top',right:'Right',middle:'Middle',corner:'Corner'},'bottom')}},
 spiral:{n:'Spiral',p:{turns:N('Turns',1,12,.5,4,q=>String(q)),sp:N('Spacing',.3,2.5,.05,1,X),dir:O('Direction',{cw:'Clockwise',ccw:'Anticlockwise'},'cw')}},
 grid:{n:'Grid',p:{rows:N('Rows',1,24,1,6),cols:N('Columns',1,32,1,8),sp:N('Spacing',.3,1,.01,.86,PC)}},
 dotgrid:{n:'Dot grid',p:{rows:N('Rows',1,30,1,9),cols:N('Columns',1,40,1,12),sp:N('Spacing',.3,1,.01,.86,PC)}},
 fragmented:{n:'Fragmented',p:{seg:N('Segment length',.05,1,.01,.35,PC),gap:N('Gaps',0,1,.01,.4,PC),n:N('Line count',1,24,1,8)}},
 none:{n:'None',p:{}}};
const LINEY=new Set(['staff','wave','bend','slant','contour','fragmented']);
const PLL=sc=>sc==='grid'||sc==='dotgrid'?{on:'Intersections',between:'Inside cells'}:sc==='rings'?{on:'On rings',between:'Between rings'}:sc==='spiral'?{on:'On the spiral',between:'Between turns'}:sc==='fan'?{on:'On rays',between:'Between rays'}:{on:'On lines',between:'Between lines'};
const ARRNO={lifeline:['rings','fan','spiral'],radial:['staff','slant'],grid:['rings','fan','spiral'],columns:['rings','fan','spiral']},ARRFB={lifeline:'staff',radial:'rings',grid:'grid',columns:'grid'};
const cfg=ov=>{const v={};for(const k in SVD){const q=S[k];v[k]=q==null?SVD[k]:q}if(ov)Object.assign(v,ov);if(!Array.isArray(v.svNot))v.svNot=[];if(!Array.isArray(v.svAbs))v.svAbs=[];return v};
const effScf=v=>{if(v.svSys==='jeong'&&v.svScf!=='none'&&v.svScf!=='grid')return'grid';const no=ARRNO[v.svArr];return no&&no.includes(v.svScf)?ARRFB[v.svArr]:v.svScf};
const spv=(v,sc)=>{const d=SCF[sc].p,st=(v.svSP||{})[sc]||{},o={};for(const k in d)o[k]=st[k]==null?d[k].v:st[k];if(sc==='staff'&&v.svSys==='medieval')o.lines=4;return o};
const effNot=v=>{if(v.svSys==='graphic'||v.svSys==='pianoroll'||v.svSys==='jeong')return v.svNot.length?['_sys']:[];const al=SYSG[v.svSys];if(!al)return v.svNot.filter(k=>NOTC[k]);const r=v.svNot.filter(k=>al[k]);return r.length||!v.svNot.length?r:['notes']};
const fams=v=>({n:effNot(v).length>0,a:v.svAbs.filter(k=>ABS[k]).length>0});
const pool=(L,h)=>L&&L.length?L[Math.min(L.length-1,(h*L.length)|0)]:undefined;
const apFor=(v,fam,mat,h)=>{const f=fams(v);if(v.svApCfg==='together'&&f.n&&f.a){const t=v.svLvT==='mixed'?(pool(Object.keys(APT).filter(k=>v.svPoolT.includes(k)),h)||v.svApT):v.svApT;return fam==='n'?(t==='clean'?'standard':t):(t==='clean'?'flat':t)}
 if(fam==='n'){const lv=v.svLvN;if(lv==='mixed')return pool(Object.keys(APN).filter(k=>v.svPoolN.includes(k)),h)||v.svApN;if(lv==='per')return(v.svPerN||{})[mat]||v.svApN;return v.svApN}
 const lv=v.svLvA;if(lv==='mixed')return pool(Object.keys(APA).filter(k=>v.svPoolA.includes(k)),h)||v.svApA;if(lv==='per')return(v.svPerA||{})[mat]||v.svApA;return v.svApA};
const effAp=v=>{const f=fams(v);if(v.svApCfg==='together'&&f.n&&f.a){const t=v.svApT;return{n:t==='clean'?'standard':t,a:t==='clean'?'flat':t}}return{n:v.svApN,a:v.svApA}};
/* ---------- geometry helpers ---------- */
const TC=document.createElement('canvas').getContext('2d');
function formOf(v,W,H,sid){const f=v.svForm;if(!f||f==='none')return null;const s=Math.min(W,H),cx=W*(.5+(hr(sid,1,501)-.5)*.1),cy=H*(.5+(hr(sid,2,501)-.5)*.08),p=new Path2D();let bb;
 if(f==='rect'){const w=W*.64,h=H*.52;p.rect(cx-w/2,cy-h/2,w,h);bb=[cx-w/2,cy-h/2,cx+w/2,cy+h/2]}
 else if(f==='circle'){const r=s*.37;p.arc(cx,cy,r,0,TAU);bb=[cx-r,cy-r,cx+r,cy+r]}
 else if(f==='arch'){const w=Math.min(W*.62,H*.5),h=Math.min(H*.7,w*1.5),t=cy-h/2;p.moveTo(cx-w/2,cy+h/2);p.lineTo(cx-w/2,t+w/2);p.arc(cx,t+w/2,w/2,Math.PI,0);p.lineTo(cx+w/2,cy+h/2);p.closePath();bb=[cx-w/2,t,cx+w/2,cy+h/2]}
 else if(f==='diamond'){const a=W*.36,b=H*.36;p.moveTo(cx,cy-b);p.lineTo(cx+a,cy);p.lineTo(cx,cy+b);p.lineTo(cx-a,cy);p.closePath();bb=[cx-a,cy-b,cx+a,cy+b]}
 else{const r0=s*.35,f1=hr(sid,3,501)*TAU,f2=hr(sid,4,501)*TAU,f3=hr(sid,5,501)*TAU;let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(let i=0;i<=72;i++){const a=i/72*TAU,r=r0*(1+.16*Math.sin(2*a+f1)+.1*Math.sin(3*a+f2)+.06*Math.sin(5*a+f3)),px=cx+Math.cos(a)*r*W/s*.95,py=cy+Math.sin(a)*r*H/s*.8;i?p.lineTo(px,py):p.moveTo(px,py);a0=Math.min(a0,px);a1=Math.max(a1,px);b0=Math.min(b0,py);b1=Math.max(b1,py)}p.closePath();bb=[a0,b0,a1,b1]}
 return{p,bb,inside:(x,y)=>TC.isPointInPath(p,x,y)}}
const samp=(f,n)=>{const o=[];for(let i=0;i<=n;i++){const t=i/n,[a,b]=f(t),[c,d]=f(Math.min(1,t+1/n/2)),[e,g]=f(Math.max(0,t-1/n/2));o.push([a,b,Math.atan2(d-g,c-e)])}return o};
const avgL=(A,B)=>A.map((p,i)=>{const q=B[i]||p;return[(p[0]+q[0])/2,(p[1]+q[1])/2,p[2]]});
function scaffold(v,sc,W,H,box,o){const P=spv(v,sc),[x0,y0,x1,y1]=box,bw=x1-x0,bh=y1-y0,mx=(x0+x1)/2,my=(y0+y1)/2,s=Math.min(W,H),u=s/1000,ns=Math.max(40,Math.round(bw/(3.5*u)));
 const G={lines:[],on:[],btw:[],dots:null,bands:null,unit:s*.014,box};const live=o&&o.live?o.t:0;
 const parallel=(n,sp,fy)=>{const gap=sp*bh/(n+1)*1.0,L=[];for(let i=0;i<n;i++){const yi=my+(i-(n-1)/2)*gap;L.push(samp(t=>[x0+t*bw,yi+fy(t,i)],ns))}G.lines=L.map(p=>({pts:p}));G.on=L.flat();for(let i=0;i+1<n;i++)G.btw.push(...avgL(L[i],L[i+1]));if(n===1){G.btw.push(...L[0].map(p=>[p[0],p[1]-gap*.25,p[2]]),...L[0].map(p=>[p[0],p[1]+gap*.25,p[2]]))}G.unit=Math.max(3*u,Math.min(22*u,gap*.5));G.bands=[...Array(n)].map((_,i)=>my+(i-(n-1)/2)*gap)};
 if(sc==='staff'){const L=P.lines,C=P.count,g=P.lsp*s*.016,bh2=(L-1)*g,cs=[...Array(C)].map((_,i)=>my+(i-(C-1)/2)*(bh/C)*P.ssp);G.bands=cs;G.unit=g;
  for(const c of cs){const ls=[];for(let j=0;j<L;j++){const y=c-bh2/2+j*g;ls.push(samp(t=>[x0+t*bw,y],ns))}ls.forEach(p=>G.lines.push({pts:p}));G.on.push(...ls.flat());
   for(let j=0;j+1<L;j++)G.btw.push(...avgL(ls[j],ls[j+1]));G.btw.push(...ls[0].map(p=>[p[0],p[1]-g/2,0]),...ls[L-1].map(p=>[p[0],p[1]+g/2,0]))}}
 else if(sc==='wave'){const A=P.amp*bh*.12,ph=live*.35;parallel(P.n,P.sp,t=>A*Math.sin(P.freq*TAU*t+ph))}
 else if(sc==='bend'){parallel(P.n,P.sp,(t,i)=>P.curv*bh*.32*(1-Math.pow(2*t-1,2)))}
 else if(sc==='contour'){const c=P.cx,f=[1,2.3,4.1,7.3],ph=[0,1,2,3].map(k=>hr(o?o.sid:1,k,520)*TAU),A=bh*(.04+.1*c),dr=live*.12;parallel(P.n,P.sp,(t,i)=>{let y=0;const no=1+Math.round(c*3);for(let k=0;k<no;k++)y+=Math.sin(f[k]*TAU*t+ph[k]+dr*(k+1))/(k+1);return A*y*(1+.12*i/Math.max(1,P.n))})}
 else if(sc==='slant'){const a=P.ang*Math.PI/180,gap=P.sp*Math.hypot(bw,bh)/(P.n+1),L=[];for(let i=0;i<P.n;i++){const off=(i-(P.n-1)/2)*gap,cxp=mx-Math.sin(a)*off,cyp=my+Math.cos(a)*off,R=Math.hypot(bw,bh)*.75,pts=samp(t=>[cxp+Math.cos(a)*(t-.5)*2*R,cyp+Math.sin(a)*(t-.5)*2*R],ns*2).filter(p=>p[0]>=x0-1&&p[0]<=x1+1&&p[1]>=y0-1&&p[1]<=y1+1);if(pts.length>1)L.push(pts)}
  G.lines=L.map(p=>({pts:p}));G.on=L.flat();const a2=Math.cos(a);for(const p of G.on)G.btw.push([p[0]-Math.sin(a)*gap/2,p[1]+a2*gap/2,p[2]]);G.unit=Math.max(3*u,Math.min(22*u,gap*.5))}
 else if(sc==='fragmented'){const n=P.n,gap=bh/(n+1),L=[];for(let i=0;i<n;i++){const y=my+(i-(n-1)/2)*gap;let xx=x0,k=0;const full=samp(t=>[x0+t*bw,y],ns);L.push(full);
   while(xx<x1){const sl=bw*(.04+P.seg*.5)*(.5+hr(i,k,531)),gl=bw*(.01+P.gap*.18)*(.3+hr(i,k,532)*1.4),xe=Math.min(x1,xx+sl);G.lines.push({pts:samp(t=>[xx+t*(xe-xx),y],Math.max(4,Math.round((xe-xx)/(3.5*u))))});G.on.push(...full.filter(p=>p[0]>=xx&&p[0]<=xe));xx=xe+gl;k++}}
  for(let i=0;i+1<L.length;i++)G.btw.push(...avgL(L[i],L[i+1]));G.unit=Math.max(3*u,Math.min(22*u,gap*.5));G.bands=L.map(l=>l[0][1])}
 else if(sc==='rings'||sc==='spiral'||sc==='fan'){const C={middle:[mx,my],left:[x0,my],right:[x1,my],top:[mx,y0],bottom:[mx,y1],corner:[x0,y1]}[(sc==='fan'?P.org:P.ctr)||'middle']||[mx,my],far=Math.max(...[[x0,y0],[x1,y0],[x0,y1],[x1,y1]].map(([a,b])=>Math.hypot(a-C[0],b-C[1]))),inb=p=>p[0]>=x0-1&&p[0]<=x1+1&&p[1]>=y0-1&&p[1]<=y1+1;G.center=C;
  if(sc==='rings'){const gap=P.sp*far*.82/(P.n+.3);for(let i=0;i<P.n;i++){const r=(i+1)*gap,pts=samp(t=>[C[0]+Math.cos(t*TAU)*r,C[1]+Math.sin(t*TAU)*r],Math.max(24,Math.round(r*TAU/(3.5*u))));G.lines.push({pts,closed:true});G.on.push(...pts.filter(inb));const rb=r-gap/2;G.btw.push(...samp(t=>[C[0]+Math.cos(t*TAU)*rb,C[1]+Math.sin(t*TAU)*rb],Math.max(24,Math.round(rb*TAU/(3.5*u)))).filter(inb))}G.unit=Math.max(3*u,Math.min(22*u,gap*.5))}
  else if(sc==='fan'){const sp=P.spread*Math.PI/180,dir=P.org==='middle'?-Math.PI/2:Math.atan2(my-C[1],mx-C[0]),rl=far,n=P.n,full=P.spread>=359;const ang=i=>full?dir+i/n*TAU:dir-sp/2+(n>1?i/(n-1):.5)*sp;for(let i=0;i<n;i++){const a=ang(i),pts=samp(t=>[C[0]+Math.cos(a)*(rl*(.04+.96*t)),C[1]+Math.sin(a)*(rl*(.04+.96*t))],ns).filter(inb);if(pts.length>1){G.lines.push({pts});G.on.push(...pts)}if(i+1<n||full){const b=(a+ang(i+1))/2;G.btw.push(...samp(t=>[C[0]+Math.cos(b)*(rl*(.1+.9*t)),C[1]+Math.sin(b)*(rl*(.1+.9*t))],ns).filter(inb))}}G.unit=Math.max(4*u,Math.min(18*u,rl*sp/n*.35))}
  else{const T=P.turns*TAU,gap=P.sp*Math.min(bw,bh)*.5/P.turns,b=gap/TAU,d=P.dir==='ccw'?-1:1,rot=live*.08*d,nn=Math.round(P.turns*160);const sp1=(off)=>samp(t=>{const th=t*T,r=b*th+off;return[C[0]+Math.cos(d*th+rot)*r,C[1]+Math.sin(d*th+rot)*r]},nn).filter(inb);const pts=sp1(0);G.lines.push({pts});G.on=pts;G.btw=sp1(gap/2);G.unit=Math.max(3*u,Math.min(22*u,gap*.5))}}
 else if(sc==='grid'||sc==='dotgrid'){const R=P.rows,Cc=P.cols,gw=bw*P.sp,gh=bh*P.sp,gx0=mx-gw/2,gy0=my-gh/2,cw=gw/Cc,ch=gh/R;
  if(sc==='grid'){for(let j=0;j<=R;j++){const y=gy0+j*ch;G.lines.push({pts:samp(t=>[gx0+t*gw,y],ns)})}for(let i=0;i<=Cc;i++){const xx=gx0+i*cw;G.lines.push({pts:samp(t=>[xx,gy0+t*gh],Math.round(ns*gh/gw)+4)})}}
  else G.dots=[];
  for(let j=0;j<=R;j++)for(let i=0;i<=Cc;i++){G.on.push([gx0+i*cw,gy0+j*ch,0]);if(G.dots)G.dots.push([gx0+i*cw,gy0+j*ch])}
  for(let j=0;j<R;j++)for(let i=0;i<Cc;i++)G.btw.push([gx0+(i+.5)*cw,gy0+(j+.5)*ch,0]);G.unit=Math.max(3*u,Math.min(22*u,Math.min(cw,ch)*.3));G.cell=Math.min(cw,ch);G.gr={x:gx0,y:gy0,w:gw,h:gh,cols:Cc,rows:R}}
 return G}
function bucket(pts,cs){const m=new Map();for(const p of pts){const k=((p[0]/cs)|0)+','+((p[1]/cs)|0);let a=m.get(k);if(!a)m.set(k,a=[]);a.push(p)}return{m,cs}}
function nearest(B,x,y){const {m,cs}=B,ci=(x/cs)|0,cj=(y/cs)|0;let best=null,bd=1e18;for(let r=0;r<40;r++){for(let i=ci-r;i<=ci+r;i++)for(let j=cj-r;j<=cj+r;j++){if(r&&Math.abs(i-ci)<r&&Math.abs(j-cj)<r)continue;const a=m.get(i+','+j);if(!a)continue;for(const p of a){const d=(p[0]-x)**2+(p[1]-y)**2;if(d<bd){bd=d;best=p}}}if(best&&Math.sqrt(bd)<r*cs)break}return best}
/* ---------- phrasing along a path ---------- */
function beats(L,b,phr,pi){const out=[];
 if(phr==='accel'||phr==='decel'){let s0=0,k=0;while(s0<L){const t=s0/L,f=phr==='accel'?2.1-1.75*t:.35+1.75*t;out.push({s:s0,e:1,k:k++});s0+=b*f}}
 else if(phr==='offbeat'){for(let k=0;(k+.5)*b<L;k++)out.push({s:(k+.5)*b,e:1,acc:k%2===0,k})}
 else for(let k=0;k*b<L;k++)out.push({s:k*b,e:1,k});
 if(phr==='phrased'){let on=hr(pi,0,600)<.8,left=on?4+(hr(pi,0,601)*5|0):1+(hr(pi,0,604)*2|0),q=0;for(const p of out){if(!on)p.e=0;if(--left<=0){on=!on;q++;left=on?4+(hr(pi,q,602)*6|0):2+(hr(pi,q,603)*3|0)}}}
 if(phr==='clustered'){const nc=2+(hr(pi,0,611)*2.5|0),cs=[...Array(nc)].map((_,i)=>(.1+.8*hr(pi,i,612))*L),ex=[];for(const p of out){const d=Math.min(...cs.map(c=>Math.abs(c-p.s)))/b;p.e=d<2.2?1:.04;if(d<2.2)ex.push({s:p.s+b/2,e:1,k:p.k+5000})}out.push(...ex)}
 return out}
function polyLen(P){const c=[0];for(let i=1;i<P.length;i++)c.push(c[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return c}
function along(P,c,s0){let i=1;while(i<P.length-1&&c[i]<s0)i++;const a=P[i-1],b=P[i],t=Math.max(0,Math.min(1,(s0-c[i-1])/Math.max(1e-6,c[i]-c[i-1])));return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(b[1]-a[1],b[0]-a[0])]}
/* ---------- motifs: a few short groups of marks that return, changed, through the piece ---------- */
const HEADY=['notes','alt','_sys'],PASSY=['notes','rests','alt','_sys','orn','gest'];
function motifs(v,sid,nl,al){const n=Math.max(1,Math.min(4,v.svMot|0)),f=fams(v),bal=+v.svBal,out=[],R=(m,i,q)=>hr(sid,m*131+i,900+q),durs=[1,.5,.5,2];
 const pass=nl.filter(k=>PASSY.includes(k)),cats=pass.length?pass:nl,sum=cats.reduce((a,k)=>a+(NOTC[k]?NOTC[k].w:3),0),pickC=h=>{let t=h*sum;for(const k of cats){t-=NOTC[k]?NOTC[k].w:3;if(t<=0)return k}return cats[cats.length-1]},lead=HEADY.find(k=>cats.includes(k))||cats[0];
 for(let m=0;m<n;m++){const L=3+(R(m,0,1)*4|0),peak=1+(R(m,0,2)*(L-2)|0),mA=pool(al,R(m,0,3)),mB=pool(al,R(m,0,4)),ev=[];let st=0;
  for(let i=0;i<L;i++){const role=i===0?'head':i===L-1&&R(m,i,6)<.6?'hold':'pass',d=role==='hold'?2:role==='head'?(R(m,i,7)<.5?1:1.5):durs[(R(m,i,8)*4)|0];
   if(i)st+=(i<=peak?1:-1)*(1+(R(m,i,9)*2|0))*(R(m,i,10)<.2?-1:1);
   const fam=f.n&&f.a?(R(m,i,11)<(role==='pass'?Math.min(1,bal*1.25):bal*.8)?'n':'a'):f.n?'n':'a';
   ev.push({d,st,role,fam,cat:cats.length?(role==='pass'?pickC(R(m,i,14)):lead):null,kk:role==='head'||R(m,i,16)>=.7?mA:mB,g:R(m,i,15),h:R(m,i,17)})}
  const mid=Math.round((Math.min(...ev.map(e=>e.st))+Math.max(...ev.map(e=>e.st)))/2);for(const e of ev)e.st-=mid;out.push(ev)}
 return out}
/* Development: how often a returning motif is moved, turned over, reversed, stretched or cut short */
function develop(mo,dev,sid,pi,j){const h=q=>hr(sid,pi*577+j*31,950+q),ev=mo.map(e=>({...e}));if(!j||h(0)>=dev)return ev;const r=h(1);
 if(r<.3){const t=(h(2)<.5?-1:1)*(2+(h(3)*3|0));for(const e of ev)e.st+=t;return ev}
 if(r<.5){for(const e of ev)e.st=-e.st;return ev}
 if(r<.65)return[ev[0],...ev.slice(1).reverse()];
 if(r<.8){for(const e of ev)e.d*=1.6;return ev}
 return ev.slice(0,Math.max(2,ev.length-1-(h(4)*2|0)))}
const lenOf=ev=>ev.reduce((a,e)=>a+e.d,0);
/* how loud a phrase is at t along its line, lt within the motif */
const swell=(phr,t,lt)=>phr==='accel'?t:phr==='decel'?1-t:phr==='phrased'||phr==='clustered'?.55*Math.sin(Math.PI*Math.max(0,Math.min(1,t)))+.45*Math.sin(Math.PI*Math.max(0,Math.min(1,lt))):.6;
/* ---------- arrangement → anchors ---------- */
function arrange(v,W,H,box,G,sid,o){const [x0,y0,x1,y1]=box,bw=x1-x0,bh=y1-y0,mx=(x0+x1)/2,my=(y0+y1)/2,s=Math.min(W,H),b=s*.034,A=[],deco=[],inst=[];const phr=v.svPhr,arr=v.svArr,MO=o.MO||null,emp=+v.svEmpty||0;
 const stepU=G&&G.unit?G.unit*.5:s*.007,hole=MO&&emp>.12&&arr!=='grid'&&arr!=='columns'?[x0+bw*(hr(sid,1,968)<.5?.27:.73),y0+bh*(hr(sid,2,968)<.5?.3:.7),bw*(.12+.42*emp),bh*(.08+.3*emp)]:null;
 /* one line of music: motifs laid end to end with rests between them */
 const mpath=(P,pi,voice,b0,off0,sk,even)=>{const c=polyLen(P),L=c[c.length-1],bb=b0||b,vo=voice||0,lat=even||voice!=null,end=L*(lat?1:hr(sid,pi,966)<.4?.62+.3*hr(sid,pi,967):1);
  let s0=(off0||0)*bb+(even?0:(hr(sid,pi,960)*.6+(voice==null?(pi%3)*1.5*hr(sid,pi,964)+(hr(sid,pi,965)<.35?3:0):0))*bb);
  for(let j=0;s0<end&&j<200;j++){const m=voice!=null?voice%MO.length:(pi+(j%4===3?1:0))%MO.length,ev=develop(MO[m],+v.svDev||0,o.sidM,pi*7+vo,j),D=lenOf(ev),mid=along(P,c,Math.min(L,s0+D*bb/2));
   const still=hole&&Math.hypot((mid[0]-hole[0])/hole[2],(mid[1]-hole[1])/hole[3])<1||(arr==='voices'?j%3!==voice%3&&hr(sid,pi*59+j,969)>.3:j>0&&hr(sid,pi*53+j,961)<emp*.35);
   if(!still){let cum=0;const pts=[];ev.forEach((e,i)=>{const at=s0+cum*bb;cum+=e.d;if(at>L)return;const [px,py,a]=along(P,c,at),off=-e.st*stepU*(sk==null?1:sk),an={x:px-Math.sin(a)*off,y:py+Math.cos(a)*off,a,pi,k:j*50+i,e:1,t:at/L,lt:(at-s0)/Math.max(1,D*bb),mo:m,ev:e,inst:j,voice,on:[px,py,a]};A.push(an);pts.push(an)});if(pts.length)inst.push({pi,j,pts,P,c,end:s0+D*bb})}
   s0+=(D+(arr==='voices'?2:1)+Math.round(emp*5*hr(sid,pi*41+j,962))+(hr(sid,pi*43+j,963)<.25?2:0))*bb}};
 const path=(P,pi,jit,voice)=>{if(MO){mpath(P,pi,voice,null,voice?voice*2.5:0,arr==='voices'?1.6:1);return}const c=polyLen(P),L=c[c.length-1];for(const q of beats(L,b,phr,pi)){if(q.s>L)continue;const [px,py,a]=along(P,c,q.s),j=(hr(sid,pi*997+q.k,640)-.5)*jit;A.push({x:px-Math.sin(a)*j,y:py+Math.cos(a)*j,a,pi,k:q.k,e:q.e,acc:q.acc,voice,t:q.s/L})}};
 const line=(ax,ay,bx,by)=>samp(t=>[ax+(bx-ax)*t,ay+(by-ay)*t],40).map(p=>[p[0],p[1]]);
 if(arr==='rows'){const bands=G&&G.bands&&G.bands.length&&G.bands.length<=8?G.bands:(()=>{const n=bh>bw*1.25?4:3;return[...Array(n)].map((_,i)=>y0+bh*(i+.5)/n)})(),sp=bands.length>1?Math.abs(bands[1]-bands[0]):bh/3;bands.forEach((y,i)=>path(line(x0,y,x1,y),i,Math.min(sp*.62,G&&G.unit?G.unit*7:s*.09)))}
 else if(arr==='columns'){const g=G&&G.gr,wide=b*2.5,nc=g?g.cols:Math.max(3,Math.round(bw/wide)),nr=g?g.rows:Math.max(3,Math.round(bh/(b*1.7))),gx=g?g.x:x0,gy=g?g.y:y0,cw=(g?g.w:bw)/nc,ch=(g?g.h:bh)/nr,cell=Math.min(cw,ch),half=g&&v.svPl==='on'?0:.5,rows=half?nr:nr+1,cols=half?nc:nc+1,jeong=v.svSys==='jeong';
  for(let q=0;q<cols;q++){const pi=q,px=gx+(cols-1-q+half)*cw,P=line(px,gy+half*ch,px,gy+(rows-1+half)*ch);
   if(MO){const n0=A.length;mpath(P,pi,null,ch,0,0,1);for(let i=n0;i<A.length;i++){const an=A[i];an.y=gy+(Math.round((an.y-gy)/ch-half)+half)*ch;an.a=0;an.cell=cell;an.fix=1}continue}
   for(const bt of beats((rows-1)*ch+ch*.5,ch,phr==='accel'||phr==='decel'||phr==='offbeat'?'even':phr,pi)){if(bt.k>=rows)continue;const t=bt.k/Math.max(1,rows-1),e=phr==='accel'?.15+.85*t:phr==='decel'?1-.85*t:bt.e;
    /* Jeongganbo: one square is one beat, and up to three notes stacked in it divide that beat */
    const hq=hr(sid,pi*61+bt.k,697),n=jeong&&half&&hq<.34?(hq<.12?3:2):1;for(let i=0;i<n;i++)A.push({x:px,y:gy+(bt.k+half+(i-(n-1)/2)/n*.92)*ch,a:0,pi,k:bt.k+i*200,e,acc:phr==='offbeat'&&bt.k%2===0,t,cell:n>1?cell*(n===2?.52:.38):cell,fix:1})}}}
 else if(arr==='scattered'&&MO){const n=3+Math.round((+v.svDen)*6),C=[],vx=x0+bw*(hr(sid,1,970)<.5?.22:.78),vy=y0+bh*(hr(sid,2,970)<.5?.25:.75),vr=Math.min(bw,bh)*(.12+.4*emp);
  for(let i=0;i<n;i++){let best=null,bd=-1;for(let t=0;t<24;t++){const px=x0+bw*(.1+.8*hr(sid,i*40+t,971)),py=y0+bh*(.1+.8*hr(sid,i*40+t,972));if(Math.hypot(px-vx,py-vy)<vr)continue;const d=C.reduce((q,c)=>Math.min(q,Math.hypot(c[0]-px,c[1]-py)),1e9);if(d>bd){bd=d;best=[px,py]}}if(best)C.push(best)}
  const turn=v.svOrA==='random'||v.svOrN==='random';C.forEach((c,i)=>{const m=i%MO.length,ev=develop(MO[m],+v.svDev||0,o.sidM,i,i),big=i===0?1.5:hr(sid,i,973)<.35?.7:1,D=lenOf(ev),rot=turn?(hr(sid,i,974)-.5)*1.2:0,pts=[];let cum=-D/2;
   ev.forEach((e,q)=>{const lx=cum*b*1.25*big,ly=-e.st*s*.012*big;cum+=e.d;const an={x:c[0]+lx*Math.cos(rot)-ly*Math.sin(rot),y:c[1]+lx*Math.sin(rot)+ly*Math.cos(rot),a:rot,pi:i,k:q,e:1,t:(c[0]+lx-x0)/bw,lt:(cum-e.d/2+D/2)/D,mo:m,ev:e,inst:i,big};A.push(an);pts.push(an)});inst.push({pi:i,j:i,pts})})}
 else if(arr==='scattered'){const cs=b*1.5;let k=0;const nc=3+(hr(sid,0,650)*3|0),C=[...Array(nc)].map((_,i)=>[x0+bw*(.12+.76*hr(sid,i,651)),y0+bh*(.12+.76*hr(sid,i,652))]);
  for(let y=y0+cs/2;y<y1;y+=cs)for(let xx=x0+cs/2;xx<x1;xx+=cs){k++;const px=xx+(hr(sid,k,653)-.5)*cs*.9,py=y+(hr(sid,k,654)-.5)*cs*.9,t=(px-x0)/bw;let e=1,acc=false;
   if(phr==='phrased')e=Math.sin(t*TAU*2.5+hr(sid,1,655)*6)>-.1?1:0;else if(phr==='clustered')e=Math.min(...C.map(c=>Math.hypot(c[0]-px,c[1]-py)))<s*.13?1:.03;else if(phr==='accel')e=.1+.9*t*t;else if(phr==='decel')e=.1+.9*(1-t)*(1-t);else if(phr==='offbeat')acc=k%2===0;
   A.push({x:px,y:py,a:0,pi:0,k,e,acc,t})}}
 else if(arr==='lifeline'){const amp=bh*.12,f1=1.5+hr(sid,1,660)*1.5,f2=4+hr(sid,2,660)*4,ph=hr(sid,3,660)*TAU,tt=o&&o.live?o.t*.15:0,LY=t=>my+Math.sin(t*f1*TAU*.5+ph+tt)*amp+Math.sin(t*f2*TAU*.5+ph*2-tt*1.3)*amp*.35,P=samp(t=>[x0+t*bw,LY(t)],120).map(p=>[p[0],p[1]]);deco.push({type:'life',pts:P});if(MO){mpath(P,0,null,b*1.3,.7,4,1);for(const an of A)if(v.svTeth==='perch'||Math.abs(an.ev.st)>=2)an.teth=an.on;return{A,deco,inst}}
  const c=polyLen(P),L=c[c.length-1];for(const q of beats(L,b*1.15,phr,0)){const [px,py,a]=along(P,c,q.s),h=hr(sid,q.k,661),off=h<.45?0:(hr(sid,q.k,662)<.5?-1:1)*bh*(.05+.3*hr(sid,q.k,663));A.push({x:px-Math.sin(a)*off,y:py+Math.cos(a)*off,a:0,pi:0,k:q.k,e:q.e,acc:q.acc,t:q.s/L,teth:off?[px,py,a]:null})}}
 else if(arr==='grid'){const cs=b*2.1,cols=Math.max(2,Math.round(bw/cs)),rows=Math.max(2,Math.round(bh/cs)),cw=bw/cols,ch=bh/rows;for(let j=0;j<rows;j++){const P=line(x0+cw/2,y0+(j+.5)*ch,x1-cw/2,y0+(j+.5)*ch);if(MO){const n0=A.length;mpath(P,j,null,cw,0,0,1);for(let i=n0;i<A.length;i++){A[i].x=x0+cw/2+Math.round((A[i].x-x0-cw/2)/cw)*cw;A[i].cell=Math.min(cw,ch)}continue}const c=polyLen(P),L=c[c.length-1],bb=cols>1?L/(cols-1):L;for(const q of beats(L+bb*.5,bb,phr==='accel'||phr==='decel'||phr==='offbeat'?'even':phr,j)){const [px,py]=along(P,c,Math.min(q.s,L));let e=q.e;const t=q.s/L;if(phr==='accel')e=.15+.85*t;if(phr==='decel')e=1-.85*t;A.push({x:px+(phr==='offbeat'?cw/2*(j%2?1:0):0),y:py,a:0,pi:j,k:q.k,e,acc:phr==='offbeat'&&q.k%2===0,t,cell:Math.min(cw,ch)})}}}
 else if(arr==='cascade'){const n=5+(hr(sid,1,670)*3|0),sw=bw*.36;for(let i=0;i<n;i++){const t=i/(n-1),sx=x0+t*(bw-sw),sy=y0+bh*(.08+.84*t);path(line(sx,sy,sx+sw,sy),i,bh/n*.55)}}
 else if(arr==='radial'){const C=G&&G.center?G.center:[mx,my],n=9+(hr(sid,1,680)*6|0),R=Math.min(bw,bh)*.5,a0=hr(sid,2,680)*TAU;for(let i=0;i<n;i++){const a=a0+i/n*TAU;path(line(C[0]+Math.cos(a)*R*.14,C[1]+Math.sin(a)*R*.14,C[0]+Math.cos(a)*R*1.15,C[1]+Math.sin(a)*R*1.15),i,b*.5)}}
 else if(arr==='diagonal'){const a=-.55,gap=b*3.6,D=Math.hypot(bw,bh);for(let i=-12,pi=0;i<=12;i++,pi++){const off=i*gap,cx=mx-Math.sin(a)*off,cy=my+Math.cos(a)*off,P=line(cx-Math.cos(a)*D/2,cy-Math.sin(a)*D/2,cx+Math.cos(a)*D/2,cy+Math.sin(a)*D/2).filter(p=>p[0]>=x0&&p[0]<=x1&&p[1]>=y0&&p[1]<=y1);if(P.length>2)path(P,pi,b*.6)}}
 else if(arr==='voices'){const nv=3,tt=o&&o.live?o.t*.1:0;for(let i=0;i<nv;i++){const f=.8+i*.55+hr(sid,i,690)*.4,ph=hr(sid,i,691)*TAU,P=samp(t=>[x0+t*bw,my+Math.sin(t*f*TAU+ph+tt*(i+1))*bh*.3+Math.sin(t*f*2.7*TAU+ph*2)*bh*.05],140).map(p=>[p[0],p[1]]);deco.push({type:'voice',pts:P,voice:i});path(P,i,b*.35,i)}}
 return{A,deco,inst}}
/* ---------- empty-space field (same seed → recalculated) ---------- */
function emptyField(v,W,H,sid){const ph=[0,1,2,3,4,5].map(i=>hr(sid,i,700)*TAU),s=Math.min(W,H),f=TAU/(s*.55),F=(x,y)=>Math.sin(x*f+ph[0])*Math.sin(y*f*1.1+ph[1])+.6*Math.sin((x*.7-y)*f*1.6+ph[2])+.35*Math.sin((x+y*.4)*f*2.7+ph[3]);
 if(v.svEmpty<=0)return()=>true;const vals=[];for(let j=0;j<24;j++)for(let i=0;i<24;i++)vals.push(F(W*(i+.5)/24,H*(j+.5)/24));vals.sort((a,b)=>a-b);const th=vals[Math.min(vals.length-1,Math.floor(v.svEmpty*vals.length))];return(x,y)=>F(x,y)>=th}
/* ---------- marks ---------- */
const GW=new Map();const gw=(name)=>{let w=GW.get(name);if(w==null){TC.font='100px Bravura';const m=TC.measureText(SM(name));w=[m.width/100,(m.actualBoundingBoxAscent||0)/100,(m.actualBoundingBoxDescent||0)/100,(m.actualBoundingBoxLeft||0)/100];GW.set(name,w)}return w};
function glyph(x,name,F,mode,col,ap,bg,h){const ch=SM(name);if(!ch)return;const [w,asc,des,lft]=gw(name);x.font=F+'px Bravura';x.textAlign='left';x.textBaseline='alphabetic';const ox=-w*F/2,oy=mode==='base'?0:(asc-des)*F/2;
 const fill=()=>x.fillText(ch,ox,oy),strk=lw=>{x.lineWidth=lw;x.lineJoin='round';x.strokeText(ch,ox,oy)};x.fillStyle=col;x.strokeStyle=col;
 if(ap==='light'){fill();x.strokeStyle=bg;strk(Math.max(.6,F*.018))}
 else if(ap==='heavy'){fill();strk(Math.max(.8,F*.024))}
 else if(ap==='outline'){x.save();x.globalAlpha*=.3;fill();x.restore();strk(Math.max(.7,F*.012))}
 else if(ap==='hand'){x.save();x.rotate((h-.5)*.16);x.transform(1,0,(h-.5)*.18,1,0,0);fill();x.globalAlpha*=.45;x.translate(F*.012,-F*.008);fill();x.restore()}
 else fill()}
function procN(x,kind,F,col,ap,bg,h,h2,v){const sp=F/4,lw0=Math.max(.8,sp*.13)*(ap==='heavy'?1.7:ap==='light'?.65:1);x.fillStyle=col;x.strokeStyle=col;x.lineWidth=lw0;x.lineCap='round';x.lineJoin='round';const jj=ap==='hand'?(i=>(hr(i,h*1e4|0,7)-.5)*sp*.35):()=>0;
 const stroke=()=>{if(ap==='hand'){x.stroke();x.save();x.globalAlpha*=.45;x.translate(sp*.08,-sp*.05);x.stroke();x.restore()}else x.stroke()};
 if(kind==='@beam'){const n=2+(h2*3|0),dx=sp*1.9,yy=[...Array(n)].map((_,i)=>(Math.round((hr(i,h*999|0,9)-.5)*4))*sp*.5),x0=-(n-1)*dx/2,tipY=Math.min(...yy)-sp*3.4;for(let i=0;i<n;i++){x.save();x.translate(x0+i*dx,yy[i]);glyph(x,'noteheadBlack',F,'base',col,ap,bg,h);x.restore()}x.lineWidth=Math.max(.8,sp*.12);for(let i=0;i<n;i++){const sx=x0+i*dx+sp*.59-x.lineWidth/2;x.beginPath();x.moveTo(sx,yy[i]-sp*.15);x.lineTo(sx,tipY+jj(i));stroke()}
  const bx0=x0+sp*.59-x.lineWidth,bx1=x0+(n-1)*dx+sp*.59;x.beginPath();x.moveTo(bx0,tipY+jj(1));x.lineTo(bx1,tipY+jj(2));x.lineTo(bx1,tipY+sp*.5);x.lineTo(bx0,tipY+sp*.5);x.closePath();ap==='outline'?stroke():x.fill();if(h2>.6){x.beginPath();x.moveTo(bx0,tipY+sp*.85);x.lineTo(bx1,tipY+sp*.85);x.lineTo(bx1,tipY+sp*1.3);x.lineTo(bx0,tipY+sp*1.3);x.closePath();ap==='outline'?stroke():x.fill()}return}
 if(kind==='@slur'||kind==='@tie'){const w=sp*(kind==='@tie'?3:5+h2*5),hh=sp*(kind==='@tie'?.8:1.3+h2),th=sp*.28;x.beginPath();x.moveTo(-w/2,0);x.quadraticCurveTo(0,-hh*2,w/2,0);x.quadraticCurveTo(0,-hh*2+th*2,-w/2,0);ap==='outline'?stroke():(x.fill(),ap==='hand'&&stroke());return}
 if(kind==='@gliss'){const w=sp*7;x.beginPath();for(let i=0;i<=40;i++){const t=i/40,px=-w/2+t*w,py=w*.25-t*w*.5+Math.sin(t*TAU*4)*sp*.35;i?x.lineTo(px,py):x.moveTo(px,py)}stroke();glyph(x,'noteheadBlack',F,'base',col,ap,bg,h);return}
 if(kind==='@ts'){const T=[['timeSig4','timeSig4'],['timeSig3','timeSig4'],['timeSig6','timeSig8'],['timeSig2','timeSig4']][(h2*4)|0];x.save();x.translate(0,-sp);glyph(x,T[0],F,'base',col,ap,bg,h);x.translate(0,sp*2);glyph(x,T[1],F,'base',col,ap,bg,h);x.restore();return}
 if(kind==='@bracket'){const hh=sp*(6+h2*6);x.lineWidth=sp*.5*(ap==='light'?.6:ap==='heavy'?1.4:1);x.beginPath();x.moveTo(sp*1.2,-hh/2-sp*.6);x.quadraticCurveTo(0,-hh/2-sp*.2,0,-hh/2);x.lineTo(0,hh/2);x.quadraticCurveTo(0,hh/2+sp*.2,sp*1.2,hh/2+sp*.6);x.lineCap='butt';stroke();return}
 if(kind==='@yul'||kind==='@rest'){const ch=kind==='@rest'?'△':JGY[Math.min(JGY.length-1,(h2*JGY.length)|0)];x.font=`${(sp*2.6).toFixed(1)}px "UW Jeong"`;x.textAlign='center';x.textBaseline='middle';if(ap==='outline'){x.lineWidth=Math.max(.6,sp*.09);x.strokeText(ch,0,0)}else{x.fillText(ch,0,0);if(ap==='hand'){x.lineWidth=Math.max(.5,sp*.06);x.strokeText(ch,0,0)}}return}
 if(kind==='@hold'){x.lineWidth=Math.max(.8,sp*.22);x.lineCap='round';x.beginPath();x.moveTo(-sp*.8,0);x.lineTo(sp*.8,0);stroke();return}
 if(kind==='@cluster'){const w=sp*(1.2+h2*1.5),hh=sp*(3+h*6);x.beginPath();x.roundRect(-w/2,-hh/2,w,hh,w*.45);ap==='outline'?stroke():(x.fill(),ap==='hand'&&stroke());return}
 if(kind==='@feather'){const w=sp*7,n=4;for(let i=0;i<n;i++){x.beginPath();x.moveTo(-w/2,-sp*.2);x.lineTo(w/2,-sp*2+i*sp*1.2);x.lineWidth=sp*.32;stroke()}return}
 if(kind==='@scribble'){const w=sp*6;x.beginPath();for(let i=0;i<=30;i++){const t=i/30;x.lineTo(-w/2+t*w+Math.sin(i*2.1)*sp*.6,Math.sin(i*1.3+h*6)*sp*1.6)}stroke();return}
 if(kind==='@box'){const w=sp*(4+h2*4),hh=sp*3;x.beginPath();x.rect(-w/2,-hh/2,w,hh);stroke();x.beginPath();x.arc(-w/4+h*w/2,0,sp*.5,0,TAU);x.fill();return}
 if(kind==='@dotline'){const w=sp*7,n=5;for(let i=0;i<n;i++){x.beginPath();x.arc(-w/2+i*w/(n-1),Math.sin(i+h*6)*sp,sp*.45,0,TAU);ap==='outline'?stroke():x.fill()}x.beginPath();x.moveTo(-w/2,Math.sin(h*6)*sp);for(let i=1;i<n;i++)x.lineTo(-w/2+i*w/(n-1),Math.sin(i+h*6)*sp);x.lineWidth=lw0*.6;stroke();return}
 if(kind==='@roll'){const w=sp*(2+h2*9),hh=sp*.95;x.beginPath();x.roundRect(0,-hh/2,w,hh,hh*.3);if(ap==='outline'){stroke();x.save();x.globalAlpha*=.3;x.fill();x.restore()}else{x.fill();if(ap==='hand')stroke()}return}}
function shape(k,s,h,asp,pv){const A=Math.pow(2,(+asp||0)+(pv==null?0:(pv-.5)*2.6));
 if(k==='bars'){const t=s*.42,L=t*Math.max(A,1/A),r=t/2,cir=(cx,cy,a0,a1)=>{const o=[];for(let i=0;i<=10;i++){const a=a0+(a1-a0)*i/10;o.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}return o};const P=[...cir(L/2-r,0,-Math.PI/2,Math.PI/2),...cir(-L/2+r,0,Math.PI/2,Math.PI*1.5)];return[{pts:A>=1?P:P.map(p=>[p[1],p[0]]),closed:1,len:L}]}
 const P0=shape0(k,s,h);if(!STRETCH.has(k)||Math.abs(A-1)<1e-6)return P0;const sx=Math.sqrt(A),sy=1/Math.sqrt(A);return P0.map(q=>({...q,pts:q.pts.map(p=>[p[0]*sx,p[1]*sy])}))}
function shape0(k,s,h){const P=[],circ=(cx,cy,r,a0,a1,n)=>{const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}return o};
 if(k==='circles')P.push({pts:circ(0,0,s/2,0,TAU,44),closed:1});
 else if(k==='semicircles')P.push({pts:circ(0,s/6,s/2,Math.PI,TAU,26),closed:1});
 else if(k==='bars'){const L=s*(2.2+3.6*h),t=s*.4,r=t/2;P.push({pts:[...circ(L/2-r,0,r,-Math.PI/2,Math.PI/2,10),...circ(-L/2+r,0,r,Math.PI/2,Math.PI*1.5,10)],closed:1,len:L})}
 else if(k==='triangles'){const r=s*.6;P.push({pts:[0,1,2].map(i=>[Math.cos(-Math.PI/2+i*TAU/3)*r,Math.sin(-Math.PI/2+i*TAU/3)*r+r*.2]),closed:1})}
 else if(k==='squares'){const a=s*.42;P.push({pts:[[-a,-a],[a,-a],[a,a],[-a,a]],closed:1})}
 else if(k==='arches'){const R=s*.52,ri=R*.46,lg=s*.42,y0=-s*.12;P.push({pts:[[-R,y0+lg],...circ(0,y0,R,Math.PI,TAU,24),[R,y0+lg],[ri,y0+lg],...circ(0,y0,ri,TAU,Math.PI,14),[-ri,y0+lg]],closed:1})}
 else if(k==='stripes'){const w=s*1.3,t=s*.13;for(let i=0;i<4;i++){const y=-s*.42+i*t*2.1;P.push({pts:[[-w/2,y],[w/2,y],[w/2,y+t],[-w/2,y+t]],closed:1})}}
 else if(k==='diamonds'){P.push({pts:[[0,-s*.62],[s*.4,0],[0,s*.62],[-s*.4,0]],closed:1})}
 else if(k==='crosses'){const a=s*.5,t=s*.16;P.push({pts:[[-t,-a],[t,-a],[t,-t],[a,-t],[a,t],[t,t],[t,a],[-t,a],[-t,t],[-a,t],[-a,-t],[-t,-t]],closed:1})}
 else if(k==='waves'){const L=s*3;P.push({pts:[...Array(49)].map((_,i)=>[-L/2+i/48*L,Math.sin(i/48*TAU*2)*s*.28]),line:1,len:L})}
 else if(k==='zigzags'){const L=s*3;P.push({pts:[...Array(9)].map((_,i)=>[-L/2+i/8*L,(i%2?-1:1)*s*.26]),line:1,len:L})}
 return P}
const dens=(pts,st)=>{const o=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];o.push(a);if(i===pts.length-1&&!b)break;const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.floor(d/st);for(let j=1;j<n;j++)o.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}return o};
const tracep=(x,pts,cl)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));if(cl)x.closePath()};
function drawShape(x,k,s,col,c2,ap,bg,h,id,sc,pr,pv){const P=shape(k,s,h,pr,pv),lw=Math.max(1,s*.075),line=P[0]&&P[0].line;if(typeof col==='function'){const a=[1e9,1e9,-1e9,-1e9];for(const q of P)for(const p of q.pts){if(p[0]<a[0])a[0]=p[0];if(p[1]<a[1])a[1]=p[1];if(p[0]>a[2])a[2]=p[0];if(p[1]>a[3])a[3]=p[1]}col=col(a)}x.lineCap='round';x.lineJoin='round';
 for(const q of P){let pts=q.pts;
  if(ap==='soft'){const bb=pts.reduce((m,p)=>[Math.min(m[0],p[0]),Math.max(m[1],p[0])],[1e9,-1e9]),g=typeof col!=='string'?col:x.createLinearGradient(bb[0],0,bb[1],0);if(typeof col==='string'){g.addColorStop(0,col);g.addColorStop(.5,col);g.addColorStop(1,c2||col)}const sr=Math.max(.6,s*.09*(sc||1)),dw=q=>{q.globalAlpha*=.92;if(line){q.strokeStyle=g;q.lineWidth=s*.22;tracep(q,pts,0);q.stroke()}else{q.fillStyle=g;tracep(q,pts,1);q.fill()}};if((typeof uwDif==='function'&&uwDif())){const a=[1e9,1e9,-1e9,-1e9];for(const p of pts){if(p[0]<a[0])a[0]=p[0];if(p[1]<a[1])a[1]=p[1];if(p[0]>a[2])a[2]=p[0];if(p[1]>a[3])a[3]=p[1]}const pd=line?s*.12:1;UWB.paint(x,sr,dw,UWB.dbox(x,a[0]-pd,a[1]-pd,a[2]+pd,a[3]+pd))}else{x.save();x.filter=`blur(${sr.toFixed(1)}px)`;dw(x);x.restore()}continue}
  if(ap==='hand'){const pp=dens(pts,s*.12).map((p,i)=>[p[0]+(hr(id,i,710)-.5)*s*.06,p[1]+(hr(id,i,711)-.5)*s*.06]),pp2=dens(pts,s*.12).map((p,i)=>[p[0]+(hr(id,i,712)-.5)*s*.07,p[1]+(hr(id,i,713)-.5)*s*.07]);x.strokeStyle=col;x.fillStyle=col;
   if(line){x.lineWidth=s*.12;tracep(x,pp,0);x.stroke();x.globalAlpha*=.5;x.lineWidth=s*.06;tracep(x,pp2,0);x.stroke();x.globalAlpha*=2;continue}
   x.save();x.globalAlpha*=.82;tracep(x,pp,1);x.fill();x.restore();x.lineWidth=Math.max(.8,s*.04);tracep(x,pp2,1);x.stroke();continue}
  if(ap==='outline'){x.strokeStyle=col;if(line){x.lineWidth=s*.2;tracep(x,pts,0);x.stroke();x.strokeStyle=bg;x.lineWidth=s*.2-lw*1.6;tracep(x,pts,0);x.stroke();continue}x.lineWidth=lw;tracep(x,pts,1);x.stroke();continue}
  if(ap==='hatched'){x.strokeStyle=col;if(line){x.setLineDash([s*.14,s*.09]);x.lineWidth=s*.13;tracep(x,pts,0);x.stroke();x.setLineDash([]);continue}x.save();tracep(x,pts,1);x.clip();x.lineWidth=Math.max(.7,s*.04);const st=Math.max(2.4,s*.13),R=s*3;x.beginPath();for(let d=-R;d<R;d+=st){x.moveTo(d-R,-R);x.lineTo(d+R,R)}x.stroke();x.restore();x.lineWidth=Math.max(.7,s*.045);tracep(x,pts,1);x.stroke();continue}
  x.fillStyle=col;x.strokeStyle=col;if(line){x.lineWidth=s*.14;tracep(x,pts,0);x.stroke()}else{tracep(x,pts,1);x.fill()}}}
/* ---------- line appearance ---------- */
function drawLines(x,G,v,col,u,sid,lp){const st=v.svLn;if(st==='invisible')return;const lw=Math.max(.5,(+v.svLnW||1)*1.05*u),al=+v.svLnA;x.save();x.globalAlpha*=al;x.strokeStyle=col;x.fillStyle=col;x.lineWidth=lw;x.lineCap=st==='dotted'?'round':'butt';
 if(st==='dashed')x.setLineDash([lw*7,lw*5]);if(st==='dotted')x.setLineDash([.01,lw*3.2]);if(st==='dotted')x.lineWidth=lw*1.7;
 if(G.dots){if(lp){const q=lp(null,0);x.strokeStyle=q;x.fillStyle=q}for(const [a,b] of G.dots){x.beginPath();x.arc(a,b,Math.max(1.2,lw*1.4),0,TAU);x.fill()}x.restore();return}
 for(const [li,L] of G.lines.entries()){const P=L.pts;if(P.length<2)continue;if(lp){const q=lp(P,li);x.strokeStyle=q;x.fillStyle=q}
  if(st==='sketch'){for(let pass=0;pass<2;pass++){x.beginPath();P.forEach((p,i)=>{const j=(hr(sid,li*7+pass,i*3+1)-.5)*u*1.6;i?x.lineTo(p[0],p[1]+j):x.moveTo(p[0],p[1]+j)});x.globalAlpha=al*(pass?.45:.8);x.stroke()}x.globalAlpha=al;continue}
  if(st==='double'){for(const sg of[-1,1]){x.beginPath();P.forEach((p,i)=>{const nx=-Math.sin(p[2]||0)*lw*1.4*sg,ny=Math.cos(p[2]||0)*lw*1.4*sg;i?x.lineTo(p[0]+nx,p[1]+ny):x.moveTo(p[0]+nx,p[1]+ny)});x.lineWidth=lw*.6;x.stroke()}x.lineWidth=lw;continue}
  x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));if(L.closed)x.closePath();x.stroke()}
 x.restore()}
/* ---------- Fill helpers (OKLab mixing; cm_engine supplies the maths) ---------- */
const okOf=c=>typeof cmOk==='function'?cmOk(cmRgbOf(c)):[0,0,0];
const rgbA=(c,a)=>{const r=(typeof cmRgbOf==='function'?cmRgbOf(c):[0,0,0]).map(q=>Math.round(q));return'rgba('+r.join(',')+','+Math.max(0,Math.min(1,a)).toFixed(3)+')'};
const mixOk=(a,b,t)=>typeof cmMixOk==='function'?cmHex(cmMixOk(cmRgbOf(a),cmRgbOf(b),t)):(t<.5?a:b);
const TINT=new Map();function tintOf(c){let r=TINT.get(c);if(r)return r;if(typeof cmOk!=='function')return c;const o=cmOk(cmRgbOf(c)),L=Math.min(.97,o[0]+(1-o[0])*.62);r=cmHex(cmRgbRaw(L,o[1]*.5,o[2]*.5).map(q=>Math.max(0,Math.min(255,q))));TINT.set(c,r);return r}
function stops(g,a,b,fade){if(fade){for(let i=0;i<=5;i++){const t=i/5;g.addColorStop(t,rgbA(a,1-Math.pow(t,1.25)*.94))}return g}if(a===b){g.addColorStop(0,a);g.addColorStop(1,b);return g}for(let i=0;i<=5;i++){const t=i/5;g.addColorStop(t,mixOk(a,b,t))}return g}
function procBox(k,F,h,h2){const sp=F/4;let w=sp*3.5,t=-sp*2,b=sp*2;
 if(k==='@beam'){const n=2+(h2*3|0);w=(n-1)*sp*.95+sp;t=-sp*4.2;b=sp*1.2}else if(k==='@slur'){w=sp*(5+h2*5)/2;t=-sp*(1.3+h2)*2;b=0}else if(k==='@tie'){w=sp*1.5;t=-sp*1.6;b=0}
 else if(k==='@bracket'){const hh=sp*(6+h2*6);return[0,-hh/2-sp*.6,sp*1.2,hh/2+sp*.6]}else if(k==='@yul'||k==='@rest'){w=sp*1.3;t=-sp*1.3;b=sp*1.3}else if(k==='@hold'){w=sp*.8;t=-sp*.3;b=sp*.3}
 else if(k==='@cluster'){w=sp*(1.2+h2*1.5)/2;const hh=sp*(3+h*6);t=-hh/2;b=hh/2}else if(k==='@box'){w=sp*(4+h2*4)/2;t=-sp*1.5;b=sp*1.5}else if(k==='@roll')return[0,-sp*.5,sp*(2+h2*9),sp*.5];
 else if(k==='@scribble'){w=sp*3;t=-sp*1.6;b=sp*1.6}else if(k==='@ts'){w=sp;t=-sp*2;b=sp*2}else if(k==='@gliss'){w=sp*3.5;t=-sp*1.9;b=sp*1.9}
 return[-w,t,w,b]}
function nbox(mk,F0){if(mk.name[0]==='@')return procBox(mk.name,F0,mk.h,mk.h2);const [w,asc,des]=gw(mk.name),oy=mk.mode==='base'?0:(asc-des)*F0/2;return[-w*F0/2,oy-asc*F0,w*F0/2,oy+des*F0]}
let SOFTC=null,_svcf=null;function svCanFilter(){if(_svcf!==null)return _svcf;try{const t=document.createElement('canvas');t.width=t.height=5;const q=t.getContext('2d');q.fillStyle='#000';q.fillRect(0,0,5,5);q.filter='blur(1px)';q.fillStyle='#fff';q.fillRect(2,2,1,1);q.filter='none';_svcf=q.getImageData(0,2,1,1).data[0]>0||q.getImageData(1,2,1,1).data[0]>0}catch(e){_svcf=false}return _svcf}
function svBlur(c,r){const w=c.width,h=c.height,f=Math.max(1,r/1.6),sw=Math.max(1,Math.round(w/f)),sh=Math.max(1,Math.round(h/f)),cn=(W,H)=>{const e=document.createElement('canvas');e.width=W;e.height=H;const q=e.getContext('2d');q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';return[e,q]};const [a,qa]=cn(sw,sh);qa.drawImage(c,0,0,sw,sh);const [b,qb]=cn(sw,sh);for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){qb.globalAlpha=.25;qb.drawImage(a,dx,dy)}const [o,qo]=cn(w,h);qo.drawImage(b,0,0,w,h);return o}
/* ---------- main draw ---------- */
function draw(x,W,H,C,o,ov,opt){opt=opt||{};const v=cfg(ov),sid0=o.sid||1,sid=sdA()!==S.seed?hash(sdA()):sid0,sidM=sdM()!==S.seed?hash(sdM()):sid0;if(sid!==sid0)o={...o,sid};const own=rverAtLeast('2026-12-25.score'),s=Math.min(W,H),u=s/1000;const pp=(typeof PALE==='function'?PALE():PAL[S.palette])||{bg:'#111',s:['#fff'],a:'#f80'},bgc=hex(pp.bg);let P=[...pp.s.slice(1),pp.a].filter(c=>c&&c[0]==='#'&&cRatio(hex(c),bgc)>1.25);P=[...new Set(P)];if(P.length<2)P=[...new Set([...pp.s,pp.a])].filter(c=>c&&c!==pp.bg);if(S.mono)P=[C.ink];
 const SVM=svMapper(v,P,C.ink,pp.bg,W,H,Object.keys(ABS));const ink=C.ink,acc=C.acc,bg=pp.bg,fm=formOf(v,W,H,sid),fc=v.svFormC,m=s*.07,full=[m,m*1.1,W-m,H-m*1.1],sc=effScf(v),scl=x.getTransform().a||1;
 /* Fill (Rin approved 12-13): gradients on every mark and, optionally, the lines. Solid draws exactly as before. */
 const FL=FILLS[v.svFill]?v.svFill:'solid',FO=v.svFillOn||'all',FD=v.svFillDir==='across'?'across':'along',fOn=f=>FL!=='solid'&&(FO==='all'||FO===f),LON=FL!=='solid'&&v.svFillLn==='on';
 const RS=FL==='piece'?(()=>{const L=P.length>1?P:[P[0],tintOf(P[0])],o=[];for(let i=0;i<L.length-1;i++)for(let j=0;j<4;j++){const t=j/4;o.push([(i+t)/(L.length-1),mixOk(L[i],L[i+1],t)])}o.push([1,L[L.length-1]]);return o})():null;
 const NX=new Map(),nextOf=c=>{let r=NX.get(c);if(r)return r;let bi=0,bd=1e9;const o=okOf(c);P.forEach((q,i)=>{const p=okOf(q),d=(p[0]-o[0])**2+(p[1]-o[1])**2+(p[2]-o[2])**2;if(d<bd){bd=d;bi=i}});r=P.length>1?P[(bi+1)%P.length]:tintOf(c);NX.set(c,r);return r};
 const tgt=c=>FL==='lighter'?tintOf(c):FL==='next'?nextOf(c):c;
 const paint=(X,col,box,px,py,th)=>{if(FL==='piece'){const c=Math.cos(-th),sn=Math.sin(-th),loc=(qx,qy)=>{const dx=qx-px,dy=qy-py;return[dx*c-dy*sn,dx*sn+dy*c]},a=loc(0,py),b=loc(W,py),g=X.createLinearGradient(a[0],a[1],b[0],b[1]);for(const [t,h] of RS)g.addColorStop(t,h);return g}
  let [x0,y0,x1,y1]=box;if(x1-x0<1e-3)x1=x0+1e-3;if(y1-y0<1e-3)y1=y0+1e-3;const lng=(x1-x0)>=(y1-y0),useX=FD==='along'?lng:!lng;return stops(useX?X.createLinearGradient(x0,0,x1,0):X.createLinearGradient(0,y0,0,y1),col,tgt(col),FL==='fade')};
 const LPc=(X,base,i,pts)=>{if(!LON)return base;if(FL==='piece'){const g=X.createLinearGradient(0,0,W,0);for(const [t,h] of RS)g.addColorStop(t,h);return g}if(!pts)return stops(X.createLinearGradient(0,0,W,0),base,tgt(base),FL==='fade');
  let a=pts[0],b=pts[pts.length-1];if(Math.hypot(b[0]-a[0],b[1]-a[1])<s*.05){const q=[1e9,1e9,-1e9,-1e9];for(const p of pts){q[0]=Math.min(q[0],p[0]);q[1]=Math.min(q[1],p[1]);q[2]=Math.max(q[2],p[0]);q[3]=Math.max(q[3],p[1])}a=[q[0],q[1]];b=[q[2],q[3]]}if(Math.hypot(b[0]-a[0],b[1]-a[1])<1e-3)return base;return stops(X.createLinearGradient(a[0],a[1],b[0],b[1]),base,tgt(base),FL==='fade')};
 const sbox=fm&&(fc==='scaffold'||fc==='both')?fm.bb:full,mbox=fm&&(fc==='marks'||fc==='both')?fm.bb:full;
 const G=sc==='none'?{lines:[],on:[],btw:[],unit:s*.014,box:sbox}:scaffold(v,sc,W,H,sbox,o);
 if(opt.showForm&&fm){x.save();x.globalAlpha=.16;x.fillStyle=ink;x.fill(fm.p);x.restore()}
 // scaffold
 if(!opt.noScaffold&&sc!=='none'){x.save();if(fm&&(fc==='scaffold'||fc==='both'))x.clip(fm.p);{const lc=v.svSys==='medieval'&&sc==='staff'?acc:ink;drawLines(x,G,v,lc,u*(opt.lineBoost||1),sid,LON?(pts,li)=>LPc(x,lc,li,pts):null)}x.restore()}
 if(opt.noMarks)return;
 const F=fams(v);if(!F.n&&!F.a)return;const mot=v.svMot>0,tv=v.svTeth||'drawn',v0=v,o0=o,fm0=fm,mbox0=mbox,G0=G,sidP=sid;
 /* one whole composition: which marks there are and where each one stands. `more` asks for extra places */
 const compose=(sid,sidM,more,lines)=>{const v=more?{...v0,svDen:Math.min(1,v0.svDen+more*.3),svEmpty:v0.svEmpty*(1-more*.4)}:v0,own0=sid===sidP||!!lines,fm=own0?fm0:formOf(v,W,H,sid),mbox=own0?mbox0:fm&&(fc==='marks'||fc==='both')?fm.bb:full,o={...o0,sid},G=own0?G0:sc==='none'?G0:scaffold(v,sc,W,H,fm&&(fc==='scaffold'||fc==='both')?fm.bb:full,o);
 const nl0=effNot(v),nl=[...Object.keys(NOTC),'_sys'].filter(k=>nl0.includes(k)),al=Object.keys(ABS).filter(k=>v.svAbs.includes(k)),ap=effAp(v),pvar=+v.svPropVar||0;if(mot){o.sidM=sidM;o.MO=motifs(v,sidM,nl,al)}
 const {A,deco,inst}=arrange(v,W,H,mbox,G,sid,o),keepE=emptyField(v,W,H,sid),thr=.08+.92*Math.max(0,Math.min(1,+v.svDen));
 // placement
 const sl=PLL(sc),pl=sc==='none'?'free':v.svPl,Bon=G.on.length?bucket(G.on,Math.max(8,s*.03)):null,Bbt=G.btw.length?bucket(G.btw,Math.max(8,s*.03)):null,Ball=Bon;
 const nW=nl.reduce((a,k)=>a+(NOTC[k]?NOTC[k].w:1),0),pickN=h=>{let t=h*nW;for(const k of nl){t-=NOTC[k]?NOTC[k].w:1;if(t<=0)return k}return nl[nl.length-1]};
 const varF=(h,h2,amt)=>v.svVar==='even'?1:v.svVar==='some'?Math.pow(2,(h-.5)*1.3*amt):Math.pow(2,(h-.5)*3.1*amt)*(h2<.08?2.3:1);
 const unitN=G.unit||s*.014,marks=[];let idx=0;
 const SYSL={graphic:['@cluster','@gliss','@feather','@scribble','@box','@dotline'],jeong:['@yul','@yul','@yul','@yul','@yul','@rest','@hold'],pianoroll:['@roll']},base=Math.pow(2,(+v.svSzN-.5)*1.7),tier=v.svVar==='even'?{head:1,hold:1,pass:1}:v.svVar==='some'?{head:1.35,hold:1.1,pass:.72}:{head:1.8,hold:1.25,pass:.6};
 /* marks of a piece built from motifs. Heads are large, passing marks small; signs that belong to a note stay beside it. */
 const phrases=()=>{for(const a of A){idx++;const e=a.ev,key=a.pi*1009+a.k+(a.voice||0)*100003;let px=a.x,py=a.y,ang=a.a||0;
  if((pl==='on'||pl==='between')&&sc!=='staff'&&Bon&&!a.fix){const q=nearest(pl==='between'&&Bbt?Bbt:Bon,px,py);if(q){px=q[0];py=q[1];if(sc!=='grid'&&sc!=='dotgrid')ang=q[2]||ang}}
  if(px<0||py<0||px>W||py>H||fm&&(fc==='marks'||fc==='both')&&!fm.inside(px,py)||e.role==='pass'&&hr(sid,key,730)>=Math.min(1,thr*1.15))continue;
  const env=swell(v.svPhr,a.t,a.lt),grow=tier[e.role]*(v.svPhr==='even'?1:.78+.5*env)*(a.big||1)*(1+(hr(sidM,key,744)-.5)*.12),orient=e.fam==='n'?v.svOrN:v.svOrA;let rot=orient==='follow'&&sc!=='none'?ang:orient==='random'?(e.h-.5)*TAU*(e.fam==='n'?.25:.5):0;if(e.fam==='n'){while(rot>Math.PI/2)rot-=Math.PI;while(rot<-Math.PI/2)rot+=Math.PI}
  const an={mo:a.mo,voice:a.voice,role:e.role},com={k:idx,key,own:key,a:ang,role:e.role,h:e.h,rank:e.role==='head'?1:e.role==='hold'?2:3,t:a.t,cell:a.cell,ang,vo:a.voice};
  if(e.fam==='n'&&e.cat){const cat=e.cat,list=(cat==='_sys'?SYSL[v.svSys]:(SYSG[v.svSys]&&SYSG[v.svSys][cat])||NOTC[cat].g).filter((q,i,L)=>q!=='@beam'||L.indexOf(q)===i);let name=list[(e.g*list.length)|0];if(cat==='notes'&&v.svSys==='modern'){if(e.role==='hold')name='noteHalfUp';else if(e.role==='head')name=e.d>=1.5?'noteQuarterUp':name==='@beam'?name:'note8thUp'}
   let F0=4*unitN*base*grow;const raw=F0;if(a.cell)F0=Math.min(F0,a.cell*1.15);marks.push({...com,raw,fam:'n',px,py,rot,F:F0,name,mode:cat==='_sys'?'box':NOTC[cat].m,ap:apFor(v,'n',cat,e.h),col:SVM.n(an,px,py,e.h,v.svSys==='pianoroll'),h2:hr(sidM,key%50+a.mo*50,745),teth:a.teth});
   if(cat!=='_sys'&&cat!=='rests'){const U=unitN*base*grow,ca=Math.cos(rot),sa=Math.sin(rot),add=(name,dx,dy,k,mode)=>marks.push({...com,fam:'n',px:px+dx*ca-dy*sa,py:py+dx*sa+dy*ca,rot,F:4*U*k,name,mode:mode||'box',ap:apFor(v,'n','dynamics',e.h),col:ink,h2:e.g,key:key+7,role:'sign',rank:4});
    if(nl.includes('dynamics')&&e.role==='head'&&a.inst%2===0)add(['dynamicPP','dynamicPiano','dynamicMP','dynamicMF','dynamicForte','dynamicFF'][Math.max(0,Math.min(5,Math.min(1,v.svPhr==='phrased'?Math.sin(Math.PI*a.t)*1.1:env)*6|0))/* a phrase can start just off the page */],0,U*3.6,.85);
    if(nl.includes('artic')&&e.role!=='hold')add(e.role==='head'?'articAccentAbove':'articStaccatoAbove',0,U*1.8,.9);
    if(nl.includes('fermatas')&&e.role==='hold'&&hr(sidM,key,991)<.6)add('fermataAbove',0,-U*4.5,.95);
    if(nl.includes('accidentals')&&e.role!=='hold'&&hr(sidM,key,992)<.3)add(['accidentalSharp','accidentalFlat','accidentalNatural'][e.h*3|0],-U*2.1,0,.9,'base');
    if(nl.includes('clefs')&&!a.inst&&a.k===0&&!a.cell&&v.svArr!=='scattered')add((L=>L[hr(sidM,a.pi,993)*L.length|0])((SYSG[v.svSys]&&SYSG[v.svSys].clefs)||['gClef','fClef','cClef']),Math.max(-U*5,mbox[0]+U*1.6-px),0,1.05,'base')}}
  else if(e.kk){const kk=e.kk,line=kk==='bars'||kk==='waves'||kk==='zigzags';let sz=s*(.016+.1*Math.pow(+v.svSzA,1.35))*grow;const raw=sz;if(a.cell)sz=Math.min(sz,a.cell*.8);
   marks.push({...com,raw,fam:'a',ap:apFor(v,'a',kk,e.h),pv:pvar?e.g*pvar+(1-pvar)*.5:null,asp:kk==='bars'?(+v.svAsp<-.3?+v.svAsp-Math.log2(1+e.d)*.6:Math.log2(1+e.d*1.6)+(+v.svAsp||0)*.5):null,px,py,rot:line&&orient==='upright'?0:rot,sz,kk,col:SVM.a(an,kk,px,py,(e.h*P.length)|0),c2:P[(a.mo+1)%P.length],h2:e.g,teth:a.teth})}}};
 if(mot)phrases();else for(const a of A){idx++;const key=a.pi*1009+a.k,rank=hr(sid,key,730);if(rank>=thr*a.e)continue;if(a.x<0||a.y<0||a.x>W||a.y>H)continue;if(fm&&(fc==='marks'||fc==='both')&&!fm.inside(a.x,a.y))continue;if(!keepE(a.x,a.y))continue;
  const fam=F.n&&F.a?(hr(sidM,key,731)<+v.svBal?'n':'a'):F.n?'n':'a';let px=a.x,py=a.y,ang=0,att=false;
  const want=pl==='on'||pl==='between'||(pl==='mixed'&&hr(sid,key,732)<+v.svAtt);
  if(a.fix)att=true;else if(want&&Bon){const B=pl==='between'&&Bbt?Bbt:pl==='mixed'&&Bbt&&hr(sid,key,733)<.4?Bbt:Bon,q=nearest(B,px,py);if(q){px=q[0];py=q[1];ang=q[2]||0;att=true}}
  else if(Bon){const q=nearest(Bon,px,py);if(q)ang=q[2]||0}
  const orient=fam==='n'?v.svOrN:v.svOrA;let rot=0;if(orient==='follow'&&sc!=='none'){rot=ang;if(fam==='n'){while(rot>Math.PI/2)rot-=Math.PI;while(rot<-Math.PI/2)rot+=Math.PI}}else if(orient==='random')rot=(hr(sidM,key,734)-.5)*TAU*(fam==='n'?.5:1);
  const h=hr(sidM,key,735),h2=hr(sidM,key,736),hl=o.hl&&hr(sidM,key,737)<.14*(o.hk||1);
  if(fam==='n'){const cat=pickN(h),list=cat==='_sys'?(v.svSys==='graphic'?['@cluster','@gliss','@feather','@scribble','@box','@dotline']:v.svSys==='jeong'?['@yul','@yul','@yul','@yul','@yul','@rest','@hold']:['@roll']):(SYSG[v.svSys]&&SYSG[v.svSys][cat])||NOTC[cat].g,name=list[(h2*list.length)|0],mode=cat==='_sys'?'box':NOTC[cat].m;
   let F0=4*(att||sc==='staff'?unitN:s*.014)*Math.pow(2,(+v.svSzN-.5)*1.7)*varF(hr(sidM,key,738),h2,.55)*(a.acc?1.3:1);if(att)F0=Math.min(F0,unitN*4*2.2);const raw=F0;if(a.cell)F0=Math.min(F0,a.cell*1.1);
   marks.push({fam,hl,raw,t:a.t,cell:a.cell,ang,vo:a.voice,px,py,rot,F:F0,name,mode,ap:apFor(v,'n',cat,hr(sidM,key,741)),col:hl?acc:SVM.n(a,px,py,h,v.svSys==='pianoroll'),h,h2:own?hr(sidM,key,745):h2,k:idx,teth:a.teth,key,ax:a.x,ay:a.y,a:a.a,acc:a.acc})}
  else{const kk=al[(h*al.length)|0];let sz=s*(.016+.1*Math.pow(+v.svSzA,1.35))*varF(hr(sidM,key,739),h2,1)*(a.acc?1.3:1);if(att&&G.unit)sz=Math.min(sz,G.unit*7);const raw=sz;if(a.cell)sz=Math.min(sz,a.cell*.8);
   const ci=(hr(sidM,key,740)*P.length)|0;marks.push({fam,hl,raw,t:a.t,cell:a.cell,ang,vo:a.voice,ap:apFor(v,'a',kk,hr(sidM,key,742)),pv:pvar?hr(sidM,key,743)*pvar+(1-pvar)*.5:null,px,py,rot:(kk==='bars'||kk==='waves'||kk==='zigzags')&&orient==='upright'?0:rot,sz,kk,col:hl?acc:SVM.a(a,kk,px,py,ci),c2:P[(ci+1+(h2*(P.length-1)|0))%P.length],h,h2,k:idx,teth:a.teth,key,a:a.a})}}
 /* Hanging marks: Perched sits each lifeline mark on the line instead of hanging it from a tether (Rin 12-13: keep marks perched on the lifeline, like fruit on a branch). */
 if(tv==='perch')for(const mk of marks)if(mk.teth){const [lx,ly,la]=mk.teth,nx=-Math.sin(la||0),ny=Math.cos(la||0),d=mk.fam==='a'?mk.sz*.5+s*.004:-mk.F*.02;mk.px=lx+nx*d;mk.py=ly+ny*d;mk.teth=null;mk.per=[lx,ly,nx,ny]}
 /* Focal marks: up to three marks near strong points of the page grow and take the accent, and the space around them clears. */
 const shBox=mk=>{const b=[1e9,1e9,-1e9,-1e9];for(const q of shape(mk.kk,mk.sz,mk.h,mk.asp!=null?mk.asp:v.svAsp,mk.pv))for(const p of q.pts){b[0]=Math.min(b[0],p[0]);b[1]=Math.min(b[1],p[1]);b[2]=Math.max(b[2],p[0]);b[3]=Math.max(b[3],p[1])}return b},
  boxOf=mk=>{if(mk.box)return mk.box;const b=mk.fam==='a'?shBox(mk):nbox(mk,mk.F),c=Math.cos(mk.rot),n=Math.sin(mk.rot),X=[],Y=[];for(const [qx,qy] of [[b[0],b[1]],[b[2],b[1]],[b[0],b[3]],[b[2],b[3]]]){X.push(mk.px+qx*c-qy*n);Y.push(mk.py+qx*n+qy*c)}return mk.box=[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]};
 if(+v.svFocus>0&&marks.length){const spots=[[.36,.38],[.64,.6],[.66,.34],[.34,.66],[.5,.45],[.24,.5],[.76,.5]].map((p,i)=>[p,hr(sid,i,980)]).sort((p,q)=>p[1]-q[1]).map(p=>p[0]),thin=new Set(['stripes','waves','zigzags','crosses','bars']),solid=['circles','arches','semicircles','triangles','squares','diamonds'].filter(k=>al.includes(k)),used=[];
  const lead=!F.a||!solid.length||+v.svBal>.8||+v.svBal>=.2&&hr(sidM,8,983)<+v.svBal?'n':'a',can=mk=>mk.fam==='n'?F.n&&mk.role!=='sign'&&!/^(rest|barline|@hold|@rest|dynamic.*Hairpin|@tie|@slur)/.test(mk.name)&&(mk.name[0]!=='@'||mk.name==='@yul'||v.svSys==='graphic'||v.svSys==='pianoroll'):true;
  for(let i=0;i<Math.min(3,v.svFocus|0);i++){const [tx,ty]=[W*spots[i][0],H*spots[i][1]];let best=null,bd=1e18;for(const mk of marks){if(used.includes(mk)||!can(mk))continue;const d=((mk.px-tx)**2+(mk.py-ty)**2)*(mk.fam===(i%2?(lead==='a'?'n':'a'):lead)?1:9)*(mk.role&&mk.role!=='head'?2:1);if(d<bd){bd=d;best=mk}}if(!best)break;
   used.push(best);best.rank=0;best.foc=i+1;best.per=null;best.col=acc;best.hl=false;const big=[1,.62,.42][i]*(.8+.5*hr(sid,i,981));
   if(best.fam==='a'){if(thin.has(best.kk)&&solid.length)best.kk=solid[(hr(sidM,i,982)*solid.length)|0];best.asp=null;best.sz=Math.max(best.sz*1.3,s*.36*big*Math.pow(2,(+v.svSzA-.5)*.9));best.ap=best.ap==='hatched'?'hatched':best.ap}
   else{best.F=1;const b=nbox(best,1),hgt=Math.max(b[3]-b[1],(b[2]-b[0])*.8);best.F=s*.42*big*Math.pow(2,(+v.svSzN-.5)*.9)/hgt;best.focal=true}
   const b=best.fam==='a'?shBox(best):nbox(best,best.F),pad=s*.04;best.px=Math.max(pad-b[0],Math.min(W-pad-b[2],best.px));best.py=Math.max(pad-b[1],Math.min(H-pad-b[3],best.py));best.teth=null;best.box=null;const B=boxOf(best),g=s*.012;
   for(const mk of marks)if(!used.includes(mk)){const q=boxOf(mk);if(q[0]<B[2]+g&&q[2]>B[0]-g&&q[1]<B[3]+g&&q[3]>B[1]-g)mk.drop=true}else if(mk!==best){const q=boxOf(mk);if(q[0]<B[2]&&q[2]>B[0]&&q[1]<B[3]&&q[3]>B[1])best.drop=true}}
  const live0=marks.filter(m=>!m.drop);marks.length=0;marks.push(...live0.sort((p,q)=>(p.rank===0?0:1)-(q.rank===0?0:1)));for(const mk of marks)mk.box=null}
 if(mot){marks.sort((p,q)=>p.rank-q.rank);const ok=[];for(const mk of marks){const q=boxOf(mk),w=(q[2]-q[0])*.12,h=(q[3]-q[1])*.12;if(ok.some(m=>{if(m.own===mk.own)return false;const r=m.box;return q[0]+w<r[2]&&q[2]-w>r[0]&&q[1]+h<r[3]&&q[3]-h>r[1]}))continue;ok.push(mk)}
  const has=new Set(ok.filter(m=>m.role!=='sign').map(m=>m.own));marks.length=0;marks.push(...ok.filter(m=>m.role!=='sign'||has.has(m.own)))}
 // collision: keep earlier ranks, drop overlaps
 const kept=mot?marks:[],cs2=Math.max(6,s*.03),grid=new Map(),rad=mk=>mk.fam==='n'?mk.F*.16:mk.sz*(mk.kk==='bars'?.35:.45);
 if(!mot)for(const mk of marks){const r=rad(mk),ci=(mk.px/cs2)|0,cj=(mk.py/cs2)|0,R=Math.ceil((r*2+1)/cs2)+1;let hit=false;for(let i=ci-R;i<=ci+R&&!hit;i++)for(let j=cj-R;j<=cj+R&&!hit;j++){const L=grid.get(i+','+j);if(L)for(const q of L){if(Math.hypot(q.px-mk.px,q.py-mk.py)<(r+rad(q))*.92){hit=true;break}}}if(hit)continue;kept.push(mk);const k2=ci+','+cj;let L=grid.get(k2);if(!L)grid.set(k2,L=[]);L.push(mk)}
 return{kept,inst,deco,nl,unitN,base,boxOf,rad}};
 /* Drawing one part again (Rin 12-26, section 4). sdPin [.., .., .., 2]: the marks come from the piece as it was (or from their own new chance), the places from the placement's.
    Every mark goes to a place of the same role in reading order, so Placement keeps every mark and its colour, and Marks keeps every place. The number of marks never changes.
    Pins without the 2 (review versions before v161) draw as they did. */
 const recast=()=>{const B=compose(sid0,sid0),main=c=>c.kept.filter(m=>m.role!=='sign'),n=main(B).length,I=sidM===sid0?B:compose(sid0,sidM);let Q=sid===sid0?B:compose(sid,sid0);for(let q=1;q<3&&main(Q).length<n;q++){const z=compose(sid,sid0,q);if(main(z).length>main(Q).length)Q=z}
  const byH=(L,q,z=sid)=>L.map(m=>[m.foc?m.foc-9:hr(z,m.key,q),m]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);const focs=L=>L.filter(m=>m.foc).sort((a,b)=>a.foc-b.foc);let id=main(I);
  /* as many focal marks as the piece had. New ones fit the room the old ones held, so nothing around them has to move */
  if(I!==B){const fb=focs(B.kept),fi=focs(id),wh=m=>{const b=B.boxOf(m);return[b[2]-b[0],b[3]-b[1]]};id=[...fb.map((b,q)=>{if(!fi[q])return b;const m={...fi[q],foc:b.foc,box:null},[bw,bh]=wh(b),[mw,mh]=wh(m),k=Math.max(.55,Math.min(1.25,bw/mw,bh/mh));if(m.fam==='n')m.F*=k;else m.sz*=k;m.box=null;return m}),...id.filter(m=>!m.foc)]}
  if(id.length>n)id=byH(id,1001,sid0).slice(0,n);else for(let q=0,L=id.filter(m=>!m.foc);L.length&&id.length<n;q++)id.push(L[q%L.length]);
  const timed=v.svPhr==='accel'||v.svPhr==='decel',seq=L=>L.slice().sort((a,b)=>timed&&a.t!==b.t?a.t-b.t:a.k-b.k),out=[],pos=main(Q),used=new Set();
  const seat=(m,p)=>{const f=m.foc,r={...m,px:p.px,py:p.py,own:p.own,k:p.k,a:p.a,teth:f?null:p.teth,box:null,from:m};
   if(p.per&&!f){const [lx,ly,nx,ny]=p.per,d=m.fam==='a'?m.sz*.5+s*.004:-m.F*.02;r.px=lx+nx*d;r.py=ly+ny*d}
   if(!f){if(m.fam==='n')r.F=p.cell?Math.min(m.raw,p.cell*(mot?1.15:1.1)):m.raw;else r.sz=p.cell?Math.min(m.raw,p.cell*.8):m.raw}
   if((m.fam==='n'?v.svOrN:v.svOrA)==='follow'&&sc!=='none'){let t=p.ang||0;if(m.fam==='n'){while(t>Math.PI/2)t-=Math.PI;while(t<-Math.PI/2)t+=Math.PI}r.rot=t}
   if(!f&&!m.hl&&(SVM.by==='position'||SVM.by==='function'||SVM.by==='voice'&&p.vo!=null))r.col=m.fam==='n'?SVM.n({voice:p.vo,role:m.role,mo:0},r.px,r.py,m.h,v.svSys==='pianoroll'):SVM.a({voice:p.vo,mo:0},m.kk,r.px,r.py,0);
   out.push(r);used.add(p);return r};
  const hits=(r,L)=>{const q=Q.boxOf(r);return L.some(m=>{const b=Q.boxOf(m);return q[0]<b[2]&&q[2]>b[0]&&q[1]<b[3]&&q[3]>b[1]})};
  /* the focal marks first: same marks, new spots, kept inside the page */
  for(const m of id.filter(m=>m.foc).sort((a,b)=>a.foc-b.foc)){const p=pos.find(q=>q.foc===m.foc)||pos.find(q=>!used.has(q));if(!p)break;const r=seat(m,p);if(p.foc){const a=Q.boxOf(r),c=Q.boxOf(p);r.px+=(c[0]+c[2]-a[0]-a[2])/2;r.py+=(c[1]+c[3]-a[1]-a[3])/2;r.box=null}const b=Q.boxOf(r),pad=s*.04;r.px+=Math.max(0,pad-b[0])-Math.max(0,b[2]-W+pad);r.py+=Math.max(0,pad-b[1])-Math.max(0,b[3]-H+pad);r.box=null;
   /* two focal marks that now meet: the smaller one steps aside, and shrinks only if there is nowhere to step */
   for(let t=0;t<5&&hits(r,out.filter(z=>z!==r));t++){const o=out.find(z=>z!==r&&hits(r,[z])),a=Q.boxOf(r),c=Q.boxOf(o),w=a[2]-a[0],h=a[3]-a[1],x0=r.px,y0=r.py;let done=false;for(const [dx,dy] of [[c[0]-a[2]-pad/2,0],[c[2]-a[0]+pad/2,0],[0,c[1]-a[3]-pad/2],[0,c[3]-a[1]+pad/2]].sort((p,q)=>Math.abs(p[0]+p[1])-Math.abs(q[0]+q[1]))){r.px=x0+dx;r.py=y0+dy;r.box=null;const b=Q.boxOf(r);if(b[0]>=pad*.4&&b[1]>=pad*.4&&b[2]<=W-pad*.4&&b[3]<=H-pad*.4&&!hits(r,out.filter(z=>z!==r))){done=true;break}}if(done)break;r.px=x0;r.py=y0;if(r.fam==='n')r.F*=.85;else r.sz*=.85;r.box=null}}
  const F1=out.slice(),need=n-out.length,free=byH(pos.filter(p=>!used.has(p)),1002),clear=p=>!F1.some(m=>{const b=Q.boxOf(m),g=s*.012;return p.px>b[0]-g&&p.px<b[2]+g&&p.py>b[1]-g&&p.py<b[3]+g});
  let spots=free.filter(clear).slice(0,need);for(let q=0;q<6&&spots.length<need;q++){/* not enough room: more places on the same lines, clear of the others */const z=compose(q?hash(sdA()+'|more'+q):sid,sid0,2,1),r0=s*(.03-.003*q);for(const p of byH(main(z),1002)){if(spots.length>=need)break;if(clear(p)&&![...spots,...F1].some(q=>Math.hypot(q.px-p.px,q.py-p.py)<r0))spots.push(p.foc?{...p,foc:0}:p)}}
  for(let q=0;spots.length<need&&q<40&&pos.length;q++){/* a page that is almost all focal mark: the freest spot left */let best=null,bd=-1;for(let i=0;i<30;i++){const c={px:W*(.07+.86*hr(sid,q*30+i,1003)),py:H*(.08+.84*hr(sid,q*30+i,1004))};if(!clear(c))continue;const d=Math.min(1e9,...[...spots,...F1].map(z=>Math.hypot(z.px-c.px,z.py-c.py)));if(d>bd){bd=d;best=c}}if(best){const m=pos[q%pos.length];spots.push({...m,...best,foc:0,teth:null,per:null,k:9000+q,own:'free'+q})}}
  /* loud to loud, passing to passing, in the order the piece is read */
  const rest=id.filter(m=>!m.foc),pairs=[];let mi=seq(rest),pi=seq(spots);if(mot)for(const role of ['head','hold','pass']){const a=mi.filter(m=>m.role===role),b=pi.filter(p=>p.role===role),c=Math.min(a.length,b.length);for(let q=0;q<c;q++)pairs.push([a[q],b[q]])}
  const dm=new Set(pairs.map(p=>p[0])),dp=new Set(pairs.map(p=>p[1]));if(mot){const left=mi.slice();for(const [m] of pairs)left.splice(left.indexOf(m),1);mi=left}pi=pi.filter(p=>!dp.has(p));for(let q=0;q<Math.min(mi.length,pi.length);q++)pairs.push([mi[q],pi[q]]);
  const grab=m=>m.fam==='n'?m.F:m.sz,shrink=(r,k)=>{if(r.fam==='n')r.F*=k;else r.sz*=k;r.box=null},near=(r,m)=>mot?hits(r,[m]):Math.hypot(r.px-m.px,r.py-m.py)<(Q.rad(r)+Q.rad(m))*.92;
  for(const [m,p] of pairs)seat(m,p);const L=out.slice(F1.length).sort((a,b)=>grab(b)-grab(a)),ok=[];
  for(const r of L){for(let q=0;q<4&&(ok.some(m=>near(r,m))||hits(r,F1));q++)shrink(r,.82);ok.push(r)}
  /* signs that belong to a note go with it */
  const kids=new Map();for(const m of I.kept)if(m.role==='sign'){let k=kids.get(m.own);if(!k)kids.set(m.own,k=[]);k.push(m)}
  for(const r of out.slice()){const m=r.from,c=Math.cos(r.rot-m.rot),q=Math.sin(r.rot-m.rot),z=grab(r)/grab(m);for(const g of kids.get(m.own)||[]){const dx=(g.px-m.px)*z,dy=(g.py-m.py)*z;let kid=null;for(const [sx,sy] of [[1,1],[-1,1],[1,-1],[-1,-1]]){const t={...g,px:r.px+dx*sx*c-dy*sy*q,py:r.py+dx*sx*q+dy*sy*c,rot:r.rot,F:g.F*z,own:r.own,k:r.k,a:r.a,box:null},b=Q.boxOf(t);if(!kid)kid=t;if(!hits(t,F1)&&b[0]>0&&b[2]<W&&b[1]>0&&b[3]<H){kid=t;break}}out.push(kid)}}
  return{...Q,kept:out}};
 const pin2=Array.isArray(S.sdPin)&&S.sdPin[3]===2&&(sid!==sid0||sidM!==sid0),{kept,inst,deco,nl,unitN,base,boxOf}=pin2?recast():compose(sid,sidM);
 // decorations: lifeline, voice strands
 /* Paths (Rin 12-14, round 2 C): the lifeline and voice strands can be Drawn, Faint or Hidden. Placement never changes. */
 const pv0=v.svPaths||'drawn';for(const d of (pv0==='hidden'?[]:deco)){x.save();if(pv0==='faint')x.globalAlpha*=.3;x.lineCap='round';x.lineJoin='round';if(d.type==='life'){x.strokeStyle=LPc(x,ink,0,d.pts);x.lineWidth=Math.max(1.2,4.2*u);const ap=effAp(v),hand=ap.a==='hand'||ap.n==='hand';x.beginPath();d.pts.forEach((p,i)=>{const j=hand?(hr(sid,i,720)-.5)*2.2*u:0;i?x.lineTo(p[0],p[1]+j):x.moveTo(p[0],p[1]+j)});x.stroke()}else{x.strokeStyle=LPc(x,P[d.voice%P.length],d.voice,d.pts);x.globalAlpha=.42*(pv0==='faint'?.3:1);x.lineWidth=Math.max(1,2.4*u);x.beginPath();d.pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke()}x.restore()}
 /* with motifs, a curve joins a whole phrase and a barline closes it */
 if(mot&&(nl.includes('curves')||nl.includes('barlines'))){const U=unitN*base,live1=new Set(kept.map(m=>m.own));x.save();x.strokeStyle=x.fillStyle=ink;x.lineCap='round';for(const I of inst){const pts=I.pts.filter(p=>live1.has(p.pi*1009+p.k+(p.voice||0)*100003));if(pts.length<2)continue;const p=pts[0],q=pts[pts.length-1],dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy)||1;let nx=dy/L,ny=-dx/L;if(ny>0||ny===0&&nx<0){nx=-nx;ny=-ny}
   if(nl.includes('curves')&&hr(sid,I.pi*31+I.j,995)<.75){const top=Math.max(...pts.map(z=>(z.x-p.x)*nx+(z.y-p.y)*ny)),up=U*3.4,ht=top+up+U*(1.2+.4*pts.length),A0=[p.x+nx*up,p.y+ny*up],A1=[q.x+nx*up,q.y+ny*up],M=[(p.x+q.x)/2+nx*ht*1.25,(p.y+q.y)/2+ny*ht*1.25],th=U*.3;x.beginPath();x.moveTo(...A0);x.quadraticCurveTo(...M,...A1);x.quadraticCurveTo(M[0]-nx*th*2,M[1]-ny*th*2,...A0);x.fill()}
   if(nl.includes('barlines')&&I.P&&sc==='staff'){const [bx,by]=along(I.P,I.c,Math.min(I.c[I.c.length-1],I.end+U)),band=G.bands.reduce((m,z)=>Math.abs(z-by)<Math.abs(m-by)?z:m,G.bands[0]),hh=(spv(v,'staff').lines-1)*G.unit/2;x.lineWidth=Math.max(.8,U*.14);x.beginPath();x.moveTo(bx,band-hh);x.lineTo(bx,band+hh);x.stroke()}}x.restore()}
 // draw tethers, shapes, then notation
 const live=o.live?o.t:0;for(const mk of (tv==='hidden'?[]:kept))if(mk.teth){x.save();x.strokeStyle=LPc(x,ink,0,[mk.teth,[mk.px,mk.py]]);x.globalAlpha=tv==='faint'?.18:.55;x.lineWidth=Math.max(.7,1.3*u);x.beginPath();x.moveTo(mk.teth[0],mk.teth[1]);x.lineTo(mk.px,mk.py);x.stroke();x.restore()}
 const mov=(mk)=>{const d=live?Math.sin(live*.12+(mk.key%97)*1.7)*s*.012:0,ca=Math.cos(mk.a||0),sa=Math.sin(mk.a||0);return[mk.px+ca*d,mk.py+sa*d,1+(o.br||0)*.35*Math.sin((o.ph||0)+mk.k),(o.sw||0)*.5*Math.sin((o.ph||0)+mk.k*.7)]};
 if(opt.scene)for(const mk of kept)opt.scene.push({fam:mk.fam,mat:mk.fam==='a'?mk.kk:mk.name,...(mk.name==='@beam'?{notes:2+(mk.h2*3|0)}:{}),x:+mk.px.toFixed(2),y:+mk.py.toFixed(2),size:+(mk.fam==='a'?mk.sz:mk.F).toFixed(2),ratio:mk.fam==='a'&&STRETCH.has(mk.kk)?+Math.pow(2,(+v.svAsp||0)+(mk.pv==null?0:(mk.pv-.5)*2.6)).toFixed(3):1,rot:+mk.rot.toFixed(3),ap:mk.ap,col:mk.col,id:mk.name==='@yul'?JGY[(mk.h2*JGY.length)|0]:'',foc:mk.foc||0,...(mk.foc?(b=>({cx:(b[0]+b[2])/2,cy:(b[1]+b[3])/2}))((mk.box=null,boxOf(mk))):{}),role:mk.role||''});
 /* Soft focus (Flair): marks are drawn on their own layer, then blurred onto the canvas. 0 draws straight onto the canvas as before. */
 const SOFT=Math.max(0,Math.min(1,+v.svSoft||0));let X=x,oc=null;if(SOFT>0&&x.canvas&&x.canvas.width&&typeof document!=='undefined'){oc=SOFTC||(SOFTC=document.createElement('canvas'));if(oc.width!==x.canvas.width||oc.height!==x.canvas.height){oc.width=x.canvas.width;oc.height=x.canvas.height}X=oc.getContext('2d');X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.filter='none';X.clearRect(0,0,oc.width,oc.height);X.setTransform(x.getTransform());X.globalAlpha=x.globalAlpha}
 const pk=(f,mk,th,px,py,boxF)=>fOn(f)&&!(FL==='piece'&&mk.hl)?boxF(b=>paint(X,mk.col,b,px,py,th)):mk.col;
 for(const mk of kept)if(mk.fam==='a'){const [px,py,bs,sr]=mov(mk);X.save();X.translate(px,py);X.rotate(mk.rot+sr);drawShape(X,mk.kk,mk.sz*bs,pk('a',mk,mk.rot+sr,px,py,f=>f),mk.c2,mk.ap,bg,mk.h,mk.key,scl,mk.asp!=null?mk.asp:v.svAsp,mk.pv);X.restore()}
 const NF=typeof noteFX==='function'&&!opt.still;
 for(const mk of kept)if(mk.fam==='n'){const [px,py,bs,sr]=mov(mk),fn=()=>{X.rotate(mk.rot+sr);const F0=mk.F*bs,pc=pk('n',mk,mk.rot+sr,px,py,f=>f(nbox(mk,F0)));if(mk.name[0]==='@')procN(X,mk.name,F0,pc,mk.ap,bg,mk.h,mk.h2,v);else glyph(X,mk.name,F0,mk.mode,pc,mk.ap,bg,mk.h)};
  if(NF)noteFX(mk.k,sid,px,py,mk.F*.3,mk.col,fn,X,H);else{X.save();X.translate(px,py);fn();X.restore()}}
 if(oc){const k=Math.abs(x.getTransform().a)||1,r=Math.max(.4,Math.pow(SOFT,1.4)*s*.014*k);x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;if((typeof uwDif==='function'&&uwDif()))x.drawImage(UWB.blur(oc,r),0,0);else if(svCanFilter()){x.filter=`blur(${r.toFixed(2)}px)`;x.drawImage(oc,0,0);x.filter='none'}else x.drawImage(svBlur(oc,r),0,0);x.restore()}
}
return{PATHV,TETHV,FILLS,FDIR,FON,ASPF,PROP,STRETCH,LVL,apFor,SVD,SYS,NOTC,SYSG,ABS,APT,APN,APA,VARS,LNS,FORMS,FORMC,ARR,PHR,PL,OR,SCF,LINEY,PLL,ARRNO,ARRFB,cfg,effScf,spv,effNot,fams,effAp,draw,formOf,shape,drawShape,glyph,procN}})();
KDRAW.score=(x,W,H,r,C,o)=>SV.draw(x,W,H,C,o);

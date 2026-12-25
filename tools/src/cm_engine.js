/* ===== Exact values + colour model engine (Rin 12-11 8:09/8:15 PM). Function declarations so the palette can be built before the app loads S ===== */
function exGcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t}return a}
function exRat(p,q){if(!q||!Number.isFinite(p)||!Number.isFinite(q))return null;if(q<0){p=-p;q=-q}const g=exGcd(p,q)||1;p/=g;q/=g;if(Math.abs(q)>1e9||Math.abs(p)>1e12||p%1||q%1)return null;return[p,q]}
/* parse a typed value: integers, decimals, negatives, fractions, π e φ, √, degrees, + − × ÷ and brackets. Rational values stay exact ([p,q]) */
function exParse(src,deg){let s=String(src==null?'':src).trim().replace(/−|–/g,'-').replace(/[×·*]/g,'*').replace(/÷/g,'/').replace(/\bpi\b/gi,'π').replace(/\bphi\b/gi,'φ').replace(/sqrt/gi,'√').replace(/degrees/gi,'D').replace(/deg\b/gi,'°').replace(/\s+/g,'');
 if(!s)return{ok:false,kind:'incomplete',msg:'Type a number'};let i=0;const E={kind:'incomplete',msg:'Keep typing'};
 const num=(v,r)=>({v,r});const add=(a,b,sg)=>num(a.v+sg*b.v,a.r&&b.r?exRat(a.r[0]*b.r[1]+sg*b.r[0]*a.r[1],a.r[1]*b.r[1]):null);
 const mul=(a,b)=>num(a.v*b.v,a.r&&b.r?exRat(a.r[0]*b.r[0],a.r[1]*b.r[1]):null);
 const div=(a,b)=>{if(b.v===0)throw{kind:'domain',msg:'Can’t divide by zero'};return num(a.v/b.v,a.r&&b.r?exRat(a.r[0]*b.r[1],a.r[1]*b.r[0]):null)};
 const peek=()=>s[i],eof=()=>i>=s.length,starts=()=>!eof()&&/[0-9.πeφ√(]/.test(s[i]);
 function expr(){let a=term();while(!eof()&&(peek()==='+'||peek()==='-')){const op=s[i++];if(eof())throw E;a=add(a,term(),op==='+'?1:-1)}return a}
 function term(){let a=unary();for(;;){if(eof())return a;const c=peek();if(c==='*'||c==='/'){i++;if(eof())throw E;const b=unary();a=c==='*'?mul(a,b):div(a,b)}else if(starts()&&c!=='.'){a=mul(a,unary())}else return a}}
 function unary(){if(eof())throw E;if(peek()==='-'){i++;const a=unary();return num(-a.v,a.r?[-a.r[0],a.r[1]]:null)}if(peek()==='+'){i++;return unary()}return post(atom())}
 function post(a){if(!eof()&&peek()==='°'){i++;return num(a.v*Math.PI/180,null)}if(!eof()&&peek()==='^'){i++;if(eof())throw E;const b=unary();const v=Math.pow(a.v,b.v);if(!Number.isFinite(v))throw{kind:'domain',msg:'That power is out of range'};return num(v,a.r&&b.r&&b.r[1]===1&&Math.abs(b.r[0])<=12?(b.r[0]>=0?exRat(Math.pow(a.r[0],b.r[0]),Math.pow(a.r[1],b.r[0])):exRat(Math.pow(a.r[1],-b.r[0]),Math.pow(a.r[0],-b.r[0]))):null)}return a}
 function atom(){if(eof())throw E;const c=peek();
  if(/[0-9.]/.test(c)){let j=i;while(j<s.length&&/[0-9]/.test(s[j]))j++;if(s[j]==='.'){j++;while(j<s.length&&/[0-9]/.test(s[j]))j++}const t=s.slice(i,j);i=j;if(t==='.')throw E;const d=(t.split('.')[1]||'').length;const v=parseFloat(t);return num(v,d>9?null:exRat(Math.round(v*Math.pow(10,d)),Math.pow(10,d)))}
  if(c==='D'){i++;if(eof())throw E;if(peek()!=='(')throw{kind:'invalid',msg:'degrees needs brackets, like degrees(90)'};i++;const a=expr();if(eof())throw E;if(peek()!==')')throw{kind:'invalid',msg:'Close the bracket'};i++;return num(a.v*Math.PI/180,null)}
  if(c==='π'){i++;return num(Math.PI,null)}if(c==='e'){i++;return num(Math.E,null)}if(c==='φ'){i++;return num((1+Math.sqrt(5))/2,null)}
  if(c==='√'){i++;const a=post(atom());if(a.v<0)throw{kind:'domain',msg:'No square root of a negative number here'};const q=Math.sqrt(a.v);let r=null;if(a.r){const p=Math.round(Math.sqrt(Math.abs(a.r[0]))),qq=Math.round(Math.sqrt(a.r[1]));if(p*p===a.r[0]&&qq*qq===a.r[1])r=[p,qq]}return num(q,r)}
  if(c==='('){i++;const a=expr();if(eof())throw E;if(peek()!==')')throw{kind:'invalid',msg:'Close the bracket'};i++;return a}
  throw{kind:'invalid',msg:`“${c}” isn’t part of a number. Use digits, / . − π e φ √ °`}}
 try{const r=expr();if(!eof())throw peek()===')'?{kind:'invalid',msg:'There’s an extra closing bracket'}:{kind:'invalid',msg:`“${peek()}” isn’t part of a number`};if(!Number.isFinite(r.v))return{ok:false,kind:'domain',msg:'That number is too large'};return{ok:true,v:r.v,r:r.r}}catch(e){return{ok:false,kind:e.kind||'invalid',msg:e.msg||'Not a number'}}}
function exPretty(s){return String(s==null?'':s).replace(/degrees\(([^()]*)\)/gi,(m,a)=>/^-?[0-9.]+$|^(pi|phi|e)$/.test(a)?a+'°':'('+a+')°').replace(/-/g,'−').replace(/\*/g,'·').replace(/\bpi\b/gi,'π').replace(/\bphi\b/gi,'φ').replace(/sqrt/gi,'√')}
/* ---------- OKLab ---------- */
function cmLin(c){c/=255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)}
function cmGam(c){c=c<=.0031308?12.92*c:1.055*Math.pow(Math.max(0,c),1/2.4)-.055;return c*255}
function cmOk(rgb){const r=cmLin(rgb[0]),g=cmLin(rgb[1]),b=cmLin(rgb[2]);const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]}
function cmRgbRaw(L,a,b){const l=Math.pow(L+.3963377774*a+.2158037573*b,3),m=Math.pow(L-.1055613458*a-.0638541728*b,3),s=Math.pow(L-.0894841775*a-1.291485548*b,3);return[cmGam(4.0767416621*l-3.3077115913*m+.2309699292*s),cmGam(-1.2684380046*l+2.6097574011*m-.3413193965*s),cmGam(-.0041960863*l-.7034186147*m+1.707614701*s)]}
const cmIn=c=>c.every(v=>v>-.5&&v<255.5);
/* OKLCH → sRGB; out-of-gamut colours keep lightness and hue and lose chroma (flagged for Rin: gamut handling TBD) */
function cmLch(L,C,h){L=Math.max(0,Math.min(1,L));C=Math.max(0,C);const hr=h*Math.PI/180;let c=cmRgbRaw(L,C*Math.cos(hr),C*Math.sin(hr));if(!cmIn(c)){let lo=0,hi=C;for(let k=0;k<18;k++){const md=(lo+hi)/2;cmIn(cmRgbRaw(L,md*Math.cos(hr),md*Math.sin(hr)))?lo=md:hi=md}c=cmRgbRaw(L,lo*Math.cos(hr),lo*Math.sin(hr))}return c.map(v=>Math.max(0,Math.min(255,Math.round(v))))}
function cmHex(c){return'#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')}
function cmRgbOf(c){c=String(c);if(c[0]==='#'){if(c.length===4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];const n=parseInt(c.slice(1,7),16);return[n>>16&255,n>>8&255,n&255]}const m=c.match(/[\d.]+/g)||[0,0,0];return m.slice(0,3).map(Number)}
function cmMixOk(a,b,t){const A=cmOk(a),B=cmOk(b);return cmRgbRaw(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t).map(v=>Math.max(0,Math.min(255,Math.round(v))))}
/* ---------- Mathematical palettes: reproducible from their numbers (and seed) ---------- */
function mpalDefaults(){return{gen:'chroma',p:{chroma:{h:'200',d:'137.5',L:'0.74',C:'0.13',k:'5',b:'0.15'},sine:{a:'0.5',m:'0.5',f:'1',d:'0',k:'5',b:'0.12'},comp:{h:'25',s:'0',L0:'0.5',L1:'0.88',C:'0.14',k:'5',b:'0.14'},geom:{L0:'0.95',r:'0.82',h:'250',d:'14',C:'0.11',k:'6',b:'0.13'},seeded:{seed:'7',C:'0.13',L0:'0.55',L1:'0.88',k:'5',b:'0.14'}}}}
const MPGEN={chroma:{n:'Chromatic sequence',d:'Hues step around the colour wheel by a fixed angle.'},sine:{n:'Sinusoidal',d:'Red, green and blue each follow a cosine wave.'},comp:{n:'Complementary',d:'Colours alternate between a hue and its opposite.'},geom:{n:'Geometric',d:'Each colour is a fixed ratio lighter or darker than the last.'},seeded:{n:'Seeded',d:'Hues picked from a seed, so the same seed gives the same palette.'}};
const MPPAR={h:{n:'Starting hue',d:'Where on the colour wheel the first colour sits, in degrees.',deg:1,min:-720,max:720,step:5,picks:['0','30','200','280']},d:{n:'Hue step',d:'How far round the wheel each next colour moves, in degrees.',min:-360,max:360,step:1,picks:['30','60','120','137.5']},
 L:{n:'Lightness',d:'0 is black, 1 is white.',min:0,max:1,step:.01,picks:['0.55','0.7','0.85']},C:{n:'Colourfulness',d:'Chroma. 0 is grey; around 0.15 is vivid.',min:0,max:.37,step:.005,picks:['0.04','0.1','0.16']},k:{n:'Colour count',d:'How many colours the palette has.',int:1,min:2,max:8,step:1,picks:['3','5','8']},
 b:{n:'Background lightness',d:'Lightness of the background, 0 black to 1 white.',min:0,max:1,step:.01,picks:['0.1','0.2','0.95']},
 a:{n:'Brightness',d:'The middle of each wave.',min:0,max:1,step:.01,picks:['0.4','0.5','0.6']},m:{n:'Contrast',d:'How far each wave swings from the middle.',min:0,max:1,step:.01,picks:['0.3','0.5']},f:{n:'Frequency',d:'How many waves fit across the palette.',min:-6,max:6,step:.05,picks:['1/2','1','2']},
 s:{n:'Split',d:'0 is the exact opposite hue; more splits it into two neighbours, in degrees.',min:-90,max:90,step:1,picks:['0','30']},L0:{n:'Lightest end',d:'Lightness of the first colour.',min:0,max:1,step:.01,picks:['0.5','0.95']},L1:{n:'Other end',d:'Lightness of the last colour.',min:0,max:1,step:.01,picks:['0.4','0.88']},
 r:{n:'Ratio',d:'Each colour’s lightness is this times the one before.',min:.3,max:1.5,step:.01,picks:['0.7','0.82','1.1']},seed:{n:'Seed',d:'Any whole number. The same seed always gives the same hues.',int:1,min:0,max:999999,step:1,picks:['7','42','2026']}};
function mpalVal(c,k,g){const P=(c&&c.p&&c.p[g])||mpalDefaults().p[g],D=mpalDefaults().p[g],sp=MPPAR[k]||{};let r=exParse(P[k]!=null?P[k]:D[k]);if(!r.ok)r=exParse(D[k]);let v=r.v;if(sp.deg&&/°|degrees/.test(String(P[k])))v=v*180/Math.PI;if(sp.int)v=Math.round(v);if(sp.min!=null)v=Math.max(sp.min,Math.min(sp.max,v));return v}
function mpalCols(cfg){const c=cfg&&cfg.gen?cfg:mpalDefaults(),g=MPGEN[c.gen]?c.gen:'chroma',V=k=>mpalVal(c,k,g),k=V('k'),out=[];let bgH=0;
 if(g==='chroma'){const h=V('h'),d=V('d');bgH=h;for(let n=0;n<k;n++)out.push(cmLch(V('L'),V('C'),((h+n*d)%360+360)%360))}
 else if(g==='sine'){const a=V('a'),m=V('m'),f=V('f'),d=V('d');for(let n=0;n<k;n++){const t=k>1?n/(k-1):0;out.push([0,1/3,2/3].map(o=>Math.max(0,Math.min(255,Math.round(255*(a+m*Math.cos(2*Math.PI*(f*t+d+o))))))))}const o0=cmOk(out[0]);bgH=Math.atan2(o0[2],o0[1])*180/Math.PI}
 else if(g==='comp'){const h=V('h'),s=V('s');bgH=h;for(let n=0;n<k;n++){const t=k>1?n/(k-1):0,side=n%2?(180+(n%4===1?s:-s)):0;out.push(cmLch(V('L0')+(V('L1')-V('L0'))*t,V('C'),((h+side)%360+360)%360))}}
 else if(g==='geom'){const L0=V('L0'),r=V('r'),h=V('h'),d=V('d');bgH=h;for(let n=0;n<k;n++)out.push(cmLch(Math.max(.05,Math.min(.98,L0*Math.pow(r,n))),V('C'),((h+n*d)%360+360)%360))}
 else{const sd=V('seed');let st=(Math.imul(sd|0,2654435761)^0x9e3779b9)>>>0;const R=()=>{st^=st<<13;st>>>=0;st^=st>>>17;st^=st<<5;st>>>=0;return st/4294967296};R();R();for(let n=0;n<k;n++){const t=k>1?n/(k-1):0;out.push(cmLch(V('L0')+(V('L1')-V('L0'))*t,V('C')*(.7+.6*R()),R()*360))}bgH=out.length?Math.atan2(cmOk(out[0])[2],cmOk(out[0])[1])*180/Math.PI:0}
 return{cols:out.map(cmHex),bg:cmHex(cmLch(V('b'),Math.min(.035,V('C')*.3),bgH))}}
function mpalBuild(cfg){const r=mpalCols(cfg),L=r.cols.slice().sort((a,b)=>cmOk(cmRgbOf(a))[0]-cmOk(cmRgbOf(b))[0]),bgL=cmOk(cmRgbOf(r.bg))[0];
 const ord=bgL<.5?L:L.slice().reverse();const s=[0,1,2,3,4].map(i=>{const t=i/4*(ord.length-1),j=Math.min(ord.length-2,Math.floor(t));if(ord.length<2)return ord[0];return cmHex(cmMixOk(cmRgbOf(ord[j]),cmRgbOf(ord[j+1]),t-j))});
 let acc=r.cols[0],bc=-1;for(const c of r.cols){const o=cmOk(cmRgbOf(c)),ch=Math.hypot(o[1],o[2]);if(ch>bc){bc=ch;acc=c}}
 return{n:(MPGEN[(cfg&&cfg.gen)||'chroma']||MPGEN.chroma).n,bg:r.bg,s,a:acc,cols:r.cols,math:1,light:bgL>.55?1:undefined}}
/* palette colours available for mapping, in palette order (never invents colours) */
function palCols(p){if(!p)return['#ffffff'];if(p.cols&&p.cols.length)return p.cols.slice();const bgc=hex(p.bg);let P=[...p.s.slice(1),p.a].filter(c=>c&&c[0]==='#'&&cRatio(hex(c),bgc)>1.25);P=[...new Set(P)];if(P.length<2)P=[...new Set([...p.s,p.a])].filter(c=>c&&c!==p.bg);return P.length?P:['#ffffff']}
/* effective palette: Background (Solid / Palette-derived / Transparent) applied on top of the chosen palette */
let PALEc={k:'',v:null};
/* Previews of Marks/Composition/Effects rows draw with a neutral ink-on-paper palette so they stay legible on any artwork (mobile audit 12-12). Colour rows keep the real palette. */
var PVN=0;const PVPAL={n:'preview',bg:'#f2f1ed',s:['#c4c2bb','#96948d','#696761','#403f3b','#1d1d1b'],a:'#1d1d1b',light:1};
function pvNeutral(c){return !(c&&c.closest&&c.closest('.panel[data-panel="colour"],.panel[data-panel="kind"]'))}
function PALE(){if(PVN)return PVPAL;const p=PAL[S.palette];if(!p||S.cBg!=='pal')return p;const L=palCols(p),i=Math.max(0,Math.min(L.length-1,(+S.cBgI)|0)),sig=S.palette+'|'+p.bg+p.s.join()+p.a+(p.cols||[]).join()+'|'+i;if(PALEc.k===sig)return PALEc.v;
 const bg=L[i],bgc=hex(bg),floor=1.6,keep=[p.bg,...L].filter((c,j,a)=>a.indexOf(c)===j&&c!==bg&&cRatio(hex(c),bgc)>=floor);const cols=keep.length?keep:[relL(bgc)>.4?'#111111':'#f5f5f5'];
 const s=[...p.s.filter(c=>c!==bg)];while(s.length<5)s.unshift(p.bg);const q={...p,bg,s:s.slice(-5),cols,a:cols.includes(p.a)?p.a:cols[cols.length-1],derived:1};if(relL(bgc)>.35)q.light=1;else delete q.light;PALEc={k:sig,v:q};return q}
/* ---------- Mapping ---------- */
const CMLUT=new Map();
function cmLut(P){const k=P.join();if(CMLUT.has(k))return CMLUT.get(k);const o=[],R=P.map(cmRgbOf);for(let i=0;i<256;i++){const t=i/255*(R.length-1),j=Math.min(R.length-2,Math.floor(t));o.push(R.length<2?cmHex(R[0]):cmHex(cmMixOk(R[j],R[j+1],t-j)))}if(CMLUT.size>40)CMLUT.clear();CMLUT.set(k,o);return o}
/* colourer for one medium: ordered inputs u∈[0,1] or categories (integers). One colour: mapping drives lightness, opacity or nothing */
function cmColourer(m,P,ink,bg){const by=m.by,out=m.out==='disc'?'disc':'cont',mono=!!S.mono,mb=m.monoBy||'light',fn=by==='function';
 const rep=fn?(exParse(m.rep||'1').ok?exParse(m.rep||'1').v:1):1,off=fn?(exParse(m.off||'0').ok?exParse(m.off||'0').v:0):0;
 const L=P.length?P:[ink],lut=cmLut(L.length>1?L:[L[0],L[0]]),ir=cmRgbOf(ink),br=cmRgbOf(bg);
 const shape=u=>fn?.5+.5*Math.sin(2*Math.PI*(rep*u+off)):u;
 const monoC=u=>{if(mb==='none')return ink;if(mb==='opacity')return`rgba(${ir[0]},${ir[1]},${ir[2]},${(.25+.75*u).toFixed(3)})`;const t=(1-u)*.62;return cmHex(cmMixOk(ir,br,t))};
 return{ord(u){u=Math.max(0,Math.min(1,shape(Math.max(0,Math.min(1,u)))));if(mono)return monoC(u);if(out==='disc'){const n=L.length;return L[Math.min(n-1,Math.floor(u*n))]}return lut[Math.round(u*255)]},
  cat(i,n){if(mono)return monoC(n>1?(i%n)/(n-1):1);return L[((i%L.length)+L.length)%L.length]},list:L,mono,lut}}
/* Score mapping: missing choice keeps the colouring saved pieces were made with (Random, or By voice for Voices) */
function svMapAvail(v){const L=[];if((v.svAbs||[]).length)L.push('material');if(v.svArr==='voices')L.push('voice');L.push('position','random','function');if(v.svMot>0)L.unshift('motif');return L}
function svMapper(v,P,ink,bg,W,H,ABSK){const m=S.cmScore||{},av=svMapAvail(v),d=v.svMot>0?'motif':v.svArr==='voices'?'voice':'random';const by=m.by&&av.includes(m.by)?m.by:(av.includes(d)?d:'random');const col=cmColourer({...m,by,monoBy:m.monoBy||'none'},P,ink,bg);
 const ord=(px,py)=>col.ord(by==='function'&&m.fin==='y'?1-py/H:px/W);
 return{by,n(a,px,py,h,pr){if(by==='motif')return a.role==='head'||pr?col.cat(a.mo||0,P.length):ink;if(by==='voice'&&a.voice!=null)return col.cat(a.voice,P.length);if(by==='position'||by==='function')return ord(px,py);return pr?P[(h*P.length)|0]:ink},
  a(a,kk,px,py,ci){if(by==='motif')return col.cat(a.mo||0,P.length);if(by==='voice')return col.cat(a.voice!=null?a.voice:ci,P.length);if(by==='material')return col.cat(ABSK.indexOf(kk),ABSK.length);if(by==='position'||by==='function')return ord(px,py);return col.cat(ci,P.length)}}}

/* stored form: exactly what was entered, in a structured ASCII spelling ("7/2", "pi/2", "degrees(90)"); numbers are recomputed from it */
function exStore(t){let s=String(t==null?'':t).trim().replace(/−|–/g,'-').replace(/×|·/g,'*').replace(/÷/g,'/').replace(/π/g,'pi').replace(/φ/g,'phi').replace(/√/g,'sqrt').replace(/\s+/g,'');
 s=s.replace(/(\([^()]*\)|[0-9.]+(?:pi|phi|e)?|pi|phi|e)°/g,'degrees($1)').replace(/degrees\(\(([^()]*)\)\)/g,'degrees($1)');return s}
/* Contrast v2 (Rin 12-11 10:37 PM): positive Contrast mixes each colour toward the palette's ink in OKLab (+30% ≈ 30%, +100% ≈ 75%); negative mixes toward the background. Pieces made before rver contrast2 keep the old lightness curve. */
function pwInk(p){const bg=hex(p.bg);let best=null,br=0;for(const c of [...p.s,p.a]){const r=cRatio(hex(c),bg);if(r>br){br=r;best=c}}return br>=4.5?best:(relL(bg)>.35?'#1d1d1b':'#f5f5f5')}
function pwMixHex(a,b,t){return'#'+cmMixOk(hex(a),hex(b),t).map(v=>v.toString(16).padStart(2,'0')).join('')}
function pwAmt(c){return .75*Math.pow(Math.abs(c),.76)}

/* preview queue (smoothness pass 12-12): row and chip previews draw after the tap has painted,
   visible ones first, in ~8ms slices; hidden ones wait until they are shown */
var PVQ=(()=>{const M=new Map();let sch=0;
 const vis=c=>{if(!c.isConnected){M.delete(c);return 0}if(!c.offsetParent)return 0;const r=c.getBoundingClientRect();return r.bottom>-40&&r.top<innerHeight+40&&r.right>0&&r.left<innerWidth?2:1};
 function run(){sch=0;const t0=performance.now();const L=[...M.keys()].map(c=>[c,vis(c)]).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]);
  for(const [c] of L){const f=M.get(c);M.delete(c);try{f()}catch(e){console.warn(e)}if(performance.now()-t0>8)break}
  if([...M.keys()].some(c=>vis(c)>0))kick()}
 const kick=()=>{if(!sch){sch=1;requestAnimationFrame(()=>setTimeout(run,0))}};
 addEventListener('scroll',()=>{if(M.size)kick()},true);document.addEventListener('click',()=>{if(M.size)setTimeout(kick,30)},true);addEventListener('resize',()=>{if(M.size)kick()});
 return{add(c,f){M.set(c,f);kick()},flush(){for(const [c,f] of [...M]){M.delete(c);try{f()}catch(e){}}},get size(){return M.size}}})();

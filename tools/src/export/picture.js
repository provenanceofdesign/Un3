/* ===== What an exported picture or text is made of, and how a message is read back from one (gathered from the base in v132).
   pngBlob(o)    the piece at export size. Two independent parts can go with it, both on unless switched off:
                   recipe    everything needed to edit it again (piece/recipe.js), in the PNG itself
                   message   the hidden message: in the PNG, and as the code strip under the art
                 Letters drawn into the art (Show the letters) are part of the picture and always there
   addText       writes a text into the PNG. The key stays 'GlyphLoom' so every version can read what it knows
   exportText    the art as text, with the message in invisible characters
   pngRecipe     what a PNG holds: {j}, or why not. fromPngChunk, fromText, fromPixels find a message: in the file, in text, in a photo of the strip ===== */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(b){let c=0xFFFFFFFF;for(const x of b)c=CRC[(c^x)&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
async function addText(blob,key,val){const a=new Uint8Array(await blob.arrayBuffer()),body=new Uint8Array([...new TextEncoder().encode(key),0,...new TextEncoder().encode(val)]);
 const ch=new Uint8Array(12+body.length),dv=new DataView(ch.buffer);dv.setUint32(0,body.length);ch.set([116,69,88,116],4);ch.set(body,8);dv.setUint32(8+body.length,crc32(ch.subarray(4,8+body.length)));
 const at=a.length-12;return new Blob([a.subarray(0,at),ch,a.subarray(at)],{type:'image/png'})}
const b64=t=>{let s='';for(const c of utf8(t))s+=String.fromCharCode(c);return btoa(s)},unb64=t=>new TextDecoder().decode(Uint8Array.from(atob(t),c=>c.charCodeAt(0)));
function pngBlob({recipe=true,message=true}={}){return new Promise((res,rej)=>{const k=Math.max(2,1400/W),c=document.createElement('canvas'),Wp=Math.round(W*k),Hp=Math.round(H*k),sec=message&&S.secret?fitMsg(S.secret):'',d0=window.UW_DRAFT;
 const info=recipe?recipeNow({message}):sec?{m:S.secret}:null;
 c.width=Wp;c.height=Hp+(sec?stripH(Wp):0);const x=c.getContext('2d');SFULL=true;window.UW_DRAFT=0;try{draw(x,W,H,k)}finally{SFULL=false;window.UW_DRAFT=d0}x.setTransform(1,0,0,1,0,0);if(sec)drawStrip(x,Wp,Hp,sec);
 c.toBlob(b=>{if(!b)return rej(new Error('png'));info?addText(b,'GlyphLoom',b64(JSON.stringify(info))).then(res,rej):res(b)},'image/png')})}
const ZW=['​','‌'];
function exportText(){const t=asText();if(!S.secret)return t;const m=utf8(S.secret);let z='⁠';for(const x of m)for(let i=7;i>=0;i--)z+=ZW[(x>>i)&1];return t+z+'⁠'}
function fromText(t){const m=t.match(/⁠([​‌]+)⁠/);if(!m||m[1].length%8)return null;const b=new Uint8Array(m[1].length/8);for(let i=0;i<m[1].length;i++)if(m[1][i]===ZW[1])b[i>>3]|=1<<(7-(i&7));try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(e){return null}}
async function pngRecipe(file){const a=new Uint8Array(await file.arrayBuffer());if(a[1]!==80||a[2]!==78||a[3]!==71)return{why:'type'};let o=8;const dv=new DataView(a.buffer);
 while(o+12<=a.length){const len=dv.getUint32(o),type=String.fromCharCode(...a.subarray(o+4,o+8));if(type==='tEXt'){const d=a.subarray(o+8,o+8+len),z=d.indexOf(0);if(new TextDecoder().decode(d.subarray(0,z))==='GlyphLoom'){try{if(crc32(a.subarray(o+4,o+8+len))!==dv.getUint32(o+8+len))return{why:'damaged'};return{j:JSON.parse(unb64(new TextDecoder().decode(d.subarray(z+1))))}}catch(e){return{why:'damaged'}}}}if(type==='IEND')break;o+=12+len}return{}}
const fromPngChunk=async f=>(await pngRecipe(f)).j||null;
function fromPixels(img){const sc=Math.min(1,1600/img.width),w=Math.round(img.width*sc),h=Math.round(img.height*sc),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,w,h);
 const d=x.getImageData(0,0,w,h).data,L=new Float32Array(w*h);for(let i=0;i<w*h;i++)L[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;
 const dark=i=>L[i]<110,light=i=>L[i]>150;const groups=[],open=[];
 for(let X=0;X<w;X++){const runs=[];let st=-1;for(let Y=0;Y<=h;Y++){const dk=Y<h&&dark(Y*w+X);if(dk&&st<0)st=Y;if(!dk&&st>=0){if(Y-st>=10)runs.push([st,Y-1]);st=-1}}
  for(const [t,b] of runs){const tol=Math.max(2,(b-t)*.04);let g=open.find(g=>g.x1===X-1&&Math.abs(g.t-t)<=tol&&Math.abs(g.b-b)<=tol);if(g){g.x1=X}else{g={x0:X,x1:X,t,b};open.push(g);groups.push(g)}}
  for(let i=open.length-1;i>=0;i--)if(open[i].x1<X-1)open.splice(i,1)}
 const bars=groups.filter(g=>{const Lh=g.b-g.t+1,wd=g.x1-g.x0+1;return wd>=Lh/4*.55&&wd<=Lh/4*1.6&&g.t>1&&g.b<h-2&&light((g.t-2)*w+((g.x0+g.x1)>>1))&&light((g.b+2)*w+((g.x0+g.x1)>>1))});
 for(const a of bars){const Lh=a.b-a.t+1,cell=Lh/SC.R,exp=a.x0+(SC.C-2)*cell;
  for(const b of bars){if(b===a||Math.abs(b.t-a.t)>Lh*.08||Math.abs(b.b-a.b)>Lh*.08||Math.abs(b.x0-exp)>cell*3)continue;
   const cw=(b.x1-a.x0+1)/SC.C,ch=((a.b-a.t)+(b.b-b.t)+2)/2/SC.R,top=(a.t+b.t)/2;
   const samp=(c,r)=>{const cx=a.x0+(c+.5)*cw,cy=top+(r+.5)*ch;let s=0,n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=Math.round(cx+dx*cw*.2),Y=Math.round(cy+dy*ch*.2);if(X>=0&&Y>=0&&X<w&&Y<h){s+=L[Y*w+X];n++}}return s/n};
   let dk=0,lt=0;for(let r=0;r<SC.R;r++){dk+=samp(0,r)+samp(SC.C-1,r);lt+=samp(2,r)+samp(SC.C-3,r)}const th=(dk+lt)/(4*SC.R);
   const bits=[];for(let r=0;r<SC.R;r++)for(let c=3;c<SC.C-3;c++)bits.push(samp(c,r)<th?1:0);const m=unpackBits(bits);if(m!==null)return m}}
 return null}
const fname=ext=>`unwritten-${S.seed}.${ext}`;

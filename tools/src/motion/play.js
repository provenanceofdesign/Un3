/* ===== Playing lightly (audit 12-27). See play_rp.py. ===== */
const uwPlay=(()=>{const FLOOR=1.5,BUDGET=30;let ms=0,t0=0,js=0,kk=0,ks='',lk='',lg=null,sk='',sc=null,sv=null;
 const api={mv:false,on:()=>!!(api.mv||S.drift&&!recBusy),
  /* everything the picture is made from, apart from the clock */
  key:()=>JSON.stringify(S)+JSON.stringify(PAL[S.palette]||0)+[W,H,dpr,T,PH,curFont],
  layout(key){if(key!==lk||!lg){lg=compute(W,H,T);lk=key}return lg},
  /* Flow and Diagram stand still under what moves */
  stands:()=>S.kind==='flow'||S.kind==='diagram',
  keep(key){if(!sc)sc=document.createElement('canvas');if(sc.width!==cv.width||sc.height!==cv.height){sc.width=cv.width;sc.height=cv.height}
   const q=sc.getContext('2d');q.globalCompositeOperation='copy';q.drawImage(cv,0,0);sk=key;sv=[SIGF,SIGD]},
  still(key){if(!api.stands()||key!==sk||!sc)return false;[SIGF,SIGD]=sv;cx.save();cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1;cx.globalCompositeOperation='copy';cx.drawImage(sc,0,0);cx.restore();return true},
  drop(){lk=sk='';lg=sv=null;if(sc)sc.width=sc.height=0;sc=null;ms=t0=0;ks=''},
  /* sharpness: chosen for this piece, then only ever lowered, so it never pumps */
  k(pp){const s=[S.kind,S.preset,S.seed,W,H,dpr].join();if(s!==ks){ks=s;kk=dpr}if(pp){const f=Math.floor(Math.sqrt(BUDGET/(pp*W*H))*4)/4;kk=Math.min(kk,Math.max(Math.min(FLOOR,dpr),f))}return kk},
  /* what a picture really takes: the drawing, and what the browser still does with it before it can come back (the first time this is
     asked after a picture). The next one waits until half as long again has passed. */
  rest(){if(t0){const d=Math.max(js,performance.now()-t0-17);ms=ms?ms*.7+d*.3:d;t0=0}return Math.min(400,ms*1.5)},
  frame(f){t0=performance.now();try{f()}finally{js=performance.now()-t0}}};
 try{document.fonts.addEventListener('loadingdone',()=>api.drop())}catch(_){}
 window.uwPlay=api;return api})();

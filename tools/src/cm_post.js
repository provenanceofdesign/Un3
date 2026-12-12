/* Treatment Opacity + Transparent background, applied after any medium draws (export alpha; checkerboard is CSS, preview only) */
(()=>{if(!KEEP.includes('rver'))KEEP.push('rver');DV.rver=RVER;if(!S.rver)S.rver=(+S.pwCon?'legacy':RVER);
 const c2a=(ctx,w,h,bg)=>{const b=cmRgbOf(bg),im=ctx.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){let a=0;for(let k=0;k<3;k++){const c=d[i+k],q=b[k];const t=c>q?(c-q)/(255-q||1):c<q?(q-c)/(q||1):0;if(t>a)a=t}a=Math.min(1,a)*(d[i+3]/255);if(a<=.04){d[i+3]=0;continue}for(let k=0;k<3;k++)d[i+k]=Math.max(0,Math.min(255,Math.round((d[i+k]-b[k])/a+b[k])));d[i+3]=Math.round(a*255)}ctx.putImageData(im,0,0)};
 const _d=draw;draw=function(ctx,W,H,k){const r=_d.apply(this,arguments);try{const p=PALE();if(!p)return r;const w=Math.round(W*(k||1)),h=Math.round(H*(k||1)),op=S.cOpa==null?1:+S.cOpa;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  if(op<1){ctx.globalAlpha=1-op;ctx.fillStyle=p.bg;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1}if(S.cBg==='clear')c2a(ctx,w,h,p.bg);ctx.restore()}catch(e){console.warn(e)}return r};
})();

/* Burst starting points (Rin 12-12; spec type-burst.md Revision 12-12): configuration only, reproducible with visible controls. The four symbol-burst presets are retired as starting points; saved pieces made with them still render as before. */
(()=>{for(const k of ['burst0','burst1','burst2','burst3'])delete PRESETS[k];
 const D={kind:'burst',bxShape:['dot'],bxMix:'shuffled',bxApp:'solid',bxCell:1,bxAsp:0,bxMod:'size',bxForm:'none',bxComb:'brightest',bxAng:0,bxRc:'each',bxSpokes:'off',bxOri:'upright',bxEmpty:0,bxBal:1,bxPl:1,bxPlOff:.3,bxPlAng:30};
 const P={
  bx0:{n:'Sunburst',palette:'ember',bloom:.6,bxPat:'rays',bxP:{rays:{rays:16,sharp:2,falloff:.55}},bxSrc:[[.38,.6,1.1,1]],bxScr:'staggered',bxDen:72,bxLo:0,bxHi:1.15,bxBal:.8},
  bx1:{n:'Newsprint',palette:'news',mono:true,bxPat:'cloud',bxP:{cloud:{scale:.55,seed:11}},bxScr:'square',bxAng:45,bxDen:68,bxLo:0,bxHi:1.1},
  bx2:{n:'Op ripple',palette:'paper',mono:true,bxPat:'rings',bxP:{rings:{spacing:.055}},bxSrc:[[.5,.5,1,1]],bxScr:'square',bxDen:50,bxShape:['square'],bxLo:0,bxHi:1.35},
  bx3:{n:'Interference',palette:'klein',bxPat:'rings',bxP:{rings:{spacing:.045}},bxSrc:[[.28,.3,1,1],[.74,.36,1,1],[.48,.62,1,1]],bxComb:'interfere',bxScr:'staggered',bxDen:82,bxLo:0,bxHi:1.1},
  bx4:{n:'Engraving',palette:'drafting',mono:true,bxPat:'spiral',bxP:{spiral:{spacing:.11,arms:1}},bxSrc:[[.46,.4,1,1]],bxScr:'square',bxDen:64,bxCell:1.1,bxShape:['line'],bxOri:'tangential',bxMod:'weight',bxLo:0,bxHi:1.3},
  bx5:{n:'Pop',palette:'bauhaus',cmBurst:{by:'region'},bxPat:'cloud',bxP:{cloud:{scale:.45,seed:21}},bxScr:'staggered',bxDen:24,bxLo:.15,bxHi:1.15},
  bx6:{n:'Firework',palette:'ember',bloom:1,cmBurst:{by:'source'},bxPat:'rays',bxP:{rays:{rays:26,sharp:8,rayvar:.5,curve:.8,ring:.35,ringr:.85,falloff:1}},bxSrc:[[.3,.3,.26,1],[.72,.26,.2,.9],[.6,.58,.13,.8]],bxScr:'staggered',bxDen:150,bxLo:0,bxHi:1.2,bxBal:.45,bxEmpty:.05},
  bx7:{n:'Nebula',palette:'ultra',bloom:1.2,bxPat:'cloud',bxP:{cloud:{scale:.8,seed:5}},bxScr:'scattered',bxDen:150,bxMod:'density',bxLo:0,bxHi:.9,bxRng:{density:{lo:0,hi:1}},bxCell:.8,bxBal:1.3},
  bx8:{n:'Dusk',palette:'paper',mono:true,bxPat:'gradient',bxP:{gradient:{direction:90}},bxScr:'square',bxDen:40,bxLo:0,bxHi:1,bxEmpty:.3,bxBal:1.5},
  bx9:{n:'Telegram',palette:'news',bxPat:'waves',bxP:{waves:{direction:-15,wavelength:.22,warp:1.2}},bxScr:'staggered',bxDen:46,bxShape:['letter'],bxChars:'UNWRITTEN',bxLo:.1,bxHi:1.1},
  bx10:{n:'Misprint',palette:'process',bxPat:'cloud',bxP:{cloud:{scale:.5,seed:31}},bxScr:'square',bxAng:15,bxDen:40,bxLo:0,bxHi:1.05,bxPl:3,bxPlAng:60,bxPlOff:.3}};
 /* Plates are deferred (Rin 12-12): Misprint depends on them, so it is held back, not deleted. The engine still renders saved plate pieces. */
 const HELD=['bx10'];
 for(const k in P){const q={...D,...P[k]},md=q.bxMod||'size';if(!(q.bxRng&&q.bxRng[md])&&(md==='size'||md==='weight'))q.bxRng={...(q.bxRng||{}),[md]:{lo:q.bxLo==null?0:q.bxLo,hi:q.bxHi==null?1.1:q.bxHi}};delete q.bxLo;delete q.bxHi;if(HELD.includes(k)){(window.UW_HELD=window.UW_HELD||{})[k]=q;delete PRESETS[k];continue}PRESETS[k]=q}
})();

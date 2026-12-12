/* Formula starting points: configuration only (Rin: every starting point reproducible with visible controls) */
(()=>{const P={
 formula0:{n:'Harmonograph',palette:'paper',fmSys:'lissajous',fmP:{lissajous:{a:'3',b:'2+π/300',ph:'π/2',A:'1',fx:'sin',fy:'sin'}},fmD:{lissajous:{turns:16,start:0}},fmM:{curve:{rep:'line',w:.7,taper:0,res:'smooth',var:0}},fmCopies:1},
 formula1:{n:'Toy wheel',palette:'bauhaus',pwBase:'bauhaus',pwCon:0,fmSys:'spiro',fmP:{spiro:{R:'13',r:'8',d:'5'}},fmD:{spiro:{len:1,start:0}},fmM:{curve:{rep:'line',w:1.2,taper:0,res:'smooth',var:0}},fmCopies:5,fmTurn:4.5,fmShrink:.1},
 formula2:{n:'Epicycles',palette:'tide',fmSys:'fourier',fmP:{fourier:{A1:'1',f1:'1',A2:'0.55',f2:'6',A3:'0.3',f3:'-14',A4:'0',f4:'1'}},fmD:{fourier:{len:1,start:0}},fmM:{curve:{rep:'ribbon',w:2,taper:.6,res:'smooth',var:0}},fmCopies:1},
 formula3:{n:'Stained glass',palette:'bauhaus',fmSys:'voronoi',fmP:{voronoi:{n:'40',q:'2',L:'3',pl:'random'}},fmM:{cells:{rep:'filled',bw:4,inset:0}}},
 formula4:{n:'Chaos garden',palette:'neon',fmSys:'clifford',fmP:{clifford:{a:'-1.4',b:'1.6',c:'1.0',d:'0.7',n:'600000',f1:'sin',f2:'cos'}},fmM:{points:{rep:'haze',size:1,exp:.7,frac:1}},fmCopies:1},
 formula5:{n:'Ripple tank',palette:'tide',fmSys:'interference',fmP:{interference:{n:'3',lam:'1/16',ph:'0',R:'1/4',g:'sin'}},fmM:{field:{rep:'bands',bands:6,cell:1}}},
 formula6:{n:'Mosaic floor',palette:'tide',fmSys:'interference',fmP:{interference:{n:'5',lam:'1/10',ph:'0',R:'1/5',g:'sin'}},fmM:{field:{rep:'bands',bands:4,cell:1}}},
 formula7:{n:'Rosette',palette:'bleach',fmSys:'polar',fmP:{polar:{k:'5',c:'0',f:'cos'}},fmD:{polar:{len:1,start:0}},fmM:{curve:{rep:'line',w:.6,taper:0,res:'smooth',var:0}},fmCopies:14,fmTurn:1.5,fmShrink:.035},
 formula8:{n:'Microcosm',palette:'tide',fmSys:'julia',fmP:{julia:{p:'2',cr:'-0.8',ci:'0.156',n:'150',z:'1'}},fmM:{field:{rep:'bands',bands:6,cell:1}}}};
 /* gallery order, most inviting first (Rin 12-12 1:32 PM); keys stay formula0..8 */
 const ORD=['formula3','formula4','formula2','formula8','formula5','formula1','formula7','formula6','formula0'];for(const k of ORD)PRESETS[k]={kind:'formula',...P[k]};
})();

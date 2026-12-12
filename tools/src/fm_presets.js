/* Formula starting points: configuration only (Rin: every starting point reproducible with visible controls) */
(()=>{const P={
 formula0:{n:'Harmonograph',palette:'paper',fmSys:'lissajous',fmP:{lissajous:{a:'3',b:'2+π/300',ph:'π/2',A:'1',fx:'sin',fy:'sin'}},fmD:{lissajous:{turns:16,start:0}},fmM:{curve:{rep:'line',w:.7,taper:0,res:'smooth',var:0}},fmCopies:1},
 formula1:{n:'Toy wheel',palette:'pastel',fmSys:'spiro',fmP:{spiro:{R:'7',r:'4',d:'3'}},fmD:{spiro:{len:1,start:0}},fmM:{curve:{rep:'line',w:1.6,taper:0,res:'smooth',var:0}},fmCopies:3,fmTurn:0,fmShrink:.18},
 formula2:{n:'Epicycles',palette:'tide',fmSys:'fourier',fmP:{fourier:{A1:'1',f1:'1',A2:'1/2',f2:'-3',A3:'1/3',f3:'5',A4:'1/5',f4:'-7'}},fmD:{fourier:{len:1,start:0}},fmM:{curve:{rep:'ribbon',w:1.2,taper:.6,res:'smooth',var:0}},fmCopies:1},
 formula3:{n:'Stained glass',palette:'bauhaus',fmSys:'voronoi',fmP:{voronoi:{n:'40',q:'2',L:'3',pl:'random'}},fmM:{cells:{rep:'filled',bw:4,inset:0}}},
 formula4:{n:'Chaos garden',palette:'neon',fmSys:'clifford',fmP:{clifford:{a:'-1.7',b:'1.3',c:'-0.1',d:'-1.21',n:'600000',f1:'sin',f2:'cos'}},fmM:{points:{rep:'haze',size:1,exp:.7,frac:1}},fmCopies:1},
 formula5:{n:'Ripple tank',palette:'tide',fmSys:'interference',fmP:{interference:{n:'3',lam:'1/16',ph:'0',R:'1/4',g:'sin'}},fmM:{field:{rep:'bands',bands:6,cell:1}}}};
 for(const k in P)PRESETS[k]={kind:'formula',...P[k]};
})();

# Diagram first open (12-14, [Medium] Diagram under Rin's originality policy): the first time Diagram is picked with no stored Diagram
# working state, its arrangement starts from Switchboard's values instead of Lanes. Saved pieces and stored working state are untouched;
# palette set to blueprint as Switchboard (Diagram thread's request); other look values carry over as usual.
_a="T=0;if(!tmLoad(k))lookSet(LK)},null,'kind');"
assert src.count(_a)==1,src.count(_a)
src=src.replace(_a,"T=0;if(!tmLoad(k)){lookSet(LK);if(k==='diagram')Object.assign(S,{dgLay:'network',dgNodes:16,dgN:26,dgDir:'mixed',dgNode:'labels',dgArr:'straight',dgHead:'open',dgHatch:'none',dgGuide:2,dgDim:'none',palette:'blueprint'});if(k==='flow'&&PRESETS.flow3){const sd=S.seed;presetApply('flow3');S.preset='flow3';S.seed=sd}}},null,'kind');",1)
# Flow (Rin picked option A, 12-14 12:55 PM): with no remembered Flow working state, choosing Flow applies Drain (flow3) like its card; remembered state is restored as before. DV untouched.

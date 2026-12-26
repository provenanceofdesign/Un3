/* Groups in the picker for Glyphs and Score (Rin 12-26 20:52 UTC, section 5): kept by Rin 12-26 21:42 UTC, with Solitary renamed Focal and no further navigation. One scrolling gallery as before, with a quiet heading before each group.
   Named by what can be seen. An original stands first among its close relatives. Only the order in the gallery changes: every id, setting and saved piece stays. To take it out, remove this file from svb.py and picks_rp.py's line. */
window.UW_GROUPS={
 glyphs:[
  ['Focal',['orbit','bloom','haiku','moonlit','palimpsest','sigil','standing','runestone']],
  ['Landscapes',['deep','biolum','desert','sirocco','caravan','rain','stepping']],
  ['Textures',['babel','static','neon','seoul','veil','woven']],
  ['Typography',['scripture','tongues','scrolls','hymn','broadside','illumined','diary','marble','procession','market']],
  ['Structures',['gate','theatre','atlas','arcade','switchboard']],
  ['Scattered',['soup','spill','storm']]],
 score:[
  ['One large mark',['score13','score38','score12','score23','score24','score11','score15','score14']],
  ['Written music',['score2','score0','score3','score4','score7','score9','score5','score17','score22','score25']],
  ['Gestures',['score1','score10','score37','score33']],
  ['Grids',['score8','score16','score19','score31','score35']],
  ['Bars',['score20','score18','score34','score21','score30']],
  ['Circles',['score28','score26','score27','score32','score39','score29']],
  ['Scattered',['score6','score36']]]};
window.stHeads=el=>{if(!el||!el.children.length)return;
 if(!el.querySelector('.stHd'))for(const kd in UW_GROUPS)for(const [n,L] of UW_GROUPS[kd]){const h=document.createElement('h4');h.className='stHd';h.textContent=n;h.dataset.kd=kd;el.append(h);for(const k of L){const b=el.querySelector(`.chip[data-k="${k}"]`);if(b)el.append(b)}}
 for(const h of el.querySelectorAll('.stHd'))h.hidden=h.dataset.kd!==(S.kind||'glyphs')};

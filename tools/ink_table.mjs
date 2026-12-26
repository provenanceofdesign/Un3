// Writes tools/src/ink.js: how much ink every Glyphs character uses in every artwork font, measured once.
// Un3 used to measure this on each device. Devices draw letters slightly differently, so letters of nearly equal weight
// could trade places and the same seed could show another letter. Run again only when a character or a bundled font changes:
//   python3 tools/make.py && node tools/ink_table.mjs && python3 tools/make.py
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, BUILD, launch, open } from '../tests/helpers.mjs';
const html = fs.readFileSync(path.join(BUILD, 'test.html'), 'utf8').replace('const GL={};let ready=false;', 'const GL={};let ready=false;window.__ink={GL,TYPES,stackOf,all:()=>ALLCH(),prep:k=>prepareGlyphs(k)};');
if (!html.includes('window.__ink=')) throw new Error('the glyph metrics moved: update tools/ink_table.mjs');
const srv = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html); }); await new Promise(r => srv.listen(0, '127.0.0.1', r));
const br = await launch(), page = await open(await br.newContext(), 'http://127.0.0.1:' + srv.address().port, 'test.html');
const t = await page.evaluate(async () => {
  const I = window.__ink, ch = I.all(), o = {}, m = document.createElement('canvas').getContext('2d'), n3 = n => Math.max(0, Math.min(46655, Math.round(n))).toString(36).padStart(3, '0');
  for (const k of Object.keys(I.TYPES)) {
    await I.prep(k); m.font = '1000px ' + I.stackOf(k);
    // ink in millionths, then width, height and centre in thousandths of the font size (the centre can be negative, so 10000 is added), measured large so that small-size rounding does not matter
    o[k] = ch.map(c => { const g = I.GL[c], q = m.measureText(c), L = q.actualBoundingBoxLeft, R = q.actualBoundingBoxRight, A = q.actualBoundingBoxAscent, D = q.actualBoundingBoxDescent; return (g.tofu || g.cov <= .004 ? 0 : Math.round(g.cov * 1e6)).toString(36).padStart(4, '0') + n3(R + L) + n3(A + D) + n3((R - L) / 2 + 10000) + n3((D - A) / 2 + 10000); });
  }
  const O = {}; for (const k in o) O[k] = o[k].map((v, i) => k !== 'clean' && v === o.clean[i] ? '.' : v).join('');
  return { ch: ch.join(''), o: O };
});
await br.close(); srv.close();
if ([...t.ch].length * 16 !== t.o.clean.length) throw new Error('table does not line up');
fs.writeFileSync(path.join(ROOT, 'tools/src/ink.js'), `/* Made by tools/ink_table.mjs, do not edit. INK(font).get(character) = {ink (0 = not drawable), w, h, cx, cy}, sizes as a share of the font size */
const INK=(()=>{const C=Array.from(${JSON.stringify(t.ch)}),T=${JSON.stringify(t.o)},M={};
 const read=(t,base)=>{const m=new Map();let p=0;for(const c of C){if(t[p]==='.'){m.set(c,base.get(c));p++;continue}const v=i=>parseInt(t.substr(p+1+i*3,3),36);m.set(c,{ink:parseInt(t.substr(p,4),36),w:v(1)/1e3,h:v(2)/1e3,cx:v(3)/1e3-10,cy:v(4)/1e3-10});p+=16}return m};
 return k=>M[k]||(M[k]=k!=='clean'&&T[k]?read(T[k],INK('clean')):read(T.clean))})();
`);
console.log('wrote tools/src/ink.js:', [...t.ch].length, 'characters,', Object.keys(t.o).length, 'fonts');

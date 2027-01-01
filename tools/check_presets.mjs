// Starting points are configuration: every starting point must rebuild from its visible controls.
// Run: node check_presets.mjs [path/to/index.html]   (needs Google Chrome or Chromium)
import {spawn} from 'child_process';import fs from 'fs';import path from 'path';import url from 'url';
const here=path.dirname(url.fileURLToPath(import.meta.url));const file=path.resolve(process.argv[2]||path.join(here,'..','index.html'));
const bins=['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium','/opt/pw-browsers/chromium'].filter(b=>fs.existsSync(b));
if(!bins.length){console.log('check_presets: no Chrome found, skipped');process.exit(0)}
const port=9300+Math.floor(Math.random()*500);
const ch=spawn(bins[0],['--headless=new','--no-sandbox','--disable-gpu','--window-size=1280,900',`--remote-debugging-port=${port}`,'--user-data-dir=/tmp/uwpre'+Date.now(),'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let t;/* a busy CI machine can take over 15 s to start Chrome */for(let i=0;i<240&&!t;i++){try{t=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page')}catch(e){}if(!t)await sleep(250)}
if(!t){console.log('check_presets: Chrome did not start within 60 s');ch.kill();process.exit(1)}const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pend={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id]){pend[m.id](m.result);delete pend[m.id]}};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
await send('Page.enable');/* without it the next line does nothing */await send('Page.addScriptToEvaluateOnNewDocument',{source:'window.UW_PLAIN=true;window.UW_ARQ=.5;localStorage.clear();sessionStorage.setItem("uw-splash","1")'});
await send('Page.navigate',{url:url.pathToFileURL(file).href+'?nosplash'});
const ev=async x=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true})).result;
for(let i=0;i<60;i++){await sleep(500);const r=await ev('typeof window.__presetAudit==="function"&&document.readyState==="complete"');if(r.value)break}await sleep(1500);
const r=await ev('window.__presetAudit().then(r=>r,e=>"ERR "+e.message+e.stack)');const ft=await ev('(window.__fmTests?window.__fmTests():Promise.resolve([])).then(r=>r,e=>[{name:"fmTests",ok:false,why:e.message}])');if(typeof r.value==='string'){console.log(r.value);process.exit(1)}ch.kill();
if(!r.value){console.log('check_presets: audit failed to run',JSON.stringify(r).slice(0,400));process.exit(1)}
const bad=r.value.filter(x=>!x.ok);for(const x of r.value)console.log((x.ok?'ok   ':'FAIL ')+x.kind.padEnd(9)+x.name.padEnd(18)+` config ${x.config?'✓':'✗'}  scene ${x.scene==='n/a'?'–':x.scene?'✓':'✗'}  image ${x.image?'✓':'✗ ('+x.pixels+' px)'}`+(x.keys.length?'\n      '+x.keys.join('\n      '):''));
console.log(bad.length?`check_presets: ${bad.length} of ${r.value.length} starting points are not reproducible from controls`:`check_presets: all ${r.value.length} starting points reproducible`);const fb=(ft.value||[]).filter(x=>!x.ok);for(const x of ft.value||[])console.log((x.ok?'ok   ':'FAIL ')+'test     '+x.name+(x.why?'  ('+x.why+')':''));console.log(fb.length?`check_presets: ${fb.length} renderer tests failed`:`check_presets: all ${(ft.value||[]).length} renderer tests pass`);process.exit(bad.length||fb.length?1:0);

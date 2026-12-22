# v129: Export file. The page used to save only through the download service of a Claude artifact, so the web and native apps saved nothing.
# That service is still used where it exists. Everywhere else the browser downloads the file. The person hears how it ended (st_studio.js).
RP("async function saveFile(name,data){try{await dl.save({filename:name,data});toast('Saved')}catch(e){toast(e&&e.code==='declined'?'Save cancelled':'Saving is unavailable here')}}",
   "const saveSaid=ok=>dispatchEvent(new CustomEvent('uw:exported',{detail:{ok}}));\n"
   "async function saveFile(name,data){try{if(dl)await dl.save({filename:name,data});else{const a=document.createElement('a'),u=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:'text/plain;charset=utf-8'}));a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}saveSaid(true)}catch(e){if(!(e&&e.code==='declined')){console.warn('export',e);saveSaid(false)}}}")
RP("$('savePng').onclick=async()=>{saveFile(fname('png'),await pngBlob())};",
   "$('savePng').onclick=async()=>{let b;try{b=await pngBlob()}catch(e){console.warn('export',e);return saveSaid(false)}await saveFile(fname('png'),b)};")

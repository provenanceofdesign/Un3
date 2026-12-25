"""Build the Contours and Flow lab page: the app's own test build (every engine function as shipped) + the lab's drawing experiments + the lab's screen.
Run python3 tools/make.py first. Usage: python3 labs/contours-flow/make.py [out.html]"""
import os,sys
D=os.path.dirname(os.path.abspath(__file__));R=lambda f:open(os.path.join(D,f)).read()
s=open(os.path.join(D,'..','..','build','test.html')).read()
a="window.__T={get S()";assert s.count(a)==1
s=s.replace(a,R('engine.js')+"\nwindow.LAB=LAB;"+a)
if os.path.exists(os.path.join(D,'screen.js')):
    i=s.rindex('</body>');s=s[:i]+'<style>'+R('screen.css')+'</style>\n<script>'+R('screen.js')+'</script>\n'+s[i:]
# the lab keeps nothing: it can never read or write saved work, even when it shares an address with the app
i=s.index('<head>')+6
s=s[:i]+'<script>(()=>{const m=new Map();const L={getItem:k=>m.has(String(k))?m.get(String(k)):null,setItem:(k,v)=>{m.set(String(k),String(v))},removeItem:k=>{m.delete(String(k))},clear:()=>m.clear(),key:i=>[...m.keys()][i]??null,get length(){return m.size}};try{Object.defineProperty(window,"localStorage",{value:L,configurable:true})}catch(_){}try{Object.defineProperty(window,"indexedDB",{value:undefined,configurable:true})}catch(_){}})()</script>'+s[i:]
# a page of its own: its own name, no app manifest, no service worker, and a first word while the engine loads
import re
s=s.replace('<title>Un³</title>','<title>Contours and Flow lab</title><meta name="claude:search" content="A playable drawing lab for generative art. Pick a flowing current or a landscape, drag whirls, rocks, hills and water directly on the picture, and redraw the same composition as lines, dots, brush strokes, woven cloth, engraving, wood grain and more.">',1)
s=re.sub(r'<link rel="manifest"[^>]*>','',s,count=1)
s,n=re.subn(r'<script>if\("serviceWorker" in navigator.*?</script>','',s,count=1);assert n==1
s=s.replace('<body>','<body><div id="labwait" style="position:fixed;inset:0;z-index:99999;background:#e6e4de;color:#161513;display:grid;place-items:center;font:600 17px system-ui,sans-serif">Getting the drawing engine ready</div>',1)
out=sys.argv[1] if len(sys.argv)>1 else os.path.join(D,'..','..','build','lab.html')
open(out,'w').write(s);print('wrote',out,len(s))

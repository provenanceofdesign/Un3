"""Build-time font coverage check (Rin's rule: artwork never uses system fonts).
Fails if any character a medium can draw is missing from the bundled fonts."""
import re,base64,io,json,subprocess,sys
from fontTools.ttLib import TTFont
src=sys.argv[1] if len(sys.argv)>1 else '../index.html'
s=open(src,encoding='utf8').read()
css=s[s.find('<style id="uwFonts">'):s.find('</style>',s.find('<style id="uwFonts">'))]
cm={}
for fam,b in re.findall(r"font-family:'?([^';]+)'?;[^}]*?base64,([A-Za-z0-9+/=]+)",css):
    cm.setdefault(fam,set()).update(TTFont(io.BytesIO(base64.b64decode(b))).getBestCmap().keys())
def grab(start):
    i=s.find(start);j=s.find('{',i);d=0
    for k in range(j,len(s)):
        if s[k]=='{':d+=1
        elif s[k]=='}':
            d-=1
            if not d:return s[j:k+1]
sm=s[s.find("const SMUFL_T="):s.find("const SM=")]+"const SM=n=>SMUFL[n]||'';"
js=sm+"const SETS=%s;const FONTS=%s;const MUS=%s;const NOTEG=%s;console.log(JSON.stringify({sets:Object.fromEntries(Object.entries(SETS).map(([k,v])=>[k,v.c+(v.g||'')])),fonts:FONTS,mus:Object.values(MUS).join('')+Object.values(NOTEG).filter(x=>x!=='pair').join('')}))"%(grab('const SETS='),s[s.find('const FONTS=')+12:s.find(';',s.find('const FONTS='))],grab('const MUS='),grab('const NOTEG='))
E=json.loads(subprocess.run(['node','-e',js],capture_output=True,text=True,check=True).stdout)
clean=set().union(*[cm.get(f,set()) for f in E['fonts']])
bad=[]
for k,ch in E['sets'].items():
    m=sorted({c for c in ch if not c.isspace() and ord(c) not in clean})
    if m:bad.append(f"{k}: {''.join(m)}")
m=[hex(ord(c)) for c in E['mus'] if ord(c) not in cm.get('Bravura',set())]
if not E['mus']:bad.append('score glyph table empty')
if m:bad.append('Bravura: '+' '.join(m))
if bad:print('FONT COVERAGE FAILED\n'+'\n'.join(bad));sys.exit(1)
print('font coverage ok:',len(cm),'bundled families')

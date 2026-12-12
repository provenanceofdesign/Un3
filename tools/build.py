# Builds the home-screen app copy from ../index.html. Run: python3 build.py
import pathlib
import subprocess,sys
if subprocess.run([sys.executable,str(pathlib.Path(__file__).with_name("check_fonts.py")),str(pathlib.Path(__file__).resolve().parent.parent/"index.html")]).returncode:sys.exit("build stopped: bundled fonts are missing characters")
here=pathlib.Path(__file__).parent;src=(here.parent/'index.html').read_text()
head='''<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Unwritten."><meta name="theme-color" content="#000000">'''
sw='<script>if("serviceWorker" in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}))</script>'
src=src.replace('<link rel="artifact-thumbnail" href="thumb.jpg">',head,1)
assert head in src
i=src.rindex('</body>');src=src[:i]+sw+src[i:]
(here/'index.html').write_text(src);print('built',len(src))
# Starting points are configuration (Rin 12-11): every starting point must rebuild from its visible controls
import shutil
if shutil.which('node'):
    if subprocess.run(['node',str(here/'check_presets.mjs'),str(here.parent/'index.html')]).returncode:sys.exit('build stopped: a starting point uses values no control can reach')
else:print('check_presets skipped: node not installed')

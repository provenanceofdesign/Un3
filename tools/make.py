#!/usr/bin/env python3
"""Build Un3 from a clean checkout.

    python3 tools/make.py            build index.html (+ native/web copy, + build/test.html)
    python3 tools/make.py --check    build to build/ only and fail if it differs from the committed index.html
    python3 tools/make.py --dist     also write dist/: only the files a release serves (no tools, tests or lab pages)

Everything the build reads lives under tools/src. Nothing outside the repository is needed.
Needs Python 3.9+ only. The checks in tools/ (fonts, starting points) and tests/ need Node 20+ and Chrome.
"""
import hashlib, os, pathlib, re, shutil, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'tools' / 'src'
OUT = ROOT / 'build'
# What a release serves. Everything else in the repository (tools/, tests/, lab/, native/, docs/) is development material.
RELEASE_FILES = ['index.html', 'manifest.webmanifest', 'sw.js', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'THIRD_PARTY_ASSETS.md']
RELEASE_DIRS = ['licenses']


def sha(p):
    return hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()


def main():
    check = '--check' in sys.argv
    OUT.mkdir(exist_ok=True)
    app = OUT / 'index.html'
    test = OUT / 'test.html'
    env = dict(os.environ, UW_TEST_OUT=str(test), PYTHONDONTWRITEBYTECODE='1')
    r = subprocess.run([sys.executable, 'svb.py', str(app)], cwd=SRC, env=env)
    if r.returncode:
        sys.exit('build failed: a patch in tools/src did not apply (see the assertion above)')
    for i, js in enumerate(re.findall(r'<script(?![^>]*src=)[^>]*>(.*?)</script>', app.read_text('utf8'), re.S)):
        node = subprocess.run(['node', '--check', '--input-type=commonjs', '-'], input=js, text=True, capture_output=True) if shutil.which('node') else None
        if node and node.returncode:
            sys.exit(f'build failed: script {i + 1} in the built page has a syntax error\n' + node.stderr[:600])
    h = sha(app)
    print(f'built build/index.html  {app.stat().st_size} bytes  sha256 {h[:16]}')
    if check:
        if sha(ROOT / 'index.html') != h:
            sys.exit('check failed: index.html is not what tools/src builds. Run python3 tools/make.py and commit the result.')
        nat = ROOT / 'native' / 'web' / 'index.html'
        if nat.exists() and sha(nat) != h:
            sys.exit('check failed: native/web/index.html differs from index.html')
        print('check ok: committed index.html matches the sources')
        return
    shutil.copyfile(app, ROOT / 'index.html')
    shutil.copyfile(app, ROOT / 'native' / 'web' / 'index.html')
    print('wrote index.html and native/web/index.html')
    if '--dist' in sys.argv:
        dist = ROOT / 'dist'
        shutil.rmtree(dist, ignore_errors=True)
        dist.mkdir()
        for f in RELEASE_FILES:
            shutil.copyfile(ROOT / f, dist / f)
        for d in RELEASE_DIRS:
            shutil.copytree(ROOT / d, dist / d)
        (dist / '.nojekyll').write_text('')
        print('wrote dist/ (' + ', '.join(RELEASE_FILES + [d + '/' for d in RELEASE_DIRS]) + ')')


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""Local preview of Un3, rebuilt from tools/src.

    python3 tools/preview.py           build, serve http://localhost:8133/ and open it
    python3 tools/preview.py --lan     also reachable from an iPhone or iPad on the same Wi-Fi
    python3 tools/preview.py --no-open don't open a browser

Reload the page after editing a source file: the app is rebuilt first when anything in tools/src changed.
Builds go to build/ only, so index.html and the native copy are not touched. A build that fails shows its error in the page.
Work saved here belongs to this address only. It is separate from the live app, the review link and the native app.
"""
import http.server, os, pathlib, socket, subprocess, sys, threading, webbrowser

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, BUILD = ROOT / 'tools' / 'src', ROOT / 'build'
PORT = int(os.environ.get('UW_PORT', 8133))
# Only what a release serves, plus the test page. Nothing else in the repository is reachable, also with --lan.
SERVED = {'index.html': BUILD, 'test.html': BUILD, 'manifest.webmanifest': ROOT, 'icon-180.png': ROOT, 'icon-192.png': ROOT, 'icon-512.png': ROOT}
lock, built, error = threading.Lock(), 0.0, ''


def newest():
    return max(p.stat().st_mtime for p in SRC.rglob('*') if p.is_file() and '__pycache__' not in p.parts)


def build():
    """Build if a source changed since the last build. Returns the error text, or '' when the build is good."""
    global built, error
    with lock:
        now = newest()
        if now != built:
            BUILD.mkdir(exist_ok=True)
            env = dict(os.environ, UW_TEST_OUT=str(BUILD / 'test.html'), PYTHONDONTWRITEBYTECODE='1')
            r = subprocess.run([sys.executable, 'svb.py', str(BUILD / 'index.html')], cwd=SRC, env=env, capture_output=True, text=True)
            built, error = now, (r.stderr[-3000:] or 'build failed') if r.returncode else ''
            print('build FAILED\n' + error if error else 'built ' + (SRC / 'VERSION').read_text().strip(), flush=True)
        return error


class Page(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        name = self.path.split('?')[0].lstrip('/') or 'index.html'
        if name not in SERVED:  # sw.js is left out on purpose: an offline copy would hide a fresh build
            return self.send_error(404)
        code, kind = 200, {'html': 'text/html; charset=utf-8', 'png': 'image/png'}.get(name.rsplit('.', 1)[-1], 'application/manifest+json')
        err = build() if name.endswith('.html') else ''
        body = err.encode() if err else (SERVED[name] / name).read_bytes()
        if err:
            code, kind = 500, 'text/plain; charset=utf-8'
        self.send_response(code)
        for k, v in (('Content-Type', kind), ('Content-Length', str(len(body))), ('Cache-Control', 'no-store')):
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *a):
        pass


def main():
    lan = '--lan' in sys.argv
    try:
        srv = http.server.ThreadingHTTPServer(('0.0.0.0' if lan else '127.0.0.1', PORT), Page)
    except OSError:
        sys.exit(f'Port {PORT} is busy. A preview may already be running: http://localhost:{PORT}/  (or set UW_PORT)')
    build()
    print(f'Un3 preview: http://localhost:{PORT}/   (Ctrl+C stops it)', flush=True)
    if lan:
        print(f'On iPhone or iPad, same Wi-Fi: http://{socket.gethostname()}:{PORT}/', flush=True)
    if '--no-open' not in sys.argv:
        webbrowser.open(f'http://localhost:{PORT}/')
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print()


if __name__ == '__main__':
    main()

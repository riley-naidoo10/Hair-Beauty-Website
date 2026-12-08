"""Optional local QA server. Serves public/ with the proposed static security headers."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import argparse

PUBLIC = Path(__file__).resolve().parents[1] / 'public'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--port', type=int, default=4173)
parser.add_argument('--disable-javascript', action='store_true', help='CSP-block scripts for progressive-enhancement QA')
args = parser.parse_args()
headers = []
for line in (PUBLIC / '_headers').read_text().splitlines():
    if line.startswith('  ') and ':' in line:
        key, value = line.strip().split(':', 1)
        if args.disable_javascript and key == 'Content-Security-Policy':
            value = value.replace("script-src 'self'", "script-src 'none'")
        headers.append((key, value.strip()))

class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        for key, value in headers:
            self.send_header(key, value)
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

server = ThreadingHTTPServer(('127.0.0.1', args.port), partial(Handler, directory=str(PUBLIC)))
print(f'Preview: http://127.0.0.1:{args.port}/ (public/ only; JavaScript blocked: {args.disable_javascript})', flush=True)
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
finally:
    server.server_close()

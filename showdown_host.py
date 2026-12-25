"""Read-only LAN display on a fixed short path; controller writes are loopback-only."""
import json
import mimetypes
import re
import socket
import threading
from pathlib import Path
from urllib.parse import urlsplit, unquote

# Fixed short link: `http://<lan-ip>:<port>/d/`. Nothing but the board itself is
# served there, the viewer never gets a controller API, and the controller side
# stays loopback-only (server.py rejects non-loopback writes).
DISPLAY_PATH = '/d/'
DISPLAY_ROOTS = ('d', 'display')
_ASSET_KEYS = frozenset(('file', 'activeFile', 'image', 'mapImage'))
_ASSET_LIST_KEYS = frozenset(('files', 'hdFiles'))
_BAD_PATH = re.compile(r"""[\x00-\x1f"'()\\]""")
_MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
}


def _valid_asset_path(v):
    return (isinstance(v, str) and v.startswith('assets/')
            and '..' not in v.split('/') and not _BAD_PATH.search(v))


def _lan_ips():
    ips = set()
    try:
        for item in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ip = item[4][0]
            if not ip.startswith('127.') and not ip.startswith('169.254.'):
                ips.add(ip)
    except OSError:
        pass
    # Fallback probe that does not send packets: reliably finds the primary LAN IP on macOS/Linux.
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(('10.255.255.255', 1))
            ip = s.getsockname()[0]
            if ip and not ip.startswith('127.') and not ip.startswith('169.254.'):
                ips.add(ip)
    except OSError:
        pass
    return sorted(ips)


class ShowdownHost:
    def __init__(self, root, port):
        self.root, self.port = Path(root).resolve(), port
        self.active, self.snapshot = False, None
        self.lock = threading.Lock()

    def control(self, action, payload):
        with self.lock:
            if action in ('start', 'status'):
                if action == 'status' and not self.active:
                    return {'active': False, 'urls': []}
                ips = _lan_ips()
                if action == 'start':
                    self.active, self.snapshot = True, None
                return {'active': True, 'urls': [f'http://{ip}:{self.port}{DISPLAY_PATH}' for ip in ips]}
            if action == 'stop':
                self.active, self.snapshot = False, None
                return {'ok': True}
            if action == 'publish':
                if not self.active:
                    raise ValueError('Sharing is not active')
                s = payload.get('snapshot')
                rev = s.get('revision') if isinstance(s, dict) else None
                if (not isinstance(s, dict) or s.get('schemaVersion') != 1
                        or type(rev) is not int or not isinstance(s.get('battleId'), str)):
                    raise ValueError('Invalid snapshot')
                # Images must be local assets: disallow URLs/HTML injected as paths.
                def check(value):
                    if isinstance(value, dict):
                        for k, v in value.items():
                            if k in _ASSET_KEYS and v is not None and not _valid_asset_path(v):
                                raise ValueError('Invalid asset path')
                            if k in _ASSET_LIST_KEYS and v is not None:
                                if not isinstance(v, list) or any(not _valid_asset_path(x) for x in v):
                                    raise ValueError('Invalid asset path')
                            check(v)
                    elif isinstance(value, list):
                        for v in value:
                            check(v)
                check(s)
                self.snapshot = s
                return {'ok': True}
            raise ValueError('Unknown action')

    def get(self, request_path):
        parts = unquote(urlsplit(request_path).path).split('/')
        # `/d/` is the link handed out now. `/display/<anything>/` stays valid so
        # a window opened before the shortening keeps refreshing; the old token
        # segment is simply ignored.
        if len(parts) < 2 or parts[1] not in DISPLAY_ROOTS:
            return None
        segments = parts[2:]
        if parts[1] == 'display' and segments:
            segments = segments[1:]
        rest = '/'.join(segments)
        with self.lock:
            if not self.active:
                return None
            if rest == 'state':
                return ('application/json; charset=utf-8', json.dumps(self.snapshot, ensure_ascii=False).encode('utf-8'))
        if not rest:
            rest = 'assets/showdown-viewer.html'
        if not rest.startswith('assets/') or '\\' in rest or '..' in rest.split('/'):
            return None
        file = (self.root / rest).resolve()
        if not file.is_relative_to(self.root / 'assets') or not file.is_file():
            return None
        mime = _MIME_TYPES.get(file.suffix.lower()) or mimetypes.guess_type(file.name)[0] or 'application/octet-stream'
        return (mime, file.read_bytes())

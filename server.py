from http.server import ThreadingHTTPServer as _ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import json, sys, urllib.parse
import importlib, ipaddress, socket, threading
from showdown_host import ShowdownHost
import scribe_client

# Reload the Scribe bridge when scribe_client.py changes, so an updated
# bridge never runs behind a console window that was started days ago.
_bridge_lock = threading.Lock()
_bridge_mtime = None
def bridge():
    global _bridge_mtime
    try:
        mtime = Path(scribe_client.__file__).stat().st_mtime
    except OSError:
        return scribe_client
    with _bridge_lock:
        if _bridge_mtime is None:
            _bridge_mtime = mtime
        elif mtime != _bridge_mtime:
            _bridge_mtime = mtime
            sessions = scribe_client._sessions
            try:
                importlib.reload(scribe_client)
                print("Scribe 桥接已更新（bridge %s）" % getattr(scribe_client, "BRIDGE", "?"), flush=True)
            except Exception as error:  # keep serving with whatever loaded
                print("Scribe 桥接重新加载失败：%r" % error, flush=True)
            # Open LAN sessions survive; their methods resolve the new globals.
            scribe_client._sessions = sessions
    return scribe_client


class ThreadingHTTPServer(_ThreadingHTTPServer):
    # On Windows SO_REUSEADDR lets a second process share a busy port, so a
    # stale server keeps answering. Claim the port exclusively instead.
    allow_reuse_address = sys.platform != "win32"
    def server_bind(self):
        if sys.platform == "win32" and hasattr(socket, "SO_EXCLUSIVEADDRUSE"):
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()

ROOT = Path(sys.executable if getattr(sys, "frozen", False) else __file__).resolve().parent
DIST = ROOT if (ROOT / "data").exists() else ROOT / "dist"

class Handler(SimpleHTTPRequestHandler):
    # Always serve the current UI code while iterating; otherwise the browser
    # can keep an older cached copy of index.html after an update.
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        super().end_headers()
    def translate_path(self, path):
        clean = urllib.parse.urlparse(path).path.lstrip("/")
        if not clean:
            return str(DIST / "index.html") if (DIST / "index.html").exists() else str(ROOT / "index.html")
        # The UI source lives beside the server; compiled assets/data live in dist.
        if clean == "index.html":
            return str(DIST / "index.html") if (DIST / "index.html").exists() else str(ROOT / "index.html")
        resolved = (DIST / urllib.parse.unquote(clean)).resolve()
        if not resolved.is_relative_to(DIST.resolve()):
            return str(DIST / '__forbidden__')
        return str(resolved)
    def do_GET(self):
        # `/d/` is the short second-screen link; `/display/` still serves links
        # handed out before the shortening.
        route = self.path.split('?', 1)[0]
        if route == '/d' or (route.startswith('/display/') and route.count('/') == 2):
            self.send_response(302); self.send_header('Location', route + '/'); self.send_header('Content-Length', '0'); self.end_headers(); return
        if route == '/d/' or self.path.startswith('/d/') or self.path.startswith('/display/'):
            result = self.server.showdown.get(self.path)
            if not result: self.send_error(404); return
            content_type, raw = result
            self.send_response(200); self.send_header('Content-Type',content_type); self.send_header('Content-Length',str(len(raw))); self.send_header('Referrer-Policy','no-referrer'); self.end_headers(); self.wfile.write(raw); return
        if not ipaddress.ip_address(self.client_address[0]).is_loopback:
            self.send_error(403); return
        if self.path.split('?', 1)[0] == "/api/scribe/bridge":
            raw = json.dumps({"bridge": getattr(bridge(), "BRIDGE", 1)}).encode()
            self.send_response(200); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(raw))); self.end_headers(); self.wfile.write(raw); return
        if self.path.startswith("/api/data"):
            payload = {}
            for name in ("monsters", "manifest", "huntdecks"):
                p = DIST / "data" / f"{name}.json"
                payload[name] = json.loads(p.read_text(encoding="utf-8")) if p.exists() else []
            raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            self.send_response(200); self.send_header("Content-Type", "application/json; charset=utf-8"); self.send_header("Content-Length", str(len(raw))); self.end_headers(); self.wfile.write(raw); return
        return super().do_GET()
    def do_POST(self):
        if not ipaddress.ip_address(self.client_address[0]).is_loopback:
            self.send_error(403); return
        origin = self.headers.get('Origin')
        if origin and origin != 'http://' + self.headers.get('Host', ''):
            self.send_error(403); return
        host = urllib.parse.urlsplit('http://' + self.headers.get('Host', '')).hostname or ''
        if host not in ('127.0.0.1','localhost','::1'):
            self.send_error(403); return
        if self.path == '/api/scribe/stream':
            return bridge().stream(self)
        if self.path == '/api/scribe/edit':
            return bridge().edit(self)
        if self.path.startswith('/api/showdown/'):
            try:
                n=int(self.headers.get('Content-Length','0'))
                if n < 0 or n > 2_000_000: self.send_error(413); return
                payload=json.loads(self.rfile.read(n) or b'{}')
                result=self.server.showdown.control(self.path.rsplit('/',1)[-1],payload)
                raw=json.dumps(result).encode()
                self.send_response(200); self.send_header('Content-Type','application/json'); self.send_header('Content-Length',str(len(raw))); self.end_headers(); self.wfile.write(raw)
            except (ValueError,TypeError): self.send_error(400)
            return
        if self.path != "/api/save": self.send_error(404); return
        try:
            n = int(self.headers.get("Content-Length", "0"))
            if n <= 0 or n > 2_000_000: self.send_error(413 if n > 2_000_000 else 400); return
            body = self.rfile.read(n)
            obj = json.loads(body)
            if not isinstance(obj, dict): raise ValueError("expected object")
            sid = obj.get("id", "current")
            if not isinstance(sid, str): raise ValueError("invalid id")
            safe = ("".join(c for c in sid if c.isalnum() or c in "-_ ").strip() or "current")[:80]
            if safe.upper() in ("CON","PRN","AUX","NUL","COM1","COM2","COM3","COM4","COM5","COM6","COM7","COM8","COM9","LPT1","LPT2","LPT3","LPT4","LPT5","LPT6","LPT7","LPT8","LPT9"):
                safe = "_" + safe
        except (ValueError, TypeError):
            self.send_error(400); return
        (DIST / "saves").mkdir(exist_ok=True); (DIST / "saves" / f"{safe}.json").write_text(json.dumps(obj, ensure_ascii=False, indent=2), encoding="utf-8")
        self.send_response(200); self.end_headers(); self.wfile.write(b"ok")
if __name__ == "__main__":
    import webbrowser
    import argparse
    ap = argparse.ArgumentParser(); ap.add_argument("port", nargs="?", type=int, default=8799); ap.add_argument("--host", default="0.0.0.0"); ap.add_argument("--port", dest="port_opt", type=int)
    args = ap.parse_args(); port = args.port_opt or args.port
    explicit = args.port_opt is not None or args.port != 8799
    httpd = None
    for candidate in range(port, port + (1 if explicit else 20)):
        try:
            httpd = ThreadingHTTPServer((args.host, candidate), Handler)
            break
        except OSError:
            print(f"端口 {candidate} 已被占用（可能是旧的 KDM Hunt 窗口仍在运行）。", flush=True)
    if httpd is None:
        print("没有可用端口。请关闭旧的 KDM Hunt 命令行窗口后重试。")
        input("按回车退出…")
        sys.exit(1)
    port = httpd.server_address[1]
    if port != args.port_opt and port != args.port:
        print(f"已改用新端口 {port}。建议关闭旧窗口，避免浏览器连到旧版后台。", flush=True)
    bridge()
    httpd.showdown = ShowdownHost(DIST, port)
    print(f"KDM Hunt running at http://127.0.0.1:{port}  (Scribe bridge {getattr(scribe_client, 'BRIDGE', 1)})", flush=True)
    # Open the browser only after this process owns the port.
    webbrowser.open(f"http://127.0.0.1:{port}/")
    httpd.serve_forever()

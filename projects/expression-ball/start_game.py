"""Local-only booth server. Python 3.9+. No packages needed."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import webbrowser

if __name__ == '__main__':
    directory = str(Path(__file__).resolve().parent)
    handler = partial(SimpleHTTPRequestHandler, directory=directory)
    server = None
    for port in range(8000, 8011):
        try:
            server = ThreadingHTTPServer(('127.0.0.1', port), handler)
            break
        except OSError:
            pass
    if server is None:
        input('Ports 8000-8010 are busy. Close another game server and try again. Enter to close.')
        raise SystemExit(1)
    url = f'http://localhost:{server.server_port}/'
    print(f'FACE / BATTLE: {url}\nKeep this window open. Press Ctrl+C to stop.')
    print('Use the same port and browser each time to keep registered samples.')
    webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()

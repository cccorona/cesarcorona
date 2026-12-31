#!/usr/bin/env python3
"""Serve the cover at / and at /cesarcorona/ on localhost:3000."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os

ROOT = os.path.dirname(os.path.abspath(__file__))
PREFIX = "/cesarcorona"


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def _rewrite(self):
        path = self.path.split("?", 1)[0]
        if path == PREFIX:
            self.send_response(302)
            self.send_header("Location", PREFIX + "/")
            self.end_headers()
            return True
        if path.startswith(PREFIX + "/"):
            rest = self.path[len(PREFIX):]
            self.path = rest if rest else "/"
        return False

    def do_GET(self):
        if self._rewrite():
            return
        return super().do_GET()

    def do_HEAD(self):
        if self._rewrite():
            return
        return super().do_HEAD()


if __name__ == "__main__":
    ThreadingHTTPServer(("0.0.0.0", 3000), Handler).serve_forever()

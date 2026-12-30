#!/usr/bin/env python3
"""Build karaborg.com into dist/.   python3 site/build.py [--serve]

Set CONTACT_EMAIL to show an email address in the contact section."""
import functools
import hashlib
import html
import http.server
import os
import pathlib
import re
import shutil
import sys

HERE = pathlib.Path(__file__).resolve().parent
DIST = HERE.parent / "dist"
SITE = "https://karaborg.com"


def contact():
    address = html.escape(os.environ.get("CONTACT_EMAIL", ""))
    return f'<p class="mail"><a href="mailto:{address}">{address}</a></p>' if address else ""


def meta(text):
    head, body = text.split("\n---\n", 1)
    return dict(line.split(": ", 1) for line in head.splitlines()), body


def build():
    shutil.rmtree(DIST, ignore_errors=True)
    shutil.copytree(HERE / "static", DIST)
    version = hashlib.sha256((HERE / "static/style.css").read_bytes() + (HERE / "static/site.js").read_bytes()).hexdigest()[:8]
    layout = (HERE / "layout.html").read_text()
    urls = []
    for page in sorted((HERE / "pages").rglob("*.html")):
        info, body = meta(page.read_text())
        name = page.relative_to(HERE / "pages").with_suffix("").as_posix()
        path = {"index": "/", "404": "/404.html"}.get(name, f"/{name}/")
        out = DIST / (path[1:] if path.endswith(".html") else path[1:] + "index.html")
        out.parent.mkdir(parents=True, exist_ok=True)
        values = {"title": html.escape(info["title"]), "description": html.escape(info["description"]), "url": SITE + path,
                  "kind": info.get("kind", "project"), "v": version, "home": "" if path == "/" else "/",
                  "body": body.replace("<!-- contact -->", contact())}
        out.write_text(re.sub(r"\{\{(\w+)\}\}", lambda m: values[m[1]], layout))
        if name != "404":
            urls.append(SITE + path)
    (DIST / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                                      + "".join(f"<url><loc>{u}</loc></url>" for u in urls) + "</urlset>\n")
    (DIST / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n")
    print(f"{len(urls)} pages in {DIST}")


class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.endswith("/"):
            build()
        super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    build()
    if "--serve" in sys.argv:
        http.server.ThreadingHTTPServer(("127.0.0.1", 8794), functools.partial(Handler, directory=DIST)).serve_forever()

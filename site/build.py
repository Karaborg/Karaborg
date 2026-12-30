#!/usr/bin/env python3
"""Build karaborg.com into dist/.   python3 site/build.py [--serve]

Set CONTACT_EMAIL to show an email address in the contact section.
English pages are in pages/, the other languages in pages/tr/ and pages/de/ under the same names."""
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
WORDS = {
    "en": {"name": "English", "locale": "en_US", "skip": "Skip to content", "menu": "Main", "language": "Language", "projects": "Projects",
           "experience": "Experience", "tools": "Tools", "contact": "Contact",
           "footer": "This site is static HTML, built and published by GitHub Actions.", "source": "See its source",
           "flag": '<path fill="#012169" d="M0 0h30v20H0z"/><path stroke="#fff" stroke-width="4" d="m0 0 30 20M30 0 0 20"/><path stroke="#c8102e" stroke-width="1.5" d="m0 0 30 20M30 0 0 20"/><path stroke="#fff" stroke-width="6.6" d="M15 0v20M0 10h30"/><path stroke="#c8102e" stroke-width="4" d="M15 0v20M0 10h30"/>'},
    "tr": {"name": "Türkçe", "locale": "tr_TR", "skip": "İçeriğe geç", "menu": "Ana menü", "language": "Dil", "projects": "Projeler",
           "experience": "Deneyim", "tools": "Araçlar", "contact": "İletişim",
           "footer": "Bu site statik HTML. GitHub Actions ile build edilip yayınlanıyor.", "source": "Kaynak koduna bakın",
           "flag": '<path fill="#e30a17" d="M0 0h30v20H0z"/><circle cx="10" cy="10" r="5" fill="#fff"/><circle cx="11.25" cy="10" r="4" fill="#e30a17"/><path fill="#fff" d="m13.9 10 4.5-1.5-2.8 3.9V7.6l2.8 3.9z"/>'},
    "de": {"name": "Deutsch", "locale": "de_DE", "skip": "Zum Inhalt springen", "menu": "Hauptmenü", "language": "Sprache", "projects": "Projekte",
           "experience": "Erfahrung", "tools": "Tools", "contact": "Kontakt",
           "footer": "Diese Website ist statisches HTML, gebaut und veröffentlicht mit GitHub Actions.", "source": "Quellcode ansehen",
           "flag": '<path d="M0 0h30v7H0z"/><path fill="#d00" d="M0 6.67h30v7H0z"/><path fill="#ffce00" d="M0 13.33h30V20H0z"/>'},
}
ROOT = {lang: "/" if lang == "en" else f"/{lang}/" for lang in WORDS}


def flag(lang):
    return f'<svg class="flag" viewBox="0 0 30 20" width="24" height="16" aria-hidden="true">{WORDS[lang]["flag"]}</svg>'


def choices(here, there):
    return "".join(f'<li><a href="{url}" lang="{lang}" hreflang="{lang}"{" aria-current=true" if lang == here else ""}>{flag(lang)}{WORDS[lang]["name"]}</a></li>'
                   for lang, url in there.items())


def contact():
    address = html.escape(os.environ.get("CONTACT_EMAIL", ""))
    return f'<p class="mail"><a href="mailto:{address}">{address}</a></p>' if address else ""


def meta(text):
    head, body = text.split("\n---\n", 1)
    return dict(line.split(": ", 1) for line in head.splitlines()), body


def tags(body):
    return sorted(re.findall(r"<(\w+)", body))


def build():
    shutil.rmtree(DIST, ignore_errors=True)
    shutil.copytree(HERE / "static", DIST)
    version = hashlib.sha256((HERE / "static/style.css").read_bytes() + (HERE / "static/site.js").read_bytes()).hexdigest()[:8]
    layout = (HERE / "layout.html").read_text()
    urls = []
    for page in sorted((HERE / "pages").rglob("*.html")):
        info, body = meta(page.read_text())
        name = page.relative_to(HERE / "pages").with_suffix("").as_posix()
        first, _, rest = name.partition("/")
        lang, base = (first, rest) if first in WORDS else ("en", name)
        there = {k: root + ("" if base in ("index", "404") else f"{base}/") for k, root in ROOT.items()}
        path = "/404.html" if base == "404" else there[lang]
        if base != "404":
            for other in WORDS:
                twin = HERE / "pages" / ("" if other == "en" else other) / f"{base}.html"
                if not twin.exists() or tags(body) != tags(meta(twin.read_text())[1]):
                    sys.exit(f"{base}: {lang} and {other} don't match, update every language")
        out = DIST / (path[1:] if path.endswith(".html") else path[1:] + "index.html")
        out.parent.mkdir(parents=True, exist_ok=True)
        values = {"title": html.escape(info["title"]), "description": html.escape(info["description"]), "url": SITE + path,
                  "kind": info.get("kind", "project"), "v": version, "home": "" if path == ROOT[lang] else ROOT[lang], "root": ROOT[lang],
                  "lang": lang, "code": lang.upper(), "choices": choices(lang, there), **WORDS[lang], "flag": flag(lang),
                  "alternates": "\n".join(f'<link rel="alternate" hreflang="{k}" href="{SITE}{u}">' for k, u in [*there.items(), ("x-default", there["en"])]),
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

#!/usr/bin/env python3
"""Build federation-ui/search-index.json for the shared menu search.

Why this exists (2026-12-29): "Search Federation" used to send people to
Google with a site: query. Google's index ranked stale 2018 press pages and
random substring hits first, and Roger's Academia.edu pages were not in the
query at all. The menu now searches this index, which we control.

Sources, all live and ours:
  - pinned key pages below (blog, Academia, the four sites, directives...)
  - the four sitemaps (next-xus.net/.org/.biz/.info), titles fetched live
  - blog posts from the blog index page and its feed (incl. Blogspot posts)
  - Academia papers listed on the Academia Research Science Center page

Excluded on purpose: stale mirrors/staging/pulled-back pages and the old
2018 press archive, which is what polluted the Google results.

Refresh: run this script and commit the regenerated search-index.json.
Owner: Pontus / Federation bots. Refresh when new blog posts or Academia
papers land, at least weekly. Standard library only, no keys, $0.
"""
import html
import json
import re
import sys
import urllib.request
from datetime import date
from pathlib import Path

UA = {"User-Agent": "NextXus-Federation-search-index/1.0 (+https://next-xus.net/)"}

# title, url, keywords, boost. Boost breaks ties toward the front doors.
PINNED = [
    ["Blog — all Federation posts", "https://next-xus.net/nextxus-blog/",
     "blog blogs post posts article articles news updates writing read", 120],
    ["Academia Research Science Center — Roger's papers",
     "https://next-xus.info/academia-center.html",
     "academia achadima academy papers research science roger keyserling profile publications", 120],
    ["Roger's papers on Academia.edu",
     "https://independent.academia.edu/RogerKeyserling",
     "academia achadima academy papers research roger keyserling profile publications", 110],
    ["Next-Xus HumanCodex Federation — home", "https://next-xus.net/",
     "federation nhcf humancodex nextxus next-xus home main about", 140],
    ["Codex & Library — next-xus.org", "https://next-xus.org/",
     "federation codex library learn research courses humancodex", 80],
    ["Business & Systems — next-xus.biz", "https://next-xus.biz/",
     "federation business systems store tokens services", 75],
    ["Guides & Satellites — next-xus.info", "https://next-xus.info/",
     "federation guides satellites info directory academia blog", 60],
    ["The directives — movie and the eight blogs",
     "https://next-xus.info/73-directives-movie.html",
     "directives 73 truth gate federation blog blogs read aloud", 70],
    ["Galactic Library", "https://next-xus.org/library/",
     "library poems books read galactic", 70],
    ["Hydra — talk to her", "https://nhcf-hydra.vercel.app/",
     "hydra talk ask chat ai companion", 70],
    ["NextXus HumanCodex Blog — Blogspot",
     "https://humancodexnextxus.blogspot.com/",
     "blog blogs post posts article articles humancodex blogspot", 55],
    ["Federation Senate", "https://next-xus.net/nextxus-senate/",
     "senate governance federation charter", 60],
    ["System Directory", "https://next-xus.info/federation-directory.html",
     "directory federation system map everything index", 65],
    ["All Tools", "https://next-xus.net/nextxus-tools/",
     "tools free directory search federation", 60],
    ["Music and Podcast", "https://next-xus.net/nextxus-music/podcast.html",
     "music podcast songs listen audio", 55],
    ["Research Hub", "https://next-xus.net/nextxus-research-hub/",
     "research api hub academia science", 55],
]

SITEMAPS = [
    "https://next-xus.net/sitemap.xml",
    "https://next-xus.org/sitemap.xml",
    "https://next-xus.biz/sitemap.xml",
    "https://next-xus.info/sitemap.xml",
]
# Stale mirrors / staging / old press: the noise Roger complained about.
EXCLUDE = re.compile(
    r"(staging|pulled-back|sovereign-mirror|NextXus-Sovereign-Mirror|"
    r"-sovereign/|/press/|throne-room|federation-browser-base)", re.I)

entries = {}  # url -> [title, url, keywords, boost]


def add(title, url, keywords="", boost=0):
    title = html.unescape(re.sub(r"\s+", " ", title)).strip()
    if not title or not url.startswith("http"):
        return
    if url in entries:
        old = entries[url]
        if boost > old[3]:
            old[0] = title
        old[2] = (old[2] + " " + keywords).strip()
        old[3] = max(old[3], boost)
    else:
        entries[url] = [title, url, keywords, boost]


def fetch(url):
    import http.client
    last = None
    for _ in range(3):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=20) as r:
                return r.read().decode("utf-8", "replace")
        except http.client.IncompleteRead as e:
            last = e.partial.decode("utf-8", "replace")
    return last or ""


def page_title(url):
    try:
        m = re.search(r"<title[^>]*>(.*?)</title>", fetch(url), re.S | re.I)
        return html.unescape(re.sub(r"\s+", " ", m.group(1))).strip() if m else ""
    except Exception as e:  # dead page: leave it out, name it
        print(f"skip (unreachable): {url} ({e})", file=sys.stderr)
        return ""


def main():
    for title, url, kw, boost in PINNED:
        add(title, url, kw, boost)

    # Sitemap pages from all four sites, live titles.
    for sm in SITEMAPS:
        for url in re.findall(r"<loc>([^<]+)</loc>", fetch(sm)):
            if EXCLUDE.search(url):
                continue
            title = page_title(url)
            if title:
                add(title, url, "federation site page", 10)

    # Blog posts: index page anchors (title + relative link).
    blog = fetch("https://next-xus.net/nextxus-blog/")
    for href, text in re.findall(r'href="(posts/[^"]+)"[^>]*>(.*?)</a>', blog, re.S):
        title = re.sub(r"<[^>]+>", " ", text)
        add(title, "https://next-xus.net/nextxus-blog/" + href,
            "blog post article", 30)

    # Feed: Blogspot posts (the .net posts are already in from the index).
    feed = fetch("https://next-xus.net/nextxus-blog/feed.xml")
    for item in re.findall(r"<item>(.*?)</item>", feed, re.S):
        t = re.search(r"<title>(.*?)</title>", item, re.S)
        link = re.search(r"<link>(.*?)</link>", item)
        if t and link and "blogspot.com" in link.group(1):
            add(t.group(1), link.group(1), "blog post article humancodex", 25)

    # Academia papers listed on the Academia center page.
    center = fetch("https://next-xus.info/academia-center.html")
    for href, text in re.findall(
            r'href="(https://www\.academia\.edu/[^"]+)"[^>]*>(.*?)</a>', center, re.S):
        title = re.sub(r"<[^>]+>", " ", text).strip()
        if len(title) < 8:  # fall back to the slug, made readable
            title = href.rstrip("/").split("/")[-1].replace("_", " ")
        add(title, href, "academia paper research roger keyserling", 40)

    out = {
        "generated": date.today().isoformat(),
        "note": "Federation menu search index. Rebuild: federation-ui/build_search_index.py",
        "entries": sorted(entries.values(), key=lambda e: (-e[3], e[0].lower())),
    }
    path = Path(__file__).with_name("search-index.json")
    path.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n")
    print(f"{len(out['entries'])} entries -> {path} ({path.stat().st_size} bytes)")


if __name__ == "__main__":
    main()

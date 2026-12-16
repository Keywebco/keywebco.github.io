#!/usr/bin/env python3
"""Build one tiny face shell per working face from faces.json.

Usage: python3 face-shell/build_shells.py
Grounds order for each shell:
  1. the primary GitHub Pages URL
  2. verified Federation mirror addresses (mirror.next-xus.net style), only once DNS is set and checked
  3. verified backup copies
  Planned or unverified copies are never listed (add only after verified ours): a no-cors fetch cannot
  read the status, so a 404 or a stranger's site on a pages.dev name would count as reachable.
Output: face-shell/shells/<repo>.html. The output is static, has no keys, and can be copied to any tiny host.
"""
import json, html, os
here = os.path.dirname(os.path.abspath(__file__))
tpl = open(os.path.join(here, "shell-template.html"), encoding="utf-8").read()
faces = json.load(open(os.path.join(here, "faces.json"), encoding="utf-8"))
os.makedirs(os.path.join(here, "shells"), exist_ok=True)
n = 0
for f in faces:
    if not f.get("serving"):
        continue
    ms = [m for m in f.get("mirrors", []) if m.get("url")]
    fed = [m["federation_address"] for m in ms if m.get("federation_verified") and m.get("federation_address")]
    ver = [m["url"] for m in ms if m.get("verified")]
    planned = []  # planned/unverified copies are never listed: add only after verified ours
    grounds = []
    for g in [f["primary"]] + fed + ver + planned:
        if g not in grounds:
            grounds.append(g)
    title = f.get("title") or f["repo"]
    out = (tpl.replace("__TITLE__", html.escape(title, quote=True))
              .replace("__PRIMARY__", html.escape(f["primary"], quote=True))
              .replace("__GROUNDS__", json.dumps(grounds)))
    assert not any(s in g.lower() for g in grounds for s in ("key=", "token=", "secret", "apikey")), "no keys in shells"
    open(os.path.join(here, "shells", f["repo"] + ".html"), "w", encoding="utf-8").write(out)
    n += 1
print(n, "shells written")

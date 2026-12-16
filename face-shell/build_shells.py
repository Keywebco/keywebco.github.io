#!/usr/bin/env python3
"""Build one tiny face shell per working face from faces.json.

Usage: python3 face-shell/build_shells.py
Each face in faces.json has "grounds": the primary GitHub Pages URL first, then any duplicates
that are verified to serve (add a mirror only after it has been checked to serve the same page).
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
    grounds = [f["primary"]] + [m["url"] for m in f.get("mirrors", []) if m.get("verified") and m.get("url")]
    title = f.get("title") or f["repo"]
    out = (tpl.replace("__TITLE__", html.escape(title, quote=True))
              .replace("__PRIMARY__", html.escape(f["primary"], quote=True))
              .replace("__GROUNDS__", json.dumps(grounds)))
    assert not any(s in g.lower() for g in grounds for s in ("key=", "token=", "secret", "apikey")), "no keys in shells"
    open(os.path.join(here, "shells", f["repo"] + ".html"), "w", encoding="utf-8").write(out)
    n += 1
print(n, "shells written")

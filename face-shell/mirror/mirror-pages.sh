#!/usr/bin/env bash
# Duplicate the working GitHub Pages faces to a second free static host. Copy, don't move:
# GitHub stays primary and nothing is deleted.
# Source: Pontus's addendum of Dec 15, 2026, about 5:36 PM CT (Roger's direct word).
#
# NOT RUN YET. The second host needs an account that only Roger can create or sign in to.
# Free options: Codeberg Pages (free, nonprofit), GitLab Pages (free tier), Cloudflare Pages (free tier).
#
# Usage, after Roger picks a host and a mirror token is stored as a secret (never in this repo):
#   MIRROR_GIT_BASE="https://codeberg.org/<account>"  MIRROR_BRANCH=pages  ./mirror-pages.sh
#   (GitLab: MIRROR_BRANCH=main, plus the .gitlab-ci.yml that this script writes)
# Each face is cloned from its GitHub Pages source branch and pushed to <MIRROR_GIT_BASE>/<repo>.git.
# The push uses an ordinary refspec and never force-pushes.
# Faces that need keys stay Render-only. This copies static files only, and no key may ever be added.
set -euo pipefail
: "${MIRROR_GIT_BASE:?set MIRROR_GIT_BASE}"; MIRROR_BRANCH="${MIRROR_BRANCH:-pages}"
HERE="$(cd "$(dirname "$0")" && pwd)"; WORK="${WORK:-$(mktemp -d)}"
python3 - "$HERE/../faces.json" > "$WORK/list.tsv" <<'PY'
import json,sys
for f in json.load(open(sys.argv[1])):
    if f.get("serving"): print(f["repo"]+"\t"+f["source_branch"])
PY
while IFS=$'\t' read -r repo branch; do
  echo "== $repo ($branch)"
  rm -rf "$WORK/$repo"; git clone -q --depth 1 -b "$branch" "https://github.com/Keywebco/$repo.git" "$WORK/$repo"
  if grep -R -l -I -E "(sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,})" "$WORK/$repo" --exclude-dir=.git >/dev/null; then
    echo "   SKIP: looks like a key is in the files; review by hand"; continue; fi
  if [ "$MIRROR_BRANCH" = "main" ]; then
    printf 'pages:\n  stage: deploy\n  script:\n    - mkdir -p public && cp -r $(ls -A | grep -v -E "^(public|.git)$") public/\n  artifacts:\n    paths: [public]\n  rules:\n    - if: $CI_COMMIT_BRANCH == "main"\n' > "$WORK/$repo/.gitlab-ci.yml"
    git -C "$WORK/$repo" add .gitlab-ci.yml && git -C "$WORK/$repo" -c user.name=mirror -c user.email=mirror@invalid commit -q -m "GitLab Pages job (mirror)"
  fi
  git -C "$WORK/$repo" push -q "$MIRROR_GIT_BASE/$repo.git" "HEAD:refs/heads/$MIRROR_BRANCH" || echo "   push failed for $repo"
done < "$WORK/list.tsv"
echo "Next: fetch each mirror URL, confirm it serves the same page, then add it to faces.json mirrors[] with verified: true and run build_shells.py."

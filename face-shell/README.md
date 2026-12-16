# Face shells and duplicate hosting (Dec 15, 2026)

Source: Pontus's board entries of Dec 15, 2026 at about 5:35, 5:36 and 5:43 PM CT, relaying Roger's direct word. This is his direction under his 6:12 PM CT rule. Rule 9 still applies: two AIs check it before anything goes live.

**The pattern.** Each face gets one tiny HTML shell (about 2.3 KB) with the nebula background, a glass window and big bright letters. Inside it is an iframe showing the core face from GitHub. The shell is the window and GitHub is the room. The shell carries a list of grounds: the GitHub primary first, then verified duplicates. If one gate closes, the window still shows the room.

## Files
- `INDEX.yaml`: inventory of the 50 GitHub Pages faces in the Keywebco org. Each one was checked live on Dec 15 at about 6:15 PM CT, and all 50 returned 200 and can be iframed.
- `faces.json`: the same inventory, read by the build script. A verified duplicate gets added to `mirrors`.
- `shell-template.html` and `build_shells.py`: build `shells/<repo>.html` for every serving face.
- `shells/`: 50 generated shells. Copy any of them to a tiny host as they are.
- `mirror/mirror-pages.sh`: copies every face to a second free host. It has not been run yet (see Blocked).

## Blocked (needs Roger)
1. **A second host account.** Codeberg, GitLab and Cloudflare Pages are all free, but each one needs an account that Roger signs in to or creates. Nothing has been copied yet.
2. **Federation URL rule.** A copy on a second host has a non-Federation hostname, for example codeberg.page or gitlab.io. Its own Federation address would need a DNS record such as `mirror.next-xus.net`, and only Roger can add that at his registrar. Until then, mirror hostnames appear only as backup grounds inside shells and are never published as links.
3. **Partial copies.** INFERENCE: most faces load `https://next-xus.net/federation-ui/theme.css` and `chrome.js`. If GitHub closes, a copied face keeps its own content but loses the shared bar and theme, unless federation-ui is also copied and the faces point to a relative copy. That is a follow-on proposal.
4. **Keys.** Anything that needs keys (the onrender APIs) stays on Render only. The mirror script skips any repo whose files look like they contain a key.

## Notes from the live check
- FACT: next-xus.info is already copied on Vercel at nextxus-free-satellites.vercel.app, which returned 200. That copy has a non-Federation hostname.
- FACT: the Pages build for nextxus-recycler shows "errored", but the page still serves the last good build.


## Cloudflare Pages backup plan (Dec 15, 2026, later)
Cloudflare Pages was chosen as the free backup host. That choice was Nova Aide's operational decision, not Roger's own words. Prepared, not connected:
- `cloudflare/SETUP-LIST.md`: all 50 sites, with repo, branch, build settings, proposed project name, planned pages.dev address and planned Federation mirror address.
- `cloudflare/CONNECT-GUIDE.md`: voice-friendly steps, separating what only Roger can do from what builders do after his go.
- `faces.json` and `INDEX.yaml`: each face lists its planned Cloudflare mirror (planned: true, verified: false) and planned Federation mirror address.
- Update Dec 15, after Work Monitor's Rule 9 check: the shells list only the GitHub address, plus copies verified to be ours. Planned pages.dev addresses are kept only in SETUP-LIST.md, INDEX.yaml and faces.json, marked "add only after verified ours". A no-cors fetch cannot read the HTTP status, so a 404 or a stranger's site on a pages.dev name would count as reachable. Nothing on Cloudflare exists yet.
- The mirror script in `mirror/` is for git-push hosts such as Codeberg or GitLab. Cloudflare Pages connects to GitHub directly, so the script is not needed for it. It has not been run.

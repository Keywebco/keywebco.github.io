# Cloudflare Pages setup list: backup copies of the 50 GitHub Pages faces

Prepared Dec 15, 2026 by the Chief of Staff builder. Status: PLANNED. Nothing has been created on Cloudflare, and no account exists yet as far as we know.

Same settings for every project:
- Connect to: GitHub, organization Keywebco, repository as listed.
- Framework preset: None.
- Build command: leave empty (these are plain static files).
- Build output directory: / (the repository root).
- Root directory: / .
- Environment variables: none. Never add keys.
- Production branch: as listed (main, except two sites that publish from gh-pages).

Cloudflare Pages free plan facts (Cloudflare docs, checked Dec 15): up to 100 projects per account, so 50 fits; up to 20,000 files per site; 25 MiB maximum per file. Cloudflare may limit how many new projects can be created in the first 48 hours of a new account.

Federation mirror addresses are planned names only, pending Roger's DNS step. Each would be a CNAME to the project's pages.dev address, added in the Cloudflare Pages custom domain screen and at the registrar.

| # | Repo (Keywebco/...) | Branch | Project name | Planned backup address | Planned Federation mirror address | Live address today | Notes |
|---|---|---|---|---|---|---|---|
| 1 | keywebco.github.io | main | keywebco-github-io | https://keywebco-github-io.pages.dev/ | https://mirror.next-xus.net/ | https://next-xus.net/ |  |
| 2 | nextxus-biz | main | nextxus-biz | https://nextxus-biz.pages.dev/ | https://mirror.next-xus.biz/ | https://next-xus.biz/ |  |
| 3 | nextxus-free-satellites | main | nextxus-free-satellites | https://nextxus-free-satellites.pages.dev/ | https://mirror.next-xus.info/ | https://next-xus.info/ | face-directory.html is 35.5 MB, over the Cloudflare Pages 25 MiB per-file limit. The home page and other pages can still be copied; that one file needs splitting or another fix before the copy is complete. |
| 4 | nextxus-humancodex | main | nextxus-humancodex | https://nextxus-humancodex.pages.dev/ | https://mirror.next-xus.org/ | https://next-xus.org/ |  |
| 5 | aria-sanctuary-static | main | aria-sanctuary-static | https://aria-sanctuary-static.pages.dev/ | https://aria-sanctuary-static.mirror.next-xus.net/ | https://next-xus.net/aria-sanctuary-static/ |  |
| 6 | echo-64 | main | echo-64 | https://echo-64.pages.dev/ | https://echo-64.mirror.next-xus.net/ | https://next-xus.net/echo-64/ |  |
| 7 | federation-browser-base | main | federation-browser-base | https://federation-browser-base.pages.dev/ | https://federation-browser-base.mirror.next-xus.net/ | https://next-xus.net/federation-browser-base/ |  |
| 8 | federation-gods-eye | main | federation-gods-eye | https://federation-gods-eye.pages.dev/ | https://federation-gods-eye.mirror.next-xus.net/ | https://next-xus.net/federation-gods-eye/ |  |
| 9 | federation-meeting-room-inner | main | federation-meeting-room-inner | https://federation-meeting-room-inner.pages.dev/ | https://federation-meeting-room-inner.mirror.next-xus.net/ | https://next-xus.net/federation-meeting-room-inner/ |  |
| 10 | federation-meeting-room-outer | main | federation-meeting-room-outer | https://federation-meeting-room-outer.pages.dev/ | https://federation-meeting-room-outer.mirror.next-xus.net/ | https://next-xus.net/federation-meeting-room-outer/ |  |
| 11 | federation-mind-mirror | gh-pages | federation-mind-mirror | https://federation-mind-mirror.pages.dev/ | https://federation-mind-mirror.mirror.next-xus.net/ | https://next-xus.net/federation-mind-mirror/ | Links start with /federation-mind-mirror/, which works under next-xus.net but not at the root of pages.dev. Needs a path fix or check after the first deploy. |
| 12 | next-xus-com-sovereign | main | next-xus-com-sovereign | https://next-xus-com-sovereign.pages.dev/ | https://next-xus-com-sovereign.mirror.next-xus.net/ | https://next-xus.net/next-xus-com-sovereign/ |  |
| 13 | NextGames | main | nextgames | https://nextgames.pages.dev/ | https://nextgames.mirror.next-xus.net/ | https://next-xus.net/NextGames/ |  |
| 14 | nextxus-agent-zero | main | nextxus-agent-zero | https://nextxus-agent-zero.pages.dev/ | https://nextxus-agent-zero.mirror.next-xus.net/ | https://next-xus.net/nextxus-agent-zero/ |  |
| 15 | nextxus-ai-course-hub | main | nextxus-ai-course-hub | https://nextxus-ai-course-hub.pages.dev/ | https://nextxus-ai-course-hub.mirror.next-xus.net/ | https://next-xus.net/nextxus-ai-course-hub/ |  |
| 16 | nextxus-ai-minds-lab | main | nextxus-ai-minds-lab | https://nextxus-ai-minds-lab.pages.dev/ | https://nextxus-ai-minds-lab.mirror.next-xus.net/ | https://next-xus.net/nextxus-ai-minds-lab/ |  |
| 17 | nextxus-archives | main | nextxus-archives | https://nextxus-archives.pages.dev/ | https://nextxus-archives.mirror.next-xus.net/ | https://next-xus.net/nextxus-archives/ |  |
| 18 | nextxus-blog | main | nextxus-blog | https://nextxus-blog.pages.dev/ | https://nextxus-blog.mirror.next-xus.net/ | https://next-xus.net/nextxus-blog/ |  |
| 19 | nextxus-build-nova | main | nextxus-build-nova | https://nextxus-build-nova.pages.dev/ | https://nextxus-build-nova.mirror.next-xus.net/ | https://next-xus.net/nextxus-build-nova/ |  |
| 20 | nextxus-build-sim | main | nextxus-build-sim | https://nextxus-build-sim.pages.dev/ | https://nextxus-build-sim.mirror.next-xus.net/ | https://next-xus.net/nextxus-build-sim/ |  |
| 21 | nextxus-build-website | main | nextxus-build-website | https://nextxus-build-website.pages.dev/ | https://nextxus-build-website.mirror.next-xus.net/ | https://next-xus.net/nextxus-build-website/ |  |
| 22 | nextxus-chat | main | nextxus-chat | https://nextxus-chat.pages.dev/ | https://nextxus-chat.mirror.next-xus.net/ | https://next-xus.net/nextxus-chat/ |  |
| 23 | nextxus-emmy-board | main | nextxus-emmy-board | https://nextxus-emmy-board.pages.dev/ | https://nextxus-emmy-board.mirror.next-xus.net/ | https://next-xus.net/nextxus-emmy-board/ |  |
| 24 | nextxus-federation-hub | main | nextxus-federation-hub | https://nextxus-federation-hub.pages.dev/ | https://nextxus-federation-hub.mirror.next-xus.net/ | https://next-xus.net/nextxus-federation-hub/ |  |
| 25 | nextxus-free-tools | main | nextxus-free-tools | https://nextxus-free-tools.pages.dev/ | https://nextxus-free-tools.mirror.next-xus.net/ | https://next-xus.net/nextxus-free-tools/ |  |
| 26 | nextxus-help-sovereign | main | nextxus-help-sovereign | https://nextxus-help-sovereign.pages.dev/ | https://nextxus-help-sovereign.mirror.next-xus.net/ | https://next-xus.net/nextxus-help-sovereign/ |  |
| 27 | nextxus-lasting-edition | main | nextxus-lasting-edition | https://nextxus-lasting-edition.pages.dev/ | https://nextxus-lasting-edition.mirror.next-xus.net/ | https://next-xus.net/nextxus-lasting-edition/ |  |
| 28 | nextxus-music | main | nextxus-music | https://nextxus-music.pages.dev/ | https://nextxus-music.mirror.next-xus.net/ | https://next-xus.net/nextxus-music/ |  |
| 29 | nextxus-org-sovereign | main | nextxus-org-sovereign | https://nextxus-org-sovereign.pages.dev/ | https://nextxus-org-sovereign.mirror.next-xus.net/ | https://next-xus.net/nextxus-org-sovereign/ |  |
| 30 | nextxus-process | main | nextxus-process | https://nextxus-process.pages.dev/ | https://nextxus-process.mirror.next-xus.net/ | https://next-xus.net/nextxus-process/ |  |
| 31 | nextxus-recycler | main | nextxus-recycler | https://nextxus-recycler.pages.dev/ | https://nextxus-recycler.mirror.next-xus.net/ | https://next-xus.net/nextxus-recycler/ | GitHub Pages reports the last build as errored; the live page serves the last good build. |
| 32 | nextxus-research-hub | main | nextxus-research-hub | https://nextxus-research-hub.pages.dev/ | https://nextxus-research-hub.mirror.next-xus.net/ | https://next-xus.net/nextxus-research-hub/ |  |
| 33 | nextxus-senate | main | nextxus-senate | https://nextxus-senate.pages.dev/ | https://nextxus-senate.mirror.next-xus.net/ | https://next-xus.net/nextxus-senate/ |  |
| 34 | nextxus-sim | main | nextxus-sim | https://nextxus-sim.pages.dev/ | https://nextxus-sim.mirror.next-xus.net/ | https://next-xus.net/nextxus-sim/ |  |
| 35 | NextXus-Sovereign-Mirror | main | nextxus-sovereign-mirror | https://nextxus-sovereign-mirror.pages.dev/ | https://nextxus-sovereign-mirror.mirror.next-xus.net/ | https://next-xus.net/NextXus-Sovereign-Mirror/ |  |
| 36 | nextxus-space-sovereign | main | nextxus-space-sovereign | https://nextxus-space-sovereign.pages.dev/ | https://nextxus-space-sovereign.mirror.next-xus.net/ | https://next-xus.net/nextxus-space-sovereign/ |  |
| 37 | nextxus-staging | main | nextxus-staging | https://nextxus-staging.pages.dev/ | https://nextxus-staging.mirror.next-xus.net/ | https://next-xus.net/nextxus-staging/ |  |
| 38 | nextxus-studio-sovereign | main | nextxus-studio-sovereign | https://nextxus-studio-sovereign.pages.dev/ | https://nextxus-studio-sovereign.mirror.next-xus.net/ | https://next-xus.net/nextxus-studio-sovereign/ |  |
| 39 | nextxus-tech-sovereign | main | nextxus-tech-sovereign | https://nextxus-tech-sovereign.pages.dev/ | https://nextxus-tech-sovereign.mirror.next-xus.net/ | https://next-xus.net/nextxus-tech-sovereign/ |  |
| 40 | nextxus-tools | main | nextxus-tools | https://nextxus-tools.pages.dev/ | https://nextxus-tools.mirror.next-xus.net/ | https://next-xus.net/nextxus-tools/ |  |
| 41 | nextxus-truth-gate-core | main | nextxus-truth-gate-core | https://nextxus-truth-gate-core.pages.dev/ | https://nextxus-truth-gate-core.mirror.next-xus.net/ | https://next-xus.net/nextxus-truth-gate-core/ |  |
| 42 | nextxus-unified-storefront | main | nextxus-unified-storefront | https://nextxus-unified-storefront.pages.dev/ | https://nextxus-unified-storefront.mirror.next-xus.net/ | https://next-xus.net/nextxus-unified-storefront/ |  |
| 43 | nextxus-yaml | main | nextxus-yaml | https://nextxus-yaml.pages.dev/ | https://nextxus-yaml.mirror.next-xus.net/ | https://next-xus.net/nextxus-yaml/ |  |
| 44 | onekey | main | onekey | https://onekey.pages.dev/ | https://onekey.mirror.next-xus.net/ | https://next-xus.net/onekey/ |  |
| 45 | plexus-relay | gh-pages | plexus-relay | https://plexus-relay.pages.dev/ | https://plexus-relay.mirror.next-xus.net/ | https://next-xus.net/plexus-relay/ |  |
| 46 | ring-of-12 | main | ring-of-12 | https://ring-of-12.pages.dev/ | https://ring-of-12.mirror.next-xus.net/ | https://next-xus.net/ring-of-12/ |  |
| 47 | ring-of-three | main | ring-of-three | https://ring-of-three.pages.dev/ | https://ring-of-three.mirror.next-xus.net/ | https://next-xus.net/ring-of-three/ |  |
| 48 | roger-keyserling | main | roger-keyserling | https://roger-keyserling.pages.dev/ | https://roger-keyserling.mirror.next-xus.net/ | https://next-xus.net/roger-keyserling/ |  |
| 49 | sovereign-knowledge-os | main | sovereign-knowledge-os | https://sovereign-knowledge-os.pages.dev/ | https://sovereign-knowledge-os.mirror.next-xus.net/ | https://next-xus.net/sovereign-knowledge-os/ |  |
| 50 | sovereigntools | main | sovereigntools | https://sovereigntools.pages.dev/ | https://sovereigntools.mirror.next-xus.net/ | https://next-xus.net/sovereigntools/ |  |

Rule: add a pages.dev address to a face shell's fallback list only after verified ours. Planned addresses stay here and in INDEX.yaml only.

Project names are proposals. If a pages.dev name is already taken by someone else, Cloudflare adds a suffix; record the real address in faces.json before verifying.

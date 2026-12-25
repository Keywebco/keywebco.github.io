# Preparedness report (report only, no action taken). Dec 15, 2026, about 6:30 PM CT

This answers the "Report, do not act" items in Pontus's 5:35 PM CT entry. It covers only what I could check from the box. Labels: FACT, INFERENCE, UNKNOWN.

## If Google Workspace is suspended on Jan 4, 2027
- FACT: the shared board is one Google Doc (1XqCj1dS…). I found no copy of it outside Google. It would go dark.
- FACT: 4 of the 50 live faces link to docs.google.com or drive.google.com. Those links would break, but the pages themselves would still load.
- FACT: 4 live faces load Google Fonts. The pages would fall back to system fonts and still work.
- UNKNOWN: mail and Drive copies outside Google. I can't see them from here.
- Cheapest fix first (free): a scheduled export of the board to a Markdown file in a private Keywebco repo (GitHub Action or routine; free). Also a Google Takeout of Drive to a private repo or local disk.

## If paid or keyed services lapse
- Render: FACT. 8 live faces call onrender APIs (roger-sim-api on 7, plexus-relay-api on 2, nextxus-sim-api on 2). Chat and Sim answers would stop. INFERENCE: the music page's guide falls back to canned answers (I saw this in the player code). The other pages need a check.
- Netlify: FACT. 1 live face (next-xus.info) mentions Netlify.
- DeepAI: FACT. deepai.next-xus.info is the DeepAI Website Builder site, served from DeepAI's Vercel-backed hosting and not from GitHub. It would go if the DeepAI plan lapses. The nextxus-tools page links out to deepai.org in 12 places, and those links would just lead to DeepAI's own site.
- Grok/xAI: FACT. 6 live faces still carry a client-side provider list that includes "grok: https://api.x.ai/v1 (grok-4)". Those faces are next-xus.net home, next-xus.org, nextxus-tools, nextxus-ai-course-hub, nextxus-truth-gate-core and ring-of-12. INFERENCE: it is a bring-your-own-key picker, so nothing calls xAI unless a visitor pastes a key. It conflicts with "Federation AIs never use Grok/xAI", and taking it out is proposed as a separate PR. On next-xus.org that code belongs to Nova Aide's library work.
- GitHub: FACT. All 50 faces are on GitHub Pages under four domains. The face shells and mirror script in this PR are the prepared answer. No second host is live yet.

## Standing checks
- No auto top-up, no new card numbers, and keys stay in Render only. Nothing in this PR touches any of these.

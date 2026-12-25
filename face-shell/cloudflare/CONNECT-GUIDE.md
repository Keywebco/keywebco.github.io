# Connect guide: Cloudflare Pages backup copies (for Roger, written for voice)

Status: ready, not started. Nothing is connected yet. No account has been made, and no DNS has been changed.

## What only Roger can do
1. Make a free Cloudflare account at cloudflare dot com, and sign in. Choose the free plan. Do not add a card. If Cloudflare asks for a card, stop and tell us.
2. Allow Cloudflare to see the Keywebco GitHub repositories. In Cloudflare, open Workers and Pages, choose Create, then Pages, then Connect to Git. Choose GitHub and sign in to GitHub as Keywebco when asked. On GitHub's permission screen, allow only the Keywebco repositories, then approve.
3. Later, and only if Roger wants Federation mirror addresses: add the DNS records for names like mirror dot next hyphen xus dot net. We will give the exact records after the copies are verified. Not needed for the first copies.

## What the builders do after step 2, once Roger says go
For each of the 50 sites in SETUP-LIST.md:
1. Create a Pages project from the listed Keywebco repository.
2. Set the production branch to the listed branch.
3. Leave the framework as None, the build command empty, and the output directory as the root.
4. Save and deploy. Wait for the success message.
5. Open the planned pages.dev address and check that it shows the same page as the live site.
6. Record the result in faces.json: set verified to true only if it matches.

These steps can be done by a builder only if Roger gives access or does them himself. We will not sign in as Roger.

## After the copies are verified
- The face shells already list each planned pages.dev address as the last fallback, after the GitHub address.
- If Roger approves the Federation mirror addresses and adds DNS, each verified mirror address is added ahead of the pages.dev address.

## Known snags
- next-xus.info has one file, face-directory.html, that is about 35 megabytes. Cloudflare Pages allows at most 25 MiB per file. That file may not copy. It needs a fix before that copy is complete.
- federation-mind-mirror uses links that start with /federation-mind-mirror/. Those work on next-xus.net but may break at the root of a pages.dev address. Check it after the first deploy.
- A new Cloudflare account may be limited in how many projects it can create in its first 48 hours. If that happens, wait and continue.

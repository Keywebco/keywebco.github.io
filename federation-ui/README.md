# Next-Xus Federation UI

One shared look for every Next-Xus site: one top bar, one footer, one set of colours. It is free, static, and has no tracking.

**Add it to any Next-Xus page in 3 lines:**

1. In `<head>`, add `<link rel="stylesheet" href="https://next-xus.net/federation-ui/theme.css">`
2. Just before `</body>`, add `<script src="https://next-xus.net/federation-ui/chrome.js" defer></script>`
3. Change `<body>` to `<body class="nx-theme" data-nx-site="home">`. Use `home`, `codex`, `dragons`, `music`, `business` or `info` to mark which link is the current site.

Notes:
- Make sure the page has one `<main>` element. The script adds a "Skip to main content" link to it, or reuses the page's own skip link.
- If JavaScript is off, the page can show the same links with the `<noscript>` block used in `next-xus.net/index.html`.
- To turn the bar and footer off on one page, add `data-nx-chrome="off"` to `<body>`. Embedded pages (`?embed=1`) skip them on their own.
- Tokens use the `--nx-` prefix (for example `--nx-gold` and `--nx-surface`), and components use `.nx-` classes (`.nx-card`, `.nx-btn`, `.nx-btn--ghost`, `.nx-wrap`), so they never clash with a site's own CSS.
- The link list lives in one place, `chrome.js`. Change it there and every site updates.

## Media sections (podcast, music, Academia.edu, video)

`media-sections.js` fills empty slots on a page with accessible, tracking-free media blocks. Add the slots where you want them, then one script tag before `</body>`:

```html
<div data-nx-media="video" hidden></div>   <!-- general YouTube playlist; stays hidden while its ID is empty -->
<div data-nx-media="podcast"></div>        <!-- Spotify show + YouTube podcast playlist side by side, plus our own RSS episode player -->
<div data-nx-media="notebook" hidden></div>  <!-- NotebookLM notebook(s) for this site in a floating window; hidden until federation-ui/notebooks.json has a link -->
<div data-nx-media="academia"></div>       <!-- link card to Roger's Academia.edu profile and featured papers -->
<div data-nx-media="music"></div>          <!-- our own music player: same songs as nextxus-music/player.html -->
<script src="https://next-xus.net/federation-ui/media-sections.js" defer></script>
```

Everything you may need to change is in the `CONFIG` block at the top of `media-sections.js`, so one edit updates all four sites:

- `YOUTUBE_VIDEO_PLAYLIST_ID` is empty, so the video slot is hidden. Paste the part after `list=` to show it.
- `YOUTUBE_PODCAST_PLAYLIST_ID` and `SPOTIFY_PODCAST_SHOW_ID` feed the two podcast columns (they stack on phones).
- `SPOTIFY_ARTIST_ID` is empty until Roger's artist page is verified; set it and a Spotify music block appears under the player.
- Music sections: add `"genre": "dance"`, `"country"` or `"inspirational"` to songs in `nextxus-music/playlist.json`; matching tabs appear on their own.
- The podcast feed and song list are read from `next-xus.net/nextxus-music/`, which GitHub Pages serves with `Access-Control-Allow-Origin: *`, so all four domains can load them.
- Notebooks: edit `federation-ui/notebooks.json` (one list per site, plus `shared`). Fill in a notebook's `url`; entries with an empty url are ignored. Other pages can call `window.nxNotebooks.open('keyword')` to open the notebook whose `topics` match.

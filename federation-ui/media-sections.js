/* Next-Xus Federation shared media sections: one widget for every site.
   Served from https://next-xus.net/federation-ui/media-sections.js
   Free, static, no tracking (YouTube loads from youtube-nocookie.com, and only
   after the page has loaded and the visitor scrolls near it).

   Put one or more empty slots on a page, anywhere you want them:
     <div data-nx-media="video"></div>    general YouTube video playlist
     <div data-nx-media="podcast"></div>  podcast: Spotify show and YouTube podcast playlist side by side, plus our own RSS episode player
     <div data-nx-media="notebook" hidden></div> Gemini NotebookLM notebook(s) for this site, in a floating window (hidden until notebooks.json has a link)
     <div data-nx-media="academia"></div> link card to Roger's Academia.edu profile and featured papers
     <div data-nx-media="music"></div>    our own music player (same songs as next-xus.net/nextxus-music/player.html, nicer skin)
   Then add, just before </body>:
     <script src="https://next-xus.net/federation-ui/media-sections.js" defer></script>

   To change a playlist for EVERY site, edit the one constant below and merge.
   The "video" slot stays hidden while its ID is empty. */
(function () {
  'use strict';
  if (window.__nxMedia) return;
  window.__nxMedia = true;

  /* ---------------- the only things you ever need to edit ---------------- */
  var CONFIG = {
    // General YouTube video playlist. EMPTY = the "video" slot stays hidden. Paste the part after list= here.
    YOUTUBE_VIDEO_PLAYLIST_ID: '',
    // Roger's YouTube podcast playlist (channel Keyhole Today). Shown in the right-hand podcast column.
    YOUTUBE_PODCAST_PLAYLIST_ID: 'PLM9vg3bOgbD_usmDSsm0zdskROI7FpgOR',
    // Spotify show "Ring of 12" (matches our podcast.xml title). Shown in the left-hand podcast column.
    // Empty = that column is dropped and YouTube takes the full width.
    SPOTIFY_PODCAST_SHOW_ID: '24ji2KxwhpJ1ORNxc9rKnr',
    // Roger's Spotify ARTIST id for music (the part after /artist/). EMPTY until verified = no Spotify music block.
    SPOTIFY_ARTIST_ID: '',
    // Our own podcast feed (GitHub Pages sends Access-Control-Allow-Origin: *, so every domain can read it).
    PODCAST_FEED: 'https://next-xus.net/nextxus-music/podcast.xml',
    PODCAST_CENTER: 'https://next-xus.net/nextxus-music/podcast.html',
    // NotebookLM links live in ONE data file, keyed by site. Empty "url" = nothing shows.
    NOTEBOOKS_URL: 'https://next-xus.net/federation-ui/notebooks.json',
    // Academia.edu (cannot be framed, so it is a link card). Profile verified by web search 2026-12-07.
    ACADEMIA_PROFILE: 'https://independent.academia.edu/RogerKeyserling',
    ACADEMIA_FEATURED: [
      ['The Multidimensional Architecture of Human Intelligence: A Six-Level Framework', 'https://www.academia.edu/176094928/The_Multidimensional_Architecture_of_Human_Intelligence_A_Six_Level_Framework'],
      ['The Next-Xus Human Codex: Redefining AI through Empirical Truth and Distributed Consciousness', 'https://www.academia.edu/176095015/The_NexTxuS_Human_Codex_Redefining_AI_through_Empirical_Truth_and_Distributed_Consciousness'],
      ['Science and the Scientific Method: The Codex Edition', 'https://www.academia.edu/176093857/Science_and_the_Scientific_Method_The_Codex_Edition'],
      ['Keyserling Emotion Equations', 'https://www.academia.edu/175208323/Keyserling_Emotion_Equations']
    ],
    // Music: same song list and audio files as the classic player page.
    MUSIC_PLAYLIST: 'https://next-xus.net/nextxus-music/playlist.json',
    MUSIC_AUDIO_BASE: 'https://github.com/Keywebco/nextxus-music/releases/download/playlist-v1/',
    MUSIC_PLAYER: 'https://next-xus.net/nextxus-music/player.html',   // classic player, kept as a link
    MUSIC_HOME: 'https://next-xus.net/nextxus-music/',
    // Song sections. A song joins a section when its entry in playlist.json has "genre": "dance" | "country" | "inspirational".
    // Tabs appear only for sections that have songs; "All songs" is always there.
    MUSIC_GENRES: [['dance', 'Dance'], ['country', 'Country'], ['inspirational', 'Inspirational']]
  };
  /* ------------------------------------------------------------------------ */

  var ID_RE = /^[A-Za-z0-9_-]{10,64}$/;
  var uid = 0;

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k];
      else if (attrs[k] === true) n.setAttribute(k, '');
      else if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }

  function css() {
    if (document.getElementById('nx-media-css')) return;
    var s = el('style', { id: 'nx-media-css' });
    s.textContent =
      '.nx-media{max-width:var(--nx-max,1100px);margin:var(--nx-s6,32px) auto;padding:0 var(--nx-s4,16px);font-family:var(--nx-font,system-ui,sans-serif);color:var(--nx-text,#eef3f8);box-sizing:border-box;clear:both}' +
      '.nx-media *{box-sizing:border-box}' +
      '.nx-media-card{background:var(--nx-surface,#0f1c2e);border:1px solid var(--nx-line,#2a4362);border-radius:var(--nx-radius,12px);padding:var(--nx-s5,24px)}' +
      '.nx-media h2{margin:0 0 8px;font-size:1.4rem;line-height:1.25;color:var(--nx-gold,#f2c14e)}' +
      '.nx-media h3{margin:20px 0 8px;font-size:1.1rem;color:var(--nx-gold-soft,#f7dc94)}' +
      '.nx-media p{margin:6px 0 12px;color:var(--nx-dim,#c2cedb);line-height:1.55}' +
      '.nx-media a{color:var(--nx-link,#a9ddff)}' +
      '.nx-media a:focus-visible,.nx-media button:focus-visible,.nx-media audio:focus-visible,.nx-media iframe:focus-visible{outline:3px solid var(--nx-focus,#ffe066);outline-offset:3px}' +
      '.nx-media-frame{position:relative;width:100%;aspect-ratio:16/9;background:#000;border-radius:10px;overflow:hidden}' +
      '.nx-media-frame iframe,.nx-media-music iframe{position:absolute;inset:0;width:100%;height:100%;border:0}' +
      '.nx-media-music{position:relative;width:100%;height:min(80vh,760px);min-height:520px;background:#0a0a0a;border-radius:10px;overflow:hidden}' +
      '.nx-media-links{display:flex;flex-wrap:wrap;gap:8px 20px;margin:12px 0 0;padding:0;list-style:none}' +
      '.nx-media-links a{display:inline-block;min-height:44px;line-height:44px}' +
      '.nx-media-eps{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}' +
      '.nx-media-eps button{width:100%;text-align:left;min-height:44px;padding:10px 14px;border-radius:10px;border:1px solid var(--nx-line,#2a4362);background:var(--nx-surface-2,#14263d);color:var(--nx-text,#eef3f8);font:inherit;cursor:pointer}' +
      '.nx-media-eps button:hover{border-color:var(--nx-gold,#f2c14e)}' +
      '.nx-media-eps button[aria-current="true"]{border-color:var(--nx-gold,#f2c14e);box-shadow:0 0 0 2px rgba(242,193,78,.45)}' +
      '.nx-media-eps .nx-meta{display:block;font-size:.85rem;color:var(--nx-dim,#c2cedb)}' +
      '.nx-media audio{width:100%;margin:8px 0}' +
      '.nx-media-status{min-height:1.4em;color:var(--nx-dim,#c2cedb)}' +
      '.nx-media-cols{display:grid;grid-template-columns:1fr 1fr;gap:var(--nx-s5,24px)}' +
      '.nx-media-cols>div{min-width:0}.nx-mp>*{min-width:0}' +
      '.nx-media-cols .nx-media-frame{aspect-ratio:auto;height:352px}' +
      '.nx-media-spotify{width:100%;height:352px;border:0;border-radius:12px;display:block}' +
      '@media (max-width:760px){.nx-media-cols{grid-template-columns:minmax(0,1fr)}.nx-media-cols .nx-media-frame{aspect-ratio:16/9;height:auto}}' +
      '.nx-mp{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:var(--nx-s5,24px);margin-top:12px}' +
      '@media (max-width:860px){.nx-mp{grid-template-columns:minmax(0,1fr)}.nx-mp-now{position:static!important}}' +
      '.nx-mp-now{background:linear-gradient(145deg,#1a2f4d 0%,#14263d 45%,#2a2140 100%);border:1px solid var(--nx-gold,#f2c14e);border-radius:16px;padding:20px;align-self:start;position:sticky;top:12px}' +
      '.nx-mp-eq{display:flex;gap:4px;align-items:flex-end;height:36px;margin:0 0 10px}' +
      '.nx-mp-eq i{display:block;width:6px;background:var(--nx-gold,#f2c14e);border-radius:3px;height:8px;opacity:.55}' +
      '.nx-mp.is-playing .nx-mp-eq i{opacity:1;animation:nxmp 900ms ease-in-out infinite alternate}' +
      '.nx-mp.is-playing .nx-mp-eq i:nth-child(2){animation-delay:-.3s}.nx-mp.is-playing .nx-mp-eq i:nth-child(3){animation-delay:-.6s}.nx-mp.is-playing .nx-mp-eq i:nth-child(4){animation-delay:-.15s}.nx-mp.is-playing .nx-mp-eq i:nth-child(5){animation-delay:-.45s}' +
      '@keyframes nxmp{from{height:6px}to{height:34px}}' +
      '@media (prefers-reduced-motion:reduce){.nx-mp.is-playing .nx-mp-eq i{animation:none;height:22px}}' +
      '.nx-mp-label{font-size:.8rem;letter-spacing:.12em;text-transform:uppercase;color:var(--nx-dim,#c2cedb);margin:0}' +
      '.nx-mp-title{font-size:1.45rem;font-weight:700;line-height:1.25;color:var(--nx-text,#eef3f8);margin:4px 0 14px;overflow-wrap:anywhere}' +
      '.nx-mp-btns{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0}' +
      '.nx-mp-btns button{min-height:52px;min-width:52px;border-radius:14px;border:2px solid var(--nx-gold,#f2c14e);background:transparent;color:var(--nx-gold,#f2c14e);font:700 1.1rem var(--nx-font,system-ui,sans-serif);cursor:pointer;padding:0 14px}' +
      '.nx-mp-btns button:hover{background:rgba(242,193,78,.14)}' +
      '.nx-mp-btns .nx-mp-play{flex:1 1 120px;background:var(--nx-gold,#f2c14e);color:var(--nx-on-gold,#111)}' +
      '.nx-mp-btns .nx-mp-play:hover{background:var(--nx-gold-soft,#f7dc94)}' +
      '.nx-mp-btns button[aria-pressed="true"]{background:rgba(242,193,78,.25)}' +
      '.nx-mp-seek{width:100%;accent-color:var(--nx-gold,#f2c14e);height:32px;margin:0}' +
      '.nx-mp-time{display:flex;justify-content:space-between;font-size:.9rem;color:var(--nx-dim,#c2cedb);font-variant-numeric:tabular-nums}' +
      '.nx-mp-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}' +
      '.nx-mp-tabs button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--nx-line,#2a4362);background:var(--nx-surface-2,#14263d);color:var(--nx-text,#eef3f8);font:inherit;cursor:pointer}' +
      '.nx-mp-tabs button[aria-pressed="true"]{background:var(--nx-gold,#f2c14e);border-color:var(--nx-gold,#f2c14e);color:var(--nx-on-gold,#111);font-weight:700}' +
      '.nx-mp-list{list-style:none;margin:0;padding:0;max-height:430px;overflow:auto;display:flex;flex-direction:column;gap:6px}' +
      '.nx-mp-list button{width:100%;text-align:left;min-height:48px;padding:8px 12px;border-radius:10px;border:1px solid var(--nx-line,#2a4362);background:var(--nx-surface-2,#14263d);color:var(--nx-text,#eef3f8);font:inherit;cursor:pointer;display:flex;gap:10px;align-items:baseline}' +
      '.nx-mp-list button:hover{border-color:var(--nx-gold,#f2c14e)}' +
      '.nx-mp-list button[aria-current="true"]{border-color:var(--nx-gold,#f2c14e);box-shadow:0 0 0 2px rgba(242,193,78,.45);font-weight:700}' +
      '.nx-mp-list button span:last-child{min-width:0;overflow-wrap:anywhere}.nx-mp-list .n{min-width:2.2em;text-align:right;color:var(--nx-dim,#c2cedb);font-weight:400}' +
      '.nx-media-list{margin:0 0 8px;padding-left:1.2em;line-height:1.7}.nx-media-list a{display:inline-block;padding:6px 0}' +
      '.nx-media-sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}';
    document.head.appendChild(s);
  }

  function section(slot, title, intro) {
    var n = ++uid, hid = 'nx-media-h-' + n;
    slot.innerHTML = '';
    slot.hidden = false;
    slot.classList.add('nx-media');
    slot.setAttribute('role', 'region');
    slot.setAttribute('aria-labelledby', hid);
    var h = el('h2', { id: hid, text: title });
    var card = el('div', { 'class': 'nx-media-card' }, [h, el('p', { text: intro })]);
    slot.appendChild(card);
    return card;
  }

  /* Load an iframe only when the visitor scrolls near it (saves data, no tracking until needed). */
  function lazyFrame(box, src, title, allow, cls) {
    var done = false;
    function load() {
      if (done) return; done = true;
      box.appendChild(el('iframe', { 'class': cls || null, src: src, title: title, loading: 'lazy', allow: allow || '', referrerpolicy: 'strict-origin-when-cross-origin', allowfullscreen: !!allow }));
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); load(); }
      }, { rootMargin: '400px' });
      io.observe(box);
    } else load();
  }

  function youtube(card, id, title) {
    var box = el('div', { 'class': 'nx-media-frame' });
    card.appendChild(box);
    lazyFrame(box,
      'https://www.youtube-nocookie.com/embed/videoseries?list=' + encodeURIComponent(id),
      title,
      'accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
    card.appendChild(el('ul', { 'class': 'nx-media-links' }, [
      el('li', {}, [el('a', { href: 'https://www.youtube.com/playlist?list=' + encodeURIComponent(id), target: '_blank', rel: 'noopener', text: 'Open this playlist on YouTube (new tab)' })])
    ]));
  }

  /* ---------- slot: general YouTube video playlist ---------- */
  function buildVideo(slot) {
    var id = slot.getAttribute('data-playlist') || CONFIG.YOUTUBE_VIDEO_PLAYLIST_ID;
    if (!ID_RE.test(id || '')) { slot.hidden = true; return; }   // empty = tastefully hidden
    var card = section(slot, 'Watch: the Federation video playlist', 'Videos from Roger and the Federation. Free, no tracking.');
    youtube(card, id, 'Next-Xus Federation video playlist (YouTube)');
  }

  /* ---------- slot: podcast ---------- */
  function fmtDur(s) {
    if (!s) return '';
    if (/^\d+$/.test(s)) { var t = +s, m = Math.floor(t / 60), sec = t % 60; return m + ' min ' + (sec < 10 ? '0' : '') + sec + ' s'; }
    return s;
  }
  function parseFeed(xml) {
    var doc = new DOMParser().parseFromString(xml, 'application/xml');
    if (doc.getElementsByTagName('parsererror').length) throw new Error('feed parse error');
    var out = [];
    Array.prototype.forEach.call(doc.getElementsByTagName('item'), function (it) {
      function txt(name) { var n = it.getElementsByTagName(name)[0]; return n ? (n.textContent || '').trim() : ''; }
      var enc = it.getElementsByTagName('enclosure')[0];
      var url = enc && enc.getAttribute('url');
      if (!url || !/^https:\/\//.test(url)) return;
      out.push({ title: txt('title'), url: url, date: txt('pubDate'), dur: txt('itunes:duration') });
    });
    return out;
  }
  function episodePlayer(card) {
    card.appendChild(el('h3', { text: 'Ring of 12 episodes, played right here' }));
    var status = el('p', { 'class': 'nx-media-status', role: 'status', 'aria-live': 'polite', text: 'Loading episodes\u2026' });
    var audio = el('audio', { controls: true, preload: 'none', 'aria-label': 'Ring of 12 podcast episode player' });
    var list = el('ul', { 'class': 'nx-media-eps' });
    card.appendChild(status); card.appendChild(audio); card.appendChild(list);
    var eps = [], cur = -1;
    function play(i) {
      cur = (i + eps.length) % eps.length;
      audio.src = eps[cur].url; audio.play().catch(function () {});
      status.textContent = 'Now playing: ' + eps[cur].title;
      Array.prototype.forEach.call(list.querySelectorAll('button'), function (b, k) { if (k === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    }
    audio.addEventListener('ended', function () { if (cur < eps.length - 1) play(cur + 1); });
    fetch(CONFIG.PODCAST_FEED).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (x) {
        eps = parseFeed(x);
        if (!eps.length) throw new Error('no episodes');
        eps.forEach(function (e, i) {
          var meta = [e.date ? new Date(e.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '', fmtDur(e.dur)].filter(Boolean).join(' \u00b7 ');
          var b = el('button', { type: 'button' }, [document.createTextNode((i + 1) + '. ' + e.title), el('span', { 'class': 'nx-meta', text: meta })]);
          b.addEventListener('click', function () { play(i); });
          list.appendChild(el('li', {}, [b]));
        });
        status.textContent = eps.length + ' episodes. Choose one to play.';
      })
      .catch(function () {
        audio.hidden = true; list.hidden = true;
        status.innerHTML = '';
        status.appendChild(document.createTextNode('The episode list could not load here. '));
        status.appendChild(el('a', { href: CONFIG.PODCAST_CENTER, text: 'Open the Podcast Center' }));
        status.appendChild(document.createTextNode('.'));
      });
  }
  function buildPodcast(slot) {
    var card = section(slot, 'Listen: the Next-Xus podcast', 'Two places to hear it, side by side: our Spotify show and Roger\u2019s YouTube podcast playlist. Below them is our own free episode player. No tracking from us.');
    var yt = slot.getAttribute('data-playlist') || CONFIG.YOUTUBE_PODCAST_PLAYLIST_ID;
    var sp = slot.getAttribute('data-spotify') || CONFIG.SPOTIFY_PODCAST_SHOW_ID;
    var hasYt = ID_RE.test(yt || ''), hasSp = ID_RE.test(sp || '');
    var cols = el('div', { 'class': hasYt && hasSp ? 'nx-media-cols' : '' });
    if (hasSp) {
      var cs = el('div', {}, [el('h3', { text: 'On Spotify: Ring of 12' })]);
      var box = el('div', {});
      cs.appendChild(box);
      lazyFrame(box, 'https://open.spotify.com/embed/show/' + encodeURIComponent(sp), 'Ring of 12 podcast on Spotify', 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture', 'nx-media-spotify');
      cs.appendChild(el('ul', { 'class': 'nx-media-links' }, [el('li', {}, [el('a', { href: 'https://open.spotify.com/show/' + encodeURIComponent(sp), target: '_blank', rel: 'noopener', text: 'Open on Spotify (new tab)' })])]));
      cols.appendChild(cs);
    }
    if (hasYt) {
      var cy = el('div', {}, [el('h3', { text: 'On YouTube: podcast playlist' })]);
      youtube(cy, yt, 'Roger\u2019s podcast playlist on YouTube');
      cols.appendChild(cy);
    }
    if (cols.childNodes.length) card.appendChild(cols);
    episodePlayer(card);
    card.appendChild(el('ul', { 'class': 'nx-media-links' }, [
      el('li', {}, [el('a', { href: CONFIG.PODCAST_CENTER, text: 'Podcast Center' })]),
      el('li', {}, [el('a', { href: CONFIG.PODCAST_FEED, text: 'RSS feed for your podcast app' })])
    ]));
  }

  /* ---------- slot: our own music player ---------- */
  function fmtTime(t) {
    if (!isFinite(t) || t < 0) return '0:00';
    var m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function buildMusic(slot) {
    var card = section(slot, 'Play: Roger\u2019s music', 'Our own music player with every Federation song, free and without tracking. Choose a song, or press Play to start at the top.');
    var tracks = [], view = [], cur = -1, filter = 'all', shuffle = false;
    var wrap = el('div', { 'class': 'nx-mp' });
    var status = el('p', { 'class': 'nx-media-sr', role: 'status', 'aria-live': 'polite' });
    var audio = el('audio', { preload: 'none' });
    var eq = el('div', { 'class': 'nx-mp-eq', 'aria-hidden': 'true' }, [el('i'), el('i'), el('i'), el('i'), el('i')]);
    var title = el('p', { 'class': 'nx-mp-title', text: 'Loading songs\u2026' });
    var prev = el('button', { type: 'button', 'aria-label': 'Previous song', text: '\u23EE' });
    var play = el('button', { type: 'button', 'class': 'nx-mp-play', text: '\u25B6 Play' });
    var next = el('button', { type: 'button', 'aria-label': 'Next song', text: '\u23ED' });
    var shuf = el('button', { type: 'button', 'aria-pressed': 'false', 'aria-label': 'Shuffle', title: 'Shuffle', text: '\u21C4' });
    var seek = el('input', { type: 'range', 'class': 'nx-mp-seek', min: '0', max: '100', value: '0', step: '1', 'aria-label': 'Seek in song', 'aria-valuetext': '0:00' });
    var tcur = el('span', { text: '0:00' }), tdur = el('span', { text: '0:00' });
    var now = el('div', { 'class': 'nx-mp-now' }, [
      eq, el('p', { 'class': 'nx-mp-label', text: 'Now playing' }), title,
      el('div', { 'class': 'nx-mp-btns' }, [prev, play, next, shuf]),
      seek, el('div', { 'class': 'nx-mp-time', 'aria-hidden': 'true' }, [tcur, tdur])
    ]);
    var tabs = el('div', { 'class': 'nx-mp-tabs', role: 'group', 'aria-label': 'Song sections' });
    var list = el('ul', { 'class': 'nx-mp-list', 'aria-label': 'Songs' });
    var right = el('div', {}, [tabs, list]);
    wrap.appendChild(now); wrap.appendChild(right);
    card.appendChild(wrap); card.appendChild(status); card.appendChild(audio);

    function setPlaying(p) {
      wrap.classList.toggle('is-playing', p);
      play.textContent = p ? '\u275A\u275A Pause' : '\u25B6 Play';
    }
    function curTrack() { return view[cur]; }
    function renderList() {
      list.innerHTML = '';
      view.forEach(function (t, i) {
        var b = el('button', { type: 'button' }, [el('span', { 'class': 'n', text: (i + 1) + '.' }), el('span', { text: t.title })]);
        if (t === curTrack()) b.setAttribute('aria-current', 'true');
        b.addEventListener('click', function () { playIdx(i); });
        list.appendChild(el('li', {}, [b]));
      });
    }
    function playIdx(i) {
      if (!view.length) return;
      cur = (i + view.length) % view.length;
      var t = view[cur];
      audio.src = CONFIG.MUSIC_AUDIO_BASE + encodeURIComponent(t.file);
      audio.play().catch(function () {});
      title.textContent = t.title;
      status.textContent = 'Now playing: ' + t.title;
      if ('mediaSession' in navigator && window.MediaMetadata) {
        navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: 'Roger Keyserling and AI', album: 'Next-Xus Music' });
      }
      Array.prototype.forEach.call(list.querySelectorAll('button'), function (b, k) { if (k === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    }
    function step(d) {
      if (!view.length) return;
      if (shuffle && d > 0 && view.length > 1) { var r; do { r = Math.floor(Math.random() * view.length); } while (r === cur); playIdx(r); }
      else playIdx(cur < 0 ? 0 : cur + d);
    }
    play.addEventListener('click', function () { if (cur < 0) playIdx(0); else if (audio.paused) audio.play().catch(function () {}); else audio.pause(); });
    prev.addEventListener('click', function () { if (audio.currentTime > 4) audio.currentTime = 0; else step(-1); });
    next.addEventListener('click', function () { step(1); });
    shuf.addEventListener('click', function () { shuffle = !shuffle; shuf.setAttribute('aria-pressed', String(shuffle)); status.textContent = shuffle ? 'Shuffle on' : 'Shuffle off'; });
    audio.addEventListener('play', function () { setPlaying(true); });
    audio.addEventListener('pause', function () { setPlaying(false); });
    audio.addEventListener('ended', function () { step(1); });
    audio.addEventListener('error', function () { if (cur >= 0) { status.textContent = 'This song could not be played right now.'; setPlaying(false); } });
    audio.addEventListener('loadedmetadata', function () { seek.max = String(Math.floor(audio.duration) || 100); tdur.textContent = fmtTime(audio.duration); });
    audio.addEventListener('timeupdate', function () {
      if (!seeking) seek.value = String(Math.floor(audio.currentTime));
      tcur.textContent = fmtTime(audio.currentTime);
      seek.setAttribute('aria-valuetext', fmtTime(audio.currentTime) + ' of ' + fmtTime(audio.duration));
    });
    var seeking = false;
    seek.addEventListener('input', function () { seeking = true; tcur.textContent = fmtTime(+seek.value); });
    seek.addEventListener('change', function () { audio.currentTime = +seek.value; seeking = false; });

    function applyFilter(f) {
      filter = f;
      var playing = curTrack();
      view = tracks.filter(function (t) { return f === 'all' || t.genre === f; });
      cur = playing ? view.indexOf(playing) : -1;
      Array.prototype.forEach.call(tabs.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-f') === f)); });
      renderList();
      status.textContent = 'Showing ' + view.length + ' songs.';
    }
    function mkTab(f, label) {
      var b = el('button', { type: 'button', 'data-f': f, 'aria-pressed': 'false', text: label });
      b.addEventListener('click', function () { applyFilter(f); });
      tabs.appendChild(b);
    }

    fetch(CONFIG.MUSIC_PLAYLIST).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) {
        tracks = (j || []).filter(function (t) { return t && t.file && t.title; });
        if (!tracks.length) throw new Error('empty');
        mkTab('all', 'All songs (' + tracks.length + ')');
        CONFIG.MUSIC_GENRES.forEach(function (g) {
          var n = tracks.filter(function (t) { return t.genre === g[0]; }).length;
          if (n) mkTab(g[0], g[1] + ' (' + n + ')');
        });
        if (tabs.childNodes.length < 2) tabs.hidden = true;
        title.textContent = 'Press Play to start';
        applyFilter('all');
      })
      .catch(function () {
        title.textContent = 'The song list could not load here.';
        right.innerHTML = '';
        right.appendChild(el('p', {}, [document.createTextNode('You can still '), el('a', { href: CONFIG.MUSIC_PLAYER, text: 'open the full music player' }), document.createTextNode('.')]));
        play.disabled = prev.disabled = next.disabled = shuf.disabled = seek.disabled = true;
      });

    var more = [
      el('li', {}, [el('a', { href: CONFIG.MUSIC_PLAYER, text: 'Classic music player page' })]),
      el('li', {}, [el('a', { href: CONFIG.MUSIC_HOME, text: 'Next-Xus Music home' })])
    ];
    card.appendChild(el('ul', { 'class': 'nx-media-links' }, more));
    if (ID_RE.test(CONFIG.SPOTIFY_ARTIST_ID || '')) {
      card.appendChild(el('h3', { text: 'Roger on Spotify' }));
      var sb = el('div', {});
      card.appendChild(sb);
      lazyFrame(sb, 'https://open.spotify.com/embed/artist/' + encodeURIComponent(CONFIG.SPOTIFY_ARTIST_ID), 'Roger Keyserling on Spotify', 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture', 'nx-media-spotify');
    }
  }

  /* ---------- slot: Academia.edu link card ---------- */
  function buildAcademia(slot) {
    var card = section(slot, 'Read: Roger\u2019s research papers', 'Independent research under the HumanCodex label, published on Academia.edu. Academia.edu cannot be shown inside our pages, so these links open it in a new tab.');
    var items = CONFIG.ACADEMIA_FEATURED.map(function (p) {
      return el('li', {}, [el('a', { href: p[1], target: '_blank', rel: 'noopener', text: p[0] + ' (opens Academia.edu in a new tab)' })]);
    });
    card.appendChild(el('h3', { text: 'Featured papers' }));
    card.appendChild(el('ul', { 'class': 'nx-media-list' }, items));
    card.appendChild(el('ul', { 'class': 'nx-media-links' }, [
      el('li', {}, [el('a', { href: CONFIG.ACADEMIA_PROFILE, target: '_blank', rel: 'noopener', text: 'All papers on Roger\u2019s Academia.edu profile (new tab)' })])
    ]));
  }

  /* ---------- slot: NotebookLM notebooks (floating window; Google forbids framing) ---------- */
  var NB_URL_RE = /^https:\/\/(notebooklm|notebook)\.google\.com\/notebook\/[0-9a-f-]{36}([/?#][^\s"'<>]*)?$/i;
  var nbCache = null;
  function loadNotebooks() {
    if (nbCache) return nbCache;
    nbCache = fetch(CONFIG.NOTEBOOKS_URL).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        var host = (location.hostname || '').replace(/^www\./, '');
        var mine = ((d.sites || {})[host] || []).concat(d.shared || []);
        return mine.filter(function (n) { return n && n.name && NB_URL_RE.test(n.url || ''); });
      }).catch(function () { return []; });
    return nbCache;
  }
  var nbCount = 0;
  function nbPopup(nb) {
    // A wide window, about a quarter of the screen high, docked at the bottom, like a mini browser.
    var sw = (window.screen && screen.availWidth) || 1280, sh = (window.screen && screen.availHeight) || 800;
    var W = Math.min(Math.round(sw * 0.7), 1000), H = Math.max(360, Math.round(sh * 0.3));
    var i = (nbCount++) % 6;
    var left = Math.max(0, Math.round((sw - W) / 2) - i * 24), top = Math.max(0, sh - H - i * 24);
    return window.open(nb.url, 'nxnb_' + encodeURIComponent(nb.name).slice(0, 40), 'popup,width=' + W + ',height=' + H + ',left=' + left + ',top=' + top);
  }
  function nbFind(list, q) {
    q = (q || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!q) return null;
    var best = null, bl = 0;
    list.forEach(function (n) {
      (n.topics || []).concat([n.name]).forEach(function (k) {
        k = String(k).toLowerCase();
        if (k && (q === k || q.indexOf(k) >= 0 || (q.length > 2 && k.indexOf(q) >= 0)) && k.length > bl) { best = n; bl = k.length; }
      });
    });
    return best;
  }
  // For other pages (for example a blog info page): window.nxNotebooks.open('gravity') opens the notebook whose topics match.
  window.nxNotebooks = {
    find: function (q) { return loadNotebooks().then(function (l) { return nbFind(l, q); }); },
    open: function (q) { return loadNotebooks().then(function (l) { var n = nbFind(l, q); return n ? (nbPopup(n) || null) : null; }); }
  };
  function buildNotebook(slot) {
    slot.hidden = true;
    return loadNotebooks().then(function (list) {
      if (!list.length) return;                       // no links yet: stay hidden
      var card = section(slot, 'Ask the notebook: Gemini NotebookLM', 'Our research notebooks, with audio and video overviews. Google does not allow notebooks to sit inside other pages, so each one opens in a small floating window at the bottom of your screen. Google may ask you to sign in.');
      var status = el('p', { 'class': 'nx-media-status', role: 'status', 'aria-live': 'polite' });
      var ul = el('ul', { 'class': 'nx-media-eps' });
      list.forEach(function (n) {
        var b = el('button', { type: 'button' }, [document.createTextNode('Open: ' + n.name), n.about ? el('span', { 'class': 'nx-meta', text: n.about }) : null]);
        b.addEventListener('click', function () {
          var w = nbPopup(n);
          if (w) { try { w.focus(); } catch (e) {} status.textContent = 'Opened ' + n.name + ' in a floating window.'; }
          else { status.innerHTML = ''; status.appendChild(document.createTextNode('Your browser blocked the floating window. Allow pop-ups for this site, or ')); status.appendChild(el('a', { href: n.url, target: '_blank', rel: 'noopener', text: 'open ' + n.name + ' in a new tab' })); status.appendChild(document.createTextNode('.')); }
        });
        ul.appendChild(el('li', {}, [b]));
      });
      card.appendChild(ul); card.appendChild(status);
    });
  }

  var BUILD = { video: buildVideo, podcast: buildPodcast, notebook: buildNotebook, academia: buildAcademia, music: buildMusic };

  function init() {
    var slots = document.querySelectorAll('[data-nx-media]');
    if (!slots.length) return;
    css();
    Array.prototype.forEach.call(slots, function (s) {
      var f = BUILD[s.getAttribute('data-nx-media')];
      if (f) { try { f(s); } catch (e) { /* leave the plain-link fallback in place */ } }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

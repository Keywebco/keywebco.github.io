/* Next-Xus Federation shared chrome: one top bar and one footer for every site.
   Served from https://next-xus.net/federation-ui/chrome.js
   Zero dependencies, no tracking. One fetch, only when the menu search
   is used: federation-ui/search-index.json from next-xus.net. Pair it with theme.css.
   Optional: <body data-nx-site="home|codex|dragons|music|business|info">
   marks the current site. Without it the site is worked out from the address.
   Add data-nx-chrome="off" to <body> (or ?embed=1 in the address) to skip it. */
(function () {
  'use strict';
  if (window.__nxChrome) return;
  window.__nxChrome = true;

  var LINKS = [
    { id: 'home',     label: 'Home',     href: 'https://next-xus.net/' },
    { id: 'codex',    label: 'Codex',    href: 'https://next-xus.org/' },
    { id: 'dragons',  label: 'Dragons',  href: 'https://next-xus.net/dragon/' },
    { id: 'music',    label: 'Music',    href: 'https://next-xus.net/nextxus-music/' },
    { id: 'business', label: 'Business', href: 'https://next-xus.biz/' },
    { id: 'info',     label: 'Info',     href: 'https://next-xus.info/' }
  ];
  var FOOT_EXTRA = [
    { label: 'Comic Library', href: 'https://next-xus.net/comic-library/' },
    { label: 'Galactic Library', href: 'https://next-xus.org/library/' },
    { label: 'System Directory', href: 'https://next-xus.info/federation-directory.html' },
    { label: 'Code on GitHub', href: 'https://github.com/Keywebco' },
    { label: 'Contact', href: 'mailto:keywebco@gmail.com' }
  ];

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function currentSite(body) {
    var forced = body.getAttribute('data-nx-site');
    if (forced) return forced;
    var h = location.hostname.replace(/^www\./, '');
    var p = location.pathname;
    if (h === 'next-xus.org') return 'codex';
    if (h === 'next-xus.biz') return 'business';
    if (h === 'next-xus.info') return 'info';
    if (h === 'next-xus.net' || h === 'keywebco.github.io') {
      if (p.indexOf('/dragon/') === 0) return 'dragons';
      if (p.indexOf('/nextxus-music/') === 0) return 'music';
      if (p === '/' || p === '/index.html') return 'home';
    }
    return '';
  }

  function findMain() {
    var m = document.querySelector('main');
    if (!m) return null;
    if (!m.id) m.id = 'nx-main';
    return m;
  }

  function build() {
    var body = document.body;
    if (!body) return;
    if (body.getAttribute('data-nx-chrome') === 'off') return;
    try { if (new URLSearchParams(location.search).get('embed') === '1') return; } catch (e) {}
    if (body.classList.contains('embed')) return;
    if (document.querySelector('.nx-bar.nx-js')) return;

    var site = currentSite(body);
    var main = findMain();

    // Skip link: reuse the page's own one if it has it, otherwise make one.
    var skip = null;
    var anchors = body.querySelectorAll('a[href^="#"]');
    for (var i = 0; i < anchors.length; i++) {
      if (/skip/i.test(anchors[i].textContent) && /main|content/i.test(anchors[i].textContent + anchors[i].getAttribute('href'))) { skip = anchors[i]; break; }
    }
    if (!skip && main) {
      skip = document.createElement('a');
      skip.href = '#' + main.id;
      skip.textContent = 'Skip to main content';
    }
    if (skip) skip.classList.add('nx-skip');

    var items = LINKS.map(function (l) {
      var cur = l.id === site ? ' aria-current="page"' : '';
      return '<li><a href="' + esc(l.href) + '"' + cur + '>' + esc(l.label) + '</a></li>';
    }).join('');

    var bar = document.createElement('div');
    bar.className = 'nx-bar nx-js';
    bar.innerHTML =
      '<nav class="nx-bar-inner" aria-label="Next-Xus Federation">' +
        '<a class="nx-brand" href="https://next-xus.net/"><span class="nx-mark" aria-hidden="true">NX</span>Next-Xus Federation</a>' +
        '<button type="button" class="nx-toggle" aria-expanded="false" aria-controls="nx-links">Menu</button>' +
        '<ul class="nx-links" id="nx-links">' + items + '</ul>' +
      '</nav>';

    body.insertBefore(bar, body.firstChild);
    if (skip) body.insertBefore(skip, bar);

    var toggle = bar.querySelector('.nx-toggle');
    function setOpen(open) {
      bar.classList.toggle('nx-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? 'Close menu' : 'Menu';
    }
    toggle.addEventListener('click', function () { setOpen(!bar.classList.contains('nx-open')); });
    bar.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && bar.classList.contains('nx-open')) { setOpen(false); toggle.focus(); }
    });

    var foot = document.createElement('div');
    foot.className = 'nx-foot';
    foot.setAttribute('role', 'region');
    foot.setAttribute('aria-label', 'Next-Xus Federation footer');
    var footLinks = LINKS.concat(FOOT_EXTRA).map(function (l) {
      return '<li><a href="' + esc(l.href) + '">' + esc(l.label) + '</a></li>';
    }).join('');
    foot.innerHTML =
      '<div class="nx-foot-inner">' +
        '<div><p class="nx-foot-brand">Next-Xus HumanCodex Federation</p>' +
        '<p class="nx-foot-motto">Truth Before Comfort. Own your code.</p>' +
        '<p>Free, open and static. No subscriptions. No tracking.</p></div>' +
        '<ul>' + footLinks + '</ul>' +
      '</div>';
    body.appendChild(foot);

    // Remove the no-JavaScript fallback bar if a page included one outside <noscript>.
    var fallback = body.querySelectorAll('.nx-bar:not(.nx-js)');
    for (var j = 0; j < fallback.length; j++) fallback[j].parentNode.removeChild(fallback[j]);
  }


  /* ---- Thorough Federation menu (Dec 27, 2026, Roger's design) ----
     One tree directory of everything, shared by all four sites.
     Narrow, lightly shaded, transparent box; big easy letters;
     popup search: Federation only, or the whole Web. */
  var MENU = [
    ['The Four Sites', [
      ['Home — next-xus.net', 'https://next-xus.net/'],
      ['Codex & Library — next-xus.org', 'https://next-xus.org/'],
      ['Business & Systems — next-xus.biz', 'https://next-xus.biz/'],
      ['Guides & Satellites — next-xus.info', 'https://next-xus.info/'],
      ['Hydra — talk to her', 'https://nhcf-hydra.vercel.app/']
    ]],
    ['Ask & Talk', [
      ['Hydra', 'https://nhcf-hydra.vercel.app/'],
      ['Ask the Ring of Twelve', 'https://next-xus.net/ring-of-12/ask.html'],
      ['Federation Chat', 'https://next-xus.net/nextxus-chat/'],
      ['The Shared Mind — Sim room', 'https://next-xus.net/nextxus-sim/'],
      ['Council Chamber', 'https://next-xus.net/nextxus-agent-zero/council-chamber/']
    ]],
    ['Read & Learn', [
      ['Comic Library — the directives in pictures', 'https://next-xus.net/comic-library/'],
      ['Galactic Library', 'https://next-xus.org/library/'],
      ['Blog', 'https://next-xus.net/nextxus-blog/'],
      ['Archives', 'https://next-xus.net/nextxus-archives/'],
      ['Research Hub', 'https://next-xus.net/nextxus-research-hub/'],
      ['AI Courses', 'https://next-xus.net/nextxus-ai-course-hub/'],
      ["Academia Research Center — Roger's papers", 'https://next-xus.info/academia-center.html'],
      ['Papers on Academia.edu', 'https://independent.academia.edu/RogerKeyserling'],
      ['HumanCodex Blog — Blogspot', 'https://humancodexnextxus.blogspot.com/'],
      ['Magazines on Flipboard', 'https://flipboard.com/@NextXus']
    ]],
    ['Make & Do — Tools', [
      ['All Tools', 'https://next-xus.net/nextxus-tools/'],
      ['Story Engine Blueprint — writer', 'https://next-xus.net/nextxus-tools/story-engine-blueprint/'],
      ['Story Engine — Federation edition', 'https://next-xus.net/nextxus-tools/story-engine-blueprint/federation.html'],
      ['Video Background Maker', 'https://next-xus.net/nextxus-tools/video-background-maker.html'],
      ['Sovereign Tools', 'https://next-xus.net/sovereigntools/'],
      ['Build a Website', 'https://next-xus.net/nextxus-build-website/']
    ]],
    ['Play — Games', [
      ['All Games', 'https://next-xus.net/NextGames/'],
      ['Mastery Games — Bingo & Match-3', 'https://next-xus.net/NextGames/mastery-games/'],
      ['Dragons', 'https://next-xus.net/dragon/']
    ]],
    ['Listen — Music & Podcast', [
      ['Music Home', 'https://next-xus.net/nextxus-music/'],
      ['Music Player', 'https://next-xus.net/nextxus-music/player.html'],
      ['Podcast Center', 'https://next-xus.net/nextxus-music/podcast.html'],
      ['YouTube — Keyhole Today', 'https://www.youtube.com/@keyholetoday']
    ]],
    ['Buy — Tokens & Store', [
      ['Sovereign Store — tokens', 'https://next-xus.biz/sovereign-store.html'],
      ['Bulk Store — Pick, Pay, We Fill', 'https://next-xus.net/bulk-store/'],
      ['Store', 'https://next-xus.net/store.html'],
      ['Business & Systems', 'https://next-xus.biz/']
    ]],
    ['The Federation Itself', [
      ['Senate', 'https://next-xus.net/nextxus-senate/'],
      ["God's Eye — every node, one page", 'https://next-xus.net/federation-gods-eye/'],
      ['System Directory', 'https://next-xus.info/federation-directory.html'],
      ['Universe Hub', 'https://next-xus.net/nextxus-agent-zero/universe/'],
      ['Microsites', 'https://next-xus.net/nextxus-agent-zero/microsites/'],
      ['How We Work — Process', 'https://next-xus.net/nextxus-process/'],
      ['Data Layouts — YAML', 'https://next-xus.net/nextxus-yaml/']
    ]],
    ['Code & Records — GitHub', [
      ['All Code — Keywebco', 'https://github.com/Keywebco'],
      ['The Brain', 'https://github.com/Keywebco/nextxus-brain'],
      ['YAML Database', 'https://github.com/Keywebco/nextxus-yaml']
    ]]
  ];

  function buildMenu() {
    if (document.querySelector('.nx-menu-btn')) return;
    if (document.body && document.body.getAttribute('data-nx-chrome') === 'off') return;
    try { if (new URLSearchParams(location.search).get('embed') === '1') return; } catch (e) {}
    var style = document.createElement('style');
    style.textContent =
      '.nx-menu-btn{position:fixed;right:14px;bottom:14px;z-index:99999;font:700 18px/1.2 system-ui,sans-serif;display:flex;align-items:center;gap:10px;' +
      'padding:14px 20px;border-radius:999px;border:2px solid rgba(212,175,55,.9);cursor:pointer;' +
      'background:rgba(10,16,32,.82);color:#fff;box-shadow:0 4px 18px rgba(0,0,0,.45)}' +
      '.nx-menu-btn img{width:38px;height:38px;border-radius:50%;object-fit:cover;border:2px solid rgba(212,175,55,.9);flex:0 0 auto;background:#120e2e}' +
      '#kidsFloat{display:none!important}' +
      '.nx-menu-btn:focus-visible{outline:3px solid #ffd75e;outline-offset:2px}' +
      '.nx-menu{box-sizing:border-box;position:fixed;right:10px;bottom:74px;z-index:99999;width:min(350px,94vw);max-height:82vh;overflow:auto;' +
      'background:rgba(12,18,36,.88);backdrop-filter:blur(6px);border:1px solid rgba(212,175,55,.55);border-radius:14px;' +
      'padding:14px 16px;color:#fff;font:17px/1.45 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.5)}' +
      '.nx-menu[hidden]{display:none}' +
      '.nx-menu h2{font-size:19px;margin:0 0 4px;color:#ffd75e}' +
      '.nx-menu p{margin:0 0 10px;font-size:14px;color:#dbe4ff}' +
      '.nx-menu input{width:100%;box-sizing:border-box;font-size:17px;padding:10px;border-radius:8px;border:1px solid #8fa3d9;margin-bottom:8px}' +
      '.nx-menu .nx-searchrow{display:flex;gap:8px;margin-bottom:12px}' +
      '.nx-menu .nx-searchrow button{flex:1;font:700 15px system-ui,sans-serif;padding:10px 6px;border-radius:8px;cursor:pointer;' +
      'border:1px solid rgba(212,175,55,.8);background:rgba(212,175,55,.16);color:#fff}' +
      '.nx-menu details{border-top:1px solid rgba(255,255,255,.18);padding:6px 0}' +
      '.nx-menu summary{cursor:pointer;font-weight:700;font-size:17px;padding:6px 2px;color:#ffe9a8}' +
      '.nx-menu ul{list-style:none;margin:4px 0 8px;padding:0 0 0 14px;border-left:2px solid rgba(212,175,55,.4)}' +
      '.nx-menu li{margin:2px 0}' +
      '.nx-menu a{color:#fff;text-decoration:none;display:block;padding:7px 8px;border-radius:6px}' +
      '.nx-menu a:hover,.nx-menu a:focus{background:rgba(212,175,55,.22);outline:none}' +
      '.nx-results{margin:0 0 12px}.nx-results h3{font-size:15px;margin:0 0 4px;color:#ffd75e}' +
      '.nx-results ul{list-style:none;margin:0;padding:0}.nx-results li{margin:2px 0}' +
      '.nx-results a{color:#fff;text-decoration:none;display:block;padding:8px;border-radius:6px;background:rgba(212,175,55,.12)}' +
      '.nx-results a:hover,.nx-results a:focus{background:rgba(212,175,55,.28);outline:none}' +
      '.nx-results .nx-where{display:block;font-size:13px;color:#dbe4ff}';
    document.head.appendChild(style);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nx-menu-btn';
    btn.innerHTML = '<img alt="" aria-hidden="true"><span>\u2630 All Federation</span>';
    /* Roger Dec 30 2026: one combined control \u2014 circular face brought in, oblong menu pill, menu + system search together. No stacked duplicate. */
    /* Fixed Dec 30 2026 (Chief of Staff): the face is a real .jpg on next-xus.net, loaded by absolute URL so it shows on .org, .info and .biz too. */
    (function(){ var im=btn.querySelector('img'); if(!im) return;
      im.addEventListener('error', function(){ im.remove(); });
      im.src='https://next-xus.net/federation-ui/faces/crystal-poster.jpg'; })();
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'nx-federation-menu');

    var panel = document.createElement('nav');
    panel.className = 'nx-menu';
    panel.id = 'nx-federation-menu';
    panel.hidden = true;
    panel.setAttribute('aria-label', 'All Federation directory');

    var tree = MENU.map(function (cat, i) {
      var items = cat[1].map(function (l) {
        return '<li data-nx-item="' + esc((cat[0] + ' ' + l[0]).toLowerCase()) + '"><a href="' + esc(l[1]) + '">' + esc(l[0]) + '</a></li>';
      }).join('');
      return '<details' + (i === 0 ? ' open' : '') + '><summary>' + esc(cat[0]) + '</summary><ul>' + items + '</ul></details>';
    }).join('');

    panel.innerHTML =
      '<h2>All Federation</h2>' +
      '<p>Everything, on every site. Type to filter, or search.</p>' +
      '<input type="search" id="nx-menu-filter" placeholder="Find anything…" aria-label="Filter menu">' +
      '<div class="nx-searchrow">' +
      '<button type="button" id="nx-search-fed">Search Federation</button>' +
      '<button type="button" id="nx-search-web">Search Web</button>' +
      '</div><div class="nx-results" id="nx-results" hidden></div>' + tree;

    document.body.appendChild(panel);
    document.body.appendChild(btn);

    function setMenu(open) {
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      var lbl=btn.querySelector('span'); if(lbl)lbl.textContent=open?'\u2715 Close':'\u2630 All Federation';
      if (open) { var f = panel.querySelector('#nx-menu-filter'); if (f) f.focus(); }
    }
    btn.addEventListener('click', function () { setMenu(panel.hidden); });
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && !panel.hidden) { setMenu(false); btn.focus(); }
    });

    /* ---- Federation search (fixed Dec 29, 2026, Roger's words:
       "fix Google search for federation search to be only our sites
       and outside pages") ----
       Search Federation = Google, restricted to ONLY the four sites
       plus our verified outside pages, each at the narrowest path
       that is ours, so other people's pages on the same platform
       stay out. Before this fix the query named only the four sites:
       Roger's Academia, blogspot blog, Gumroad, Jim, Redbubble,
       SoundCloud, GitHub and other outside pages could never appear,
       and Google filled the top with stale 2018 press pages.
       Search Web stays the whole web, unrestricted, as Roger directed.
       Typing also shows Best matches from our own index
       (federation-ui/search-index.json, rebuilt by
       build_search_index.py): blog and Academia first for those
       words, misspellings understood. That index is ours only. */
    var FED_SITES = [
      'next-xus.net', 'next-xus.org', 'next-xus.biz', 'next-xus.info',
      'humancodexnextxus.blogspot.com',
      'independent.academia.edu/RogerKeyserling',
      'keywebster.gumroad.com',
      'jim.com/a/roger-christopher-keyserling',
      'redbubble.com/people/Keywebco',
      'soundcloud.com/roger-keyserling-560264832',
      'github.com/Keywebco',
      'benable.com/WorldShopping',
      'youtube.com/@keyholetoday',
      'flipboard.com/@NextXus',
      'nhcf-hydra.vercel.app',
      'open.spotify.com/show/0JP7csjWLqKNKOHbFMp3CR'
    ];
    var SYNONYMS = {
      blogs: 'blog', blog: 'blog', posts: 'blog', post: 'blog',
      articles: 'blog', article: 'blog', news: 'blog',
      academia: 'academia', achadima: 'academia', academy: 'academia',
      papers: 'academia', paper: 'academia',
      federation: 'federation', nhcf: 'federation',
      humancodex: 'federation', nextxus: 'federation'
    };
    // Truthful query help for Google: keep the user's word, add ours.
    function expandForGoogle(q) {
      return q.replace(/\b(achadima|academy)\b/gi, '($1 OR academia)')
              .replace(/\bblogs\b/gi, '(blogs OR blog)');
    }
    function federationQuery(q) {
      return expandForGoogle(q) + ' (' +
        FED_SITES.map(function (s) { return 'site:' + s; }).join(' OR ') + ')';
    }

    /* Best-matches index: pinned front doors work even if the fetch
       fails; the full index loads once, only when the menu is used. */
    var INDEX = [
      ['Blog — all Federation posts', 'https://next-xus.net/nextxus-blog/', 'blog blogs post posts article articles news', 120],
      ["Academia Research Science Center — Roger's papers", 'https://next-xus.info/academia-center.html', 'academia achadima academy papers research', 120],
      ["Roger's papers on Academia.edu", 'https://independent.academia.edu/RogerKeyserling', 'academia achadima academy papers research', 110],
      ['Next-Xus HumanCodex Federation — home', 'https://next-xus.net/', 'federation nhcf humancodex home', 140],
      ['Codex & Library — next-xus.org', 'https://next-xus.org/', 'federation codex library', 80],
      ['Business & Systems — next-xus.biz', 'https://next-xus.biz/', 'federation business store', 75],
      ['Guides & Satellites — next-xus.info', 'https://next-xus.info/', 'federation guides academia blog', 60]
    ];
    var indexLoaded = false;
    function loadIndex(done) {
      if (indexLoaded || !window.fetch) { done(); return; }
      indexLoaded = true;
      fetch('https://next-xus.net/federation-ui/search-index.json')
        .then(function (r) { return r.json(); })
        .then(function (d) { if (d && d.entries && d.entries.length) INDEX = d.entries; done(); })
        .catch(function () { done(); });
    }
    function norm(s) {
      return String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    }
    function queryTokens(q) {
      return norm(q).split(' ').filter(Boolean).map(function (t) {
        return SYNONYMS[t] || t.replace(/s$/, '');
      });
    }
    function scoreEntry(entry, tokens, phrase) {
      var title = norm(entry[0]), kw = norm(entry[2] || ''), url = norm(entry[1]);
      var score = entry[3] || 0;
      if (phrase && title.indexOf(phrase) !== -1) score += 60;
      tokens.forEach(function (t) {
        if ((' ' + title + ' ').indexOf(' ' + t + ' ') !== -1) score += 60;
        else if (title.indexOf(t) !== -1) score += 35;
        if ((' ' + kw + ' ').indexOf(' ' + t + ' ') !== -1) score += 50;
        if (url.indexOf(t) !== -1) score += 15;
      });
      return score;
    }
    function bestMatches(q) {
      var tokens = queryTokens(q), phrase = norm(q);
      if (!tokens.length) return [];
      return INDEX.map(function (e) { return [scoreEntry(e, tokens, phrase), e]; })
        .filter(function (p) { return p[0] > (p[1][3] || 0); })
        .sort(function (a, b) { return b[0] - a[0]; })
        .slice(0, 12).map(function (p) { return p[1]; });
    }

    var filter = panel.querySelector('#nx-menu-filter');
    var results = panel.querySelector('#nx-results');
    function renderResults() {
      var q = filter.value.trim();
      if (!q) { results.hidden = true; results.innerHTML = ''; return; }
      var hits = bestMatches(q);
      if (!hits.length) {
        results.innerHTML = '<h3>Best matches</h3><p>No match in our index yet. ' +
          'Search Federation below asks Google, our sites and outside pages only.</p>';
      } else {
        results.innerHTML = '<h3>Best matches — our pages</h3><ul>' + hits.map(function (e) {
          var where = e[1].replace(/^https?:\/\//, '').split('/')[0];
          return '<li><a href="' + esc(e[1]) + '">' + esc(e[0]) +
            '<span class="nx-where">' + esc(where) + '</span></a></li>';
        }).join('') + '</ul>';
      }
      results.hidden = false;
    }
    filter.addEventListener('input', function () {
      var q = filter.value.trim().toLowerCase();
      var tokens = queryTokens(q);
      panel.querySelectorAll('details').forEach(function (d) {
        var any = false;
        d.querySelectorAll('li').forEach(function (li) {
          var text = li.getAttribute('data-nx-item');
          var show = !q || text.indexOf(q) !== -1 ||
            tokens.some(function (t) { return text.indexOf(t) !== -1; });
          li.style.display = show ? '' : 'none';
          if (show) any = true;
        });
        d.style.display = any ? '' : 'none';
        if (q && any) d.open = true;
      });
      loadIndex(renderResults);
      renderResults();
    });

    function doSearch(federationOnly) {
      var q = filter.value.trim();
      if (!q) { filter.focus(); return; }
      var query = federationOnly ? federationQuery(q) : q;
      window.open('https://www.google.com/search?q=' + encodeURIComponent(query), '_blank', 'noopener');
    }
    panel.querySelector('#nx-search-fed').addEventListener('click', function () { doSearch(true); });
    panel.querySelector('#nx-search-web').addEventListener('click', function () { doSearch(false); });
    filter.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); doSearch(true); }
    });
  }

  var _nxBuild = build;
  build = function () { _nxBuild(); buildMenu(); };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();

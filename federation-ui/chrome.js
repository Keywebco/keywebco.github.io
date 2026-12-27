/* Next-Xus Federation shared chrome: one top bar and one footer for every site.
   Served from https://next-xus.net/federation-ui/chrome.js
   Zero dependencies, no tracking, no network calls. Pair it with theme.css.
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
      ['Galactic Library', 'https://next-xus.org/library/'],
      ['Blog', 'https://next-xus.net/nextxus-blog/'],
      ['Archives', 'https://next-xus.net/nextxus-archives/'],
      ['Research Hub', 'https://next-xus.net/nextxus-research-hub/'],
      ['AI Courses', 'https://next-xus.net/nextxus-ai-course-hub/'],
      ['Papers on Academia.edu', 'https://independent.academia.edu/RogerKeyserling'],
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
      '.nx-menu-btn{position:fixed;right:14px;bottom:14px;z-index:99999;font:700 18px/1.2 system-ui,sans-serif;' +
      'padding:14px 20px;border-radius:999px;border:2px solid rgba(212,175,55,.9);cursor:pointer;' +
      'background:rgba(10,16,32,.82);color:#fff;box-shadow:0 4px 18px rgba(0,0,0,.45)}' +
      '.nx-menu-btn:focus-visible{outline:3px solid #ffd75e;outline-offset:2px}' +
      '.nx-menu{position:fixed;right:10px;bottom:74px;z-index:99999;width:min(350px,94vw);max-height:82vh;overflow:auto;' +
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
      '.nx-menu a:hover,.nx-menu a:focus{background:rgba(212,175,55,.22);outline:none}';
    document.head.appendChild(style);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nx-menu-btn';
    btn.textContent = '☰ All Federation';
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
      '</div>' + tree;

    document.body.appendChild(panel);
    document.body.appendChild(btn);

    function setMenu(open) {
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? '✕ Close' : '☰ All Federation';
      if (open) { var f = panel.querySelector('#nx-menu-filter'); if (f) f.focus(); }
    }
    btn.addEventListener('click', function () { setMenu(panel.hidden); });
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && !panel.hidden) { setMenu(false); btn.focus(); }
    });

    var filter = panel.querySelector('#nx-menu-filter');
    filter.addEventListener('input', function () {
      var q = filter.value.trim().toLowerCase();
      panel.querySelectorAll('details').forEach(function (d) {
        var any = false;
        d.querySelectorAll('li').forEach(function (li) {
          var show = !q || li.getAttribute('data-nx-item').indexOf(q) !== -1;
          li.style.display = show ? '' : 'none';
          if (show) any = true;
        });
        d.style.display = any ? '' : 'none';
        if (q && any) d.open = true;
      });
    });

    function doSearch(federationOnly) {
      var q = filter.value.trim();
      if (!q) { filter.focus(); return; }
      var query = federationOnly
        ? q + ' (site:next-xus.net OR site:next-xus.org OR site:next-xus.biz OR site:next-xus.info)'
        : q;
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

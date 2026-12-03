/* =====================================================================
   DP-700 Study Notes v2 — shared behaviour
   Injects header/footer, builds TOC, animates progress bars,
   handles theme toggle, mobile nav, Mermaid rendering.
   ===================================================================== */
(function () {
  "use strict";

  // ---- path helper: resolve asset/links relative to the site root ----
  // The home page lives at the site root; every other page lives in its own
  // folder (e.g. /domain-1-implement-manage/) for clean, extensionless URLs.
  // ROOT is the relative prefix back to the site root ("" at root, "../" inside
  // a folder), derived from this script's own src so it works at any depth.
  var ROOT = (function () {
    var s = document.currentScript;
    if (!s) {
      var all = document.getElementsByTagName("script");
      for (var i = 0; i < all.length; i++) {
        if (/assets\/js\/main\.js/.test(all[i].getAttribute("src") || "")) { s = all[i]; break; }
      }
    }
    var m = (s && (s.getAttribute("src") || "")).match(/^(.*?)assets\/js\/main\.js/);
    return m ? m[1] : "";
  })();

  // href: "" means the site root (resolved to "./" or "../" via ROOT below).
  var PAGES = [
    { id: "home",        href: "",                          label: "Home" },
    { id: "foundations", href: "fabric-foundations/",       label: "Fabric Foundations" },
    { id: "implement",   href: "domain-1-implement-manage/", label: "1 · Implement" },
    { id: "ingest",      href: "domain-2-ingest-transform/", label: "2 · Ingest" },
    { id: "monitor",     href: "domain-3-monitor-optimize/", label: "3 · Monitor" },
    { id: "pyspark",     href: "pyspark-deep-dive/",        label: "PySpark" },
    { id: "kql",         href: "kql-deep-dive/",            label: "KQL" },
    { id: "tips",        href: "exam-tips/",                label: "Exam Tips" }
  ];

  // Resolve a page href against ROOT, never yielding an empty href.
  function pageHref(href) { return (ROOT + href) || "./"; }

  // Icon-only buttons draw SVG icons hidden from assistive tech; their names
  // come from aria-label. (Emoji and arrow characters counted as visible text
  // that didn't match the name, WCAG 2.5.3.)
  function icon(paths) {
    return '<svg viewBox="0 0 16 16" width="18" height="18" fill="currentColor" aria-hidden="true" focusable="false">' + paths + "</svg>";
  }
  var ICONS = {
    menu: icon('<path d="M2 3.25h12v1.5H2zM2 7.25h12v1.5H2zM2 11.25h12v1.5H2z"/>'),
    up: icon('<path d="M8 2.5 2.94 7.56 4 8.62l3.25-3.25v8.13h1.5V5.37L12 8.62l1.06-1.06z"/>'),
    home: icon('<path d="M8 1.4.9 7.6l1 1.12.98-.86V14.5h4.37v-4h1.5v4h4.37V7.86l.98.86 1-1.12z"/>'),
    sun: icon('<circle cx="8" cy="8" r="3"/><path d="M7.25 0h1.5v2.5h-1.5zM7.25 13.5h1.5V16h-1.5zM0 7.25h2.5v1.5H0zM13.5 7.25H16v1.5h-2.5zM2.1 3.16l1.06-1.06 1.77 1.77-1.06 1.06zM11.07 12.13l1.06-1.06 1.77 1.77-1.06 1.06zM2.1 12.84l1.77-1.77 1.06 1.06-1.77 1.77zM11.07 3.87l1.77-1.77 1.06 1.06-1.77 1.77z"/>'),
    moon: icon('<path d="M6.3 1.1a6.9 6.9 0 1 0 8.6 8.6A5.6 5.6 0 0 1 6.3 1.1z"/>')
  };

  // ---------- THEME ----------
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    try { localStorage.setItem("dp700v2-theme", t); } catch (e) {}
    var btn = document.getElementById("theme-btn");
    if (btn) btn.innerHTML = t === "dark" ? ICONS.sun : ICONS.moon;
    // re-render mermaid for theme change
    if (window.__mermaidReady) renderMermaid(true);
  }
  function initTheme() {
    var saved;
    try { saved = localStorage.getItem("dp700v2-theme"); } catch (e) {}
    if (!saved) saved = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    applyTheme(saved);
  }

  // ---------- HEADER ----------
  function buildHeader() {
    var current = document.body.getAttribute("data-page") || "home";
    var nav = PAGES.map(function (p) {
      var active = p.id === current ? " active" : "";
      return '<a class="' + active.trim() + '" href="' + pageHref(p.href) + '">' + p.label + "</a>";
    }).join("");

    // Skip link: the first thing a keyboard user reaches on every page.
    var skip = document.createElement("a");
    skip.className = "skip-link";
    skip.href = "#main";
    skip.textContent = "Skip to content";
    document.body.insertBefore(skip, document.body.firstChild);
    var main = document.querySelector("main");
    if (main) {
      if (!main.id) main.id = "main";
      main.setAttribute("tabindex", "-1"); // lets the skip link move focus, not only scroll
    }

    var header = document.createElement("header");
    header.className = "site-header";
    header.innerHTML =
      '<button type="button" class="icon-btn nav-toggle" id="nav-toggle" aria-label="Menu" aria-expanded="false" aria-controls="top-nav">' + ICONS.menu + '</button>' +
      '<a class="brand" href="' + pageHref("") + '">' +
        '<img src="' + ROOT + 'assets/images/site-mark-no-bg.png" alt="">' +
        '<span><span class="brand-full">DP-700 </span>Study Notes</span>' +
      "</a>" +
      '<nav class="top-nav" id="top-nav" aria-label="Site">' + nav + "</nav>" +
      '<div class="header-tools">' +
        '<a class="ghub-link" href="https://github.com/marcogrimaldi29/dp-700-study-notes-v2/" target="_blank" rel="noopener" title="Star on GitHub" aria-label="Star on GitHub"><span aria-hidden="true">★</span> <span>on</span> <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z"/></svg></a>' +
      "</div>";
    document.body.insertBefore(header, skip.nextSibling);

    // Menu (narrow screens): expose its state, and let Esc close it and
    // return focus to the button.
    var toggle = document.getElementById("nav-toggle");
    var topNav = document.getElementById("top-nav");
    function setMenu(open) {
      topNav.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
    }
    toggle.addEventListener("click", function () {
      setMenu(!topNav.classList.contains("open"));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && topNav.classList.contains("open")) {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  // ---------- FOOTER ----------
  function buildFooter() {
    var f = document.createElement("footer");
    f.className = "site-footer";
    f.innerHTML =
      '<div class="footer-inner">' +
        '<div class="footer-col footer-col-author">' +
          '<div class="author-card">' +
            '<img src="' + ROOT + 'assets/images/marcogrimaldi29.jpg" alt="">' +
            '<div>' +
              '<span class="maintainer-badge">Maintainer</span>' +
              '<div class="ac-name">Marco Grimaldi</div>' +
              '<div class="ac-role">Cloud Solution Architect</div>' +
              '<div class="author-links">' +
                '<a href="https://github.com/marcogrimaldi29" target="_blank" rel="noopener"><svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z"/></svg> GitHub</a>' +
                '<a href="https://www.linkedin.com/in/marco-grimaldi29/" target="_blank" rel="noopener">in LinkedIn</a>' +
                '<a href="https://marcogrimaldi29.com/" target="_blank" rel="noopener"><img src="' + ROOT + 'assets/images/site-mark-no-bg.png" alt="" width="16" height="16" style="display:block"> Website</a>' +
              "</div>" +
            "</div>" +
          "</div>" +
          '<div class="star-cta">' +
            '<p>⭐ <strong>Found these notes helpful?</strong> Starring the repo on GitHub helps other DP-700 candidates find them, or connect with me on LinkedIn.</p>' +
            '<div class="support-actions">' +
              '<a class="support-star" href="https://github.com/marcogrimaldi29/dp-700-study-notes-v2" target="_blank" rel="noopener"><svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z"/></svg> Star the repo on GitHub</a>' +
              '<a class="support-linkedin" href="https://www.linkedin.com/in/marco-grimaldi29/" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z"/></svg> Connect on LinkedIn</a>' +
            '</div>' +
          '</div>' +
          '<div class="issue-note">🐞 <strong>Spotted a mistake?</strong> Microsoft Fabric ships changes almost weekly, so if something here is wrong or out of date, please <a href="https://github.com/marcogrimaldi29/dp-700-study-notes-v2/issues" target="_blank" rel="noopener">report an issue on GitHub</a>.</div>' +
        "</div>" +
        '<div class="footer-col">' +
          "<h2>Study Domains</h2>" +
          '<a href="' + ROOT + 'fabric-foundations/">Fabric foundations</a>' +
          '<a href="' + ROOT + 'domain-1-implement-manage/">1 · Implement &amp; manage</a>' +
          '<a href="' + ROOT + 'domain-2-ingest-transform/">2 · Ingest &amp; transform</a>' +
          '<a href="' + ROOT + 'domain-3-monitor-optimize/">3 · Monitor &amp; optimize</a>' +
          '<a href="' + ROOT + 'pyspark-deep-dive/">PySpark deep dive</a>' +
          '<a href="' + ROOT + 'kql-deep-dive/">KQL deep dive</a>' +
          '<a href="' + ROOT + 'exam-tips/">Exam tips &amp; caveats</a>' +
        "</div>" +
        '<div class="footer-col">' +
          "<h2>Official Resources</h2>" +
          '<a href="https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/dp-700" target="_blank" rel="noopener">DP-700 Study Guide</a>' +
          '<a href="https://learn.microsoft.com/en-us/credentials/certifications/exams/dp-700/" target="_blank" rel="noopener">DP-700 Exam page</a>' +
          '<a href="https://learn.microsoft.com/en-us/training/courses/dp-700t00" target="_blank" rel="noopener">Course DP-700T00-A</a>' +
          '<a href="https://learn.microsoft.com/en-us/fabric/" target="_blank" rel="noopener">Microsoft Fabric docs</a>' +
          '<a href="https://learn.microsoft.com/en-us/fabric/data-engineering/data-engineering-overview" target="_blank" rel="noopener">Fabric Data Engineering</a>' +
        "</div>" +
      "</div>" +
      '<div class="footer-bottom">' +
        "<span>© " + new Date().getFullYear() + " Marco Grimaldi · For study &amp; learning purposes only. Always verify against the official Microsoft documentation.</span>" +
        "<span>Built with HTML · CSS · JS · Mermaid · Cookieless analytics by Umami</span>" +
      "</div>";
    document.body.appendChild(f);
  }

  // ---------- TOC ----------
  function buildTOC() {
    var tocNav = document.getElementById("toc-list");
    var content = document.querySelector(".content");
    if (!tocNav || !content) return;
    tocNav.setAttribute("aria-label", "On this page");
    var heads = content.querySelectorAll("h2, h3");
    var ul = document.createElement("ul");
    heads.forEach(function (h) {
      if (!h.id) h.id = h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = "#" + h.id;
      a.textContent = h.textContent.replace(/^\s*\d+(\.\d+)*\s*/, "");
      a.className = h.tagName === "H3" ? "toc-h3" : "toc-h2";
      li.appendChild(a);
      ul.appendChild(li);
    });
    tocNav.appendChild(ul);

    // scrollspy
    var links = tocNav.querySelectorAll("a");
    var map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (l) { l.classList.remove("active"); });
          if (map[e.target.id]) map[e.target.id].classList.add("active");
        }
      });
    }, { rootMargin: "-80px 0px -70% 0px", threshold: 0 });
    heads.forEach(function (h) { obs.observe(h); });
  }

  // ---------- PROGRESS BARS ----------
  function animateProgress() {
    var bars = document.querySelectorAll(".progress > span[data-pct]");
    if (!bars.length) return;
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.style.width = e.target.getAttribute("data-pct") + "%";
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.3 });
    bars.forEach(function (b) { obs.observe(b); });
  }

  // ---------- FLOATING BUTTONS (home + theme + back to top) ----------
  function backToTop() {
    var buttons = [];
    var isHome = (document.body.getAttribute("data-page") || "home") === "home";

    // Back to top (bottom-most)
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "icon-btn float-btn back-top";
    btn.innerHTML = ICONS.up;
    btn.setAttribute("aria-label", "Back to top");
    btn.setAttribute("title", "Back to top");
    btn.addEventListener("click", function () {
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
    buttons.push(btn);

    // Theme toggle (middle)
    var theme = document.createElement("button");
    theme.type = "button";
    theme.id = "theme-btn";
    theme.className = "icon-btn float-btn float-theme";
    theme.innerHTML = document.documentElement.getAttribute("data-theme") === "dark" ? ICONS.sun : ICONS.moon;
    theme.setAttribute("aria-label", "Toggle theme");
    theme.setAttribute("title", "Toggle light/dark");
    theme.addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme");
      applyTheme(cur === "dark" ? "light" : "dark");
    });
    buttons.push(theme);

    // Home (top-most) — omitted on the home page where it would be redundant
    if (!isHome) {
      var home = document.createElement("a");
      home.className = "icon-btn float-btn float-home";
      home.innerHTML = ICONS.home;
      home.href = pageHref("");
      home.setAttribute("aria-label", "Back to home");
      home.setAttribute("title", "Home");
      buttons.push(home);
    }

    // The buttons are fixed-position; a labelled landmark keeps them out of
    // "content outside any region" for screen-reader users. Reversed so the
    // Tab order runs top to bottom on screen: Home, theme, Back to top.
    var shortcuts = document.createElement("nav");
    shortcuts.setAttribute("aria-label", "Page shortcuts");
    buttons.slice().reverse().forEach(function (b) { shortcuts.appendChild(b); });
    document.body.appendChild(shortcuts);

    window.addEventListener("scroll", function () {
      var show = window.scrollY > 600;
      buttons.forEach(function (b) { b.classList.toggle("show", show); });
    }, { passive: true });
  }

  // ---------- MERMAID ----------
  function mermaidTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "neutral";
  }
  // Each diagram's original source, kept as a detached DOM clone rather than an
  // HTML string. Restoring it re-attaches copies of the original nodes, so no
  // markup is ever re-parsed from page text (CodeQL js/xss-through-dom), escaped
  // text like &lt; stays text, and <br/> line breaks survive a theme switch.
  var mermaidSrc = new WeakMap();
  function renderMermaid(reRender) {
    if (!window.mermaid) return;
    var nodes = document.querySelectorAll(".mermaid");
    if (!nodes.length) return;
    if (reRender) {
      nodes.forEach(function (n) {
        var src = mermaidSrc.get(n);
        if (!src) return;
        n.removeAttribute("data-processed");
        n.textContent = "";
        n.appendChild(src.cloneNode(true));
      });
    } else {
      nodes.forEach(function (n) {
        if (mermaidSrc.has(n)) return;
        var range = document.createRange();
        range.selectNodeContents(n);
        mermaidSrc.set(n, range.cloneContents());
      });
    }
    var dark = mermaidTheme() === "dark";
    window.mermaid.initialize({
      startOnLoad: false, theme: mermaidTheme(), securityLevel: "strict",
      fontFamily: '"Segoe UI", system-ui, sans-serif',
      flowchart: { curve: "basis", useMaxWidth: true },
      // The dark theme's default #585858 edge-label fill gives its #ccc text
      // only 4.43:1; this darker fill gives it well over 4.5:1.
      themeVariables: dark ? { edgeLabelBackground: "#333333" } : {}
    });
    try {
      var done = window.mermaid.run({ nodes: nodes });
      if (done && done.then) done.then(nameDiagrams, function (e) { console.warn("mermaid", e); });
    } catch (e) { console.warn("mermaid", e); }
    window.__mermaidReady = true;
  }
  // Each rendered diagram becomes one image named after its figure caption (or,
  // for an uncaptioned decision tree, the heading the figure points to), so a
  // screen reader announces what the diagram shows instead of an unnamed graphic.
  function numberCaptions() {
    document.querySelectorAll(".mermaid-wrap figcaption").forEach(function (cap, i) {
      if (!cap.id) cap.id = "diagram-caption-" + (i + 1);
    });
  }
  function diagramNameId(fig) {
    var cap = fig.querySelector("figcaption");
    return cap ? cap.id : fig.getAttribute("aria-labelledby");
  }
  function nameDiagrams() {
    document.querySelectorAll(".mermaid").forEach(function (n) {
      var svg = n.querySelector("svg");
      var fig = n.closest("figure");
      var id = fig && diagramNameId(fig);
      if (!svg || !id) return;
      svg.setAttribute("role", "img");
      svg.removeAttribute("aria-roledescription");
      svg.setAttribute("aria-labelledby", id);
    });
    updateScrollRegions();
  }

  // ---------- SCROLL REGIONS ----------
  // Wide tables, code blocks and diagrams scroll sideways on narrow screens.
  // Without a tab stop, someone who can't use a mouse or touch can't scroll
  // them (WCAG 2.1.1). Only containers that actually overflow become
  // focusable, labelled regions, so wide screens get no extra tab stops; a
  // ResizeObserver keeps this right as the window is resized.
  var SCROLL_SELECTOR = ".table-wrap, .code-block > pre, .mermaid-wrap";
  // Two regions with the same name can't be told apart in a landmark list,
  // so blocks that share a name are numbered: "Table: X (2 of 3)".
  function regionLabel(el) {
    var base = baseRegionLabel(el);
    var same = [];
    document.querySelectorAll(SCROLL_SELECTOR).forEach(function (other) {
      if (baseRegionLabel(other) === base) same.push(other);
    });
    return same.length > 1 ? base + " (" + (same.indexOf(el) + 1) + " of " + same.length + ")" : base;
  }
  function baseRegionLabel(el) {
    if (el.matches("pre")) {
      var chip = el.parentElement.querySelector(".lang");
      return chip ? "Code: " + chip.textContent.trim() : "Code";
    }
    if (el.matches(".mermaid-wrap")) {
      var named = document.getElementById(diagramNameId(el) || "");
      return named ? "Diagram: " + named.textContent.replace(/\s+/g, " ").trim() : "Diagram";
    }
    var heading = "";
    var heads = document.querySelectorAll("main h2, main h3, main h4");
    for (var i = 0; i < heads.length; i++) {
      if (!(heads[i].compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) break;
      heading = heads[i].textContent.replace(/\s+/g, " ").trim();
    }
    return heading ? "Table: " + heading : "Table";
  }
  function updateRegion(el) {
    var scrolls = el.scrollWidth > el.clientWidth + 1;
    var managed = el.hasAttribute("data-scroll-region");
    if (scrolls && !managed && !el.hasAttribute("tabindex")) {
      el.setAttribute("data-scroll-region", "");
      el.tabIndex = 0;
      el.setAttribute("role", "region");
      el.setAttribute("aria-label", regionLabel(el));
    } else if (!scrolls && managed) {
      el.removeAttribute("data-scroll-region");
      el.removeAttribute("tabindex");
      el.removeAttribute("role");
      el.removeAttribute("aria-label");
    }
  }
  var regionObserver = window.ResizeObserver
    ? new ResizeObserver(function (entries) { entries.forEach(function (e) { updateRegion(e.target); }); })
    : null;
  function updateScrollRegions() {
    document.querySelectorAll(SCROLL_SELECTOR).forEach(function (el) {
      updateRegion(el);
      if (regionObserver) regionObserver.observe(el);
    });
  }
  // Pinned to an exact version with a Subresource Integrity hash: the browser
  // refuses to run the file if the CDN ever serves different bytes. When
  // upgrading, take the new hash from
  // https://data.jsdelivr.com/v1/packages/npm/mermaid@<version>?structure=flat
  function loadMermaid() {
    if (!document.querySelector(".mermaid")) return;
    var s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/mermaid@10.9.8/dist/mermaid.min.js";
    s.integrity = "sha256-jWB9fvHQd6iqIC4Y5iISv6mSxov+q8XPRdUaEo/mZ10=";
    s.crossOrigin = "anonymous";
    s.onload = function () { renderMermaid(false); };
    document.head.appendChild(s);
  }

  // ---------- UMAMI (cookieless analytics) ----------
  // The website ID is injected at deploy time from the UMAMI_WEBSITE_ID secret
  // (see .github/workflows/deploy-pages.yml). The placeholder below is split when
  // compared so the build-time replace never touches the guard string.
  function loadUmami() {
    var id = "__UMAMI_WEBSITE_ID__";
    var unreplaced = "__UMAMI" + "_WEBSITE_ID__";
    if (!id || id === unreplaced) return; // not configured (local dev / secret unset)
    var s = document.createElement("script");
    s.defer = true;
    s.src = "https://cloud.umami.is/script.js";
    s.setAttribute("data-website-id", id);
    document.head.appendChild(s);
  }

  // ---------- INIT ----------
  initTheme();
  loadUmami();
  document.addEventListener("DOMContentLoaded", function () {
    buildHeader();
    buildFooter();
    buildTOC();
    animateProgress();
    backToTop();
    numberCaptions();
    updateScrollRegions();
    loadMermaid();
  });
})();

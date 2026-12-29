// Home button for the built-in pages: hover it to fan out the Favorites row from the home page in a half circle.
(function () {
  "use strict";
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ic(d) { return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; }
  var I = {
    home: ic('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>'),
    budget: ic('<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/><path d="M21 8h-6a4 4 0 0 0 0 8h6z"/>'),
    study: ic('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>'),
    cal: ic('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
    canvas: ic('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>')
  };
  var BUILTIN = [
    { id: "fin", name: "Finances", url: "index.html#home", icon: "budget", cls: "fin", builtin: true },
    { id: "study", name: "Study Plan", url: "study.html", icon: "study", cls: "study", builtin: true }
  ];
  function favorites() {
    var s = null; try { s = JSON.parse(localStorage.getItem("my-workspace-v1")); } catch (e) {}
    var links = s && Array.isArray(s.links) ? s.links.filter(Boolean) : [];
    if (!s || !s.v2) links = [{ id: "cal", name: "Calendar", url: "https://calendar.google.com/", icon: "cal" }, { id: "canvas", name: "Canvas", url: "https://canvas.instructure.com/", icon: "canvas" }].concat(links);
    BUILTIN.slice().reverse().forEach(function (b) { if (!links.some(function (l) { return l.id === b.id; })) links.unshift({ id: b.id, f: "fav" }); });
    return links.map(function (l) { var b = BUILTIN.filter(function (x) { return x.id === l.id; })[0]; return b ? Object.assign({}, l, b, { name: l.name || b.name }) : l; })
      .filter(function (l) { return l.url && (l.f || "fav") === "fav"; });
  }
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } }
  function brandIcon(url) {
    var u; try { u = new URL(url); } catch (e) { return null; }
    var h = u.hostname.replace(/^www\./, ""), p = u.pathname, n = null;
    if (h === "mail.google.com" || h === "gmail.com") n = "gmail";
    else if (h === "calendar.google.com") n = "calendar";
    else if (h === "drive.google.com") n = "drive";
    else if (h === "meet.google.com") n = "meet";
    else if (h === "keep.google.com") n = "keep";
    else if (h === "docs.google.com") n = /^\/spreadsheets/.test(p) ? "sheets" : /^\/presentation/.test(p) ? "slides" : /^\/forms/.test(p) ? "forms" : "docs";
    return n && "https://ssl.gstatic.com/images/branding/product/2x/" + n + "_2020q4_48dp.png";
  }
  function mono(name) {
    var c = ["#c9a36a", "#8fae8b", "#9aa7c7", "#c98f8f"], h = 0, t = (String(name).match(/[A-Za-z0-9]/) || ["?"])[0].toUpperCase();
    for (var k = 0; k < name.length; k++) h = (h * 31 + name.charCodeAt(k)) % 997;
    return '<span class="hn-mono" style="color:' + c[h % c.length] + '">' + esc(t) + '</span>';
  }
  function here(l) { return l.builtin && location.pathname.split("/").pop().replace(/^$/, "index.html") === l.url.split("#")[0]; }

  var css = document.createElement("style");
  css.textContent =
    ".hn { position: fixed; left: 18px; top: 18px; width: 40px; height: 40px; z-index: 60; }" +
    ".hn-btn { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; padding: 0; border: 1px solid var(--border); background: var(--surface); color: var(--text); box-shadow: var(--shadow); cursor: pointer; text-decoration: none; position: relative; z-index: 2; transition: transform .2s, background .2s; }" +
    ".hn:hover .hn-btn, .hn.open .hn-btn { transform: scale(1.06); }" +
    ".hn::before { content: ''; position: absolute; left: 50%; top: 50%; width: 0; height: 0; transform: translate(-50%,-50%); border-radius: 50%; }" +   // hover area that covers the fan
    ".hn.open::before { width: var(--hit); height: var(--hit); }" +
    ".hn-bg { position: absolute; left: 50%; top: 50%; width: var(--bg); height: var(--bg); margin: calc(var(--bg) / -2) 0 0 calc(var(--bg) / -2); border-radius: 50%; background: color-mix(in srgb, var(--surface) 78%, transparent); border: 1px solid var(--border); box-shadow: var(--shadow); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); clip-path: var(--clip); transform: scale(.2); opacity: 0; pointer-events: none; transition: transform .3s cubic-bezier(.2,.9,.3,1), opacity .2s; }" +
    ".hn.open .hn-bg { transform: scale(1); opacity: 1; }" +
    ".hn-i { position: absolute; left: 50%; top: 50%; width: 44px; height: 44px; margin: -22px 0 0 -22px; border-radius: 14px; display: grid; place-items: center; background: var(--surface); border: 1px solid var(--border); color: var(--accent); box-shadow: var(--shadow); text-decoration: none;" +
    "  opacity: 0; transform: translate(0,0) scale(.4); pointer-events: none; transition: transform .32s cubic-bezier(.2,.9,.3,1.2), opacity .2s; transition-delay: 0s; }" +
    ".hn.open .hn-i { opacity: 1; transform: translate(var(--x), var(--y)) scale(1); pointer-events: auto; transition-delay: var(--d); }" +
    ".hn-i:hover { border-color: var(--accent); }" +
    ".hn.open .hn-i:hover { transform: translate(var(--x), var(--y)) scale(1.07); transition-delay: 0s; }" +
    ".hn-i.fin { background: var(--accent); color: var(--surface); border-color: transparent; }" +
    ".hn-i.study { background: var(--text); color: var(--surface); border-color: transparent; }" +
    ".hn-i.here::after { content: ''; position: absolute; bottom: -7px; left: 50%; width: 5px; height: 5px; margin-left: -2.5px; border-radius: 50%; background: var(--accent); }" +
    ".hn-i img { width: 24px; height: 24px; border-radius: 6px; }" +
    ".hn-mono { font: 700 18px/1 Inter, system-ui, sans-serif; }" +
    ".hn-t { position: absolute; top: 100%; left: 50%; transform: translateX(-50%); margin-top: 6px; white-space: nowrap; font: 500 11px/1.2 Inter, system-ui, sans-serif; color: var(--text); background: var(--surface); border: 1px solid var(--border); padding: 3px 7px; border-radius: 6px; opacity: 0; pointer-events: none; transition: opacity .15s; }" +
    ".hn-i:hover { z-index: 3; }" +
    ".hn-i:hover .hn-t { opacity: 1; }";
  document.head.appendChild(css);

  function build() {
    var top = document.querySelector("header.top"); if (!top || document.querySelector(".hn")) return;
    var hn = document.createElement("div");
    hn.className = "hn";
    var favs = favorites();
    hn.innerHTML = '<a class="hn-btn" href="workspace.html" title="My Workspace" aria-label="My Workspace">' + I.home + '</a><span class="hn-bg"></span>' +
      favs.map(function (l, k) {
        var h = host(l.url), art = I[l.icon] || (h && !l.builtin ? '<img alt="" src="' + esc(brandIcon(l.url) || "https://www.google.com/s2/favicons?sz=64&domain=" + encodeURIComponent(h)) + '">' : mono(l.name));
        return '<a class="hn-i ' + (l.cls || "") + (here(l) ? " here" : "") + '" href="' + esc(l.url) + '"' + (l.builtin ? "" : ' target="_blank" rel="noopener"') + ' style="--d:' + (k * 25) + 'ms"><span>' + art + '</span><span class="hn-t">' + esc(l.name) + '</span></a>';
      }).join("");
    hn.querySelectorAll("img").forEach(function (im) { im.onerror = function () { var a = im.closest(".hn-i"); im.outerHTML = mono(a.querySelector(".hn-t").textContent); }; });
    document.body.appendChild(hn);
    place(hn);
    var t = null;
    hn.addEventListener("mouseenter", function () { clearTimeout(t); place(hn); hn.classList.add("open"); });
    hn.addEventListener("mouseleave", function () { t = setTimeout(function () { hn.classList.remove("open"); }, 250); });
    hn.addEventListener("focusin", function () { place(hn); hn.classList.add("open"); });
    hn.addEventListener("focusout", function (e) { if (!hn.contains(e.relatedTarget)) hn.classList.remove("open"); });
    window.addEventListener("resize", function () { place(hn); });
  }
  // pack the icons in quarter rings out from the button, each ring touching the one inside it; inner rings fill first
  var BTN = 20, HALF = 22, GAP = 5, STEP = 2 * HALF + GAP;
  function place(hn) {
    var top = document.querySelector("header.top");   // narrow window: move the header over so the button doesn't cover the title
    if (top) { top.style.paddingLeft = ""; if (top.getBoundingClientRect().left < 70) top.style.paddingLeft = "52px"; }
    var items = hn.querySelectorAll(".hn-i"), n = items.length; if (!n) return;
    var rings = [], left = n, R = BTN + GAP + HALF;
    while (left > 0) { var c = Math.min(left, Math.floor(Math.PI / 2 * R / STEP) + 1); rings.push({ R: R, c: c }); left -= c; R += STEP; }
    var k = 0;
    rings.forEach(function (g) {
      for (var m = 0; m < g.c; m++, k++) {
        var a = g.c === 1 ? Math.PI / 4 : Math.PI / 2 * (1 - m / (g.c - 1));   // straight down round to straight right
        items[k].style.setProperty("--x", Math.round(Math.cos(a) * g.R) + "px");
        items[k].style.setProperty("--y", Math.round(Math.sin(a) * g.R) + "px");
        items[k].style.setProperty("--d", (k * 22) + "ms");
      }
    });
    var out = rings[rings.length - 1].R + HALF + 10;
    hn.style.setProperty("--hit", (2 * out + 20) + "px");
    hn.style.setProperty("--bg", (2 * out) + "px");
    hn.style.setProperty("--clip", "inset(calc(50% - 30px) 0 0 calc(50% - 30px) round 0 0 999px 0)");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();

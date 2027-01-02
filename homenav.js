// Home button for the built-in pages: hover it to fan out the Favorites row from the home page in a half circle.
(function () {
  "use strict";
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ic(d) { return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; }
  var I = {
    home: ic('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>'),
    budget: ic('<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/><path d="M21 8h-6a4 4 0 0 0 0 8h6z"/>'),
    gym: ic('<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>'),
    study: ic('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>'),
    cal: ic('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
    canvas: ic('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>')
  };
  var BUILTIN = [
    { id: "fin", name: "Finances", url: "index.html#home", icon: "budget", cls: "fin", builtin: true },
    { id: "study", name: "Study Plan", url: "study.html", icon: "study", cls: "study", builtin: true },
    { id: "gym", name: "Workouts", url: "workout.html", icon: "gym", cls: "gym", builtin: true }
  ];
  function favorites() {
    var s = null; try { s = JSON.parse(localStorage.getItem("my-workspace-v1")); } catch (e) {}
    var links = s && Array.isArray(s.links) ? s.links.filter(Boolean) : [];
    if (!s || !s.v2) links = [{ id: "cal", name: "Calendar", url: "https://calendar.google.com/", icon: "cal" }, { id: "canvas", name: "Canvas", url: "https://canvas.instructure.com/", icon: "canvas" }].concat(links);
    BUILTIN.slice().reverse().forEach(function (b) { if (!links.some(function (l) { return l.id === b.id; })) links[b.id === "gym" ? "push" : "unshift"]({ id: b.id, f: "fav" }); });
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
    ".hn { position: fixed; left: 18px; top: 18px; width: 48px; height: 48px; z-index: 60; }" +
    ".hn.phone { position: absolute; left: 16px; top: 16px; width: 40px; height: 40px; }" +
    ".hn.phone .hn-btn { width: 40px; height: 40px; }" +
    ".hn.phone::before { display: none; }" +
    ".hn.phone::after { content: ''; position: fixed; inset: 0; z-index: -1; background: rgba(20,17,16,.28); -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px); opacity: 0; pointer-events: none; transition: opacity .2s; }" +
    ".hn.phone.open::after { opacity: 1; pointer-events: auto; }" +
    ".hn.phone .hn-i { width: 40px; height: 40px; margin: -20px 0 0 -20px; border-radius: 12px; }" +
    ".hn.phone .hn-t { opacity: 1; background: none; border: 0; padding: 0; margin-top: 3px; font-size: 10px; color: #fff; text-shadow: 0 1px 3px rgba(0,0,0,.5); }" +
    ".hn-btn { width: 48px; height: 48px; border-radius: 50%; display: grid; place-items: center; padding: 0; border: 1px solid var(--border); background: var(--surface); color: var(--text); box-shadow: var(--shadow); cursor: pointer; text-decoration: none; position: relative; z-index: 2; transition: transform .2s, background .2s; }" +
    ".hn:hover .hn-btn, .hn.open .hn-btn { transform: scale(1.06); }" +
    ".hn::before { content: ''; position: absolute; left: 50%; top: 50%; width: 0; height: 0; transform: translate(-50%,-50%); border-radius: 50%; }" +   // hover area that covers the fan
    ".hn.open::before { width: var(--hit); height: var(--hit); }" +
    ".hn-bg { position: absolute; left: 50%; top: 50%; width: var(--bg); height: var(--bg); margin: calc(var(--bg) / -2) 0 0 calc(var(--bg) / -2); border-radius: 50%; border: 1.5px solid var(--text-2); opacity: 0; clip-path: inset(50% 0 0 50%); transform: scale(.3); pointer-events: none; transition: transform .35s cubic-bezier(.2,.9,.3,1), opacity .2s; }" +
    ".hn.open .hn-bg { transform: scale(1); opacity: .35; }" +
    ".hn-i { position: absolute; left: 50%; top: 50%; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 11px; display: grid; place-items: center; background: var(--surface); border: 1px solid var(--border); color: var(--accent); box-shadow: var(--shadow); text-decoration: none;" +
    "  opacity: 0; transform: translate(0,0) scale(.4); pointer-events: none; transition: transform .32s cubic-bezier(.2,.9,.3,1.2), opacity .2s; transition-delay: 0s; }" +
    ".hn.open .hn-i { opacity: 1; transform: translate(var(--x), var(--y)) scale(1); pointer-events: auto; transition-delay: var(--d); }" +
    ".hn-i:hover { border-color: var(--accent); }" +
    ".hn.open .hn-i:hover { transform: translate(var(--x), var(--y)) scale(1.07); transition-delay: 0s; }" +
    ".hn-i.fin { background: var(--accent); color: var(--surface); border-color: transparent; }" +
    ".hn-i.gym { background: #7f9a83; color: #fff; border-color: transparent; }" +
    ".hn-i.study { background: var(--text); color: var(--surface); border-color: transparent; }" +
    ".hn-i.here::after { content: ''; position: absolute; bottom: -6px; left: 50%; width: 5px; height: 5px; margin-left: -2.5px; border-radius: 50%; background: var(--accent); }" +
    ".hn-i > span:first-child { display: grid; place-items: center; line-height: 0; }" +   // keeps the logo dead center
    ".hn-i img { width: 18px; height: 18px; border-radius: 4px; }" +
    ".hn-i svg { width: 17px; height: 17px; }" +
    ".hn-btn svg { width: 22px; height: 22px; }" +
    ".hn-mono { font: 700 14px/1 Inter, system-ui, sans-serif; }" +
    ".hn-t { position: absolute; top: 100%; left: 50%; transform: translateX(-50%); margin-top: 6px; white-space: nowrap; font: 500 11px/1.2 Inter, system-ui, sans-serif; color: var(--text); background: var(--surface); border: 1px solid var(--border); padding: 3px 7px; border-radius: 6px; opacity: 0; pointer-events: none; transition: opacity .15s; }" +
    ".hn-i:hover { z-index: 3; }" +
    ".hn-i[hidden] { display: none; }" +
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
    var t = null, touch = window.matchMedia && matchMedia("(hover: none)").matches;
    // phones and tablets have no hover: the first tap opens the ring, a tap on the button again goes home
    hn.addEventListener("mouseenter", function () { if (touch || finger) return; clearTimeout(t); place(hn); hn.classList.add("open"); });
    hn.addEventListener("mouseleave", function () { if (touch || finger) return; t = setTimeout(function () { hn.classList.remove("open"); }, 250); });
    var finger = false;   // was the last press a finger? (works even where the browser doesn't report "no hover")
    hn.addEventListener("pointerdown", function (e) { finger = e.pointerType === "touch" || e.pointerType === "pen"; });
    hn.querySelector(".hn-btn").addEventListener("click", function (e) { if ((touch || finger) && !hn.classList.contains("open")) { e.preventDefault(); place(hn); hn.classList.add("open"); } });
    hn.addEventListener("click", function (e) { if (e.target === hn) hn.classList.remove("open"); });   // tap on the dimmed page closes it
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") hn.classList.remove("open"); });
    hn.addEventListener("focusin", function () { if (finger) return; place(hn); hn.classList.add("open"); });   // keyboard users
    hn.addEventListener("focusout", function (e) { if (!hn.contains(e.relatedTarget)) hn.classList.remove("open"); });
    window.addEventListener("resize", function () { place(hn); });
    if (window.ResizeObserver) new ResizeObserver(function () { place(hn); }).observe(top.parentElement, { box: "border-box" });   // page shown or hidden (budget setup)
  }
  // One quarter ring round the button, kept inside the empty margin left of the page so it never covers text.
  // A wider screen has a wider margin, so the ring is bigger and holds more icons; extra favorites are left off.
  // When there's hardly any margin (small laptop), the page is nudged right to make a small gutter for it.
  var CX = 42, SPACE = 46, MIN_SPACE = 42, GUTTER = 170, LINE = 26, A0 = Math.PI * 0.46, A1 = Math.PI * 0.04, SPAN = A0 - A1;
  function place(hn) {
    var top = document.querySelector("header.top"), wrap = top && top.parentElement;
    if (!wrap || !top.offsetParent) { hn.style.display = "none"; return; }   // e.g. the budget setup screen
    hn.style.display = "";
    wrap.style.paddingLeft = ""; top.style.paddingLeft = "";
    var phone = innerWidth < 760;   // no spare margin on a phone: the button sits beside the title and the ring opens over the page
    hn.classList.toggle("phone", phone);
    if (phone) top.style.paddingLeft = "52px";
    var cs = getComputedStyle(wrap), pad = parseFloat(cs.paddingLeft), left = wrap.getBoundingClientRect().left + pad;
    if (phone) left = innerWidth;
    else if (left < GUTTER) { wrap.style.paddingLeft = (pad + GUTTER - left) + "px"; left = GUTTER; }
    var items = hn.querySelectorAll(".hn-i"), n = items.length; if (!n) return;
    var rMax = phone ? Math.min(innerWidth - 36 - LINE - 16, 230) : Math.min(left - CX - LINE - 10, innerHeight - CX - 40, 215);   // ring and its line stay in the margin and on screen
    var sp = phone ? 62 : SPACE, msp = phone ? 58 : MIN_SPACE;   // a phone shows each name under its icon, so more room
    var show = Math.max(1, Math.min(n, 1 + Math.floor(SPAN * rMax / msp)));
    var R = Math.min(rMax, Math.max(phone ? 110 : 95, sp * (show - 1) / SPAN));
    items.forEach(function (el, k) {
      el.hidden = k >= show;
      var a = show === 1 ? Math.PI / 4 : A0 + (A1 - A0) * k / (show - 1);
      el.style.setProperty("--x", Math.round(Math.cos(a) * R) + "px");
      el.style.setProperty("--y", Math.round(Math.sin(a) * R) + "px");
      el.style.setProperty("--d", (k * 25) + "ms");
    });
    hn.style.setProperty("--hit", (2 * (R + LINE + 8)) + "px");
    hn.style.setProperty("--bg", (2 * (R + LINE)) + "px");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();

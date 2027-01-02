// Shared account menu + Settings (profile, appearance, background picture)
// for My Workspace, the study plan and the budget.
// Put <div id="acct"></div> where the account button should go, and load
// firebase-config.js, then this file, in the page's <head>.
// The light/dark choice lives in localStorage "workspace-theme" (auto / light / dark)
// and is shared with the budget page, so every page always matches.
(function () {
  "use strict";
  var THEME_KEY = "workspace-theme", BG_KEY = "my-workspace-bg";

  // Saved items that follow your Google account (field name in the cloud → localStorage key).
  // The budget syncs itself; these ride along in the same private document, under "ls".
  var SYNC = { ws: "my-workspace-v1", study: "study-planner-v1", gym: "workout-tracker-v1", theme: THEME_KEY, bg: BG_KEY, bgpos: BG_KEY + "-pos" };
  var SYNC_META = "ws-cloud-sync";   // { uid, base: { name: { l, c } } }: fingerprints of what this browser last synced
  var byKey = {}, readKeys = {}, applying = false, onLocalChange = null;
  Object.keys(SYNC).forEach(function (n) { byKey[SYNC[n]] = n; });
  var rawGet, rawSet, rawRemove;
  (function watchStorage() {   // notice when any page saves one of the synced items
    var P = Storage.prototype, gi = P.getItem, si = P.setItem, ri = P.removeItem;
    function isLS(s) { try { return s === window.localStorage; } catch (e) { return false; } }
    rawGet = function (k) { try { return gi.call(localStorage, k); } catch (e) { return null; } };
    rawSet = function (k, v) { si.call(localStorage, k, v); };
    rawRemove = function (k) { try { ri.call(localStorage, k); } catch (e) {} };
    P.getItem = function (k) { if (byKey[k] && isLS(this)) readKeys[k] = true; return gi.apply(this, arguments); };
    P.setItem = function (k) { var r = si.apply(this, arguments); if (byKey[k] && !applying && onLocalChange && isLS(this)) onLocalChange(); return r; };
    P.removeItem = function (k) { var r = ri.apply(this, arguments); if (byKey[k] && !applying && onLocalChange && isLS(this)) onLocalChange(); return r; };
  })();

  function readTheme() {
    var t = null;
    try {
      t = localStorage.getItem(THEME_KEY);
      if (!t) { var b = JSON.parse(localStorage.getItem("personal-budget-v1") || "null"); t = b && b.theme; }
    } catch (e) {}
    return t === "light" || t === "dark" ? t : "auto";
  }
  function applyTheme() {
    var t = readTheme();
    if (t === "auto") delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
    var seg = document.getElementById("wssTheme");
    if (seg) seg.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.t === t)); });
  }
  function hooks() { return window.wsHooks || {}; }   // the budget page sets these so its own state follows
  function setTheme(t) {
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
    if (hooks().setTheme) hooks().setTheme(t);
    applyTheme();
  }
  applyTheme();   // before the page paints
  window.addEventListener("storage", function (e) { if (e.key === THEME_KEY || e.key === "personal-budget-v1") { applyTheme(); showName(); } if (e.key === BG_KEY) showBg(); });

  var css = [
    ".wsa { position: relative; }",
    ".wsa .wsa-btn { display: inline-flex; align-items: center; gap: 8px; padding: 4px 10px 4px 4px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); color: var(--text); font: 500 13px Inter, system-ui, sans-serif; cursor: pointer; }",
    ".wsa .wsa-btn:hover { background: var(--surface-2); }",
    ".wsa .wsa-av { width: 28px; height: 28px; border-radius: 50%; background: var(--btn); color: var(--btn-ink); display: grid; place-items: center; font-size: 13px; font-weight: 700; flex: none; }",
    ".wsa .wsa-menu { position: absolute; right: 0; top: calc(100% + 6px); min-width: 220px; z-index: 50; display: flex; flex-direction: column; padding: 6px; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,.14); text-align: left; }",
    ".wsa .wsa-menu[hidden], .wsa [hidden] { display: none !important; }",
    ".wsa .wsa-menu > button { display: flex; align-items: center; gap: 8px; width: 100%; border: 0; background: transparent; color: var(--text); font: 13px Inter, system-ui, sans-serif; padding: 7px 10px; border-radius: 8px; cursor: pointer; text-align: left; }",
    ".wsa .wsa-menu > button:hover { background: var(--surface-2); }",
    ".wsa .wsa-who { display: flex; flex-direction: column; gap: 2px; padding: 6px 10px 4px; font-size: 13px; color: var(--text); overflow-wrap: anywhere; }",
    ".wsa .wsa-who small { color: var(--text-2); font-size: 12px; }",
    ".wsa .wsa-div { height: 1px; background: var(--border); margin: 4px 0; }",
    ".wsa .wsa-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 8px; font-size: 13px; color: var(--text-2); }",
    ".wsa .wsa-seg { display: inline-flex; background: var(--surface-2); border-radius: 8px; padding: 2px; }",
    ".wsa .wsa-seg button { border: 0; background: none; font: 12px Inter, system-ui, sans-serif; padding: 3px 9px; border-radius: 6px; color: var(--text-2); cursor: pointer; }",
    ".wsa .wsa-seg button[aria-pressed=\"true\"] { background: var(--surface); color: var(--text); box-shadow: 0 1px 2px rgba(0,0,0,.08); }"
,
    ".wss { position: fixed; inset: 0; z-index: 80; background: rgba(20,15,10,.38); display: grid; place-items: center; padding: 16px; font: 14px/1.45 Inter, system-ui, sans-serif; color: var(--text); }",
    ".wss[hidden], .wss [hidden] { display: none !important; }",
    ".wss .wss-box { background: var(--surface); border: 1px solid var(--border); border-radius: 18px; width: min(480px, 100%); max-height: calc(100vh - 32px); overflow-y: auto; box-shadow: 0 30px 80px rgba(0,0,0,.28); padding: 22px 24px 20px; }",
    ".wss h2 { font-family: \"Instrument Serif\", Georgia, serif; font-weight: 400; font-size: 32px; line-height: 1; margin: 0 0 6px; letter-spacing: -0.01em; }",
    ".wss h3 { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: .08em; color: var(--text-2); margin: 20px 0 10px; }",
    ".wss .wss-sec { border-top: 1px solid var(--border); }",
    ".wss .wss-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 6px 0; min-height: 40px; }",
    ".wss .wss-row > span:first-child { color: var(--text-2); font-size: 13px; flex: none; }",
    ".wss input[type=text] { flex: 1; max-width: 240px; min-width: 0; padding: 8px 11px; border-radius: 10px; border: 1px solid var(--border); background: var(--input-bg, var(--surface)); color: var(--text); font: 14px Inter, system-ui, sans-serif; outline: none; }",
    ".wss input[type=text]:focus { border-color: var(--accent); }",
    ".wss .wss-email { font-size: 14px; overflow-wrap: anywhere; text-align: right; }",
    ".wss .wss-b { border: 1px solid var(--border); background: var(--surface-2); color: var(--text); border-radius: 10px; padding: 7px 12px; font: 500 13px Inter, system-ui, sans-serif; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; }",
    ".wss .wss-b:hover { filter: brightness(.97); }",
    ".wss .wss-b.primary { background: var(--btn); color: var(--btn-ink); border-color: var(--btn); }",
    ".wss .wss-seg { display: inline-flex; background: var(--surface-2); border-radius: 9px; padding: 2px; }",
    ".wss .wss-seg button { border: 0; background: none; font: 13px Inter, system-ui, sans-serif; padding: 5px 12px; border-radius: 7px; color: var(--text-2); cursor: pointer; }",
    ".wss .wss-seg button[aria-pressed=\"true\"] { background: var(--surface); color: var(--text); box-shadow: 0 1px 2px rgba(0,0,0,.1); }",
    ".wss .wss-bg { display: flex; gap: 14px; align-items: center; }",
    ".wss .wss-thumb { width: 120px; height: 76px; border-radius: 10px; border: 1px solid var(--border); background: var(--surface-2) center / cover no-repeat; flex: none; display: grid; place-items: center; color: var(--text-2); font-size: 12px; }",
    ".wss .wss-bgb { display: flex; flex-direction: column; gap: 6px; align-items: flex-start; }",
    ".wss .wss-note { font-size: 12px; color: var(--text-2); }",
    ".wss .wss-link { display: flex; gap: 6px; margin-top: 10px; }",
    ".wss .wss-link input[type=text] { max-width: none; }",
    ".wss .wss-linkmsg { font-size: 12px; color: var(--text-2); margin-top: 6px; line-height: 1.4; }",
    ".wss .wss-linkmsg.bad { color: var(--bad, #b3261e); }",
    ".wss .wss-foot { display: flex; justify-content: flex-end; margin-top: 22px; }"
  ].join("\n");

  var G = '<svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.5 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.8 6C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.3.8-4.7l-7.8-6C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.8-6z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.8 6C6.6 42.6 14.6 48 24 48z"/></svg>';
  var GEAR = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
  var auth = { signIn: null, signOut: null }, curUser = null;
  function signIn() {
    if (hooks().signIn) return hooks().signIn();
    if (!window.FIREBASE_CONFIG) { alert("Sign-in isn't set up yet."); return; }
    if (auth.signIn) auth.signIn(); else alert("Sign-in is still loading. Check your internet connection and try again.");
  }
  function signOut() { if (hooks().signOut) hooks().signOut(); else if (auth.signOut) auth.signOut(); }

  function showName() {
    var n = readName();
    var av = document.getElementById("wsaAv"), nm = document.getElementById("wsaName");
    if (av) av.textContent = n ? n.charAt(0).toUpperCase() : "?";
    if (nm) nm.textContent = n || "My account";
    if (window.wsNameChanged) window.wsNameChanged(n);
  }
  function readName() {
    try { var b = JSON.parse(localStorage.getItem("personal-budget-v1") || "null"); return (b && b.user && b.user.name || "").trim(); } catch (e) { return ""; }
  }
  function saveName(n) {   // the name lives with the budget (and syncs with it)
    n = n.trim().slice(0, 40);
    if (hooks().setName) { hooks().setName(n); showName(); return; }
    try {
      var b = JSON.parse(localStorage.getItem("personal-budget-v1") || "null");
      if (!b || typeof b !== "object") b = { setupDone: false };
      b.user = b.user || {}; b.user.name = n;
      localStorage.setItem("personal-budget-v1", JSON.stringify(b));
      var m = JSON.parse(localStorage.getItem("personal-budget-v1-sync") || "null");
      if (m && m.uid) { m.dirty = true; localStorage.setItem("personal-budget-v1-sync", JSON.stringify(m)); }   // uploads next time the budget opens
    } catch (e) {}
    showName();
  }
  function setUser(u) {
    curUser = u; showUser();
  }
  function showUser() {
    var u = curUser, em = document.getElementById("wssEmail");
    if (em) {
      em.textContent = u ? u.email : "Not signed in";
      document.getElementById("wssIn").hidden = !!u;
      document.getElementById("wssOut").hidden = !u;
    }
    var who = document.getElementById("wsaWho");
    if (!who) return;
    who.hidden = !u;
    document.getElementById("wsaEmail").textContent = u ? u.email : "";
    document.getElementById("wsaIn").hidden = !!u;
    document.getElementById("wsaOut").hidden = !u;
  }

  // ---------- Settings ----------
  function showBg() {
    var u = null; try { u = localStorage.getItem(BG_KEY); } catch (e) {}
    var th = document.getElementById("wssThumb");
    if (!th) return;
    th.style.backgroundImage = u ? 'url("' + u + '")' : "";
    th.textContent = u ? "" : "None";
    document.getElementById("wssBgDel").hidden = !u;
    document.getElementById("wssBgMove").hidden = !u || !window.wsBgMove;
    var pos = null; try { pos = localStorage.getItem(BG_KEY + "-pos"); } catch (e) {}
    th.style.backgroundPosition = pos || "";
  }
  function pickBg(f) {
    var img = new Image(), url = URL.createObjectURL(f);
    img.onload = function () {   // shrink it so it fits in the browser's storage
      var k = Math.min(1, 2200 / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      var q = 0.85, data = c.toDataURL("image/jpeg", q);
      while (data.length > 1500000 && q > 0.4) { q -= 0.1; data = c.toDataURL("image/jpeg", q); }
      try { localStorage.setItem(BG_KEY, data); localStorage.removeItem(BG_KEY + "-pos"); } catch (e) { alert("That picture is too large to save. Try a smaller one."); return; }
      showBg(); if (window.wsBgChanged) window.wsBgChanged();
      if (window.wsBgMove) { closeSettings(); window.wsBgMove(); }   // on the home page: drag the new picture into place
    };
    img.onerror = function () { URL.revokeObjectURL(url); alert("That file isn't a picture this browser can open."); };
    img.src = url;
  }
  // a picture from a web link: the link is saved (not the picture), so it's tiny and syncs everywhere
  function linkMsg(t, bad) { var m = document.getElementById("wssBgMsg"); if (!m) return; m.hidden = !t; m.textContent = t; m.classList.toggle("bad", !!bad); }
  function bgLinkFix(raw) {
    var u; try { u = new URL(raw.trim()); } catch (e) { return { err: "That doesn't look like a web link. It should start with https://" }; }
    if (!/^https?:$/.test(u.protocol)) return { err: "That doesn't look like a web link. It should start with https://" };
    var h = u.hostname.replace(/^www\./, ""), m;
    // Google Drive share link -> the picture itself (the file must be shared as "Anyone with the link")
    if (h === "drive.google.com" && ((m = u.pathname.match(/\/file\/d\/([\w-]+)/)) || (m = [0, u.searchParams.get("id")])[1]))
      return { url: "https://drive.google.com/thumbnail?id=" + encodeURIComponent(m[1]) + "&sz=w2560" };
    // Google Photos share links open a page, not the picture
    if (h === "photos.app.goo.gl" || h === "goo.gl" || (h === "photos.google.com" && !/\.(jpe?g|png|webp|gif)$/i.test(u.pathname)))
      return { err: "That's a link to a Google Photos page, not the picture itself. Open the photo, right-click it (on a phone: press and hold) and choose “Copy image address”, then paste that here." };
    return { url: u.href };
  }
  function useBgLink(raw) {
    if (!raw.trim()) { document.getElementById("wssBgUrl").focus(); return; }
    var r = bgLinkFix(raw);
    if (r.err) return linkMsg(r.err, true);
    var url = r.url.replace(/["\\\n\r]/g, encodeURIComponent);   // safe inside url("...")
    linkMsg("Loading the picture…");
    var img = new Image();
    img.onload = function () {
      try { localStorage.setItem(BG_KEY, url); localStorage.removeItem(BG_KEY + "-pos"); } catch (e) { return linkMsg("Couldn't save that link.", true); }
      linkMsg(""); document.getElementById("wssBgLink").hidden = true; document.getElementById("wssBgUrl").value = "";
      showBg(); if (window.wsBgChanged) window.wsBgChanged();
      if (window.wsBgMove) { closeSettings(); window.wsBgMove(); }
    };
    img.onerror = function () { linkMsg("Couldn't load a picture from that link. Make sure it's a link to the picture itself (right-click the picture → “Copy image address”) and that it's shared publicly.", true); };
    img.src = url;
  }
  function closeSettings() { var d = document.getElementById("wss"); if (d && !d.hidden) { saveName(document.getElementById("wssName").value); d.hidden = true; } }
  function buildSettings() {
    if (!document.getElementById("wsaCss")) { var st = document.createElement("style"); st.id = "wsaCss"; st.textContent = css; document.head.appendChild(st); }
    var d = document.createElement("div");
    d.className = "wss"; d.id = "wss"; d.hidden = true;
    d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "wssT");
    d.innerHTML =
      '<div class="wss-box">' +
        '<h2 id="wssT">Settings</h2>' +
        '<h3>Profile</h3>' +
        '<div class="wss-row"><span>What we call you</span><input type="text" id="wssName" maxlength="40" placeholder="Your name" autocomplete="off"></div>' +
        '<div class="wss-row"><span>Email linked</span><span class="wss-email" id="wssEmail"></span></div>' +
        '<div class="wss-row" style="justify-content:flex-end;min-height:0"><button type="button" class="wss-b" id="wssIn">' + G + 'Sign in with Google</button><button type="button" class="wss-b" id="wssOut" hidden>Sign out</button></div>' +
        '<div class="wss-sec"><h3>Appearance</h3>' +
        '<div class="wss-row"><span>Light or dark</span><span class="wss-seg" id="wssTheme"><button type="button" data-t="auto">Auto</button><button type="button" data-t="light">Light</button><button type="button" data-t="dark">Dark</button></span></div></div>' +
        '<div class="wss-sec"><h3>Background picture</h3>' +
        '<div class="wss-bg"><div class="wss-thumb" id="wssThumb"></div><div class="wss-bgb"><button type="button" class="wss-b" id="wssBgPick">Choose a picture</button><button type="button" class="wss-b" id="wssBgLinkBtn">Use a link</button><button type="button" class="wss-b" id="wssBgMove" hidden>Move picture</button><button type="button" class="wss-b" id="wssBgDel" hidden>Remove</button><span class="wss-note">Shows on your My Workspace home page.</span></div></div>' +
        '<form class="wss-link" id="wssBgLink" hidden><input type="text" id="wssBgUrl" inputmode="url" autocomplete="off" spellcheck="false" placeholder="Paste a picture link"><button class="wss-b primary" type="submit">Use</button></form>' +
        '<div class="wss-linkmsg" id="wssBgMsg" hidden></div>' +
        '<input type="file" id="wssBgFile" accept="image/*" hidden></div>' +
        '<div class="wss-foot"><button type="button" class="wss-b primary" id="wssDone">Done</button></div>' +
      '</div>';
    document.body.appendChild(d);
    function close() { saveName(document.getElementById("wssName").value); d.hidden = true; }
    d.addEventListener("click", function (e) { if (e.target === d) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !d.hidden) close(); });
    document.getElementById("wssDone").addEventListener("click", close);
    document.getElementById("wssName").addEventListener("change", function () { saveName(this.value); });
    document.getElementById("wssName").addEventListener("keydown", function (e) { if (e.key === "Enter") this.blur(); });
    document.getElementById("wssTheme").addEventListener("click", function (e) { var b = e.target.closest("button[data-t]"); if (b) setTheme(b.dataset.t); });
    document.getElementById("wssIn").addEventListener("click", signIn);
    document.getElementById("wssOut").addEventListener("click", signOut);
    document.getElementById("wssBgPick").addEventListener("click", function () { document.getElementById("wssBgFile").click(); });
    document.getElementById("wssBgFile").addEventListener("change", function () { var f = this.files[0]; this.value = ""; if (f) pickBg(f); });
    document.getElementById("wssBgLinkBtn").addEventListener("click", function () {
      var f = document.getElementById("wssBgLink"); f.hidden = !f.hidden; linkMsg("");
      if (!f.hidden) document.getElementById("wssBgUrl").focus();
    });
    document.getElementById("wssBgLink").addEventListener("submit", function (e) { e.preventDefault(); useBgLink(document.getElementById("wssBgUrl").value); });
    document.getElementById("wssBgMove").addEventListener("click", function () { closeSettings(); window.wsBgMove(); });
    document.getElementById("wssBgDel").addEventListener("click", function () { try { localStorage.removeItem(BG_KEY); localStorage.removeItem(BG_KEY + "-pos"); } catch (e) {} showBg(); if (window.wsBgChanged) window.wsBgChanged(); });
  }
  function openSettings() {
    if (!document.getElementById("wss")) buildSettings();
    document.getElementById("wssName").value = readName();
    showUser(); showBg(); applyTheme();
    document.getElementById("wss").hidden = false;
  }
  window.wsAccount = { openSettings: openSettings, setUser: setUser };

  function mount() {
    var host = document.getElementById("acct");
    if (!host) return;
    if (!document.getElementById("wsaCss")) { var st = document.createElement("style"); st.id = "wsaCss"; st.textContent = css; document.head.appendChild(st); }
    host.className = "wsa";
    host.innerHTML =
      '<button type="button" class="wsa-btn" id="wsaBtn" aria-haspopup="true" aria-expanded="false"><span class="wsa-av" id="wsaAv"></span><span id="wsaName"></span>' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg></button>' +
      '<div class="wsa-menu" id="wsaMenu" hidden>' +
        '<div class="wsa-who" id="wsaWho" hidden><span id="wsaEmail"></span><small>Signed in with Google</small></div>' +
        '<button type="button" id="wsaIn">' + G + 'Sign in with Google</button>' +
        '<button type="button" id="wsaOut" hidden>Sign out</button>' +
        '<div class="wsa-div"></div>' +
        '<button type="button" id="wsaSet">' + GEAR + 'Settings</button>' +
      '</div>';
    var menu = document.getElementById("wsaMenu"), btn = document.getElementById("wsaBtn");
    function open(o) { menu.hidden = !o; btn.setAttribute("aria-expanded", String(o)); }
    btn.addEventListener("click", function (e) { e.stopPropagation(); open(menu.hidden); });
    document.addEventListener("click", function (e) { if (!menu.hidden && !host.contains(e.target)) open(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") open(false); });
    document.getElementById("wsaSet").addEventListener("click", function () { open(false); openSettings(); });
    document.getElementById("wsaIn").addEventListener("click", function () { open(false); signIn(); });
    document.getElementById("wsaOut").addEventListener("click", function () { open(false); signOut(); });
    showName(); setUser(null);
    startAuth();
  }

  // Safari blocks the Google window if sign-in took a moment to get ready after the tap. Everything is ready
  // now, so one more tap on our own button opens it straight away. (The budget page uses this too.)
  function popupRetry(go) {
    var old = document.getElementById("wsRetry"); if (old) old.remove();
    var d = document.createElement("div");
    d.id = "wsRetry";
    d.style.cssText = "position:fixed;inset:0;z-index:1000;display:grid;place-items:center;padding:16px;background:rgba(20,17,16,.35)";
    d.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="wsRetryT" style="width:100%;max-width:340px;background:var(--surface,#f7f4ef);color:var(--text,#1b1814);border:1px solid var(--border,rgba(27,24,20,.09));border-radius:16px;padding:22px;box-shadow:0 14px 36px rgba(0,0,0,.18);font:14px/1.45 Inter,system-ui,sans-serif">' +
      '<div id="wsRetryT" style="font-weight:600;font-size:15px;margin-bottom:6px">Finish signing in</div>' +
      '<div style="color:var(--text-2,#7d7264);margin-bottom:18px">Your browser blocked the Google sign-in window. Tap below to open it.</div>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" data-x style="font:inherit;padding:8px 14px;border-radius:10px;border:1px solid var(--border,rgba(27,24,20,.09));background:none;color:inherit;cursor:pointer">Cancel</button>' +
      '<button type="button" data-go style="font:inherit;font-weight:600;padding:8px 14px;border-radius:10px;border:0;background:var(--btn,#1b1814);color:var(--btn-ink,#f7f4ef);cursor:pointer;display:inline-flex;align-items:center;gap:8px">' + G + 'Continue with Google</button></div></div>';
    d.addEventListener("click", function (e) {
      if (e.target.closest("[data-go]")) { d.remove(); go(); }
      else if (e.target.closest("[data-x]") || e.target === d) d.remove();
    });
    document.body.appendChild(d);
    d.querySelector("[data-go]").focus();
  }
  window.wsPopupRetry = popupRetry;

  // the same Google sign-in as the budget (one sign-in covers every page on this site)
  function startAuth() {
    var cfg = window.FIREBASE_CONFIG;
    if (!cfg || !cfg.apiKey || window.budgetApp) return;   // the budget page runs its own sign-in
    var base = "https://www.gstatic.com/firebasejs/13.4.0/";
    Promise.all([import(base + "firebase-app.js"), import(base + "firebase-auth.js"), import(base + "firebase-firestore.js")]).then(function (m) {
      var fb = m[0].initializeApp(cfg), A = m[1], a = A.getAuth(fb), sync = startSync(m[2], m[2].getFirestore(fb));
      auth.signIn = function go() {
        A.signInWithPopup(a, new A.GoogleAuthProvider()).catch(function (e) {
          if (e && e.code === "auth/popup-blocked") return popupRetry(go);
          if (e && e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") alert("Couldn't sign in: " + (e.message || e.code));
        });
      };
      auth.signOut = function () { A.signOut(a); };
      A.onAuthStateChanged(a, function (u) { setUser(u ? { email: u.email || u.displayName || "Google account" } : null); sync(u); });
    }).catch(function (e) { console.warn("Sign-in unavailable:", e); });
  }

  // ---------- keep the home page, study plan, theme and background in your Google account ----------
  function hash(s) {   // short fingerprint, so a big picture is never stored twice
    if (s == null) return "-";
    var h = 5381; for (var i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) | 0;
    return s.length + ":" + h;
  }
  function shrinkPic(data, max) {   // a smaller copy of the background for the account (each account's data has a 1 MB limit)
    return new Promise(function (res) {
      var img = new Image();
      img.onload = function () {
        var k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        var q = 0.8, out = c.toDataURL("image/jpeg", q);
        while (out.length > max && q > 0.35) { q -= 0.1; out = c.toDataURL("image/jpeg", q); }
        res(out.length <= max ? out : null);
      };
      img.onerror = function () { res(null); };
      img.src = data;
    });
  }
  function describe(n, v) {   // "3 folders, 12 bookmarks" for the which-one-to-keep question
    try {
      var s = JSON.parse(v);
      if (n === "ws") return (s.folders || []).length + " folders, " + (s.links || []).length + " bookmarks";
      if (n === "study") return (s.classes || []).length + " classes, " + (s.entries || []).length + " study blocks";
    } catch (e) {}
    return "saved data";
  }
  function startSync(F, db) {
    var BG_MAX = 600000, user = null, ref = null, unsub = null, ready = false, timer = null, sent = {}, warned = false;
    function meta() { try { return JSON.parse(rawGet(SYNC_META)) || {}; } catch (e) { return {}; } }
    function setMeta(m) { try { rawSet(SYNC_META, JSON.stringify(m)); } catch (e) {} }
    onLocalChange = function () { if (user && ready) { clearTimeout(timer); timer = setTimeout(push, 1500); } };
    function push() {   // upload whatever changed in this browser since the last sync
      if (!user) return;
      var m = meta(), b = m.uid === user.uid ? m.base || {} : {};
      var names = Object.keys(SYNC).filter(function (n) { return !b[n] || hash(rawGet(SYNC[n])) !== b[n].l; });
      if (names.length) upload(names);
    }
    function upload(names) {
      var uid = user.uid;
      return Promise.all(names.map(function (n) {
        var v = rawGet(SYNC[n]);
        return (n === "bg" && v && v.length > BG_MAX ? shrinkPic(v, BG_MAX) : Promise.resolve(v)).then(function (c) { return { n: n, l: v, c: c }; });
      })).then(function (rows) {
        rows = rows.filter(function (r) { return !(r.n === "bg" && r.l && !r.c); });   // a picture that can't shrink enough stays on this device
        if (!rows.length || !user || user.uid !== uid) return;
        var ls = {};
        rows.forEach(function (r) { ls[r.n] = { v: r.c == null ? null : r.c, t: Date.now() }; sent[r.n] = hash(r.c); });
        return F.setDoc(ref, { ls: ls }, { merge: true }).then(function () {
          if (!user || user.uid !== uid) return;
          var m = meta(); if (m.uid !== uid) m = { uid: uid, base: {} };
          m.base = m.base || {};
          rows.forEach(function (r) { m.base[r.n] = { l: hash(r.l), c: hash(r.c) }; });
          setMeta(m);
        });
      }).catch(function (e) {
        console.warn("Couldn't save to your account:", e);
        if (!warned && e && e.code === "permission-denied") { warned = true; alert("Your home page couldn't be saved to your Google account (permission denied). The Firebase security rules need updating."); }
      });
    }
    function apply(vals) {   // put the account's versions into this browser, then let the page redraw
      var names = Object.keys(vals);
      if (!names.length) return;
      applying = true;
      names.forEach(function (n) { try { if (vals[n] == null) rawRemove(SYNC[n]); else rawSet(SYNC[n], vals[n]); } catch (e) {} });
      applying = false;
      names.forEach(function (n) { try { window.dispatchEvent(new StorageEvent("storage", { key: SYNC[n] })); } catch (e) {} });
      if (vals.hasOwnProperty("study") && readKeys[SYNC.study]) location.reload();   // the study plan only reads its data on load
    }
    function onSnap(snap) {
      if (snap.metadata.hasPendingWrites || (!ready && snap.metadata.fromCache)) return;
      var cloud = (snap.exists() && snap.data().ls) || {}, m = meta(), first = m.uid !== user.uid;
      var base = first ? {} : m.base || {}, vals = {}, same = [], up = [], conflicts = [];
      Object.keys(SYNC).forEach(function (n) {
        var has = !!cloud[n], c = has ? cloud[n].v : null, cH = hash(c), l = rawGet(SYNC[n]), b = base[n];
        if (has && sent[n] === cH) return;   // our own upload coming back
        if (b) {   // synced here before: whichever side changed wins (this browser, if both did)
          if (hash(l) !== b.l) up.push(n); else if (has && cH !== b.c) vals[n] = c;
          return;
        }
        if (!has) { if (l != null) up.push(n); return; }   // the account doesn't have it yet
        if (l === c) { same.push(n); return; }
        if (l == null) { vals[n] = c; return; }
        if (n === "ws" || n === "study") conflicts.push({ n: n, c: c, l: l }); else vals[n] = c;
      });
      if (conflicts.length) {
        var msg = "Your Google account already has saved data from another device:\n\n" + conflicts.map(function (x) {
          return (x.n === "ws" ? "Home page" : "Study plan") + "\n   In your account: " + describe(x.n, x.c) + "\n   In this browser: " + describe(x.n, x.l);
        }).join("\n\n") + "\n\nOK = use your account's version here (replaces this browser's).\nCancel = keep this browser's and save it to your account.";
        var useCloud = confirm(msg);
        conflicts.forEach(function (x) { if (useCloud) vals[x.n] = x.c; else up.push(x.n); });
      }
      m = first ? { uid: user.uid, base: {} } : m;
      m.base = m.base || {};
      Object.keys(vals).concat(same).forEach(function (n) { var v = vals.hasOwnProperty(n) ? vals[n] : rawGet(SYNC[n]); m.base[n] = { l: hash(v), c: hash(v) }; });
      setMeta(m);
      ready = true;
      apply(vals);
      if (up.length) upload(up);
    }
    return function (u) {
      if (unsub) { unsub(); unsub = null; }
      clearTimeout(timer); user = u; ready = false; sent = {};
      if (!u) return;
      ref = F.doc(db, "users", u.uid);
      unsub = F.onSnapshot(ref, onSnap, function (e) { console.warn("Couldn't reach your account:", e); });
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();

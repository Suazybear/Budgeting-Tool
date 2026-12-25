// Shared account menu + appearance for My Workspace and the study plan.
// Put <div id="acct"></div> where the account button should go, and load
// firebase-config.js, then this file, in the page's <head>.
// The light/dark choice lives in localStorage "workspace-theme" (auto / light / dark)
// and is shared with the budget page, so every page always matches.
(function () {
  "use strict";
  var THEME_KEY = "workspace-theme";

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
    var seg = document.getElementById("wsaTheme");
    if (seg) seg.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.t === t)); });
  }
  function setTheme(t) {
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
    applyTheme();
  }
  applyTheme();   // before the page paints
  window.addEventListener("storage", function (e) { if (e.key === THEME_KEY || e.key === "personal-budget-v1") { applyTheme(); showName(); } });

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
  ].join("\n");

  var G = '<svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.5 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.8 6C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.3.8-4.7l-7.8-6C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.8-6z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.8 6C6.6 42.6 14.6 48 24 48z"/></svg>';
  var auth = { signIn: null, signOut: null };

  function showName() {
    var n = "";
    try { var b = JSON.parse(localStorage.getItem("personal-budget-v1") || "null"); n = (b && b.user && b.user.name || "").trim(); } catch (e) {}
    var av = document.getElementById("wsaAv"), nm = document.getElementById("wsaName");
    if (av) av.textContent = n ? n.charAt(0).toUpperCase() : "?";
    if (nm) nm.textContent = n || "My account";
  }
  function setUser(u) {
    var who = document.getElementById("wsaWho");
    if (!who) return;
    who.hidden = !u;
    document.getElementById("wsaEmail").textContent = u ? u.email : "";
    document.getElementById("wsaIn").hidden = !!u;
    document.getElementById("wsaOut").hidden = !u;
  }

  function mount() {
    var host = document.getElementById("acct");
    if (!host) return;
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    host.className = "wsa";
    host.innerHTML =
      '<button type="button" class="wsa-btn" id="wsaBtn" aria-haspopup="true" aria-expanded="false"><span class="wsa-av" id="wsaAv"></span><span id="wsaName"></span>' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg></button>' +
      '<div class="wsa-menu" id="wsaMenu" hidden>' +
        '<div class="wsa-who" id="wsaWho" hidden><span id="wsaEmail"></span><small>Signed in with Google</small></div>' +
        '<button type="button" id="wsaIn">' + G + 'Sign in with Google</button>' +
        '<button type="button" id="wsaOut" hidden>Sign out</button>' +
        '<div class="wsa-div"></div>' +
        '<div class="wsa-row"><span>Appearance</span><span class="wsa-seg" id="wsaTheme"><button type="button" data-t="auto">Auto</button><button type="button" data-t="light">Light</button><button type="button" data-t="dark">Dark</button></span></div>' +
      '</div>';
    var menu = document.getElementById("wsaMenu"), btn = document.getElementById("wsaBtn");
    function open(o) { menu.hidden = !o; btn.setAttribute("aria-expanded", String(o)); }
    btn.addEventListener("click", function (e) { e.stopPropagation(); open(menu.hidden); });
    document.addEventListener("click", function (e) { if (!menu.hidden && !host.contains(e.target)) open(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") open(false); });
    document.getElementById("wsaTheme").addEventListener("click", function (e) { var b = e.target.closest("button[data-t]"); if (b) setTheme(b.dataset.t); });
    document.getElementById("wsaIn").addEventListener("click", function () {
      open(false);
      if (!window.FIREBASE_CONFIG) { alert("Sign-in isn't set up yet."); return; }
      if (auth.signIn) auth.signIn(); else alert("Sign-in is still loading. Check your internet connection and try again.");
    });
    document.getElementById("wsaOut").addEventListener("click", function () { open(false); if (auth.signOut) auth.signOut(); });
    showName(); applyTheme(); setUser(null);
    startAuth();
  }

  // the same Google sign-in as the budget (one sign-in covers every page on this site)
  function startAuth() {
    var cfg = window.FIREBASE_CONFIG;
    if (!cfg || !cfg.apiKey) return;
    var base = "https://www.gstatic.com/firebasejs/13.4.0/";
    Promise.all([import(base + "firebase-app.js"), import(base + "firebase-auth.js")]).then(function (m) {
      var A = m[1], a = A.getAuth(m[0].initializeApp(cfg));
      auth.signIn = function () {
        A.signInWithPopup(a, new A.GoogleAuthProvider()).catch(function (e) {
          if (e && e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") alert("Couldn't sign in: " + (e.message || e.code));
        });
      };
      auth.signOut = function () { A.signOut(a); };
      A.onAuthStateChanged(a, function (u) { setUser(u ? { email: u.email || u.displayName || "Google account" } : null); });
    }).catch(function (e) { console.warn("Sign-in unavailable:", e); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();

/* =====================================================================
   Thought of the Day – "Apex Night" welcome overlay for the ERPNext desk
   Apex Softnet · custom app "apex_totd" · thoughts come from the
   "Daily Thought" DocType via apex_totd.api.get_thought_of_the_day
   ===================================================================== */
(function () {
  "use strict";

  /* ======================= 1. SETTINGS (edit me) ======================= */
  const TOTD = {
    apiMethod: "apex_totd.api.get_thought_of_the_day", // server method that returns today's thought
    minMs: 5000,            // shortest display time (ms)
    maxMs: 10000,           // longest display time (ms)
    bufferMs: 3000,         // extra time added to the reading time (ms)
    wordsPerMinute: 200,    // reading speed used to compute display time
    // Apex Softnet wordmark (top-left), drawn in CSS to match the company logo
    brand: { first: "ape", x: "x", second: "softnet", tagline: "Backbone of your business" },
    logoUrl: "", // optional: e.g. "/files/apex-logo-white.png" – replaces the CSS wordmark
    //Entry testing commit
    fontUrl: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,500&family=Nunito:wght@800&family=Poppins:wght@400;500;600&display=swap"
  };

  /* ======================= 2. HELPERS ======================= */
  const IDS = { style: "totd-style", font: "totd-font", overlay: "totd-overlay" };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function isDesk() { return /^\/(app|desk)(\/|$)/.test(window.location.pathname || ""); }

  function frappeReady() {
    return typeof window.frappe !== "undefined" && frappe.boot && frappe.app &&
      frappe.session && frappe.session.user && frappe.session.user !== "Guest";
  }

  /* Ask the server for today's thought. Resolves to {text, author} or null.
     The server only answers once, right after a fresh login (see apex_totd/api.py).
     preview = true lets a System Manager see the popup any time, for testing. */
  function fetchThought(preview) {
    return new Promise(function (resolve) {
      try {
        frappe.call({
          method: TOTD.apiMethod,
          args: { preview: preview ? 1 : 0 },
          freeze: false,
          callback: function (r) {
            const m = r && r.message;
            resolve(m && m.text ? m : null);
          },
          error: function () { resolve(null); }
        });
      } catch (e) { resolve(null); }
    });
  }
  function readingMs(t) {
    const words = ((t.text || "") + " " + (t.author || "")).trim().split(/\s+/).length;
    const ms = (words / TOTD.wordsPerMinute) * 60000 + TOTD.bufferMs;
    return Math.round(Math.min(TOTD.maxMs, Math.max(TOTD.minMs, ms)));
  }
  function todayLabel() {
    const d = new Date();
    const wd = d.toLocaleDateString("en-GB", { weekday: "short" });
    const mo = d.toLocaleDateString("en-GB", { month: "short" });
    return wd + " · " + d.getDate() + " " + mo + " " + d.getFullYear();
  }

  function starsHtml(count) {
    let html = "";
    for (let i = 0; i < count; i++) {
      const r = Math.random();
      const size = r < 0.12 ? 3 : (r < 0.5 ? 2 : 1);
      const c = Math.random();
      const color = c < 0.15 ? "#ffc27a" : (c < 0.4 ? "#cfe4ff" : "#ffffff");
      const op = (0.35 + Math.random() * 0.6).toFixed(2);
      const glow = size === 3 ? "box-shadow:0 0 8px " + color + ";" : "";
      html += '<span class="totd-star" style="left:' + (Math.random() * 100).toFixed(2) + "%;top:" +
        (Math.random() * 100).toFixed(2) + "%;width:" + size + "px;height:" + size + "px;background:" + color +
        ";--o:" + op + ";opacity:" + op + ";animation-duration:" + (2 + Math.random() * 4).toFixed(2) +
        "s;animation-delay:-" + (Math.random() * 6).toFixed(2) + "s;" + glow + '"></span>';
    }
    return html;
  }

  /* ======================= 3. STYLES ======================= */
  function injectAssets() {
    if (!document.getElementById(IDS.font)) {
      const link = document.createElement("link");
      link.id = IDS.font; link.rel = "stylesheet"; link.href = TOTD.fontUrl;
      document.head.appendChild(link);
    }
    if (document.getElementById(IDS.style)) return;
    const css = `
#totd-overlay{position:fixed;inset:0;z-index:2147483000;overflow:hidden;cursor:pointer;user-select:none;outline:none;
  -webkit-tap-highlight-color:transparent;color:#f5f8ff;
  font-family:"Poppins",system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;
  background:radial-gradient(ellipse at 50% 30%,#12408a 0%,#0a1f4a 45%,#050b1f 100%);animation:totd-in .7s ease both}
#totd-overlay.totd-closing{animation:totd-out .55s ease forwards;pointer-events:none}
#totd-overlay *{box-sizing:border-box}
.totd-star{position:absolute;display:block;border-radius:50%;animation:totd-twinkle ease-in-out infinite}
.totd-horizon{position:absolute;left:10%;right:10%;bottom:-36vh;height:52vh;border-radius:50%;pointer-events:none;
  background:radial-gradient(ellipse at 50% 30%,rgba(247,148,29,.45) 0%,rgba(247,148,29,.12) 45%,rgba(247,148,29,0) 70%);
  animation:totd-breathe 6s ease-in-out infinite}
.totd-const{position:absolute}
.totd-const-a{right:5%;top:16%}.totd-const-b{left:5%;top:52%}
.totd-const polyline,.totd-peak polyline{stroke-dasharray:400;stroke-dashoffset:400;animation:totd-draw 2s ease .5s forwards}
.totd-brand{position:absolute;left:48px;top:30px;line-height:1;animation:totd-in .8s ease .3s both}
.totd-brand img{display:block;height:44px;width:auto}
.totd-logo{display:inline-block;text-align:right}
.totd-logo .word{position:relative;isolation:isolate;text-align:left;white-space:nowrap;font-size:32px;font-weight:800;
  letter-spacing:-.02em;font-family:"Nunito","Varela Round","Arial Rounded MT Bold",system-ui,sans-serif}
.totd-logo .b1{color:#4ea3ff}.totd-logo .b2{color:#f7941d}
.totd-logo .bx{position:relative;display:inline-block;width:.56em}
.totd-logo .bx svg{position:absolute;width:1.8em;height:1.25em;left:50%;bottom:-.34em;
  transform:translateX(-50%);overflow:visible;pointer-events:none}
.totd-logo .tag{margin-top:3px;font-family:"Poppins",system-ui,sans-serif;font-size:11px;font-weight:500;color:#8fc2ff}
.totd-date{position:absolute;right:48px;top:44px;font-size:13px;font-weight:500;letter-spacing:.16em;text-transform:uppercase;
  color:rgba(220,232,255,.75);animation:totd-in .8s ease .3s both}
.totd-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;
  text-align:center;padding:0 24px;animation:totd-rise .9s cubic-bezier(.2,.9,.25,1.1) .15s both}
.totd-peak{width:180px;height:96px;overflow:visible}
.totd-peak .pt,.totd-peak .halo{transform-box:fill-box;transform-origin:center}
.totd-peak .pt{opacity:0;animation:totd-star-pop .5s ease forwards}
.totd-peak .halo{opacity:0;animation:totd-halo 2.4s ease-in-out 1.9s infinite}
.totd-label{margin-top:20px;display:flex;align-items:center;gap:12px;font-size:12px;font-weight:600;letter-spacing:.3em;
  text-transform:uppercase;color:#ffb25c}
.totd-label i{display:block;width:32px;height:1px;background:#f7941d}
.totd-welcome{margin:22px 0 0;font-family:"Cormorant Garamond",Georgia,"Times New Roman",serif;font-weight:500;
  font-size:clamp(26px,2.8vw,36px);line-height:1.2;color:#e6eeff}
.totd-name{color:#ffb25c;animation:totd-glow 3s ease-in-out infinite}
.totd-divider{width:90px;height:1px;margin:28px 0;background:linear-gradient(90deg,rgba(111,177,255,0),#6fb1ff,rgba(111,177,255,0))}
.totd-quote{margin:0;max-width:880px;font-family:"Cormorant Garamond",Georgia,"Times New Roman",serif;font-style:italic;
  font-weight:500;font-size:clamp(30px,4.4vw,56px);line-height:1.2;color:#fbfcff;text-shadow:0 2px 24px rgba(0,0,0,.35)}
.totd-author{margin-top:18px;font-size:14px;letter-spacing:.08em;color:rgba(207,228,255,.8)}
.totd-hint{position:absolute;left:0;right:0;bottom:36px;display:flex;align-items:center;justify-content:center;gap:12px;
  font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:rgba(230,238,255,.85)}
.totd-hint .txt{animation:totd-pulse 2.2s ease-in-out infinite}
.totd-ring{width:26px;height:26px;transform:rotate(-90deg);flex-shrink:0}
.totd-ring .bar{stroke-dasharray:94.25;stroke-dashoffset:0;animation:totd-countdown linear forwards}
.totd-tap{display:none}
@media (hover:none){.totd-click{display:none}.totd-tap{display:inline}}
@media (max-width:600px){
  .totd-brand{left:0;right:0;top:34px;text-align:center}.totd-brand img{margin:0 auto;height:38px}
  .totd-logo .word{font-size:28px}
  .totd-date{left:0;right:0;top:98px;text-align:center;font-size:11px}
  .totd-const{display:none}.totd-peak{width:140px;height:76px}
  .totd-label{font-size:11px;letter-spacing:.26em}.totd-label i{display:none}
  .totd-wb{display:block}.totd-divider{width:70px;margin:22px 0}
  .totd-hint{bottom:30px;font-size:11px}.totd-ring{width:22px;height:22px}}
@media (max-height:560px){.totd-peak,.totd-const{display:none}.totd-divider{margin:14px 0}}
@keyframes totd-in{from{opacity:0}to{opacity:1}}
@keyframes totd-out{from{opacity:1;transform:scale(1)}to{opacity:0;transform:scale(1.03)}}
@keyframes totd-rise{from{opacity:0;transform:translateY(22px) scale(.96)}to{opacity:1;transform:none}}
@keyframes totd-twinkle{0%,100%{opacity:var(--o)}50%{opacity:calc(var(--o) * .2)}}
@keyframes totd-breathe{0%,100%{opacity:.8}50%{opacity:1}}
@keyframes totd-draw{to{stroke-dashoffset:0}}
@keyframes totd-star-pop{0%{opacity:0;transform:scale(0)}70%{opacity:1;transform:scale(1.7)}100%{opacity:1;transform:scale(1)}}
@keyframes totd-halo{0%,100%{opacity:.25;transform:scale(1)}50%{opacity:.75;transform:scale(1.9)}}
@keyframes totd-glow{0%,100%{text-shadow:0 0 10px rgba(247,148,29,.55),0 0 26px rgba(247,148,29,.25)}
  50%{text-shadow:0 0 18px rgba(247,148,29,.95),0 0 46px rgba(247,148,29,.5)}}
@keyframes totd-pulse{0%,100%{opacity:.45}50%{opacity:1}}
@keyframes totd-countdown{from{stroke-dashoffset:0}to{stroke-dashoffset:94.25}}
@media (prefers-reduced-motion:reduce){
  #totd-overlay{animation:totd-in .3s ease both}
  .totd-star,.totd-horizon,.totd-name,.totd-hint .txt,.totd-peak .halo,.totd-center,.totd-brand,.totd-date{animation:none}
  .totd-const polyline,.totd-peak polyline{animation:none;stroke-dashoffset:0}
  .totd-peak .pt{animation:none;opacity:1}}`;
    const style = document.createElement("style");
    style.id = IDS.style;
    style.textContent = css;
    document.head.appendChild(style);
  }

  /* ======================= 4. OVERLAY ======================= */
  function show(t) {
    if (!t || !t.text || document.getElementById(IDS.overlay)) return;
    injectAssets();

    const ms = readingMs(t);
    const name = frappe.session.user_fullname || frappe.session.user;
    const mobile = window.innerWidth < 600;

    const B = TOTD.brand;
    const brandX = '<svg viewBox="0 0 144 100" aria-hidden="true">' +
      '<path fill="#a9abad" d="M5 36C19 18 38 15 57 36L44 36C30 24 18 26 5 36ZM87 36C101 16 113 5 125 7C135 8 141 18 144 34C139 20 133 13 125 13C114 13 103 24 98 36ZM86 80H96C110 96 124 99 137 80C129 100 109 104 86 80Z"/>' +
      '<path fill="#0086bd" d="M50 40H62L93 77H81L71 65C58 84 44 100 29 99C18 98 10 91 5 78C13 91 22 96 33 93C45 90 54 77 65 59Z"/>' +
      '<path fill="#ed7800" d="M80 40H93L81 54L75 47Z"/>' +
      '</svg>';
    const brand = TOTD.logoUrl
      ? '<img src="' + esc(TOTD.logoUrl) + '" alt="' + esc(B.first + B.x + " " + B.second) + '">'
      : '<div class="totd-logo" role="img" aria-label="' + esc(B.first + B.x + " " + B.second) + '">' +
          '<div class="word"><span class="b1">' + esc(B.first) + '</span><span class="bx"> ' + brandX +
          '</span><span class="b2">' + esc(B.second) + "</span></div>" +
          (B.tagline ? '<div class="tag">' + esc(B.tagline) + "</div>" : "") +
        "</div>";

    // Apex peak constellation: stars light up left → top → right
    const pts = [[14, 88, 0.6, 2.5], [58, 48, 0.9, 3], [90, 10, 1.2, 4.5], [122, 48, 1.5, 3], [166, 88, 1.8, 2.5]];
    let peakStars = "";
    pts.forEach(function (p) {
      peakStars += '<circle class="pt" cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[3] + '" fill="' +
        (p[1] === 10 ? "#ffffff" : "#ffc27a") + '" style="animation-delay:' + p[2] + 's"></circle>';
    });

    const overlay = document.createElement("div");
    overlay.id = IDS.overlay;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Thought of the Day");
    overlay.tabIndex = -1;
    overlay.innerHTML =
      '<div aria-hidden="true">' + starsHtml(mobile ? 45 : 90) + "</div>" +
      '<div class="totd-horizon" aria-hidden="true"></div>' +
      '<svg class="totd-const totd-const-a" aria-hidden="true" width="260" height="170" viewBox="0 0 260 170">' +
        '<polyline points="10,140 70,100 130,120 190,50 250,30" fill="none" stroke="rgba(120,180,255,0.35)" stroke-width="1"></polyline>' +
        '<circle cx="10" cy="140" r="2" fill="#9cc8ff"></circle><circle cx="70" cy="100" r="2.5" fill="#9cc8ff"></circle>' +
        '<circle cx="130" cy="120" r="2" fill="#9cc8ff"></circle><circle cx="190" cy="50" r="3" fill="#cfe4ff"></circle>' +
        '<circle cx="250" cy="30" r="2" fill="#9cc8ff"></circle></svg>' +
      '<svg class="totd-const totd-const-b" aria-hidden="true" width="220" height="140" viewBox="0 0 220 140">' +
        '<polyline points="10,30 70,70 130,50 200,110" fill="none" stroke="rgba(120,180,255,0.3)" stroke-width="1"></polyline>' +
        '<circle cx="10" cy="30" r="2" fill="#9cc8ff"></circle><circle cx="70" cy="70" r="2.5" fill="#9cc8ff"></circle>' +
        '<circle cx="130" cy="50" r="2" fill="#9cc8ff"></circle><circle cx="200" cy="110" r="2" fill="#9cc8ff"></circle></svg>' +
      '<div class="totd-brand">' + brand + "</div>" +
      '<div class="totd-date">' + esc(todayLabel()) + "</div>" +
      '<div class="totd-center">' +
        '<svg class="totd-peak" aria-hidden="true" viewBox="0 0 180 96">' +
          '<polyline points="14,88 58,48 90,10 122,48 166,88" fill="none" stroke="rgba(247,148,29,0.6)" stroke-width="1.2"></polyline>' +
          '<polyline points="58,48 122,48" fill="none" stroke="rgba(247,148,29,0.45)" stroke-width="1"></polyline>' +
          '<circle class="halo" cx="90" cy="10" r="9" fill="rgba(247,148,29,0.35)"></circle>' + peakStars +
        "</svg>" +
        '<div class="totd-label"><i></i>Thought of the Day:<i></i></div>' +
        '<h1 class="totd-welcome"><span class="totd-wb">Welcome Back,</span> <span class="totd-name">' + esc(name) + "</span>,</h1>" +
        '<div class="totd-divider" aria-hidden="true"></div>' +
        '<p class="totd-quote">“' + esc(t.text) + "”</p>" +
        (t.author ? '<div class="totd-author">— ' + esc(t.author) + "</div>" : "") +
      "</div>" +
      '<div class="totd-hint">' +
        '<svg class="totd-ring" aria-hidden="true" viewBox="0 0 36 36">' +
          '<circle cx="18" cy="18" r="15" fill="none" stroke="rgba(247,148,29,0.22)" stroke-width="3"></circle>' +
          '<circle class="bar" cx="18" cy="18" r="15" fill="none" stroke="#f7941d" stroke-width="3" stroke-linecap="round"></circle>' +
        "</svg>" +
        '<span class="txt"><span class="totd-click">Click anywhere to continue</span><span class="totd-tap">Tap anywhere to continue</span></span>' +
      "</div>";
    overlay.querySelector(".totd-ring .bar").style.animationDuration = ms + "ms";

    const prevOverflow = document.body.style.overflow;
    const prevFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    document.body.appendChild(overlay);
    try { overlay.focus({ preventScroll: true }); } catch (e) { /* ignore */ }

    let closed = false, finished = false;
    const timer = setTimeout(close, ms);

    function finish() {
      if (finished) return;
      finished = true;
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      const s = document.getElementById(IDS.style); if (s) s.remove();
      document.body.style.overflow = prevOverflow;
      try { if (prevFocus && prevFocus.focus) prevFocus.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
    function close() {
      if (closed) return;
      closed = true;
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey, true);
      overlay.removeEventListener("click", close);
      overlay.classList.add("totd-closing");
      overlay.addEventListener("animationend", function (e) {
        if (e.target === overlay && e.animationName === "totd-out") finish();
      });
      setTimeout(finish, 750); // fallback if animations are disabled
    }
    function onKey(e) {
      e.stopPropagation(); // keep Frappe shortcuts from firing
      if (["Enter", " ", "Spacebar", "Escape", "Tab"].indexOf(e.key) !== -1) e.preventDefault();
      close();
    }
    overlay.addEventListener("click", close);
    window.addEventListener("keydown", onKey, true);
  }

  /* ======================= 5. BOOTSTRAP ======================= */
  function tryStart() {
    if (window.__totdHandled) return true;
    if (!frappeReady()) return false;
    window.__totdHandled = true;
    if (!isDesk()) return true;
    fetchThought(false).then(function (t) {
      if (t) setTimeout(function () { show(t); }, 400); // no thought found = no popup
    });
    return true;
  }

  // Testing helper (browser console, System Manager only):  frappe_totd.show()
  window.frappe_totd = {
    show: function () { if (frappeReady()) fetchThought(true).then(show); }
  };

  if (!tryStart()) {
    if (window.jQuery) jQuery(document).on("startup app_ready", tryStart);
    let tries = 0;
    const poll = setInterval(function () {
      if (tryStart() || ++tries > 60) clearInterval(poll);
    }, 250);
  }
})();
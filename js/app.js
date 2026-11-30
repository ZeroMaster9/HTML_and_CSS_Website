/* Zero Motors: shared code (layout, storage, accounts, reservations).
   Everything is stored in this browser with localStorage. There is no server. */
(function () {
  "use strict";
  var KEY_USERS = "zero.users", KEY_SESSION = "zero.session", KEY_RES = "zero.reservations", KEY_MSG = "zero.messages";
  var Z = (window.Zero = {});

  /* ---------- helpers ---------- */
  function read(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function write(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
  Z.money = function (n) { return "EGP " + Math.round(n).toLocaleString("en-US"); };
  Z.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  };
  Z.car = function (id) { return window.ZERO_CARS.filter(function (c) { return c.id === id; })[0]; };
  Z.toast = function (msg, kind) {
    var box = document.getElementById("toasts");
    if (!box) { box = document.createElement("div"); box.id = "toasts"; box.setAttribute("aria-live", "polite"); document.body.appendChild(box); }
    var t = document.createElement("div");
    t.className = "toast " + (kind || "");
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(function () { t.classList.add("hide"); setTimeout(function () { t.remove(); }, 300); }, 3200);
  };

  /* ---------- accounts ---------- */
  function hash(text) {
    var data = new TextEncoder().encode(text);
    return crypto.subtle.digest("SHA-256", data).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
    });
  }
  function salt() {
    var a = new Uint8Array(8); crypto.getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  }
  Z.user = function () {
    var email = read(KEY_SESSION, null);
    if (!email) return null;
    return read(KEY_USERS, {})[email] || null;
  };
  Z.signUp = function (data) {
    var users = read(KEY_USERS, {});
    var email = data.email.trim().toLowerCase();
    if (users[email]) return Promise.reject(new Error("An account with this email already exists. Sign in instead."));
    var s = salt();
    return hash(s + data.password).then(function (h) {
      users[email] = { email: email, name: data.name.trim(), age: data.age, color: data.color, salt: s, hash: h, created: new Date().toISOString() };
      write(KEY_USERS, users); write(KEY_SESSION, email);
      return users[email];
    });
  };
  Z.signIn = function (emailRaw, password) {
    var email = emailRaw.trim().toLowerCase();
    var u = read(KEY_USERS, {})[email];
    if (!u) return Promise.reject(new Error("Wrong email or password."));
    return hash(u.salt + password).then(function (h) {
      if (h !== u.hash) throw new Error("Wrong email or password.");
      write(KEY_SESSION, email);
      return u;
    });
  };
  Z.signOut = function () { localStorage.removeItem(KEY_SESSION); };
  Z.deleteAccount = function () {
    var u = Z.user(); if (!u) return;
    var users = read(KEY_USERS, {}); delete users[u.email]; write(KEY_USERS, users);
    write(KEY_RES, read(KEY_RES, []).filter(function (r) { return r.email !== u.email; }));
    Z.signOut();
  };

  /* ---------- reservations ---------- */
  Z.reservations = function () {
    var u = Z.user(); if (!u) return [];
    return read(KEY_RES, []).filter(function (r) { return r.email === u.email; });
  };
  Z.reserve = function (r) {
    var u = Z.user(); if (!u) throw new Error("Sign in first.");
    var all = read(KEY_RES, []);
    r.id = "ZM-" + Date.now().toString(36).toUpperCase();
    r.email = u.email; r.created = new Date().toISOString();
    all.push(r); write(KEY_RES, all);
    return r;
  };
  Z.cancelReservation = function (id) {
    var u = Z.user(); if (!u) return;
    write(KEY_RES, read(KEY_RES, []).filter(function (r) { return !(r.id === id && r.email === u.email); }));
  };

  /* ---------- contact messages ---------- */
  Z.saveMessage = function (m) {
    var all = read(KEY_MSG, []);
    m.id = "MSG-" + Date.now().toString(36).toUpperCase(); m.created = new Date().toISOString();
    all.push(m); write(KEY_MSG, all);
    return m;
  };

  /* ---------- layout ---------- */
  var NAV = [
    ["home", "zero-motors-home-page.html", "Home"], ["cars", "view-our-cars.html", "Our Cars"],
    ["locations", "locations.html", "Locations"], ["about", "about-us.html", "About"], ["contact", "contact-us.html", "Contact"]
  ];
  function header() {
    var page = document.body.getAttribute("data-page");
    var u = Z.user();
    var links = NAV.map(function (n) {
      return '<li><a href="' + n[1] + '"' + (n[0] === page ? ' aria-current="page"' : "") + ">" + n[2] + "</a></li>";
    }).join("");
    var account = u
      ? '<a class="btn btn-small btn-ghost" href="account.html">' + Z.esc(u.name.split(" ")[0] || "Account") + "</a>"
      : '<a class="btn btn-small" href="sign-up.html">Sign in</a>';
    return '<div class="bar"><a class="brand" href="zero-motors-home-page.html"><img src="Images/download.png" alt="" width="40" height="28"><span>ZERO <b>Motors</b></span></a>' +
      '<button class="menu-btn" aria-label="Menu" aria-expanded="false" aria-controls="nav">&#9776;</button>' +
      '<nav id="nav"><ul>' + links + "</ul>" +
      '<form class="nav-search" role="search" action="view-our-cars.html" method="get"><input type="search" name="q" placeholder="Search for a car" aria-label="Search for a car"></form>' +
      account + "</nav></div>";
  }
  function footer() {
    return '<div class="foot"><div><h4>ZERO Motors</h4><ul><li><a href="view-our-cars.html">Our cars</a></li><li><a href="sign-up.html">Sign up</a></li><li><a href="about-us.html">About us</a></li></ul></div>' +
      '<div><h4>Contact us</h4><ul><li><a href="mailto:ahmed217380@bue.edu.eg">Email</a></li><li><a href="tel:16424">Call 16424</a></li><li><a href="contact-us.html">Send a message</a></li></ul></div>' +
      '<div><h4>Follow us</h4><div class="social"><a href="https://www.youtube.com/channel/UCecsgHvtM78ZVf-9azMP2HQ" aria-label="YouTube"><i class="fab fa-youtube"></i></a>' +
      '<a href="https://www.facebook.com/MGMotorEgypt/" aria-label="Facebook"><i class="fab fa-facebook-f"></i></a>' +
      '<a href="https://www.instagram.com/mgmotoregypt/?hl=en" aria-label="Instagram"><i class="fab fa-instagram"></i></a></div></div></div>' +
      '<p class="legal">&copy; ZERO Motors. A class project: accounts and reservations are saved in your browser only.</p>';
  }
  document.addEventListener("DOMContentLoaded", function () {
    var h = document.getElementById("site-header"), f = document.getElementById("site-footer");
    if (h) h.innerHTML = header();
    if (f) f.innerHTML = footer();
    var u = Z.user();
    var btn = document.querySelector(".menu-btn"), nav = document.getElementById("nav");
    if (btn && nav) btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open"); btn.setAttribute("aria-expanded", open);
    });
    var q = new URLSearchParams(location.search).get("q");
    var box = document.querySelector(".nav-search input");
    if (box && q) box.value = q;
  });
})();

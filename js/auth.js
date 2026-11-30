(function () {
  var up = document.getElementById("form-up"), inn = document.getElementById("form-in");
  var tu = document.getElementById("tab-up"), ti = document.getElementById("tab-in");
  var next = new URLSearchParams(location.search).get("next");
  if (next && !/^[\w\-.]+\.html(\?[\w=&%\-.]*)?$/.test(next)) next = null;
  function go() { location.href = next || "account.html"; }
  if (Zero.user()) { go(); return; }

  function tab(signin) {
    up.hidden = signin; inn.hidden = !signin;
    tu.setAttribute("aria-selected", !signin); ti.setAttribute("aria-selected", signin);
  }
  tu.addEventListener("click", function () { tab(false); });
  ti.addEventListener("click", function () { tab(true); });
  if (new URLSearchParams(location.search).get("mode") === "signin") tab(true);

  function setErr(input, msg) { input.parentElement.querySelector(".err").textContent = msg || ""; input.setAttribute("aria-invalid", !!msg); return !msg; }
  function strength(p) {
    var s = 0; if (p.length >= 8) s++; if (p.length >= 12) s++; if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++; if (/\d/.test(p)) s++; if (/[^\w]/.test(p)) s++;
    return Math.min(s, 4);
  }
  var pass = document.getElementById("su-pass");
  pass.addEventListener("input", function () {
    var s = strength(pass.value), bar = document.getElementById("meter");
    bar.style.width = (pass.value ? s * 25 : 0) + "%";
    bar.style.background = ["#e5333d", "#e5333d", "#e0a030", "#9bc34a", "#2fbf71"][s];
    document.getElementById("meter-text").textContent = pass.value ? ["Very weak", "Weak", "Okay", "Good", "Strong"][s] : "Use letters, numbers and a symbol.";
  });

  up.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("su-name"), email = document.getElementById("su-email"), age = document.getElementById("su-age");
    var ok = true;
    ok = setErr(name, name.value.trim().length < 2 ? "Enter your name." : "") && ok;
    ok = setErr(email, /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim()) ? "" : "Enter a valid email.") && ok;
    ok = setErr(pass, pass.value.length < 8 ? "Use at least 8 characters." : strength(pass.value) < 2 ? "Add numbers, capitals or a symbol." : "") && ok;
    ok = setErr(age, +age.value >= 18 && +age.value <= 100 ? "" : "You must be 18 or older.") && ok;
    if (!ok) return;
    Zero.signUp({ name: name.value, email: email.value, password: pass.value, age: +age.value, color: document.getElementById("su-color").value })
      .then(function () { Zero.toast("Account created. Welcome!", "ok"); setTimeout(go, 500); })
      .catch(function (err) { setErr(email, err.message); });
  });
  inn.addEventListener("submit", function (e) {
    e.preventDefault();
    var email = document.getElementById("si-email"), p = document.getElementById("si-pass");
    setErr(email, ""); setErr(p, "");
    if (!email.value || !p.value) { setErr(p, "Enter your email and password."); return; }
    Zero.signIn(email.value, p.value).then(go).catch(function (err) { setErr(p, err.message); });
  });
})();

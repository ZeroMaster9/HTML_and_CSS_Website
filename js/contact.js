(function () {
  var form = document.getElementById("cform"), msg = document.getElementById("msg"), how = document.getElementById("how-val");
  function err(el, m) { el.parentElement.querySelector(".err").textContent = m || ""; return !m; }
  var sending = false, u = Zero.user();
  if (u) { document.getElementById("fn").value = u.name.split(" ")[0]; document.getElementById("ln").value = u.name.split(" ").slice(1).join(" "); how.value = u.email; }
  msg.addEventListener("input", function () { document.getElementById("count").textContent = msg.value.length; });
  form.addEventListener("change", function (e) {
    if (e.target.name !== "how") return;
    var mobile = e.target.value === "mobile";
    how.type = mobile ? "tel" : "email"; how.value = ""; how.autocomplete = mobile ? "tel" : "email";
    document.getElementById("how-label").textContent = mobile ? "Your mobile number" : "Your email";
  });
  form.addEventListener("reset", function () { if (sending) return; setTimeout(function () { document.getElementById("count").textContent = 0; document.getElementById("cresult").innerHTML = ""; }, 0); });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var fn = document.getElementById("fn"), ln = document.getElementById("ln"), mobile = form.how.value === "mobile", ok = true;
    ok = err(fn, fn.value.trim() ? "" : "Enter your first name.") && ok;
    ok = err(ln, ln.value.trim() ? "" : "Enter your last name.") && ok;
    ok = err(how, mobile ? (/^\+?[\d\s-]{8,15}$/.test(how.value.trim()) ? "" : "Enter a valid mobile number.") : (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(how.value.trim()) ? "" : "Enter a valid email.")) && ok;
    ok = err(msg, msg.value.trim().length < 10 ? "Write at least 10 characters." : "") && ok;
    if (!ok) return;
    var m = Zero.saveMessage({ first: fn.value.trim(), last: ln.value.trim(), how: form.how.value, contact: how.value.trim(), text: msg.value.trim() });
    var body = "From: " + m.first + " " + m.last + " (" + m.how + ": " + m.contact + ")\n\n" + m.text;
    var mail = "mailto:Zero_Motores157999@gmail.com?subject=" + encodeURIComponent("Message " + m.id) + "&body=" + encodeURIComponent(body);
    document.getElementById("cresult").innerHTML = '<div class="msg-ok">Thank you, ' + Zero.esc(m.first) + '. Your message is saved with reference <b>' + m.id + '</b>. This site has no mail server, so to deliver it to us <a href="' + Zero.esc(mail) + '">send it by email</a> (opens your mail app with the text filled in).</div>';
    sending = true; form.reset(); sending = false; document.getElementById("count").textContent = 0;
  });
})();

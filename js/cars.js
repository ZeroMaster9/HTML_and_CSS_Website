(function () {
  var cars = window.ZERO_CARS, grid = document.getElementById("cars"), dlg = document.getElementById("dlg");
  var f = { q: document.getElementById("q"), type: document.getElementById("type"), max: document.getElementById("max"), sort: document.getElementById("sort") };
  var picked = [], params = new URLSearchParams(location.search);
  if (params.get("q")) f.q.value = params.get("q");

  function list() {
    var q = f.q.value.trim().toLowerCase(), max = +f.max.value || Infinity;
    var out = cars.filter(function (c) {
      return (!q || (c.name + " " + c.type + " " + c.transmission).toLowerCase().indexOf(q) > -1) && (!f.type.value || c.type === f.type.value) && c.price <= max;
    });
    var s = f.sort.value;
    out.sort(function (a, b) {
      return s === "price-asc" ? a.price - b.price : s === "price-desc" ? b.price - a.price : s === "power" ? b.power - a.power : s === "speed" ? b.topSpeed - a.topSpeed : b.battery - a.battery;
    });
    return out;
  }
  function render() {
    var out = list();
    if (!out.length) { grid.innerHTML = '<div class="empty" style="grid-column:1/-1">No car matches these filters. Clear the search or raise the price limit.</div>'; return; }
    grid.innerHTML = out.map(function (c) {
      return '<article class="card"><div class="pic"><img src="' + c.image + '" alt="' + Zero.esc(c.name) + '"></div><div class="body"><h3>' + Zero.esc(c.name) + '<span class="tag">' + c.type + "</span></h3>" +
        '<ul class="specs"><li>Power <b>' + c.power + ' PS</b></li><li>Top speed <b>' + c.topSpeed + ' km/h</b></li><li>Battery <b>' + c.battery + ' kWh</b></li><li>CO<sub>2</sub> <b>' + c.co2 + ' g/km</b></li><li style="grid-column:1/-1">' + c.transmission + "</li></ul>" +
        '<label class="cmp"><input type="checkbox" data-cmp="' + c.id + '"' + (picked.indexOf(c.id) > -1 ? " checked" : "") + '> Compare</label>' +
        '<div class="price">' + Zero.money(c.price) + '</div><div class="actions"><button class="btn btn-ghost" data-price="' + c.id + '">Price it</button><button class="btn" data-reserve="' + c.id + '">Reserve</button></div></div></article>';
    }).join("");
  }
  ["input", "change"].forEach(function (ev) { document.getElementById("filters").addEventListener(ev, render); });

  /* compare */
  var bar = document.getElementById("cmpbar");
  function bartext() {
    bar.classList.toggle("show", picked.length > 0);
    document.getElementById("cmptext").textContent = picked.length + " selected (choose 2 or 3)";
    document.getElementById("cmpgo").disabled = picked.length < 2;
  }
  grid.addEventListener("change", function (e) {
    var id = e.target.getAttribute("data-cmp"); if (!id) return;
    if (e.target.checked) {
      if (picked.length >= 3) { e.target.checked = false; Zero.toast("You can compare up to 3 cars."); return; }
      picked.push(id);
    } else picked = picked.filter(function (p) { return p !== id; });
    bartext();
  });
  document.getElementById("cmpclear").addEventListener("click", function () { picked = []; bartext(); render(); });
  document.getElementById("cmpgo").addEventListener("click", function () {
    var cs = picked.map(Zero.car);
    var rows = [["Type", "type"], ["Transmission", "transmission"], ["Power (PS)", "power", 1], ["Battery (kWh)", "battery", 1], ["CO2 (g/km)", "co2", -1], ["Top speed (km/h)", "topSpeed", 1], ["Retail price", "price", -1, 1], ["Registration fee", "registration", -1, 1], ["First year excise duty", "excise", -1, 1]];
    var html = '<table class="cmp-table"><tr><th></th>' + cs.map(function (c) { return "<th>" + Zero.esc(c.name) + "</th>"; }).join("") + "</tr>" +
      rows.map(function (r) {
        var vals = cs.map(function (c) { return c[r[1]]; }), best = null;
        if (r[2]) { var nums = vals.slice(); best = r[2] > 0 ? Math.max.apply(null, nums) : Math.min.apply(null, nums); if (nums.every(function (v) { return v === nums[0]; })) best = null; }
        return "<tr><th>" + r[0] + "</th>" + vals.map(function (v) { return '<td class="' + (best !== null && v === best ? "best" : "") + '">' + (r[3] ? Zero.money(v) : v) + "</td>"; }).join("") + "</tr>";
      }).join("") + "</table><p class=\"hint\">Green marks the best value in a row.</p>";
    open("Compare cars", html);
  });

  /* dialog */
  function open(title, html) {
    dlg.innerHTML = '<div class="dlg"><header><h2>' + title + '</h2><button class="x" aria-label="Close" data-close>&times;</button></header>' + html + "</div>";
    if (!dlg.open) dlg.showModal();
  }
  dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.hasAttribute("data-close")) dlg.close(); });

  function pmt(principal, years, rate) {
    var n = years * 12, r = rate / 100 / 12;
    return r === 0 ? principal / n : principal * r / (1 - Math.pow(1 + r, -n));
  }
  function priceDialog(id) {
    var c = Zero.car(id);
    open("Price your " + Zero.esc(c.name),
      '<div class="row2"><div class="field"><label for="paint">Paint</label><select id="paint">' + window.ZERO_PAINT.map(function (p) { return '<option value="' + p.id + '">' + p.label + (p.cost ? " (+" + Zero.money(p.cost) + ")" : "") + "</option>"; }).join("") + "</select></div>" +
      '<div class="field"><label for="down">Down payment: <span id="downv">20</span>%</label><input id="down" type="range" min="0" max="80" step="5" value="20"></div>' +
      '<div class="field"><label for="yrs">Years to pay</label><select id="yrs"><option>1</option><option>2</option><option>3</option><option selected>5</option><option>7</option></select></div>' +
      '<div class="field"><label for="rate">Yearly interest rate (%)</label><input id="rate" type="number" min="0" max="60" step="0.5" value="18"><div class="hint">Enter the rate your bank offers.</div></div></div>' +
      '<table class="sum" id="sum"></table><p class="hint">VAT is already part of the retail price listed by the dealer. The monthly figure is an estimate, not a bank offer.</p>' +
      '<button class="btn" data-reserve="' + c.id + '" style="width:100%">Reserve this car</button>');
    function calc() {
      var paint = window.ZERO_PAINT.filter(function (p) { return p.id === dlg.querySelector("#paint").value; })[0];
      var down = +dlg.querySelector("#down").value; dlg.querySelector("#downv").textContent = down;
      var total = c.price + c.registration + c.excise + paint.cost;
      var financed = (c.price + paint.cost) * (1 - down / 100);
      var m = pmt(financed, +dlg.querySelector("#yrs").value, Math.max(0, +dlg.querySelector("#rate").value || 0));
      dlg.querySelector("#sum").innerHTML = "<tr><td>Retail price</td><td>" + Zero.money(c.price) + "</td></tr><tr><td>Paint</td><td>" + Zero.money(paint.cost) + "</td></tr><tr><td>Registration fee</td><td>" + Zero.money(c.registration) +
        "</td></tr><tr><td>First year vehicle excise duty</td><td>" + Zero.money(c.excise) + '</td></tr><tr class="total"><td>Total to drive away</td><td>' + Zero.money(total) + "</td></tr>" +
        "<tr><td>Down payment (" + down + "%)</td><td>" + Zero.money((c.price + paint.cost) * down / 100) + "</td></tr><tr><td>Estimated monthly payment</td><td>" + Zero.money(m) + "</td></tr>";
      dlg.dataset.paint = paint.id; dlg.dataset.total = total;
    }
    dlg.querySelectorAll("select,input").forEach(function (el) { el.addEventListener("input", calc); });
    calc();
  }
  function reserveDialog(id) {
    var c = Zero.car(id), u = Zero.user();
    if (!u) {
      open("Sign in to reserve", "<p>You need an account to reserve a " + Zero.esc(c.name) + ".</p><a class=\"btn\" href=\"sign-up.html?next=" + encodeURIComponent("view-our-cars.html?reserve=" + id) + "\">Sign in or create an account</a>");
      return;
    }
    var min = new Date(Date.now() + 864e5).toISOString().slice(0, 10), pre = params.get("branch");
    open("Reserve the " + Zero.esc(c.name),
      '<form id="rform" novalidate><div class="field"><label for="rb">Branch</label><select id="rb">' + window.ZERO_BRANCHES.map(function (b) { return "<option" + (b.name === pre ? " selected" : "") + ">" + Zero.esc(b.name) + "</option>"; }).join("") + "</select></div>" +
      '<div class="row2"><div class="field"><label for="rd">Visit date</label><input id="rd" type="date" min="' + min + '" value="' + min + '" required><div class="err"></div></div>' +
      '<div class="field"><label for="rt">Reason</label><select id="rt"><option>Test drive</option><option>Buy this car</option><option>Ask about finance</option></select></div></div>' +
      '<div class="field"><label for="rp">Paint</label><select id="rp">' + window.ZERO_PAINT.map(function (p) { return '<option value="' + p.id + '">' + p.label + "</option>"; }).join("") + "</select></div>" +
      '<p class="hint">Reserving as ' + Zero.esc(u.email) + '.</p><button class="btn" type="submit" style="width:100%">Confirm reservation</button></form>');
    dlg.querySelector("#rform").addEventListener("submit", function (e) {
      e.preventDefault();
      var d = dlg.querySelector("#rd");
      if (!d.value || d.value < min) { d.nextElementSibling.textContent = "Pick a date from tomorrow on."; return; }
      var r = Zero.reserve({ carId: c.id, branch: dlg.querySelector("#rb").value, date: d.value, reason: dlg.querySelector("#rt").value, paint: dlg.querySelector("#rp").value });
      open("Reservation confirmed", '<div class="msg-ok">Your reference is <b>' + r.id + "</b>. See you at " + Zero.esc(r.branch) + " on " + r.date + ' for: ' + Zero.esc(r.reason) + '.</div><p><a class="btn" href="account.html">View my reservations</a></p>');
    });
  }
  document.addEventListener("click", function (e) {
    var p = e.target.closest("[data-price]"), r = e.target.closest("[data-reserve]");
    if (p) priceDialog(p.getAttribute("data-price"));
    if (r) reserveDialog(r.getAttribute("data-reserve"));
  });

  render(); bartext();
  var res = params.get("reserve");
  if (res && Zero.car(res)) reserveDialog(res);
})();

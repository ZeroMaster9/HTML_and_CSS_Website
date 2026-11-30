(function () {
  var box = document.getElementById("acct"), u = Zero.user();
  if (!u) { location.replace("sign-up.html?mode=signin&next=account.html"); return; }
  function draw() {
    var rs = Zero.reservations();
    box.innerHTML = '<h1>My account</h1><div class="panel" style="margin-bottom:24px"><p style="margin:0"><b>' + Zero.esc(u.name) + "</b><br>" + Zero.esc(u.email) + "<br>Age " + u.age +
      ' &nbsp; <span class="swatch" style="background:' + Zero.esc(u.color || "#e5333d") + '" title="Favourite colour"></span></p>' +
      '<p style="margin:16px 0 0"><button class="btn btn-ghost btn-small" id="out">Sign out</button> <button class="btn btn-danger btn-small" id="del">Delete account</button></p></div>' +
      "<h2>My reservations</h2>" + (rs.length ? rs.map(function (r) {
        var c = Zero.car(r.carId) || { name: r.carId, image: "Images/download.png" };
        var paint = window.ZERO_PAINT.filter(function (p) { return p.id === r.paint; })[0];
        return '<div class="res"><img src="' + c.image + '" alt=""><div class="info"><b>' + Zero.esc(c.name) + " &middot; " + Zero.esc(r.reason) + "</b><span>" + Zero.esc(r.branch) + " &middot; " + Zero.esc(r.date) +
          (paint ? " &middot; " + paint.label : "") + " &middot; " + r.id + '</span></div><button class="btn btn-danger btn-small" data-cancel="' + r.id + '">Cancel</button></div>';
      }).join("") : '<div class="empty">No reservations yet. <a href="view-our-cars.html">Browse our cars</a>.</div>');
    document.getElementById("out").onclick = function () { Zero.signOut(); location.href = "zero-motors-home-page.html"; };
    document.getElementById("del").onclick = function () {
      if (confirm("Delete your account and all your reservations from this browser?")) { Zero.deleteAccount(); location.href = "zero-motors-home-page.html"; }
    };
  }
  box.addEventListener("click", function (e) {
    var id = e.target.getAttribute("data-cancel");
    if (id && confirm("Cancel reservation " + id + "?")) { Zero.cancelReservation(id); draw(); Zero.toast("Reservation cancelled."); }
  });
  draw();
})();

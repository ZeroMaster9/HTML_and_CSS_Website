(function () {
  var cars = window.ZERO_CARS, slides = document.getElementById("slides"), dots = document.getElementById("dots");
  var box = document.getElementById("carousel"), i = 0, timer = null;
  slides.innerHTML = cars.map(function (c) {
    return '<div class="slide"><img src="' + c.image + '" alt="' + Zero.esc(c.name) + '"><h3>' + Zero.esc(c.name) + "</h3><p>From " + Zero.money(c.price) + "</p></div>";
  }).join("");
  dots.innerHTML = cars.map(function (c, n) { return '<button aria-label="Show ' + Zero.esc(c.name) + '" data-n="' + n + '"></button>'; }).join("");
  function show(n) {
    i = (n + cars.length) % cars.length;
    slides.style.transform = "translateX(-" + i * 100 + "%)";
    Array.prototype.forEach.call(dots.children, function (d, k) { d.setAttribute("aria-current", k === i); });
  }
  function auto() { stop(); timer = setInterval(function () { show(i + 1); }, 4500); }
  function stop() { clearInterval(timer); }
  box.querySelector(".prev").addEventListener("click", function () { show(i - 1); auto(); });
  box.querySelector(".next").addEventListener("click", function () { show(i + 1); auto(); });
  dots.addEventListener("click", function (e) { var n = e.target.getAttribute("data-n"); if (n != null) { show(+n); auto(); } });
  box.addEventListener("mouseenter", stop); box.addEventListener("mouseleave", auto);
  box.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") show(i - 1); if (e.key === "ArrowRight") show(i + 1); });
  show(0);
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) auto();

  document.getElementById("featured").innerHTML = cars.map(function (c) {
    return '<article class="card"><div class="pic"><img src="' + c.image + '" alt="' + Zero.esc(c.name) + '"></div><div class="body"><h3>' + Zero.esc(c.name) +
      '<span class="tag">' + c.type + '</span></h3><div class="price">' + Zero.money(c.price) + '</div><div class="actions"><a class="btn btn-ghost" href="view-our-cars.html?q=' + encodeURIComponent(c.name) + '">Details</a></div></div></article>';
  }).join("");
})();

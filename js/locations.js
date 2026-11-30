document.getElementById("branches").innerHTML = window.ZERO_BRANCHES.map(function (b) {
  return '<article class="card"><div class="pic"><img src="Images/download.png" alt="Zero Motors"></div><div class="body"><h3>' + Zero.esc(b.name) +
    '</h3><p class="hint" style="margin:0">' + Zero.esc(b.city) + '</p><div class="actions"><a class="btn btn-ghost" href="' + b.map + '" target="_blank" rel="noopener">View on map</a>' +
    '<a class="btn" href="view-our-cars.html?reserve=1&branch=' + encodeURIComponent(b.name) + '">Reserve here</a></div></div></article>';
}).join("");

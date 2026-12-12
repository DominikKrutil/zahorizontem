(function () {
  var hero = document.querySelector(".hero");
  if (!hero) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var fine = window.matchMedia("(pointer: fine)");
  if (reduce.matches || !fine.matches) return;

  var frame = 0;

  hero.addEventListener("pointermove", function (event) {
    if (frame) return;
    frame = window.requestAnimationFrame(function () {
      frame = 0;
      var box = hero.getBoundingClientRect();
      var x = (event.clientX - box.left) / box.width - 0.5;
      var y = (event.clientY - box.top) / box.height - 0.5;
      hero.style.setProperty("--px", x.toFixed(4));
      hero.style.setProperty("--py", y.toFixed(4));
      hero.style.setProperty("--mx", ((event.clientX - box.left) / box.width * 100).toFixed(2) + "%");
      hero.style.setProperty("--my", ((event.clientY - box.top) / box.height * 100).toFixed(2) + "%");
    });
  });

  hero.addEventListener("pointerleave", function () {
    hero.style.setProperty("--px", "0");
    hero.style.setProperty("--py", "0");
  });
})();

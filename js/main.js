(function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var toggle = document.querySelector(".nav-toggle");
  var screen = document.querySelector(".nav-screen");
  var closeBtn = document.querySelector(".nav-close");
  var toggleLabel = toggle ? toggle.querySelector(".sr-only") : null;
  var scrollY = 0;

  function setNav(open) {
    if (!toggle || !screen) return;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    screen.hidden = !open;
    document.body.classList.toggle("nav-open", open);
    if (toggleLabel) toggleLabel.textContent = open ? "Zavřít menu" : "Menu";
    if (open) {
      scrollY = window.scrollY || window.pageYOffset || 0;
      document.body.style.position = "fixed";
      document.body.style.top = "-" + scrollY + "px";
      document.body.style.left = "0";
      document.body.style.right = "0";
      document.body.style.width = "100%";
    } else {
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.left = "";
      document.body.style.right = "";
      document.body.style.width = "";
      window.scrollTo(0, scrollY);
    }
  }

  if (toggle && screen) {
    toggle.addEventListener("click", function () {
      setNav(toggle.getAttribute("aria-expanded") !== "true");
    });
    if (closeBtn) closeBtn.addEventListener("click", function () { setNav(false); });
    screen.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setNav(false); });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setNav(false);
    });
  }

  var lead = document.querySelector(".about-lead");
  var leadWords = [];
  if (lead && !reduceMotion) {
    var parts = lead.textContent.split(/(\s+)/);
    lead.textContent = "";
    parts.forEach(function (part) {
      if (!part) return;
      if (!part.trim()) {
        lead.appendChild(document.createTextNode(part));
        return;
      }
      var word = document.createElement("span");
      word.className = "word";
      word.textContent = part;
      lead.appendChild(word);
      leadWords.push(word);
    });
  }

  function mixChannel(from, to, amount) {
    return Math.round(from + (to - from) * amount);
  }

  var introPin = document.querySelector(".about-intro-pin");

  function updateLead() {
    if (!leadWords.length || !introPin) return;
    var rect = introPin.getBoundingClientRect();
    var scrollable = introPin.offsetHeight - window.innerHeight;
    var progress = 0;
    if (scrollable > 0) {
      progress = -rect.top / scrollable;
    } else if (rect.top < window.innerHeight * 0.4) {
      progress = 1;
    }
    if (progress < 0) progress = 0;
    if (progress > 1) progress = 1;
    var exact = progress * leadWords.length;
    leadWords.forEach(function (word, index) {
      var amount = exact - index;
      if (amount < 0) amount = 0;
      if (amount > 1) amount = 1;
      var r = mixChannel(214, 27, amount);
      var g = mixChannel(224, 94, amount);
      var b = mixChannel(218, 72, amount);
      word.style.color = "rgb(" + r + "," + g + "," + b + ")";
    });
  }

  var pin = document.querySelector(".principles-pin");
  var points = Array.prototype.slice.call(document.querySelectorAll(".principles li"));

  var lineFill = document.querySelector(".principle-line-fill");

  function updatePrinciples() {
    if (!pin || !points.length || reduceMotion) return;
    var rect = pin.getBoundingClientRect();
    var scrollable = pin.offsetHeight - window.innerHeight;
    var passed = Math.min(Math.max(-rect.top, 0), Math.max(scrollable, 1));
    var progress = scrollable > 0 ? passed / scrollable : 0;
    var index = Math.min(points.length - 1, Math.floor(progress * points.length));
    if (progress >= 0.995) index = points.length - 1;
    points.forEach(function (point, i) {
      point.classList.toggle("is-active", i === index);
    });
    if (lineFill) lineFill.style.height = (progress * 100) + "%";
  }

  if (points.length && !reduceMotion) {
    points[0].classList.add("is-active");
  }

  var longterm = document.querySelector(".longterm");
  if (longterm) {
    if (reduceMotion) {
      longterm.classList.add("is-in");
    } else if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            longterm.classList.add("is-in");
            observer.disconnect();
          }
        });
      }, { threshold: 0.28 });
      observer.observe(longterm);
    } else {
      longterm.classList.add("is-in");
    }
  }

  function onScroll() {
    updateLead();
    updatePrinciples();
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
})();

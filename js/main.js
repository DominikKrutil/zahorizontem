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
  var fitTitle = document.querySelector(".svc-fit-title");
  var fitText = document.querySelector(".svc-fit-text");
  var svcCopy = document.querySelector(".svc-copy");
  var pin = document.querySelector(".principles-pin");
  var points = Array.prototype.slice.call(document.querySelectorAll(".principles li"));
  var lineFill = document.querySelector(".principle-line-fill");
  function clamp01(value) {
    if (value < 0) return 0;
    if (value > 1) return 1;
    return value;
  }

  var aboutPin = document.querySelector(".about-intro-pin");

  function easeOut(value) {
    return 1 - Math.pow(1 - value, 3);
  }

  function scrollReveal(el, track) {
    if (!el || reduceMotion) return;
    var rect = el.getBoundingClientRect();
    var view = window.innerHeight || 1;
    var enter = clamp01((view * 0.9 - rect.top) / (view * 0.3));
    var leave = clamp01((rect.bottom - view * 0.04) / (view * 0.22));
    var amount = easeOut(Math.min(enter, leave));
    var visible = rect.bottom > 0 && rect.top < view;
    var opacity = visible ? 0.68 + 0.32 * amount : 0.1 + 0.9 * amount;
    var shift = (1 - amount) * 34;
    if (rect.top < view * 0.32) shift *= -0.4;
    if (track) {
      var tracked = track.getBoundingClientRect();
      var span = Math.max(tracked.height - view, 1);
      var progress = clamp01(-tracked.top / span);
      shift += (0.5 - progress) * 22;
    }
    var scale = 0.984 + 0.016 * amount;
    el.style.opacity = opacity.toFixed(3);
    el.style.transform = "translate3d(0," + shift.toFixed(2) + "px,0) scale(" + scale.toFixed(4) + ")";
  }

  function updateLead() {
    if (lead && !reduceMotion && aboutPin) {
      var view = window.innerHeight || 1;
      var tracked = aboutPin.getBoundingClientRect();
      var span = Math.max(tracked.height - view, 1);
      var progress = clamp01(-tracked.top / span);
      var y = (0.5 - progress) * 110;
      var x = (0.5 - progress) * 22;
      var wave = Math.sin(progress * Math.PI);
      var opacity = 0.22 + 0.78 * wave;
      lead.style.opacity = opacity.toFixed(3);
      lead.style.transform = "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0)";
    }
  }

  function slideIn(el, direction) {
    if (!el || reduceMotion) return;
    var rect = el.getBoundingClientRect();
    var view = window.innerHeight || 1;
    var enter = clamp01((view * 0.96 - rect.top) / (view * 0.42));
    var leave = clamp01((rect.bottom - view * 0.02) / (view * 0.3));
    var amount = enter * leave;
    var t = amount * amount * (3 - 2 * amount);
    var mid = (rect.top + rect.height * 0.5) / view;
    var drift = (0.5 - mid) * 28;
    var x = (1 - t) * 96 * direction + drift * 0.45;
    var y = (1 - t) * 18;
    el.style.opacity = (0.08 + 0.92 * t).toFixed(3);
    el.style.transform = "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0)";
  }

  function updateFit() {
    slideIn(document.querySelector(".svc-lead h2"), -1);
    slideIn(svcCopy, -1);
    slideIn(document.querySelector(".svc-fit h2"), 1);
    slideIn(fitText, 1);
  }

  var principleLine = document.querySelector(".principle-line");
  var lineMark = "";

  function offsetWithin(el, ancestor) {
    var y = 0;
    var node = el;
    while (node && node !== ancestor) {
      y += node.offsetTop;
      node = node.offsetParent;
    }
    return y;
  }

  function alignLine() {
    if (!principleLine || !points.length) return;
    var frame = principleLine.parentElement;
    var first = points[0].querySelector(".principle-dot");
    var last = points[points.length - 1].querySelector(".principle-dot");
    if (!frame || !first || !last) return;
    var top = offsetWithin(first, frame) + first.offsetHeight / 2;
    var end = offsetWithin(last, frame) + last.offsetHeight / 2;
    var bottom = frame.offsetHeight - end;
    var mark = Math.round(top) + ":" + Math.round(bottom);
    if (mark === lineMark) return;
    lineMark = mark;
    principleLine.style.top = top.toFixed(1) + "px";
    principleLine.style.bottom = bottom.toFixed(1) + "px";
  }

  function updatePrinciples() {
    if (!pin || !points.length) return;
    if (reduceMotion) {
      points.forEach(function (point) {
        point.classList.remove("is-far", "is-secondary");
        point.classList.add("is-active");
      });
      if (lineFill) lineFill.style.transform = "scaleY(1)";
      return;
    }
    alignLine();
    var rect = pin.getBoundingClientRect();
    var view = window.innerHeight || 1;
    var last = points.length - 1;
    var progress = clamp01((view * 0.8 - rect.top) / Math.max(view * 0.4 + rect.height, 1));
    var activeIndex = Math.min(last, Math.round(progress * last));
    points.forEach(function (point, i) {
      point.classList.toggle("is-active", i === activeIndex);
      point.classList.toggle("is-secondary", i < activeIndex || i === activeIndex + 1);
      point.classList.toggle("is-far", i > activeIndex + 1);
    });
    var firstDot = points[0].querySelector(".principle-dot");
    var lastDot = points[last].querySelector(".principle-dot");
    var frame = principleLine ? principleLine.parentElement : null;
    if (lineFill && firstDot && lastDot && frame) {
      var start = offsetWithin(firstDot, frame) + firstDot.offsetHeight / 2;
      var finish = offsetWithin(lastDot, frame) + lastDot.offsetHeight / 2;
      var along = focus - rect.top;
      var fill = clamp01((along - start) / Math.max(finish - start, 1));
      lineFill.style.transform = "scaleY(" + fill.toFixed(4) + ")";
    }
  }

  var revealBlocks = Array.prototype.slice.call(document.querySelectorAll(".longterm, .svc-screen, .services-map, .services-join"));
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealBlocks.forEach(function (block) { block.classList.add("is-in"); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.18 });
    revealBlocks.forEach(function (block) { observer.observe(block); });
  }

  var rafId = 0;
  var scrollDirty = true;

  function schedule() {
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function tick() {
    rafId = 0;
    if (scrollDirty) {
      scrollDirty = false;
      updateLead();
      updateFit();
      updatePrinciples();
    }
  }

  function onScroll() {
    scrollDirty = true;
    schedule();
  }

  schedule();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
})();

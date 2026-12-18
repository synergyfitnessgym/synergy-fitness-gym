(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  root.classList.add("js");

  var nav = doc.querySelector(".nav");
  var links = doc.querySelector(".nav__links");
  if (nav && links) {
    if (!links.id) { links.id = "nav-links"; }
    var btn = doc.createElement("button");
    btn.className = "nav__toggle";
    btn.type = "button";
    btn.setAttribute("aria-label", "Menu");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", links.id);
    btn.innerHTML = "<span></span><span></span><span></span>";
    nav.appendChild(btn);
    root.classList.add("has-menu");

    var setOpen = function (open) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      links.classList.toggle("is-open", open);
    };
    btn.addEventListener("click", function () { setOpen(btn.getAttribute("aria-expanded") !== "true"); });
    links.addEventListener("click", function (e) { if (e.target.closest("a")) { setOpen(false); } });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape") { setOpen(false); btn.focus(); } });
    window.addEventListener("resize", function () { if (window.innerWidth > 1100) { setOpen(false); } });
  }

  var header = doc.querySelector(".site-header");
  if (header) {
    var ticking = false;
    var update = function () {
      var y = window.pageYOffset || root.scrollTop;
      header.classList.toggle("is-scrolled", y > 8);
      ticking = false;
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  var targets = doc.querySelectorAll(
    ".training-card, .event-card, .contact-card, .coach, .plan, .feature, .commit, .value, " +
    ".section__head, .about-item, .faq__item, .photo, .quote, .callout, .cta-band, .info-block, .map, .daypass, .price-table, .owners, .timeline > *"
  );
  if (!targets.length) { return; }
  if (reduce || !("IntersectionObserver" in window)) { return; }

  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var el = entry.target;
        el.classList.add("is-in");
        seen.unobserve(el);

        setTimeout(function () { el.classList.remove("reveal","reveal--left","reveal--right","reveal--zoom","is-in"); el.style.removeProperty("--i"); }, 1600);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

  targets.forEach(function (el) {
    var parent = el.parentElement;
    var n = parent ? Array.prototype.indexOf.call(parent.children, el) : 0;
    el.style.setProperty("--i", Math.min(n, 6));
    if (el.classList.contains("photo")) { el.classList.add("reveal--zoom"); }
    else if (parent && parent.classList.contains("grid--2") && n === 0) { el.classList.add("reveal--left"); }
    else if (parent && parent.classList.contains("grid--2") && n === 1) { el.classList.add("reveal--right"); }
    el.classList.add("reveal");
    seen.observe(el);
  });
})();

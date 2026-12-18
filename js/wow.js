(function () {
  "use strict";
  var doc = document;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  
  /* Count-up numbers */
  var counters = doc.querySelectorAll("[data-count]");
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function setCount(el, n) {
    el.textContent = (el.getAttribute("data-prefix") || "") + fmt(n) + (el.getAttribute("data-suffix") || "");
  }
  function run(el) {
    var to = parseInt(el.getAttribute("data-count"), 10);
    if (reduce || isNaN(to)) { setCount(el, to); return; }
    var start = null, dur = 1600;
    function step(t) {
      if (start === null) { start = t; }
      var k = Math.min(1, (t - start) / dur);
      setCount(el, Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) { window.requestAnimationFrame(step); }
    }
    window.requestAnimationFrame(step);
  }
  if (counters.length) {
    if ("IntersectionObserver" in window) {
      var co = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { run(en.target); co.unobserve(en.target); }
        });
      }, { threshold: 0.6 });
      Array.prototype.forEach.call(counters, function (c) { co.observe(c); });
    }
  }

  /* Hero: video control + mouse spotlight */
  var hero = doc.querySelector(".hero--cinema");
  if (hero) {
    var v = hero.querySelector(".hero__video");
    if (v) {
      v.muted = true;
      if (reduce) { v.pause(); }
      else if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) { var p = v.play(); if (p && p.catch) { p.catch(function () {}); } }
            else { v.pause(); }
          });
        }, { threshold: 0.1 }).observe(hero);
      }
    }
    if (fine && !reduce) {
      hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect();
        hero.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
        hero.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
      });
    }
  }

  })();

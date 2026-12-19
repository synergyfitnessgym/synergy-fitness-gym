(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = false; /* animations always on */

  function getItem(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function setItem(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) {  }
  }

  var year = doc.getElementById("year");
  if (year) { year.textContent = new Date().getFullYear(); }

  var cookie = doc.getElementById("cookie");
  if (cookie) {
    if (!getItem("sfg-cookie")) { cookie.hidden = false; }
    var accept = doc.getElementById("cookie-accept");
    var decline = doc.getElementById("cookie-decline");
    if (accept) {
      accept.addEventListener("click", function () {
        setItem("sfg-cookie", "accepted");
        cookie.hidden = true;
      });
    }
    if (decline) {
      decline.addEventListener("click", function () {
        setItem("sfg-cookie", "declined");
        cookie.hidden = true;
      });
    }
  }

  var toTop = doc.getElementById("to-top");
  if (toTop) {
    var onScroll = function () {
      toTop.classList.toggle("is-visible", window.pageYOffset > 600);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      var skip = doc.querySelector(".skip-link");
      if (skip) { skip.focus({ preventScroll: true }); skip.blur(); }
    });
  }

  var shows = doc.querySelectorAll("[data-slideshow]");
  Array.prototype.forEach.call(shows, function (show) {
    var slides = show.querySelectorAll(".slide");
    var dotsBox = show.querySelector(".slide-dots");
    var prev = show.querySelector(".slide-btn--prev");
    var next = show.querySelector(".slide-btn--next");
    var toggle = show.querySelector(".slide-toggle");
    var live = show.querySelector(".slide-status");
    var index = 0;
    var timer = null;
    var playing = !reduceMotion;
    var dots = [];

    if (!slides.length) { return; }

    if (dotsBox) {
      Array.prototype.forEach.call(slides, function (_, i) {
        var b = doc.createElement("button");
        b.type = "button";
        b.className = "slide-dot";
        b.setAttribute("aria-label", "Go to slide " + (i + 1) + " of " + slides.length);
        b.addEventListener("click", function () { go(i, true); });
        dotsBox.appendChild(b);
        dots.push(b);
      });
    }

    function go(i, user) {
      index = (i + slides.length) % slides.length;
      Array.prototype.forEach.call(slides, function (s, n) {
        var active = n === index;
        s.classList.toggle("is-active", active);
        s.setAttribute("aria-hidden", active ? "false" : "true");
      });
      dots.forEach(function (d, n) {
        d.classList.toggle("is-active", n === index);
        if (n === index) { d.setAttribute("aria-current", "true"); } else { d.removeAttribute("aria-current"); }
      });
      if (live && user) { live.textContent = "Slide " + (index + 1) + " of " + slides.length; }
    }

    function start() {
      stop();
      if (playing) { timer = window.setInterval(function () { go(index + 1, false); }, 5000); }
    }
    function stop() {
      if (timer) { window.clearInterval(timer); timer = null; }
    }
    function syncToggle() {
      if (!toggle) { return; }
      toggle.setAttribute("aria-label", playing ? "Pause slideshow" : "Play slideshow");
      toggle.classList.toggle("is-paused", !playing);
    }

    if (prev) { prev.addEventListener("click", function () { go(index - 1, true); start(); }); }
    if (next) { next.addEventListener("click", function () { go(index + 1, true); start(); }); }
    if (toggle) {
      toggle.addEventListener("click", function () {
        playing = !playing;
        syncToggle();
        start();
      });
    }

    show.addEventListener("mouseenter", stop);
    show.addEventListener("mouseleave", start);
    show.addEventListener("focusin", stop);
    show.addEventListener("focusout", start);
    show.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { go(index - 1, true); }
      if (e.key === "ArrowRight") { go(index + 1, true); }
    });

    var startX = null;
    show.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    show.addEventListener("touchend", function (e) {
      if (startX === null) { return; }
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) { go(dx < 0 ? index + 1 : index - 1, true); start(); }
      startX = null;
    }, { passive: true });

    go(0, false);
    syncToggle();
    start();
  });
  var tour = doc.querySelector("[data-tour-video]");
  if (tour) {
    var tv = tour.querySelector("video");
    var tvBtn = tour.querySelector(".tour__play");
    var tvSound = tour.querySelector(".tour__sound");
    var tvManual = false;
    tv.muted = true;
    function tvSync() {
      var playing = !tv.paused;
      tvBtn.classList.toggle("is-paused", !playing);
      tvBtn.setAttribute("aria-label", playing ? "Pause video" : "Play video");
    }
    function tvPlay() {
      var p = tv.play();
      if (p && p.catch) { p.catch(function () { }); }
    }
    function soundSync() {
      var on = !tv.muted && tv.volume > 0;
      tvSound.classList.toggle("is-muted", !on);
      tvSound.setAttribute("aria-pressed", on ? "true" : "false");
      tvSound.setAttribute("aria-label", on ? "Turn sound off" : "Turn sound on");
    }
    tvSound.addEventListener("click", function () {
      tv.muted = !tv.muted;
      if (!tv.muted) { tv.volume = 1; if (tv.paused) { tvManual = true; tvPlay(); } }
      soundSync();
    });
    tv.addEventListener("click", function () {
      if (tv.muted) { tv.muted = false; tv.volume = 1; soundSync(); }
    });
    tv.addEventListener("volumechange", soundSync);
    tv.addEventListener("play", tvSync);
    tv.addEventListener("pause", tvSync);
    tvBtn.addEventListener("click", function () {
      tvManual = true;
      if (tv.paused) { tvPlay(); } else { tv.pause(); }
    });
    if (reduceMotion) {
      tvManual = true;
      tv.pause();
    } else if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { if (!tvManual) { tvPlay(); } }
          else { tv.pause(); }
        });
      }, { threshold: 0.25 }).observe(tour);
    }
    tvSync();
    soundSync();
  }
})();

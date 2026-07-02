/* =============================================================
   PLANTILLA GOURMET — main.js
   Vanilla JS puro, sin frameworks. Patrón IIFE.
   ============================================================= */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };
  var fineHover = matchMedia("(hover: hover) and (pointer: fine)").matches;

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "]", e); }
  }

  /* -----------------------------------------------------------
     Cursor personalizado
     ----------------------------------------------------------- */
  function initCursor() {
    var root = $("[data-cursor-root]");
    if (!root || !fineHover) return;
    document.documentElement.classList.add("has-cursor");
    var ring = root.querySelector(".cursor-ring");
    var dot  = root.querySelector(".cursor-dot");
    var tx = 0, ty = 0, rx = 0, ry = 0, firstMove = false;

    window.addEventListener("mousemove", function (e) {
      tx = e.clientX; ty = e.clientY;
      if (dot) dot.style.transform = "translate3d(" + tx + "px," + ty + "px,0)";
      if (!firstMove) {
        firstMove = true; rx = tx; ry = ty;
        if (ring) ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
        root.classList.add("is-ready");
        tick();
      }
    }, { passive: true });

    function tick() {
      rx += (tx - rx) * 0.17; ry += (ty - ry) * 0.17;
      if (ring) ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
      requestAnimationFrame(tick);
    }

    var HOVER = ".prod-card, .btn, .galeria-controls button, a[href], button";
    document.addEventListener("mouseover", function (e) {
      if (e.target.closest && e.target.closest(HOVER)) root.classList.add("is-interactive");
    });
    document.addEventListener("mouseout", function (e) {
      var rel = e.relatedTarget;
      if (e.target.closest && e.target.closest(HOVER) && !(rel && rel.closest && rel.closest(HOVER))) {
        root.classList.remove("is-interactive");
      }
    });
  }

  /* -----------------------------------------------------------
     Nav — solidifica al scrollear + mobile
     ----------------------------------------------------------- */
  function initNav() {
    var nav = $("[data-nav]");
    if (nav) {
      var update = function () {
        nav.classList.toggle("is-scrolled", window.scrollY > 60);
      };
      update();
      window.addEventListener("scroll", update, { passive: true });
    }

    var openBtn  = $("[data-nav-open]");
    var closeBtn = $("[data-nav-close]");
    var mobile   = $("[data-nav-mobile]");
    if (!openBtn || !mobile) return;

    function open()  { mobile.classList.add("is-open"); openBtn.setAttribute("aria-expanded","true"); document.body.style.overflow = "hidden"; }
    function close() { mobile.classList.remove("is-open"); openBtn.setAttribute("aria-expanded","false"); document.body.style.overflow = ""; }

    openBtn.addEventListener("click", open);
    if (closeBtn) closeBtn.addEventListener("click", close);
    $$("a", mobile).forEach(function (a) { a.addEventListener("click", close); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }

  /* -----------------------------------------------------------
     Reveal on scroll — IntersectionObserver + red de seguridad 6s
     ----------------------------------------------------------- */
  function initReveals() {
    var els = $$("[data-reveal]");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-revealed"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-revealed"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -2% 0px" });
    els.forEach(function (el) { io.observe(el); });
    setTimeout(function () {
      $$("[data-reveal]:not(.is-revealed)").forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("is-revealed");
      });
    }, 6000);
  }

  /* -----------------------------------------------------------
     Tilt 3D en product cards
     ----------------------------------------------------------- */
  function initTilt() {
    if (!fineHover) return;
    $$("[data-tilt]").forEach(function (card) {
      var MAX = 7, tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
      card.addEventListener("mouseover", function (e) {
        if (!card.contains(e.relatedTarget)) { cx = 0; cy = 0; }
      });
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top)  / r.height - 0.5;
        tx = -py * MAX; ty = px * MAX;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      card.addEventListener("mouseout", function (e) {
        if (!card.contains(e.relatedTarget)) { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); }
      });
      function loop() {
        cx += (tx - cx) * 0.14; cy += (ty - cy) * 0.14;
        card.style.setProperty("--rx", cx.toFixed(2) + "deg");
        card.style.setProperty("--ry", cy.toFixed(2) + "deg");
        raf = (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) ? requestAnimationFrame(loop) : null;
      }
    });
  }

  /* -----------------------------------------------------------
     Scramble de texto en hover — títulos de productos
     ----------------------------------------------------------- */
  function initScramble() {
    if (!fineHover) return;
    var G = "ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚáéíóú·@#&%";
    $$("[data-scramble]").forEach(function (el) {
      if (el.dataset.scrambleBound) return;
      el.dataset.scrambleBound = "1";
      var orig = el.textContent, busy = false;
      el.addEventListener("mouseover", function (e) {
        if (busy || (e.relatedTarget && el.contains(e.relatedTarget))) return;
        busy = true;
        var chars  = orig.split("");
        var delays = chars.map(function (_, i) { return 55 + i * 22 + Math.random() * 60; });
        var t0 = performance.now();
        (function tick(now) {
          var elapsed = now - t0;
          el.textContent = chars.map(function (c, i) {
            if (c === " ") return " ";
            return elapsed < delays[i] ? G[Math.floor(Math.random() * G.length)] : c;
          }).join("");
          if (chars.some(function (c, i) { return c !== " " && elapsed < delays[i]; })) {
            requestAnimationFrame(tick);
          } else { el.textContent = orig; busy = false; }
        })(t0);
      });
    });
  }

  /* -----------------------------------------------------------
     Marquee — duplicar track para loop CSS continuo
     ----------------------------------------------------------- */
  function initMarquee() {
    $$("[data-marquee]").forEach(function (track) {
      if (track.dataset.marqueeBound) return;
      track.dataset.marqueeBound = "1";
      var clone = track.cloneNode(true);
      clone.removeAttribute("data-marquee");
      clone.setAttribute("aria-hidden", "true");
      track.parentNode.appendChild(clone);
    });
  }

  /* -----------------------------------------------------------
     Galería horizontal — flechas
     ----------------------------------------------------------- */
  function initGallery() {
    var strip = $("[data-gallery]");
    var prev  = $("[data-gallery-prev]");
    var next  = $("[data-gallery-next]");
    if (!strip) return;
    function step(dir) {
      var item = strip.querySelector(".galeria-item");
      var w = item ? item.getBoundingClientRect().width + 16 : 300;
      strip.scrollBy({ left: dir * w, behavior: "smooth" });
    }
    if (prev) prev.addEventListener("click", function () { step(-1); });
    if (next) next.addEventListener("click", function () { step(1); });
  }

  /* -----------------------------------------------------------
     Testimonios rotativos
     ----------------------------------------------------------- */
  function initTestimonials() {
    var slides   = $$("[data-testi]");
    var dotsWrap = $("[data-testi-dots]");
    if (!slides.length || !dotsWrap || dotsWrap.children.length > 0) return;
    var current = 0;
    slides.forEach(function (_, i) {
      var dot = document.createElement("button");
      dot.setAttribute("aria-label", "Ver testimonio " + (i + 1));
      if (i === 0) dot.classList.add("is-active");
      dot.addEventListener("click", function () { show(i); reset(); });
      dotsWrap.appendChild(dot);
    });
    var dots = $$("button", dotsWrap), timer;
    function show(i) {
      slides[current].classList.remove("is-active"); dots[current].classList.remove("is-active");
      current = i;
      slides[current].classList.add("is-active"); dots[current].classList.add("is-active");
    }
    function reset() { clearInterval(timer); timer = setInterval(function () { show((current + 1) % slides.length); }, 6000); }
    reset();
  }

  /* -----------------------------------------------------------
     Count-up en las estadísticas del hero
     ----------------------------------------------------------- */
  function initCountUp() {
    var els = $$("[data-countup]");
    if (!els.length || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el  = entry.target;
        var end = parseFloat(el.dataset.countup) || 0;
        var suffix = el.textContent.replace(/[\d.]/g, "");
        var dur = 1600, start = performance.now();
        io.unobserve(el);
        (function tick(now) {
          var p = Math.min(1, (now - start) / dur);
          var ease = 1 - Math.pow(1 - p, 3);
          var val = Math.round(end * ease);
          el.textContent = val + suffix;
          if (p < 1) requestAnimationFrame(tick);
        })(start);
      });
    }, { threshold: 0.5 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* -----------------------------------------------------------
     Año automático en footer
     ----------------------------------------------------------- */
  function initYear() {
    var el = $("[data-year]");
    if (el) el.textContent = new Date().getFullYear();
  }

  /* -----------------------------------------------------------
     Boot
     ----------------------------------------------------------- */
  function boot() {
    safe(initMarquee,      "marquee");
    safe(initNav,          "nav");
    safe(initReveals,      "reveals");
    safe(initTilt,         "tilt");
    safe(initScramble,     "scramble");
    safe(initGallery,      "gallery");
    safe(initTestimonials, "testimonials");
    safe(initCountUp,      "countup");
    safe(initYear,         "year");
    safe(initCursor,       "cursor");
    document.documentElement.classList.add("js-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

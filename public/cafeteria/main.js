/* =============================================================
   PLANTILLA CAFÉ — main.js
   Vanilla JS puro, sin frameworks ni librerías externas.
   Patrón IIFE clásico — funciona en file://, FTP, cualquier host.
   ============================================================= */
(function () {
  "use strict";

  var $  = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); };
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fineHover = matchMedia("(hover: hover) and (pointer: fine)").matches;

  function safe(fn, name) {
    try { fn(); } catch (e) { if (window.console) console.warn("[" + name + "] failed:", e); }
  }

  /* -----------------------------------------------------------
     Cursor personalizado
     ----------------------------------------------------------- */
  function initCursor() {
    var root = $("[data-cursor-root]");
    if (!root || !fineHover) return;
    document.documentElement.classList.add("has-cursor");
    var ring = root.querySelector(".cursor-ring");
    var dot = root.querySelector(".cursor-dot");
    var tx = 0, ty = 0, rx = 0, ry = 0, firstMove = false, raf = null;

    window.addEventListener("mousemove", function (e) {
      tx = e.clientX; ty = e.clientY;
      if (dot) dot.style.transform = "translate3d(" + tx + "px," + ty + "px,0)";
      if (!firstMove) {
        firstMove = true;
        rx = tx; ry = ty;
        if (ring) ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
        root.classList.add("is-ready");
        tick();
      }
    }, { passive: true });

    function tick() {
      rx += (tx - rx) * 0.18; ry += (ty - ry) * 0.18;
      if (ring) ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
      raf = requestAnimationFrame(tick);
    }

    var HOVERABLES = "[data-cursor], .btn, .menu-card, .media, a[href], button";
    document.addEventListener("mouseover", function (e) {
      if (e.target.closest && e.target.closest(HOVERABLES)) root.classList.add("is-interactive");
    });
    document.addEventListener("mouseout", function (e) {
      var related = e.relatedTarget;
      if (e.target.closest && e.target.closest(HOVERABLES) && !(related && related.closest && related.closest(HOVERABLES))) {
        root.classList.remove("is-interactive");
      }
    });
  }

  /* -----------------------------------------------------------
     Nav — sticky transparente -> sólido + menú mobile
     ----------------------------------------------------------- */
  function initNav() {
    var nav = $("[data-nav]");
    if (nav) {
      var onScroll = function () {
        if (window.scrollY > 60) nav.classList.add("is-scrolled");
        else nav.classList.remove("is-scrolled");
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    var openBtn = $("[data-nav-open]");
    var closeBtn = $("[data-nav-close]");
    var mobile = $("[data-nav-mobile]");
    if (!openBtn || !mobile) return;

    function openMobile() {
      mobile.classList.add("is-open");
      openBtn.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    }
    function closeMobile() {
      mobile.classList.remove("is-open");
      openBtn.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    }
    openBtn.addEventListener("click", openMobile);
    if (closeBtn) closeBtn.addEventListener("click", closeMobile);
    $$("a", mobile).forEach(function (a) { a.addEventListener("click", closeMobile); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMobile();
    });
  }

  /* -----------------------------------------------------------
     Reveal on scroll — universal, con red de seguridad a 6s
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
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          io.unobserve(entry.target);
        }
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
     Tilt 3D sutil en tarjetas del menú
     ----------------------------------------------------------- */
  function initTilt() {
    if (!fineHover) return;
    $$("[data-tilt]").forEach(function (card) {
      var MAX = 6, tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        tx = -py * MAX; ty = px * MAX;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      card.addEventListener("mouseleave", function () {
        tx = 0; ty = 0;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      function loop() {
        cx += (tx - cx) * 0.15; cy += (ty - cy) * 0.15;
        card.style.setProperty("--rx", cx.toFixed(2) + "deg");
        card.style.setProperty("--ry", cy.toFixed(2) + "deg");
        raf = (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) ? requestAnimationFrame(loop) : null;
      }
    });
  }

  /* -----------------------------------------------------------
     Scramble de texto (un solo idioma) al pasar el mouse
     ----------------------------------------------------------- */
  function initScramble() {
    if (!fineHover) return;
    var GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚáéíóú·@#&%/";
    $$("[data-scramble]").forEach(function (el) {
      if (el.dataset.scrambleBound) return;
      el.dataset.scrambleBound = "1";
      var original = el.textContent;
      var animating = false;
      el.addEventListener("mouseover", function (e) {
        if (animating) return;
        var related = e.relatedTarget;
        if (related && el.contains(related)) return;
        animating = true;
        var chars = original.split("");
        var delays = chars.map(function (_, i) { return 60 + i * 26 + Math.random() * 70; });
        var start = performance.now();
        function tick(now) {
          var elapsed = now - start;
          el.textContent = chars.map(function (c, i) {
            if (c === " ") return " ";
            if (elapsed < delays[i]) return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
            return c;
          }).join("");
          var stillGoing = chars.some(function (c, i) { return c !== " " && elapsed < delays[i]; });
          if (stillGoing) requestAnimationFrame(tick);
          else { el.textContent = original; animating = false; }
        }
        requestAnimationFrame(tick);
      });
    });
  }

  /* -----------------------------------------------------------
     Marquee — duplica el contenido para loop continuo en CSS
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
     Galería — flechas controlan el scroll horizontal nativo
     ----------------------------------------------------------- */
  function initGallery() {
    var strip = $("[data-gallery]");
    var prev = $("[data-gallery-prev]");
    var next = $("[data-gallery-next]");
    if (!strip) return;
    function step(dir) {
      var item = strip.querySelector(".gallery-item");
      var w = item ? item.getBoundingClientRect().width + 18 : 320;
      strip.scrollBy({ left: dir * w, behavior: "smooth" });
    }
    if (prev) prev.addEventListener("click", function () { step(-1); });
    if (next) next.addEventListener("click", function () { step(1); });
  }

  /* -----------------------------------------------------------
     Testimonios — rotación automática + puntos
     ----------------------------------------------------------- */
  function initTestimonials() {
    var slides = $$("[data-testi]");
    var dotsWrap = $("[data-testi-dots]");
    if (!slides.length || !dotsWrap || dotsWrap.children.length > 0) return;

    var current = 0;
    slides.forEach(function (_, i) {
      var dot = document.createElement("button");
      dot.setAttribute("aria-label", "Ver testimonio " + (i + 1));
      if (i === 0) dot.classList.add("is-active");
      dot.addEventListener("click", function () { show(i); resetTimer(); });
      dotsWrap.appendChild(dot);
    });
    var dots = $$("button", dotsWrap);

    function show(i) {
      slides[current].classList.remove("is-active");
      dots[current].classList.remove("is-active");
      current = i;
      slides[current].classList.add("is-active");
      dots[current].classList.add("is-active");
    }

    var timer = null;
    function resetTimer() {
      if (timer) clearInterval(timer);
      timer = setInterval(function () { show((current + 1) % slides.length); }, 6500);
    }
    resetTimer();
  }

  /* -----------------------------------------------------------
     Año automático en el footer
     ----------------------------------------------------------- */
  function initYear() {
    var el = $("[data-year]");
    if (el) el.textContent = new Date().getFullYear();
  }

  /* -----------------------------------------------------------
     Boot
     ----------------------------------------------------------- */
  function boot() {
    safe(initMarquee, "initMarquee");
    safe(initNav, "initNav");
    safe(initReveals, "initReveals");
    safe(initTilt, "initTilt");
    safe(initScramble, "initScramble");
    safe(initGallery, "initGallery");
    safe(initTestimonials, "initTestimonials");
    safe(initYear, "initYear");
    safe(initCursor, "initCursor");
    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

(function () {
  "use strict";

  document.documentElement.classList.add("js-ready");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Mobile nav */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        if (window.matchMedia("(max-width: 980px)").matches) {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  /* Header scroll state */
  const header = document.querySelector(".site-header");
  const onScrollHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });

  /* Hero slideshow */
  const slides = [...document.querySelectorAll(".hero-slide")];
  const dotsRoot = document.querySelector(".hero-dots");
  let slideIndex = 0;
  let slideTimer = null;

  function goSlide(next) {
    if (!slides.length) return;
    slides[slideIndex]?.classList.remove("is-on");
    dotsRoot?.querySelectorAll(".hero-dot")[slideIndex]?.classList.remove("is-on");
    slideIndex = (next + slides.length) % slides.length;
    slides[slideIndex].classList.add("is-on");
    dotsRoot?.querySelectorAll(".hero-dot")[slideIndex]?.classList.add("is-on");
  }

  if (dotsRoot && slides.length > 1) {
    slides.forEach((_, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hero-dot" + (i === 0 ? " is-on" : "");
      btn.setAttribute("aria-label", "Ir a imagen " + (i + 1));
      btn.addEventListener("click", () => {
        goSlide(i);
        restartSlideshow();
      });
      dotsRoot.appendChild(btn);
    });
  }

  function restartSlideshow() {
    if (slideTimer) clearInterval(slideTimer);
    if (reduceMotion || slides.length < 2) return;
    slideTimer = setInterval(() => goSlide(slideIndex + 1), 6500);
  }
  restartSlideshow();

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (slideTimer) clearInterval(slideTimer);
    } else {
      restartSlideshow();
    }
  });

  const sent = document.querySelector(".form-ok");
  if (sent) sent.scrollIntoView({ block: "center" });

  /* Motion stack: Lenis + GSAP */
  const gsapReady = typeof window.gsap !== "undefined";
  const stReady = typeof window.ScrollTrigger !== "undefined";
  const LenisCtor = window.Lenis;

  if (!gsapReady) return;

  const gsap = window.gsap;
  if (stReady) gsap.registerPlugin(window.ScrollTrigger);

  let lenis = null;
  if (!reduceMotion && typeof LenisCtor === "function") {
    lenis = new LenisCtor({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenis.on("scroll", () => {
      if (stReady) window.ScrollTrigger.update();
      onScrollHeader();
    });
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
    if (stReady) {
      window.ScrollTrigger.scrollerProxy(document.body, {
        scrollTop(value) {
          if (arguments.length) lenis.scrollTo(value, { immediate: true });
          return lenis.scroll;
        },
        getBoundingClientRect() {
          return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
        },
      });
    }
  }

  function splitWords(el) {
    if (!el || el.dataset.split === "1") return;
    const text = el.textContent.trim();
    if (!text) return;
    el.setAttribute("aria-label", text);
    const words = text.split(/\s+/);
    el.innerHTML = words
      .map(
        (w) =>
          `<span class="split-line"><span class="split-word" aria-hidden="true">${w}</span></span>`
      )
      .join(" ");
    el.dataset.split = "1";
  }

  /* Hero intro */
  const heroCopy = document.querySelector(".hero-copy");
  if (heroCopy && !reduceMotion) {
    const parts = heroCopy.querySelectorAll(".hero-eyebrow, h2, h1, .hero-actions");
    gsap.fromTo(
      parts,
      { y: 36, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, stagger: 0.12, ease: "power3.out", delay: 0.15 }
    );
  }

  /* Section reveals */
  if (stReady && !reduceMotion) {
    document.querySelectorAll(".section-animate h2, .products h2, .categories h2, .projects h2, .blog-band h2, .contact h2, .about h2, .quality h2").forEach((h) => {
      if (h.closest(".page-section")) return;
      splitWords(h);
      const words = h.querySelectorAll(".split-word");
      if (!words.length) return;
      gsap.fromTo(
        words,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.04,
          ease: "power3.out",
          scrollTrigger: { trigger: h, start: "top 82%", once: true },
        }
      );
    });

    document.querySelectorAll(".product-card, .cat-tile, .post-card, .shot, .about-grid > *, .quality-copy, .contact-grid > *, .lead").forEach((el) => {
      el.classList.add("reveal-ready");
      gsap.fromTo(
        el,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        }
      );
    });
  }

  window.addEventListener(
    "load",
    () => {
      if (stReady) window.ScrollTrigger.refresh();
    },
    { once: true }
  );

  window.addEventListener("pagehide", () => {
    if (slideTimer) clearInterval(slideTimer);
    if (lenis) lenis.destroy();
    if (stReady) window.ScrollTrigger.getAll().forEach((t) => t.kill());
  });
})();

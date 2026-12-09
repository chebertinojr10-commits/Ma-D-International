/* Berchiche Import International - About page interactions */
(function () {
  function animateStats() {
    const stats = document.querySelectorAll("[data-count]");
    if (!stats.length) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function countUp(element) {
      const target = Number(element.dataset.count) || 0;
      if (reduceMotion) {
        element.textContent = String(target);
        return;
      }
      const started = performance.now();
      const duration = 800;
      function frame(now) {
        const progress = Math.min(1, (now - started) / duration);
        element.textContent = String(Math.round(target * (1 - Math.pow(1 - progress, 3))));
        if (progress < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }
    if (!("IntersectionObserver" in window)) {
      stats.forEach(countUp);
      return;
    }
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          countUp(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });
    stats.forEach(function (stat) { observer.observe(stat); });
  }

  function initTestimonials() {
    const slides = Array.prototype.slice.call(document.querySelectorAll("[data-testimonial]"));
    const position = document.getElementById("testimonial-position");
    if (!slides.length || !position) return;
    let current = 0;
    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.hidden = i !== current;
        slide.classList.toggle("is-active", i === current);
      });
      position.textContent = (current + 1) + " / " + slides.length;
    }
    document.querySelector("[data-testimonial-prev]").addEventListener("click", function () { show(current - 1); });
    document.querySelector("[data-testimonial-next]").addEventListener("click", function () { show(current + 1); });
    show(0);
  }

  document.addEventListener("DOMContentLoaded", function () {
    animateStats();
    initTestimonials();
  });
})();

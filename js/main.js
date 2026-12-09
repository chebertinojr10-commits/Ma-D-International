/* ==========================================================================
   Mardi International - Main Page-Load Initialization
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  if (window.MardiComponents) {
    window.MardiComponents.init();
  }
  if (window.MardiI18n) {
    window.MardiI18n.init();
  }
  if (window.MardiUtils) {
    window.MardiUtils.updateCartBadge();
  }
  renderHomeFeatured();
  renderHomeBrands();
  initHomeHeroSlider();
});

function renderHomeBrands() {
  const host = document.getElementById("home-brands-grid");
  const brands = window.MardiConfig && window.MardiConfig.featuredBrands;
  if (!host || !brands) return;
  host.innerHTML = brands.map(function (brand) {
    return '<div class="home-brand"><img src="' + window.MardiUtils.escapeHtml(brand.image) + '" width="480" height="240" onerror="this.onerror=null;this.src=&quot;images/placeholder-product.svg&quot;" alt="' + window.MardiUtils.escapeHtml(brand.name) + '" loading="lazy"></div>';
  }).join("");
}

function initHomeHeroSlider() {
  const slider = document.querySelector("[data-hero-slider]");
  if (!slider) return;
  const slides = Array.prototype.slice.call(slider.querySelectorAll("[data-hero-image]"));
  const position = slider.querySelector("[data-hero-position]");
  if (slides.length < 2 || !position) return;
  let current = 0;
  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach(function (slide, i) {
      slide.classList.toggle("is-active", i === current);
      slide.setAttribute("aria-hidden", "true");
    });
    position.textContent = (current + 1) + " / " + slides.length;
  }
  const previous = slider.querySelector("[data-hero-prev]");
  const next = slider.querySelector("[data-hero-next]");
  if (previous) previous.addEventListener("click", function () { show(current - 1); });
  if (next) next.addEventListener("click", function () { show(current + 1); });
  show(0);
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.setInterval(function () { show(current + 1); }, 6500);
  }
}

function renderHomeFeatured() {
  const host = document.getElementById("home-featured-grid");
  if (!host || !window.MardiProducts || !window.MardiI18n || !window.MardiUtils) return;

  function draw() {
    const lang = window.MardiI18n.getLang();
    const featured = window.MardiProducts
      .filter(function (product) { return product.tags && product.tags.indexOf("bestseller") !== -1; })
      .slice(0, 4);

    host.innerHTML = featured.map(function (product) {
      const name = product.name[lang] || product.name.en;
      const image = product.images && product.images[0] ? product.images[0] : "images/placeholder-product.svg";
      const tags = (product.tags || []).map(function (tag) {
        if (tag === "new") return '<span class="badge badge-new" data-i18n="product.badgeNew">New</span>';
        if (tag === "bestseller") return '<span class="badge badge-bestseller" data-i18n="product.badgeBestSeller">Best Seller</span>';
        return "";
      }).join("");
      const oldPrice = product.oldPrice
        ? '<span class="product-card-old-price">' + window.MardiUtils.formatPrice(product.oldPrice) + "</span>"
        : "";

      return (
        '<article class="product-card">' +
        '  <div class="product-card-image">' +
        '    <img src="' + window.MardiUtils.escapeHtml(image) + '" width="800" height="800" onerror="this.onerror=null;this.src=&quot;images/placeholder-product.svg&quot;" alt="' + window.MardiUtils.escapeHtml(name) + '" loading="lazy">' +
        '    <div class="product-card-tags">' + tags + "</div>" +
        "  </div>" +
        '  <div class="product-card-body">' +
        '    <h3 class="product-card-name">' + window.MardiUtils.escapeHtml(name) + "</h3>" +
        '    <div class="product-card-prices">' +
        '      <span class="product-card-price">' + window.MardiUtils.formatPrice(product.price) + "</span>" +
        oldPrice +
        "    </div>" +
        '    <a class="btn btn-secondary btn-sm" href="product.html?slug=' + encodeURIComponent(product.slug) + '" data-i18n="home.viewProduct">View Product</a>' +
        "  </div>" +
        "</article>"
      );
    }).join("");

    window.MardiI18n.applyTranslations(host);
  }

  draw();
  document.addEventListener("mardi:langchange", draw);
}

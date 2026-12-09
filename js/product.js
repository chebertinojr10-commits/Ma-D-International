(function () {
  const RECENT_KEY = "bii_recently_viewed";
  const WISHLIST_KEY = "bii_wishlist";
  let selectedSize = "";
  let selectedColor = "";
  let quantity = 1;
  let currentProduct = null;

  function getWishlist() {
    try {
      const value = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");
      return Array.isArray(value) ? value : [];
    } catch (e) {
      return [];
    }
  }

  function toggleWishlist(id) {
    const wishlist = getWishlist();
    const index = wishlist.indexOf(id);
    if (index >= 0) wishlist.splice(index, 1);
    else wishlist.push(id);
    try { localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist)); } catch (e) {}
    window.BerchicheUtils.updateWishlistBadge();
    document.dispatchEvent(new CustomEvent("berchiche:wishlistchange", { detail: { wishlist: wishlist } }));
  }

  function getRecent() {
    try {
      const value = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
      return Array.isArray(value) ? value : [];
    } catch (e) {
      return [];
    }
  }

  function saveRecent(productId) {
    const recent = getRecent().filter(function (id) { return id !== productId; });
    recent.unshift(productId);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(recent.slice(0, 8))); } catch (e) {}
  }

  function stars(rating) {
    const value = Number(rating);
    const filled = Math.round(value);
    return "★".repeat(filled) + "☆".repeat(5 - filled) + " " + value.toFixed(1);
  }

  function renderBadges(product) {
    return (product.tags || []).map(function (tag) {
      if (tag === "new") return '<span class="badge badge-new" data-i18n="product.badgeNew">New</span>';
      if (tag === "bestseller") return '<span class="badge badge-bestseller" data-i18n="product.badgeBestSeller">Best Seller</span>';
      return "";
    }).join("");
  }

  function colorKey(value) {
    return "color." + value.toLowerCase().replace(/\s+/g, "-");
  }

  function validateOptions() {
    if (currentProduct.sizes && !selectedSize) {
      window.alert(window.BerchicheI18n.t("product.selectSize"));
      return false;
    }
    if (currentProduct.colors && !selectedColor) {
      window.alert(window.BerchicheI18n.t("product.selectColor"));
      return false;
    }
    return true;
  }

  function addCurrentToCart() {
    if (!validateOptions()) return;
    window.BerchicheUtils.addToCart(currentProduct.id, quantity, {
      size: selectedSize || null,
      color: selectedColor || null
    });
  }

  function buyViaWhatsApp() {
    if (!validateOptions()) return;
    const lang = window.BerchicheI18n.getLang();
    const name = currentProduct.name[lang] || currentProduct.name.en;
    const details = [
      window.BerchicheI18n.t("product.orderGreeting"),
      window.BerchicheI18n.t("product.orderRequest"),
      name,
      window.BerchicheI18n.t("product.orderSize") + ": " + (selectedSize || "-"),
      window.BerchicheI18n.t("product.orderColor") + ": " + (selectedColor ? window.BerchicheI18n.t(colorKey(selectedColor)) : "-"),
      window.BerchicheI18n.t("product.orderQuantity") + ": " + quantity,
      window.BerchicheI18n.t("product.orderPrice") + ": " + window.BerchicheUtils.formatPrice(currentProduct.price * quantity)
    ];
    const number = window.BerchicheConfig && window.BerchicheConfig.whatsappNumber ? window.BerchicheConfig.whatsappNumber : "237600000000";
    window.open("https://wa.me/" + number + "?text=" + encodeURIComponent(details.join("\n")), "_blank", "noopener,noreferrer");
  }

  function renderProduct(product) {
    currentProduct = product;
    const lang = window.BerchicheI18n.getLang();
    const name = product.name[lang] || product.name.en;
    const description = product.description[lang] || product.description.en;
    const images = product.images && product.images.length ? product.images : ["images/placeholder-product.svg"];
    const wishlist = getWishlist().indexOf(product.id) >= 0;
    const oldPrice = product.oldPrice ? window.BerchicheUtils.formatPrice(product.oldPrice) : "";
    const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

    const sizeButtons = (product.sizes || []).map(function (size) {
      return '<button type="button" class="option-button" data-size-option="' + window.BerchicheUtils.escapeHtml(size) + '">' + window.BerchicheUtils.escapeHtml(size) + "</button>";
    }).join("");
    const colorButtons = (product.colors || []).map(function (color) {
      return '<button type="button" class="option-button" data-color-option="' + window.BerchicheUtils.escapeHtml(color) + '" data-i18n="' + colorKey(color) + '">' + window.BerchicheUtils.escapeHtml(color) + "</button>";
    }).join("");

    const thumbnails = images.map(function (image, index) {
      return '<button type="button" class="product-thumb' + (index === 0 ? " is-active" : "") + '" data-product-image="' + window.BerchicheUtils.escapeHtml(image) + '"><img src="' + window.BerchicheUtils.escapeHtml(image) + '" width="800" height="800" onerror="this.onerror=null;this.src=&quot;images/placeholder-product.svg&quot;" alt="' + window.BerchicheUtils.escapeHtml(name) + '" ' + (index > 0 ? 'loading="lazy"' : "") + "></button>";
    }).join("");

    const specs = product.specs
      ? product.specs.map(function (spec) {
          const parts = spec.split(":");
          const label = parts.shift().trim();
          const value = parts.join(":").trim();
          const labels = { Power: "product.specPower", Voltage: "product.specVoltage", Warranty: "product.specWarranty", Capacity: "product.specCapacity" };
          const localizedValue = lang === "fr" && /^\d+ years?$/.test(value)
            ? value.replace(/ years?$/, value.indexOf("1 ") === 0 ? " an" : " ans")
            : value;
          return '<div><dt data-i18n="' + (labels[label] || "") + '">' + window.BerchicheUtils.escapeHtml(label) + "</dt><dd>" + window.BerchicheUtils.escapeHtml(localizedValue) + "</dd></div>";
        }).join("")
      : "";

    document.getElementById("product-host").innerHTML =
      '<nav class="breadcrumb product-breadcrumb" aria-label="Breadcrumb"><a href="index.html" data-i18n="shop.home">Home</a><span>/</span><a href="shop.html" data-i18n="shop.breadcrumb">Shop</a><span>/</span><span data-i18n="product.breadcrumb">Product</span></nav>' +
      '<div class="product-main">' +
      '  <div class="product-gallery">' +
      '    <div class="product-main-image"><img id="product-main-image" src="' + window.BerchicheUtils.escapeHtml(images[0]) + '" width="800" height="800" onerror="this.onerror=null;this.src=&quot;images/placeholder-product.svg&quot;" alt="' + window.BerchicheUtils.escapeHtml(name) + '" data-i18n-aria="product.zoom"></div>' +
      '    <div class="product-thumbnails">' + thumbnails + "</div>" +
      "  </div>" +
      '  <div class="product-details">' +
      '    <div class="shop-card-badges product-detail-badges">' + renderBadges(product) + (product.oldPrice ? '<span class="badge badge-sale" data-i18n="shop.sale">Sale</span>' : "") + "</div>" +
      '    <h1 class="product-name">' + window.BerchicheUtils.escapeHtml(name) + "</h1>" +
      '    <div class="product-rating" aria-label="' + stars(product.rating) + " (" + (product.reviewCount || 0) + " " + window.BerchicheI18n.t("product.reviews") + ')\">' + stars(product.rating) + " (" + (product.reviewCount || 0) + ")</div>" +
      '    <div class="product-price-row"><span class="product-price">' + window.BerchicheUtils.formatPrice(product.price) + "</span>" +
      (oldPrice ? '<s class="shop-card-old-price">' + oldPrice + "</s>" : "") +
      (discount ? '<span class="product-discount">-' + discount + "%</span>" : "") + "</div>" +
      '    <span class="product-stock' + (product.inStock ? "" : " is-out") + '" data-i18n="' + (product.inStock ? "product.inStock" : "product.outOfStock") + '">' + (product.inStock ? "In stock" : "Out of stock") + "</span>" +
      (product.sizes ? '<div class="option-group"><span class="option-title" data-i18n="product.chooseSize">Choose size</span><div class="option-list">' + sizeButtons + "</div></div>" : "") +
      (product.colors ? '<div class="option-group"><span class="option-title" data-i18n="product.chooseColor">Choose color</span><div class="option-list">' + colorButtons + "</div></div>" : "") +
      '    <div class="quantity-row"><span data-i18n="product.quantity">Quantity</span><div class="quantity-control"><button type="button" data-qty="-1" data-i18n-aria="product.decreaseQuantity" aria-label="Decrease quantity">−</button><input id="product-quantity" type="number" min="1" value="1" data-i18n-aria="product.quantityLabel" aria-label="Quantity"><button type="button" data-qty="1" data-i18n-aria="product.increaseQuantity" aria-label="Increase quantity">+</button></div></div>' +
      '    <div class="product-actions"><button type="button" class="btn btn-primary btn-lg" data-add-cart' + (product.inStock ? "" : " disabled") + ' data-i18n="product.addToCart">Add to Cart</button><button type="button" class="btn btn-gold btn-lg" data-buy-whatsapp' + (product.inStock ? "" : " disabled") + ' data-i18n="product.buyWhatsApp">Buy via WhatsApp</button></div>' +
      '    <div class="product-secondary-actions"><button type="button" class="btn btn-secondary' + (wishlist ? " is-active" : "") + '" data-product-wishlist aria-pressed="' + String(wishlist) + '" data-i18n="product.wishlist">Wishlist</button><button type="button" class="btn btn-ghost" data-share data-i18n="product.share">Share</button></div>' +
      '    <div class="product-trust-grid"><div class="product-trust" data-i18n="product.payDelivery">Pay on delivery</div><div class="product-trust" data-i18n="product.deliveryCameroon">Delivery across Cameroon</div><div class="product-trust" data-i18n="product.easyExchange">Easy exchange</div><div class="product-trust" data-i18n="product.secureWhatsApp">Secure WhatsApp ordering</div></div>' +
      "  </div>" +
      "</div>" +
      '<div class="product-tabs"><div class="product-tab-list" role="tablist"><button type="button" class="product-tab is-active" role="tab" data-product-tab="description" data-i18n="product.description">Description</button><button type="button" class="product-tab" role="tab" data-product-tab="specifications" data-i18n="product.specifications">Specifications</button><button type="button" class="product-tab" role="tab" data-product-tab="delivery" data-i18n="product.delivery">Delivery and Returns</button><button type="button" class="product-tab" role="tab" data-product-tab="reviews" data-i18n="product.reviews">Reviews</button></div>' +
      '<div class="product-tab-panel" data-tab-panel="description">' + window.BerchicheUtils.escapeHtml(description) + "</div>" +
      '<div class="product-tab-panel" data-tab-panel="specifications" hidden>' + (specs ? '<dl class="product-specs">' + specs + "</dl>" : '<p data-i18n="product.noSpecs">No additional specifications.</p>') + "</div>" +
      '<div class="product-tab-panel" data-tab-panel="delivery" hidden><p data-i18n="product.deliveryText">Delivery is available across Cameroon.</p><p data-i18n="product.returnsText">Contact us before exchanging an item.</p></div>' +
      '<div class="product-tab-panel" data-tab-panel="reviews" hidden><div class="sample-review"><strong data-i18n="product.review1Name">Amina M.</strong><span>★★★★★</span><p data-i18n="product.review1Text">Very happy with this purchase. The quality is excellent.</p></div><div class="sample-review"><strong data-i18n="product.review2Name">Samuel T.</strong><span>★★★★☆</span><p data-i18n="product.review2Text">Good product and quick delivery.</p></div></div>' +
      "</div>";

    const sticky = document.getElementById("product-sticky");
    sticky.hidden = false;
    sticky.innerHTML = '<span class="product-sticky-name">' + window.BerchicheUtils.escapeHtml(name) + "</span><button type=\"button\" class=\"btn btn-primary\" data-add-cart" + (product.inStock ? "" : " disabled") + " data-i18n=\"product.addToCart\">Add to Cart</button>";

    document.getElementById("product-quantity").value = quantity;
    wireProductEvents();
    saveRecent(product.id);
    renderRecommendations(product);
    window.BerchicheI18n.applyTranslations(document);
  }

  function wireProductEvents() {
    document.querySelectorAll("[data-product-image]").forEach(function (button) {
      button.addEventListener("click", function () {
        document.querySelectorAll("[data-product-image]").forEach(function (item) { item.classList.remove("is-active"); });
        button.classList.add("is-active");
        document.getElementById("product-main-image").src = button.dataset.productImage;
      });
    });
    const mainImage = document.getElementById("product-main-image");
    mainImage.addEventListener("click", function () {
      mainImage.parentElement.classList.toggle("is-zoomed");
    });
    document.querySelectorAll("[data-size-option]").forEach(function (button) {
      button.classList.toggle("is-selected", button.dataset.sizeOption === selectedSize);
      button.addEventListener("click", function () {
        selectedSize = button.dataset.sizeOption;
        document.querySelectorAll("[data-size-option]").forEach(function (item) { item.classList.toggle("is-selected", item === button); });
      });
    });
    document.querySelectorAll("[data-color-option]").forEach(function (button) {
      button.classList.toggle("is-selected", button.dataset.colorOption === selectedColor);
      button.addEventListener("click", function () {
        selectedColor = button.dataset.colorOption;
        document.querySelectorAll("[data-color-option]").forEach(function (item) { item.classList.toggle("is-selected", item === button); });
      });
    });
    document.querySelectorAll("[data-qty]").forEach(function (button) {
      button.addEventListener("click", function () {
        quantity = Math.max(1, quantity + Number(button.dataset.qty));
        document.querySelectorAll("#product-quantity").forEach(function (input) { input.value = quantity; });
      });
    });
    const quantityInput = document.getElementById("product-quantity");
    quantityInput.addEventListener("change", function () {
      quantity = Math.max(1, Number(quantityInput.value) || 1);
      quantityInput.value = quantity;
    });
    document.querySelectorAll("[data-add-cart]").forEach(function (button) {
      button.addEventListener("click", addCurrentToCart);
    });
    const buy = document.querySelector("[data-buy-whatsapp]");
    if (buy) buy.addEventListener("click", buyViaWhatsApp);
    const wishlistButton = document.querySelector("[data-product-wishlist]");
    if (wishlistButton) {
      if (getWishlist().indexOf(currentProduct.id) >= 0) wishlistButton.classList.add("is-active");
      wishlistButton.addEventListener("click", function () {
        toggleWishlist(currentProduct.id);
        const isActive = getWishlist().indexOf(currentProduct.id) >= 0;
        wishlistButton.classList.toggle("is-active", isActive);
        wishlistButton.setAttribute("aria-pressed", String(isActive));
      });
    }
    const shareButton = document.querySelector("[data-share]");
    if (shareButton) {
      shareButton.addEventListener("click", function () {
        if (navigator.share) navigator.share({ title: currentProduct.name[window.BerchicheI18n.getLang()] || currentProduct.name.en, url: window.location.href });
        else if (navigator.clipboard) navigator.clipboard.writeText(window.location.href);
      });
    }
    document.querySelectorAll("[data-product-tab]").forEach(function (tab) {
      tab.addEventListener("click", function () {
        document.querySelectorAll("[data-product-tab]").forEach(function (item) { item.classList.toggle("is-active", item === tab); });
        document.querySelectorAll("[data-tab-panel]").forEach(function (panel) {
          panel.hidden = panel.dataset.tabPanel !== tab.dataset.productTab;
        });
      });
    });
  }

  function cardMarkup(product) {
    const lang = window.BerchicheI18n.getLang();
    const name = product.name[lang] || product.name.en;
    const image = product.images && product.images[0] ? product.images[0] : "images/placeholder-product.svg";
    const oldPrice = product.oldPrice ? '<span class="shop-card-old-price">' + window.BerchicheUtils.formatPrice(product.oldPrice) + "</span>" : "";
    return [
      '<article class="shop-card">',
      '<a class="shop-card-image" href="product.html?slug=' + encodeURIComponent(product.slug) + '">',
      '<img src="' + window.BerchicheUtils.escapeHtml(image) + '" width="800" height="800" onerror="this.onerror=null;this.src=&quot;images/placeholder-product.svg&quot;" alt="' + window.BerchicheUtils.escapeHtml(name) + '" loading="lazy">',
      '<div class="shop-card-badges">' + renderBadges(product) + "</div></a>",
      '<div class="shop-card-body"><h2 class="shop-card-name"><a href="product.html?slug=' + encodeURIComponent(product.slug) + '">',
      window.BerchicheUtils.escapeHtml(name),
      '</a></h2><div class="shop-card-prices"><span class="shop-card-price">',
      window.BerchicheUtils.formatPrice(product.price),
      "</span>", oldPrice, "</div></div></article>"
    ].join("");
  }

  function renderRecommendations(product) {
    const related = window.BerchicheProducts.filter(function (item) {
      return item.id !== product.id && item.category === product.category;
    }).slice(0, 4);
    if (related.length) {
      document.getElementById("related-section").hidden = false;
      document.getElementById("related-grid").innerHTML = related.map(cardMarkup).join("");
    }

    const recent = getRecent().map(function (id) {
      return window.BerchicheProducts.find(function (item) { return item.id === id; });
    }).filter(function (item) { return item && item.id !== product.id; }).slice(0, 4);
    if (recent.length) {
      document.getElementById("recent-section").hidden = false;
      document.getElementById("recent-grid").innerHTML = recent.map(cardMarkup).join("");
    }
  }

  function init() {
    const slug = new URLSearchParams(window.location.search).get("slug");
    const product = window.BerchicheProducts.find(function (item) { return item.slug === slug; });
    if (!product) {
      document.getElementById("product-page").hidden = true;
      document.getElementById("product-not-found").hidden = false;
      document.getElementById("product-sticky").hidden = true;
      window.BerchicheI18n.applyTranslations(document);
      return;
    }
    document.getElementById("product-page").hidden = false;
    renderProduct(product);
  }

  document.addEventListener("DOMContentLoaded", init);
  document.addEventListener("berchiche:langchange", function () {
    if (currentProduct) renderProduct(currentProduct);
  });
})();

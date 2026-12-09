/* Mardi International - Cart page interactions */
(function () {
  const PROMO_KEY = "mardi_promo";

  function promoCode() {
    try {
      return (localStorage.getItem(PROMO_KEY) || "").toUpperCase();
    } catch (e) {
      return "";
    }
  }

  function getDiscount(subtotal) {
    const code = promoCode();
    const offer = (window.MardiConfig.promoCodes || {})[code];
    if (!offer) return 0;
    const amount = offer.type === "percent" ? Math.round(subtotal * offer.value / 100) : offer.value;
    return Math.min(subtotal, amount);
  }

  function safePromoCode(value) {
    try {
      if (value) localStorage.setItem(PROMO_KEY, value);
      else localStorage.removeItem(PROMO_KEY);
    } catch (e) {
      // Ignore storage errors.
    }
  }

  function renderSuggested() {
    const host = document.getElementById("cart-suggested-grid");
    const products = window.MardiProducts.filter(function (product) {
      return product.tags && product.tags.indexOf("bestseller") !== -1;
    }).slice(0, 4);
    host.innerHTML = products.map(function (product) {
      const lang = window.MardiI18n.getLang();
      const name = product.name[lang] || product.name.en;
      const image = product.images && product.images[0] ? product.images[0] : "images/placeholder-product.svg";
      return '<article class="shop-card"><a class="shop-card-image" href="product.html?slug=' + encodeURIComponent(product.slug) + '"><img src="' + window.MardiUtils.escapeHtml(image) + '" width="800" height="800" onerror="this.onerror=null;this.src=&quot;images/placeholder-product.svg&quot;" alt="' + window.MardiUtils.escapeHtml(name) + '" loading="lazy"></a><div class="shop-card-body"><h3 class="shop-card-name">' + window.MardiUtils.escapeHtml(name) + '</h3><div class="shop-card-prices"><strong class="shop-card-price">' + window.MardiUtils.formatPrice(product.price) + '</strong></div><button type="button" class="btn btn-secondary btn-sm" data-suggested-add="' + product.id + '" data-i18n="shop.quickAdd"' + (product.inStock ? "" : " disabled") + '>Quick add</button></div></article>';
    }).join("");
    window.MardiI18n.applyTranslations(host);
  }

  function render() {
    const cart = window.MardiUtils.getCart();
    const validItems = cart.map(function (item) {
      return { item: item, product: window.MardiProducts.find(function (product) { return product.id === item.id; }) };
    }).filter(function (entry) { return entry.product; });
    document.getElementById("cart-empty").hidden = validItems.length > 0;
    document.getElementById("cart-content").hidden = validItems.length === 0;
    document.getElementById("cart-suggestions").hidden = false;

    const lang = window.MardiI18n.getLang();
    document.getElementById("cart-items").innerHTML = validItems.map(function (entry) {
      const item = entry.item;
      const product = entry.product;
      const name = product.name[lang] || product.name.en;
      const image = product.images && product.images[0] ? product.images[0] : "images/placeholder-product.svg";
      const options = [
        item.size ? '<span>' + window.MardiI18n.t("cart.size") + ': ' + window.MardiUtils.escapeHtml(item.size) + '</span>' : "",
        item.color ? '<span>' + window.MardiI18n.t("cart.color") + ': ' + window.MardiUtils.escapeHtml(window.MardiI18n.t(colorKey(item.color))) + '</span>' : ""
      ].filter(Boolean).join('<span aria-hidden="true"> · </span>');
      return '<article class="cart-item" data-cart-key="' + window.MardiUtils.escapeHtml(item.key || item.id) + '">' +
        '<a class="cart-item-image" href="product.html?slug=' + encodeURIComponent(product.slug) + '"><img src="' + window.MardiUtils.escapeHtml(image) + '" width="800" height="800" onerror="this.onerror=null;this.src=&quot;images/placeholder-product.svg&quot;" alt="' + window.MardiUtils.escapeHtml(name) + '" loading="lazy"></a>' +
        '<div class="cart-item-info"><h2><a href="product.html?slug=' + encodeURIComponent(product.slug) + '">' + window.MardiUtils.escapeHtml(name) + '</a></h2>' +
        (options ? '<div class="cart-item-options">' + options + '</div>' : "") +
        '<strong class="cart-item-price">' + window.MardiUtils.formatPrice(product.price) + '</strong>' +
        '<div class="quantity-control cart-quantity"><button type="button" data-cart-qty="-1" data-i18n-aria="cart.decrease" aria-label="Decrease quantity">−</button><span class="quantity-value">' + Number(item.qty || 1) + '</span><button type="button" data-cart-qty="1" data-i18n-aria="cart.increase" aria-label="Increase quantity">+</button></div>' +
        '<button type="button" class="cart-item-save" data-save-later data-i18n="cart.saveForLater">Save for later</button>' +
        '<button type="button" class="cart-item-remove" data-remove-cart data-i18n="cart.remove">Remove</button></div>' +
        '<strong class="cart-line-total">' + window.MardiUtils.formatPrice(product.price * Number(item.qty || 1)) + '</strong></article>';
    }).join("");
    window.MardiI18n.applyTranslations(document.getElementById("cart-items"));

    const subtotal = validItems.reduce(function (sum, entry) {
      return sum + entry.product.price * Number(entry.item.qty || 1);
    }, 0);
    const threshold = window.MardiConfig.currency.freeDeliveryThreshold || 50000;
    const discount = getDiscount(subtotal);
    const remaining = Math.max(0, threshold - subtotal);
    document.getElementById("cart-subtotal").textContent = window.MardiUtils.formatPrice(subtotal);
    document.getElementById("cart-total").textContent = window.MardiUtils.formatPrice(subtotal - discount);
    document.getElementById("cart-discount-row").hidden = discount <= 0;
    document.getElementById("cart-discount").textContent = "−" + window.MardiUtils.formatPrice(discount);
    const progress = document.getElementById("free-delivery-progress");
    progress.style.width = Math.min(100, subtotal / threshold * 100) + "%";
    const bar = progress.parentElement;
    bar.setAttribute("aria-valuenow", String(Math.min(threshold, subtotal)));
    document.getElementById("free-delivery-message").textContent = remaining
      ? window.MardiI18n.t("cart.freeDeliveryPrompt").replace("{{amount}}", window.MardiUtils.formatPrice(remaining))
      : window.MardiI18n.t("cart.freeDeliveryUnlocked");
    document.getElementById("cart-delivery-estimate").textContent = remaining
      ? window.MardiI18n.t("cart.atCheckout")
      : window.MardiI18n.t("cart.freeDeliveryUnlocked");
    document.getElementById("promo-code").value = promoCode();
    if (promoCode()) {
      document.getElementById("promo-message").textContent = window.MardiI18n.t("cart.promoApplied").replace("{{amount}}", window.MardiUtils.formatPrice(discount));
      document.getElementById("promo-message").classList.add("is-success");
    } else {
      document.getElementById("promo-message").textContent = "";
      document.getElementById("promo-message").classList.remove("is-success");
    }
    renderSuggested();
  }

  function colorKey(value) {
    return "color." + String(value).toLowerCase().replace(/\s+/g, "-");
  }

  function init() {
    render();
    document.getElementById("cart-items").addEventListener("click", function (event) {
      const row = event.target.closest("[data-cart-key]");
      if (!row) return;
      const key = row.dataset.cartKey;
      const item = window.MardiUtils.getCart().find(function (entry) { return (entry.key || entry.id) === key; });
      if (!item) return;
      if (event.target.closest("[data-cart-qty]")) {
        const change = Number(event.target.closest("[data-cart-qty]").dataset.cartQty);
        window.MardiUtils.updateQty(key, Math.max(1, Number(item.qty || 1) + change));
      }
      if (event.target.closest("[data-remove-cart]")) window.MardiUtils.removeFromCart(key);
      if (event.target.closest("[data-save-later]")) {
        window.MardiUtils.toggleWishlist(item.id);
        window.MardiUtils.removeFromCart(key);
      }
    });
    document.getElementById("clear-cart").addEventListener("click", function () {
      window.MardiUtils.clearCart();
      safePromoCode("");
      render();
    });
    document.getElementById("promo-form").addEventListener("submit", function (event) {
      event.preventDefault();
      const code = document.getElementById("promo-code").value.trim().toUpperCase();
      const offers = window.MardiConfig.promoCodes || {};
      const message = document.getElementById("promo-message");
      if (!code) {
        safePromoCode("");
        render();
        return;
      }
      if (!offers[code]) {
        safePromoCode("");
        render();
        document.getElementById("promo-code").value = code;
        message.textContent = window.MardiI18n.t("cart.promoInvalid");
        message.classList.remove("is-success");
        return;
      }
      safePromoCode(code);
      render();
    });
    document.getElementById("cart-suggested-grid").addEventListener("click", function (event) {
      const button = event.target.closest("[data-suggested-add]");
      if (!button) return;
      const product = window.MardiProducts.find(function (entry) { return entry.id === button.dataset.suggestedAdd; });
      if (product && product.inStock) window.MardiUtils.addToCart(product.id, 1, {
        size: product.sizes && product.sizes[0] || null,
        color: product.colors && product.colors[0] || null
      });
    });
    document.addEventListener("mardi:cartchange", render);
    document.addEventListener("mardi:langchange", render);
  }

  document.addEventListener("DOMContentLoaded", init);
})();

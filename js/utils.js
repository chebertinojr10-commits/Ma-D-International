/* ==========================================================================
   Berchiche Import International - Utilities & LocalStorage Cart Helpers
   ========================================================================== */

(function () {
  const CART_KEY = "bii_cart";
  const WISHLIST_KEY = "bii_wishlist";

  /**
   * Format a numeric price in FCFA consistently, e.g. 12500 -> "12,500 FCFA".
   * @param {number} amount
   * @returns {string}
   */
  function formatPrice(amount) {
    const num = Number(amount) || 0;
    const formatted = Math.round(num)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    const symbol = (window.BerchicheConfig && window.BerchicheConfig.currency.symbol) || "FCFA";
    return formatted + " " + symbol;
  }

  /**
   * Safely escape HTML characters for user-provided strings.
   * @param {string} str
   * @returns {string}
   */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Get the current HTML filename (e.g. "index.html", "shop.html").
   * @returns {string}
   */
  function getActivePage() {
    const path = window.location.pathname;
    const file = path.substring(path.lastIndexOf("/") + 1);
    return file || "index.html";
  }

  /* ---------- Cart Helpers (localStorage) ---------- */

  function getCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (e) {
      // Ignore storage errors
    }
    updateCartBadge();
    document.dispatchEvent(new CustomEvent("berchiche:cartchange", { detail: { cart: cart } }));
  }

  function clearCart() {
    saveCart([]);
    return [];
  }

  function getWishlist() {
    try {
      const value = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");
      return Array.isArray(value) ? value : [];
    } catch (e) {
      return [];
    }
  }

  function wishlistCount() {
    return getWishlist().length;
  }

  function updateWishlistBadge() {
    const count = wishlistCount();
    document.querySelectorAll("[data-wishlist-badge]").forEach(function (badge) {
      badge.textContent = String(count);
      badge.classList.toggle("is-empty", count === 0);
    });
  }

  function toggleWishlist(productId) {
    const wishlist = getWishlist();
    const index = wishlist.indexOf(productId);
    if (index >= 0) wishlist.splice(index, 1);
    else wishlist.push(productId);
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch (e) {
      // Ignore storage errors
    }
    updateWishlistBadge();
    document.dispatchEvent(new CustomEvent("berchiche:wishlistchange", { detail: { wishlist: wishlist } }));
    return wishlist;
  }

  function buildItemKey(productId, options) {
    const size = (options && options.size) || "";
    const color = (options && options.color) || "";
    return [productId, size, color].join("::");
  }

  /**
   * Add a product to the cart or increment its quantity.
   * @param {string} productId
   * @param {number} [qty=1]
   * @param {object} [options] - Optional { size, color }
   */
  function addToCart(productId, qty, options) {
    const amount = Math.max(1, Number(qty) || 1);
    const cart = getCart();
    const key = buildItemKey(productId, options);
    const existing = cart.find(function (item) {
      return item.key === key;
    });

    if (existing) {
      existing.qty += amount;
    } else {
      cart.push({
        key: key,
        id: productId,
        qty: amount,
        size: (options && options.size) || null,
        color: (options && options.color) || null
      });
    }

    saveCart(cart);
    return cart;
  }

  /**
   * Remove an item from the cart by its composite key or product id.
   * @param {string} keyOrId
   */
  function removeFromCart(keyOrId) {
    const cart = getCart().filter(function (item) {
      return item.key !== keyOrId && item.id !== keyOrId;
    });
    saveCart(cart);
    return cart;
  }

  /**
   * Update quantity for an item; removes it if qty <= 0.
   * @param {string} keyOrId
   * @param {number} qty
   */
  function updateQty(keyOrId, qty) {
    const nextQty = Number(qty) || 0;
    if (nextQty <= 0) {
      return removeFromCart(keyOrId);
    }
    const cart = getCart();
    const target = cart.find(function (item) {
      return item.key === keyOrId || item.id === keyOrId;
    });
    if (target) {
      target.qty = nextQty;
      saveCart(cart);
    }
    return cart;
  }

  /**
   * Total number of items in the cart.
   * @returns {number}
   */
  function cartCount() {
    return getCart().reduce(function (sum, item) {
      return sum + (Number(item.qty) || 0);
    }, 0);
  }

  function updateCartBadge() {
    const count = cartCount();
    document.querySelectorAll("[data-cart-badge]").forEach(function (badge) {
      badge.textContent = String(count);
      badge.classList.toggle("is-empty", count === 0);
    });
  }

  function initBadges() {
    updateCartBadge();
    updateWishlistBadge();
  }

  window.BerchicheUtils = {
    formatPrice: formatPrice,
    escapeHtml: escapeHtml,
    getActivePage: getActivePage,
    getCart: getCart,
    addToCart: addToCart,
    removeFromCart: removeFromCart,
    updateQty: updateQty,
    clearCart: clearCart,
    cartCount: cartCount,
    updateCartBadge: updateCartBadge,
    getWishlist: getWishlist,
    wishlistCount: wishlistCount,
    toggleWishlist: toggleWishlist,
    updateWishlistBadge: updateWishlistBadge
  };

  document.addEventListener("DOMContentLoaded", initBadges);
  document.addEventListener("berchiche:wishlistchange", updateWishlistBadge);
  window.addEventListener("storage", function (event) {
    if (event.key === WISHLIST_KEY) updateWishlistBadge();
    if (event.key === CART_KEY) updateCartBadge();
  });
})();

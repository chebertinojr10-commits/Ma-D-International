/* Berchiche Import International - Wishlist page interactions */
(function () {
  function render() {
    const lang = window.BerchicheI18n.getLang();
    const wishlist = window.BerchicheUtils.getWishlist();
    const products = wishlist.map(function (id) {
      return window.BerchicheProducts.find(function (product) { return product.id === id; });
    }).filter(Boolean);
    const grid = document.getElementById("wishlist-grid");
    document.getElementById("wishlist-empty").hidden = products.length > 0;
    grid.innerHTML = products.map(function (product) {
      const name = product.name[lang] || product.name.en;
      const image = product.images && product.images[0] ? product.images[0] : "images/placeholder-product.svg";
      const oldPrice = product.oldPrice ? '<s class="shop-card-old-price">' + window.BerchicheUtils.formatPrice(product.oldPrice) + '</s>' : "";
      const badge = product.tags && product.tags.indexOf("new") !== -1
        ? '<span class="badge badge-new" data-i18n="product.badgeNew">New</span>'
        : product.tags && product.tags.indexOf("bestseller") !== -1
          ? '<span class="badge badge-bestseller" data-i18n="product.badgeBestSeller">Best Seller</span>'
          : "";
      return '<article class="shop-card" data-wishlist-product="' + product.id + '">' +
        '<a class="shop-card-image" href="product.html?slug=' + encodeURIComponent(product.slug) + '"><img src="' + window.BerchicheUtils.escapeHtml(image) + '" width="800" height="800" onerror="this.onerror=null;this.src=&quot;images/placeholder-product.svg&quot;" alt="' + window.BerchicheUtils.escapeHtml(name) + '" loading="lazy"><div class="shop-card-badges">' + badge + '</div></a>' +
        '<div class="shop-card-body"><h2 class="shop-card-name"><a href="product.html?slug=' + encodeURIComponent(product.slug) + '">' + window.BerchicheUtils.escapeHtml(name) + '</a></h2>' +
        '<div class="shop-card-prices"><strong class="shop-card-price">' + window.BerchicheUtils.formatPrice(product.price) + '</strong>' + oldPrice + '</div>' +
        '<div class="wishlist-card-actions"><button type="button" class="btn btn-primary btn-sm" data-wishlist-add="' + product.id + '"' + (product.inStock ? "" : " disabled") + ' data-i18n="wishlist.addToCart">Add to cart</button><button type="button" class="wishlist-button is-active" data-wishlist-remove="' + product.id + '" data-i18n-aria="wishlist.remove" aria-label="Remove from wishlist">♥</button></div>' +
        '</div></article>';
    }).join("");
    window.BerchicheI18n.applyTranslations(grid);
    window.BerchicheUtils.updateWishlistBadge();
  }

  function init() {
    render();
    document.getElementById("wishlist-grid").addEventListener("click", function (event) {
      const add = event.target.closest("[data-wishlist-add]");
      const remove = event.target.closest("[data-wishlist-remove]");
      if (add) {
        const product = window.BerchicheProducts.find(function (item) { return item.id === add.dataset.wishlistAdd; });
        if (product && product.inStock) window.BerchicheUtils.addToCart(product.id, 1, {
          size: product.sizes && product.sizes[0] || null,
          color: product.colors && product.colors[0] || null
        });
      }
      if (remove) window.BerchicheUtils.toggleWishlist(remove.dataset.wishlistRemove);
    });
    document.addEventListener("berchiche:wishlistchange", render);
    document.addEventListener("berchiche:langchange", render);
  }

  document.addEventListener("DOMContentLoaded", init);
})();

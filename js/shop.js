(function () {
  const PAGE_SIZE = 12;
  const state = {
    category: "all",
    subcategory: "",
    size: "",
    color: "",
    maxPrice: 50000,
    inStock: false,
    onSale: false,
    search: "",
    sort: "newest",
    visible: PAGE_SIZE,
    wishlistOnly: false
  };

  function unique(values) {
    return values.filter(function (value, index, array) {
      return value && array.indexOf(value) === index;
    });
  }

  function getWishlist() {
    try {
      const value = JSON.parse(localStorage.getItem("bii_wishlist") || "[]");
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
    try { localStorage.setItem("bii_wishlist", JSON.stringify(wishlist)); } catch (e) {}
    document.dispatchEvent(new CustomEvent("berchiche:wishlistchange"));
  }

  function initCategoryTabs() {
    const host = document.getElementById("category-tabs");
    if (!host) return;
    const categories = [
      ["all", "shop.all"],
      ["baby-mom", "footer.catBabyMom"],
      ["beauty", "footer.catBeauty"],
      ["appliances", "footer.catAppliances"],
      ["shoes", "footer.catShoes"]
    ];
    host.innerHTML = categories.map(function (item) {
      return '<button type="button" class="category-tab' + (state.category === item[0] ? " is-active" : "") + '" data-category="' + item[0] + '" data-i18n="' + item[1] + '">' + item[1] + "</button>";
    }).join("");
    window.BerchicheI18n.applyTranslations(host);
  }

  function initFilterOptions() {
    const subcategoryHost = document.getElementById("subcategory-options");
    const sizeHost = document.getElementById("size-options");
    const colorHost = document.getElementById("color-options");
    if (!subcategoryHost || !sizeHost || !colorHost) return;

    renderFilterOptions();
  }

  function labelKey(value) {
    return "subcategory." + value;
  }

  function colorKey(value) {
    return "color." + value.toLowerCase().replace(/\s+/g, "-");
  }

  function renderFilterOptions() {
    const subcategoryHost = document.getElementById("subcategory-options");
    const sizeHost = document.getElementById("size-options");
    const colorHost = document.getElementById("color-options");
    const products = window.BerchicheProducts.filter(function (product) {
      return state.category === "all" || product.category === state.category;
    });
    const subcategories = unique(products.map(function (product) { return product.subcategory; }));
    subcategoryHost.innerHTML = subcategories.map(function (subcategory) {
      return '<button type="button" class="filter-chip' + (state.subcategory === subcategory ? " is-active" : "") + '" data-subcategory="' + subcategory + '" data-i18n="' + labelKey(subcategory) + '">' + subcategory.replace(/-/g, " ") + "</button>";
    }).join("");

    const sizes = unique(products.reduce(function (all, product) {
      return all.concat(product.sizes || []);
    }, []));
    sizeHost.innerHTML = sizes.slice(0, 16).map(function (size) {
      return '<button type="button" class="filter-chip' + (state.size === size ? " is-active" : "") + '" data-size="' + size + '">' + size + "</button>";
    }).join("");

    const colors = unique(products.reduce(function (all, product) {
      return all.concat(product.colors || []);
    }, []));
    colorHost.innerHTML = colors.map(function (color) {
      return '<button type="button" class="filter-chip' + (state.color === color ? " is-active" : "") + '" data-color="' + color + '" data-i18n="' + colorKey(color) + '">' + color + "</button>";
    }).join("");
    window.BerchicheI18n.applyTranslations(subcategoryHost);
    window.BerchicheI18n.applyTranslations(colorHost);
  }

  function matches(product) {
    const lang = window.BerchicheI18n.getLang();
    const haystack = (product.name[lang] + " " + product.name.en + " " + product.description[lang] + " " + product.subcategory).toLowerCase();
    if (state.category !== "all" && product.category !== state.category) return false;
    if (state.subcategory && product.subcategory !== state.subcategory) return false;
    if (product.price > state.maxPrice) return false;
    if (state.size && (!product.sizes || product.sizes.indexOf(state.size) < 0)) return false;
    if (state.color && (!product.colors || product.colors.indexOf(state.color) < 0)) return false;
    if (state.inStock && !product.inStock) return false;
    if (state.onSale && !product.oldPrice) return false;
    if (state.search && haystack.indexOf(state.search.toLowerCase()) < 0) return false;
    if (state.wishlistOnly && getWishlist().indexOf(product.id) < 0) return false;
    return true;
  }

  function getFiltered() {
    const products = window.BerchicheProducts.filter(matches);
    return products.sort(function (a, b) {
      if (state.sort === "price-low") return a.price - b.price;
      if (state.sort === "price-high") return b.price - a.price;
      if (state.sort === "rated") return b.rating - a.rating;
      if (state.sort === "best") {
        return (b.reviewCount || 0) - (a.reviewCount || 0);
      }
      return b.id.localeCompare(a.id);
    });
  }

  function stars(rating) {
    const filled = Math.round(rating);
    return "★".repeat(filled) + "☆".repeat(5 - filled) + " " + rating.toFixed(1);
  }

  function getBadges(product) {
    const tags = (product.tags || []).map(function (tag) {
      if (tag === "new") return '<span class="badge badge-new" data-i18n="product.badgeNew">New</span>';
      if (tag === "bestseller") return '<span class="badge badge-bestseller" data-i18n="product.badgeBestSeller">Best Seller</span>';
      return "";
    }).join("");
    return tags + (product.oldPrice ? '<span class="badge badge-sale" data-i18n="shop.sale">Sale</span>' : "");
  }

  function render() {
    const grid = document.getElementById("shop-grid");
    if (!grid) return;
    const lang = window.BerchicheI18n.getLang();
    const wishlist = getWishlist();
    const filtered = getFiltered();
    const visible = filtered.slice(0, state.visible);

    grid.innerHTML = visible.map(function (product) {
      const name = product.name[lang] || product.name.en;
      const image = product.images && product.images[0] ? product.images[0] : "images/placeholder-product.svg";
      const second = product.images && product.images[1] ? product.images[1] : image;
      const oldPrice = product.oldPrice ? '<span class="shop-card-old-price">' + window.BerchicheUtils.formatPrice(product.oldPrice) + "</span>" : "";
      const activeWishlist = wishlist.indexOf(product.id) >= 0;
      return (
        '<article class="shop-card">' +
        '  <a class="shop-card-image" href="product.html?slug=' + encodeURIComponent(product.slug) + '" aria-label="' + window.BerchicheUtils.escapeHtml(name) + '">' +
        '    <img src="' + image + '" width="800" height="800" onerror="this.onerror=null;this.src=&quot;images/placeholder-product.svg&quot;" alt="' + window.BerchicheUtils.escapeHtml(name) + '" loading="lazy">' +
        '    <img class="second-image" src="' + second + '" width="800" height="800" onerror="this.onerror=null;this.src=&quot;images/placeholder-product.svg&quot;" alt="" loading="lazy">' +
        '    <div class="shop-card-badges">' + getBadges(product) + "</div>" +
        "  </a>" +
        '  <div class="shop-card-body">' +
        '    <h2 class="shop-card-name"><a href="product.html?slug=' + encodeURIComponent(product.slug) + '">' + window.BerchicheUtils.escapeHtml(name) + "</a></h2>" +
        '    <div class="shop-card-rating" aria-label="' + stars(product.rating) + '">' + stars(product.rating) + ' <span>(' + (product.reviewCount || 0) + ")</span></div>" +
        '    <div class="shop-card-prices"><span class="shop-card-price">' + window.BerchicheUtils.formatPrice(product.price) + "</span>" + oldPrice + "</div>" +
        '    <div class="shop-card-actions"><button type="button" class="btn btn-primary btn-sm" data-quick-add="' + product.id + '"' + (product.inStock ? "" : " disabled") + ' data-i18n="shop.quickAdd">Quick add</button>' +
        '      <button type="button" class="wishlist-button' + (activeWishlist ? " is-active" : "") + '" data-wishlist="' + product.id + '" data-i18n-aria="shop.wishlist" aria-label="Add to wishlist" aria-pressed="' + String(activeWishlist) + '">♥</button>' +
        "    </div>" +
        "  </div>" +
        "</article>"
      );
    }).join("");

    document.getElementById("result-count").innerHTML = filtered.length + ' <span data-i18n="shop.results">products</span>';
    document.getElementById("load-more").hidden = visible.length >= filtered.length;
    document.getElementById("no-products").hidden = filtered.length !== 0;
    renderActiveFilters();
    window.BerchicheI18n.applyTranslations(document.getElementById("result-count"));
    window.BerchicheI18n.applyTranslations(grid);
  }

  function renderActiveFilters() {
    const host = document.getElementById("active-filters");
    if (!host) return;
    const chips = [];
    if (state.category !== "all") chips.push({ key: "category", label: window.BerchicheI18n.t("footer.cat" + ({"baby-mom":"BabyMom", beauty:"Beauty", appliances:"Appliances", shoes:"Shoes"}[state.category])) });
    if (state.subcategory) chips.push({ key: "subcategory", label: window.BerchicheI18n.t(labelKey(state.subcategory)) });
    if (state.size) chips.push({ key: "size", label: state.size });
    if (state.color) chips.push({ key: "color", label: window.BerchicheI18n.t(colorKey(state.color)) });
    if (state.maxPrice < 50000) chips.push({ key: "price", label: "≤ " + window.BerchicheUtils.formatPrice(state.maxPrice) });
    if (state.inStock) chips.push({ key: "inStock", label: window.BerchicheI18n.t("shop.inStock") });
    if (state.onSale) chips.push({ key: "onSale", label: window.BerchicheI18n.t("shop.onSale") });
    if (state.search) chips.push({ key: "search", label: '"' + state.search + '"' });
    if (state.wishlistOnly) chips.push({ key: "wishlist", label: window.BerchicheI18n.t("shop.wishlistTitle") });

    host.innerHTML = chips.map(function (chip) {
      return '<button type="button" class="active-filter-chip" data-remove-filter="' + chip.key + '">' + window.BerchicheUtils.escapeHtml(chip.label) + " ×</button>";
    }).join("");
  }

  function resetVisible() {
    state.visible = PAGE_SIZE;
  }

  function clearFilters() {
    state.category = "all";
    state.subcategory = "";
    state.size = "";
    state.color = "";
    state.maxPrice = 50000;
    state.inStock = false;
    state.onSale = false;
    state.search = "";
    state.wishlistOnly = false;
    document.getElementById("shop-search").value = "";
    document.getElementById("price-range").value = "50000";
    document.getElementById("range-max").textContent = window.BerchicheUtils.formatPrice(50000);
    document.getElementById("filter-in-stock").checked = false;
    document.getElementById("filter-on-sale").checked = false;
    document.getElementById("filter-category").value = "all";
    document.querySelectorAll(".filter-chip.is-active").forEach(function (chip) { chip.classList.remove("is-active"); });
    document.querySelectorAll(".category-tab").forEach(function (tab) { tab.classList.toggle("is-active", tab.dataset.category === "all"); });
    renderFilterOptions();
    resetVisible();
    render();
  }

  function openFilters(open) {
    const sidebar = document.getElementById("shop-sidebar");
    const backdrop = document.querySelector(".filter-backdrop");
    sidebar.classList.toggle("is-open", open);
    backdrop.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  }

  function init() {
    const params = new URLSearchParams(window.location.search);
    state.search = params.get("q") || "";
    if (params.get("category") && ["baby-mom", "beauty", "appliances", "shoes"].indexOf(params.get("category")) >= 0) state.category = params.get("category");
    if (window.location.hash === "#wishlist") state.wishlistOnly = true;

    initCategoryTabs();
    initFilterOptions();
    document.getElementById("shop-search").value = state.search;
    document.getElementById("filter-category").value = state.category;
    if (window.location.hash === "#search") document.getElementById("shop-search").focus();

    document.getElementById("shop-search").addEventListener("input", function (event) {
      state.search = event.target.value.trim();
      resetVisible();
      render();
    });
    document.getElementById("shop-sort").addEventListener("change", function (event) {
      state.sort = event.target.value;
      resetVisible();
      render();
    });
    document.getElementById("price-range").addEventListener("input", function (event) {
      state.maxPrice = Number(event.target.value);
      document.getElementById("range-max").textContent = window.BerchicheUtils.formatPrice(state.maxPrice);
      resetVisible();
      render();
    });
    document.getElementById("filter-in-stock").addEventListener("change", function (event) {
      state.inStock = event.target.checked;
      resetVisible();
      render();
    });
    document.getElementById("filter-on-sale").addEventListener("change", function (event) {
      state.onSale = event.target.checked;
      resetVisible();
      render();
    });
    document.getElementById("filter-category").addEventListener("change", function (event) {
      state.category = event.target.value;
      state.subcategory = "";
      initCategoryTabs();
      renderFilterOptions();
      resetVisible();
      render();
    });
    document.getElementById("category-tabs").addEventListener("click", function (event) {
      const tab = event.target.closest("[data-category]");
      if (!tab) return;
      state.category = tab.dataset.category;
      document.getElementById("filter-category").value = state.category;
      state.subcategory = "";
      renderFilterOptions();
      document.querySelectorAll(".category-tab").forEach(function (item) { item.classList.toggle("is-active", item === tab); });
      resetVisible();
      render();
    });
    document.getElementById("shop-sidebar").addEventListener("click", function (event) {
      const subcategory = event.target.closest("[data-subcategory]");
      const size = event.target.closest("[data-size]");
      const color = event.target.closest("[data-color]");
      if (subcategory) {
        state.subcategory = state.subcategory === subcategory.dataset.subcategory ? "" : subcategory.dataset.subcategory;
        subcategory.classList.toggle("is-active", state.subcategory === subcategory.dataset.subcategory);
      }
      if (size) {
        state.size = state.size === size.dataset.size ? "" : size.dataset.size;
        size.classList.toggle("is-active", state.size === size.dataset.size);
      }
      if (color) {
        state.color = state.color === color.dataset.color ? "" : color.dataset.color;
        color.classList.toggle("is-active", state.color === color.dataset.color);
      }
      if (subcategory || size || color) {
        resetVisible();
        render();
      }
    });
    document.getElementById("shop-grid").addEventListener("click", function (event) {
      const quick = event.target.closest("[data-quick-add]");
      const wish = event.target.closest("[data-wishlist]");
      if (quick) {
        const product = window.BerchicheProducts.find(function (item) { return item.id === quick.dataset.quickAdd; });
        if (product && product.inStock) window.BerchicheUtils.addToCart(product.id, 1, {
          size: product.sizes ? product.sizes[0] : null,
          color: product.colors ? product.colors[0] : null
        });
      }
      if (wish) {
        toggleWishlist(wish.dataset.wishlist);
        render();
      }
    });
    document.getElementById("active-filters").addEventListener("click", function (event) {
      const button = event.target.closest("[data-remove-filter]");
      if (!button) return;
      const key = button.dataset.removeFilter;
      if (key === "category") state.category = "all";
      if (key === "subcategory") state.subcategory = "";
      if (key === "size") state.size = "";
      if (key === "color") state.color = "";
      if (key === "price") state.maxPrice = 50000;
      if (key === "inStock") state.inStock = false;
      if (key === "onSale") state.onSale = false;
      if (key === "search") state.search = "";
      if (key === "wishlist") state.wishlistOnly = false;
      document.getElementById("shop-search").value = state.search;
      document.getElementById("price-range").value = String(state.maxPrice);
      document.getElementById("range-max").textContent = window.BerchicheUtils.formatPrice(state.maxPrice);
      document.getElementById("filter-in-stock").checked = state.inStock;
      document.getElementById("filter-on-sale").checked = state.onSale;
      document.getElementById("filter-category").value = state.category;
      initCategoryTabs();
      renderFilterOptions();
      resetVisible();
      render();
    });
    document.getElementById("clear-filters").addEventListener("click", clearFilters);
    document.getElementById("load-more").addEventListener("click", function () {
      state.visible += PAGE_SIZE;
      render();
    });
    document.querySelectorAll("[data-filter-open]").forEach(function (button) {
      button.addEventListener("click", function () { openFilters(true); });
    });
    document.querySelectorAll("[data-filter-close]").forEach(function (button) {
      button.addEventListener("click", function () { openFilters(false); });
    });
    document.addEventListener("berchiche:langchange", render);
    document.addEventListener("berchiche:langchange", renderFilterOptions);
    document.addEventListener("berchiche:wishlistchange", render);
    window.addEventListener("storage", function (event) {
      if (event.key === "bii_wishlist") render();
    });
    window.BerchicheI18n.applyTranslations(document);
    render();
  }

  document.addEventListener("DOMContentLoaded", init);
})();

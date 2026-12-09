/* ==========================================================================
   Berchiche Import International - Shared UI Components
   Injects announcement bar, header, mobile drawer, footer, and floating buttons.
   ========================================================================== */

(function () {
  const ANNOUNCEMENT_DISMISSED_KEY = "bii_announcement_dismissed";

  const NAV_ITEMS = [
    { href: "index.html", key: "nav.home" },
    { href: "shop.html", key: "nav.shop" },
    { href: "about.html", key: "nav.about" },
    { href: "delivery.html", key: "nav.delivery" },
    { href: "contact.html", key: "nav.contact" }
  ];

  function getLogoMarkup() {
    return (
      '<a href="index.html" class="brand-logo">' +
      '  <span class="brand-mark" aria-hidden="true">' +
      '    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '      <path d="M12 2L14.8 8.2L21 9.2L16.5 13.6L17.6 19.8L12 16.8L6.4 19.8L7.5 13.6L3 9.2L9.2 8.2L12 2Z"/>' +
      "    </svg>" +
      "  </span>" +
      '  <span class="brand-name brand-name-full" data-i18n="brand.full">Berchiche Import International</span>' +
      '  <span class="brand-name brand-name-short" data-i18n="brand.short">Berchiche</span>' +
      '  <span class="brand-name brand-name-tiny" data-i18n="brand.tiny">BII</span>' +
      "</a>"
    );
  }

  function getLangToggleMarkup() {
    return (
      '<div class="lang-toggle" role="group" data-i18n-aria="nav.language" aria-label="Language">' +
      '  <button type="button" class="lang-btn" data-lang-btn="en" aria-pressed="true">EN</button>' +
      '  <button type="button" class="lang-btn" data-lang-btn="fr" aria-pressed="false">FR</button>' +
      "</div>"
    );
  }

  function renderAnnouncementBar() {
    const host = document.getElementById("site-announcement");
    if (!host) return;

    let isDismissed = false;
    try {
      isDismissed = sessionStorage.getItem(ANNOUNCEMENT_DISMISSED_KEY) === "1";
    } catch (e) {
      isDismissed = false;
    }

    host.innerHTML =
      '<div class="announcement-bar' + (isDismissed ? " is-hidden" : "") + '" role="region">' +
      '  <div class="container announcement-inner">' +
      '    <p class="announcement-text" data-i18n="announcement.freeDelivery">Free delivery for orders over 50,000 FCFA</p>' +
      '    <button type="button" class="announcement-close" data-announcement-close data-i18n-aria="announcement.close" aria-label="Dismiss announcement">' +
      '      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">' +
      '        <line x1="18" y1="6" x2="6" y2="18"></line>' +
      '        <line x1="6" y1="6" x2="18" y2="18"></line>' +
      "      </svg>" +
      "    </button>" +
      "  </div>" +
      "</div>";

    const closeBtn = host.querySelector("[data-announcement-close]");
    const bar = host.querySelector(".announcement-bar");
    if (closeBtn && bar) {
      closeBtn.addEventListener("click", function () {
        bar.classList.add("is-hidden");
        try {
          sessionStorage.setItem(ANNOUNCEMENT_DISMISSED_KEY, "1");
        } catch (e) {
          // Ignore storage errors
        }
      });
    }
  }

  function renderHeader() {
    const host = document.getElementById("site-header");
    if (!host) return;

    const activePage = window.BerchicheUtils ? window.BerchicheUtils.getActivePage() : "index.html";

    const desktopLinks = NAV_ITEMS.map(function (item) {
      const activeClass = item.href === activePage ? " is-active" : "";
      const ariaCurrent = item.href === activePage ? ' aria-current="page"' : "";
      return (
        '<a href="' + item.href + '" class="nav-link' + activeClass + '"' + ariaCurrent + ' data-i18n="' + item.key + '">' +
        item.key +
        "</a>"
      );
    }).join("");

    const mobileLinks = NAV_ITEMS.map(function (item) {
      const activeClass = item.href === activePage ? " is-active" : "";
      const ariaCurrent = item.href === activePage ? ' aria-current="page"' : "";
      return (
        '<li><a href="' + item.href + '" class="mobile-nav-link' + activeClass + '"' + ariaCurrent + ' data-i18n="' + item.key + '">' +
        item.key +
        "</a></li>"
      );
    }).join("");

    host.innerHTML =
      '<a href="#main-content" class="skip-link" data-i18n="skip.content">Skip to main content</a>' +
      '<header class="site-header">' +
      '  <div class="container header-inner">' +
      '    <div class="header-left">' +
      '      <button type="button" class="menu-toggle" data-menu-open data-i18n-aria="nav.menuOpen" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-drawer">' +
      '        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
      '          <line x1="3" y1="6" x2="21" y2="6"></line>' +
      '          <line x1="3" y1="12" x2="21" y2="12"></line>' +
      '          <line x1="3" y1="18" x2="21" y2="18"></line>' +
      "        </svg>" +
      "      </button>" +
      getLogoMarkup() +
      "    </div>" +
      '    <nav class="nav-desktop" aria-label="Main navigation">' +
      desktopLinks +
      "    </nav>" +
      '    <div class="header-actions">' +
      '      <a href="shop.html#search" class="icon-btn" data-i18n-aria="nav.search" aria-label="Search products">' +
      '        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '          <circle cx="11" cy="11" r="8"></circle>' +
      '          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>' +
      "        </svg>" +
      "      </a>" +
      '      <a href="wishlist.html" class="icon-btn" data-i18n-aria="nav.wishlist" aria-label="Wishlist">' +
      '        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>' +
      "        </svg>" +
      '        <span class="cart-badge is-empty" data-wishlist-badge>0</span>' +
      "      </a>" +
      '      <a href="cart.html" class="icon-btn" data-i18n-aria="nav.cart" aria-label="Shopping cart">' +
      '        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '          <circle cx="9" cy="21" r="1"></circle>' +
      '          <circle cx="20" cy="21" r="1"></circle>' +
      '          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>' +
      "        </svg>" +
      '        <span class="cart-badge is-empty" data-cart-badge>0</span>' +
      "      </a>" +
      getLangToggleMarkup() +
      "    </div>" +
      "  </div>" +
      "</header>" +
      '<div class="mobile-drawer-backdrop" data-drawer-backdrop></div>' +
      '<aside id="mobile-drawer" class="mobile-drawer" aria-hidden="true">' +
      '  <div class="mobile-drawer-header">' +
      getLogoMarkup() +
      '    <button type="button" class="icon-btn" data-menu-close data-i18n-aria="nav.menuClose" aria-label="Close navigation menu">' +
      '      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
      '        <line x1="18" y1="6" x2="6" y2="18"></line>' +
      '        <line x1="6" y1="6" x2="18" y2="18"></line>' +
      "      </svg>" +
      "    </button>" +
      "  </div>" +
      '  <nav aria-label="Mobile navigation">' +
      '    <ul class="mobile-nav-list">' +
      mobileLinks +
      "    </ul>" +
      "  </nav>" +
      '  <div class="mobile-drawer-footer">' +
      '    <span data-i18n="nav.language">Language</span>' +
      getLangToggleMarkup() +
      "  </div>" +
      "</aside>";

    wireMobileDrawer(host);
    if (window.BerchicheUtils) window.BerchicheUtils.updateWishlistBadge();
  }

  function wireMobileDrawer(host) {
    const openBtn = host.querySelector("[data-menu-open]");
    const closeBtn = host.querySelector("[data-menu-close]");
    const drawer = host.querySelector("#mobile-drawer");
    const backdrop = host.querySelector("[data-drawer-backdrop]");

    if (!openBtn || !closeBtn || !drawer || !backdrop) return;

    function setOpen(isOpen) {
      drawer.classList.toggle("is-open", isOpen);
      backdrop.classList.toggle("is-open", isOpen);
      drawer.setAttribute("aria-hidden", String(!isOpen));
      openBtn.setAttribute("aria-expanded", String(isOpen));
      document.body.style.overflow = isOpen ? "hidden" : "";
      if (isOpen) {
        closeBtn.focus();
      }
    }

    openBtn.addEventListener("click", function () {
      setOpen(true);
    });
    closeBtn.addEventListener("click", function () {
      setOpen(false);
    });
    backdrop.addEventListener("click", function () {
      setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && drawer.classList.contains("is-open")) {
        setOpen(false);
        openBtn.focus();
      }
    });
  }

  function renderFooter() {
    const host = document.getElementById("site-footer");
    if (!host) return;

    const cfg = window.BerchicheConfig || {};
    const contact = cfg.contact || {};
    const lang = window.BerchicheI18n ? window.BerchicheI18n.getLang() : "en";
    const addressText = (contact.address && (contact.address[lang] || contact.address.en)) || "Douala, Cameroon";

    host.innerHTML =
      '<footer class="site-footer">' +
      '  <div class="container">' +
      '    <div class="footer-grid">' +
      '      <div class="footer-col footer-brand">' +
      getLogoMarkup() +
      '        <p class="footer-desc" data-i18n="footer.description">Quality baby &amp; mom essentials, beauty, home appliances, and shoes delivered across Cameroon.</p>' +
      '        <div class="footer-social">' +
      '          <a href="' + ((cfg.social && cfg.social.facebook) || "#") + '" class="social-link" data-i18n-aria="footer.socialFacebook" aria-label="Facebook">' +
      '            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>' +
      "          </a>" +
      '          <a href="' + ((cfg.social && cfg.social.instagram) || "#") + '" class="social-link" data-i18n-aria="footer.socialInstagram" aria-label="Instagram">' +
      '            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>' +
      "          </a>" +
      '          <a href="' + ((cfg.social && cfg.social.tiktok) || "#") + '" class="social-link" data-i18n-aria="footer.socialTikTok" aria-label="TikTok">' +
      '            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg>' +
      "          </a>" +
      "        </div>" +
      "      </div>" +
      '      <div class="footer-col">' +
      '        <h2 class="footer-heading" data-i18n="footer.quickLinks">Quick Links</h2>' +
      '        <ul class="footer-links">' +
      '          <li><a href="index.html" data-i18n="nav.home">Home</a></li>' +
      '          <li><a href="shop.html" data-i18n="nav.shop">Shop</a></li>' +
      '          <li><a href="about.html" data-i18n="nav.about">About</a></li>' +
      '          <li><a href="delivery.html" data-i18n="nav.delivery">Delivery</a></li>' +
      '          <li><a href="faq.html" data-i18n="nav.faq">FAQ</a></li>' +
      '          <li><a href="contact.html" data-i18n="nav.contact">Contact</a></li>' +
      '          <li><a href="privacy.html" data-i18n="footer.privacy">Privacy</a></li>' +
      '          <li><a href="terms.html" data-i18n="footer.terms">Terms</a></li>' +
      "        </ul>" +
      "      </div>" +
      '      <div class="footer-col">' +
      '        <h2 class="footer-heading" data-i18n="footer.categories">Shop Categories</h2>' +
      '        <ul class="footer-links">' +
      '          <li><a href="shop.html?category=baby-mom" data-i18n="footer.catBabyMom">Baby &amp; Mom</a></li>' +
      '          <li><a href="shop.html?category=beauty" data-i18n="footer.catBeauty">Beauty &amp; Cosmetics</a></li>' +
      '          <li><a href="shop.html?category=appliances" data-i18n="footer.catAppliances">Home Appliances</a></li>' +
      '          <li><a href="shop.html?category=shoes" data-i18n="footer.catShoes">Shoes</a></li>' +
      "        </ul>" +
      "      </div>" +
      '      <div class="footer-col">' +
      '        <h2 class="footer-heading" data-i18n="footer.contact">Contact Us</h2>' +
      '        <ul class="footer-contact-list">' +
      '          <li>' + (contact.phone || "+237 600 00 00 00") + "</li>" +
      '          <li><span data-i18n="footer.whatsapp">WhatsApp</span>: ' + (contact.whatsappDisplay || "+237 600 00 00 00") + "</li>" +
      '          <li>' + (contact.email || "contact@berchiche-import.cm") + "</li>" +
      '          <li data-footer-address>' + addressText + "</li>" +
      "        </ul>" +
      "      </div>" +
      "    </div>" +
      '    <section class="footer-trust-strip" data-i18n-aria="footer.trustedBy" aria-label="Trusted by customers"><strong class="footer-trust-title" data-i18n="footer.trustedBy">Trusted by customers</strong>' +
      '      <span data-i18n="footer.trustCare">Orders handled with care</span><span data-i18n="footer.trustDelivery">Service across Cameroon</span><span data-i18n="footer.trustSupport">Bilingual WhatsApp support</span>' +
      '    </section>' +
      '    <section class="newsletter-strip" aria-labelledby="newsletter-title">' +
      '      <div class="newsletter-copy"><h2 id="newsletter-title" data-i18n="newsletter.title">A little good news in your inbox</h2><p data-i18n="newsletter.text">Get occasional updates on new arrivals and special offers.</p></div>' +
      '      <form id="newsletter-form" class="newsletter-form" novalidate><label class="sr-only" for="newsletter-email" data-i18n="newsletter.emailLabel">Email address</label><input id="newsletter-email" name="email" type="email" autocomplete="email" required data-i18n-placeholder="newsletter.placeholder" placeholder="Your email address"><button class="btn btn-gold" type="submit" data-i18n="newsletter.submit">Sign up</button></form>' +
      '      <p class="newsletter-note" data-i18n="newsletter.localNote">In this preview, your email is saved only in this browser.</p><p id="newsletter-status" class="newsletter-status" aria-live="polite"></p>' +
      '    </section>' +
      '    <div class="footer-bottom">' +
      '      <p class="footer-payment-note" data-i18n="footer.paymentNote">MTN Mobile Money, Orange Money, Pay on Delivery</p>' +
      '      <nav class="footer-legal-links" data-i18n-aria="footer.legal" aria-label="Legal"><a href="privacy.html" data-i18n="footer.privacy">Privacy</a><a href="terms.html" data-i18n="footer.terms">Terms</a></nav>' +
      '      <p data-i18n="footer.copyright">© 2026 Berchiche Import International. All rights reserved.</p>' +
      "    </div>" +
      "  </div>" +
      "</footer>";

    // Keep footer address localized on language change
    document.addEventListener("berchiche:langchange", function (event) {
      const addrEl = host.querySelector("[data-footer-address]");
      if (addrEl && contact.address) {
        addrEl.textContent = contact.address[event.detail.lang] || contact.address.en;
      }
      updateNewsletterStatus();
    });
    wireNewsletter(host);
  }

  function updateNewsletterStatus() {
    const status = document.getElementById("newsletter-status");
    if (!status || !status.dataset.state || !window.BerchicheI18n) return;
    status.textContent = window.BerchicheI18n.t("newsletter." + status.dataset.state);
  }

  function wireNewsletter(host) {
    const form = host.querySelector("#newsletter-form");
    if (!form) return;
    const input = form.querySelector("input[type=email]");
    const status = host.querySelector("#newsletter-status");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!input.value.trim() || !input.validity.valid) {
        status.dataset.state = "error";
        status.classList.add("is-error");
        status.classList.remove("is-success");
        updateNewsletterStatus();
        input.setAttribute("aria-invalid", "true");
        input.focus();
        return;
      }
      input.removeAttribute("aria-invalid");
      try {
        const emails = JSON.parse(localStorage.getItem("bii_newsletter_emails") || "[]");
        const list = Array.isArray(emails) ? emails : [];
        const normalized = input.value.trim().toLowerCase();
        if (list.indexOf(normalized) === -1) list.push(normalized);
        localStorage.setItem("bii_newsletter_emails", JSON.stringify(list));
      } catch (e) {
        // The newsletter has no external mailing service in this frontend preview.
      }
      status.dataset.state = "success";
      status.classList.add("is-success");
      status.classList.remove("is-error");
      updateNewsletterStatus();
      form.reset();
    });
    input.addEventListener("input", function () {
      input.removeAttribute("aria-invalid");
      status.textContent = "";
      delete status.dataset.state;
    });
  }

  function renderFloatingActions() {
    const host = document.getElementById("site-floating");
    if (!host) return;

    const waNumber = (window.BerchicheConfig && window.BerchicheConfig.whatsappNumber) || "237600000000";
    const waUrl = "https://wa.me/" + waNumber;

    host.innerHTML =
      '<div class="floating-actions">' +
      '  <button type="button" class="floating-btn floating-top" data-scroll-top data-i18n-aria="floating.top" aria-label="Back to top">' +
      '    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
      '      <polyline points="18 15 12 9 6 15"></polyline>' +
      "    </svg>" +
      "  </button>" +
      '  <a href="' + waUrl + '" target="_blank" rel="noopener noreferrer" class="floating-btn floating-whatsapp" data-i18n-aria="floating.whatsapp" aria-label="Chat with us on WhatsApp">' +
      '    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">' +
      '      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.11c-.24.68-1.41 1.3-1.96 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.94-4.36-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.26-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.15.31-.29.48-.14.17-.31.38-.44.51-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.26.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.69-.17 1.37z"/>' +
      "    </svg>" +
      "  </a>" +
      "</div>";

    const topBtn = host.querySelector("[data-scroll-top]");
    if (topBtn) {
      const toggleTopBtn = function () {
        topBtn.classList.toggle("is-visible", window.scrollY > 240);
      };
      window.addEventListener("scroll", toggleTopBtn, { passive: true });
      toggleTopBtn();
      topBtn.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  function wireLanguageButtons() {
    document.addEventListener("click", function (event) {
      const btn = event.target.closest("[data-lang-btn]");
      if (!btn || !window.BerchicheI18n) return;
      const lang = btn.getAttribute("data-lang-btn");
      window.BerchicheI18n.setLang(lang);
    });
  }

  function init() {
    wireImageFallbacks();
    renderPageLoader();
    renderAnnouncementBar();
    renderHeader();
    renderFooter();
    renderFloatingActions();
    wireLanguageButtons();
  }

  function wireImageFallbacks() {
    if (document.documentElement.dataset.imageFallbackReady) return;
    document.documentElement.dataset.imageFallbackReady = "true";
    document.addEventListener("error", function (event) {
      const image = event.target;
      if (!image || image.tagName !== "IMG" || image.dataset.fallbackAttempted) return;
      image.dataset.fallbackAttempted = "true";
      image.src = "images/placeholder-product.svg";
    }, true);
  }

  function renderPageLoader() {
    if (document.getElementById("page-loader")) return;
    const loader = document.createElement("div");
    loader.id = "page-loader";
    loader.className = "page-loader";
    loader.setAttribute("aria-hidden", "true");
    loader.innerHTML = '<span class="page-loader-mark">BII</span><span class="page-loader-spinner"></span>';
    document.body.appendChild(loader);
    let hidden = false;
    function hideLoader() {
      if (hidden) return;
      hidden = true;
      window.setTimeout(function () {
        loader.classList.add("is-hidden");
        window.setTimeout(function () { loader.remove(); }, 250);
      }, 120);
    }
    window.addEventListener("load", hideLoader, { once: true });
    window.setTimeout(hideLoader, 1200);
  }

  window.BerchicheComponents = {
    init: init
  };
})();

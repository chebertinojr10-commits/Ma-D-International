/* Mardi International - Checkout form and WhatsApp order flow */
(function () {
  const PROMO_KEY = "mardi_promo";
  const ORDERS_KEY = "mardi_orders";
  let submittedOnce = false;

  function getPromo() {
    try {
      return (localStorage.getItem(PROMO_KEY) || "").toUpperCase();
    } catch (e) {
      return "";
    }
  }

  function cartEntries() {
    return window.MardiUtils.getCart().map(function (item) {
      return { item: item, product: window.MardiProducts.find(function (product) { return product.id === item.id; }) };
    }).filter(function (entry) { return entry.product; });
  }

  function subtotalOf(entries) {
    return entries.reduce(function (sum, entry) {
      return sum + entry.product.price * Math.max(1, Number(entry.item.qty) || 1);
    }, 0);
  }

  function discountOf(subtotal) {
    const offer = (window.MardiConfig.promoCodes || {})[getPromo()];
    if (!offer) return 0;
    const discount = offer.type === "percent" ? Math.round(subtotal * offer.value / 100) : Number(offer.value) || 0;
    return Math.min(subtotal, discount);
  }

  function selectedRegion() {
    const id = document.getElementById("customer-region").value;
    return (window.MardiConfig.deliveryRegions || []).find(function (region) { return region.id === id; }) || null;
  }

  function deliveryMethod() {
    return document.querySelector('input[name="deliveryMethod"]:checked').value;
  }

  function paymentMethod() {
    return document.querySelector('input[name="payment"]:checked').value;
  }

  function deliveryFee(subtotal) {
    if (deliveryMethod() === "pickup" || subtotal >= window.MardiConfig.currency.freeDeliveryThreshold) return 0;
    const region = selectedRegion();
    return region ? region.fee : 0;
  }

  function renderRegions() {
    const select = document.getElementById("customer-region");
    const selected = select.value;
    const lang = window.MardiI18n.getLang();
    const prompt = window.MardiI18n.t("checkout.chooseRegion");
    select.innerHTML = '<option value="">' + window.MardiUtils.escapeHtml(prompt) + "</option>" +
      window.MardiConfig.deliveryRegions.map(function (region) {
        return '<option value="' + window.MardiUtils.escapeHtml(region.id) + '">' +
          window.MardiUtils.escapeHtml(region.name[lang] || region.name.en) + "</option>";
      }).join("");
    select.value = selected;
  }

  function renderPaymentInstructions() {
    const key = {
      delivery: "checkout.paymentDeliveryText",
      mtn: "checkout.paymentMtnText",
      orange: "checkout.paymentOrangeText"
    }[paymentMethod()];
    document.getElementById("payment-instructions").textContent = window.MardiI18n.t(key);

    const region = selectedRegion();
    const subtotal = subtotalOf(cartEntries());
    const time = document.getElementById("delivery-time");
    if (deliveryMethod() === "pickup") {
      time.textContent = window.MardiI18n.t("checkout.pickupTime");
    } else if (!region) {
      time.textContent = "";
    } else if (subtotal >= window.MardiConfig.currency.freeDeliveryThreshold) {
      time.textContent = window.MardiI18n.t("checkout.freeDelivery") + " " +
        window.MardiI18n.t("checkout.deliveryTime").replace("{{days}}", region.days);
    } else {
      time.textContent = window.MardiI18n.t("checkout.deliveryTime").replace("{{days}}", region.days);
    }
  }

  function renderSummary() {
    const entries = cartEntries();
    const lang = window.MardiI18n.getLang();
    const subtotal = subtotalOf(entries);
    const discount = discountOf(subtotal);
    const fee = deliveryFee(subtotal);
    const host = document.getElementById("checkout-items");
    host.innerHTML = entries.map(function (entry) {
      const item = entry.item;
      const product = entry.product;
      const name = product.name[lang] || product.name.en;
      const details = [
        item.size ? window.MardiI18n.t("cart.size") + ": " + item.size : "",
        item.color ? window.MardiI18n.t("cart.color") + ": " + window.MardiI18n.t(colorKey(item.color)) : ""
      ].filter(Boolean).join(" · ");
      const image = product.images && product.images[0] ? product.images[0] : "images/placeholder-product.svg";
      return '<div class="checkout-item"><img class="checkout-item-image" src="' + window.MardiUtils.escapeHtml(image) + '" width="800" height="800" onerror="this.onerror=null;this.src=&quot;images/placeholder-product.svg&quot;" alt="' + window.MardiUtils.escapeHtml(name) + '" loading="lazy"><span>' + window.MardiUtils.escapeHtml(name) +
        (details ? '<span class="checkout-item-detail">' + window.MardiUtils.escapeHtml(details) + "</span>" : "") +
        '<span class="checkout-item-detail">× ' + Math.max(1, Number(item.qty) || 1) + '</span></span><strong>' +
        window.MardiUtils.formatPrice(product.price * Math.max(1, Number(item.qty) || 1)) + "</strong></div>";
    }).join("");
    document.getElementById("checkout-subtotal").textContent = window.MardiUtils.formatPrice(subtotal);
    document.getElementById("checkout-delivery-fee").textContent = deliveryMethod() === "pickup"
      ? window.MardiI18n.t("checkout.pickup")
      : (!selectedRegion() && subtotal < window.MardiConfig.currency.freeDeliveryThreshold
        ? window.MardiI18n.t("checkout.chooseRegion")
        : window.MardiUtils.formatPrice(fee));
    document.getElementById("checkout-discount-row").hidden = discount <= 0;
    document.getElementById("checkout-discount").textContent = "−" + window.MardiUtils.formatPrice(discount);
    document.getElementById("checkout-total").textContent = window.MardiUtils.formatPrice(subtotal - discount + fee);
    document.getElementById("checkout-promo-note").textContent = getPromo()
      ? window.MardiI18n.t("cart.promoApplied").replace("{{amount}}", window.MardiUtils.formatPrice(discount))
      : "";
    renderPaymentInstructions();
  }

  function setError(input, errorKey) {
    const error = document.getElementById("error-" + input.name);
    if (!error) return;
    input.setAttribute("aria-invalid", errorKey ? "true" : "false");
    if (!errorKey) input.removeAttribute("aria-invalid");
    error.textContent = errorKey ? window.MardiI18n.t(errorKey) : "";
  }

  function validCameroonPhone(value) {
    const digits = String(value || "").replace(/\D/g, "");
    return digits.length === 9 || (digits.length === 12 && digits.indexOf("237") === 0);
  }

  function validateForm() {
    const fields = {
      name: document.getElementById("customer-name"),
      phone: document.getElementById("customer-phone"),
      whatsapp: document.getElementById("customer-whatsapp"),
      email: document.getElementById("customer-email"),
      region: document.getElementById("customer-region"),
      city: document.getElementById("customer-city"),
      neighborhood: document.getElementById("customer-neighborhood")
    };
    let valid = true;
    const errors = {
      name: fields.name.value.trim().length < 2 ? "checkout.errorName" : "",
      phone: validCameroonPhone(fields.phone.value) ? "" : "checkout.errorPhone",
      whatsapp: validCameroonPhone(fields.whatsapp.value) ? "" : "checkout.errorWhatsapp",
      email: fields.email.value.trim() && !fields.email.validity.valid ? "checkout.errorEmail" : "",
      region: fields.region.value ? "" : "checkout.errorRegion",
      city: fields.city.value.trim() ? "" : "checkout.errorCity",
      neighborhood: fields.neighborhood.value.trim() ? "" : "checkout.errorNeighborhood"
    };
    Object.keys(fields).forEach(function (name) {
      setError(fields[name], errors[name]);
      if (errors[name]) valid = false;
    });
    return valid;
  }

  function normalizedPhone(value) {
    let digits = String(value || "").replace(/\D/g, "");
    if (digits.length === 9) digits = "237" + digits;
    return "+" + digits;
  }

  function orderNumber() {
    return "MI-" + Date.now().toString().slice(-8) + "-" + Math.floor(100 + Math.random() * 900);
  }

  function createOrderMessage(order, entries) {
    const lang = window.MardiI18n.getLang();
    const region = selectedRegion();
    const label = function (key) { return window.MardiI18n.t(key, lang); };
    const lines = [
      label("checkout.orderLabel") + ": " + order.number,
      label("checkout.customerLabel") + ": " + order.customer.name,
      label("checkout.phoneLabel") + ": " + order.customer.phone,
      label("checkout.whatsappLabel") + ": " + order.customer.whatsapp,
      order.customer.email ? label("checkout.emailLabel") + ": " + order.customer.email : "",
      label("checkout.regionLabel") + ": " + (region ? region.name[lang] || region.name.en : ""),
      label("checkout.cityLabel") + ": " + order.customer.city,
      label("checkout.neighborhoodLabel") + ": " + order.customer.neighborhood,
      order.customer.landmark ? label("checkout.landmarkLabel") + ": " + order.customer.landmark : "",
      order.customer.notes ? label("checkout.notesLabel") + ": " + order.customer.notes : "",
      label("checkout.deliveryMethodLabel") + ": " + label(order.deliveryMethod === "pickup" ? "checkout.pickup" : "checkout.homeDelivery"),
      label("checkout.paymentMethodLabel") + ": " + label(paymentLabelKey(order.payment)),
      "",
      label("checkout.itemsLabel") + ":"
    ];
    entries.forEach(function (entry) {
      const item = entry.item;
      const product = entry.product;
      const name = product.name[lang] || product.name.en;
      lines.push("- " + name + " × " + item.qty +
        (item.size ? " | " + label("cart.size") + ": " + item.size : "") +
        (item.color ? " | " + label("cart.color") + ": " + label(colorKey(item.color)) : "") +
        " | " + window.MardiUtils.formatPrice(product.price * item.qty));
    });
    lines.push(
      "",
      label("cart.subtotal") + ": " + window.MardiUtils.formatPrice(order.subtotal),
      label("checkout.deliveryFee") + ": " + window.MardiUtils.formatPrice(order.deliveryFee),
      label("checkout.discountLabel") + ": " + window.MardiUtils.formatPrice(order.discount),
      label("cart.total") + ": " + window.MardiUtils.formatPrice(order.total)
    );
    return lines.filter(Boolean).join("\n");
  }

  function paymentLabelKey(value) {
    return { delivery: "checkout.payDelivery", mtn: "checkout.mtn", orange: "checkout.orange" }[value];
  }

  function saveOrder(order) {
    let orders = [];
    try {
      const saved = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
      if (Array.isArray(saved)) orders = saved;
      orders.unshift(order);
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders.slice(0, 20)));
    } catch (e) {
      // Keep the in-page confirmation available if storage is disabled.
    }
  }

  function submitOrder(event) {
    event.preventDefault();
    submittedOnce = true;
    if (!validateForm()) {
      const firstError = document.querySelector('[aria-invalid="true"]');
      if (firstError) firstError.focus();
      return;
    }
    const entries = cartEntries();
    if (!entries.length) return;
    const subtotal = subtotalOf(entries);
    const discount = discountOf(subtotal);
    const fee = deliveryFee(subtotal);
    const form = document.getElementById("checkout-form");
    const values = new FormData(form);
    const order = {
      number: orderNumber(),
      createdAt: new Date().toISOString(),
      customer: {
        name: String(values.get("name")).trim(),
        phone: normalizedPhone(values.get("phone")),
        whatsapp: normalizedPhone(values.get("whatsapp")),
        email: String(values.get("email") || "").trim(),
        region: String(values.get("region")),
        city: String(values.get("city")).trim(),
        neighborhood: String(values.get("neighborhood")).trim(),
        landmark: String(values.get("landmark") || "").trim(),
        notes: String(values.get("notes") || "").trim()
      },
      deliveryMethod: deliveryMethod(),
      payment: paymentMethod(),
      items: entries.map(function (entry) {
        return { id: entry.product.id, qty: Number(entry.item.qty) || 1, size: entry.item.size || null, color: entry.item.color || null };
      }),
      promoCode: getPromo(),
      subtotal: subtotal,
      deliveryFee: fee,
      discount: discount,
      total: subtotal - discount + fee
    };
    saveOrder(order);
    const message = createOrderMessage(order, entries);
    const waNumber = String(window.MardiConfig.whatsappNumber || "").replace(/\D/g, "");
    window.open("https://wa.me/" + waNumber + "?text=" + encodeURIComponent(message), "_blank", "noopener,noreferrer");
    window.MardiUtils.clearCart();
    try { localStorage.removeItem(PROMO_KEY); } catch (e) {}
    document.getElementById("checkout-layout").hidden = true;
    document.getElementById("checkout-empty").hidden = true;
    document.getElementById("checkout-thank-you").hidden = false;
    document.getElementById("thank-you-order-number").textContent = order.number;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function init() {
    const entries = cartEntries();
    document.getElementById("checkout-empty").hidden = entries.length > 0;
    document.getElementById("checkout-layout").hidden = entries.length === 0;
    renderRegions();
    renderSummary();
    document.getElementById("checkout-form").addEventListener("submit", submitOrder);
    document.getElementById("customer-region").addEventListener("change", function () {
      renderSummary();
      if (submittedOnce) validateForm();
    });
    document.querySelectorAll('input[name="deliveryMethod"], input[name="payment"]').forEach(function (input) {
      input.addEventListener("change", renderSummary);
    });
    ["name", "phone", "whatsapp", "email", "region", "city", "neighborhood"].forEach(function (name) {
      const input = document.querySelector('[name="' + name + '"]');
      input.addEventListener("input", function () {
        if (submittedOnce) validateForm();
        else setError(input, "");
      });
      input.addEventListener("change", function () {
        if (submittedOnce) validateForm();
      });
    });
    document.addEventListener("mardi:langchange", function () {
      renderRegions();
      renderSummary();
      if (submittedOnce) validateForm();
    });
    document.addEventListener("mardi:cartchange", renderSummary);
  }

  function colorKey(value) {
    return "color." + String(value).toLowerCase().replace(/\s+/g, "-");
  }

  document.addEventListener("DOMContentLoaded", init);
})();

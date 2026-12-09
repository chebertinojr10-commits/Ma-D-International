/* Mardi International - Regional delivery information */
(function () {
  function renderRegions() {
    const lang = window.MardiI18n.getLang();
    const body = document.getElementById("delivery-region-rows");
    body.innerHTML = window.MardiConfig.deliveryRegions.map(function (region) {
      return '<tr><td><span class="mobile-cell-label" data-i18n="delivery.region">Region</span><strong>' +
        window.MardiUtils.escapeHtml(region.name[lang] || region.name.en) + '</strong></td><td><span class="mobile-cell-label" data-i18n="delivery.fee">Delivery fee</span><strong>' +
        window.MardiUtils.formatPrice(region.fee) + '</strong></td><td><span class="mobile-cell-label" data-i18n="delivery.time">Estimated time</span><span>' +
        window.MardiI18n.t("delivery.days").replace("{{days}}", window.MardiUtils.escapeHtml(region.days)) + "</span></td></tr>";
    }).join("");
    document.getElementById("delivery-threshold").textContent = window.MardiUtils.formatPrice(window.MardiConfig.currency.freeDeliveryThreshold);
    window.MardiI18n.applyTranslations(body);
  }

  function init() {
    renderRegions();
    const text = window.MardiI18n.t("delivery.trackingPrefill");
    document.getElementById("delivery-whatsapp-link").href =
      "https://wa.me/" + window.MardiConfig.whatsappNumber + "?text=" + encodeURIComponent(text);
    document.addEventListener("mardi:langchange", function () {
      renderRegions();
      document.getElementById("delivery-whatsapp-link").href =
        "https://wa.me/" + window.MardiConfig.whatsappNumber + "?text=" +
        encodeURIComponent(window.MardiI18n.t("delivery.trackingPrefill"));
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();

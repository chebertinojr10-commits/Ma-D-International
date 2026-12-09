/* Berchiche Import International - Regional delivery information */
(function () {
  function renderRegions() {
    const lang = window.BerchicheI18n.getLang();
    const body = document.getElementById("delivery-region-rows");
    body.innerHTML = window.BerchicheConfig.deliveryRegions.map(function (region) {
      return '<tr><td><span class="mobile-cell-label" data-i18n="delivery.region">Region</span><strong>' +
        window.BerchicheUtils.escapeHtml(region.name[lang] || region.name.en) + '</strong></td><td><span class="mobile-cell-label" data-i18n="delivery.fee">Delivery fee</span><strong>' +
        window.BerchicheUtils.formatPrice(region.fee) + '</strong></td><td><span class="mobile-cell-label" data-i18n="delivery.time">Estimated time</span><span>' +
        window.BerchicheI18n.t("delivery.days").replace("{{days}}", window.BerchicheUtils.escapeHtml(region.days)) + "</span></td></tr>";
    }).join("");
    document.getElementById("delivery-threshold").textContent = window.BerchicheUtils.formatPrice(window.BerchicheConfig.currency.freeDeliveryThreshold);
    window.BerchicheI18n.applyTranslations(body);
  }

  function init() {
    renderRegions();
    const text = window.BerchicheI18n.t("delivery.trackingPrefill");
    document.getElementById("delivery-whatsapp-link").href =
      "https://wa.me/" + window.BerchicheConfig.whatsappNumber + "?text=" + encodeURIComponent(text);
    document.addEventListener("berchiche:langchange", function () {
      renderRegions();
      document.getElementById("delivery-whatsapp-link").href =
        "https://wa.me/" + window.BerchicheConfig.whatsappNumber + "?text=" +
        encodeURIComponent(window.BerchicheI18n.t("delivery.trackingPrefill"));
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();

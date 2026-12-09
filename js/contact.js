/* Berchiche Import International - Contact page details and WhatsApp form */
(function () {
  function fillContactDetails() {
    const config = window.BerchicheConfig;
    const lang = window.BerchicheI18n.getLang();
    const contact = config.contact;
    document.getElementById("contact-phone").textContent = contact.phone;
    document.getElementById("contact-phone-link").href = "tel:" + contact.phone.replace(/[^+\d]/g, "");
    document.getElementById("contact-whatsapp").textContent = contact.whatsappDisplay;
    document.getElementById("contact-whatsapp-link").href = "https://wa.me/" + config.whatsappNumber;
    document.getElementById("contact-email").textContent = contact.email;
    document.getElementById("contact-email-link").href = "mailto:" + contact.email;
    document.getElementById("contact-address").textContent = contact.address[lang] || contact.address.en;
    const hoursText = window.BerchicheI18n.t("contact.hours")
      .replace("{{weekdayOpen}}", contact.openingHours.weekdays.open)
      .replace("{{weekdayClose}}", contact.openingHours.weekdays.close)
      .replace("{{saturdayOpen}}", contact.openingHours.saturday.open)
      .replace("{{saturdayClose}}", contact.openingHours.saturday.close);
    document.getElementById("contact-hours").textContent = hoursText;
    const mapUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(contact.address.en);
    document.getElementById("map-link").href = mapUrl;
    document.getElementById("contact-social-links").innerHTML = [
      ["facebook", "footer.socialFacebook"],
      ["instagram", "footer.socialInstagram"],
      ["tiktok", "footer.socialTikTok"]
    ].map(function (item) {
      const url = (config.social && config.social[item[0]]) || "#";
      return '<a class="btn btn-ghost btn-sm" href="' + window.BerchicheUtils.escapeHtml(url) + '" target="_blank" rel="noopener noreferrer" data-i18n="' + item[1] + '">' + item[1] + "</a>";
    }).join("");
    window.BerchicheI18n.applyTranslations(document.getElementById("contact-social-links"));
  }

  function isOpenNow() {
    const hours = window.BerchicheConfig.contact.openingHours;
    const now = new Date();
    const day = now.getDay();
    const time = now.getHours() * 60 + now.getMinutes();
    if (hours.closedDays.indexOf(day) !== -1) return false;
    const schedule = day === 6 ? hours.saturday : hours.weekdays;
    const toMinutes = function (value) {
      const parts = value.split(":").map(Number);
      return parts[0] * 60 + parts[1];
    };
    return time >= toMinutes(schedule.open) && time < toMinutes(schedule.close);
  }

  function renderOpenStatus() {
    const open = isOpenNow();
    const status = document.getElementById("open-status");
    status.textContent = window.BerchicheI18n.t(open ? "contact.openNow" : "contact.closed");
    status.classList.toggle("is-open", open);
    status.classList.toggle("is-closed", !open);
  }

  function phoneIsValid(value) {
    const digits = String(value || "").replace(/\D/g, "");
    return digits.length === 9 || (digits.length === 12 && digits.indexOf("237") === 0);
  }

  function setError(name, key) {
    const input = document.querySelector('[name="' + name + '"]');
    const error = document.getElementById("contact-error-" + name);
    if (!input || !error) return;
    if (key) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
    error.textContent = key ? window.BerchicheI18n.t(key) : "";
  }

  function validate() {
    const form = document.getElementById("contact-form");
    const values = new FormData(form);
    const keys = {
      name: String(values.get("name") || "").trim().length < 2 ? "contact.errorName" : "",
      phone: phoneIsValid(values.get("phone")) ? "" : "contact.errorPhone",
      email: document.getElementById("contact-email-input").validity.valid ? "" : "contact.errorEmail",
      subject: values.get("subject") ? "" : "contact.errorSubject",
      message: String(values.get("message") || "").trim().length < 5 ? "contact.errorMessage" : ""
    };
    Object.keys(keys).forEach(function (name) { setError(name, keys[name]); });
    return Object.keys(keys).every(function (name) { return !keys[name]; });
  }

  function sendMessage(event) {
    event.preventDefault();
    if (!validate()) {
      const first = document.querySelector('#contact-form [aria-invalid="true"]');
      if (first) first.focus();
      return;
    }
    const values = new FormData(document.getElementById("contact-form"));
    const lang = window.BerchicheI18n.getLang();
    const subjectKey = {
      order: "contact.subjectOrder",
      product: "contact.subjectProduct",
      delivery: "contact.subjectDelivery",
      other: "contact.subjectOther"
    }[values.get("subject")];
    const lines = [
      window.BerchicheI18n.t("contact.messageGreeting", lang),
      window.BerchicheI18n.t("contact.name", lang) + ": " + String(values.get("name")).trim(),
      window.BerchicheI18n.t("contact.phoneNumber", lang) + ": " + String(values.get("phone")).trim(),
      window.BerchicheI18n.t("contact.email", lang) + ": " + String(values.get("email")).trim(),
      window.BerchicheI18n.t("contact.subject", lang) + ": " + window.BerchicheI18n.t(subjectKey, lang),
      window.BerchicheI18n.t("contact.message", lang) + ":",
      String(values.get("message")).trim()
    ];
    window.open("https://wa.me/" + window.BerchicheConfig.whatsappNumber + "?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener,noreferrer");
    document.getElementById("contact-form-status").textContent = window.BerchicheI18n.t("contact.whatsappReady");
  }

  function init() {
    fillContactDetails();
    renderOpenStatus();
    document.getElementById("contact-form").addEventListener("submit", sendMessage);
    document.addEventListener("berchiche:langchange", function () {
      fillContactDetails();
      renderOpenStatus();
      document.querySelectorAll("#contact-form [aria-invalid='true']").forEach(function (input) {
        const name = input.name;
        const key = { name: "contact.errorName", phone: "contact.errorPhone", email: "contact.errorEmail", subject: "contact.errorSubject", message: "contact.errorMessage" }[name];
        setError(name, key);
      });
    });
    window.setInterval(renderOpenStatus, 60000);
  }

  document.addEventListener("DOMContentLoaded", init);
})();

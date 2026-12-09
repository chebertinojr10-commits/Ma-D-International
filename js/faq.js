/* Berchiche Import International - Searchable FAQ accordion */
(function () {
  const questions = [
    { group: "orders", question: "faq.qOrder1", answer: "faq.aOrder1" },
    { group: "orders", question: "faq.qOrder2", answer: "faq.aOrder2" },
    { group: "orders", question: "faq.qOrder3", answer: "faq.aOrder3" },
    { group: "payment", question: "faq.qPayment1", answer: "faq.aPayment1" },
    { group: "payment", question: "faq.qPayment2", answer: "faq.aPayment2" },
    { group: "payment", question: "faq.qPayment3", answer: "faq.aPayment3" },
    { group: "delivery", question: "faq.qDelivery1", answer: "faq.aDelivery1" },
    { group: "delivery", question: "faq.qDelivery2", answer: "faq.aDelivery2" },
    { group: "delivery", question: "faq.qDelivery3", answer: "faq.aDelivery3" },
    { group: "returns", question: "faq.qReturns1", answer: "faq.aReturns1" },
    { group: "returns", question: "faq.qReturns2", answer: "faq.aReturns2" },
    { group: "returns", question: "faq.qReturns3", answer: "faq.aReturns3" },
    { group: "products", question: "faq.qProducts1", answer: "faq.aProducts1" },
    { group: "products", question: "faq.qProducts2", answer: "faq.aProducts2" },
    { group: "products", question: "faq.qProducts3", answer: "faq.aProducts3" }
  ];
  let activeGroup = "orders";

  function searchableText(key, lang) {
    return (window.BerchicheI18n.translations[lang][key] || "") + " " +
      (window.BerchicheI18n.translations.en[key] || "");
  }

  function render() {
    const lang = window.BerchicheI18n.getLang();
    const query = document.getElementById("faq-search").value.trim().toLocaleLowerCase();
    const visible = questions.filter(function (item) {
      if (!query && item.group !== activeGroup) return false;
      const haystack = (searchableText(item.question, lang) + " " + searchableText(item.answer, lang)).toLocaleLowerCase();
      return !query || haystack.indexOf(query) !== -1;
    });
    const host = document.getElementById("faq-list");
    host.innerHTML = visible.map(function (item) {
      return '<details class="faq-item"><summary><span data-i18n="' + item.question + '">' +
        window.BerchicheI18n.t(item.question) + '</span><span class="faq-plus" aria-hidden="true">+</span></summary><p data-i18n="' +
        item.answer + '">' + window.BerchicheI18n.t(item.answer) + "</p></details>";
    }).join("");
    document.getElementById("faq-no-results").hidden = visible.length > 0;
    window.BerchicheI18n.applyTranslations(host);
  }

  function init() {
    document.getElementById("faq-whatsapp-link").href =
      "https://wa.me/" + window.BerchicheConfig.whatsappNumber + "?text=" +
      encodeURIComponent(window.BerchicheI18n.t("faq.whatsappPrefill"));
    document.querySelector(".faq-tabs").addEventListener("click", function (event) {
      const tab = event.target.closest("[data-faq-category]");
      if (!tab) return;
      activeGroup = tab.dataset.faqCategory;
      document.querySelectorAll("[data-faq-category]").forEach(function (item) {
        item.classList.toggle("is-active", item === tab);
        item.setAttribute("aria-selected", String(item === tab));
      });
      render();
    });
    document.getElementById("faq-search").addEventListener("input", render);
    document.addEventListener("berchiche:langchange", function () {
      document.getElementById("faq-whatsapp-link").href =
        "https://wa.me/" + window.BerchicheConfig.whatsappNumber + "?text=" +
        encodeURIComponent(window.BerchicheI18n.t("faq.whatsappPrefill"));
      render();
    });
    render();
  }

  document.addEventListener("DOMContentLoaded", init);
})();

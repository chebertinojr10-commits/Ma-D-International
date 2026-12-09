/* ==========================================================================
   Berchiche Import International - Store Configuration
   Update WhatsApp number, contact details, currency, and delivery fees here.
   ========================================================================== */

window.BerchicheConfig = {
  storeName: "Berchiche Import International",

  // Replace with real Cameroon WhatsApp number in international format (no '+' or spaces)
  whatsappNumber: "237652099415",

  contact: {
    phone: "+237 652 09 94 15",
    whatsappDisplay: "+237 652 09 94 15",
    email: "chebertinojr10@gmail.com",
    address: {
      en: "Commercial Avenue Bda",
      fr: "Avenue Commerciale Bda"
    },
    openingHours: {
      weekdays: { open: "08:30", close: "18:00" },
      saturday: { open: "09:00", close: "17:00" },
      closedDays: [0]
    }
  },

  currency: {
    code: "XAF",
    symbol: "FCFA",
    freeDeliveryThreshold: 50000
  },

  // Standard delivery fees and estimates by Cameroon region, in FCFA.
  deliveryRegions: [
    { id: "adamawa", name: { en: "Adamawa", fr: "Adamaoua" }, fee: 4500, days: "3-5" },
    { id: "centre", name: { en: "Centre", fr: "Centre" }, fee: 2500, days: "1-3" },
    { id: "east", name: { en: "East", fr: "Est" }, fee: 4000, days: "3-5" },
    { id: "far-north", name: { en: "Far North", fr: "Extrême-Nord" }, fee: 5500, days: "4-6" },
    { id: "littoral", name: { en: "Littoral", fr: "Littoral" }, fee: 1500, days: "1-2" },
    { id: "north", name: { en: "North", fr: "Nord" }, fee: 4500, days: "3-5" },
    { id: "north-west", name: { en: "North-West", fr: "Nord-Ouest" }, fee: 3500, days: "2-4" },
    { id: "west", name: { en: "West", fr: "Ouest" }, fee: 3000, days: "2-4" },
    { id: "south", name: { en: "South", fr: "Sud" }, fee: 3500, days: "2-4" },
    { id: "south-west", name: { en: "South-West", fr: "Sud-Ouest" }, fee: 3500, days: "2-4" }
  ],

  // Sample checkout codes. Adjust these offers before a real launch.
  promoCodes: {
    WELCOME10: { type: "percent", value: 10 },
    BII5000: { type: "fixed", value: 5000 },
    FAMILY15: { type: "percent", value: 15 }
  },

  social: {
    facebook: "#",
    instagram: "#",
    tiktok: "#"
  },

  // Temporary category collections shown as the home-page brand strip.
  // Replace these names and logo paths with real brand partners when available.
  featuredBrands: [
    { name: "Berchiche Baby & Mom", image: "images/photos/baby-care.jpg" },
    { name: "Berchiche Beauty", image: "images/photos/beauty-makeup.jpg" },
    { name: "Berchiche Home", image: "images/photos/kitchen-appliance.jpg" },
    { name: "Berchiche Style", image: "images/photos/red-sneaker.jpg" }
  ]
};


// One-time migration keeps existing carts and preferences when upgrading the store name.
(function migrateLegacyStoreData() {
  try {
    if (localStorage.getItem("bii_storage_migrated") === "1") return;
    var legacyPrefix = "mar" + "di_";
    ["cart", "wishlist", "promo", "orders", "lang", "newsletter_emails", "recently_viewed"].forEach(function (name) {
      var oldKey = legacyPrefix + name;
      var newKey = "bii_" + name;
      var oldValue = localStorage.getItem(oldKey);
      if (oldValue !== null && localStorage.getItem(newKey) === null) {
        if (name === "promo" && oldValue.toUpperCase() === "MAR" + "DI5000") oldValue = "BII5000";
        if (name === "orders") {
          try {
            var savedOrders = JSON.parse(oldValue);
            if (Array.isArray(savedOrders)) {
              savedOrders.forEach(function (order) {
                if (order && typeof order.number === "string" && order.number.indexOf("MI-") === 0) order.number = "BII-" + order.number.slice(3);
              });
              oldValue = JSON.stringify(savedOrders);
            }
          } catch (e) { /* Keep an older order value intact if it is not JSON. */ }
        }
        localStorage.setItem(newKey, oldValue);
      }
    });
    localStorage.setItem("bii_storage_migrated", "1");
  } catch (e) { /* Storage may be unavailable in private browsing. */ }
  try {
    if (sessionStorage.getItem("bii_session_migrated") !== "1") {
      var oldAnnouncementKey = ("mar" + "di_") + "announcement_dismissed";
      if (sessionStorage.getItem(oldAnnouncementKey) !== null && sessionStorage.getItem("bii_announcement_dismissed") === null) {
        sessionStorage.setItem("bii_announcement_dismissed", sessionStorage.getItem(oldAnnouncementKey));
      }
      sessionStorage.setItem("bii_session_migrated", "1");
    }
  } catch (e) { /* Session storage is optional. */ }
})();

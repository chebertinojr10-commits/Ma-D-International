/* ==========================================================================
   Mardi International - Store Configuration
   Update WhatsApp number, contact details, currency, and delivery fees here.
   ========================================================================== */

window.MardiConfig = {
  storeName: "Mardi International",

  // Replace with real Cameroon WhatsApp number in international format (no '+' or spaces)
  whatsappNumber: "237600000000",

  contact: {
    phone: "+237 600 00 00 00",
    whatsappDisplay: "+237 600 00 00 00",
    email: "contact@mardi-international.cm",
    address: {
      en: "Akwa, Douala, Cameroon",
      fr: "Akwa, Douala, Cameroun"
    },
    openingHours: {
      weekdays: { open: "08:30", close: "18:00" },
      saturday: { open: "09:00", close: "15:00" },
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
    MARDI5000: { type: "fixed", value: 5000 },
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
    { name: "Mardi Baby & Mom", image: "images/brands/mardi-baby.svg" },
    { name: "Mardi Beauty", image: "images/brands/mardi-beauty.svg" },
    { name: "Mardi Home", image: "images/brands/mardi-home.svg" },
    { name: "Mardi Style", image: "images/brands/mardi-style.svg" }
  ]
};

# Berchiche Import International: Project Brief

Frontend-only e-commerce site for a real Cameroonian store. Plain HTML, CSS and vanilla JavaScript only. No frameworks, no build tools.

## Store
- Name: Berchiche Import International
- Sells: baby and mom products (baby dresses, diapers, baby shoes), beauty and cosmetics, home appliances (boilers, irons, kettles), shoes.
- Top 2 categories: Baby and Mom, then Beauty and Cosmetics.
- Customers: all over Cameroon, shopping mostly on phones with limited data.
- Currency: FCFA only. Orders go through WhatsApp or pay on delivery (MTN Mobile Money, Orange Money, Pay on Delivery).
- Fully bilingual: English and French toggle from the start.
- About 50 products at launch, stored in data/products.js.

## Structure
berchiche-international/
├── index.html, shop.html, product.html, cart.html, checkout.html, about.html, contact.html, delivery.html, faq.html, 404.html
├── css/ variables.css, base.css, layout.css, components.css
├── js/ config.js, i18n.js, components.js, utils.js, main.js
├── data/products.js
└── images/ (placeholders for now)

## Design system (all values in css/variables.css)
- Colors: blush pink primary (#F4C6D0 family with lighter/darker shades), warm cream background (#FFF8F3), deep plum text and dark sections (#3B1F2B), gold accent (#C9A24B), plus success, error and neutral grays. Keep text contrast accessible.
- Fonts (Google Fonts): Playfair Display for headings, Nunito for body.
- Define type scale, spacing scale, generous border radius scale, soft shadows, transition speeds.
- Components: buttons (primary, secondary outline, ghost, small/large, hover/focus/pressed), cards, badges ("New", "Best Seller", "-20%"), inputs, selects, checkboxes with visible focus states.

## Shared components (injected by js/components.js, not copied into each HTML file)
- Announcement bar: "Free delivery for orders over 50,000 FCFA" (translatable, dismissible).
- Header: text wordmark "Berchiche Import International" with a small decorative icon, links (Home, Shop, About, Delivery, Contact), search icon, wishlist icon, cart icon with live item-count badge, EN | FR toggle, hamburger menu under 768px opening a slide-in menu.
- Footer: logo, description, quick links, shop categories, contact details (placeholder phone, WhatsApp, email, address in Cameroon), social icons, payment note, copyright.
- Floating WhatsApp button and back-to-top button, stacked vertically with a gap, fully inside the screen (right: 16px, bottom: 16px).
- Highlight the current page in the navigation.

## Language system
- data-i18n="key" on translatable elements, plus data-i18n-placeholder and data-i18n-aria for attributes.
- All text in js/i18n.js as two objects (en, fr). Default English. Remember choice in localStorage. Update <html lang>. Switch instantly without reload.
- Add a short comment explaining how to add a new translation key.

## Product data (data/products.js)
12 sample products for now (3 baby clothing, 2 diapers, 2 baby shoes, 2 beauty, 2 appliances, 1 shoes). Fields: id, slug, name {en, fr}, category, subcategory, price (FCFA), oldPrice (optional), images (array), description {en, fr}, sizes (optional), colors (optional), tags ("new", "bestseller"), stock status, rating. Will grow to about 50 products.

## Utilities
- formatPrice() gives "12,500 FCFA" consistently.
- Cart helper using localStorage: getCart, addToCart, removeFromCart, updateQty, cartCount. Header badge updates live.

## Mobile-safe rules (very important: a previous project had horizontal overflow on phones)
- <meta name="viewport" content="width=device-width, initial-scale=1.0"> on every page.
- *, *::before, *::after { box-sizing: border-box; } and img, svg, video { max-width: 100%; height: auto; display: block; }
- Never use width: 100vw. No fixed pixel widths on containers.
- Grids use minmax(min(100%, 160px), 1fr) or fewer columns on small screens.
- min-width: 0 on flex/grid children containing text, overflow-wrap: break-word on text.
- Decorative elements inside containers with overflow: hidden.
- At least 16px side padding.
- Must have no horizontal scrollbar and nothing clipped at 320px, 375px, 414px, 768px, 1024px.

## Performance and quality
Mobile-first CSS, minimal JS, loading="lazy" below the fold, descriptive alt text, no heavy animations. Semantic HTML, accessible labels and aria, readable comments, beginner-friendly code.

## Build order
1. Foundation (this brief) 2. Home 3. Shop/listing 4. Product page 5. Cart and checkout (WhatsApp order) 6. About, Contact, Delivery, FAQ 7. Polish and mobile audit
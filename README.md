# SriMart E-commerce Website

[![Live Demo](https://img.shields.io/badge/Live_Demo-srimart.netlify.app-0B6E4F?style=for-the-badge&logo=netlify)](https://srimart.netlify.app)

SriMart is a complete, professional, and fully responsive e-commerce front-end application built using HTML5, CSS3, and vanilla JavaScript (ES6+). It serves as a comprehensive portfolio project demonstrating modern web development practices without relying on external frameworks or build tools.

> [!NOTE]
> **No CSS Frameworks**: The UI is built entirely with custom CSS variables, semantic layouts, and lightweight utility classes. No CSS frameworks (no Bootstrap, no Tailwind, no Bulma) are used anywhere in this project.

**Live Demo**: [https://srimart.netlify.app](https://srimart.netlify.app)

---

## 📌 Demo Accounts & Notice

> [!IMPORTANT]
> **Frontend-Only Demo**: SriMart is a frontend-only demonstration website. No backend server, database, or build steps are required.
> - **Data Persistence**: All cart items, wishlist, user profiles, address book, order history, and preferences are stored locally in the browser's `localStorage`.
> - **Simulated Payments**: Checkout payments (UPI, Simulated Cards, NetBanking, COD) are simulated client-side for demonstration purposes.
> - **Demo Logins**:
>   - **Administrator Account**:
>     - **Phone**: `9999999999`
>     - **Password**: `admin123`
>     - *Seeding*: Visit [`/html/admin.html`](https://srimart.netlify.app/html/admin.html) to automatically seed the demo admin into `localStorage` with a salted SHA-256 hash.
>   - **Customer Account**:
>     - **Phone**: `9876543210`
>     - **Password**: `password123`
>     - *(Or register any new account on `/html/register.html`)*

---

## 🔒 Security Notes & Limitations

> [!WARNING]
> **Demo-Only Client-Side Architecture**:
> SriMart is a client-side portfolio prototype operating entirely within the browser sandbox via `localStorage`.
> - **Authentication & Roles**: Passwords are salted and hashed with SHA-256 via Web Crypto in JavaScript, but without an authenticated server backend, client-side data and user roles can be inspected or modified via browser Developer Tools.
> - **Production Requirements**: In a production enterprise system, user registration, role authorization, catalog updates, price calculations, inventory deduction, and payment gateways must strictly execute on a secure, authenticated server backend.

---

## 🚀 Features

- **Responsive Design**: Mobile-first architecture using native CSS Grid & Flexbox. Optimized for viewports from mobile (360px) to ultra-wide desktop (1440px+).
- **Zero Framework Footprint**: Pure vanilla HTML5, CSS3, and ES6+ JavaScript. No React, Vue, Angular, jQuery, Bootstrap, or Tailwind.
- **Dark/Light Theme**: Built-in theme toggler using CSS custom properties with preference persisted in `localStorage`.
- **Dynamic Product Data**: 336 curated products across 12 categories (Electronics, Mobiles, Fashion, Footwear, Home & Kitchen, Grocery, Toys, Beauty, Books, Beverages, Pet Care, Automotive).
- **Navigation & Discovery**:
  - Desktop Categories Mega Menu with hover-intent and keyboard accessibility.
  - Mobile bottom navigation bar with active route indicators and live badge counts.
  - Live search suggestions with fuzzy matching and voice search simulation.
  - Sidebar filtering (Price slider, Category, Subcategory, Brand, Rating).
  - Sort by relevance, price, rating, and discount.
  - Grid and List view toggles.
  - Hot Deals page (`/html/deals.html`) sorted by highest discount percentage.
- **Shopping Cart & Wishlist**: Add/remove items, adjust quantities, stock deduction validation, apply coupon codes, and synchronized cart badge counts.
- **Multi-Step Checkout Flow**:
  - Strict step validation (Address -> Delivery -> Payment).
  - Leaflet map with CARTO Voyager primary tiles and OpenStreetMap fallback, pincode lookup, and manual address input.
  - Order token validation and stock protection.
  - Dedicated Order Confirmation page (`/html/order-success.html`).
- **User Account Hub**: Profile management, avatar upload, address book, order history with tracking timeline, and password reset flow (`/html/forgot-password.html`).
- **Admin Control Panel**: Role-guarded dashboard (`/html/admin.html`), analytics summary, catalog CRUD, order status management, review moderation, and coupon management.
- **PWA & Offline Support**: Web App Manifest with brand icons and Service Worker (`srimart-cache-v47`) for offline capability.

---

## 📁 File Structure

```text
srimart/
├── index.html              # Home page (at project root)
├── html/                   # All HTML pages
│   ├── 404.html            # Error 404 page
│   ├── about.html          # About SriMart
│   ├── admin.html          # Admin control panel (demo admin seed & guard)
│   ├── careers.html        # Careers page
│   ├── cart.html           # Shopping cart page
│   ├── categories.html     # Categories hub page
│   ├── category.html       # Category detail page
│   ├── checkout.html       # Multi-step checkout & payment page
│   ├── compare.html        # Side-by-side product comparison
│   ├── contact.html        # Contact Us form
│   ├── deals.html          # Hot deals page (discount sorted)
│   ├── faq.html            # Frequently Asked Questions
│   ├── forgot-password.html# Password reset flow
│   ├── login.html          # User login page
│   ├── order-success.html  # Dedicated order confirmation page
│   ├── orders.html         # User orders page
│   ├── privacy.html        # Privacy policy page
│   ├── product-details.html# Detailed product page
│   ├── products.html       # Full product listing page
│   ├── profile.html        # Account profile page
│   ├── refund.html         # Refund & return policy
│   ├── register.html       # User registration page
│   ├── shipping.html       # Shipping policy page
│   ├── store-locator.html  # Interactive store locator map
│   ├── terms.html          # Terms of service page
│   └── wishlist.html       # User wishlist page
├── css/                    # Modular CSS stylesheets (No frameworks)
│   ├── style.css           # Global tokens, typography, buttons, canonical form controls
│   ├── navbar.css          # Desktop navbar, mega menu, mobile bottom nav (canonical z-index scale)
│   ├── home.css            # Home page hero slider, category cards, showcase grids
│   ├── categories-hub.css  # Category hub cards grid
│   ├── category.css        # Category rich landing layout & filters
│   ├── products.css        # Full products catalog layout & filters
│   ├── product-details.css # Product detail layout, gallery, reviews
│   ├── cart.css            # Cart table, order summary, coupon section
│   ├── checkout.css        # Checkout steps, simulated cards, UPI options
│   ├── payment.css         # Payment method cards & security badges
│   ├── map.css             # Leaflet map container & pin styles
│   ├── auth.css            # Login & registration forms
│   ├── orders.css          # Order cards & tracking timeline
│   └── responsive.css      # Consolidated responsive overrides & accessibility targets
├── js/                     # Modular JavaScript (ES6+)
│   ├── data.js             # Catalog data & helper utilities
│   ├── animations.js       # Scroll animations & UI observers
│   ├── quickview.js        # Quick view modal logic
│   ├── wishlist.js         # Wishlist management
│   ├── map.js              # Leaflet map controller
│   ├── scrollTop.js        # Back-to-top floating button
│   ├── slider.js           # Hero banner slider
│   ├── core/               # State, storage, calculations, filters, map tiles
│   │   ├── storage.js      # LocalStorage wrapper, copyToClipboard, sanitization
│   │   ├── state.js        # PubSub application state
│   │   ├── calculations.js # Cart total & discount calculations
│   │   ├── filters.js      # Search, facet, and range filtering
│   │   ├── mapTiles.js     # Map provider fallback engine
│   │   ├── adminApi.js     # Admin CRUD storage operations
│   │   ├── categoryStats.js# Dynamic category product counting
│   │   └── i18n.js         # Multi-language translation helper
│   ├── features/           # Feature controllers
│   │   ├── auth.js         # Client-side authentication & SHA-256 hashing
│   │   ├── navbar.js       # Desktop mega menu state machine, mobile nav, single wishlist handler
│   │   ├── home.js         # Home page sections & spotlight tabs
│   │   ├── categories-hub.js # Category hub tiles
│   │   ├── category.js     # Category detail listing
│   │   ├── products.js     # Catalog listing & facet updates
│   │   ├── product-details.js # Single product views & reviews
│   │   ├── cart.js         # Shopping cart controller
│   │   ├── checkout.js     # Multi-step checkout controller
│   │   ├── profile.js      # User profile, address book, coupons
│   │   ├── admin.js        # Admin dashboard tabs & charts
│   │   ├── chat.js         # Customer support simulated chat
│   │   ├── compare.js      # Product comparison logic
│   │   ├── formValidation.js # Input masks & field validation
│   │   ├── reviews.js      # Customer ratings & reviews
│   │   └── theme.js        # Dark/light theme switcher
│   └── components/         # Reusable UI components
│       └── productCard.js  # Standardized product card renderer
├── assets/                 # Local images & PWA app icons
│   ├── icons/              # PWA icons (192x192, 512x512, maskable)
│   ├── logo/               # Brand logo (assets/logo/logo.png)
│   ├── groceries/          # Optimized WebP product images (< 50 KB each)
│   └── images/             # Product category images
├── manifest.json           # Web App Manifest
├── sw.js                   # Service Worker (srimart-cache-v47)
└── README.md
```

---

## 🛠️ How to Run & Deploy

### Local Development
To test all features (including Service Worker offline caching, Web Crypto API, and Leaflet map tiles), serve the site over HTTP(S). Simply opening `index.html` via `file://` will block service worker registration.

We recommend using Python, Node `serve`, or [VS Code Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer):

```bash
# Python 3
python -m http.server 8000

# Node.js (npx serve or http-server)
npx serve -l 8000 .
# or
npx http-server -p 8000
```
Then open `http://localhost:8000/` in your browser.

---

*Built with ❤️ for SriMart.*

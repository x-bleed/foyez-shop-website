# Cosmetics Shop Website — Complete UI Design Specification

This document describes every page, component, design token, state, and interaction in the website so a UI designer can design the complete storefront and admin experience (for example in Figma) without missing any screen or edge case.

---

## 1. Product Overview & User Flows

- **Business Type:** Retail cosmetics & skincare shop (**Rajuk Trade Center, Khilkhet, Dhaka 1229**).
- **Storefront Model:** Mobile-first product catalog with **direct WhatsApp ordering** (no shopping cart, no checkout, no customer accounts, and no contact form on purpose).
- **Admin Model:** Private, single-owner admin portal (`/admin/login.html` → `/admin/dashboard.html`, not linked from the public site) to manage products, categories, prices, stock, featured items, and photos.
- **Total Screens to Design:** **6 pages** (4 customer-facing + 2 admin) plus **3 admin modals** and responsive **mobile + desktop** states.

---

## 2. Visual Direction & Design Tokens

The current visual language is **warm editorial beauty**: stone/cream surfaces, deep espresso ink typography, and a terracotta-clay accent, paired with a high-contrast WhatsApp green for order CTAs.

### Color Palette
| Token | Hex | Usage |
|---|---|---|
| `--cream` | `#F7F3EE` | Page background |
| `--paper` | `#FFFDFB` | Cards, modals, inputs, elevated surfaces |
| `--sand` / `--blush` | `#EDE3D8` | Secondary surfaces, banners, subtle fills |
| `--blush-soft` | `#F3EBE2` | Soft highlight backgrounds |
| `--ink` | `#2B2320` | Primary text |
| `--ink-deep` | `#1B1512` | Primary dark buttons, headings emphasis |
| `--gray` | `#75695F` | Secondary text, labels, subtitles |
| `--clay` / `--rose` | `#9C4F3F` | Brand accent, active states, italic hero highlight, focus ring |
| `--clay-deep` | `#823E30` | Accent hover/pressed state |
| `--line` | `#E4DAD0` | Hairline borders, dividers |
| `--line-strong` | `#CFC2B5` | Input borders, stronger dividers |
| `--whatsapp` | `#1E7A5B` | WhatsApp CTA buttons |
| `--whatsapp-deep` | `#17624A` | WhatsApp CTA hover state |
| `--whatsapp-soft` | `#E5F0EA` | Soft green tint / in-stock tint |
| `--ok` | `#2B7A47` | In-stock / positive status |
| `--danger` | `#B3382B` | Out-of-stock / error / delete actions |

### Typography
- **Display / Headings (`--font-head`):** `Fraunces` (serif, weight `500`, tight tracking `-0.015em` to `-0.025em`; italic `400` used for hero accent word)
  - Hero Headline: `clamp(40px, 11vw, 68px)`, line-height `1.04`
  - Section Headings: `clamp(26px, 6vw, 36px)`, line-height `1.12`
- **Body / UI (`--font-body`):** `DM Sans` (sans-serif, weights `400`, `500`, `600`, `700`)
  - Base body: `16px`, line-height `1.55`
  - Small / helper text: `14px` (`--gray`)
- **Currency Format:** `Tk 1,599` (Bangladeshi Taka formatted with `Tk` prefix and comma separators).

### Layout, Spacing, Radii & Breakpoints
- **Max Container Width:** `1200px`, horizontal padding `20px` (`--gutter`)
- **Header Height:** `64px`
- **Border Radii:** `--radius: 16px` (cards), `--radius-sm: 10px` (inputs/thumbs), `--radius-lg: 24px` (banners/modals), `12px` (buttons)
- **Shadows:**
  - Card resting: `0 1px 2px rgba(43, 35, 32, 0.04)`
  - Card hover: `0 14px 32px rgba(43, 35, 32, 0.10)`
- **Responsive Breakpoints:**
  - Small mobile: `< 360px` / `< 380px`
  - Mobile default: `< 768px`
  - Tablet: `>= 768px`
  - Desktop: `>= 1024px`
- **Touch & Accessibility:** Minimum button height `46px`, clear `2px solid #9C4F3F` focus outline, reduced-motion support.

---

## 3. Shared Public Components

### A. Site Header / Navbar (Customer Pages)
- **Left:** Brand logo mark (24×24 SVG) + Shop Name (`[data-shop-name]`).
- **Center (Desktop `>= 768px`):** Primary nav links — `Home`, `Shop`, `Contact` (with active state indicator).
- **Right:**
  - Search icon button linking to `shop.html` (on Home page).
  - Compact `WhatsApp` button (`.btn-whatsapp`, hidden on mobile).
  - Hamburger menu button (mobile `< 768px` only) toggling a slide-down mobile drawer with `Home`, `Shop`, `Contact`, and full-width `Order on WhatsApp` button.

### B. Product Card (Used on Home, Shop, Related Products)
- **Image Container:** Product thumbnail (`loading="lazy"`).
  - Top-corner **Sale Badge** (`-XX%`, e.g., `-15%`) shown **only** when `sale_price < price`.
- **Card Body:**
  - Brand kicker (optional, small uppercase/muted text)
  - Product name
  - Price row: Current price (`Tk 1,350`) + strikethrough original price (`Tk 1,599`, shown only if on sale)
  - Action button: Full-width WhatsApp button:
    - `"Order on WhatsApp"` when `in_stock` is `true`
    - `"Ask on WhatsApp"` when `in_stock` is `false`
- **Interaction:** Clicking anywhere on the card opens `product.html?id=...`; clicking the WhatsApp button opens a pre-filled WhatsApp chat directly.

### C. Editorial Footer (Customer Pages)
- **4-Column Grid (stacks on mobile):**
  1. Brand logo + shop name + short tagline (`Original cosmetics at Rajuk Trade Center, Khilkhet.`)
  2. **Quick Links:** `Home`, `Shop`, `Contact`
  3. **Visit Us:** Address (`Rajuk Trade Center, Khilkhet, Dhaka 1229`) + Opening hours (`10 AM to 9 PM`)
  4. **Connect With Us:** `WhatsApp`, `Facebook`
- **Bottom Bar:** Copyright (`© 2026 Shop Name. All rights reserved.`) + `↑` Back to top button.

### D. Floating Mobile WhatsApp Button (Home Page)
- Circular floating WhatsApp icon button pinned to bottom-right on mobile viewports.

---

## 4. Customer-Facing Pages (4 Screens)

### Screen 1: Home (`index.html`)
1. **Navbar** (Shared)
2. **Hero Section (2-column on desktop, stacked on mobile):**
   - Left: Pill tag (`New arrivals`), Display Headline (`Reveal Your Natural Glow` with *Glow* in italic clay), Subtext (`Original cosmetics at Rajuk Trade Center, Khilkhet.`), 2 CTAs (`Shop the Collection →` dark button + `Order on WhatsApp` green button).
   - Right: Hero photo (`16:9` aspect ratio, `1024×576`).
3. **Trust Strip:** Horizontal row of 3 highlight items with icons:
   - `100% original products`
   - `Rajuk Trade Center, Khilkhet`
   - `Order fast on WhatsApp` (clickable link)
4. **Popular Picks:** Section header (`Popular Picks`, subtitle `Curated beauty & skincare essentials.`, `View All →` link) + Product Grid (up to **8** featured products).
5. **On Sale Now Banner *(Conditional — hidden if 0 products have a sale price)*:**
   - Pill tag (`Limited Time Offer`), Heading (`On Sale Now`), dynamic subtext, and `Shop the Sale →` CTA linking to `shop.html?sale=true`.
6. **Shop by Category *(Conditional — hidden if no categories exist)*:**
   - Category pills/cards with emoji icon + category name, linking to `shop.html?category=...`.
7. **Shop by Brand *(Conditional — hidden if no brands exist)*:**
   - Brand chips/strip built dynamically from products, with `View All →` link.
8. **Visit the Shop:**
   - 2-column grid: Embedded Google Maps iframe + Address, Opening Hours, and `Get directions →` button.
9. **Footer + Mobile Floating WhatsApp Button.**

---

### Screen 2: Shop / Catalog (`shop.html`)
Supports URL query params (`?category=...`, `?brand=...`, `?sale=true`).
1. **Navbar** (Shared, `Shop` active)
2. **Shop Header:** Heading `All products` + live count text (e.g., `Loading products...` → `24 products`).
3. **Search & Sort Bar:**
   - Search input (`Search by name or brand...`)
   - Mobile `Filters` toggle button (visible on `< 768px`)
   - Sort dropdown: `Sort: Newest`, `Price: Low to High`, `Price: High to Low`
4. **Main 2-Column Layout (Sidebar + Grid on desktop; collapsible filter panel on mobile):**
   - **Filters Sidebar:**
     - **Category** (radio group: `All` + dynamic categories)
     - **Brand** (radio group: `All` + dynamic brands)
     - **Availability** (toggle switch: `In stock only`)
     - `Reset filters` outline button
   - **Product Grid:**
     - Shows **12 products** initially.
     - `Load more` outline button below grid when more than 12 match.
     - **Empty State:** `"No products match your search or filters."`
5. **Footer** (Shared)

---

### Screen 3: Product Detail (`product.html?id=...`)
1. **Navbar** (Shared, `Shop` active)
2. **Breadcrumb:** `Shop / {Category} / {Product Name}`
3. **Not-Found State:** Centered card/message `"Product not found."` + `"Back to shop"` button.
4. **Product Detail Grid (2 columns on desktop, stacked on mobile):**
   - **Left — Photo Gallery:** Large main photo + clickable thumbnail strip underneath (supports up to 5 photos).
   - **Right — Product Info:**
     - Brand kicker
     - Product title (`h1`)
     - Price row: Current price + Original price (strikethrough, if on sale) + Discount badge (`-XX%`, if on sale)
     - Stock status badge (`In Stock` in green or `Out of Stock` in red)
     - Product description paragraph
     - Category chip (links to `shop.html?category=...`)
     - Full-width `Order on WhatsApp` button + helper text (`Opens WhatsApp with the product name and price filled in.`)
5. **Related Products *(Conditional)*:** `"You may also like"` heading + product card grid.
6. **Footer** (Shared)
7. **Mobile Sticky Bottom Order Bar (`< 768px`):** Fixed bottom bar with full-width `Order on WhatsApp` button.

---

### Screen 4: Contact (`contact.html`)
1. **Navbar** (Shared, `Contact` active)
2. **Page Title:** `Visit us`
3. **2-Column Contact Grid:**
   - **Left — 4 Clickable Info Cards (each with icon, title, subtitle):**
     1. **Address:** `Rajuk Trade Center, Khilkhet, Dhaka 1229` (opens Google Maps)
     2. **Opening hours:** `10 AM to 9 PM` (opens Google Maps)
     3. **WhatsApp:** `+880 1932 094403` (opens WhatsApp chat)
     4. **Facebook:** `Visit our Facebook page` (opens Facebook page)
   - **Right — Map:** Embedded Google Maps iframe.
4. **WhatsApp Help Band:** Banner card with `"Not sure what to buy?"`, `"Send us a message and we will help you pick."`, and `Message on WhatsApp` button. *(Intentionally no contact form.)*
5. **Footer** (Shared)

---

## 5. Admin Screens (2 Screens + 3 Modals)

### Screen 5: Admin Login (`admin/login.html`)
*Intentionally has NO sign-up link, NO forgot-password link, and NO Google/Apple login buttons.*
1. **Minimal Topbar:** Shop logo + name on left, `View Store →` link on right.
2. **Split Main Layout (2 columns on desktop, stacked on mobile):**
   - **Left Welcome Column:** Headline `"Welcome Back"`, subtitle `"Manage your products, prices, and stock in one place."`, decorative accent line.
   - **Right Login Card:**
     - Title: `Log In`, subtitle: `Sign in to your admin account`
     - **Username** input with user icon (`type="text"`, accepts username or full email)
     - **Password** input with lock icon + inline `Show` / `Hide` text toggle button
     - Full-width dark `Log In →` button (shows `"Signing in..."` while loading)
     - **Error Box:** Generic alert `"Wrong username or password"` (never reveals which field was wrong)
3. **Bottom Trust Strip:** `Secure Admin Access` • `Catalog Management` • `Only one admin account`

---

### Screen 6: Admin Dashboard (`admin/dashboard.html`)
1. **Admin Topbar:**
   - Left: `{Shop Name} Admin`
   - Right: Signed-in admin email + `Logout` button
2. **Navigation Shell:**
   - **Desktop (`>= 768px`):** Left sidebar with `Products` (active), `Categories`, and `View site` (external link).
   - **Mobile (`< 768px`):** Collapsible `Menu ▾` dropdown at top.
3. **Operation Notice Banner (`#admin-operation-notice`, conditional):**
   - Full-width status banner at the top of `<main>` (`role="status"`, `aria-live="polite"`, hidden when idle).
   - Displays feedback for product, stock, and Storage cleanup queue operations (including pending cleanup warnings or migration-missing alerts).
   - 3 visual variants:
     - `success`: border `#9bc9a7`, background `#f0f8f1`
     - `warning`: border `#e2c27c`, background `#fff9e9`
     - `error`: border `#d99a9a`, background `#fff1f1`
4. **View A — Products Management (`#products-view`):**
   - **Header Row:** `Products` heading + `+ Add product` primary button.
   - **Filter Row:** Search input (`Search products...`), Category dropdown (`All categories`), Stock dropdown (`All stock`, `In stock`, `Out of stock`).
   - **4 Quick Stat Cards:** `Total`, `In stock`, `Out of stock`, `On sale` (with numeric values).
   - **Products Table (7 columns, horizontally scrollable on small screens):**
     - `Photo` (thumbnail)
     - `Name` (with brand/sale info)
     - `Category`
     - `Price` (and sale price if set)
     - `Stock` (interactive toggle switch — updates live)
     - `Featured` (interactive toggle switch — updates live)
     - `Actions` (`Edit` & `Delete` buttons)
   - **Pagination Row:** `Page X of Y` + `<` Previous and `>` Next buttons.
5. **View B — Categories Management (`#categories-view`):**
   - **Header Row:** `Categories` heading + `+ Add category` primary button.
   - **Categories Table (4 columns):** `Icon` (emoji), `Name`, `Products` (count), `Actions` (`Edit` & `Delete`).

#### Admin Modals (3 Dialogs)
1. **Add / Edit Product Modal:**
   - Title: `Add product` (or `Edit product`)
   - Fields:
     - `Name *` (text input)
     - `Brand` (text input) + `Category *` (select dropdown) in 2-column row
     - `Price (Tk) *` (number) + `Sale price (optional)` (number) in 2-column row
     - `Description` (textarea)
     - `Photos (up to 5)` dropzone (`Tap to upload. jpg, png or webp, max 2 MB each`) + thumbnail preview grid with remove buttons
     - 2 Toggle switches: `In stock` (default ON), `Featured` (default OFF)
   - Inline validation/error banner
   - Footer buttons: `Cancel` (outline) + `Save product` (primary)
2. **Delete Product Confirmation Modal:**
   - Compact dialog: `"Delete this product?"`, product name in bold, warning `"Its photos are removed too. This cannot be undone."`, `Cancel` + `Delete` (danger red) buttons.
3. **Add / Edit Category Modal:**
   - Compact dialog: `Add category` / `Edit category`, `Name *` input, `Icon (emoji)` input (`maxlength="8"`), error banner, `Cancel` + `Save category` buttons.

---

## 6. Design Checklist for the UI Designer

Make sure your design file covers:
- [ ] Desktop (`1200px+`) and Mobile (`375px`) artboards for all **6 pages**
- [ ] **Conditional & Empty states:** On-sale banner hidden/shown, shop empty search state, product not-found state, out-of-stock card & detail badge
- [ ] **Interactive states:** Hover/focus/disabled states for buttons, inputs, toggle switches, mobile hamburger drawer, admin dropdown menu, and admin operation notice banner (`success`, `warning`, `error`)
- [ ] **All 3 Admin Modals** (Product Form with multi-image previews & error state, Delete Confirmation, Category Form)

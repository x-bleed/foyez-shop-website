# Cosmetics Shop Website (Dhaka Regency, Khilkhet)

A mobile-first cosmetics product catalog with WhatsApp ordering and an owner admin panel, built with plain HTML, CSS, and JavaScript (ES modules).

## Pages
- `index.html` — Home page (Hero, Trust strip, Categories, Featured products, On sale banner, Visit the shop, Footer)
- `shop.html` — All products with live search, category/brand/stock filters, sort, and 12-item Load more
- `product.html?id=...` — Product gallery, calculated discount %, WhatsApp order CTA, mobile sticky order bar, and related products
- `contact.html` — Address, opening hours, WhatsApp, Facebook, Google Maps embed, and WhatsApp help band
- `admin/login.html` — Owner sign-in (not linked from the public site)
- `admin/dashboard.html` — Product management (quick stats, search/filters, instant stock/featured toggles, add/edit modal, delete confirmation)

## Configuration (Before Launch)
1. Open `js/config.js` and update the `SHOP_CONFIG` values confirmed by the shop owner (`shopName`, `openingHours`, `whatsappNumber`, `whatsappDisplay`, `facebookUrl`, `trustClaims`).
2. When you are ready to connect Supabase, add your `SUPABASE_URL` and public `SUPABASE_ANON_KEY` in `js/config.js`.
# foyez-shop-website


## Stage 1.3.2: Storage cleanup queue

Before deploying the Stage 1.3.2 frontend, apply
`supabase/migrations/20261227_storage_cleanup_queue_and_public_list_policy.sql`
once in the Supabase SQL Editor. It creates an admin-only retry queue for failed
image deletions and removes the broad public Storage object-list policy. It does
not delete existing images or product data.

The `product-images` bucket must remain public so customer-facing public image
URLs continue to work. Do not restore a public `SELECT` policy on
`storage.objects`; public URL retrieval does not require permission to list the
bucket.

The frontend retries queued image cleanup when an authenticated admin opens the
dashboard. If the migration has not been applied, the dashboard displays a
warning and automatic cleanup retry is unavailable.


## Stage 1.3.3 — Storage deletion permission fix

Supabase Storage `remove()` requires both `SELECT` and `DELETE` permissions on
`storage.objects`. The public bucket must not receive a broad anonymous SELECT
policy, because that would allow bucket listing. The migration
`20261228_admin_select_for_storage_remove.sql` grants SELECT only to the
configured shop admin for the `product-images` bucket. Apply it once before
testing image replacement/deletion. Confirm the UUID in the migration matches
the shop owner's Supabase Auth user. Public image URLs remain accessible
because the bucket is public; this policy does not grant anonymous listing.

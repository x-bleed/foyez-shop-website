# Shop website: handover notes

## Change shop details
Open `js/config.js` and edit: shop name, address, opening hours, WhatsApp number, Facebook link.

## Admin panel
- Go to `/admin/login.html` on the live site.
- The login is a username and password. The developer gives you these privately.
- Change the password right after your first login (Supabase dashboard > Authentication > Users).
- Public sign ups are turned off, so nobody else can create an account.

## Database security
`supabase/security.sql` was run in the Supabase SQL Editor. It makes the catalog readable by
everyone but editable only by the admin account. If you ever replace the admin user, the
policies must be updated with the new user's ID (ask your developer).

## Publishing a clean copy (no old history)
Copy the project folder to a new place, then run:
    git init && git add -A && git commit -m "Initial commit"
and push to a new private repository.

## Files kept out of the repository
The design blueprint PDF and two reference images are not tracked in git. Keep them locally.


## Stage 1.3.2 — image lifecycle and cleanup queue

Before deploying the matching frontend, apply
`supabase/migrations/20261227_storage_cleanup_queue_and_public_list_policy.sql`
once to the intended Supabase project. Confirm the admin UUID in the migration
matches the shop owner's Auth user UUID. The migration removes only the named
broad public Storage SELECT policy, creates an RLS-protected cleanup queue, and
does not delete products or files.

The frontend stores exact Storage object paths for uploaded images, attempts
cleanup after product image changes/deletion, and queues failed removals for
retry when an authenticated admin opens the dashboard. Public product image
URLs continue to rely on the bucket's public setting, not a public object-list
policy.

If cleanup is pending, inspect the `storage_cleanup_queue` table and the
dashboard's visible cleanup notice. Do not manually delete queue rows unless
the corresponding Storage object has been confirmed absent.


## Stage 1.3.3 — Storage remove permission

The shop admin needs both SELECT and DELETE policies on `storage.objects` for
Supabase Storage `remove()` calls. The SELECT policy must be restricted to the
shop admin and `product-images` bucket; do not restore a broad public SELECT
policy. Apply `supabase/migrations/20261228_admin_select_for_storage_remove.sql`
after verifying its admin UUID. Public object URLs continue to work with the
public bucket setting.

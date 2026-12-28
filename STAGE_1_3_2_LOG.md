# Stage 1.3.2 Repair & Supabase Sync Log

Date: 2026-12-28
Supabase Project: `ugkgqdxcjcazsyvnbhrp` (`eu-west-1`, `ACTIVE_HEALTHY`)
Admin Auth User: `shopowner@admin.local` (`6e860359-00f4-43c0-bcee-ce554eb1cb09`)

---

## 1. Replaced & Added Workspace Files from Zip

Source archive: `Foyez-Shop_Website-repaired-stage-1-3-2.zip`

Compared every non-`.git` file by SHA-256 against the existing workspace. Preserved the existing `.git/` history and untracked `UI_DESIGN_SPEC.md`. No files were deleted.

### Added (1)
- `supabase/migrations/20261227_storage_cleanup_queue_and_public_list_policy.sql`

### Replaced (7)
- `admin/dashboard.html` — Added `#admin-operation-notice` status container.
- `css/admin-dashboard.css` — Added `.admin-operation-notice` styles (`success`, `warning`, `error`).
- `js/admin-dashboard.js` — Integrated Storage cleanup queue retry and operation feedback notices.
- `js/supabase.js` — Added Storage cleanup queue helpers, upload rollback cleanup, and `retryStorageCleanupQueue()`.
- `supabase/security.sql` — Removed public `SELECT` policy on `storage.objects`, added `drop policy if exists` guards, and added `with check` to `"admin update product images"`.
- `README.md` — Added Stage 1.3.2 Storage cleanup queue documentation.
- `HANDOVER.md` — Added Stage 1.3.2 handover and migration notes.

Diff summary: `7 files changed, 394 insertions(+), 42 deletions(-)` (+ 1 new migration file).

---

## 2. Pre-Migration Supabase Checks

Verified against `ugkgqdxcjcazsyvnbhrp` before applying SQL changes:

- `auth.users`: Confirmed `shopowner@admin.local` has ID `6e860359-00f4-43c0-bcee-ce554eb1cb09` (matches the UUID hardcoded in the migration and `supabase/security.sql`).
- `storage.buckets`: Confirmed `product-images` exists with `public = true`.
- `pg_policies` on `storage.objects`:
  - `"admin upload product images"` (`INSERT`, `with_check` scoped to `product-images` and admin UUID)
  - `"admin update product images"` (`UPDATE`, `qual` scoped to `product-images` and admin UUID, `with_check` was `null`)
  - `"admin delete product images"` (`DELETE`, `qual` scoped to `product-images` and admin UUID)
  - `"public read product images"` was already absent.
- `public.storage_cleanup_queue`: Did not exist (`null`).

---

## 3. Applied Supabase Migrations

### A. `20261227_storage_cleanup_queue_and_public_list_policy`
Applied directly from `supabase/migrations/20261227_storage_cleanup_queue_and_public_list_policy.sql`:
- Ensures `"public read product images"` is dropped from `storage.objects`.
- Creates `public.storage_cleanup_queue` with unique constraint `(bucket_id, object_path)`, non-empty path check, non-negative `attempts` check, and `created_at` index.
- Enables Row Level Security (RLS) on `public.storage_cleanup_queue`.
- Revokes all privileges from `public`, `anon`, and `authenticated`, then grants `SELECT`, `INSERT`, `UPDATE`, `DELETE` to `authenticated` (gated by RLS).
- Creates policy `"admin manage storage cleanup queue"` (`FOR ALL` to `authenticated`) with both `USING` and `WITH CHECK` restricted to `auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'::uuid`.

Verified after apply:
- `storage_cleanup_queue` has `rls_enabled = true`.
- Policy `"admin manage storage cleanup queue"` is active with both `qual` and `with_check` set to the admin UUID.
- `anon` and `public` hold no grants on `storage_cleanup_queue`.

### B. `20261228_tighten_admin_update_storage_policy`
Why: `"admin update product images"` previously had `with_check = null`. Adding `WITH CHECK` prevents even an authenticated admin session from updating an object row's `bucket_id` out of `product-images` and keeps production aligned with `supabase/security.sql`.

SQL applied:
```sql
drop policy if exists "admin update product images" on storage.objects;

create policy "admin update product images"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'product-images' and auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'::uuid)
  with check (bucket_id = 'product-images' and auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'::uuid);
```

Verified `pg_policies` on `storage.objects` after apply:
| Policy | Command | Roles | `qual` (`USING`) | `with_check` (`WITH CHECK`) |
|---|---|---|---|---|
| `admin delete product images` | `DELETE` | `{authenticated}` | `bucket_id = 'product-images' AND auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'` | `null` |
| `admin update product images` | `UPDATE` | `{authenticated}` | `bucket_id = 'product-images' AND auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'` | `bucket_id = 'product-images' AND auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'` |
| `admin upload product images` | `INSERT` | `{authenticated}` | `null` | `bucket_id = 'product-images' AND auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'` |

---

## 4. Remaining / Optional Next Steps

- Review `git status` and `git diff`, then commit and push the Stage 1.3.2 frontend/doc changes to deploy them.
- Decide whether `UI_DESIGN_SPEC.md` and this `STAGE_1_3_2_LOG.md` should be committed or kept local.
- Optional: Test uploading, replacing, and deleting a product image in the admin dashboard to confirm cleanup feedback and queue behavior end-to-end.

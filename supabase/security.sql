-- ============================================================================
-- Security setup for the shop database. Run once in Supabase: SQL Editor.
--
-- BEFORE RUNNING:
--   1. Create the admin user: Authentication > Users > Add user
--      (email shopowner@admin.local, a strong password, tick Auto Confirm).
--   2. Copy that user's UUID and replace every ADMIN_UID below with it.
--   3. Authentication > Sign In / Providers: turn OFF "Allow new users to sign up".
-- ============================================================================

-- Remove every existing policy on the two tables so nothing permissive is left over
do $$
declare r record;
begin
  for r in
    select policyname, tablename from pg_policies
    where schemaname = 'public' and tablename in ('products', 'categories')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

alter table public.products   enable row level security;
alter table public.categories enable row level security;

-- Everyone can read the catalog
create policy "public read products"   on public.products   for select to anon, authenticated using (true);
create policy "public read categories" on public.categories for select to anon, authenticated using (true);

-- Only the admin can change products
create policy "admin insert products" on public.products for insert to authenticated
  with check (auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'::uuid);
create policy "admin update products" on public.products for update to authenticated
  using (auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'::uuid) with check (auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'::uuid);
create policy "admin delete products" on public.products for delete to authenticated
  using (auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'::uuid);

-- Only the admin can change categories
create policy "admin insert categories" on public.categories for insert to authenticated
  with check (auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'::uuid);
create policy "admin update categories" on public.categories for update to authenticated
  using (auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'::uuid) with check (auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'::uuid);
create policy "admin delete categories" on public.categories for delete to authenticated
  using (auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'::uuid);

-- Image storage (bucket: product-images).
-- Public buckets serve object URLs without granting clients permission to list
-- storage.objects. Do NOT create a public SELECT policy for this bucket.
drop policy if exists "public read product images" on storage.objects;
drop policy if exists "admin upload product images" on storage.objects;
drop policy if exists "admin update product images" on storage.objects;
drop policy if exists "admin delete product images" on storage.objects;

create policy "admin upload product images" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'::uuid);
create policy "admin update product images" on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'::uuid)
  with check (bucket_id = 'product-images' and auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'::uuid);
-- Supabase Storage remove() requires BOTH SELECT and DELETE permissions.
-- This SELECT policy is restricted to the shop admin; it does not allow
-- anonymous visitors to list the public bucket.
create policy "admin inspect product images" on storage.objects for select to authenticated
  using (bucket_id = 'product-images' and auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'::uuid);

create policy "admin delete product images" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'::uuid);

-- Server-side upload limits (the admin form also limits photos to 2 MB)
update storage.buckets
set file_size_limit = 2097152,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'product-images';

-- Stage 1.3.3: allow the authorized shop admin to remove Storage objects.
--
-- Supabase Storage remove() requires SELECT and DELETE permissions on
-- storage.objects. The previous hardening removed the broad public SELECT
-- policy but did not add a narrowly scoped admin SELECT policy.
--
-- This migration does NOT grant anonymous listing access. It reuses the
-- existing shop-admin UUID used by the product/category and Storage policies.
-- Verify this UUID matches the actual shop owner's Auth user before applying.

begin;

drop policy if exists "admin inspect product images" on storage.objects;

create policy "admin inspect product images"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'product-images'
    and auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'::uuid
  );

commit;

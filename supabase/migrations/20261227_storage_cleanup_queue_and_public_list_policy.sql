-- Stage 1.3.2: durable Storage cleanup retries and public bucket list restriction.
-- Apply once to the production Supabase project before deploying the matching frontend.
-- This migration does not delete any Storage objects or product records.

begin;

-- Public buckets serve public object URLs without a broad SELECT policy on
-- storage.objects. Remove only this specifically named policy.
drop policy if exists "public read product images" on storage.objects;

create table if not exists public.storage_cleanup_queue (
  id uuid primary key default gen_random_uuid(),
  bucket_id text not null,
  object_path text not null,
  reason text not null default 'image cleanup',
  attempts integer not null default 0 check (attempts >= 0),
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint storage_cleanup_queue_bucket_path_unique unique (bucket_id, object_path),
  constraint storage_cleanup_queue_path_nonempty check (length(btrim(object_path)) > 0)
);

create index if not exists storage_cleanup_queue_created_at_idx
  on public.storage_cleanup_queue (created_at);

alter table public.storage_cleanup_queue enable row level security;

revoke all privileges on table public.storage_cleanup_queue from public, anon, authenticated;
grant select, insert, update, delete on table public.storage_cleanup_queue to authenticated;

drop policy if exists "admin manage storage cleanup queue" on public.storage_cleanup_queue;
create policy "admin manage storage cleanup queue"
  on public.storage_cleanup_queue
  for all
  to authenticated
  using (auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'::uuid)
  with check (auth.uid() = '6e860359-00f4-43c0-bcee-ce554eb1cb09'::uuid);

commit;

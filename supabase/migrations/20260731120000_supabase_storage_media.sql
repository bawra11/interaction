-- Replace Drive sync with direct Supabase Storage uploads (images only, 2 MB max).
-- Paths: members/{username}/{file} and bts/{file} in the public gallery bucket.

drop policy if exists "Owner or admin read drive folders" on public.member_drive_folders;
drop policy if exists "Admins manage drive folders" on public.member_drive_folders;
drop policy if exists "Owner or admin read media assets" on public.member_media_assets;
drop policy if exists "Admins manage media assets" on public.member_media_assets;
drop policy if exists "Owner or admin read sync jobs" on public.media_sync_jobs;
drop policy if exists "Admins manage sync jobs" on public.media_sync_jobs;

drop table if exists public.media_sync_jobs cascade;
drop table if exists public.member_media_assets cascade;
drop table if exists public.member_drive_folders cascade;

drop type if exists public.media_sync_job_status;
drop type if exists public.media_sync_trigger;
drop type if exists public.media_asset_status;

create type public.media_scope as enum ('members', 'bts');

create table public.member_media_assets (
  id uuid primary key default gen_random_uuid(),
  scope public.media_scope not null,
  member_id text references public.community_members(id) on delete cascade,
  storage_path text not null unique,
  public_url text not null,
  original_name text not null default '',
  mime_type text not null,
  byte_size integer not null check (byte_size > 0 and byte_size <= 2097152),
  gallery_item_id text references public.gallery_items(id) on delete set null,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint member_media_assets_members_need_member
    check (
      (scope = 'members' and member_id is not null)
      or (scope = 'bts' and member_id is null)
    ),
  constraint member_media_assets_image_mime check (
    mime_type in ('image/jpeg', 'image/png', 'image/webp', 'image/gif')
  )
);

create index member_media_assets_member_idx on public.member_media_assets (member_id);
create index member_media_assets_scope_idx on public.member_media_assets (scope);
create index member_media_assets_gallery_idx
  on public.member_media_assets (gallery_item_id)
  where gallery_item_id is not null;

alter table public.member_media_assets enable row level security;

create policy "Owner or admin read media assets" on public.member_media_assets
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.community_members m
      where m.id = member_id and m.user_id = auth.uid()
    )
  );

create policy "Admins manage media assets" on public.member_media_assets
  for all using (public.is_admin())
  with check (public.is_admin());

create policy "Owners insert own media assets" on public.member_media_assets
  for insert with check (
    scope = 'members'
    and exists (
      select 1 from public.community_members m
      where m.id = member_id and m.user_id = auth.uid()
    )
  );

-- Username helper for storage folder RLS
create or replace function public.current_member_username()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select username from public.community_members where user_id = auth.uid() limit 1;
$$;

revoke all on function public.current_member_username() from public;
grant execute on function public.current_member_username() to authenticated, anon, service_role;

-- Gallery bucket: 2 MB, images only
update storage.buckets
set
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
where id = 'gallery';

drop policy if exists "Public read gallery bucket" on storage.objects;
drop policy if exists "Admins write gallery bucket" on storage.objects;
drop policy if exists "Members upload own portfolio" on storage.objects;
drop policy if exists "Members update own portfolio" on storage.objects;
drop policy if exists "Members delete own portfolio" on storage.objects;
drop policy if exists "Admins manage gallery objects" on storage.objects;

create policy "Public read gallery bucket" on storage.objects
  for select using (bucket_id = 'gallery');

create policy "Members upload own portfolio" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'gallery'
    and (
      public.is_admin()
      or (
        (storage.foldername(name))[1] = 'members'
        and (storage.foldername(name))[2] = public.current_member_username()
      )
    )
  );

create policy "Members update own portfolio" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'gallery'
    and (
      public.is_admin()
      or (
        (storage.foldername(name))[1] = 'members'
        and (storage.foldername(name))[2] = public.current_member_username()
      )
    )
  );

create policy "Members delete own portfolio" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'gallery'
    and (
      public.is_admin()
      or (
        (storage.foldername(name))[1] = 'members'
        and (storage.foldername(name))[2] = public.current_member_username()
      )
    )
  );

create policy "Admins manage gallery objects" on storage.objects
  for all to authenticated
  using (bucket_id = 'gallery' and public.is_admin())
  with check (bucket_id = 'gallery' and public.is_admin());

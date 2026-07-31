-- Member Drive folders (private metadata), media asset mapping, and sync jobs.
-- Full-res originals live in Shared Drive; web derivatives use the public gallery bucket.

create type public.media_asset_status as enum (
  'pending',
  'ready',
  'unsupported',
  'missing',
  'error'
);

create type public.media_sync_job_status as enum (
  'queued',
  'running',
  'completed',
  'failed'
);

create type public.media_sync_trigger as enum (
  'applied',
  'registered',
  'paid',
  'confirmed',
  'reconcile',
  'manual'
);

create table public.member_drive_folders (
  member_id text primary key references public.community_members(id) on delete cascade,
  drive_folder_id text not null unique,
  drive_folder_name text not null,
  drive_folder_url text not null,
  user_id uuid references public.profiles(id) on delete set null,
  last_synced_at timestamptz,
  last_sync_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint member_drive_folders_name_nonempty check (length(trim(drive_folder_name)) > 0),
  constraint member_drive_folders_url_nonempty check (length(trim(drive_folder_url)) > 0)
);

create index member_drive_folders_user_idx on public.member_drive_folders (user_id);
create index member_drive_folders_stale_idx
  on public.member_drive_folders (last_synced_at nulls first);

create table public.member_media_assets (
  id uuid primary key default gen_random_uuid(),
  member_id text not null references public.community_members(id) on delete cascade,
  drive_folder_id text not null,
  drive_file_id text not null,
  original_name text not null default '',
  mime_type text,
  md5_checksum text,
  status public.media_asset_status not null default 'pending',
  derivative_path text,
  derivative_url text,
  gallery_item_id text references public.gallery_items(id) on delete set null,
  sync_error text,
  source_modified_at timestamptz,
  synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint member_media_assets_drive_file_unique unique (drive_file_id),
  constraint member_media_assets_member_file_unique unique (member_id, drive_file_id)
);

create index member_media_assets_member_idx
  on public.member_media_assets (member_id, status);
create index member_media_assets_gallery_idx
  on public.member_media_assets (gallery_item_id)
  where gallery_item_id is not null;

create table public.media_sync_jobs (
  id uuid primary key default gen_random_uuid(),
  member_id text not null references public.community_members(id) on delete cascade,
  trigger public.media_sync_trigger not null,
  status public.media_sync_job_status not null default 'queued',
  attempts integer not null default 0,
  max_attempts integer not null default 5,
  run_after timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- At most one active (queued/running) job per member.
create unique index media_sync_jobs_active_member_uidx
  on public.media_sync_jobs (member_id)
  where status in ('queued', 'running');

create index media_sync_jobs_claim_idx
  on public.media_sync_jobs (status, run_after, created_at);

alter table public.member_drive_folders enable row level security;
alter table public.member_media_assets enable row level security;
alter table public.media_sync_jobs enable row level security;

-- Folder writer URLs stay off public member reads.
create policy "Owner or admin read drive folders" on public.member_drive_folders
  for select using (
    public.is_admin()
    or user_id = auth.uid()
    or exists (
      select 1 from public.community_members m
      where m.id = member_id and m.user_id = auth.uid()
    )
  );
create policy "Admins manage drive folders" on public.member_drive_folders
  for all using (public.is_admin())
  with check (public.is_admin());

-- Asset rows for admin CMS; owners may see their own sync status.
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

create policy "Owner or admin read sync jobs" on public.media_sync_jobs
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.community_members m
      where m.id = member_id and m.user_id = auth.uid()
    )
  );
create policy "Admins manage sync jobs" on public.media_sync_jobs
  for all using (public.is_admin())
  with check (public.is_admin());

-- Service role bypasses RLS for provisioning and the cron worker.

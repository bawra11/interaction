-- IVAF baseline schema - full replace, not incremental.
-- Roles: member → distinguished → admin. Awards: AIVF, FIVF, MIVF, Hon.IVAF.
-- Re-running this drops and rebuilds every public object owned by the app.
-- auth.users and storage objects are preserved.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Teardown
-- ---------------------------------------------------------------------------
drop trigger if exists on_auth_user_created on auth.users;

drop policy if exists "Authenticated upload applications" on storage.objects;
drop policy if exists "Owners read application files" on storage.objects;
drop policy if exists "Public read gallery bucket" on storage.objects;
drop policy if exists "Admins write gallery bucket" on storage.objects;
drop policy if exists "Authenticated upload certificates" on storage.objects;
drop policy if exists "Owners read certificates" on storage.objects;

drop table if exists
  public.gallery_votes,
  public.gallery_items,
  public.application_images,
  public.distinction_applications,
  public.distinction_types,
  public.registrations,
  public.programs,
  public.member_testimonials,
  public.member_distinctions,
  public.community_members,
  public.profiles,
  public.faqs,
  public.about_items,
  public.site_settings
cascade;

-- Dropped by name: signatures reference enums that may not exist yet.
do $$
declare
  fn record;
begin
  for fn in
    select p.oid::regprocedure as signature
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in (
        'handle_new_user', 'role_rank', 'current_role', 'has_role', 'is_admin',
        'is_signed_in', 'current_member_id', 'sync_member_access_state',
        'trg_member_distinctions_sync', 'trg_community_members_user_link_sync',
        'protect_profile_role', 'protect_member_privileged_columns',
        'assign_member_username'
      )
  loop
    execute format('drop function if exists %s cascade', fn.signature);
  end loop;
end $$;

drop type if exists
  public.user_role,
  public.payment_status,
  public.application_status,
  public.registration_status,
  public.program_kind,
  public.event_category,
  public.gallery_section,
  public.member_kind,
  public.photo_vote_value,
  public.gallery_image_type
cascade;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.user_role as enum ('member', 'distinguished', 'admin');
create type public.member_kind as enum ('distinguished', 'member');
create type public.payment_status as enum ('pending', 'paid', 'failed', 'skipped', 'refunded');
create type public.application_status as enum ('draft', 'applied', 'processed', 'certified', 'rejected');
create type public.registration_status as enum ('pending', 'confirmed', 'cancelled');
create type public.program_kind as enum ('event', 'course', 'camp', 'session');
create type public.event_category as enum ('exhibition', 'other');
create type public.gallery_section as enum ('members', 'behind_the_scenes', 'portfolio', 'hero');
create type public.photo_vote_value as enum ('up', 'down');
create type public.gallery_image_type as enum ('wide', 'portrait', 'square');

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role public.user_role not null default 'member',
  phone text,
  avatar_url text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Community members
-- ---------------------------------------------------------------------------
create table public.community_members (
  id text primary key,
  username text not null unique,
  kind public.member_kind not null default 'member',
  full_name text not null,
  bio text not null default '',
  avatar_url text,
  location text,
  active boolean not null default true,
  sort_order integer not null default 0,
  user_id uuid unique references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint community_members_username_format check (
    username ~ '^[a-z0-9_]{3,30}$'
  )
);

create unique index community_members_username_unique_idx
  on public.community_members (lower(username));

-- ---------------------------------------------------------------------------
-- Distinction catalog + applications
-- ---------------------------------------------------------------------------
create table public.distinction_types (
  id text primary key,
  name text not null,
  slug text not null unique,
  description text not null default '',
  fee_usd numeric(10,2) not null default 0,
  reapply_fee_usd numeric(10,2) not null default 0,
  format text not null default '',
  certificate_url text not null default '',
  badge_url text not null default '',
  criteria jsonb not null default '[]'::jsonb,
  rewards jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.distinction_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  member_id text references public.community_members(id) on delete set null,
  distinction_type_id text not null references public.distinction_types(id),
  full_name text not null,
  email text not null,
  phone text not null default '',
  address text,
  bio text,
  certificate_name text,
  certificate_issuer text,
  certificate_year text,
  certificate_file_url text,
  status public.application_status not null default 'applied',
  payment_status public.payment_status not null default 'pending',
  /** Applicant HTTPS payment-slip image/share URL. */
  payment_slip_url text,
  /** Admin-only Google Drive archive URL entered before Mark as paid. */
  payment_archive_url text,
  payment_verified_at timestamptz,
  payment_verified_by uuid references public.profiles(id) on delete set null,
  locked_preview boolean not null default false,
  certified_at timestamptz,
  created_at timestamptz not null default now(),
  constraint distinction_payment_slip_https
    check (payment_slip_url is null or payment_slip_url ~ '^https://'),
  constraint distinction_payment_archive_drive
    check (
      payment_archive_url is null
      or payment_archive_url ~ '^https://(drive|docs)\.google\.com/'
    )
);

create index distinction_applications_user_idx on public.distinction_applications (user_id);
create index distinction_applications_member_idx on public.distinction_applications (member_id);
create index distinction_applications_status_idx on public.distinction_applications (status);
create index distinction_applications_payment_status_idx on public.distinction_applications (payment_status);
create index distinction_applications_email_idx on public.distinction_applications (lower(email));

create table public.application_images (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.distinction_applications(id) on delete cascade,
  image_url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint application_images_url_nonempty check (length(trim(image_url)) > 0)
);

create index application_images_application_idx
  on public.application_images (application_id, sort_order);

-- ---------------------------------------------------------------------------
-- Member awards + testimonials
-- ---------------------------------------------------------------------------
create table public.member_distinctions (
  id text primary key,
  member_id text not null references public.community_members(id) on delete cascade,
  distinction_type_id text references public.distinction_types(id),
  label text not null,
  sort_order integer not null default 0,
  awarded_application_id uuid references public.distinction_applications(id) on delete set null,
  awarded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint member_distinctions_label_nonempty check (length(trim(label)) > 0)
);

create unique index member_distinctions_member_type_uidx
  on public.member_distinctions (member_id, distinction_type_id)
  where distinction_type_id is not null;

create unique index member_distinctions_member_external_label_uidx
  on public.member_distinctions (member_id, lower(label))
  where distinction_type_id is null;

create index member_distinctions_member_idx
  on public.member_distinctions (member_id, sort_order);

create table public.member_testimonials (
  id text primary key,
  member_id text not null references public.community_members(id) on delete cascade,
  from_member_id text not null references public.community_members(id) on delete cascade,
  quote text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint member_testimonials_quote_nonempty check (length(trim(quote)) > 0)
);

create index member_testimonials_member_idx
  on public.member_testimonials (member_id, sort_order);

create index member_testimonials_from_idx
  on public.member_testimonials (from_member_id);

-- ---------------------------------------------------------------------------
-- Programs + registrations
-- ---------------------------------------------------------------------------
create table public.programs (
  id text primary key,
  kind public.program_kind not null,
  event_category public.event_category,
  title text not null,
  slug text not null,
  description text not null default '',
  image_url text not null default '',
  level text,
  location text,
  starts_at timestamptz,
  ends_at timestamptz,
  price_inr integer not null default 0,
  features jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint programs_slug_kind_unique unique (kind, slug),
  constraint programs_event_category_chk check (
    (kind = 'event' and event_category is not null) or
    (kind <> 'event' and event_category is null)
  )
);

create table public.registrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  member_id text references public.community_members(id) on delete set null,
  program_id text not null references public.programs(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text not null default '',
  notes text,
  status public.registration_status not null default 'pending',
  payment_status public.payment_status not null default 'pending',
  /** Applicant HTTPS payment-slip image/share URL. */
  payment_slip_url text,
  /** Admin-only Google Drive archive URL entered before Mark as paid. */
  payment_archive_url text,
  payment_verified_at timestamptz,
  payment_verified_by uuid references public.profiles(id) on delete set null,
  amount_inr integer not null default 0,
  created_at timestamptz not null default now(),
  constraint registration_payment_slip_https
    check (payment_slip_url is null or payment_slip_url ~ '^https://'),
  constraint registration_payment_archive_drive
    check (
      payment_archive_url is null
      or payment_archive_url ~ '^https://(drive|docs)\.google\.com/'
    )
);

create index registrations_user_idx on public.registrations (user_id);
create index registrations_member_idx on public.registrations (member_id);
create index registrations_program_idx on public.registrations (program_id);
create index registrations_payment_status_idx on public.registrations (payment_status);

-- ---------------------------------------------------------------------------
-- Gallery + votes
-- ---------------------------------------------------------------------------
create table public.gallery_items (
  id text primary key,
  section public.gallery_section not null,
  title text not null,
  author text not null default '',
  image_url text not null,
  type public.gallery_image_type not null default 'wide',
  published boolean not null default true,
  sort_order integer not null default 0,
  caption text,
  member_id text references public.community_members(id) on delete set null,
  created_at timestamptz not null default now()
);

create index gallery_items_section_idx on public.gallery_items (section);
create index gallery_items_member_idx on public.gallery_items (member_id);

create table public.gallery_votes (
  photo_id text not null references public.gallery_items(id) on delete cascade,
  member_id text not null references public.community_members(id) on delete cascade,
  value public.photo_vote_value not null,
  created_at timestamptz not null default now(),
  primary key (photo_id, member_id)
);

-- ---------------------------------------------------------------------------
-- FAQs, About, Site
-- ---------------------------------------------------------------------------
create table public.faqs (
  id text primary key,
  question text not null,
  answer text not null default '',
  sort_order integer not null default 0
);

create table public.about_items (
  id text primary key,
  title text not null,
  body text not null default '',
  sort_order integer not null default 0
);

create table public.site_settings (
  id text primary key default 'main',
  name text not null default '',
  short_name text not null default '',
  email text not null default '',
  phone text not null default '',
  address text not null default '',
  instagram text not null default '',
  facebook text not null default '',
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- ACL helpers
-- ---------------------------------------------------------------------------
create function public.role_rank(r public.user_role)
returns integer
language sql
immutable
set search_path = public
as $$
  select case r
    when 'admin' then 3
    when 'distinguished' then 2
    when 'member' then 1
    else 0
  end;
$$;

create function public.current_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create function public.has_role(required public.user_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.role_rank(public.current_role()), 0) >= public.role_rank(required);
$$;

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_role('admin');
$$;

create function public.current_member_id()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select id from public.community_members where user_id = auth.uid() limit 1;
$$;

-- ---------------------------------------------------------------------------
-- Role/kind synchronization
-- ---------------------------------------------------------------------------
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'member'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create function public.sync_member_access_state(p_member_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  award_count integer;
  linked_user uuid;
  next_kind public.member_kind;
begin
  -- Only canonical (typed) awards elevate kind/role.
  select count(*) into award_count
  from public.member_distinctions
  where member_id = p_member_id
    and distinction_type_id is not null;

  next_kind := case when award_count > 0 then 'distinguished'::public.member_kind
                    else 'member'::public.member_kind end;

  update public.community_members
  set kind = next_kind,
      updated_at = now()
  where id = p_member_id
    and kind is distinct from next_kind;

  select user_id into linked_user
  from public.community_members
  where id = p_member_id;

  if linked_user is not null then
    update public.profiles
    set role = case
      when award_count > 0 then 'distinguished'::public.user_role
      else 'member'::public.user_role
    end
    where id = linked_user
      and role <> 'admin';
  end if;
end;
$$;

create function public.trg_member_distinctions_sync()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    perform public.sync_member_access_state(old.member_id);
    return old;
  end if;
  perform public.sync_member_access_state(new.member_id);
  return new;
end;
$$;

create trigger member_distinctions_sync
  after insert or update or delete on public.member_distinctions
  for each row execute procedure public.trg_member_distinctions_sync();

create function public.trg_community_members_user_link_sync()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.user_id is distinct from old.user_id then
    perform public.sync_member_access_state(new.id);
  end if;
  return new;
end;
$$;

create trigger community_members_user_link_sync
  after update of user_id on public.community_members
  for each row execute procedure public.trg_community_members_user_link_sync();

-- ---------------------------------------------------------------------------
-- Privilege guards
-- ---------------------------------------------------------------------------
create function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() and new.role is distinct from old.role then
    raise exception 'Only admins can change roles';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_role
  before update on public.profiles
  for each row execute procedure public.protect_profile_role();

create function public.protect_member_privileged_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() then
    return new;
  end if;
  if new.kind is distinct from old.kind
     or new.active is distinct from old.active
     or new.user_id is distinct from old.user_id
     or new.sort_order is distinct from old.sort_order
     or new.avatar_url is distinct from old.avatar_url then
    raise exception 'Only admins can change privileged member fields';
  end if;
  return new;
end;
$$;

create trigger community_members_protect_privileged
  before update on public.community_members
  for each row execute procedure public.protect_member_privileged_columns();

-- Trigger bodies must not be reachable through the PostgREST rpc surface.
-- The ACL predicates stay callable: RLS evaluates them as the requesting role.
revoke execute on function
  public.handle_new_user(),
  public.sync_member_access_state(text),
  public.trg_member_distinctions_sync(),
  public.trg_community_members_user_link_sync(),
  public.protect_profile_role(),
  public.protect_member_privileged_columns()
from anon, authenticated;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.community_members enable row level security;
alter table public.member_distinctions enable row level security;
alter table public.member_testimonials enable row level security;
alter table public.distinction_types enable row level security;
alter table public.distinction_applications enable row level security;
alter table public.application_images enable row level security;
alter table public.programs enable row level security;
alter table public.registrations enable row level security;
alter table public.gallery_items enable row level security;
alter table public.gallery_votes enable row level security;
alter table public.faqs enable row level security;
alter table public.about_items enable row level security;
alter table public.site_settings enable row level security;

create policy "Self or admin read profiles" on public.profiles
  for select using (auth.uid() = id or public.is_admin());
create policy "Users update own safe profile fields" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id);
create policy "Admins manage profiles" on public.profiles
  for all using (public.is_admin())
  with check (public.is_admin());

create policy "Public read active members" on public.community_members
  for select using (
    active = true
    or public.is_admin()
    or user_id = auth.uid()
  );
create policy "Owners update own member profile" on public.community_members
  for update using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
create policy "Admins manage members" on public.community_members
  for all using (public.is_admin())
  with check (public.is_admin());

create policy "Public read member distinctions" on public.member_distinctions
  for select using (
    exists (
      select 1 from public.community_members m
      where m.id = member_id and (m.active or public.is_admin() or m.user_id = auth.uid())
    )
  );
create policy "Admins manage member distinctions" on public.member_distinctions
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read member testimonials" on public.member_testimonials
  for select using (
    exists (
      select 1 from public.community_members m
      where m.id = member_id and (m.active or public.is_admin() or m.user_id = auth.uid())
    )
  );
create policy "Admins manage member testimonials" on public.member_testimonials
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read active distinction types" on public.distinction_types
  for select using (active = true or public.is_admin());
create policy "Admins manage distinction types" on public.distinction_types
  for all using (public.is_admin())
  with check (public.is_admin());

create policy "Read applications" on public.distinction_applications
  for select using (
    status = 'certified'
    or auth.uid() = user_id
    or public.is_admin()
    or member_id = public.current_member_id()
  );
create policy "Anyone insert applications" on public.distinction_applications
  for insert with check (true);
create policy "Owners update own applications" on public.distinction_applications
  for update using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());
create policy "Admins manage applications" on public.distinction_applications
  for all using (public.is_admin())
  with check (public.is_admin());

create policy "Read application images" on public.application_images
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.distinction_applications a
      where a.id = application_id
        and (
          a.user_id = auth.uid()
          or a.member_id = public.current_member_id()
          or a.status = 'certified'
        )
    )
  );
create policy "Owners insert application images" on public.application_images
  for insert with check (
    public.is_admin()
    or exists (
      select 1 from public.distinction_applications a
      where a.id = application_id and a.user_id = auth.uid()
    )
  );
create policy "Admins manage application images" on public.application_images
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read active programs" on public.programs
  for select using (active = true or public.is_admin());
create policy "Admins manage programs" on public.programs
  for all using (public.is_admin())
  with check (public.is_admin());

create policy "Owners read registrations" on public.registrations
  for select using (
    auth.uid() = user_id
    or public.is_admin()
    or member_id = public.current_member_id()
  );
create policy "Anyone insert registrations" on public.registrations
  for insert with check (true);
create policy "Admins manage registrations" on public.registrations
  for all using (public.is_admin())
  with check (public.is_admin());

create policy "Public read published gallery" on public.gallery_items
  for select using (published = true or public.is_admin());
create policy "Admins manage gallery" on public.gallery_items
  for all using (public.is_admin())
  with check (public.is_admin());

create policy "Public read votes" on public.gallery_votes
  for select using (true);
create policy "Linked member upsert votes" on public.gallery_votes
  for insert with check (member_id = public.current_member_id());
create policy "Linked member update votes" on public.gallery_votes
  for update using (member_id = public.current_member_id())
  with check (member_id = public.current_member_id());
create policy "Linked member delete votes" on public.gallery_votes
  for delete using (member_id = public.current_member_id());
create policy "Admins manage votes" on public.gallery_votes
  for all using (public.is_admin())
  with check (public.is_admin());

create policy "Public read faqs" on public.faqs for select using (true);
create policy "Admins manage faqs" on public.faqs
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read about" on public.about_items for select using (true);
create policy "Admins manage about" on public.about_items
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read site" on public.site_settings for select using (true);
create policy "Admins manage site" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Storage buckets
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public) values
  ('applications', 'applications', false),
  ('gallery', 'gallery', true),
  ('certificates', 'certificates', false)
on conflict (id) do nothing;

create policy "Authenticated upload applications" on storage.objects
  for insert with check (bucket_id = 'applications' and auth.role() = 'authenticated');
create policy "Owners read application files" on storage.objects
  for select using (
    bucket_id = 'applications'
    and (auth.uid()::text = (storage.foldername(name))[1] or public.is_admin())
  );
create policy "Public read gallery bucket" on storage.objects
  for select using (bucket_id = 'gallery');
create policy "Admins write gallery bucket" on storage.objects
  for all using (bucket_id = 'gallery' and public.is_admin());
create policy "Authenticated upload certificates" on storage.objects
  for insert with check (bucket_id = 'certificates' and auth.role() = 'authenticated');
create policy "Owners read certificates" on storage.objects
  for select using (
    bucket_id = 'certificates'
    and (auth.uid()::text = (storage.foldername(name))[1] or public.is_admin())
  );

-- ---------------------------------------------------------------------------
-- Backfill profiles for pre-existing auth users
-- ---------------------------------------------------------------------------
insert into public.profiles (id, email, full_name, role)
select
  u.id,
  u.email,
  coalesce(u.raw_user_meta_data->>'full_name', split_part(u.email, '@', 1)),
  'member'
from auth.users u
where u.email is not null
on conflict (id) do nothing;

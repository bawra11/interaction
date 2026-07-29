-- IVAF Supabase schema
-- Roles: admin, member, certified

create extension if not exists "pgcrypto";

create type public.user_role as enum ('admin', 'member', 'certified');
create type public.payment_status as enum ('pending', 'paid', 'failed', 'skipped', 'refunded');
create type public.application_status as enum ('draft', 'submitted', 'paid', 'under_review', 'verified', 'rejected');
create type public.registration_status as enum ('pending', 'confirmed', 'cancelled');
create type public.program_kind as enum ('event', 'course', 'camp', 'session');
create type public.event_category as enum ('exhibition', 'other');
create type public.gallery_section as enum ('members', 'behind_the_scenes', 'portfolio', 'hero');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role public.user_role not null default 'member',
  phone text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.distinction_types (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  fee_usd numeric(10,2) not null default 0,
  criteria jsonb not null default '[]'::jsonb,
  rewards jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.distinction_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  distinction_type_id uuid not null references public.distinction_types(id),
  full_name text not null,
  email text not null,
  phone text not null,
  address text,
  bio text,
  certificate_name text,
  certificate_issuer text,
  certificate_year text,
  certificate_file_url text,
  image_urls jsonb not null default '[]'::jsonb,
  status public.application_status not null default 'submitted',
  payment_status public.payment_status not null default 'pending',
  stripe_session_id text,
  locked_preview boolean not null default false,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.programs (
  id uuid primary key default gen_random_uuid(),
  kind public.program_kind not null,
  event_category public.event_category,
  title text not null,
  slug text not null unique,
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
  constraint programs_event_category_chk check (
    (kind = 'event' and event_category is not null) or
    (kind <> 'event' and event_category is null)
  )
);

create table public.registrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  program_id uuid not null references public.programs(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text not null,
  notes text,
  status public.registration_status not null default 'pending',
  payment_status public.payment_status not null default 'pending',
  razorpay_order_id text,
  razorpay_payment_id text,
  amount_inr integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  section public.gallery_section not null,
  title text not null,
  author text not null default '',
  image_url text not null,
  type text not null default 'wide',
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.site_content (
  key text primary key,
  title text not null default '',
  body text not null default '',
  meta jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Auth trigger: create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce((new.raw_user_meta_data->>'role')::public.user_role, 'member')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Helpers
create or replace function public.current_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- RLS
alter table public.profiles enable row level security;
alter table public.distinction_types enable row level security;
alter table public.distinction_applications enable row level security;
alter table public.programs enable row level security;
alter table public.registrations enable row level security;
alter table public.gallery_items enable row level security;
alter table public.site_content enable row level security;

-- Profiles
create policy "Public read profiles" on public.profiles for select using (true);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Admins manage profiles" on public.profiles for all using (public.is_admin());

-- Distinction types
create policy "Public read active distinction types" on public.distinction_types
  for select using (active = true or public.is_admin());
create policy "Admins manage distinction types" on public.distinction_types
  for all using (public.is_admin());

-- Applications
create policy "Public read verified applications" on public.distinction_applications
  for select using (status = 'verified' or auth.uid() = user_id or public.is_admin());
create policy "Authenticated insert applications" on public.distinction_applications
  for insert with check (auth.uid() = user_id or auth.uid() is not null or true);
create policy "Owners update own applications" on public.distinction_applications
  for update using (auth.uid() = user_id or public.is_admin());
create policy "Admins manage applications" on public.distinction_applications
  for all using (public.is_admin());

-- Programs
create policy "Public read active programs" on public.programs
  for select using (active = true or public.is_admin());
create policy "Admins manage programs" on public.programs
  for all using (public.is_admin());

-- Registrations
create policy "Owners read registrations" on public.registrations
  for select using (auth.uid() = user_id or public.is_admin());
create policy "Insert registrations" on public.registrations
  for insert with check (true);
create policy "Admins manage registrations" on public.registrations
  for all using (public.is_admin());

-- Gallery
create policy "Public read published gallery" on public.gallery_items
  for select using (published = true or public.is_admin());
create policy "Admins manage gallery" on public.gallery_items
  for all using (public.is_admin());

-- Site content
create policy "Public read site content" on public.site_content for select using (true);
create policy "Admins manage site content" on public.site_content for all using (public.is_admin());

-- Storage buckets (run in dashboard or via API): applications, gallery, certificates
insert into storage.buckets (id, name, public) values
  ('applications', 'applications', false),
  ('gallery', 'gallery', true),
  ('certificates', 'certificates', false)
on conflict (id) do nothing;

create policy "Authenticated upload applications" on storage.objects
  for insert with check (bucket_id = 'applications' and auth.role() = 'authenticated');
create policy "Owners read application files" on storage.objects
  for select using (bucket_id = 'applications' and (auth.uid()::text = (storage.foldername(name))[1] or public.is_admin()));
create policy "Public read gallery bucket" on storage.objects
  for select using (bucket_id = 'gallery');
create policy "Admins write gallery bucket" on storage.objects
  for all using (bucket_id = 'gallery' and public.is_admin());

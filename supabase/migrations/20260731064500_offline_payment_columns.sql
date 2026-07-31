-- Align DBs created from an older baseline that lacked offline-payment columns.

alter table public.distinction_applications
  add column if not exists payment_slip_url text,
  add column if not exists payment_archive_url text,
  add column if not exists payment_verified_at timestamptz,
  add column if not exists payment_verified_by uuid references public.profiles(id) on delete set null;

alter table public.registrations
  add column if not exists payment_slip_url text,
  add column if not exists payment_archive_url text,
  add column if not exists payment_verified_at timestamptz,
  add column if not exists payment_verified_by uuid references public.profiles(id) on delete set null;

do $$ begin
  alter table public.distinction_applications
    add constraint distinction_payment_slip_https
    check (payment_slip_url is null or payment_slip_url ~ '^https://');
exception when duplicate_object then null;
end $$;

do $$ begin
  alter table public.distinction_applications
    add constraint distinction_payment_archive_drive
    check (
      payment_archive_url is null
      or payment_archive_url ~ '^https://(drive|docs)\.google\.com/'
    );
exception when duplicate_object then null;
end $$;

do $$ begin
  alter table public.registrations
    add constraint registration_payment_slip_https
    check (payment_slip_url is null or payment_slip_url ~ '^https://');
exception when duplicate_object then null;
end $$;

do $$ begin
  alter table public.registrations
    add constraint registration_payment_archive_drive
    check (
      payment_archive_url is null
      or payment_archive_url ~ '^https://(drive|docs)\.google\.com/'
    );
exception when duplicate_object then null;
end $$;

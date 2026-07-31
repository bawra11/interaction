-- Align DB with Supabase Storage payment slips (no Google Drive archive).
-- payment_archive_url may store the same HTTPS slip URL the admin reviewed.

alter table public.distinction_applications
  drop constraint if exists distinction_payment_archive_drive;

alter table public.registrations
  drop constraint if exists registration_payment_archive_drive;

alter table public.distinction_applications
  add constraint distinction_payment_archive_https
  check (
    payment_archive_url is null
    or payment_archive_url ~ '^https://'
  );

alter table public.registrations
  add constraint registration_payment_archive_https
  check (
    payment_archive_url is null
    or payment_archive_url ~ '^https://'
  );

-- Portfolio testimonials: owner/admin can hide; new submissions show by default.

alter table public.member_testimonials
  add column if not exists visible boolean not null default true;

alter table public.member_testimonials
  alter column visible set default true;

-- One quote per author → portfolio pair (authors can update their own quote).
create unique index if not exists member_testimonials_member_from_uidx
  on public.member_testimonials (member_id, from_member_id);

comment on column public.member_testimonials.visible is
  'When true, shown on the public member portfolio. New peer submissions default to shown; owner/admin may hide.';

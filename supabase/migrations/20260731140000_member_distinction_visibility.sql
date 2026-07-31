-- Award mapping stays on Applications; Members can only show/hide badges in the public UI.
alter table public.member_distinctions
  add column if not exists visible boolean not null default true;

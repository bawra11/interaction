-- Photo display placements: where a gallery item may appear on the public site.
-- Empty array = admin-only (draft). published is kept in sync as placements <> '{}'.

alter table public.gallery_items
  add column if not exists placements text[] not null default '{}';

alter table public.gallery_items
  drop constraint if exists gallery_items_placements_valid;

alter table public.gallery_items
  add constraint gallery_items_placements_valid
  check (
    placements <@ array[
      'profile',
      'gallery',
      'behind_the_scenes',
      'hero'
    ]::text[]
  );

-- Backfill from current published flag to preserve live behavior.
update public.gallery_items
set placements = case
  when published
    and section in ('portfolio', 'members')
    then array['profile', 'gallery', 'hero']::text[]
  when published
    and section = 'behind_the_scenes'
    then array['behind_the_scenes', 'hero']::text[]
  when published
    and section = 'hero'
    then array['hero']::text[]
  else '{}'::text[]
end
where placements = '{}'::text[] or cardinality(placements) = 0;

-- Keep published derived from placements for any future rows that only set placements.
update public.gallery_items
set published = (cardinality(placements) > 0)
where published is distinct from (cardinality(placements) > 0);

create or replace function public.gallery_items_sync_published_from_placements()
returns trigger
language plpgsql
as $$
begin
  new.published := coalesce(cardinality(new.placements), 0) > 0;
  return new;
end;
$$;

drop trigger if exists trg_gallery_items_sync_published on public.gallery_items;
create trigger trg_gallery_items_sync_published
  before insert or update of placements
  on public.gallery_items
  for each row
  execute function public.gallery_items_sync_published_from_placements();

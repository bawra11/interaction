-- Members may upload and update own photos, but cannot delete once uploaded.
-- Only admins may delete gallery_items.

drop policy if exists "Owners delete own gallery items" on public.gallery_items;
create policy "Admins delete gallery items"
  on public.gallery_items
  for delete
  using (public.is_admin());

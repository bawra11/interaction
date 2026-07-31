-- Members need to see their own unpublished portfolio drafts after upload.
create policy "Owners read own gallery items"
on public.gallery_items
for select
using (
  public.is_admin()
  or published = true
  or exists (
    select 1 from public.community_members m
    where m.id = member_id and m.user_id = auth.uid()
  )
);

-- Close open anon inserts; guest apply/register stays on service-role API only.
-- Align owner update/read policies; allow members to insert own gallery drafts.

-- Applications: authenticated owner or admin insert (no anon open insert)
drop policy if exists "Anyone insert applications" on public.distinction_applications;
create policy "Owners or admins insert applications"
  on public.distinction_applications
  for insert
  with check (auth.uid() = user_id or public.is_admin());

-- Owners may update via linked member as well as user_id
drop policy if exists "Owners update own applications" on public.distinction_applications;
create policy "Owners update own applications"
  on public.distinction_applications
  for update
  using (
    auth.uid() = user_id
    or member_id = public.current_member_id()
    or public.is_admin()
  )
  with check (
    auth.uid() = user_id
    or member_id = public.current_member_id()
    or public.is_admin()
  );

-- Application images: owners can replace their own rows
drop policy if exists "Owners manage own application images" on public.application_images;
create policy "Owners manage own application images"
  on public.application_images
  for all
  using (
    public.is_admin()
    or exists (
      select 1 from public.distinction_applications a
      where a.id = application_id
        and (
          a.user_id = auth.uid()
          or a.member_id = public.current_member_id()
        )
    )
  )
  with check (
    public.is_admin()
    or exists (
      select 1 from public.distinction_applications a
      where a.id = application_id
        and (
          a.user_id = auth.uid()
          or a.member_id = public.current_member_id()
        )
    )
  );

-- Registrations: authenticated owner or admin insert
drop policy if exists "Anyone insert registrations" on public.registrations;
create policy "Owners or admins insert registrations"
  on public.registrations
  for insert
  with check (auth.uid() = user_id or public.is_admin());

-- Gallery: members insert/update/delete their own portfolio rows (drafts OK)
drop policy if exists "Owners insert own gallery items" on public.gallery_items;
create policy "Owners insert own gallery items"
  on public.gallery_items
  for insert
  with check (
    public.is_admin()
    or (
      member_id is not null
      and exists (
        select 1 from public.community_members m
        where m.id = member_id and m.user_id = auth.uid()
      )
    )
  );

drop policy if exists "Owners update own gallery items" on public.gallery_items;
create policy "Owners update own gallery items"
  on public.gallery_items
  for update
  using (
    public.is_admin()
    or exists (
      select 1 from public.community_members m
      where m.id = member_id and m.user_id = auth.uid()
    )
  )
  with check (
    public.is_admin()
    or exists (
      select 1 from public.community_members m
      where m.id = member_id and m.user_id = auth.uid()
    )
  );

drop policy if exists "Owners delete own gallery items" on public.gallery_items;
create policy "Owners delete own gallery items"
  on public.gallery_items
  for delete
  using (
    public.is_admin()
    or exists (
      select 1 from public.community_members m
      where m.id = member_id and m.user_id = auth.uid()
    )
  );

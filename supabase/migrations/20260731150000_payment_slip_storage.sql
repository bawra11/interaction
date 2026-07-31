-- Payment slips: authenticated users may upload under payments/ (≤500 KB enforced in app).
-- Guests use signed upload URLs from the API (service role).

create policy "Authenticated upload payment slips"
  on storage.objects
  for insert
  with check (
    bucket_id = 'gallery'
    and (storage.foldername(name))[1] = 'payments'
    and auth.role() = 'authenticated'
  );

create policy "Authenticated update own payment slips"
  on storage.objects
  for update
  using (
    bucket_id = 'gallery'
    and (storage.foldername(name))[1] = 'payments'
    and auth.role() = 'authenticated'
  )
  with check (
    bucket_id = 'gallery'
    and (storage.foldername(name))[1] = 'payments'
    and auth.role() = 'authenticated'
  );

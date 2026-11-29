-- Borrow Buddy: storage bucket for item photos (US-05)
-- Files are stored as <user id>/<file name>.

insert into storage.buckets (id, name, public)
values ('item-photos', 'item-photos', true);

create policy "Item photos are publicly readable"
  on storage.objects for select
  using (bucket_id = 'item-photos');

create policy "Users can upload photos to their own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'item-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can delete their own photos"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'item-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

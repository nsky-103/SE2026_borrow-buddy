-- Sprint 1: accounts and items (US-01, US-05, US-06 RLS, US-08, US-11).
set client_min_messages = notice;

-- US-01 AC4: a profile with the display name is created on sign-up.
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'lena@example.com', '{"display_name":"Lena"}'),
  ('00000000-0000-0000-0000-00000000000b', 'ben@example.com',  '{"display_name":"Ben"}');
select test.ok((select display_name from public.profiles where id = '00000000-0000-0000-0000-00000000000a') = 'Lena',
  'US-01 profile created with display name (TC-01-4)');

-- US-05: a logged-in user can list an item as themselves...
call test.login('00000000-0000-0000-0000-00000000000a');
insert into public.items (id, owner_id, title, description, category_id)
  values ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', 'Drill', '18V', 1);
select test.ok(found, 'US-05 owner can insert item (TC-05-1)') from (select exists(select 1 from public.items) as found) x;

-- ...but not on behalf of someone else, and the title length is enforced.
select test.throws($$insert into public.items (owner_id, title, description, category_id)
  values ('00000000-0000-0000-0000-00000000000b', 'Fake', 'x', 1)$$, '42501', 'US-05 cannot list item for another user');
select test.throws($$insert into public.items (owner_id, title, description, category_id)
  values ('00000000-0000-0000-0000-00000000000a', '', 'x', 1)$$, '23514', 'US-05 empty title rejected');

-- US-05: photos only into your own folder.
insert into storage.objects (bucket_id, name) values ('item-photos', '00000000-0000-0000-0000-00000000000a/p.png');
select test.throws($$insert into storage.objects (bucket_id, name)
  values ('item-photos', '00000000-0000-0000-0000-00000000000b/p.png')$$, '42501', 'US-05 cannot upload to another user''s folder');
call test.logout();

-- US-08 / US-11: anyone (even signed out) can browse items and see the lender name.
set role anon;
select test.ok((select count(*) from public.items) = 1, 'US-08 anonymous visitor sees items (TC-08-1)');
select test.ok((select p.display_name from public.items i join public.profiles p on p.id = i.owner_id) = 'Lena',
  'US-11 lender name visible (TC-11-1)');
select test.throws($$insert into public.items (owner_id, title, description, category_id)
  values ('00000000-0000-0000-0000-00000000000a', 'x', 'x', 1)$$, '42501', 'US-05 signed-out visitor cannot list');
reset role;

-- US-06 AC3: a non-owner cannot change or delete the item (RLS hides it from update/delete).
call test.login('00000000-0000-0000-0000-00000000000b');
update public.items set title = 'Hacked' where id = '10000000-0000-0000-0000-000000000001';
delete from public.items where id = '10000000-0000-0000-0000-000000000001';
call test.logout();
select test.ok((select title from public.items where id = '10000000-0000-0000-0000-000000000001') = 'Drill',
  'US-06 non-owner cannot edit or delete (TC-06-3)');

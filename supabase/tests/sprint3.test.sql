-- Sprint 3: returns, profile, item management (US-17, US-03, US-06, US-07).
set client_min_messages = notice;

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'lena@example.com', '{"display_name":"Lena"}'),
  ('00000000-0000-0000-0000-00000000000b', 'ben@example.com',  '{"display_name":"Ben"}');
insert into public.items (id, owner_id, title, description, category_id) values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', 'Drill', '18V', 1);
insert into public.borrow_requests (id, item_id, borrower_id, start_date, end_date, status) values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000b', '2026-05-10', '2026-05-12', 'approved'),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000b', '2026-06-10', '2026-06-12', 'pending');

-- US-17: only the lender marks an approved loan as returned.
call test.login('00000000-0000-0000-0000-00000000000b');
select test.throws($$update public.borrow_requests set status = 'returned' where id = '20000000-0000-0000-0000-000000000001'$$,
  '23514', 'US-17 borrower cannot mark as returned (TC-17-3)');
call test.logout();
call test.login('00000000-0000-0000-0000-00000000000a');
select test.throws($$update public.borrow_requests set status = 'returned' where id = '20000000-0000-0000-0000-000000000002'$$,
  '23514', 'US-17 a pending request cannot be marked as returned (TC-17-2)');
update public.borrow_requests set status = 'returned' where id = '20000000-0000-0000-0000-000000000001';
select test.ok((select status from public.borrow_requests where id = '20000000-0000-0000-0000-000000000001') = 'returned',
  'US-17 lender marks approved loan as returned (TC-17-1)');
-- After the return the same dates can be lent again.
call test.logout();
call test.login('00000000-0000-0000-0000-00000000000b');
insert into public.borrow_requests (id, item_id, borrower_id, start_date, end_date) values
  ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000b', '2026-05-10', '2026-05-12');
call test.logout();
call test.login('00000000-0000-0000-0000-00000000000a');
update public.borrow_requests set status = 'approved' where id = '20000000-0000-0000-0000-000000000003';
select test.ok((select status from public.borrow_requests where id = '20000000-0000-0000-0000-000000000003') = 'approved',
  'US-17 returned loan no longer blocks the dates');
call test.logout();

-- US-03: users can edit only their own profile.
call test.login('00000000-0000-0000-0000-00000000000b');
update public.profiles set display_name = 'Benjamin', area = 'Puijo' where id = '00000000-0000-0000-0000-00000000000b';
update public.profiles set display_name = 'Hacked' where id = '00000000-0000-0000-0000-00000000000a';
call test.logout();
select test.ok((select display_name from public.profiles where id = '00000000-0000-0000-0000-00000000000b') = 'Benjamin',
  'US-03 user edits own profile (TC-03-1)');
select test.ok((select display_name from public.profiles where id = '00000000-0000-0000-0000-00000000000a') = 'Lena',
  'US-03 user cannot edit someone else''s profile (TC-03-3)');

-- US-06: the owner can edit and delete; deleting removes the item's requests too.
call test.login('00000000-0000-0000-0000-00000000000a');
update public.items set title = 'Cordless drill' where id = '10000000-0000-0000-0000-000000000001';
select test.ok((select title from public.items where id = '10000000-0000-0000-0000-000000000001') = 'Cordless drill',
  'US-06 owner edits item (TC-06-1)');
delete from public.items where id = '10000000-0000-0000-0000-000000000001';
call test.logout();
select test.ok(not exists (select 1 from public.items where id = '10000000-0000-0000-0000-000000000001'),
  'US-06 owner deletes item (TC-06-2)');
select test.ok(not exists (select 1 from public.borrow_requests where item_id = '10000000-0000-0000-0000-000000000001'),
  'US-06 requests of a deleted item are removed');

-- US-07: an unavailable item cannot be requested; available again -> it can.
insert into public.items (id, owner_id, title, description, category_id) values
  ('10000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-00000000000a', 'Ladder', '3m', 1);
call test.login('00000000-0000-0000-0000-00000000000a');
update public.items set is_available = false where id = '10000000-0000-0000-0000-000000000009';
call test.logout();
call test.login('00000000-0000-0000-0000-00000000000b');
select test.throws($$insert into public.borrow_requests (item_id, borrower_id, start_date, end_date) values
  ('10000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-00000000000b', '2026-07-01', '2026-07-02')$$,
  '23514', 'US-07 unavailable item cannot be requested (TC-07-1)');
call test.logout();
call test.login('00000000-0000-0000-0000-00000000000a');
update public.items set is_available = true where id = '10000000-0000-0000-0000-000000000009';
call test.logout();
call test.login('00000000-0000-0000-0000-00000000000b');
insert into public.borrow_requests (item_id, borrower_id, start_date, end_date) values
  ('10000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-00000000000b', '2026-07-01', '2026-07-02');
select test.ok(true, 'US-07 item can be requested again when available (TC-07-2)');
call test.logout();

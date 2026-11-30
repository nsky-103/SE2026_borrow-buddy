-- Sprint 2: borrow requests (US-12 to US-16).
set client_min_messages = notice;

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'lena@example.com', '{"display_name":"Lena"}'),
  ('00000000-0000-0000-0000-00000000000b', 'ben@example.com',  '{"display_name":"Ben"}'),
  ('00000000-0000-0000-0000-00000000000c', 'cleo@example.com', '{"display_name":"Cleo"}');
insert into public.items (id, owner_id, title, description, category_id, is_available) values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', 'Drill', '18V', 1, true),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-00000000000a', 'Tent', '2p', 4, false);

-- US-12: Ben requests Lena's drill.
call test.login('00000000-0000-0000-0000-00000000000b');
insert into public.borrow_requests (id, item_id, borrower_id, start_date, end_date) values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000b', '2026-05-10', '2026-05-12');
select test.ok((select status from public.borrow_requests where id = '20000000-0000-0000-0000-000000000001') = 'pending',
  'US-12 request created as pending (TC-12-1)');
select test.throws($$insert into public.borrow_requests (item_id, borrower_id, start_date, end_date) values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000b', '2026-05-12', '2026-05-12')$$,
  '23514', 'US-12 end date must be after start date (TC-12-2)');
select test.throws($$insert into public.borrow_requests (item_id, borrower_id, start_date, end_date) values
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-00000000000b', '2026-05-10', '2026-05-12')$$,
  '23514', 'US-12 cannot request an unavailable item (TC-12-3)');
select test.throws($$insert into public.borrow_requests (item_id, borrower_id, start_date, end_date, status) values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000b', '2026-05-10', '2026-05-12', 'approved')$$,
  '42501', 'US-12 cannot create an already approved request');
call test.logout();

call test.login('00000000-0000-0000-0000-00000000000a');
select test.throws($$insert into public.borrow_requests (item_id, borrower_id, start_date, end_date) values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', '2026-05-10', '2026-05-12')$$,
  '23514', 'US-12 cannot request your own item (TC-12-3)');
call test.logout();

-- US-13: the lender sees requests for their items; an unrelated user does not.
call test.login('00000000-0000-0000-0000-00000000000a');
select test.ok((select count(*) from public.borrow_requests) = 1, 'US-13 lender sees incoming request (TC-13-1)');
call test.logout();
call test.login('00000000-0000-0000-0000-00000000000c');
select test.ok((select count(*) from public.borrow_requests) = 0, 'US-13 other users cannot see the request (TC-13-3)');
call test.logout();

-- US-14: only the lender approves/rejects, only while pending.
call test.login('00000000-0000-0000-0000-00000000000b');
select test.throws($$update public.borrow_requests set status = 'approved' where id = '20000000-0000-0000-0000-000000000001'$$,
  '23514', 'US-14 borrower cannot approve own request (TC-14-4)');
select test.throws($$update public.borrow_requests set end_date = '2026-06-30' where id = '20000000-0000-0000-0000-000000000001'$$,
  '23514', 'US-14 dates cannot be changed after creation');
call test.logout();
call test.login('00000000-0000-0000-0000-00000000000a');
update public.borrow_requests set status = 'approved' where id = '20000000-0000-0000-0000-000000000001';
select test.ok((select status from public.borrow_requests where id = '20000000-0000-0000-0000-000000000001') = 'approved',
  'US-14 lender approves pending request (TC-14-1)');
select test.throws($$update public.borrow_requests set status = 'rejected' where id = '20000000-0000-0000-0000-000000000001'$$,
  '23514', 'US-14 approved request cannot be rejected (TC-14-3)');
call test.logout();

-- US-16: no two approved loans of the same item may overlap (10-12 May is approved above).
call test.login('00000000-0000-0000-0000-00000000000c');
insert into public.borrow_requests (id, item_id, borrower_id, start_date, end_date) values
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000c', '2026-05-11', '2026-05-14'),
  ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000c', '2026-05-13', '2026-05-15');
select test.ok(true, 'US-16 overlapping *pending* requests are allowed');
call test.logout();
call test.login('00000000-0000-0000-0000-00000000000a');
select test.throws($$update public.borrow_requests set status = 'approved' where id = '20000000-0000-0000-0000-000000000002'$$,
  '23P01', 'US-16 cannot approve a loan overlapping an approved one (TC-16-1)');
update public.borrow_requests set status = 'approved' where id = '20000000-0000-0000-0000-000000000003';
select test.ok((select status from public.borrow_requests where id = '20000000-0000-0000-0000-000000000003') = 'approved',
  'US-16 can approve a loan right after an approved one (TC-16-2)');
call test.logout();

-- US-15: the borrower can cancel a pending request, but not an approved one.
call test.login('00000000-0000-0000-0000-00000000000c');
update public.borrow_requests set status = 'cancelled' where id = '20000000-0000-0000-0000-000000000002';
select test.ok((select status from public.borrow_requests where id = '20000000-0000-0000-0000-000000000002') = 'cancelled',
  'US-15 borrower cancels pending request (TC-15-2)');
select test.throws($$update public.borrow_requests set status = 'cancelled' where id = '20000000-0000-0000-0000-000000000003'$$,
  '23514', 'US-15 borrower cannot cancel an approved request (TC-15-3)');
call test.logout();

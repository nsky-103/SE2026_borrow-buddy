-- Borrow Buddy · test data for the development database
--
-- Before the first run, create two test users in Supabase:
--   Authentication → Users → Add user → Create new user
--   (tick "Auto Confirm User")
--     lender@borrowbuddy.test
--     borrower@borrowbuddy.test
-- Then paste this file into SQL Editor and click Run.
--
-- Safe to run again: it first deletes the previous test data.
-- All test items have is_sample = true, so they never mix with real data.
-- Never run this on a production database.

do $$
declare
  v_lender   uuid;
  v_borrower uuid;
  v_on_loan  uuid;
  v_request  uuid;
begin
  select id into v_lender   from auth.users where email = 'lender@borrowbuddy.test';
  select id into v_borrower from auth.users where email = 'borrower@borrowbuddy.test';
  if v_lender is null or v_borrower is null then
    raise exception 'Create the two test users first (see the comment at the top of seed.sql).';
  end if;

  -- 1. Remove previous test data (loans first, so the items can be deleted)
  delete from public.borrowings
    where item_id in (select id from public.items where is_sample);
  delete from public.items where is_sample;

  update public.profiles set display_name = 'Test Lender',   area = 'Joensuu centre' where id = v_lender;
  update public.profiles set display_name = 'Test Borrower', area = 'Niinivaara'     where id = v_borrower;

  -- 2. 15 active items: more than one page (12 per page) for US-08
  insert into public.items (lender_id, title, description, category, condition, area, is_sample, created_at)
  select v_lender, t.title, t.description, t.category::public.item_category, t.condition::public.item_condition,
         t.area, true, now() - (t.n || ' hours')::interval
  from (values
    ( 1, 'Cordless drill',            'Bosch 18V drill with two batteries and a bit set.',          'tools',           'good',     'Joensuu centre'),
    ( 2, 'Camping tent for 2',        'Light two-person tent, easy to set up. Includes pegs.',      'sports_outdoors', 'like_new', 'Niinivaara'),
    ( 3, 'Introduction to Algorithms','CLRS, 3rd edition. Some notes in pencil.',                   'books',           'good',     'Joensuu centre'),
    ( 4, 'Stand mixer',               'Kitchen stand mixer with dough hook and whisk.',             'kitchen',         'good',     'Karsikko'),
    ( 5, 'Board game: Catan',         'Complete Catan base game, all pieces included.',             'toys_games',      'fair',     'Niinivaara'),
    ( 6, 'Projector',                 'Full HD projector with HDMI cable. Great for movie nights.', 'electronics',     'like_new', 'Joensuu centre'),
    ( 7, 'Cross-country skis',        'Classic skis, 190 cm, with poles. Boots not included.',      'sports_outdoors', 'good',     'Karsikko'),
    ( 8, 'Ladder 3 m',                'Aluminium ladder, folds to fit in a car.',                   'tools',           'fair',     'Rantakylä'),
    ( 9, 'Winter jacket (M)',         'Warm down jacket, size M. Good for -25 °C.',                 'clothing',        'like_new', 'Joensuu centre'),
    (10, 'Lawn mower',                'Electric lawn mower with a 10 m cable.',                     'home_garden',     'good',     'Rantakylä'),
    (11, 'Finnish grammar book',      'Suomen mestari 1 with exercises. A few answers filled in.',  'books',           'good',     'Niinivaara'),
    (12, 'Waffle maker',              'Belgian waffle maker, non-stick plates.',                    'kitchen',         'new',      'Karsikko'),
    (13, 'Snowshoes',                 'Adult snowshoes, fit most winter boots.',                    'sports_outdoors', 'good',     'Joensuu centre'),
    (14, 'Speaker',                   'Bluetooth speaker, 10 hours of battery.',                    'electronics',     'good',     'Rantakylä'),
    (15, 'Sewing machine',            'Basic sewing machine with spare needles.',                   'other',           'fair',     'Karsikko')
  ) as t(n, title, description, category, condition, area);

  -- 2b. 12 more games: with "Board game: Catan", a search for "game" finds 13 items,
  --     more than one page of search results (US-09). Older than the items above.
  insert into public.items (lender_id, title, description, category, condition, area, is_sample, created_at)
  select v_lender, t.title, t.description, 'toys_games'::public.item_category, t.condition::public.item_condition,
         t.area, true, now() - (t.n || ' hours')::interval
  from (values
    (21, 'Board game: Carcassonne',   'Tile-laying game for 2 to 5 players.',                       'good',     'Karsikko'),
    (22, 'Board game: Ticket to Ride','Train route game, Europe map.',                              'like_new', 'Joensuu centre'),
    (23, 'Board game: Pandemic',      'Cooperative game, all cards included.',                      'good',     'Niinivaara'),
    (24, 'Board game: Dixit',         'Picture storytelling game for families.',                    'fair',     'Rantakylä'),
    (25, 'Board game: Azul',          'Colourful tile game, quick to learn.',                       'new',      'Karsikko'),
    (26, 'Board game: Scrabble',      'Classic word game in English.',                              'good',     'Joensuu centre'),
    (27, 'Board game: Monopoly',      'Helsinki edition of the classic game.',                      'fair',     'Niinivaara'),
    (28, 'Card game: Uno',            'Standard Uno deck in a tin box.',                            'good',     'Rantakylä'),
    (29, 'Card game: Dobble',         'Fast matching game for 2 to 8 players.',                     'like_new', 'Karsikko'),
    (30, 'Chess set',                 'Wooden chess game with folding board.',                      'good',     'Joensuu centre'),
    (31, 'Party game: Codenames',     'Word game for teams of 4 or more.',                          'good',     'Niinivaara'),
    (32, 'Video game controller',     'Wireless controller for PC and Xbox.',                       'good',     'Rantakylä')
  ) as t(n, title, description, condition, area);

  -- 3. One paused item: must NOT appear in the browse list (US-07, US-08)
  insert into public.items (lender_id, title, description, category, condition, area, status, is_sample)
  values (v_lender, 'Paused: pressure washer', 'The lender marked this item unavailable.', 'tools', 'good', 'Joensuu centre', 'paused', true);

  -- 4. One item on loan today: must appear in the browse list as "on loan" (US-08)
  insert into public.items (lender_id, title, description, category, condition, area, is_sample, created_at)
  values (v_lender, 'On loan: electric bike', 'City e-bike with a lock. Currently on loan.', 'sports_outdoors', 'good', 'Niinivaara', true, now() - interval '20 hours')
  returning id into v_on_loan;

  insert into public.borrowing_requests (item_id, borrower_id, lender_id, start_date, end_date, status, decided_at)
  values (v_on_loan, v_borrower, v_lender, current_date - 1, current_date + 5, 'approved', now())
  returning id into v_request;

  insert into public.borrowings (request_id, item_id, borrower_id, lender_id, start_date, end_date, status)
  values (v_request, v_on_loan, v_borrower, v_lender, current_date - 1, current_date + 5, 'active');

  -- 5. Test Borrower's requests in every status (US-14 "My requests").
  --    Together with the e-bike loan above (approved), newest change first:
  --    Azul (pending, 2 hours ago), Uno (cancelled request, 5 hours ago),
  --    Dixit (rejected, 1 day ago), Scrabble (approved, then the loan was
  --    cancelled, 2 days ago), Chess set (returned, 4 days ago).
  --    Removed together with the items in step 1 the next time this file runs.
  insert into public.borrowing_requests (item_id, borrower_id, lender_id, start_date, end_date, status, decided_at, created_at, updated_at)
  select i.id, v_borrower, v_lender, current_date + r.from_day, current_date + r.to_day, r.status::public.request_status,
         case when r.status = 'pending' then null else now() - r.changed end,
         now() - r.changed - interval '1 hour', now() - r.changed
  from (values
    ('Board game: Azul',  3,  5, 'pending',   interval '2 hours'),
    ('Card game: Uno',    4,  6, 'cancelled', interval '5 hours'),
    ('Board game: Dixit', 2,  3, 'rejected',  interval '1 day')
  ) as r(title, from_day, to_day, status, changed)
  join public.items i on i.title = r.title and i.is_sample;

  -- A loan that was cancelled before it started: the request and the loan are
  -- both "cancelled". It must be listed once, not twice.
  insert into public.borrowing_requests (item_id, borrower_id, lender_id, start_date, end_date, status, decided_at, created_at, updated_at)
  select id, v_borrower, v_lender, current_date + 3, current_date + 4, 'cancelled', now() - interval '3 days', now() - interval '4 days', now() - interval '2 days'
  from public.items where title = 'Board game: Scrabble' and is_sample
  returning id into v_request;
  insert into public.borrowings (request_id, item_id, borrower_id, lender_id, start_date, end_date, status, created_at, updated_at)
  select v_request, item_id, borrower_id, lender_id, start_date, end_date, 'cancelled', now() - interval '3 days', now() - interval '2 days'
  from public.borrowing_requests where id = v_request;

  -- A loan that is over: returned and confirmed by both sides.
  insert into public.borrowing_requests (item_id, borrower_id, lender_id, start_date, end_date, status, decided_at, created_at, updated_at)
  select id, v_borrower, v_lender, current_date - 10, current_date - 7, 'approved', now() - interval '11 days', now() - interval '12 days', now() - interval '11 days'
  from public.items where title = 'Chess set' and is_sample
  returning id into v_request;
  insert into public.borrowings (request_id, item_id, borrower_id, lender_id, start_date, end_date, status,
                                 returned_at, lender_confirmed_at, borrower_confirmed_at, created_at, updated_at)
  select v_request, item_id, borrower_id, lender_id, start_date, end_date, 'completed',
         now() - interval '4 days', now() - interval '4 days', now() - interval '4 days', now() - interval '11 days', now() - interval '4 days'
  from public.borrowing_requests where id = v_request;
end;
$$;

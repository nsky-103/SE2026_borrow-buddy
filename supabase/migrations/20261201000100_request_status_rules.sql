-- Borrow Buddy: who may change a borrow request, and how (US-14, US-15, US-17).
-- The RLS update policy only says *who can touch* a request (borrower or lender).
-- This trigger enforces the status workflow, so it also holds for direct API calls:
--
--   pending  --lender-->   approved | rejected     (US-14)
--   pending  --borrower--> cancelled               (US-15)
--   approved --lender-->   returned                (US-17)
--
-- Item, borrower and dates cannot be changed after the request is created.
-- Requests made without a user (SQL editor, service role) are not restricted.

create function public.check_borrow_request_update()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  lender uuid;
  actor text;
begin
  if uid is null then
    return new;
  end if;

  if new.item_id is distinct from old.item_id
     or new.borrower_id is distinct from old.borrower_id
     or new.start_date is distinct from old.start_date
     or new.end_date is distinct from old.end_date
     or new.created_at is distinct from old.created_at then
    raise exception 'Only the status of a request can be changed' using errcode = 'check_violation';
  end if;

  if new.status = old.status then
    return new;
  end if;

  select owner_id into lender from public.items where id = old.item_id;
  if uid = lender then
    actor := 'lender';
  elsif uid = old.borrower_id then
    actor := 'borrower';
  else
    raise exception 'Not your request' using errcode = 'insufficient_privilege';
  end if;

  if not (
       (actor = 'lender'   and old.status = 'pending'  and new.status in ('approved', 'rejected'))
    or (actor = 'lender'   and old.status = 'approved' and new.status = 'returned')
    or (actor = 'borrower' and old.status = 'pending'  and new.status = 'cancelled')
  ) then
    raise exception 'The % cannot change a request from % to %', actor, old.status, new.status
      using errcode = 'check_violation';
  end if;

  return new;
end;
$$;

create trigger borrow_requests_check_update
  before update on public.borrow_requests
  for each row execute function public.check_borrow_request_update();

-- Borrow Buddy: rules for creating borrow requests (US-12).
-- RLS already makes sure borrower_id = the logged-in user and status = 'pending'.
-- This trigger adds the rules RLS cannot express: you cannot borrow your own item,
-- and you cannot request an item the lender marked as unavailable (US-07).

create function public.check_borrow_request_insert()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  item record;
begin
  select owner_id, is_available into item from public.items where id = new.item_id;
  if not found then
    raise exception 'Item not found' using errcode = 'foreign_key_violation';
  end if;
  if item.owner_id = new.borrower_id then
    raise exception 'You cannot borrow your own item' using errcode = 'check_violation';
  end if;
  if not item.is_available then
    raise exception 'This item is not available' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger borrow_requests_check_insert
  before insert on public.borrow_requests
  for each row execute function public.check_borrow_request_insert();

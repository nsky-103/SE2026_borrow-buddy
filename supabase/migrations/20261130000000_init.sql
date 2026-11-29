-- Borrow Buddy: initial schema
-- Run in the Supabase SQL Editor, or with `supabase db push` if you use the Supabase CLI.

create extension if not exists btree_gist with schema extensions;

-- ---------------------------------------------------------------------------
-- profiles (US-01, US-03): one row per auth user
-- ---------------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  area         text,
  avatar_url   text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Create a profile automatically when a user signs up.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- categories (US-05, US-10)
-- ---------------------------------------------------------------------------
create table public.categories (
  id   smallint generated always as identity primary key,
  name text not null unique
);

insert into public.categories (name) values
  ('Tools'), ('Kitchen'), ('Electronics'), ('Sports & Outdoors'),
  ('Books'), ('Games'), ('Other');

-- ---------------------------------------------------------------------------
-- items (US-05 to US-11)
-- ---------------------------------------------------------------------------
create table public.items (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null references public.profiles (id) on delete cascade,
  title        text not null check (char_length(title) between 1 and 100),
  description  text not null,
  category_id  smallint not null references public.categories (id),
  area         text,
  photo_url    text,
  is_available boolean not null default true,  -- US-07
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index items_owner_id_idx on public.items (owner_id);
create index items_category_id_idx on public.items (category_id);

-- ---------------------------------------------------------------------------
-- borrow_requests (US-12 to US-17)
-- ---------------------------------------------------------------------------
create table public.borrow_requests (
  id          uuid primary key default gen_random_uuid(),
  item_id     uuid not null references public.items (id) on delete cascade,
  borrower_id uuid not null references public.profiles (id) on delete cascade,
  start_date  date not null,
  end_date    date not null,
  status      text not null default 'pending'
              check (status in ('pending', 'approved', 'rejected', 'cancelled', 'returned')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint end_after_start check (end_date > start_date),          -- US-12
  -- US-16: approved loans of the same item cannot overlap.
  constraint no_overlapping_approved_loans exclude using gist (
    item_id with =,
    daterange(start_date, end_date, '[]') with &&
  ) where (status = 'approved')
);

create index borrow_requests_item_id_idx on public.borrow_requests (item_id);
create index borrow_requests_borrower_id_idx on public.borrow_requests (borrower_id);

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger items_set_updated_at before update on public.items
  for each row execute function public.set_updated_at();
create trigger borrow_requests_set_updated_at before update on public.borrow_requests
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- Status transition rules (who may change pending -> approved, etc.)
-- are checked in the application code.
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.items enable row level security;
alter table public.borrow_requests enable row level security;

-- profiles: anyone can read (lender name on item pages), users edit their own.
create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);
create policy "Users can update their own profile"
  on public.profiles for update
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- categories: read only.
create policy "Categories are viewable by everyone"
  on public.categories for select using (true);

-- items: anyone can browse, only the owner can change (US-05, US-06).
create policy "Items are viewable by everyone"
  on public.items for select using (true);
create policy "Logged-in users can add their own items"
  on public.items for insert to authenticated
  with check ((select auth.uid()) = owner_id);
create policy "Owners can update their items"
  on public.items for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "Owners can delete their items"
  on public.items for delete to authenticated
  using ((select auth.uid()) = owner_id);

-- borrow_requests: visible to the borrower and to the item owner.
create policy "Borrowers and lenders can view their requests"
  on public.borrow_requests for select to authenticated
  using (
    (select auth.uid()) = borrower_id
    or (select auth.uid()) = (select owner_id from public.items where id = item_id)
  );
create policy "Borrowers can create pending requests"
  on public.borrow_requests for insert to authenticated
  with check ((select auth.uid()) = borrower_id and status = 'pending');
create policy "Borrowers and lenders can update their requests"
  on public.borrow_requests for update to authenticated
  using (
    (select auth.uid()) = borrower_id
    or (select auth.uid()) = (select owner_id from public.items where id = item_id)
  );

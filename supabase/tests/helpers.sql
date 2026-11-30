-- Test helpers. Loaded after the migrations by scripts/test-db.sh.

create schema test;
grant usage on schema test to anon, authenticated;

-- Act as a signed-in user (like a request with that user's JWT).
create procedure test.login(uid uuid) language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, false);
  execute 'set role authenticated';
end $$;

create procedure test.logout() language plpgsql as $$
begin
  execute 'reset role';
  perform set_config('request.jwt.claims', '', false);
end $$;

-- Fails the test run unless `sql` raises an error whose SQLSTATE is `expected_state`.
create function test.throws(sql text, expected_state text, label text) returns void language plpgsql as $$
begin
  execute sql;
  raise exception 'FAIL %: expected error %, but statement succeeded', label, expected_state;
exception when others then
  if sqlstate = expected_state then
    raise notice 'ok   %', label;
  elsif sqlerrm like 'FAIL %' then
    raise;
  else
    raise exception 'FAIL %: expected error %, got % (%)', label, expected_state, sqlstate, sqlerrm;
  end if;
end $$;

create function test.ok(condition boolean, label text) returns void language plpgsql as $$
begin
  if condition is distinct from true then
    raise exception 'FAIL %', label;
  end if;
  raise notice 'ok   %', label;
end $$;

grant execute on all functions in schema test to anon, authenticated;
grant execute on all procedures in schema test to anon, authenticated;

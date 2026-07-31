-- Keep seed / admin scripts working when PostgREST uses the service_role key.
create or replace function public.protect_member_privileged_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() = 'service_role' or public.is_admin() then
    return new;
  end if;
  if new.kind is distinct from old.kind
     or new.active is distinct from old.active
     or new.user_id is distinct from old.user_id
     or new.sort_order is distinct from old.sort_order
     or new.avatar_url is distinct from old.avatar_url then
    raise exception 'Only admins can change privileged member fields';
  end if;
  return new;
end;
$$;

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() = 'service_role' then
    return new;
  end if;
  if not public.is_admin() and new.role is distinct from old.role then
    raise exception 'Only admins can change roles';
  end if;
  return new;
end;
$$;

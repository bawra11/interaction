-- Avatar is admin-only (owners may edit other safe profile fields).

create or replace function public.protect_member_privileged_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() then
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

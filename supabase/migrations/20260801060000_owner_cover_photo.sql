-- Owners may set directory cover (avatar_url) from their own uploaded photos.
-- Kind, active, user_id, and sort_order remain admin-only.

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
     or new.sort_order is distinct from old.sort_order then
    raise exception 'Only admins can change privileged member fields';
  end if;
  return new;
end;
$$;

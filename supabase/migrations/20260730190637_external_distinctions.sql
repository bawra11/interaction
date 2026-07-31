-- Allow free-text external distinctions (no distinction_types FK).
-- External rows do not drive distinguished role/kind - only typed awards do.

alter table public.member_distinctions
  alter column distinction_type_id drop not null;

drop index if exists public.member_distinctions_member_type_uidx;

create unique index member_distinctions_member_type_uidx
  on public.member_distinctions (member_id, distinction_type_id)
  where distinction_type_id is not null;

create unique index member_distinctions_member_external_label_uidx
  on public.member_distinctions (member_id, lower(label))
  where distinction_type_id is null;

create or replace function public.sync_member_access_state(p_member_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  award_count integer;
  linked_user uuid;
  next_kind public.member_kind;
begin
  -- Only canonical (typed) awards elevate kind/role.
  select count(*) into award_count
  from public.member_distinctions
  where member_id = p_member_id
    and distinction_type_id is not null;

  next_kind := case when award_count > 0 then 'distinguished'::public.member_kind
                    else 'member'::public.member_kind end;

  update public.community_members
  set kind = next_kind,
      updated_at = now()
  where id = p_member_id
    and kind is distinct from next_kind;

  select user_id into linked_user
  from public.community_members
  where id = p_member_id;

  if linked_user is not null then
    update public.profiles
    set role = case
      when award_count > 0 then 'distinguished'::public.user_role
      else 'member'::public.user_role
    end
    where id = linked_user
      and role <> 'admin';
  end if;
end;
$$;

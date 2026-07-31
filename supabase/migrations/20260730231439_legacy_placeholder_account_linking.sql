-- Allow trusted auth provisioning to link accounts without weakening member updates.

create or replace function public.protect_member_privileged_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_setting('ivaf.trusted_member_link', true) = 'on' or public.is_admin() then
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

create or replace function public.link_provisioned_member_account(
  p_member_id text,
  p_user_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1
    from auth.users
    where id = p_user_id
      and raw_app_meta_data->>'ivaf_provisioned' = 'true'
      and raw_user_meta_data->>'member_id' = p_member_id
  ) then
    raise exception 'Account was not provisioned for this member';
  end if;

  perform set_config('ivaf.trusted_member_link', 'on', true);

  update public.community_members
  set user_id = p_user_id,
      updated_at = now()
  where id = p_member_id
    and (user_id is null or user_id = p_user_id);

  if not found then
    raise exception 'Member is missing or already linked';
  end if;

  update public.distinction_applications
  set user_id = p_user_id
  where member_id = p_member_id and user_id is null;

  update public.registrations
  set user_id = p_user_id
  where member_id = p_member_id and user_id is null;

  perform set_config('ivaf.trusted_member_link', 'off', true);
end;
$$;

revoke all on function public.link_provisioned_member_account(text, uuid)
  from public, anon, authenticated;
grant execute on function public.link_provisioned_member_account(text, uuid) to service_role;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  candidate_member_id text;
  candidate_count integer := 0;
  display_name text;
begin
  if new.email is null then
    return new;
  end if;

  display_name := coalesce(
    nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
    nullif(trim(new.raw_user_meta_data->>'name'), ''),
    split_part(new.email, '@', 1)
  );

  insert into public.profiles (id, email, full_name, avatar_url, role)
  values (
    new.id,
    lower(new.email),
    display_name,
    coalesce(
      nullif(new.raw_user_meta_data->>'avatar_url', ''),
      nullif(new.raw_user_meta_data->>'picture', '')
    ),
    'member'
  )
  on conflict (id) do update
  set email = excluded.email,
      full_name = case
        when trim(public.profiles.full_name) = '' then excluded.full_name
        else public.profiles.full_name
      end,
      avatar_url = coalesce(public.profiles.avatar_url, excluded.avatar_url);

  if (
    new.invited_at is not null
    or new.raw_app_meta_data->>'ivaf_provisioned' = 'true'
  ) and nullif(new.raw_user_meta_data->>'member_id', '') is not null then
    select id into candidate_member_id
    from public.community_members
    where id = new.raw_user_meta_data->>'member_id'
      and (user_id is null or user_id = new.id);
  elsif new.email_confirmed_at is not null then
    select count(distinct matches.member_id), min(matches.member_id)
      into candidate_count, candidate_member_id
    from (
      select member_id
      from public.distinction_applications
      where member_id is not null and lower(email) = lower(new.email)
      union
      select member_id
      from public.registrations
      where member_id is not null and lower(email) = lower(new.email)
    ) matches
    join public.community_members member on member.id = matches.member_id
    where member.user_id is null or member.user_id = new.id;

    if candidate_count <> 1 then
      candidate_member_id := null;
    end if;
  end if;

  if candidate_member_id is not null then
    perform set_config('ivaf.trusted_member_link', 'on', true);

    update public.community_members
    set user_id = new.id,
        updated_at = now()
    where id = candidate_member_id
      and (user_id is null or user_id = new.id);

    if found then
      update public.distinction_applications
      set user_id = new.id
      where member_id = candidate_member_id and user_id is null;

      update public.registrations
      set user_id = new.id
      where member_id = candidate_member_id and user_id is null;
    end if;

    perform set_config('ivaf.trusted_member_link', 'off', true);
  end if;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

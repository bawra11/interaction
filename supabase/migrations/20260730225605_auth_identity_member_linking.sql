-- Keep every Supabase identity on the existing profile/member ownership model.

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

  -- member_id metadata is trusted only on server-created invitation accounts.
  if new.invited_at is not null and nullif(new.raw_user_meta_data->>'member_id', '') is not null then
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
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
drop trigger if exists on_auth_user_confirmed on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create trigger on_auth_user_confirmed
  after update of email_confirmed_at on auth.users
  for each row
  when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
  execute procedure public.handle_new_user();

revoke all on function public.handle_new_user() from public, anon, authenticated;

-- Backfill unambiguous existing accounts from prior applications/registrations.
with email_matches as (
  select lower(email) as email, member_id
  from public.distinction_applications
  where member_id is not null
  union
  select lower(email) as email, member_id
  from public.registrations
  where member_id is not null
),
unique_matches as (
  select email, min(member_id) as member_id
  from email_matches
  group by email
  having count(distinct member_id) = 1
),
links as (
  select users.id as user_id, matches.member_id
  from auth.users users
  join unique_matches matches on matches.email = lower(users.email)
  join public.community_members members on members.id = matches.member_id
  where users.email_confirmed_at is not null
    and (members.user_id is null or members.user_id = users.id)
),
linked_members as (
  update public.community_members members
  set user_id = links.user_id,
      updated_at = now()
  from links
  where members.id = links.member_id
    and (members.user_id is null or members.user_id = links.user_id)
  returning members.id, members.user_id
)
update public.distinction_applications applications
set user_id = linked_members.user_id
from linked_members
where applications.member_id = linked_members.id
  and applications.user_id is null;

update public.distinction_applications applications
set user_id = members.user_id
from public.community_members members
where applications.member_id = members.id
  and applications.user_id is null
  and members.user_id is not null;

update public.registrations registrations
set user_id = members.user_id
from public.community_members members
where registrations.member_id = members.id
  and registrations.user_id is null
  and members.user_id is not null;

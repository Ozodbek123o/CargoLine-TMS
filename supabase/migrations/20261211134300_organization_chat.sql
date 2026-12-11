create table public.organization_chat_messages (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  sender_user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  sender_name text not null default 'Employee'
    check (char_length(btrim(sender_name)) between 1 and 120),
  body text not null
    check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index organization_chat_messages_org_created_idx
  on public.organization_chat_messages (organization_id, created_at desc);

create or replace function public.set_organization_chat_sender_name()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  select coalesce(
    nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''),
    nullif(split_part(u.email, '@', 1), ''),
    'Employee'
  )
  into new.sender_name
  from auth.users u
  where u.id = auth.uid();

  if new.sender_name is null then
    raise exception 'Could not determine the message sender.';
  end if;

  return new;
end;
$$;

revoke all on function public.set_organization_chat_sender_name() from public;

create trigger organization_chat_messages_set_sender_name
  before insert on public.organization_chat_messages
  for each row execute function public.set_organization_chat_sender_name();

alter table public.organization_chat_messages enable row level security;

create policy organization_chat_messages_read_staff
  on public.organization_chat_messages for select to authenticated
  using (
    public.has_org_role(
      organization_id,
      array['owner', 'admin', 'dispatcher', 'fleet_manager', 'driver']
    )
  );

create policy organization_chat_messages_send_staff
  on public.organization_chat_messages for insert to authenticated
  with check (
    sender_user_id = auth.uid()
    and public.has_org_role(
      organization_id,
      array['owner', 'admin', 'dispatcher', 'fleet_manager', 'driver']
    )
  );

revoke all on public.organization_chat_messages from anon, public;
grant select, insert on public.organization_chat_messages to authenticated;

-- CargoLine TMS Production Expansion:
-- Fleet Units, Emergency Incidents, Team Invites, Role Management, and Realtime Sync

create table if not exists public.fleet_units (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  code text not null check (char_length(btrim(code)) between 2 and 32),
  plate text not null check (char_length(btrim(plate)) between 2 and 40),
  model text not null check (char_length(btrim(model)) between 2 and 120),
  transport_mode text not null default 'road' check (transport_mode in ('road', 'sea', 'air')),
  driver_name text not null check (char_length(btrim(driver_name)) between 2 and 120),
  driver_phone text not null default '',
  status text not null default 'idle' check (status in ('on_route', 'delivered', 'delayed', 'idle', 'maintenance')),
  origin_city_id text not null default 'tashkent',
  destination_city_id text not null default 'tashkent',
  progress numeric(5, 2) not null default 0 check (progress between 0 and 100),
  speed_kmh numeric(6, 2) not null default 0 check (speed_kmh >= 0),
  fuel_percent numeric(5, 2) not null default 100 check (fuel_percent between 0 and 100),
  temp_celsius numeric(5, 2) not null default 18.0,
  cargo_summary text not null default 'Ready at Hub',
  departure_time text not null default '--:--',
  eta text not null default '--:--',
  time_left text not null default '--',
  distance_km numeric(12, 2) not null default 0 check (distance_km >= 0),
  is_rerouted boolean not null default false,
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, code)
);

create index if not exists fleet_units_org_status_idx
  on public.fleet_units (organization_id, status);

create table if not exists public.incidents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 2 and 200),
  description text not null default '',
  highway text not null check (char_length(btrim(highway)) between 2 and 160),
  location_city_id text not null,
  severity text not null default 'warning' check (severity in ('critical', 'warning', 'info')),
  affected_truck_ids uuid[] not null default '{}',
  recommended_route_label text not null default 'Regional Alternative Bypass',
  detour_extra_km integer not null default 28 check (detour_extra_km >= 0),
  detour_extra_min integer not null default 25 check (detour_extra_min >= 0),
  resolved boolean not null default false,
  reroute_applied boolean not null default false,
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists incidents_org_resolved_idx
  on public.incidents (organization_id, resolved, created_at desc);

create table if not exists public.organization_invites (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  email text not null check (char_length(btrim(email)) between 3 and 254),
  role text not null check (role in ('admin', 'dispatcher', 'fleet_manager', 'viewer')),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'revoked')),
  invited_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now()
);

create unique index if not exists organization_invites_pending_email_idx
  on public.organization_invites (organization_id, lower(email))
  where status = 'pending';

-- Updated-at triggers
create trigger fleet_units_set_updated_at
before update on public.fleet_units
for each row execute function public.set_updated_at();

create trigger incidents_set_updated_at
before update on public.incidents
for each row execute function public.set_updated_at();

-- Enable RLS
alter table public.fleet_units enable row level security;
alter table public.incidents enable row level security;
alter table public.organization_invites enable row level security;

-- Fleet Units RLS
create policy fleet_units_read_member
  on public.fleet_units for select to authenticated
  using (public.is_org_member(organization_id));

create policy fleet_units_write_ops
  on public.fleet_units for insert to authenticated
  with check (public.has_org_role(organization_id, array['owner', 'admin', 'dispatcher', 'fleet_manager']));

create policy fleet_units_update_ops
  on public.fleet_units for update to authenticated
  using (public.has_org_role(organization_id, array['owner', 'admin', 'dispatcher', 'fleet_manager']))
  with check (public.has_org_role(organization_id, array['owner', 'admin', 'dispatcher', 'fleet_manager']));

create policy fleet_units_delete_admin
  on public.fleet_units for delete to authenticated
  using (public.has_org_role(organization_id, array['owner', 'admin']));

-- Incidents RLS
create policy incidents_read_member
  on public.incidents for select to authenticated
  using (public.is_org_member(organization_id));

create policy incidents_insert_ops
  on public.incidents for insert to authenticated
  with check (public.has_org_role(organization_id, array['owner', 'admin', 'dispatcher']));

create policy incidents_update_ops
  on public.incidents for update to authenticated
  using (public.has_org_role(organization_id, array['owner', 'admin', 'dispatcher']))
  with check (public.has_org_role(organization_id, array['owner', 'admin', 'dispatcher']));

-- Invites RLS
create policy organization_invites_read_admin
  on public.organization_invites for select to authenticated
  using (public.has_org_role(organization_id, array['owner', 'admin']));

create policy organization_invites_manage_admin
  on public.organization_invites for all to authenticated
  using (public.has_org_role(organization_id, array['owner', 'admin']))
  with check (public.has_org_role(organization_id, array['owner', 'admin']));

-- Secure Team Management RPCs
create or replace function public.accept_pending_organization_invites()
returns integer
language plpgsql
security definer
set search_path = public
set row_security = off
as $$
declare
  current_user_id uuid := auth.uid();
  current_email text;
  accepted_count integer := 0;
begin
  if current_user_id is null then
    return 0;
  end if;

  select lower(email) into current_email
  from auth.users
  where id = current_user_id;

  if current_email is null then
    return 0;
  end if;

  insert into public.organization_members (organization_id, user_id, role)
  select i.organization_id, current_user_id, i.role
  from public.organization_invites i
  where lower(i.email) = current_email
    and i.status = 'pending'
  on conflict (organization_id, user_id) do nothing;

  update public.organization_invites
  set status = 'accepted'
  where lower(email) = current_email
    and status = 'pending';

  get diagnostics accepted_count = row_count;
  return accepted_count;
end;
$$;

create or replace function public.update_organization_member_role(
  target_org uuid,
  target_user uuid,
  new_role text
)
returns void
language plpgsql
security definer
set search_path = public
set row_security = off
as $$
begin
  if not public.has_org_role(target_org, array['owner', 'admin']) then
    raise exception 'Only organization owners or admins can update member roles.';
  end if;
  if new_role not in ('admin', 'dispatcher', 'fleet_manager', 'viewer') then
    raise exception 'Unsupported role %', new_role;
  end if;
  if target_user = auth.uid() then
    raise exception 'You cannot change your own role.';
  end if;

  update public.organization_members
  set role = new_role
  where organization_id = target_org
    and user_id = target_user
    and role <> 'owner';
end;
$$;

grant select, insert, update, delete on public.fleet_units to authenticated;
grant select, insert, update on public.incidents to authenticated;
grant select, insert, update, delete on public.organization_invites to authenticated;
grant execute on function public.accept_pending_organization_invites() to authenticated;
grant execute on function public.update_organization_member_role(uuid, uuid, text) to authenticated;

-- Enable Realtime streaming for shipments, fleet_units, and incidents
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.shipments;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.fleet_units;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.incidents;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.organization_members;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.organization_invites;
    exception when duplicate_object then null;
    end;
  end if;
end $$;

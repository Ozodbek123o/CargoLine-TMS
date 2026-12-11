alter table public.organization_members
  drop constraint if exists organization_members_role_check;
alter table public.organization_members
  add constraint organization_members_role_check
  check (role in ('owner', 'admin', 'dispatcher', 'fleet_manager', 'driver', 'viewer'));

alter table public.organization_invites
  drop constraint if exists organization_invites_role_check;
alter table public.organization_invites
  add constraint organization_invites_role_check
  check (role in ('admin', 'dispatcher', 'fleet_manager', 'driver', 'viewer'));

alter table public.fleet_units
  add column driver_user_id uuid references auth.users(id) on delete set null;

create table public.driver_profiles (
  organization_id uuid not null,
  user_id uuid not null,
  email text not null,
  display_name text not null,
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id),
  foreign key (organization_id, user_id)
    references public.organization_members (organization_id, user_id) on delete cascade
);

alter table public.fleet_units
  add constraint fleet_units_driver_profile_fk
  foreign key (organization_id, driver_user_id)
  references public.driver_profiles (organization_id, user_id);

create or replace function public.sync_driver_profile()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
declare
  user_email text;
  profile_name text;
begin
  if tg_op = 'DELETE' then
    update public.fleet_units
    set driver_user_id = null
    where organization_id = old.organization_id
      and driver_user_id = old.user_id;
    delete from public.driver_profiles
    where organization_id = old.organization_id and user_id = old.user_id;
    return old;
  end if;

  if new.role = 'driver' then
    select
      coalesce(u.email, ''),
      coalesce(
        nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''),
        nullif(split_part(u.email, '@', 1), ''),
        'Driver'
      )
    into user_email, profile_name
    from auth.users u
    where u.id = new.user_id;

    insert into public.driver_profiles (organization_id, user_id, email, display_name)
    values (new.organization_id, new.user_id, coalesce(user_email, ''), coalesce(profile_name, 'Driver'))
    on conflict (organization_id, user_id) do update
      set email = excluded.email,
          display_name = excluded.display_name;
  else
    update public.fleet_units
    set driver_user_id = null
    where organization_id = new.organization_id
      and driver_user_id = new.user_id;
    delete from public.driver_profiles
    where organization_id = new.organization_id and user_id = new.user_id;
  end if;
  return new;
end;
$$;

create trigger organization_members_sync_driver_profile
after insert or update of role on public.organization_members
for each row execute function public.sync_driver_profile();

create trigger organization_members_clear_driver_profile
before delete on public.organization_members
for each row execute function public.sync_driver_profile();

create or replace function public.update_organization_member_role(
  target_org uuid,
  target_user uuid,
  new_role text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
begin
  if not public.has_org_role(target_org, array['owner', 'admin']) then
    raise exception 'Only organization owners or admins can update member roles.';
  end if;
  if new_role not in ('admin', 'dispatcher', 'fleet_manager', 'driver', 'viewer') then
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
revoke all on function public.update_organization_member_role(uuid, uuid, text) from public;
grant execute on function public.update_organization_member_role(uuid, uuid, text) to authenticated;

create or replace function public.is_assigned_shipment_driver(
  target_organization_id uuid,
  target_shipment_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
set row_security = off
as $$
  select exists (
    select 1
    from public.shipments s
    join public.fleet_units f
      on f.organization_id = s.organization_id
      and f.id::text = s.assigned_truck_id
    join public.organization_members m
      on m.organization_id = s.organization_id
      and m.user_id = auth.uid()
      and m.role = 'driver'
    where s.organization_id = target_organization_id
      and s.id = target_shipment_id
      and f.driver_user_id = auth.uid()
  );
$$;

create or replace function public.storage_path_shipment_id(object_name text)
returns uuid
language plpgsql
immutable
set search_path = public, pg_temp
as $$
begin
  return split_part(object_name, '/', 2)::uuid;
exception
  when invalid_text_representation then
    return null;
end;
$$;

create or replace function public.get_driver_shipments(target_organization_id uuid)
returns table (
  id uuid,
  reference text,
  cargo_description text,
  origin_city_id text,
  destination_city_id text,
  status text,
  progress numeric,
  eta timestamptz,
  updated_at timestamptz,
  truck_code text,
  truck_plate text,
  has_proof_of_delivery boolean
)
language sql
stable
security definer
set search_path = public, pg_temp
set row_security = off
as $$
  select
    s.id,
    s.reference,
    s.cargo_description,
    s.origin_city_id,
    s.destination_city_id,
    s.status,
    s.progress,
    s.eta,
    s.updated_at,
    f.code,
    f.plate,
    exists (
      select 1
      from public.shipment_documents d
      where d.organization_id = s.organization_id
        and d.shipment_id = s.id
        and d.document_type = 'pod'
    )
  from public.shipments s
  join public.fleet_units f
    on f.organization_id = s.organization_id
    and f.id::text = s.assigned_truck_id
    and f.driver_user_id = auth.uid()
  join public.organization_members m
    on m.organization_id = s.organization_id
    and m.user_id = auth.uid()
    and m.role = 'driver'
  where s.organization_id = target_organization_id
  order by s.eta asc nulls last, s.created_at desc;
$$;

create or replace function public.update_driver_shipment_status(
  target_shipment_id uuid,
  next_status text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
set row_security = off
as $$
declare
  current_status text;
  has_pod boolean;
begin
  if next_status is null or next_status not in ('in_transit', 'delayed', 'delivered') then
    raise exception 'Unsupported driver shipment status.';
  end if;

  select s.status,
    exists (
      select 1
      from public.shipment_documents d
      where d.organization_id = s.organization_id
        and d.shipment_id = s.id
        and d.document_type = 'pod'
    )
  into current_status, has_pod
  from public.shipments s
  join public.fleet_units f
    on f.organization_id = s.organization_id
    and f.id::text = s.assigned_truck_id
    and f.driver_user_id = auth.uid()
  join public.organization_members m
    on m.organization_id = s.organization_id
    and m.user_id = auth.uid()
    and m.role = 'driver'
  where s.id = target_shipment_id;

  if current_status is null then
    raise exception 'Shipment is not assigned to this driver.';
  end if;
  if current_status = 'delivered' then
    raise exception 'Delivered shipments cannot be changed by the driver.';
  end if;
  if next_status = 'delivered' and (current_status not in ('in_transit', 'delayed') or not has_pod) then
    raise exception 'Upload proof of delivery before completing this shipment.';
  end if;
  if next_status = 'delayed' and current_status not in ('in_transit', 'delayed') then
    raise exception 'Only an active shipment can be marked delayed.';
  end if;

  update public.shipments
  set status = next_status,
      progress = case
        when next_status = 'delivered' then 100
        when next_status = 'in_transit' then greatest(progress, 1)
        else progress
      end
  where id = target_shipment_id;
end;
$$;

alter table public.driver_profiles enable row level security;
create policy driver_profiles_read_self_or_ops
  on public.driver_profiles for select to authenticated
  using (
    user_id = auth.uid()
    or public.has_org_role(organization_id, array['owner', 'admin', 'fleet_manager'])
  );
grant select on public.driver_profiles to authenticated;

drop policy organization_members_read_self_or_admin on public.organization_members;
create policy organization_members_read_self_or_ops
  on public.organization_members for select to authenticated
  using (
    user_id = auth.uid()
    or public.has_org_role(organization_id, array['owner', 'admin', 'fleet_manager'])
  );

drop policy shipments_read_member on public.shipments;
create policy shipments_read_non_driver
  on public.shipments for select to authenticated
  using (
    public.is_org_member(organization_id)
    and not exists (
      select 1 from public.organization_members m
      where m.organization_id = shipments.organization_id
        and m.user_id = auth.uid()
        and m.role in ('driver', 'fleet_manager')
    )
  );

drop policy shipment_legs_read_member on public.shipment_legs;
create policy shipment_legs_read_staff_or_assigned_driver
  on public.shipment_legs for select to authenticated
  using (
    (
      public.is_org_member(organization_id)
      and not exists (
        select 1 from public.organization_members m
        where m.organization_id = shipment_legs.organization_id
          and m.user_id = auth.uid()
          and m.role in ('driver', 'fleet_manager')
      )
    )
    or public.is_assigned_shipment_driver(organization_id, shipment_id)
  );

drop policy shipment_events_read_member on public.shipment_events;
create policy shipment_events_read_staff_or_assigned_driver
  on public.shipment_events for select to authenticated
  using (
    (
      public.is_org_member(organization_id)
      and not exists (
        select 1 from public.organization_members m
        where m.organization_id = shipment_events.organization_id
          and m.user_id = auth.uid()
          and m.role in ('driver', 'fleet_manager')
      )
    )
    or public.is_assigned_shipment_driver(organization_id, shipment_id)
  );

drop policy shipment_documents_read_member on public.shipment_documents;
create policy shipment_documents_read_staff_or_assigned_driver
  on public.shipment_documents for select to authenticated
  using (
    (
      public.is_org_member(organization_id)
      and not exists (
        select 1 from public.organization_members m
        where m.organization_id = shipment_documents.organization_id
          and m.user_id = auth.uid()
          and m.role in ('driver', 'fleet_manager')
      )
    )
    or (
      document_type = 'pod'
      and public.is_assigned_shipment_driver(organization_id, shipment_id)
    )
  );

create policy shipment_documents_insert_driver_pod
  on public.shipment_documents for insert to authenticated
  with check (
    document_type = 'pod'
    and uploaded_by = auth.uid()
    and public.is_assigned_shipment_driver(organization_id, shipment_id)
  );

drop policy shipment_files_read_member on storage.objects;
create policy shipment_files_read_staff_or_assigned_driver
  on storage.objects for select to authenticated
  using (
    bucket_id = 'shipment-documents'
    and (
      (
        public.is_org_member(public.storage_path_org_id(name))
        and not exists (
          select 1 from public.organization_members m
          where m.organization_id = public.storage_path_org_id(name)
            and m.user_id = auth.uid()
            and m.role in ('driver', 'fleet_manager')
        )
      )
      or (
        split_part(name, '/', 3) = 'pod'
        and public.is_assigned_shipment_driver(
          public.storage_path_org_id(name),
          public.storage_path_shipment_id(name)
        )
      )
    )
  );

drop policy fleet_units_read_member on public.fleet_units;
create policy fleet_units_read_staff_or_self
  on public.fleet_units for select to authenticated
  using (
    (
      public.is_org_member(organization_id)
      and not exists (
        select 1 from public.organization_members m
        where m.organization_id = fleet_units.organization_id
          and m.user_id = auth.uid()
          and m.role = 'driver'
      )
    )
    or driver_user_id = auth.uid()
  );

drop policy fleet_units_write_ops on public.fleet_units;
create policy fleet_units_write_admin_or_fleet
  on public.fleet_units for insert to authenticated
  with check (public.has_org_role(organization_id, array['owner', 'admin', 'fleet_manager']));

drop policy fleet_units_update_ops on public.fleet_units;
create policy fleet_units_update_admin_or_fleet
  on public.fleet_units for update to authenticated
  using (public.has_org_role(organization_id, array['owner', 'admin', 'fleet_manager']))
  with check (public.has_org_role(organization_id, array['owner', 'admin', 'fleet_manager']));

drop policy incidents_read_member on public.incidents;
create policy incidents_read_staff
  on public.incidents for select to authenticated
  using (
    public.is_org_member(organization_id)
    and not exists (
      select 1 from public.organization_members m
      where m.organization_id = incidents.organization_id
        and m.user_id = auth.uid()
        and m.role in ('driver', 'fleet_manager')
    )
  );

drop policy shipment_files_insert_dispatch on storage.objects;
create policy shipment_files_insert_dispatch
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'shipment-documents'
    and public.has_org_role(
      public.storage_path_org_id(name),
      array['owner', 'admin', 'dispatcher']
    )
  );

create policy shipment_files_insert_driver_pod
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'shipment-documents'
    and split_part(name, '/', 3) = 'pod'
    and public.is_assigned_shipment_driver(
      public.storage_path_org_id(name),
      public.storage_path_shipment_id(name)
    )
  );

create policy shipment_files_delete_driver_orphan_pod
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'shipment-documents'
    and split_part(name, '/', 3) = 'pod'
    and public.is_assigned_shipment_driver(
      public.storage_path_org_id(name),
      public.storage_path_shipment_id(name)
    )
    and not exists (
      select 1
      from public.shipment_documents d
      where d.object_path = storage.objects.name
    )
  );

revoke all on function public.sync_driver_profile() from public;
revoke all on function public.is_assigned_shipment_driver(uuid, uuid) from public;
revoke all on function public.get_driver_shipments(uuid) from public;
revoke all on function public.update_driver_shipment_status(uuid, text) from public;
grant execute on function public.is_assigned_shipment_driver(uuid, uuid) to authenticated;
grant execute on function public.get_driver_shipments(uuid) to authenticated;
grant execute on function public.update_driver_shipment_status(uuid, text) to authenticated;

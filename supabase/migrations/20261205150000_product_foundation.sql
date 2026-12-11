create extension if not exists pgcrypto;

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 120),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

create table public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'dispatcher', 'fleet_manager', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create table public.shipments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  reference text not null,
  client_name text not null check (char_length(btrim(client_name)) between 1 and 200),
  cargo_description text not null check (char_length(btrim(cargo_description)) between 1 and 500),
  weight_tons numeric(10, 2) not null check (weight_tons > 0),
  origin_city_id text not null,
  destination_city_id text not null,
  transport_mode text not null default 'road' check (transport_mode in ('road', 'sea', 'air')),
  status text not null default 'pending' check (status in ('pending', 'in_transit', 'delivered', 'delayed')),
  priority text not null default 'standard' check (priority in ('standard', 'express', 'critical')),
  price_usd numeric(12, 2) not null check (price_usd >= 0),
  assigned_truck_id text,
  assigned_carrier text,
  departure_time timestamptz,
  eta timestamptz,
  progress numeric(5, 2) not null default 0 check (progress between 0 and 100),
  distance_km numeric(12, 2) check (distance_km is null or distance_km >= 0),
  emissions_kg_co2e numeric(12, 3) check (emissions_kg_co2e is null or emissions_kg_co2e >= 0),
  notes text,
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, reference),
  unique (organization_id, id),
  check (origin_city_id <> destination_city_id)
);

create table public.shipment_legs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  shipment_id uuid not null,
  sequence_number integer not null check (sequence_number > 0),
  transport_mode text not null check (transport_mode in ('road', 'sea', 'air')),
  origin_city_id text not null,
  destination_city_id text not null,
  carrier_name text,
  status text not null default 'planned' check (status in ('planned', 'in_transit', 'completed', 'delayed')),
  planned_departure timestamptz,
  planned_arrival timestamptz,
  created_at timestamptz not null default now(),
  unique (shipment_id, sequence_number),
  foreign key (organization_id, shipment_id)
    references public.shipments(organization_id, id) on delete cascade,
  check (origin_city_id <> destination_city_id)
);

create table public.shipment_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  shipment_id uuid not null,
  event_type text not null,
  status text,
  source text not null default 'user' check (source in ('user', 'telematics', 'carrier_api', 'system')),
  location_city_id text,
  occurred_at timestamptz not null default now(),
  actor_id uuid references auth.users(id) on delete set null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  foreign key (organization_id, shipment_id)
    references public.shipments(organization_id, id) on delete cascade
);

create index shipments_org_created_idx on public.shipments (organization_id, created_at desc);
create index shipments_org_status_idx on public.shipments (organization_id, status);
create index shipment_legs_shipment_sequence_idx on public.shipment_legs (shipment_id, sequence_number);
create index shipment_events_shipment_time_idx on public.shipment_events (shipment_id, occurred_at desc);

create table public.shipment_documents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  shipment_id uuid not null,
  document_type text not null check (document_type in ('pod', 'bill_of_lading', 'cmr', 'other')),
  file_name text not null,
  object_path text not null unique,
  content_type text not null,
  file_size_bytes bigint not null check (file_size_bytes between 1 and 20971520),
  uploaded_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  foreign key (organization_id, shipment_id)
    references public.shipments(organization_id, id) on delete cascade
);

create index shipment_documents_shipment_type_idx
  on public.shipment_documents (shipment_id, document_type);

create or replace function public.is_org_member(target_org uuid)
returns boolean
language sql
stable
security definer
set search_path = public
set row_security = off
as $$
  select exists (
    select 1
    from public.organization_members m
    where m.organization_id = target_org
      and m.user_id = auth.uid()
  );
$$;

create or replace function public.has_org_role(target_org uuid, allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
set row_security = off
as $$
  select exists (
    select 1
    from public.organization_members m
    where m.organization_id = target_org
      and m.user_id = auth.uid()
      and m.role = any (allowed_roles)
  );
$$;

create or replace function public.storage_path_org_id(object_name text)
returns uuid
language plpgsql
immutable
set search_path = public
as $$
begin
  return split_part(object_name, '/', 1)::uuid;
exception
  when invalid_text_representation then
    return null;
end;
$$;

create or replace function public.create_organization_with_owner(organization_name text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  new_organization_id uuid;
  current_user_id uuid := auth.uid();
begin
  if current_user_id is null then
    raise exception 'Authentication is required to create an organization.';
  end if;
  if char_length(btrim(organization_name)) not between 2 and 120 then
    raise exception 'Organization name must contain between 2 and 120 characters.';
  end if;

  insert into public.organizations (name, created_by)
  values (btrim(organization_name), current_user_id)
  returning id into new_organization_id;

  insert into public.organization_members (organization_id, user_id, role)
  values (new_organization_id, current_user_id, 'owner');

  return new_organization_id;
end;
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.record_shipment_event()
returns trigger
language plpgsql
security definer
set search_path = public
set row_security = off
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.shipment_events (
      organization_id, shipment_id, event_type, status, actor_id, details
    ) values (
      new.organization_id,
      new.id,
      'shipment.created',
      new.status,
      auth.uid(),
      jsonb_build_object('reference', new.reference)
    );
    return new;
  end if;

  if old.status is distinct from new.status then
    insert into public.shipment_events (
      organization_id, shipment_id, event_type, status, actor_id, details
    ) values (
      new.organization_id,
      new.id,
      'shipment.status_changed',
      new.status,
      auth.uid(),
      jsonb_build_object('previous_status', old.status)
    );
  end if;
  return new;
end;
$$;

create or replace function public.require_pod_before_delivery()
returns trigger
language plpgsql
security definer
set search_path = public
set row_security = off
as $$
begin
  if new.status = 'delivered'
    and old.status is distinct from 'delivered'
    and not exists (
      select 1
      from public.shipment_documents d
      where d.organization_id = new.organization_id
        and d.shipment_id = new.id
        and d.document_type = 'pod'
    )
  then
    raise exception 'POD_REQUIRED: attach proof of delivery before marking this shipment delivered.';
  end if;
  return new;
end;
$$;

create trigger shipments_set_updated_at
before update on public.shipments
for each row execute function public.set_updated_at();

create trigger shipments_require_pod
before update of status on public.shipments
for each row execute function public.require_pod_before_delivery();

create trigger shipments_record_event
after insert or update of status on public.shipments
for each row execute function public.record_shipment_event();

alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.shipments enable row level security;
alter table public.shipment_legs enable row level security;
alter table public.shipment_events enable row level security;
alter table public.shipment_documents enable row level security;

create policy organizations_read_member
  on public.organizations for select to authenticated
  using (public.is_org_member(id));
create policy organizations_update_admin
  on public.organizations for update to authenticated
  using (public.has_org_role(id, array['owner', 'admin']))
  with check (public.has_org_role(id, array['owner', 'admin']));

create policy organization_members_read_self_or_admin
  on public.organization_members for select to authenticated
  using (
    user_id = auth.uid()
    or public.has_org_role(organization_id, array['owner', 'admin'])
  );

create policy shipments_read_member
  on public.shipments for select to authenticated
  using (public.is_org_member(organization_id));
create policy shipments_insert_dispatch
  on public.shipments for insert to authenticated
  with check (public.has_org_role(organization_id, array['owner', 'admin', 'dispatcher']));
create policy shipments_update_dispatch
  on public.shipments for update to authenticated
  using (public.has_org_role(organization_id, array['owner', 'admin', 'dispatcher']))
  with check (public.has_org_role(organization_id, array['owner', 'admin', 'dispatcher']));
create policy shipments_delete_admin
  on public.shipments for delete to authenticated
  using (public.has_org_role(organization_id, array['owner', 'admin']));

create policy shipment_legs_read_member
  on public.shipment_legs for select to authenticated
  using (public.is_org_member(organization_id));
create policy shipment_legs_write_dispatch
  on public.shipment_legs for all to authenticated
  using (public.has_org_role(organization_id, array['owner', 'admin', 'dispatcher']))
  with check (public.has_org_role(organization_id, array['owner', 'admin', 'dispatcher']));

create policy shipment_events_read_member
  on public.shipment_events for select to authenticated
  using (public.is_org_member(organization_id));
create policy shipment_events_insert_dispatch
  on public.shipment_events for insert to authenticated
  with check (public.has_org_role(organization_id, array['owner', 'admin', 'dispatcher']));

create policy shipment_documents_read_member
  on public.shipment_documents for select to authenticated
  using (public.is_org_member(organization_id));
create policy shipment_documents_insert_dispatch
  on public.shipment_documents for insert to authenticated
  with check (public.has_org_role(organization_id, array['owner', 'admin', 'dispatcher']));

grant select, update on public.organizations to authenticated;
grant select on public.organization_members to authenticated;
grant select, insert, update, delete on public.shipments to authenticated;
grant select, insert, update, delete on public.shipment_legs to authenticated;
grant select, insert on public.shipment_events to authenticated;
grant select, insert on public.shipment_documents to authenticated;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.has_org_role(uuid, text[]) to authenticated;
grant execute on function public.create_organization_with_owner(text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'shipment-documents',
  'shipment-documents',
  false,
  20971520,
  array['application/pdf', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy shipment_files_read_member
  on storage.objects for select to authenticated
  using (
    bucket_id = 'shipment-documents'
    and public.is_org_member(public.storage_path_org_id(name))
  );
create policy shipment_files_insert_dispatch
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'shipment-documents'
    and public.has_org_role(
      public.storage_path_org_id(name),
      array['owner', 'admin', 'dispatcher']
    )
  );
create policy shipment_files_delete_dispatch
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'shipment-documents'
    and public.has_org_role(
      public.storage_path_org_id(name),
      array['owner', 'admin', 'dispatcher']
    )
  );

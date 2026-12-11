alter table public.shipments
  add column tracking_token uuid not null default gen_random_uuid();

create unique index shipments_tracking_token_idx
  on public.shipments (tracking_token);

create or replace function public.get_public_shipment_tracking(tracking_code uuid)
returns table (
  reference text,
  status text,
  origin_city_id text,
  destination_city_id text,
  progress numeric,
  eta timestamptz,
  updated_at timestamptz
)
language sql
stable
security definer
set search_path = public, pg_temp
set row_security = off
as $$
  select
    s.reference,
    s.status,
    s.origin_city_id,
    s.destination_city_id,
    s.progress,
    s.eta,
    s.updated_at
  from public.shipments s
  where s.tracking_token = tracking_code;
$$;

revoke all on function public.get_public_shipment_tracking(uuid) from public;
grant execute on function public.get_public_shipment_tracking(uuid) to anon, authenticated;

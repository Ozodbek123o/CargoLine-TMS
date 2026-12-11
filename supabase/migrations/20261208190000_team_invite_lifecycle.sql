-- Preserve invite history while allowing a fresh invitation after acceptance or revocation.
alter table public.organization_invites
  drop constraint if exists organization_invites_organization_id_email_key;

create unique index if not exists organization_invites_pending_email_idx
  on public.organization_invites (organization_id, lower(email))
  where status = 'pending';

-- Ensure existing deployments also stream team changes over Supabase Realtime.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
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

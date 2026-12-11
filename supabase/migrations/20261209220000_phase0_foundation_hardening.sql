-- Phase 0: enforce least-privilege execute access for foundation RPC helpers.

revoke all on function public.is_org_member(uuid) from public;
grant execute on function public.is_org_member(uuid) to authenticated;

revoke all on function public.has_org_role(uuid, text[]) from public;
grant execute on function public.has_org_role(uuid, text[]) to authenticated;

revoke all on function public.storage_path_org_id(text) from public;
grant execute on function public.storage_path_org_id(text) to authenticated;

revoke all on function public.storage_path_shipment_id(text) from public;
grant execute on function public.storage_path_shipment_id(text) to authenticated;

revoke all on function public.create_organization_with_owner(text) from public;
grant execute on function public.create_organization_with_owner(text) to authenticated;

revoke all on function public.accept_pending_organization_invites() from public;
grant execute on function public.accept_pending_organization_invites() to authenticated;

revoke all on function public.update_organization_member_role(uuid, uuid, text) from public;
grant execute on function public.update_organization_member_role(uuid, uuid, text) to authenticated;

revoke all on function public.get_public_shipment_tracking(uuid) from public;
grant execute on function public.get_public_shipment_tracking(uuid) to anon, authenticated;

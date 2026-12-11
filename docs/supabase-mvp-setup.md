# CargoLine TMS Supabase MVP setup

## 1. Create a Supabase project

Create a Supabase project and copy its Project URL and publishable/anon key into a local `.env` file using `.env.example` as the template. Never put a `service_role` key in a browser environment variable.

## 2. Apply the database migration

Apply the migrations in `supabase/migrations/` in filename order with the Supabase CLI, or run each SQL file in that order in the Supabase SQL Editor:

1. `20261205150000_product_foundation.sql` creates organization memberships, tenant-scoped shipments, multimodal leg records, audit events, document metadata, Row Level Security policies, and a private POD storage bucket.
2. `20261208120000_fleet_incidents_team.sql` adds tenant-scoped fleet units, incidents, invitations, team role RPCs, and Realtime publication for organization data.
3. `20261208190000_team_invite_lifecycle.sql` upgrades existing invitation constraints so revoked/accepted invitations can be reissued, and enables Realtime updates for team membership and invitations.
4. `20261208200000_profile_avatars.sql` adds owner-restricted avatar uploads in a public image bucket.
5. `20261208210000_public_shipment_tracking.sql` adds unguessable shipment tracking tokens and the restricted public tracking RPC used by `/track`.
6. `20261209003000_role_based_driver_workspaces.sql` adds the driver role and profile, assigns driver accounts to vehicles, restricts driver data access, and enables driver POD/status workflows.

The Fleet page and Emergency Center write to organization records in Supabase mode. Organization owners and admins can invite members, change roles, and revoke pending invitations from Settings → Team. Invitees are added when they next authenticate with the invited email address.

To onboard a driver, invite their email with the Driver role and have them sign in. A fleet manager, owner, or admin can then assign that account to a vehicle in Fleet; dispatchers can assign available vehicles to shipments. Drivers sign in to a mobile-friendly workspace and only receive shipments assigned to their vehicle in the active organization.

## 3. Configure authentication

Enable email/password authentication in Supabase Auth. Set the local site URL and allowed redirect URLs for the Vite development address and the eventual production domain. If email confirmation is enabled, confirm the account before creating its organization.

## 4. Start the app

Restart Vite after changing `.env`:

```powershell
npm run dev
```

With both Supabase variables present, the app requires sign-in and an organization. Without either variable, it runs explicitly as a local demo; demo records are not sent to Supabase.

## Product data boundaries

Shipment reads and writes are scoped to the signed-in organization and enforced again by database RLS. Shipment status changes are recorded as append-only events. The database refuses the `delivered` status until a POD document is attached. The browser only receives the Supabase publishable/anon key; access is controlled by user sessions and RLS.

Customer tracking links can be copied from the Orders table after applying all migrations. The public `/track` page only returns the shipment reference, status, route, progress, ETA, and last update for the matching random token; it does not expose customer names, cargo descriptions, prices, or driver details.

Driver accounts do not have direct shipment-table access. Their assigned trips and status changes use scoped database functions; POD uploads are limited to assigned shipments and proof-of-delivery documents.

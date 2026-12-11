import type { NavTab, UserRole } from '../types/tms';
import type { OrganizationRole } from '../context/SupabaseAuthContext';

export type WorkspaceRole = OrganizationRole | UserRole | null;

const ALL_STAFF_TABS: NavTab[] = [
  'dashboard',
  'tracking',
  'routes',
  'emergency',
  'analytics',
  'reports',
  'orders',
  'fleet',
  'finance',
  'warehouse',
  'documents',
  'hr',
  'crm',
  'chat',
  'settings',
];

const ROLE_TABS: Partial<Record<Exclude<WorkspaceRole, null>, NavTab[]>> = {
  Dispatcher: ['dashboard', 'tracking', 'routes', 'emergency', 'analytics', 'reports', 'orders', 'chat', 'settings'],
  dispatcher: ['dashboard', 'tracking', 'routes', 'emergency', 'analytics', 'reports', 'orders', 'chat', 'settings'],
  'Fleet Manager': ['dashboard', 'tracking', 'fleet', 'chat', 'settings'],
  fleet_manager: ['dashboard', 'tracking', 'fleet', 'chat', 'settings'],
  viewer: ['dashboard', 'tracking', 'analytics', 'reports'],
};

export function getStaffTabs(role: WorkspaceRole): NavTab[] {
  if (role === 'Admin' || role === 'owner' || role === 'admin') {
    return ALL_STAFF_TABS;
  }
  if (!role) return [];
  return ROLE_TABS[role] ?? [];
}

export function canAccessStaffTab(role: WorkspaceRole, tab: NavTab): boolean {
  return getStaffTabs(role).includes(tab);
}

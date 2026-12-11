import { describe, expect, it } from 'vitest';
import { canAccessStaffTab, getStaffTabs } from './roleAccess';

describe('role-specific staff navigation', () => {
  it('limits dispatchers to dispatch work and keeps fleet management separate', () => {
    expect(canAccessStaffTab('dispatcher', 'orders')).toBe(true);
    expect(canAccessStaffTab('dispatcher', 'chat')).toBe(true);
    expect(canAccessStaffTab('dispatcher', 'fleet')).toBe(false);
    expect(canAccessStaffTab('fleet_manager', 'fleet')).toBe(true);
    expect(canAccessStaffTab('fleet_manager', 'orders')).toBe(false);
    expect(canAccessStaffTab('fleet_manager', 'chat')).toBe(true);
  });

  it('keeps drivers outside the staff workspace and preserves admin access', () => {
    expect(getStaffTabs('driver')).toEqual([]);
    expect(getStaffTabs('Driver')).toEqual([]);
    expect(getStaffTabs(null)).toEqual([]);
    expect(canAccessStaffTab('admin', 'settings')).toBe(true);
    expect(canAccessStaffTab('admin', 'orders')).toBe(true);
    expect(canAccessStaffTab('owner', 'hr')).toBe(true);
  });

  it('limits viewers to read-only workspace pages', () => {
    expect(getStaffTabs('viewer')).toEqual(['dashboard', 'tracking', 'analytics', 'reports']);
    expect(canAccessStaffTab('viewer', 'orders')).toBe(false);
    expect(canAccessStaffTab('viewer', 'settings')).toBe(false);
    expect(canAccessStaffTab('viewer', 'chat')).toBe(false);
    expect(canAccessStaffTab('owner', 'chat')).toBe(true);
  });

  it('keeps privileged business pages away from operational staff', () => {
    expect(canAccessStaffTab('admin', 'finance')).toBe(true);
    expect(canAccessStaffTab('owner', 'warehouse')).toBe(true);
    expect(canAccessStaffTab('admin', 'crm')).toBe(true);
    expect(canAccessStaffTab('dispatcher', 'hr')).toBe(false);
    expect(canAccessStaffTab('fleet_manager', 'finance')).toBe(false);
  });
});

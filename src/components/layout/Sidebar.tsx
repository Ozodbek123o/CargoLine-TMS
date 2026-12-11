import React from 'react';
import {
  AlertTriangle,
  BarChart3,
  Building2,
  ClipboardList,
  DollarSign,
  FileText,
  LayoutDashboard,
  MapPin,
  MessageCircle,
  Route,
  Settings,
  ShieldCheck,
  Truck,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { useTMS } from '../../context/TMSContext';
import { useSupabaseAuth } from '../../context/SupabaseAuthContext';
import { getStaffTabs } from '../../utils/roleAccess';
import type { NavTab } from '../../types/tms';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { activeTab, setActiveTab, t, incidents, orders, settings, role } = useTMS();
  const auth = useSupabaseAuth();

  const activeIncidentsCount = incidents.filter((i) => !i.resolved).length;
  const pendingOrdersCount = orders.filter((o) => o.status === 'pending' || o.status === 'delayed').length;
  const compact = settings.compactSidebar;

  const allowedTabs = new Set(
    getStaffTabs(auth.mode === 'supabase' ? auth.organizationRole : role)
  );
  const allNavItems: {
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    badgeTone?: 'red' | 'amber';
  }[] = [
    { id: 'dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { id: 'tracking', label: t.nav.tracking, icon: MapPin },
    { id: 'routes', label: t.nav.routes, icon: Route },
    {
      id: 'emergency',
      label: t.nav.emergency,
      icon: AlertTriangle,
      badge: activeIncidentsCount > 0 ? activeIncidentsCount : undefined,
      badgeTone: 'red',
    },
    { id: 'analytics', label: t.nav.analytics, icon: BarChart3 },
    { id: 'reports', label: t.nav.reports, icon: FileText },
    {
      id: 'orders',
      label: t.nav.orders,
      icon: ClipboardList,
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
      badgeTone: 'amber',
    },
    { id: 'fleet', label: t.nav.fleet, icon: Truck },
    { id: 'finance', label: t.nav.finance, icon: DollarSign },
    { id: 'warehouse', label: t.nav.warehouse, icon: Building2 },
    { id: 'documents', label: t.nav.documents, icon: FileText },
    { id: 'hr', label: t.nav.hr, icon: Users },
    { id: 'crm', label: t.nav.crm, icon: UserRound },
    { id: 'chat', label: t.nav.chat, icon: MessageCircle },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];
  const navItems = allNavItems.filter((item) => allowedTabs.has(item.id));

  const handleSelect = (id: NavTab) => {
    setActiveTab(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] backdrop-blur-xl transition-all duration-300 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${compact ? 'w-20' : 'w-64'}`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-4 pt-5 pb-4">
          <button
            onClick={() => handleSelect('dashboard')}
            className={`flex items-center gap-3 text-left ${compact ? 'mx-auto' : ''}`}
          >
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 shadow-[0_0_24px_rgba(245,158,11,0.45)]">
              <span className="pointer-events-none absolute -inset-1 rounded-2xl border border-amber-400/40 animate-spin-orbit" />
              <svg viewBox="0 0 36 36" className="h-7 w-7 text-slate-950" fill="none">
                <circle cx="18" cy="18" r="12" stroke="currentColor" strokeWidth="1.8" opacity="0.35" />
                <path
                  d="M6 17h15l3 4h4v5h-3m-13 0h8m-10 0a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm12 0a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M7 11c4-3 11-4 17-2"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            {!compact && (
              <div className="min-w-0">
                <div className="font-display text-lg font-extrabold tracking-tight leading-none">
                  <span>CargoLine</span>
                  <span style={{ color: 'var(--accent-bright)' }}>TMS</span>
                </div>
                <p className="mt-1 truncate text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.brand.subtitle}
                </p>
              </div>
            )}
          </button>

          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-white/5 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                title={compact ? item.label : undefined}
                className={`group relative flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'tms-nav-active text-[var(--text-primary)]'
                    : 'border border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]'
                } ${compact ? 'justify-center px-2' : ''}`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                    isActive
                      ? 'text-[var(--accent-bright)]'
                      : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
                  }`}
                />
                {!compact && <span className="flex-1 truncate text-left">{item.label}</span>}
                {!compact && item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold font-mono-num ${
                      item.badgeTone === 'red'
                        ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
                {compact && item.badge !== undefined && (
                  <span
                    className={`absolute right-2 top-2 h-2 w-2 rounded-full ${
                      item.badgeTone === 'red' ? 'bg-red-500' : 'bg-amber-400'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Safe City Card */}
        <div className="p-3">
          {compact ? (
            <div
              title={`${t.brand.badgeTop} ${t.brand.badgeBottom}`}
              className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-glow)] bg-[var(--accent-soft)]"
            >
              <ShieldCheck className="h-5 w-5 text-[var(--accent-bright)]" />
            </div>
          ) : (
            <div className="tms-card relative overflow-hidden rounded-2xl border border-[var(--border-glow)] p-4 text-center">
              <div
                className="pointer-events-none absolute inset-x-0 -top-6 h-16 opacity-40 blur-xl"
                style={{ background: 'var(--accent)' }}
              />
              <div className="relative mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-glow)] bg-[var(--accent-soft)] shadow-[0_0_20px_var(--accent-glow)]">
                <ShieldCheck className="h-6 w-6 text-[var(--accent-bright)]" />
              </div>
              <div className="relative font-display text-sm font-bold leading-snug">
                <p>{t.brand.badgeTop}</p>
                <p style={{ color: 'var(--accent-bright)' }}>{t.brand.badgeBottom}</p>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

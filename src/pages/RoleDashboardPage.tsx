import React from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, Package, Truck } from 'lucide-react';
import { useSupabaseAuth } from '../context/SupabaseAuthContext';
import { useTMS } from '../context/TMSContext';
import { DashboardPage } from './DashboardPage';

export const RoleDashboardPage: React.FC = () => {
  const auth = useSupabaseAuth();
  const {
    role,
    t,
    orders,
    trucks,
    shipmentDataStatus,
    getCityName,
    setActiveTab,
  } = useTMS();
  const workspaceRole = auth.mode === 'supabase' ? auth.organizationRole : role;

  if (workspaceRole !== 'dispatcher' && workspaceRole !== 'Dispatcher' &&
      workspaceRole !== 'fleet_manager' && workspaceRole !== 'Fleet Manager') {
    return <DashboardPage />;
  }

  if (workspaceRole === 'fleet_manager' || workspaceRole === 'Fleet Manager') {
    const maintenance = trucks.filter((truck) => truck.status === 'maintenance');
    const active = trucks.filter((truck) => truck.status === 'on_route' || truck.status === 'delayed');
    const available = trucks.filter((truck) => truck.status === 'idle');
    return (
      <div className="space-y-5">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Avtopark ish maydoni</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Transport vositalari, haydovchilar taqsimoti va texnik xizmat holati.
          </p>
        </div>
        <section className="grid gap-4 sm:grid-cols-3">
          {[
            { label: t.fleet.onRouteCount, value: active.length, icon: Truck, tone: 'text-sky-400' },
            { label: t.fleet.idleCount, value: available.length, icon: CheckCircle2, tone: 'text-emerald-400' },
            { label: t.fleet.maintenanceCount, value: maintenance.length, icon: AlertTriangle, tone: 'text-amber-400' },
          ].map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="tms-card rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
                {label}<Icon className={`h-4 w-4 ${tone}`} />
              </div>
              <p className="mt-2 font-mono-num text-3xl font-extrabold">
                {shipmentDataStatus === 'ready' || shipmentDataStatus === 'demo' ? value : '—'}
              </p>
            </div>
          ))}
        </section>
        <section className="tms-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">{t.fleet.title}</h2>
            <button onClick={() => setActiveTab('fleet')} className="text-xs font-bold text-[var(--accent-bright)]">
              {t.fleet.title} <ArrowRight className="inline h-3.5 w-3.5" />
            </button>
          </div>
          {trucks.slice(0, 6).map((truck) => (
            <div key={truck.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] py-3 text-sm">
              <span className="font-semibold">{truck.code} · {truck.plate}</span>
              <span className="text-xs text-[var(--text-secondary)]">
                {truck.driverName} · {truck.status.replace('_', ' ')}
              </span>
            </div>
          ))}
          {trucks.length === 0 && (
            <p className="text-sm text-[var(--text-secondary)]">{t.dashboard.noShipmentsYet}</p>
          )}
        </section>
      </div>
    );
  }

  const queue = orders.filter((order) => order.status === 'pending' || order.status === 'delayed');
  const delayedCount = orders.filter((order) => order.status === 'delayed').length;
  const unassignedCount = orders.filter((order) => !order.assignedTruckId && order.status !== 'delivered').length;
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Dispetcher ish maydoni</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Buyurtmalarni taqsimlash, yo‘l jarayonini kuzatish va kechikishlarni tez hal qilish.
        </p>
      </div>
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { label: t.orders.pending, value: queue.length, icon: Package, tone: 'text-amber-400' },
          { label: t.orders.delayed, value: delayedCount, icon: AlertTriangle, tone: 'text-red-400' },
          { label: t.orders.unassigned, value: unassignedCount, icon: Truck, tone: 'text-sky-400' },
        ].map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="tms-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
              {label}<Icon className={`h-4 w-4 ${tone}`} />
            </div>
            <p className="mt-2 font-mono-num text-3xl font-extrabold">
              {shipmentDataStatus === 'ready' || shipmentDataStatus === 'demo' ? value : '—'}
            </p>
          </div>
        ))}
      </section>
      <section className="tms-card rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold">{t.orders.title}</h2>
          <button onClick={() => setActiveTab('orders')} className="text-xs font-bold text-[var(--accent-bright)]">
            {t.dashboard.viewAllOrders} <ArrowRight className="inline h-3.5 w-3.5" />
          </button>
        </div>
        {queue.slice(0, 8).map((order) => (
          <button
            key={order.id}
            onClick={() => setActiveTab('orders')}
            className="flex w-full flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] py-3 text-left"
          >
            <span>
              <span className="font-mono-num text-xs font-bold text-[var(--accent-bright)]">{order.id}</span>
              <span className="ml-3 text-sm font-semibold">{getCityName(order.originCityId)} → {getCityName(order.destCityId)}</span>
            </span>
            <span className="text-xs text-[var(--text-secondary)]">
              {order.status === 'delayed' ? t.orders.delayed : t.orders.pending}
            </span>
          </button>
        ))}
        {queue.length === 0 && <p className="text-sm text-[var(--text-secondary)]">{t.dashboard.noShipmentsYet}</p>}
      </section>
    </div>
  );
};

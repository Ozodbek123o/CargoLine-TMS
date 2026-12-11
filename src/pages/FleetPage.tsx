import React, { useState } from 'react';
import {
  CheckCircle2,
  Fuel,
  Gauge,
  MapPin,
  Phone,
  Plane,
  Plus,
  Ship,
  Thermometer,
  Truck as TruckIcon,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useTMS } from '../context/TMSContext';

export const FleetPage: React.FC = () => {
  const {
    t,
    trucks,
    shipmentDataStatus,
    canManageFleet,
    addTruck,
    assignDriver,
    updateTruckStatus,
    setSelectedTruckId,
    setActiveTab,
    getCityName,
    showToast,
    teamMembers,
  } = useTMS();

  const [addOpen, setAddOpen] = useState(false);
  const [addingTruck, setAddingTruck] = useState(false);
  const [code, setCode] = useState('#7880');
  const [plate, setPlate] = useState('01 A 880 AA');
  const [model, setModel] = useState('Volvo FH16 Aero');
  const [driverName, setDriverName] = useState('');
  const [driverPhone, setDriverPhone] = useState('+998 90 ');

  const onRouteCount = trucks.filter((tr) => tr.status === 'on_route' || tr.status === 'delayed').length;
  const idleCount = trucks.filter((tr) => tr.status === 'idle' || tr.status === 'delivered').length;
  const maintCount = trucks.filter((tr) => tr.status === 'maintenance').length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!driverName.trim() || !plate.trim() || addingTruck) return;
    setAddingTruck(true);
    void addTruck({
      code: code.trim(),
      plate: plate.trim(),
      model: model.trim(),
      driverName: driverName.trim(),
      driverPhone: driverPhone.trim(),
    }).then(() => {
      setDriverName('');
      setAddOpen(false);
    }).catch((error: unknown) => {
      showToast(error instanceof Error ? error.message : 'Vehicle could not be added.', 'warning');
    }).finally(() => {
      setAddingTruck(false);
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold">{t.fleet.title}</h1>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{t.fleet.subtitle}</p>
        </div>
        <button
          onClick={() => setAddOpen(true)}
          disabled={!canManageFleet || shipmentDataStatus === 'loading' || addingTruck}
          title={!canManageFleet ? t.settings.permissionRequired : undefined}
          className="tms-glow-btn inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-white"
        >
          <Plus className="h-4 w-4" />
          <span>{t.fleet.addTruck}</span>
        </button>
      </div>

      {/* 4 Summary Pills */}
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <div className="tms-card animate-stagger-1 rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-[var(--border-glow)]">
          <div className="text-xs font-semibold text-[var(--text-secondary)]">{t.fleet.totalVehicles}</div>
          <div className="mt-1.5 font-mono-num text-3xl font-extrabold">{trucks.length}</div>
        </div>
        <div className="tms-card animate-stagger-2 rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-[var(--border-glow)]">
          <div className="text-xs font-semibold text-sky-400">{t.fleet.onRouteCount}</div>
          <div className="mt-1.5 font-mono-num text-3xl font-extrabold">{onRouteCount}</div>
        </div>
        <div className="tms-card animate-stagger-3 rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-[var(--border-glow)]">
          <div className="text-xs font-semibold text-emerald-400">{t.fleet.idleCount}</div>
          <div className="mt-1.5 font-mono-num text-3xl font-extrabold">{idleCount}</div>
        </div>
        <div className="tms-card animate-stagger-4 rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-[var(--border-glow)]">
          <div className="text-xs font-semibold text-amber-400">{t.fleet.maintenanceCount}</div>
          <div className="mt-1.5 font-mono-num text-3xl font-extrabold">{maintCount}</div>
        </div>
      </div>

      {/* Fleet Cards Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {trucks.map((tr) => (
          <div
            key={tr.id}
            className="tms-card flex flex-col justify-between rounded-2xl p-6 transition duration-300 hover:-translate-y-1 hover:border-[var(--border-glow)] hover:shadow-[0_14px_32px_-12px_var(--accent-glow)]"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                      tr.mode === 'air'
                        ? 'bg-violet-500/15 text-violet-400'
                        : tr.mode === 'sea'
                        ? 'bg-amber-500/15 text-amber-400'
                        : 'bg-sky-500/15 text-sky-400'
                    }`}
                  >
                    {tr.mode === 'air' ? (
                      <Plane className={`h-6 w-6 ${tr.status === 'on_route' ? 'animate-float-gentle' : ''}`} />
                    ) : tr.mode === 'sea' ? (
                      <Ship className={`h-6 w-6 ${tr.status === 'on_route' ? 'animate-float-gentle' : ''}`} />
                    ) : (
                      <TruckIcon className={`h-6 w-6 ${tr.status === 'on_route' ? 'animate-truck-live' : ''}`} />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-base font-extrabold">{tr.code}</span>
                      <span className="rounded border border-[var(--border-subtle)] px-1.5 py-0.5 font-mono-num text-[11px] text-[var(--text-secondary)]">
                        {tr.plate}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">{tr.model}</p>
                  </div>
                </div>

                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    tr.status === 'on_route'
                      ? 'bg-sky-500/15 text-sky-400'
                      : tr.status === 'delayed'
                      ? 'bg-red-500/15 text-red-400'
                      : tr.status === 'maintenance'
                      ? 'bg-amber-500/15 text-amber-400'
                      : 'bg-emerald-500/15 text-emerald-400'
                  }`}
                >
                  {tr.status.replace('_', ' ')}
                </span>
              </div>

              {/* Driver & Route */}
              <div className="mt-4 space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <User className="h-3.5 w-3.5 text-amber-400" />
                    {tr.driverName}
                  </span>
                  <span className="flex items-center gap-1 text-[var(--text-muted)]">
                    <Phone className="h-3 w-3" />
                    {tr.driverPhone || '—'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                  <MapPin className="h-3.5 w-3.5 text-sky-400" />
                  <span>
                    {getCityName(tr.originCityId)} → {getCityName(tr.destCityId)}
                  </span>
                </div>
              </div>

              {canManageFleet && shipmentDataStatus !== 'demo' && (
                <label className="mt-3 block text-xs font-semibold text-[var(--text-secondary)]">
                  {t.settings.driver}
                  <select
                    value={tr.driverUserId ?? ''}
                    onChange={(event) => {
                      void assignDriver(tr.id, event.target.value || null).catch((error: unknown) =>
                        showToast(
                          error instanceof Error ? error.message : 'Haydovchini biriktirib bo‘lmadi.',
                          'warning'
                        )
                      );
                    }}
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                  >
                    <option value="">Biriktirilmagan</option>
                    {teamMembers
                      .filter((member) => member.role === 'driver')
                      .map((member) => (
                        <option key={member.userId} value={member.userId}>
                          {member.displayName ?? member.email ?? member.userId.slice(0, 8)}
                        </option>
                      ))}
                  </select>
                </label>
              )}

              {/* Telemetry strip */}
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg border border-[var(--border-subtle)] py-2">
                  <div className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                    <Gauge className="h-3 w-3 text-sky-400" />
                    {t.tracking.speed}
                  </div>
                  <div className="mt-0.5 font-mono-num font-bold">
                    {tr.speedKmh} {t.common.kmh}
                  </div>
                </div>
                <div className="rounded-lg border border-[var(--border-subtle)] py-2">
                  <div className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                    <Fuel className="h-3 w-3 text-amber-400" />
                    {t.tracking.fuel}
                  </div>
                  <div className="mt-0.5 font-mono-num font-bold">{tr.fuelPercent}%</div>
                </div>
                <div className="rounded-lg border border-[var(--border-subtle)] py-2">
                  <div className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                    <Thermometer className="h-3 w-3 text-emerald-400" />
                    {t.tracking.temp}
                  </div>
                  <div className="mt-0.5 font-mono-num font-bold">{tr.tempCelsius}°C</div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-4 flex items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
              <button
                onClick={() => {
                  setSelectedTruckId(tr.id);
                  setActiveTab('tracking');
                }}
                className="flex-1 rounded-xl border border-[var(--border-subtle)] py-2 text-xs font-bold transition hover:border-[var(--border-glow)] hover:text-[var(--accent-bright)]"
              >
                {t.fleet.assignRoute}
              </button>
              {tr.status !== 'maintenance' ? (
                <button
                  onClick={() => updateTruckStatus(tr.id, 'maintenance')}
                  disabled={!canManageFleet}
                  className="inline-flex items-center gap-1 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-400 hover:bg-amber-500/20"
                >
                  <Wrench className="h-3.5 w-3.5" />
                  <span>{t.fleet.setMaintenance}</span>
                </button>
              ) : (
                <button
                  onClick={() => updateTruckStatus(tr.id, 'idle')}
                  disabled={!canManageFleet}
                  className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/20"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{t.fleet.setAvailable}</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Vehicle Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleAdd}
            className="tms-card-strong w-full max-w-md space-y-4 rounded-2xl border border-[var(--border-subtle)] p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">{t.fleet.addTruckTitle}</h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.fleet.codeLabel}
                </label>
                <input
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.fleet.plateLabel}
                </label>
                <input
                  required
                  value={plate}
                  onChange={(e) => setPlate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.fleet.modelLabel}
                </label>
                <input
                  required
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.fleet.driverNameLabel}
                </label>
                <input
                  required
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  placeholder="Jasur Abdullayev"
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.fleet.driverPhoneLabel}
                </label>
                <input
                  required
                  value={driverPhone}
                  onChange={(e) => setDriverPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold"
              >
                {t.orders.cancel}
              </button>
              <button
                type="submit"
                disabled={!canManageFleet || shipmentDataStatus === 'loading'}
                className="tms-glow-btn rounded-xl px-5 py-2 text-xs font-bold text-white"
              >
                {t.fleet.addTruck}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

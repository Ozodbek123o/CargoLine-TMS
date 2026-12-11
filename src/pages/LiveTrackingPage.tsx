import React from 'react';
import {
  ArrowRight,
  Clock,
  Fuel,
  Gauge,
  MapPin,
  Pause,
  Phone,
  Play,
  Thermometer,
  Truck as TruckIcon,
  User,
} from 'lucide-react';
import { WorldMap } from '../components/map/WorldMap';
import { useTMS } from '../context/TMSContext';
import { getSelectedTruck } from '../utils/tracking';

export const LiveTrackingPage: React.FC = () => {
  const {
    t,
    trucks,
    selectedTruckId,
    setSelectedTruckId,
    setActiveTab,
    settings,
    updateSettings,
    getCityName,
  } = useTMS();

  const safeTrucks = Array.isArray(trucks) ? trucks : [];
  const activeFleet = safeTrucks.filter(
    (tr) => tr.status === 'on_route' || tr.status === 'delayed' || tr.status === 'delivered'
  );
  const selectedTruck = getSelectedTruck(safeTrucks, selectedTruckId);

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = selectedTruck
    ? circumference - (selectedTruck.progress / 100) * circumference
    : circumference;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-2xl font-extrabold">{t.tracking.title}</h1>
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold ${
              settings.autoRefreshTelemetry
                ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-400'
                : 'border-amber-500/35 bg-amber-500/15 text-amber-400'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                settings.autoRefreshTelemetry ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
            {settings.autoRefreshTelemetry ? t.tracking.realtime : t.tracking.paused}
            {settings.autoRefreshTelemetry && (
              <span className="ml-0.5 flex h-3 items-end gap-0.5">
                <span className="h-3 w-0.5 rounded-full bg-emerald-400 animate-eq-1" />
                <span className="h-3 w-0.5 rounded-full bg-emerald-400 animate-eq-2" />
                <span className="h-3 w-0.5 rounded-full bg-emerald-400 animate-eq-3" />
              </span>
            )}
          </span>
        </div>

        <button
          onClick={() =>
            updateSettings({ autoRefreshTelemetry: !settings.autoRefreshTelemetry })
          }
          className="tms-card inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition hover:border-[var(--border-glow)]"
        >
          {settings.autoRefreshTelemetry ? (
            <Pause className="h-3.5 w-3.5 text-amber-400" />
          ) : (
            <Play className="h-3.5 w-3.5 text-emerald-400" />
          )}
          <span>{t.tracking.simulateToggle}</span>
        </button>
      </div>

      {/* Main Map + Active Fleet Selector */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="relative h-[480px] sm:h-[550px] xl:col-span-9">
          <WorldMap
            mode="tracking"
            trucks={safeTrucks}
            selectedTruckId={selectedTruck?.id}
            onSelectTruck={setSelectedTruckId}
            className="h-full w-full"
          />

          {/* Floating Delivery Progress Card (positioned in bottom-left open space) */}
          {selectedTruck && (
            <div className="tms-card-strong animate-float-gentle absolute bottom-4 left-4 hidden w-48 rounded-2xl border border-[var(--border-subtle)] p-4 text-center sm:block">
              <p className="text-xs font-semibold text-[var(--text-secondary)]">
                {t.tracking.deliveryProgress}
              </p>
              <div className="relative mx-auto mt-3 flex h-28 w-28 items-center justify-center">
                <svg className="h-28 w-28 -rotate-90" viewBox="0 0 110 110">
                  <circle
                    cx="55"
                    cy="55"
                    r={radius}
                    fill="none"
                    stroke="rgba(148, 163, 184, 0.16)"
                    strokeWidth="10"
                  />
                  <circle
                    cx="55"
                    cy="55"
                    r={radius}
                    fill="none"
                    stroke={selectedTruck.status === 'delayed' ? '#ef4444' : '#10b981'}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono-num text-2xl font-extrabold">
                    {selectedTruck.progress}%
                  </span>
                </div>
              </div>
              {selectedTruck.isRerouted && (
                <span className="mt-2 inline-block rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400">
                  {t.tracking.reroutedBadge}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Active Fleet List */}
        <div className="tms-card flex flex-col rounded-2xl p-4 xl:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold">{t.tracking.activeFleetList}</h2>
            <span className="font-mono-num text-xs font-bold text-[var(--accent-bright)]">
              {activeFleet.length}
            </span>
          </div>
          {activeFleet.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 py-10 text-center">
              <TruckIcon className="h-8 w-8 text-[var(--text-muted)]" />
              <p className="text-xs text-[var(--text-secondary)]">
                {t.tracking.selectTruckHint}
              </p>
              <button
                onClick={() => setActiveTab('fleet')}
                className="tms-glow-btn rounded-xl px-4 py-2 text-xs font-bold text-white"
              >
                {t.nav.fleet}
              </button>
            </div>
          ) : (
            <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
              {activeFleet.map((tr) => {
                const isSelected = tr.id === selectedTruck?.id;
                return (
                  <button
                    key={tr.id}
                    onClick={() => setSelectedTruckId(tr.id)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? 'tms-nav-active'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-glow)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num text-sm font-bold">
                        {tr.code} <span className="text-[10px] uppercase text-[var(--text-muted)]">({tr.mode})</span>
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          tr.status === 'delayed'
                            ? 'bg-red-500/20 text-red-400'
                            : tr.status === 'delivered'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-sky-500/20 text-sky-400'
                        }`}
                      >
                        {tr.speedKmh} {t.common.kmh}
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
                      {getCityName(tr.originCityId)} → {getCityName(tr.destCityId)}
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-700/40">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${tr.progress}%`,
                            background: tr.status === 'delayed' ? '#ef4444' : '#10b981',
                          }}
                        />
                      </div>
                      <span className="font-mono-num text-[11px] font-semibold">
                        {tr.progress}%
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Route Timeline & Live Telemetry Bar (Mockup 2) */}
      {selectedTruck && (
        <div className="tms-card grid grid-cols-1 gap-4 rounded-2xl p-5 lg:grid-cols-12">
          {/* Route Departure -> Arrival -> Time Left */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4 lg:col-span-5 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display text-base font-bold">
                  {getCityName(selectedTruck.originCityId)}
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {t.tracking.departure}:{' '}
                  <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                    {selectedTruck.departureTime}
                  </span>
                </div>
              </div>
            </div>

            <ArrowRight className="hidden h-5 w-5 text-[var(--text-muted)] sm:block" />

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <TruckIcon className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display text-base font-bold">
                  {getCityName(selectedTruck.destCityId)}
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {t.tracking.arrivalEta}:{' '}
                  <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                    {selectedTruck.eta}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-[var(--text-secondary)]">{t.tracking.timeLeft}</div>
                <div className="font-mono-num text-base font-bold text-[var(--accent-bright)]">
                  {selectedTruck.timeLeft}
                </div>
              </div>
            </div>
          </div>

          {/* Driver & Vehicle Telemetry Metrics */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 lg:col-span-7">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                <Gauge className="h-3.5 w-3.5 text-sky-400" />
                {t.tracking.speed}
              </div>
              <div className="mt-1 font-mono-num text-sm font-bold">
                {selectedTruck.speedKmh} {t.common.kmh}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                <Fuel className="h-3.5 w-3.5 text-amber-400" />
                {t.tracking.fuel}
              </div>
              <div className="mt-1 font-mono-num text-sm font-bold">
                {selectedTruck.fuelPercent}%
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                <Thermometer className="h-3.5 w-3.5 text-emerald-400" />
                {t.tracking.temp}
              </div>
              <div className="mt-1 font-mono-num text-sm font-bold">
                {selectedTruck.tempCelsius}°C
              </div>
            </div>
            <div className="col-span-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                <User className="h-3.5 w-3.5 text-purple-400" />
                {t.tracking.driver}
              </div>
              <div className="mt-1 text-xs font-bold">{selectedTruck.driverName}</div>
              <div className="flex items-center gap-1 text-[10px] text-[var(--text-muted)]">
                <Phone className="h-2.5 w-2.5" />
                {selectedTruck.driverPhone}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

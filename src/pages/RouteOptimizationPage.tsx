import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Clock,
  Fuel,
  MapPin,
  Navigation,
  ShieldAlert,
} from 'lucide-react';
import { WorldMap } from '../components/map/WorldMap';
import { CITIES } from '../data/geography';
import { computeRouteOptions } from '../data/analytics';
import { useTMS } from '../context/TMSContext';

interface RouteLookup {
  key: string;
  status: 'loading' | 'live' | 'error';
  coordinates?: [number, number][];
  distanceKm?: number;
  durationMin?: number;
  error?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function formatDuration(minutes: number): string {
  if (minutes >= 24 * 60) {
    const days = Math.floor(minutes / (24 * 60));
    const hours = Math.floor((minutes % (24 * 60)) / 60);
    return `${days}d ${hours}h`;
  }
  const hours = Math.floor(minutes / 60);
  return `${hours}h ${(minutes % 60).toString().padStart(2, '0')}m`;
}

function parseOsrmRoute(payload: unknown) {
  if (!isRecord(payload) || payload.code !== 'Ok' || !Array.isArray(payload.routes)) {
    throw new Error('The routing service did not return a route.');
  }
  const firstRoute = payload.routes[0];
  if (
    !isRecord(firstRoute) ||
    typeof firstRoute.distance !== 'number' ||
    typeof firstRoute.duration !== 'number' ||
    !isRecord(firstRoute.geometry) ||
    !Array.isArray(firstRoute.geometry.coordinates)
  ) {
    throw new Error('The routing service returned invalid route geometry.');
  }

  const coordinates = firstRoute.geometry.coordinates.flatMap((point): [number, number][] => {
    if (
      !Array.isArray(point) ||
      typeof point[0] !== 'number' ||
      typeof point[1] !== 'number'
    ) {
      return [];
    }
    return [[point[1], point[0]]];
  });
  if (coordinates.length < 2) throw new Error('The route has no usable map coordinates.');

  return {
    coordinates,
    distanceKm: Math.round(firstRoute.distance / 1000),
    durationMin: Math.max(1, Math.round(firstRoute.duration / 60)),
  };
}

export const RouteOptimizationPage: React.FC = () => {
  const { t, language, openCreateOrderFromRoute, showToast } = useTMS();

  const [originId, setOriginId] = useState('tashkent');
  const [destId, setDestId] = useState('rotterdam');
  const [appliedPair, setAppliedPair] = useState({ originId: 'tashkent', destId: 'rotterdam' });
  const [preference, setPreference] = useState<'optimal' | 'fastest' | 'eco'>('optimal');
  const [routeLookup, setRouteLookup] = useState<RouteLookup | null>(null);
  const pairKey = `${appliedPair.originId}:${appliedPair.destId}`;
  const currentRouteLookup = routeLookup?.key === pairKey ? routeLookup : null;

  const routeOptions = useMemo(
    () => {
      const options = computeRouteOptions(appliedPair.originId, appliedPair.destId);
      if (routeLookup?.status !== 'live' || routeLookup.key !== pairKey) return options;
      return options.map((route) =>
        route.nameKey === 'optimal'
          ? {
              ...route,
              viaLabel: t.routes.roadNetwork,
              coordinates: routeLookup.coordinates,
              distanceKm: routeLookup.distanceKm ?? route.distanceKm,
              durationMin: routeLookup.durationMin ?? route.durationMin,
              durationLabel: formatDuration(routeLookup.durationMin ?? route.durationMin),
              fuelCostUsd: Math.round((routeLookup.distanceKm ?? route.distanceKm) * 1.35),
              distanceSource: 'osrm' as const,
            }
          : route
      );
    },
    [appliedPair.destId, appliedPair.originId, pairKey, routeLookup, t.routes.roadNetwork]
  );

  useEffect(() => {
    if (routeLookup?.status !== 'loading' || routeLookup.key !== pairKey) return;
    const controller = new AbortController();
    const origin = CITIES.find((city) => city.id === appliedPair.originId);
    const destination = CITIES.find((city) => city.id === appliedPair.destId);

    if (!origin || !destination) {
      setRouteLookup({ key: pairKey, status: 'error', error: 'Unknown route endpoint.' });
      return () => controller.abort();
    }

    const loadRoadRoute = async () => {
      try {
        const url =
          `https://router.project-osrm.org/route/v1/driving/` +
          `${origin.longitude},${origin.latitude};${destination.longitude},${destination.latitude}` +
          '?overview=full&geometries=geojson&steps=false';
        const response = await fetch(url, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) throw new Error(`Routing service request failed (${response.status}).`);
        const payload: unknown = await response.json();
        const route = parseOsrmRoute(payload);
        setRouteLookup({ key: pairKey, status: 'live', ...route });
        showToast(t.routes.liveRoadRoute, 'success');
      } catch (error) {
        if (controller.signal.aborted) return;
        const message = error instanceof Error ? error.message : 'Unknown routing service error.';
        setRouteLookup({ key: pairKey, status: 'error', error: message });
        showToast(t.routes.roadRouteUnavailable, 'warning');
      }
    };

    void loadRoadRoute();
    return () => controller.abort();
  }, [appliedPair.destId, appliedPair.originId, pairKey, routeLookup, showToast, t.routes.liveRoadRoute, t.routes.roadRouteUnavailable]);

  const [selectedRouteId, setSelectedRouteId] = useState<string>('route-optimal');

  const selectedRoute =
    routeOptions.find((r) => r.id === selectedRouteId) ?? routeOptions[0];

  const handleFindRoute = () => {
    if (originId === destId) {
      showToast('Select two different cities', 'warning');
      return;
    }
    setAppliedPair({ originId, destId });
    setRouteLookup({ key: `${originId}:${destId}`, status: 'loading' });
    const targetId = `route-${preference}`;
    setSelectedRouteId(targetId);
  };

  const handleSwap = () => {
    setOriginId(destId);
    setDestId(originId);
    setAppliedPair({ originId: destId, destId: originId });
  };

  const routeTitle = (key: 'optimal' | 'fastest' | 'eco') => {
    if (key === 'optimal') return t.routes.optimalRoute;
    if (key === 'fastest') return t.routes.fastestRoute;
    return t.routes.ecoRoute;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-extrabold">{t.routes.title}</h1>

        <select
          value={preference}
          onChange={(e) => {
            const val = e.target.value as 'optimal' | 'fastest' | 'eco';
            setPreference(val);
            setSelectedRouteId(`route-${val}`);
          }}
          className="tms-card rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-strong)] px-4 py-2 text-xs font-bold focus:border-[var(--border-glow)] focus:outline-none"
        >
          <option value="optimal">{t.routes.optimalRoute}</option>
          <option value="fastest">{t.routes.fastestRoute}</option>
          <option value="eco">{t.routes.ecoRoute}</option>
        </select>
      </div>

      {/* 3-Column Mockup 7 Layout */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left Controls */}
        <div className="space-y-4 xl:col-span-3">
          <div className="tms-card space-y-4 rounded-2xl p-5">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t.routes.from}
              </label>
              <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-sky-400" />
                <select
                  value={originId}
                  onChange={(e) => setOriginId(e.target.value)}
                  className="w-full bg-transparent text-sm font-semibold focus:outline-none"
                >
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                      {c.name[language]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-center">
              <button
                onClick={handleSwap}
                title={t.routes.swapCities}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition hover:border-[var(--border-glow)] hover:text-[var(--accent-bright)]"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t.routes.to}
              </label>
              <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-red-400" />
                <select
                  value={destId}
                  onChange={(e) => setDestId(e.target.value)}
                  className="w-full bg-transparent text-sm font-semibold focus:outline-none"
                >
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                      {c.name[language]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={handleFindRoute}
              disabled={currentRouteLookup?.status === 'loading'}
              className="tms-glow-btn flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white"
            >
              <span>{t.routes.findRoute}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <p aria-live="polite" className="min-h-8 text-xs text-[var(--text-secondary)]">
              {currentRouteLookup?.status === 'loading'
                ? t.routes.loadingRoadRoute
                : currentRouteLookup?.status === 'live'
                ? t.routes.liveRoadRoute
                : currentRouteLookup?.status === 'error'
                ? `${t.routes.roadRouteUnavailable}: ${currentRouteLookup.error}`
                : t.routes.estimatedRoadRoute}
            </p>
          </div>

          {/* Alternative Route Options List */}
          <div className="tms-card space-y-2.5 rounded-2xl p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              {t.routes.alternativeRoutes}
            </p>
            {routeOptions.map((r) => {
              const active = r.id === selectedRoute.id;
              return (
                <button
                  key={r.id}
                  onClick={() => setSelectedRouteId(r.id)}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    active
                      ? 'tms-nav-active'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-glow)]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold" style={{ color: r.color }}>
                      {routeTitle(r.nameKey)}
                    </span>
                    <span className="flex items-center gap-1.5 font-mono-num text-xs font-bold">
                      {r.distanceKm.toLocaleString(language)} {t.common.km}
                      {r.distanceSource === 'osrm' && (
                        <span className="rounded bg-emerald-500/15 px-1 py-0.5 text-[9px] text-emerald-300">
                          OSRM
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                    <span>{r.viaLabel}</span>
                    <span className="font-mono-num">{r.durationLabel}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center Interactive Route Map */}
        <div className="xl:col-span-6">
          <WorldMap
            mode="routes"
            routeOptions={routeOptions}
            selectedRouteId={selectedRoute.id}
            onSelectRoute={setSelectedRouteId}
            className="h-[460px] xl:h-full xl:min-h-[500px]"
          />
        </div>

        {/* Right Best Route Summary Panel (Mockup 7) */}
        <div className="space-y-4 xl:col-span-3">
          <div className="tms-card rounded-2xl border border-emerald-500/25 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                {t.routes.bestRoute}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {t.routes.optimalBadge}
              </span>
            </div>

            <div className="mt-4 font-mono-num text-4xl font-extrabold">
              {selectedRoute.distanceKm.toLocaleString('en-US')}{' '}
              <span className="text-lg font-semibold text-[var(--text-secondary)]">
                {t.common.km}
              </span>
            </div>

            <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-[var(--text-secondary)]">
              <Clock className="h-4 w-4 text-amber-400" />
              <span className="font-mono-num">{selectedRoute.durationLabel}</span>
            </div>

            <div className="mt-5 space-y-2.5 border-t border-[var(--border-subtle)] pt-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                  <Navigation className="h-3.5 w-3.5 text-sky-400" />
                  Corridor
                </span>
                <span className="font-semibold">{selectedRoute.viaLabel}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                  <Fuel className="h-3.5 w-3.5 text-amber-400" />
                  {t.routes.fuelEstimate}
                </span>
                <span className="font-mono-num font-bold">${selectedRoute.fuelCostUsd}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                  <ShieldAlert className="h-3.5 w-3.5 text-emerald-400" />
                  {t.routes.riskLevel}
                </span>
                <span className="font-bold text-emerald-400">
                  {selectedRoute.riskLevel === 'low'
                    ? t.routes.riskLow
                    : t.routes.riskLevel === 'medium'
                    ? t.routes.riskMedium
                    : t.routes.riskHigh}
                </span>
              </div>
            </div>

            <button
              onClick={() =>
                openCreateOrderFromRoute(appliedPair.originId, appliedPair.destId)
              }
              className="tms-glow-btn mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold text-white"
            >
              <span>{t.routes.dispatchOrder}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Highway Visual Card */}
          <div className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)]">
            <img
              src="/images/hero-logistics.jpg"
              alt="Highway Corridor Preview"
              className="h-40 w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-semibold text-white">
              <span>{selectedRoute.viaLabel}</span>
              <span className="rounded bg-slate-950/75 px-2 py-0.5 text-[10px] text-slate-200">
                {selectedRoute.distanceSource === 'osrm'
                  ? t.routes.roadNetwork
                  : t.routes.estimatedRoadRoute}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

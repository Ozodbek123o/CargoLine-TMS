import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  CloudRain,
  Fuel,
  Gauge,
  MapPin,
  Package,
  Plus,
  Route,
  ShieldCheck,
  Sun,
  TrendingUp,
  Truck,
  Users,
  Wind,
} from 'lucide-react';
import { AnimatedNumber } from '../components/common/AnimatedNumber';
import { WorldMap } from '../components/map/WorldMap';
import { useTMS } from '../context/TMSContext';

export const DashboardPage: React.FC = () => {
  const {
    t,
    orders,
    trucks,
    incidents,
    shipmentDataStatus,
    shipmentDataError,
    selectedTruckId,
    setSelectedTruckId,
    setActiveTab,
    getCityName,
    openCreateOrderFromRoute,
  } = useTMS();

  if (shipmentDataStatus !== 'demo') {
    const inTransitCount = orders.filter((order) => order.status === 'in_transit').length;
    const deliveredCount = orders.filter((order) => order.status === 'delivered').length;

    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-extrabold">{t.dashboard.workspaceOverview}</h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">{t.dashboard.recentShipments}</p>
        </div>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { label: t.orders.title, value: orders.length, icon: Package, color: 'text-amber-400' },
            { label: t.orders.inTransit, value: inTransitCount, icon: Truck, color: 'text-sky-400' },
            { label: t.orders.delivered, value: deliveredCount, icon: ShieldCheck, color: 'text-emerald-400' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="tms-card rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
                <span>{label}</span>
                <Icon className={`h-4 w-4 ${color}`} />
              </div>
              <div className="mt-2 font-mono-num text-3xl font-extrabold">
                {shipmentDataStatus === 'ready' ? value.toLocaleString() : '—'}
              </div>
            </div>
          ))}
        </section>

        <section className="tms-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold">{t.dashboard.recentShipments}</h2>
            <button
              onClick={() => setActiveTab('orders')}
              className="text-xs font-bold text-[var(--accent-bright)] hover:underline"
            >
              {t.dashboard.viewAllOrders}
            </button>
          </div>
          {shipmentDataStatus === 'loading' ? (
            <p role="status" className="text-sm text-[var(--text-secondary)]">
              {t.dashboard.loadingShipments}
            </p>
          ) : shipmentDataStatus === 'error' ? (
            <p role="alert" className="text-sm text-red-300">{shipmentDataError}</p>
          ) : orders.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">{t.dashboard.noShipmentsYet}</p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {orders.slice(0, 8).map((order) => (
                <button
                  key={order.id}
                  onClick={() => setActiveTab('orders')}
                  className="flex w-full flex-wrap items-center justify-between gap-2 py-3 text-left"
                >
                  <span>
                    <span className="font-mono-num text-xs font-bold text-[var(--accent-bright)]">
                      {order.id}
                    </span>
                    <span className="ml-3 text-sm font-semibold">{order.client}</span>
                    <span className="ml-3 text-xs text-[var(--text-secondary)]">
                      {getCityName(order.originCityId)} → {getCityName(order.destCityId)}
                    </span>
                  </span>
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    {order.status === 'in_transit'
                      ? t.orders.inTransit
                      : order.status === 'delivered'
                        ? t.orders.delivered
                        : order.status === 'delayed'
                          ? t.orders.delayed
                          : t.orders.pending}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/10 p-4 text-sm text-amber-100">
          {t.dashboard.fleetTelemetryNotConnected}
        </div>
      </div>
    );
  }

  const activeTruckCount =
    116 + trucks.filter((tr) => tr.status === 'on_route' || tr.status === 'delayed').length;
  const activeIncidentCount = incidents.filter((i) => !i.resolved).length;
  const deliveriesNumeric = +(
    2.4 +
    orders.filter((o) => o.status === 'delivered').length * 0.05
  ).toFixed(1);
  const totalDeliveriesLabel = `${deliveriesNumeric}k`;
  const avgFuel = Math.round(
    trucks.reduce((acc, tr) => acc + tr.fuelPercent, 0) / Math.max(1, trucks.length)
  );
  const activeMovingTrucks = trucks.filter((tr) => tr.status === 'on_route');
  const avgSpeed = Math.round(
    activeMovingTrucks.reduce((acc, tr) => acc + tr.speedKmh, 0) /
      Math.max(1, activeMovingTrucks.length)
  );

  const kpis = [
    {
      label: t.dashboard.activeTrucks,
      numValue: activeTruckCount,
      decimals: 0,
      suffix: '',
      trend: '+12%',
      trendUp: true,
      icon: Truck,
      iconAnim: 'animate-truck-live',
      iconBg: 'bg-sky-500/15 text-sky-400 border-sky-400/35',
      sparkColor: '#38bdf8',
      sparkPoints: '0,28 18,22 36,25 54,14 72,18 90,8 108,5',
      target: 'fleet' as const,
    },
    {
      label: t.dashboard.deliveries,
      numValue: deliveriesNumeric,
      decimals: 1,
      suffix: 'k',
      trend: '+8%',
      trendUp: true,
      icon: Package,
      iconAnim: 'animate-float-gentle',
      iconBg: 'bg-amber-500/15 text-amber-400 border-amber-400/35',
      sparkColor: '#fbbf24',
      sparkPoints: '0,26 18,24 36,18 54,20 72,12 90,9 108,4',
      target: 'orders' as const,
    },
    {
      label: t.dashboard.incidents,
      numValue: activeIncidentCount,
      decimals: 0,
      suffix: '',
      trend: activeIncidentCount > 0 ? `${activeIncidentCount} Live` : '0%',
      trendUp: activeIncidentCount === 0,
      icon: AlertTriangle,
      iconAnim: activeIncidentCount > 0 ? 'animate-pulse' : '',
      iconBg: 'bg-purple-500/15 text-purple-400 border-purple-400/35',
      sparkColor: activeIncidentCount > 0 ? '#f87171' : '#34d399',
      sparkPoints: '0,10 18,16 36,12 54,22 72,18 90,14 108,16',
      target: 'emergency' as const,
    },
    {
      label: t.dashboard.users,
      numValue: 12,
      decimals: 0,
      suffix: 'k',
      trend: '+5%',
      trendUp: true,
      icon: Users,
      iconAnim: '',
      iconBg: 'bg-emerald-500/15 text-emerald-400 border-emerald-400/35',
      sparkColor: '#34d399',
      sparkPoints: '0,27 18,23 36,21 54,17 72,13 90,10 108,6',
      target: 'reports' as const,
    },
  ];

  const tickerItems = [
    { dot: 'bg-emerald-400', text: `Silk Road Corridor Tashkent → Rotterdam: Clear (${avgSpeed} km/h avg)` },
    { dot: 'bg-violet-400', text: 'Air Freight #AIR-310 New York → London: 885 km/h • FL370' },
    {
      dot: activeIncidentCount > 0 ? 'bg-red-500' : 'bg-emerald-400',
      text:
        activeIncidentCount > 0
          ? 'Suez Maritime Corridor: Congestion Detour Active (Cape Route)'
          : 'Suez Maritime Corridor: All Lanes Open',
    },
    { dot: 'bg-amber-400', text: `Global Fleet Fuel Reserve Avg: ${avgFuel}% • SLA On-Time: 98.7%` },
    { dot: 'bg-sky-400', text: 'Trans-Pacific #AIR-518 Los Angeles → Tokyo: 905 km/h' },
  ];

  const hubWeather = [
    { city: getCityName('rotterdam'), temp: '8°C', wind: '11 m/s', status: 'Port Clear', tone: 'emerald', icon: Sun },
    { city: 'Suez / Red Sea', temp: '26°C', wind: '14 m/s', status: activeIncidentCount > 0 ? 'Congestion' : 'Clear', tone: activeIncidentCount > 0 ? 'red' : 'emerald', icon: CloudRain },
    { city: getCityName('tashkent'), temp: '11°C', wind: '6 m/s', status: 'Silk Hub OK', tone: 'emerald', icon: Sun },
    { city: getCityName('shanghai'), temp: '16°C', wind: '19 m/s', status: 'High Gusts', tone: 'amber', icon: Wind },
  ];

  return (
    <div className="space-y-6">
      {/* Live Operations Telemetry Ticker */}
      <div className="tms-card overflow-hidden rounded-2xl border border-[var(--border-subtle)] py-2.5">
        <div className="animate-marquee items-center gap-8 px-4 text-xs font-semibold">
          {[...tickerItems, ...tickerItems].map((item, i) => (
            <div key={i} className="flex shrink-0 items-center gap-2.5 text-[var(--text-secondary)]">
              <span className={`h-2 w-2 rounded-full ${item.dot} animate-pulse`} />
              <span>{item.text}</span>
              <span className="ml-4 text-[var(--border-subtle)]">•</span>
            </div>
          ))}
        </div>
      </div>

      {/* Transparent Hero Banner */}
      <section className="animate-card-glow relative min-h-[380px] overflow-hidden rounded-3xl border border-white/10 bg-slate-950/25 shadow-2xl backdrop-blur-sm sm:min-h-[440px] lg:min-h-[470px]">
        {/* Animated Orbital Ring */}
        <div className="pointer-events-none absolute right-28 top-1/2 hidden h-72 w-72 -translate-y-1/2 rounded-full border border-amber-400/25 lg:block animate-spin-orbit" />

        {/* Lightweight readability overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/45 via-slate-950/10 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />

        {/* Bottom-Right Live Satellite Telemetry Pill */}
        <div className="pointer-events-none absolute bottom-4 right-5 z-20 hidden items-center gap-2 rounded-full border border-sky-400/30 bg-slate-950/75 px-3.5 py-1.5 font-mono-num text-[11px] font-semibold text-sky-300 backdrop-blur-md sm:flex">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
          GLOBAL SAT-NET • 6 CONTINENTS • 140+ HUBS
        </div>

        <div className="absolute inset-0 z-10 flex flex-col justify-center p-7 sm:p-10 lg:p-14">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-500/15 px-3.5 py-1.5 text-xs font-semibold text-amber-300 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
              </span>
              CargoLineTMS Enterprise v2.4
            </span>
            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {t.dashboard.heroTitle}
              <span style={{ color: 'var(--accent-bright)' }}>{t.dashboard.heroHighlight}</span>
            </h1>
            <p className="mt-2 text-lg font-semibold text-slate-200 sm:text-2xl">
              {t.dashboard.heroSubtitle}
            </p>
            <p className="mt-3 max-w-md text-sm text-slate-300 sm:text-base">
              {t.dashboard.heroTagline}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                onClick={() => setActiveTab('analytics')}
                className="tms-glow-btn tms-shimmer inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-bold text-white"
              >
                <span>{t.dashboard.exploreMore}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => setActiveTab('tracking')}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-slate-100 backdrop-blur-md transition hover:-translate-y-0.5 hover:border-sky-400/60 hover:bg-white/15"
              >
                <MapPin className="h-4 w-4 text-sky-400 animate-pulse" />
                <span>{t.dashboard.openTracking}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Normalized KPI Cards Row with SVG Mini-Sparklines */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          const staggerClass = `animate-stagger-${idx + 1}`;
          return (
            <button
              key={kpi.label}
              onClick={() => setActiveTab(kpi.target)}
              className={`tms-card group relative flex min-h-[156px] flex-col justify-between overflow-hidden rounded-2xl p-6 text-left transition duration-300 hover:-translate-y-1.5 hover:border-[var(--border-glow)] hover:shadow-[0_16px_38px_-10px_var(--accent-glow)] ${staggerClass}`}
            >
              <div className="flex w-full items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    {kpi.label}
                  </p>
                  <p className="mt-2 font-mono-num text-3xl font-extrabold sm:text-4xl">
                    <AnimatedNumber
                      value={kpi.numValue}
                      decimals={kpi.decimals}
                      suffix={kpi.suffix}
                    />
                  </p>
                </div>
                <div
                  className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border transition duration-300 group-hover:scale-110 group-hover:rotate-3 ${kpi.iconBg}`}
                >
                  <Icon className={`h-6 w-6 ${kpi.iconAnim}`} />
                </div>
              </div>

              <div className="mt-3 flex items-end justify-between gap-3">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1 text-xs font-bold">
                  <TrendingUp
                    className={`h-3.5 w-3.5 ${
                      kpi.trendUp ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  />
                  <span className={kpi.trendUp ? 'text-emerald-400' : 'text-red-400'}>
                    {kpi.trend}
                  </span>
                </div>

                {/* Live Mini Sparkline */}
                <svg viewBox="0 0 110 32" className="h-8 w-28 overflow-visible">
                  <polyline
                    fill="none"
                    stroke={kpi.sparkColor}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={kpi.sparkPoints}
                  />
                </svg>
              </div>

              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 opacity-60 transition-opacity group-hover:opacity-100"
                style={{
                  background: `linear-gradient(90deg, transparent, ${kpi.sparkColor}, transparent)`,
                }}
              />
            </button>
          );
        })}
      </section>

      {/* Live National Corridor Radar + Dispatch & Hub Weather Console */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="tms-card flex flex-col rounded-3xl p-5 sm:p-6 xl:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
              <h2 className="font-display text-lg font-bold">{t.tracking.title} Radar</h2>
            </div>
            <button
              onClick={() => setActiveTab('tracking')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-bright)] hover:underline"
            >
              <span>{t.dashboard.openTracking}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <WorldMap
            mode="tracking"
            trucks={trucks}
            selectedTruckId={selectedTruckId}
            onSelectTruck={(id) => {
              setSelectedTruckId(id);
            }}
            className="h-[340px] sm:h-[380px]"
          />
        </div>

        {/* Corridor Weather, Fleet Health & Quick Dispatch */}
        <div className="tms-card flex flex-col justify-between gap-5 rounded-3xl p-6 xl:col-span-5">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Global Hub Weather & Readiness</h2>
              <span className="rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-bold text-sky-300">
                Global Meteo Live
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {hubWeather.map((hub) => {
                const WIcon = hub.icon;
                return (
                  <div
                    key={hub.city}
                    className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 transition hover:border-[var(--border-glow)]"
                  >
                    <div>
                      <div className="text-xs font-bold">{hub.city}</div>
                      <div className="mt-0.5 font-mono-num text-[11px] text-[var(--text-secondary)]">
                        {hub.temp} • {hub.wind}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <WIcon
                        className={`h-4 w-4 ${
                          hub.tone === 'red'
                            ? 'text-red-400 animate-pulse'
                            : hub.tone === 'amber'
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }`}
                      />
                      <span
                        className={`text-[10px] font-bold ${
                          hub.tone === 'red'
                            ? 'text-red-400'
                            : hub.tone === 'amber'
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        {hub.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Fleet Fuel & Avg Speed Gauges */}
          <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                <Fuel className="h-3.5 w-3.5 text-amber-400" />
                Fleet Fuel Readiness
              </span>
              <span className="font-mono-num font-bold">{avgFuel}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-700/40">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-700"
                style={{ width: `${avgFuel}%` }}
              />
            </div>

            <div className="flex items-center justify-between pt-1 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                <Gauge className="h-3.5 w-3.5 text-sky-400" />
                {t.analytics.avgSpeed}
              </span>
              <span className="font-mono-num font-bold text-sky-400">
                {avgSpeed} {t.common.kmh}
              </span>
            </div>
          </div>

          {/* Quick Command Actions */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => openCreateOrderFromRoute('tashkent', 'rotterdam')}
              className="tms-glow-btn tms-shimmer flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              <span>{t.orders.newOrder}</span>
            </button>
            <button
              onClick={() => setActiveTab('routes')}
              className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 text-xs font-bold transition hover:border-[var(--border-glow)] hover:text-[var(--accent-bright)]"
            >
              <Route className="h-4 w-4 text-sky-400" />
              <span>{t.nav.routes}</span>
            </button>
          </div>
        </div>
      </section>

      {/* City Operations + System Operational Grid (Mockups 8 & 9) */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="relative min-h-[380px] overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-slate-950 xl:col-span-7">
          <img
            src="/images/city-ops.jpg"
            alt="City Operations Command Center"
            className="h-full min-h-[380px] w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-transparent via-sky-400/15 to-transparent animate-scan-sweep" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#040916]/95 via-[#040916]/55 to-[#040916]/85" />
          <div className="absolute inset-0 flex flex-col justify-between p-7 sm:flex-row sm:items-end sm:p-8">
            <div className="max-w-sm">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/35 bg-sky-500/15 px-3.5 py-1.5 text-xs font-semibold text-sky-300 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-sky-400 animate-ping" />
                {t.dashboard.cityOpsTitle} • {t.dashboard.cityOpsBadge}
              </div>
              <h2 className="mt-4 font-display text-2xl font-extrabold leading-tight text-white sm:text-3xl">
                <span style={{ color: 'var(--accent-bright)' }}>{t.dashboard.cityOpsHeadline1}</span>
                <br />
                <span style={{ color: 'var(--accent-bright)' }}>{t.dashboard.cityOpsHeadline2}</span>
              </h2>
              <p className="mt-2.5 text-sm text-slate-300">{t.dashboard.cityOpsDesc}</p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-0 sm:w-56 sm:grid-cols-1">
              <div className="flex items-center justify-between rounded-xl border border-white/15 bg-slate-900/80 px-4 py-3 backdrop-blur-md transition hover:border-sky-400/40">
                <div className="flex items-center gap-2 text-xs text-slate-200">
                  <Truck className="h-4 w-4 text-sky-400 animate-truck-live" />
                  <span>{t.dashboard.activeTrucks}</span>
                </div>
                <span className="font-mono-num text-sm font-bold text-white">{activeTruckCount}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-white/15 bg-slate-900/80 px-4 py-3 backdrop-blur-md transition hover:border-amber-400/40">
                <div className="flex items-center gap-2 text-xs text-slate-200">
                  <Package className="h-4 w-4 text-amber-400" />
                  <span>{t.dashboard.deliveriesToday}</span>
                </div>
                <span className="font-mono-num text-sm font-bold text-white">{totalDeliveriesLabel}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-white/15 bg-slate-900/80 px-4 py-3 backdrop-blur-md transition hover:border-red-400/40">
                <div className="flex items-center gap-2 text-xs text-slate-200">
                  <AlertTriangle className="h-4 w-4 text-red-400" />
                  <span>{t.dashboard.incidents}</span>
                </div>
                <span className="font-mono-num text-sm font-bold text-white">{activeIncidentCount}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-white/15 bg-slate-900/80 px-4 py-3 backdrop-blur-md transition hover:border-emerald-400/40">
                <div className="flex items-center gap-2 text-xs text-slate-200">
                  <Clock className="h-4 w-4 text-emerald-400" />
                  <span>{t.dashboard.responseTime}</span>
                </div>
                <span className="font-mono-num text-sm font-bold text-white">4 min</span>
              </div>
            </div>
          </div>
        </div>

        {/* All Systems Operational Card */}
        <div className="relative flex min-h-[380px] flex-col justify-end overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-slate-950 xl:col-span-5">
          <img
            src="/images/system-shield.jpg"
            alt="All Systems Operational"
            className="absolute inset-0 h-full w-full object-cover opacity-85"
          />
          <div className="pointer-events-none absolute left-1/2 top-1/3 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-amber-400/30 animate-spin-orbit" />
          <div className="pointer-events-none absolute left-1/2 top-1/3 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-sky-400/20 animate-spin-orbit-reverse" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#040916] via-[#040916]/65 to-transparent" />

          <div className="relative z-10 p-6 text-center sm:p-8">
            <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300 backdrop-blur-md">
              <ShieldCheck className="h-4 w-4 animate-pulse" />
              99.98% Uptime • GPS SatLink
            </div>
            <h3 className="font-display text-2xl font-extrabold text-white">
              {t.dashboard.allSystemsTitle}
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-300">
              {t.dashboard.allSystemsDesc}
            </p>
            <button
              onClick={() => setActiveTab(activeIncidentCount > 0 ? 'emergency' : 'analytics')}
              className="tms-glow-btn tms-shimmer mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold text-white"
            >
              <span>{t.dashboard.viewDiagnostics}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Active Shipments Snapshot */}
      <section className="tms-card rounded-3xl p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold">{t.dashboard.recentShipments}</h2>
          <button
            onClick={() => setActiveTab('orders')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-bright)] hover:underline"
          >
            <span>{t.dashboard.viewAllOrders}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-xs uppercase tracking-wider text-[var(--text-muted)]">
                <th className="pb-3 font-semibold">{t.orders.orderId}</th>
                <th className="pb-3 font-semibold">{t.orders.client}</th>
                <th className="pb-3 font-semibold">{t.orders.route}</th>
                <th className="pb-3 font-semibold">{t.tracking.deliveryProgress}</th>
                <th className="pb-3 font-semibold">{t.orders.status}</th>
                <th className="pb-3 text-right font-semibold">{t.orders.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {orders.slice(0, 4).map((ord) => (
                <tr key={ord.id} className="transition hover:bg-[var(--bg-surface-hover)]/50">
                  <td className="py-3.5 font-mono-num font-bold text-[var(--accent-bright)]">
                    {ord.id}
                  </td>
                  <td className="py-3.5">
                    <div className="font-semibold">{ord.client}</div>
                    <div className="text-xs text-[var(--text-secondary)]">{ord.cargo}</div>
                  </td>
                  <td className="py-3.5 text-xs font-medium">
                    {getCityName(ord.originCityId)} → {getCityName(ord.destCityId)}
                  </td>
                  <td className="py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-700/40">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${ord.progress}%`,
                            background:
                              ord.status === 'delayed'
                                ? '#ef4444'
                                : ord.status === 'delivered'
                                ? '#10b981'
                                : 'var(--accent)',
                          }}
                        />
                      </div>
                      <span className="font-mono-num text-xs font-semibold">{ord.progress}%</span>
                    </div>
                  </td>
                  <td className="py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        ord.status === 'delivered'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : ord.status === 'delayed'
                          ? 'bg-red-500/15 text-red-400'
                          : ord.status === 'in_transit'
                          ? 'bg-sky-500/15 text-sky-400'
                          : 'bg-amber-500/15 text-amber-400'
                      }`}
                    >
                      {ord.status === 'in_transit'
                        ? t.orders.inTransit
                        : ord.status === 'delivered'
                        ? t.orders.delivered
                        : ord.status === 'delayed'
                        ? t.orders.delayed
                        : t.orders.pending}
                    </span>
                  </td>
                  <td className="py-3.5 text-right">
                    <button
                      onClick={() => {
                        if (ord.assignedTruckId) setSelectedTruckId(ord.assignedTruckId);
                        setActiveTab('tracking');
                      }}
                      className="rounded-lg border border-[var(--border-subtle)] px-3 py-1 text-xs font-semibold transition hover:border-[var(--border-glow)] hover:text-[var(--accent-bright)]"
                    >
                      {t.fleet.assignRoute}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

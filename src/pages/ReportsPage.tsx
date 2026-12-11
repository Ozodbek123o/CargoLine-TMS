import React from 'react';
import {
  Activity,
  CheckCircle2,
  ClipboardList,
  DollarSign,
  Download,
  FileJson,
  ShieldAlert,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { WorldMap } from '../components/map/WorldMap';
import { TOP_REGIONS } from '../data/analytics';
import { useTMS } from '../context/TMSContext';

export const ReportsPage: React.FC = () => {
  const { t, language, orders, activities, shipmentDataStatus, formatMoney, showToast, getCityName } = useTMS();
  const isDemo = shipmentDataStatus === 'demo';
  const hasShipmentData = isDemo || shipmentDataStatus === 'ready';

  const totalOrdersCount = hasShipmentData ? (isDemo ? 24560 : 0) + orders.length : null;
  const totalRevenueUsd = hasShipmentData
    ? (isDemo ? 466850 : 0) + orders.reduce((acc, o) => acc + o.priceUsd, 0)
    : null;
  const deliveredCount = orders.filter((order) => order.status === 'delivered').length;
  const successRate = !hasShipmentData
    ? '—'
    : isDemo
    ? '98.7'
    : orders.length
      ? ((deliveredCount / orders.length) * 100).toFixed(1)
      : '0.0';
  const regionCounts = orders.reduce<Record<string, number>>((counts, order) => {
    counts[order.originCityId] = (counts[order.originCityId] ?? 0) + 1;
    return counts;
  }, {});
  const reportRegions = !hasShipmentData
    ? []
    : isDemo
    ? TOP_REGIONS.map((region) => ({
        cityId: region.cityId,
        share: region.share,
        color: region.color,
        label: region.label[language],
      }))
    : Object.entries(regionCounts)
        .sort(([, first], [, second]) => second - first)
        .slice(0, 5)
        .map(([cityId, count], index) => ({
          cityId,
          share: orders.length ? Math.round((count / orders.length) * 100) : 0,
          color: ['#f59e0b', '#10b981', '#38bdf8', '#a78bfa', '#f87171'][index],
          label: getCityName(cityId),
        }));

  const exportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      summary: { totalOrdersCount, totalRevenueUsd, successRate: `${successRate}${successRate === '—' ? '' : '%'}` },
      regions: reportRegions,
      orders,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cargoline-report-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('JSON report exported', 'success');
  };

  const exportCsv = () => {
    const header = 'OrderID,Client,Cargo,Origin,Destination,Status,PriceUSD\n';
    const rows = orders
      .map(
        (o) =>
          `${o.id},"${o.client}","${o.cargo}",${o.originCityId},${o.destCityId},${o.status},${o.priceUsd}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cargoline-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('CSV report exported', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-extrabold">{t.reports.title}</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={exportCsv}
            disabled={!hasShipmentData}
            className="tms-card inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition hover:border-[var(--border-glow)]"
          >
            <Download className="h-3.5 w-3.5 text-sky-400" />
            <span>{t.reports.exportCsv}</span>
          </button>
          <button
            onClick={exportJson}
            disabled={!hasShipmentData}
            className="tms-glow-btn inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold text-white"
          >
            <FileJson className="h-3.5 w-3.5" />
            <span>{t.reports.exportJson}</span>
          </button>
        </div>
      </div>

      {/* 3 Big Metric Cards (Mockup 5) */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="tms-card animate-stagger-1 flex min-h-[136px] items-center gap-4 rounded-2xl p-6 transition hover:-translate-y-1 hover:border-[var(--border-glow)]">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-sky-400/30 bg-sky-500/15 text-sky-400">
            <ClipboardList className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[var(--text-secondary)]">
              {t.reports.totalOrders}
            </p>
            <p className="mt-1 font-mono-num text-3xl font-extrabold sm:text-4xl">
              {totalOrdersCount?.toLocaleString('en-US') ?? '—'}
            </p>
            {isDemo && (
              <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                <TrendingUp className="h-3.5 w-3.5" /> +14.8%
              </p>
            )}
          </div>
        </div>

        <div className="tms-card animate-stagger-2 flex min-h-[136px] items-center gap-4 rounded-2xl p-6 transition hover:-translate-y-1 hover:border-[var(--border-glow)]">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-400">
            <DollarSign className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[var(--text-secondary)]">
              {t.reports.totalRevenue}
            </p>
            <p className="mt-1 font-mono-num text-2xl font-extrabold sm:text-3xl">
              {totalRevenueUsd === null ? '—' : formatMoney(totalRevenueUsd)}
            </p>
            {isDemo && (
              <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                <TrendingUp className="h-3.5 w-3.5" /> +16.2%
              </p>
            )}
          </div>
        </div>

        <div className="tms-card animate-stagger-3 flex min-h-[136px] items-center gap-4 rounded-2xl p-6 transition hover:-translate-y-1 hover:border-[var(--border-glow)]">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-500/15 text-amber-400">
            <CheckCircle2 className="h-7 w-7 animate-float-gentle" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[var(--text-secondary)]">
              {t.reports.successRate}
            </p>
            <p className="mt-1 font-mono-num text-3xl font-extrabold sm:text-4xl">{successRate}%</p>
            {isDemo && (
              <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                <TrendingUp className="h-3.5 w-3.5" /> +0.3%
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Top Regions + Activity Log Grid (Mockup 5) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Top Regions Uzbekistan Map + Breakdown */}
        <div className="tms-card rounded-2xl p-5 sm:p-6 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">{t.reports.topRegions}</h2>
            <span className="text-xs text-[var(--text-secondary)]">
              {t.reports.shipmentsShare}
            </span>
          </div>

          <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-12">
            <div className="md:col-span-7">
              <WorldMap
                mode="regions"
                regionHighlights={reportRegions}
                className="h-64"
              />
            </div>

            <div className="space-y-4 md:col-span-5">
              {reportRegions.map((reg) => (
                <div key={reg.cityId} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: reg.color }}
                      />
                      <span className="font-semibold">{reg.label}</span>
                    </div>
                    <span className="font-mono-num font-bold">{reg.share}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-700/35">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${reg.share * 2.5}%`, backgroundColor: reg.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Activity Log Timeline */}
        <div className="tms-card rounded-2xl p-5 sm:p-6 xl:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">{t.reports.activityLog}</h2>
            <Activity className="h-4 w-4 text-[var(--accent-bright)]" />
          </div>

          <div className="relative space-y-4 before:absolute before:bottom-3 before:left-4 before:top-3 before:w-px before:bg-[var(--border-subtle)]">
            {activities.slice(0, 6).map((act) => (
              <div key={act.id} className="relative flex items-start gap-3.5 pl-1">
                <div
                  className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                    act.type === 'delivery'
                      ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-400'
                      : act.type === 'incident'
                      ? 'border-red-400/40 bg-red-500/20 text-red-400'
                      : act.type === 'fleet'
                      ? 'border-sky-400/40 bg-sky-500/20 text-sky-400'
                      : 'border-amber-400/40 bg-amber-500/20 text-amber-400'
                  }`}
                >
                  {act.type === 'delivery' ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : act.type === 'incident' ? (
                    <ShieldAlert className="h-3.5 w-3.5" />
                  ) : act.type === 'fleet' ? (
                    <Truck className="h-3.5 w-3.5" />
                  ) : (
                    <ClipboardList className="h-3.5 w-3.5" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{act.title[language]}</p>
                  <p className="text-xs text-[var(--text-muted)]">{act.timeAgo}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Fuel,
  Gauge,
  Package,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { useTMS } from '../context/TMSContext';
import type { Language, Order, OrderStatus } from '../types/tms';

type Timeframe = 'week' | 'month' | 'quarter';

interface ChartBucket {
  label: string;
  start: Date;
  end: Date;
  orders: number;
}

const getPeriodStart = (date: Date, timeframe: Timeframe) => {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  if (timeframe === 'week') {
    const daysSinceMonday = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - daysSinceMonday);
  } else if (timeframe === 'month') {
    start.setDate(1);
  } else {
    start.setMonth(Math.floor(start.getMonth() / 3) * 3, 1);
  }
  return start;
};

const getOrderDate = (order: Order) => {
  const date = new Date(order.createdAt.replace(' ', 'T'));
  return Number.isNaN(date.getTime()) ? null : date;
};

const createBuckets = (timeframe: Timeframe, now: Date, language: Language): ChartBucket[] => {
  const periodStart = getPeriodStart(now, timeframe);
  const count = timeframe === 'week' ? 7 : timeframe === 'month' ? 5 : 3;
  const formatter = new Intl.DateTimeFormat(language, {
    ...(timeframe === 'quarter' ? { month: 'short' } : { weekday: 'short' }),
  });

  return Array.from({ length: count }, (_, index) => {
    let start: Date;
    let end: Date;
    if (timeframe === 'week') {
      start = new Date(periodStart);
      start.setDate(start.getDate() + index);
      end = new Date(start);
      end.setDate(end.getDate() + 1);
    } else if (timeframe === 'month') {
      start = new Date(periodStart);
      start.setDate(1 + Math.floor((index * (new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate())) / count));
      end = new Date(periodStart);
      end.setDate(1 + Math.floor(((index + 1) * new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()) / count));
    } else {
      start = new Date(periodStart.getFullYear(), periodStart.getMonth() + index, 1);
      end = new Date(periodStart.getFullYear(), periodStart.getMonth() + index + 1, 1);
    }

    const label =
      timeframe === 'month'
        ? `${start.getDate()}–${new Date(end.getTime() - 1).getDate()}`
        : formatter.format(start);
    return { label, start, end, orders: 0 };
  });
};

const getStatusLabel = (
  status: OrderStatus,
  t: ReturnType<typeof useTMS>['t']
) => {
  switch (status) {
    case 'pending':
      return t.analytics.pending;
    case 'in_transit':
      return t.analytics.onRoute;
    case 'delivered':
      return t.analytics.delivered;
    case 'delayed':
      return t.analytics.delayed;
  }
};

export const AnalyticsPage: React.FC = () => {
  const { t, language, trucks, orders, incidents } = useTMS();
  const [timeframe, setTimeframe] = useState<Timeframe>('month');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [hoveredSegment, setHoveredSegment] = useState<OrderStatus | null>(null);

  const now = new Date();
  const periodStart = getPeriodStart(now, timeframe);

  const periodOrders = useMemo(
    () =>
      orders.filter((order) => {
        const createdAt = getOrderDate(order);
        return createdAt !== null && createdAt >= periodStart && createdAt <= now;
      }),
    [orders, periodStart.getTime(), now.getTime()]
  );

  const buckets = useMemo(() => {
    const nextBuckets = createBuckets(timeframe, now, language);
    periodOrders.forEach((order) => {
      const createdAt = getOrderDate(order);
      if (!createdAt) return;
      const bucket = nextBuckets.find(
        (item) => createdAt >= item.start && createdAt < item.end
      );
      if (bucket) bucket.orders += 1;
    });
    return nextBuckets;
  }, [language, now.getTime(), periodOrders, timeframe]);

  const metrics = useMemo(() => {
    const deliveredCount = periodOrders.filter((order) => order.status === 'delivered').length;
    const completedCount = periodOrders.filter(
      (order) => order.status === 'delivered' || order.status === 'delayed'
    ).length;
    const deliveryRate = periodOrders.length
      ? Math.round((deliveredCount / periodOrders.length) * 100)
      : 0;
    const cargoTons = periodOrders.reduce((sum, order) => sum + order.weightTons, 0);

    return { deliveredCount, completedCount, deliveryRate, cargoTons };
  }, [periodOrders]);

  const statusStats = useMemo(() => {
    const statuses: { key: OrderStatus; color: string }[] = [
      { key: 'in_transit', color: '#22d3ee' },
      { key: 'delivered', color: '#10b981' },
      { key: 'delayed', color: '#f59e0b' },
      { key: 'pending', color: '#818cf8' },
    ];
    const total = periodOrders.length;
    return statuses.map(({ key, color }) => {
      const value = periodOrders.filter((order) => order.status === key).length;
      return {
        key,
        color,
        value,
        pct: total ? Math.round((value / total) * 100) : 0,
        label: getStatusLabel(key, t),
      };
    });
  }, [periodOrders, t]);

  const movingRoadTrucks = trucks.filter(
    (truck) => truck.mode === 'road' && truck.status === 'on_route' && truck.speedKmh > 0
  );
  const averageRoadSpeed = movingRoadTrucks.length
    ? movingRoadTrucks.reduce((sum, truck) => sum + truck.speedKmh, 0) /
      movingRoadTrucks.length
    : 0;
  const averageFuel = trucks.length
    ? trucks.reduce((sum, truck) => sum + truck.fuelPercent, 0) / trucks.length
    : 0;
  const activeIncidents = incidents.filter((incident) => !incident.resolved).length;
  const maxOrders = Math.max(1, ...buckets.map((bucket) => bucket.orders));

  const chartW = 640;
  const chartH = 220;
  const padX = 52;
  const padY = 24;
  const plotW = chartW - padX * 2;
  const plotH = chartH - padY * 2;
  const points = buckets.map((bucket, index) => ({
    ...bucket,
    x: padX + (index / Math.max(1, buckets.length - 1)) * plotW,
    y: padY + plotH - (bucket.orders / maxOrders) * plotH,
  }));
  const linePath = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x},${point.y}`)
    .join(' ');
  const areaPath = points.length
    ? `${linePath} L ${points[points.length - 1].x},${padY + plotH} L ${points[0].x},${padY + plotH} Z`
    : '';
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let accumulated = 0;

  const formatCount = (value: number) => value.toLocaleString(language);
  const formatTons = (value: number) =>
    `${value.toLocaleString(language, { maximumFractionDigits: 1 })} ${t.common.tons}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-extrabold">{t.analytics.title}</h1>
        <select
          value={timeframe}
          onChange={(event) => {
            setTimeframe(event.target.value as Timeframe);
            setHoveredIdx(null);
          }}
          aria-label={t.analytics.period}
          className="tms-card rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-strong)] px-4 py-2 text-xs font-bold focus:border-[var(--border-glow)] focus:outline-none"
        >
          <option value="week">{t.analytics.thisWeek}</option>
          <option value="month">{t.analytics.thisMonth}</option>
          <option value="quarter">{t.analytics.thisQuarter}</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="tms-card rounded-2xl p-6 transition hover:-translate-y-1 hover:border-[var(--border-glow)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {t.analytics.totalDeliveries}
            </span>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
              <Truck className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-2.5 font-mono-num text-3xl font-extrabold sm:text-4xl">
            {formatCount(periodOrders.length)}
          </div>
          <div className="mt-2 text-xs text-[var(--text-secondary)]">
            {formatCount(metrics.deliveredCount)} {t.analytics.delivered.toLowerCase()}
          </div>
        </div>

        <div className="tms-card rounded-2xl p-6 transition hover:-translate-y-1 hover:border-[var(--border-glow)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {t.analytics.onTimeDelivery}
            </span>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-2.5 font-mono-num text-3xl font-extrabold sm:text-4xl">
            {metrics.deliveryRate}%
          </div>
          <div className="mt-2 text-xs text-[var(--text-secondary)]">
            {formatCount(metrics.completedCount)} {t.analytics.completed}
          </div>
        </div>

        <div className="tms-card rounded-2xl p-6 transition hover:-translate-y-1 hover:border-[var(--border-glow)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {t.analytics.incidents}
            </span>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <AlertTriangle className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-2.5 font-mono-num text-3xl font-extrabold sm:text-4xl">
            {formatCount(activeIncidents)}
          </div>
          <div className="mt-2 text-xs text-[var(--text-secondary)]">
            {t.analytics.activeNow}
          </div>
        </div>

        <div className="tms-card rounded-2xl p-6 transition hover:-translate-y-1 hover:border-[var(--border-glow)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {t.analytics.cargoVolume}
            </span>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400">
              <Package className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-2.5 font-mono-num text-3xl font-extrabold sm:text-4xl">
            {formatTons(metrics.cargoTons)}
          </div>
          <div className="mt-2 text-xs text-[var(--text-secondary)]">
            {t.analytics.fromSelectedPeriod}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="tms-card rounded-2xl p-5 sm:p-6 xl:col-span-8">
          <div className="mb-4 flex min-h-8 items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold">{t.analytics.deliveriesOverview}</h2>
            {hoveredIdx !== null && points[hoveredIdx] && (
              <div className="rounded-xl border border-[var(--border-glow)] bg-[var(--accent-soft)] px-3 py-1 font-mono-num text-xs font-bold text-[var(--accent-bright)]">
                {points[hoveredIdx].label}: {formatCount(points[hoveredIdx].orders)}
              </div>
            )}
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartW} ${chartH + 25}`}
              className="w-full min-w-[460px]"
              role="img"
              aria-label={t.analytics.deliveriesOverview}
            >
              <defs>
                <linearGradient id="analyticsAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.01" />
                </linearGradient>
              </defs>
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = padY + plotH * (1 - ratio);
                const value = Math.round(maxOrders * ratio);
                return (
                  <g key={ratio}>
                    <line
                      x1={padX}
                      y1={y}
                      x2={chartW - padX}
                      y2={y}
                      stroke="rgba(148, 163, 184, 0.12)"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={padX - 10}
                      y={y + 4}
                      textAnchor="end"
                      fill="var(--text-muted)"
                      fontSize="10"
                    >
                      {value}
                    </text>
                  </g>
                );
              })}

              {points.length > 0 && (
                <>
                  <path d={areaPath} fill="url(#analyticsAreaGrad)" />
                  <path
                    d={linePath}
                    fill="none"
                    stroke="var(--accent-bright)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </>
              )}

              {points.map((point, index) => {
                const isHovered = hoveredIdx === index;
                return (
                  <g
                    key={`${point.start.toISOString()}-${index}`}
                    onMouseEnter={() => setHoveredIdx(index)}
                    onFocus={() => setHoveredIdx(index)}
                    tabIndex={0}
                    role="img"
                    aria-label={`${point.label}: ${formatCount(point.orders)}`}
                    className="cursor-pointer outline-none"
                  >
                    {isHovered && (
                      <line
                        x1={point.x}
                        y1={point.y}
                        x2={point.x}
                        y2={padY + plotH}
                        stroke="var(--accent)"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                      />
                    )}
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r={isHovered ? 7 : 4.5}
                      fill={isHovered ? '#ffffff' : 'var(--accent-bright)'}
                      stroke="var(--accent)"
                      strokeWidth="2.5"
                    />
                    <text
                      x={point.x}
                      y={chartH + 14}
                      textAnchor="middle"
                      fill="var(--text-secondary)"
                      fontSize="11"
                      fontWeight={isHovered ? '700' : '500'}
                    >
                      {point.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          {periodOrders.length === 0 && (
            <p className="text-center text-xs text-[var(--text-muted)]">
              {t.analytics.noData}
            </p>
          )}
        </div>

        <div className="tms-card flex flex-col justify-between rounded-2xl p-5 sm:p-6 xl:col-span-4">
          <h2 className="font-display text-lg font-bold">{t.analytics.transportStatus}</h2>

          <div className="relative mx-auto my-4 flex h-44 w-44 items-center justify-center">
            <svg viewBox="0 0 150 150" className="h-44 w-44 -rotate-90" aria-hidden="true">
              {statusStats.map((segment) => {
                const segmentLength = periodOrders.length
                  ? (segment.value / periodOrders.length) * circumference
                  : 0;
                const offset = -accumulated;
                accumulated += segmentLength;
                const isHovered = hoveredSegment === segment.key;
                return (
                  <circle
                    key={segment.key}
                    cx="75"
                    cy="75"
                    r={radius}
                    fill="none"
                    stroke={segment.color}
                    strokeWidth={isHovered ? 20 : 16}
                    strokeDasharray={`${segmentLength} ${circumference}`}
                    strokeDashoffset={offset}
                    onMouseEnter={() => setHoveredSegment(segment.key)}
                    onMouseLeave={() => setHoveredSegment(null)}
                    className="cursor-pointer transition-all duration-200"
                  />
                );
              })}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono-num text-2xl font-extrabold">
                {hoveredSegment
                  ? `${statusStats.find((segment) => segment.key === hoveredSegment)?.pct ?? 0}%`
                  : formatCount(periodOrders.length)}
              </span>
              <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                {hoveredSegment
                  ? statusStats.find((segment) => segment.key === hoveredSegment)?.label
                  : t.analytics.totalOrders}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            {statusStats.map((segment) => (
              <div
                key={segment.key}
                onMouseEnter={() => setHoveredSegment(segment.key)}
                onMouseLeave={() => setHoveredSegment(null)}
                className="flex items-center justify-between rounded-xl px-2.5 py-1.5 text-sm transition hover:bg-[var(--bg-surface-hover)]"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: segment.color }}
                  />
                  <span className="font-medium text-[var(--text-secondary)]">
                    {segment.label}
                  </span>
                </div>
                <span className="font-mono-num font-bold">
                  {formatCount(segment.value)} <span className="text-[var(--text-muted)]">({segment.pct}%)</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="tms-card flex items-center gap-4 rounded-2xl p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
            <Gauge className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)]">{t.analytics.avgSpeed}</div>
            <div className="font-mono-num text-xl font-bold">
              {averageRoadSpeed.toLocaleString(language, { maximumFractionDigits: 1 })} {t.common.kmh}
            </div>
          </div>
        </div>
        <div className="tms-card flex items-center gap-4 rounded-2xl p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
            <Fuel className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)]">{t.analytics.fuelSaved}</div>
            <div className="font-mono-num text-xl font-bold">
              {averageFuel.toLocaleString(language, { maximumFractionDigits: 1 })}%
            </div>
          </div>
        </div>
        <div className="tms-card flex items-center gap-4 rounded-2xl p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)]">{t.analytics.slaCompliance}</div>
            <div className="font-mono-num text-xl font-bold">{metrics.deliveryRate}%</div>
          </div>
        </div>
      </div>
    </div>
  );
};

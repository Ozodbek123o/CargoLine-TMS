import type { RouteOption, TMSSettings } from '../types/tms';
import { CITIES } from './geography';

export const DEFAULT_SETTINGS: TMSSettings = {
  theme: 'dark',
  accent: 'amber',
  animations: true,
  compactSidebar: false,
  autoRefreshTelemetry: true,
  emailAlerts: true,
  smsAlerts: true,
  twoFactorEnabled: true,
  companyName: 'CargoLineTMS Global',
  currency: 'USD',
  backgroundVideoUrl: '/videos/earth-spin.mp4',
};

export const ANALYTICS_SERIES = {
  week: [
    { label: 'Mon', deliveries: 1240, revenue: 185 }, { label: 'Tue', deliveries: 1580, revenue: 240 },
    { label: 'Wed', deliveries: 1920, revenue: 295 }, { label: 'Thu', deliveries: 2340, revenue: 360 },
    { label: 'Fri', deliveries: 2110, revenue: 325 }, { label: 'Sat', deliveries: 2680, revenue: 410 },
    { label: 'Sun', deliveries: 3120, revenue: 485 },
  ],
  month: [
    { label: 'Mon', deliveries: 8200, revenue: 420 }, { label: 'Tue', deliveries: 9450, revenue: 510 },
    { label: 'Wed', deliveries: 11320, revenue: 640 }, { label: 'Thu', deliveries: 13640, revenue: 780 },
    { label: 'Fri', deliveries: 12980, revenue: 720 }, { label: 'Sat', deliveries: 15450, revenue: 890 },
    { label: 'Sun', deliveries: 18950, revenue: 1040 },
  ],
  quarter: [
    { label: 'W1', deliveries: 32400, revenue: 1620 }, { label: 'W2', deliveries: 36850, revenue: 1790 },
    { label: 'W3', deliveries: 41420, revenue: 1980 }, { label: 'W4', deliveries: 39100, revenue: 1850 },
    { label: 'W5', deliveries: 46150, revenue: 2140 }, { label: 'W6', deliveries: 51840, revenue: 2380 },
    { label: 'W7', deliveries: 58620, revenue: 2640 },
  ],
};

export const TOP_REGIONS = [
  { cityId: 'shanghai', label: { uz: 'Osiyo-Tinch okeani', en: 'Asia-Pacific', ru: 'Азия и Тихий океан' }, share: 34, color: '#f59e0b' },
  { cityId: 'rotterdam', label: { uz: 'Yevropa & Yevroosiyo', en: 'Europe & Eurasia', ru: 'Европа и Евразия' }, share: 28, color: '#10b981' },
  { cityId: 'new_york', label: { uz: 'Shimoliy Amerika', en: 'North America', ru: 'Северная Америка' }, share: 22, color: '#38bdf8' },
  { cityId: 'dubai', label: { uz: 'Yaqin Sharq & Markaziy Osiyo', en: 'MENA & Central Asia', ru: 'Ближний Восток и ЦА' }, share: 16, color: '#818cf8' },
];

export function computeRouteOptions(originId: string, destId: string): RouteOption[] {
  const from = CITIES.find((city) => city.id === originId) ?? CITIES[0];
  const to = CITIES.find((city) => city.id === destId) ?? CITIES[2];
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const euclidean = Math.sqrt(dx * dx + dy * dy);
  const baseKm = Math.max(420, Math.round(euclidean * 28.5));
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;
  const norm = Math.max(1, euclidean);
  const unitPerpX = -dy / norm;
  const unitPerpY = dx / norm;
  const spread = Math.max(70, Math.min(130, norm * 0.45));
  const fastKm = Math.round(baseKm * 0.94);
  const ecoKm = Math.round(baseKm * 1.18);
  const formatDur = (mins: number) => {
    if (mins >= 24 * 60) {
      const days = Math.floor(mins / (24 * 60));
      const hours = Math.floor((mins % (24 * 60)) / 60);
      return `${days}d ${hours}h`;
    }
    const hours = Math.floor(mins / 60);
    const minutes = mins % 60;
    return `${hours}h ${minutes.toString().padStart(2, '0')}m`;
  };
  const optMin = Math.round((baseKm / 78) * 60);
  const fastMin = Math.round((fastKm / 840) * 60) + 90;
  const ecoMin = Math.round((ecoKm / 38) * 60);
  return [
    { id: 'route-optimal', nameKey: 'optimal', viaLabel: 'Multimodal Silk/Rail Express', distanceKm: baseKm, durationMin: optMin, durationLabel: formatDur(optMin), fuelCostUsd: Math.round(baseKm * 1.35), riskLevel: 'low', color: '#f59e0b', waypoints: [[from.x, from.y],[midX + unitPerpX * spread * 0.1, midY + unitPerpY * spread * 0.1],[to.x,to.y]] },
    { id: 'route-fastest', nameKey: 'fastest', viaLabel: 'Air Freight Great-Circle Jet', distanceKm: fastKm, durationMin: fastMin, durationLabel: formatDur(fastMin), fuelCostUsd: Math.round(fastKm * 3.9), riskLevel: 'low', color: '#38bdf8', waypoints: [[from.x, from.y],[midX - unitPerpX * spread * 0.95, midY - unitPerpY * spread * 0.95],[to.x,to.y]] },
    { id: 'route-eco', nameKey: 'eco', viaLabel: 'Ocean Container Eco-Lane', distanceKm: ecoKm, durationMin: ecoMin, durationLabel: formatDur(ecoMin), fuelCostUsd: Math.round(ecoKm * 0.58), riskLevel: 'medium', color: '#10b981', waypoints: [[from.x, from.y],[midX + unitPerpX * spread * 1.05, midY + unitPerpY * spread * 1.05],[to.x,to.y]] },
  ];
}

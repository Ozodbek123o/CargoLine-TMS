export type NavTab =
  | 'dashboard'
  | 'tracking'
  | 'routes'
  | 'emergency'
  | 'analytics'
  | 'reports'
  | 'orders'
  | 'fleet'
  | 'finance'
  | 'warehouse'
  | 'documents'
  | 'hr'
  | 'crm'
  | 'chat'
  | 'settings';

export type Language = 'uz' | 'en' | 'ru';

export type ThemeMode = 'dark' | 'light' | 'system';

export type AccentColor = 'amber' | 'blue' | 'cyan' | 'emerald' | 'orange' | 'violet';

export type UserRole = 'Admin' | 'Dispatcher' | 'Fleet Manager' | 'Driver';

export type OrderStatus = 'pending' | 'in_transit' | 'delivered' | 'delayed';

export type OrderPriority = 'standard' | 'express' | 'critical';

export type TruckStatus = 'on_route' | 'delivered' | 'delayed' | 'idle' | 'maintenance';

export type IncidentSeverity = 'critical' | 'warning' | 'info';

export type TransportMode = 'road' | 'sea' | 'air';

export type ShipmentLegStatus = 'planned' | 'in_transit' | 'completed' | 'delayed';

export interface ShipmentLeg {
  id: string;
  sequenceNumber: number;
  transportMode: TransportMode;
  originCityId: string;
  destCityId: string;
  carrierName?: string;
  status: ShipmentLegStatus;
}

export interface TeamMember {
  userId: string;
  role: 'owner' | 'admin' | 'dispatcher' | 'fleet_manager' | 'driver' | 'viewer';
  createdAt: string;
  isSelf?: boolean;
  email?: string;
  displayName?: string;
}

export interface TeamInvite {
  id: string;
  email: string;
  role: 'admin' | 'dispatcher' | 'fleet_manager' | 'driver' | 'viewer';
  status: 'pending' | 'accepted' | 'revoked';
  createdAt: string;
}

export interface OrganizationChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  body: string;
  createdAt: string;
}

export interface CityNode {
  id: string;
  name: Record<Language, string>;
  x: number;
  y: number;
  latitude: number;
  longitude: number;
  regionCode: string;
  continent: string;
  isHub?: boolean;
}

export interface Order {
  id: string;
  trackingToken?: string;
  client: string;
  cargo: string;
  weightTons: number;
  originCityId: string;
  destCityId: string;
  status: OrderStatus;
  priority: OrderPriority;
  transportMode?: TransportMode;
  priceUsd: number;
  assignedTruckId?: string;
  assignedCarrier?: string;
  departureTime: string;
  eta: string;
  progress: number;
  distanceKm: number;
  createdAt: string;
  notes?: string;
  proofOfDelivery?: {
    id: string;
    fileName: string;
  };
  legs?: ShipmentLeg[];
}

export interface Truck {
  id: string;
  driverUserId?: string;
  code: string;
  plate: string;
  model: string;
  mode: TransportMode;
  driverName: string;
  driverPhone: string;
  status: TruckStatus;
  originCityId: string;
  destCityId: string;
  progress: number;
  speedKmh: number;
  fuelPercent: number;
  tempCelsius: number;
  cargoSummary: string;
  departureTime: string;
  eta: string;
  timeLeft: string;
  distanceKm: number;
  isRerouted?: boolean;
}

export interface Incident {
  id: string;
  title: Record<Language, string>;
  description: Record<Language, string>;
  highway: string;
  locationCityId: string;
  x: number;
  y: number;
  severity: IncidentSeverity;
  reportedAgo: string;
  affectedTruckIds: string[];
  recommendedRouteLabel: Record<Language, string>;
  detourExtraKm: number;
  detourExtraMin: number;
  resolved: boolean;
  rerouteApplied: boolean;
  imageUrl?: string;
}

export interface LiveHazard {
  id: string;
  title: string;
  category: string;
  latitude: number;
  longitude: number;
  occurredAt: string;
  sourceUrl: string;
}

export interface ActivityItem {
  id: string;
  type: 'order' | 'delivery' | 'incident' | 'fleet';
  title: Record<Language, string>;
  refId: string;
  timeAgo: string;
}

export interface NotificationItem {
  id: string;
  title: Record<Language, string>;
  message: Record<Language, string>;
  timeAgo: string;
  type: 'alert' | 'success' | 'info';
  read: boolean;
  targetTab: NavTab;
}

export interface RouteOption {
  id: string;
  nameKey: 'optimal' | 'fastest' | 'eco';
  viaLabel: string;
  distanceKm: number;
  durationLabel: string;
  durationMin: number;
  fuelCostUsd: number;
  riskLevel: 'low' | 'medium' | 'high';
  color: string;
  waypoints: [number, number][];
  coordinates?: [number, number][];
  distanceSource?: 'osrm' | 'estimate';
}

export interface TMSSettings {
  theme: ThemeMode;
  accent: AccentColor;
  animations: boolean;
  compactSidebar: boolean;
  autoRefreshTelemetry: boolean;
  emailAlerts: boolean;
  smsAlerts: boolean;
  twoFactorEnabled: boolean;
  companyName: string;
  currency: 'USD' | 'UZS';
  backgroundVideoUrl: string;
}

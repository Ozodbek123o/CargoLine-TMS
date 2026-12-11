import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  clearCustomVideoBlob,
  loadCustomVideoUrl,
  saveCustomVideoBlob,
} from '../utils/videoStore';
import { CITIES } from '../data/geography';
import { DEFAULT_SETTINGS } from '../data/analytics';
import { INITIAL_ACTIVITIES, INITIAL_INCIDENTS, INITIAL_NOTIFICATIONS } from '../data/operations';
import { INITIAL_ORDERS } from '../data/orders';
import { INITIAL_TRUCKS } from '../data/vehicles';
import {
  mapFleetUnitRow,
  mapIncidentRow,
  mapShipmentEventToActivity,
  mapShipmentLegRow,
  mapShipmentRow,
} from '../data/shipmentMapping';
import { useSupabaseAuth } from './SupabaseAuthContext';
import { translations, type TranslationSchema } from '../i18n/translations';
import { isValidShipmentWeight } from '../utils/orderValidation';
import { canAccessStaffTab, getStaffTabs } from '../utils/roleAccess';
import type {
  ActivityItem,
  Incident,
  Language,
  LiveHazard,
  NavTab,
  NotificationItem,
  Order,
  OrderPriority,
  OrderStatus,
  ShipmentLegStatus,
  TMSSettings,
  TeamInvite,
  TeamMember,
  Truck,
  TruckStatus,
  TransportMode,
  UserRole,
} from '../types/tms';

const STORAGE_KEY = 'cargoline_tms_global_v2';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warning';
}

type LiveHazardFeedStatus = 'loading' | 'live' | 'refreshing' | 'error';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isTeamMemberRole(value: unknown): value is TeamMember['role'] {
  return value === 'owner' || value === 'admin' || value === 'dispatcher' ||
    value === 'fleet_manager' || value === 'driver' || value === 'viewer';
}

function isTeamInviteRole(value: unknown): value is TeamInvite['role'] {
  return value === 'admin' || value === 'dispatcher' ||
    value === 'fleet_manager' || value === 'driver' || value === 'viewer';
}

function isTeamInviteStatus(value: unknown): value is TeamInvite['status'] {
  return value === 'pending' || value === 'accepted' || value === 'revoked';
}

function getGeoJsonPoint(value: unknown): [number, number] | null {
  if (!Array.isArray(value)) return null;
  if (
    value.length >= 2 &&
    typeof value[0] === 'number' &&
    typeof value[1] === 'number' &&
    Math.abs(value[0]) <= 180 &&
    Math.abs(value[1]) <= 90
  ) {
    return [value[1], value[0]];
  }
  for (const child of value) {
    const point = getGeoJsonPoint(child);
    if (point) return point;
  }
  return null;
}

function parseEonetEvents(payload: unknown): LiveHazard[] {
  if (!isRecord(payload) || !Array.isArray(payload.events)) {
    throw new Error('NASA EONET returned an invalid events response.');
  }

  return payload.events.flatMap((value): LiveHazard[] => {
    if (!isRecord(value) || typeof value.id !== 'string' || typeof value.title !== 'string') {
      return [];
    }

    const geometries = Array.isArray(value.geometry) ? value.geometry : [];
    let location: [number, number] | null = null;
    let occurredAt = '';
    for (let index = geometries.length - 1; index >= 0; index -= 1) {
      const geometry = geometries[index];
      if (!isRecord(geometry)) continue;
      const point = getGeoJsonPoint(geometry.coordinates);
      if (point) {
        location = point;
        occurredAt = typeof geometry.date === 'string' ? geometry.date : '';
        break;
      }
    }
    if (!location) return [];

    const categories = Array.isArray(value.categories) ? value.categories : [];
    const category = categories.find(
      (item) => isRecord(item) && typeof item.title === 'string'
    );
    const categoryTitle =
      isRecord(category) && typeof category.title === 'string' ? category.title : 'Natural event';
    const sourceUrl =
      typeof value.link === 'string'
        ? value.link
        : `https://eonet.gsfc.nasa.gov/api/v3/events/${encodeURIComponent(value.id)}`;

    return [{
      id: value.id,
      title: value.title,
      category: categoryTitle,
      latitude: location[0],
      longitude: location[1],
      occurredAt,
      sourceUrl,
    }];
  });
}

interface PersistedState {
  language: Language;
  role: UserRole;
  orders: Order[];
  trucks: Truck[];
  incidents: Incident[];
  activities: ActivityItem[];
  notifications: NotificationItem[];
  settings: TMSSettings;
}

export interface CreateOrderInput {
  client: string;
  cargo: string;
  weightTons: number;
  originCityId: string;
  destCityId: string;
  priority: OrderPriority;
  transportMode?: TransportMode;
  priceUsd: number;
  assignedTruckId?: string;
  assignedCarrier?: string;
}

export interface AddTruckInput {
  code: string;
  plate: string;
  model: string;
  mode?: TransportMode;
  driverName: string;
  driverPhone: string;
}

export interface AddLegInput {
  transportMode: TransportMode;
  originCityId: string;
  destCityId: string;
  carrierName?: string;
}

interface TMSContextValue {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationSchema;
  role: UserRole;
  setRole: (role: UserRole) => void;
  canDispatchOrders: boolean;
  canDeleteOrders: boolean;
  canManageFleet: boolean;
  canManageTeam: boolean;
  assignDriver: (truckId: string, driverUserId: string | null) => Promise<void>;
  orders: Order[];
  trucks: Truck[];
  incidents: Incident[];
  shipmentDataStatus: 'demo' | 'loading' | 'ready' | 'error';
  shipmentDataError: string | null;
  liveHazards: LiveHazard[];
  liveHazardStatus: LiveHazardFeedStatus;
  liveHazardsUpdatedAt: string | null;
  liveHazardError: string | null;
  activities: ActivityItem[];
  notifications: NotificationItem[];
  settings: TMSSettings;
  selectedTruckId: string;
  setSelectedTruckId: (id: string) => void;
  routeDraft: { originId: string; destId: string } | null;
  openCreateOrderFromRoute: (originId: string, destId: string) => void;
  clearRouteDraft: () => void;
  createOrder: (input: CreateOrderInput) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  assignTruckToShipment: (orderId: string, truckId: string | null) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
  addShipmentLeg: (orderId: string, input: AddLegInput) => Promise<void>;
  updateShipmentLegStatus: (orderId: string, legId: string, status: ShipmentLegStatus) => Promise<void>;
  uploadProofOfDelivery: (orderId: string, file: File) => Promise<void>;
  getProofOfDeliveryUrl: (orderId: string) => Promise<string>;
  addTruck: (input: AddTruckInput) => Promise<void>;
  updateTruckStatus: (truckId: string, status: TruckStatus) => Promise<void>;
  applyIncidentReroute: (incidentId: string) => Promise<void>;
  resolveIncident: (incidentId: string) => Promise<void>;
  reportIncident: (highway: string, titleEn: string, cityId: string) => Promise<void>;
  teamMembers: TeamMember[];
  teamInvites: TeamInvite[];
  inviteMember: (email: string, role: TeamInvite['role']) => Promise<void>;
  updateMemberRole: (userId: string, role: TeamInvite['role']) => Promise<void>;
  revokeInvite: (inviteId: string) => Promise<void>;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (partial: Partial<TMSSettings>) => void;
  activeVideoUrl: string;
  uploadBackgroundVideo: (file: File) => Promise<void>;
  setCustomVideoUrl: (url: string) => Promise<void>;
  resetBackgroundVideo: () => Promise<void>;
  resetDemoData: () => void;
  showToast: (text: string, tone?: 'success' | 'info' | 'warning') => void;
  toasts: ToastMessage[];
  formatMoney: (usd: number) => string;
  getCityName: (cityId: string) => string;
}

const TMSContext = createContext<TMSContextValue | null>(null);

const DEMO_TEAM_MEMBERS: TeamMember[] = [
  { userId: 'demo-owner', role: 'owner', createdAt: '2026-11-01', isSelf: true },
  { userId: 'demo-dispatch', role: 'dispatcher', createdAt: '2026-11-12' },
  { userId: 'demo-fleet', role: 'fleet_manager', createdAt: '2026-11-20' },
];

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        language: parsed.language ?? 'uz',
        role: parsed.role ?? 'Admin',
        orders: parsed.orders ?? INITIAL_ORDERS,
        trucks: parsed.trucks ?? INITIAL_TRUCKS,
        incidents: parsed.incidents ?? INITIAL_INCIDENTS,
        activities: parsed.activities ?? INITIAL_ACTIVITIES,
        notifications: parsed.notifications ?? INITIAL_NOTIFICATIONS,
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return {
    language: 'uz',
    role: 'Admin',
    orders: INITIAL_ORDERS,
    trucks: INITIAL_TRUCKS,
    incidents: INITIAL_INCIDENTS,
    activities: INITIAL_ACTIVITIES,
    notifications: INITIAL_NOTIFICATIONS,
    settings: DEFAULT_SETTINGS,
  };
}

function loadProductState(): PersistedState {
  const preferences = loadInitialState();
  return {
    language: preferences.language,
    role: 'Admin',
    orders: [],
    trucks: [],
    incidents: [],
    activities: [],
    notifications: [],
    settings: preferences.settings,
  };
}

export const TMSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const auth = useSupabaseAuth();
  const productMode = auth.mode === 'supabase';
  const organizationId = auth.organization?.id ?? null;
  const [state, setState] = useState<PersistedState>(() =>
    productMode ? loadProductState() : loadInitialState()
  );
  const [shipmentDataStatus, setShipmentDataStatus] = useState<
    'demo' | 'loading' | 'ready' | 'error'
  >(productMode ? 'loading' : 'demo');
  const [shipmentDataError, setShipmentDataError] = useState<string | null>(null);
  const [activeTab, setActiveTabState] = useState<NavTab>('dashboard');
  const [selectedTruckId, setSelectedTruckId] = useState<string>('truck-7842');
  const [routeDraft, setRouteDraft] = useState<{ originId: string; destId: string } | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState<string | null>(null);
  const uploadedVideoUrlRef = useRef<string | null>(null);
  const [liveHazards, setLiveHazards] = useState<LiveHazard[]>([]);
  const [liveHazardStatus, setLiveHazardStatus] = useState<LiveHazardFeedStatus>('loading');
  const [liveHazardsUpdatedAt, setLiveHazardsUpdatedAt] = useState<string | null>(null);
  const [liveHazardError, setLiveHazardError] = useState<string | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(() =>
    productMode ? [] : DEMO_TEAM_MEMBERS
  );
  const [teamInvites, setTeamInvites] = useState<TeamInvite[]>([]);

  // RBAC permissions derived from verified organization role (or demo role switcher)
  const canDispatchOrders = productMode
    ? auth.organizationRole === 'owner' ||
      auth.organizationRole === 'admin' ||
      auth.organizationRole === 'dispatcher'
    : state.role === 'Admin' || state.role === 'Dispatcher';
  const canDeleteOrders = productMode
    ? auth.organizationRole === 'owner' || auth.organizationRole === 'admin'
    : state.role === 'Admin';
  const canManageFleet = productMode
    ? auth.organizationRole === 'owner' ||
      auth.organizationRole === 'admin' ||
      auth.organizationRole === 'fleet_manager'
    : state.role === 'Admin' || state.role === 'Fleet Manager';
  const canManageTeam = productMode
    ? auth.organizationRole === 'owner' || auth.organizationRole === 'admin'
    : state.role === 'Admin';
  const workspaceRole = productMode ? auth.organizationRole : state.role;
  const setActiveTab = useCallback(
    (tab: NavTab) => {
      if (canAccessStaffTab(workspaceRole, tab)) setActiveTabState(tab);
    },
    [workspaceRole]
  );

  useEffect(() => {
    if (!canAccessStaffTab(workspaceRole, activeTab)) {
      const defaultTab = getStaffTabs(workspaceRole)[0];
      if (defaultTab) setActiveTabState(defaultTab);
    }
  }, [activeTab, workspaceRole]);

  useEffect(() => () => {
    if (uploadedVideoUrlRef.current) {
      URL.revokeObjectURL(uploadedVideoUrlRef.current);
      uploadedVideoUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    const controllers = new Set<AbortController>();
    const refreshLiveHazards = async () => {
      const controller = new AbortController();
      controllers.add(controller);
      const timeoutId = window.setTimeout(() => controller.abort(), 12_000);
      setLiveHazardStatus((previous) =>
        previous === 'live' || previous === 'refreshing' ? 'refreshing' : 'loading'
      );
      try {
        const response = await fetch(
          'https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=100',
          { signal: controller.signal, headers: { Accept: 'application/json' } }
        );
        if (!response.ok) {
          throw new Error(`NASA EONET request failed (${response.status}).`);
        }
        const payload: unknown = await response.json();
        const events = parseEonetEvents(payload);
        setLiveHazards(events);
        setLiveHazardsUpdatedAt(new Date().toISOString());
        setLiveHazardError(null);
        setLiveHazardStatus('live');
      } catch (error) {
        setLiveHazardError(
          error instanceof Error ? error.message : 'NASA EONET could not be reached.'
        );
        setLiveHazardStatus('error');
      } finally {
        controllers.delete(controller);
        window.clearTimeout(timeoutId);
      }
    };

    void refreshLiveHazards();
    const interval = window.setInterval(() => void refreshLiveHazards(), 5 * 60 * 1000);
    return () => {
      controllers.forEach((controller) => controller.abort());
      controllers.clear();
      window.clearInterval(interval);
    };
  }, []);

  const t = useMemo(() => translations[state.language], [state.language]);

  // Persist to localStorage in demo mode
  useEffect(() => {
    if (productMode) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage write errors
    }
  }, [productMode, state]);

  // Apply theme, accent, and animation settings to root HTML
  useEffect(() => {
    const root = document.documentElement;
    const { theme, accent, animations } = state.settings;

    const applyThemeClass = (isDark: boolean) => {
      root.classList.toggle('dark', isDark);
      root.classList.toggle('light', !isDark);
    };

    if (theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      applyThemeClass(mq.matches);
      const handler = (e: MediaQueryListEvent) => applyThemeClass(e.matches);
      mq.addEventListener('change', handler);
      root.setAttribute('data-accent', accent);
      root.classList.toggle('no-animations', !animations);
      return () => mq.removeEventListener('change', handler);
    }

    applyThemeClass(theme === 'dark');
    root.setAttribute('data-accent', accent);
    root.classList.toggle('no-animations', !animations);
  }, [state.settings]);

  const showToast = useCallback((text: string, tone: 'success' | 'info' | 'warning' = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  useEffect(() => {
    let active = true;
    loadCustomVideoUrl()
      .then((url) => {
        if (active && url) {
          uploadedVideoUrlRef.current = url;
          setUploadedVideoUrl(url);
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        console.error('Failed to restore custom background video.', error);
        showToast('Custom background video could not be restored from browser storage.', 'warning');
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const refreshOrganizationData = useCallback(async () => {
    const client = auth.client;
    if (!productMode || !client || !organizationId) return;

    setShipmentDataStatus('loading');
    setShipmentDataError(null);

    const { data, error } = await client
      .from('shipments')
      .select('*, shipment_documents(id, document_type, file_name), shipment_legs(*)')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false });

    if (error) {
      setShipmentDataError(error.message);
      setShipmentDataStatus('error');
      return;
    }

    try {
      const orders = (data ?? []).map(mapShipmentRow);

      // Load optional expansion tables gracefully so v1 migrations keep working
      const [fleetRes, incidentRes, eventsRes, membersRes, invitesRes, driversRes] = await Promise.all([
        client.from('fleet_units').select('*').eq('organization_id', organizationId).order('created_at', { ascending: false }),
        client.from('incidents').select('*').eq('organization_id', organizationId).order('created_at', { ascending: false }),
        client.from('shipment_events').select('*').eq('organization_id', organizationId).order('occurred_at', { ascending: false }).limit(12),
        client.from('organization_members').select('user_id, role, created_at').eq('organization_id', organizationId).order('created_at', { ascending: true }),
        client.from('organization_invites').select('id, email, role, status, created_at').eq('organization_id', organizationId).order('created_at', { ascending: false }),
        client.from('driver_profiles').select('user_id, email, display_name').eq('organization_id', organizationId),
      ]);

      const trucks = !fleetRes.error && Array.isArray(fleetRes.data)
        ? fleetRes.data.map(mapFleetUnitRow)
        : [];
      const incidents = !incidentRes.error && Array.isArray(incidentRes.data)
        ? incidentRes.data.map(mapIncidentRow)
        : [];
      const activities = !eventsRes.error && Array.isArray(eventsRes.data)
        ? eventsRes.data.map(mapShipmentEventToActivity).filter((item): item is ActivityItem => item !== null)
        : [];
      const driverProfiles = new Map<string, { email: string; displayName: string }>();
      if (!driversRes.error && Array.isArray(driversRes.data)) {
        driversRes.data.forEach((row) => {
          if (
            isRecord(row) &&
            typeof row.user_id === 'string' &&
            typeof row.email === 'string' &&
            typeof row.display_name === 'string'
          ) {
            driverProfiles.set(row.user_id, {
              email: row.email,
              displayName: row.display_name,
            });
          }
        });
      }

      if (!membersRes.error && Array.isArray(membersRes.data)) {
        setTeamMembers(
          membersRes.data
            .filter((row): row is { user_id: string; role: TeamMember['role']; created_at: string } =>
              isRecord(row) &&
              typeof row.user_id === 'string' &&
              isTeamMemberRole(row.role) &&
              typeof row.created_at === 'string'
            )
            .map((row) => ({
              userId: row.user_id,
              role: row.role,
              createdAt: typeof row.created_at === 'string' ? row.created_at.slice(0, 10) : '',
              isSelf: row.user_id === auth.user?.id,
              email: driverProfiles.get(row.user_id)?.email,
              displayName: driverProfiles.get(row.user_id)?.displayName,
            }))
        );
      }

      if (!invitesRes.error && Array.isArray(invitesRes.data)) {
        setTeamInvites(
          invitesRes.data
            .filter((row): row is {
              id: string;
              email: string;
              role: TeamInvite['role'];
              status: TeamInvite['status'];
              created_at: string;
            } =>
              isRecord(row) &&
              typeof row.id === 'string' &&
              typeof row.email === 'string' &&
              isTeamInviteRole(row.role) &&
              isTeamInviteStatus(row.status) &&
              typeof row.created_at === 'string'
            )
            .map((row) => ({
              id: row.id,
              email: row.email,
              role: row.role,
              status: row.status,
              createdAt: typeof row.created_at === 'string' ? row.created_at.slice(0, 10) : '',
            }))
        );
      }

      setState((previous) => ({ ...previous, orders, trucks, incidents, activities }));
      if (trucks[0]) setSelectedTruckId(trucks[0].id);
      setShipmentDataStatus('ready');
    } catch (mappingError) {
      setShipmentDataError(
        mappingError instanceof Error ? mappingError.message : 'Shipment data is invalid.'
      );
      setShipmentDataStatus('error');
    }
  }, [auth.client, auth.user?.id, organizationId, productMode]);

  useEffect(() => {
    void refreshOrganizationData();
  }, [refreshOrganizationData]);

  // Supabase Realtime subscription for multi-user live sync
  useEffect(() => {
    const client = auth.client;
    if (!productMode || !client || !organizationId) return;

    const channel = client
      .channel(`org-live-${organizationId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'shipments', filter: `organization_id=eq.${organizationId}` },
        () => { void refreshOrganizationData(); }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'fleet_units', filter: `organization_id=eq.${organizationId}` },
        () => { void refreshOrganizationData(); }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'incidents', filter: `organization_id=eq.${organizationId}` },
        () => { void refreshOrganizationData(); }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'organization_members', filter: `organization_id=eq.${organizationId}` },
        () => { void refreshOrganizationData(); }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'organization_invites', filter: `organization_id=eq.${organizationId}` },
        () => { void refreshOrganizationData(); }
      )
      .subscribe();

    return () => {
      void client.removeChannel(channel);
    };
  }, [auth.client, organizationId, productMode, refreshOrganizationData]);

  // Simulated real-time telemetry movement (demo mode)
  useEffect(() => {
    if (productMode || !state.settings.autoRefreshTelemetry) return;
    const timer = setInterval(() => {
      setState((prev) => ({
        ...prev,
        trucks: prev.trucks.map((truck) => {
          if (truck.status !== 'on_route') return truck;
          const nextProg = truck.progress >= 99 ? 14 : truck.progress + 1;
          const deltaSpeed = Math.round((Math.random() - 0.5) * 4);
          const minSpd = truck.mode === 'air' ? 830 : truck.mode === 'sea' ? 34 : 62;
          const maxSpd = truck.mode === 'air' ? 920 : truck.mode === 'sea' ? 46 : 90;
          const nextSpeed = Math.max(minSpd, Math.min(maxSpd, truck.speedKmh + deltaSpeed));
          const remHoursRaw = ((100 - nextProg) * truck.distanceKm) / (100 * Math.max(30, nextSpeed));
          const remHours = Math.max(0, Math.floor(remHoursRaw));
          const remMins = Math.max(5, Math.round((remHoursRaw - remHours) * 60));
          return {
            ...truck,
            progress: nextProg,
            speedKmh: nextSpeed,
            timeLeft:
              remHours >= 24
                ? `${Math.floor(remHours / 24)}d ${remHours % 24}h`
                : `${remHours}h ${remMins.toString().padStart(2, '0')}m`,
          };
        }),
      }));
    }, 3000);
    return () => clearInterval(timer);
  }, [productMode, state.settings.autoRefreshTelemetry]);

  const setLanguage = useCallback((language: Language) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const setRole = useCallback((role: UserRole) => {
    setState((prev) => ({ ...prev, role }));
  }, []);

  const createOrder = useCallback(
    async (input: CreateOrderInput) => {
      if (!canDispatchOrders) {
        throw new Error('Your current role does not have permission to create shipments.');
      }
      if (!isValidShipmentWeight(input.weightTons)) {
        throw new Error(`Shipment weight must be greater than 0 and no more than 99,999,999.99 tons.`);
      }
      if (
        input.assignedTruckId &&
        state.orders.some(
          (order) =>
            order.assignedTruckId === input.assignedTruckId &&
            order.status !== 'delivered'
        )
      ) {
        throw new Error('This vehicle is already assigned to an active shipment.');
      }
      const fromCity = CITIES.find((c) => c.id === input.originCityId) ?? CITIES[0];
      const toCity = CITIES.find((c) => c.id === input.destCityId) ?? CITIES[2];
      const distKm = Math.max(
        420,
        Math.round(Math.hypot(toCity.x - fromCity.x, toCity.y - fromCity.y) * 28.5)
      );
      const transportMode = input.transportMode ?? 'road';

      if (productMode) {
        if (!auth.client || !organizationId) {
          throw new Error('Your organization session is missing. Sign in again and retry.');
        }
        const reference = `#GL-${Date.now().toString(36).toUpperCase()}`;
        const { data, error } = await auth.client
          .from('shipments')
          .insert({
            organization_id: organizationId,
            reference,
            client_name: input.client.trim(),
            cargo_description: input.cargo.trim(),
            weight_tons: input.weightTons,
            origin_city_id: input.originCityId,
            destination_city_id: input.destCityId,
            transport_mode: transportMode,
            status: 'pending',
            priority: input.priority,
            price_usd: input.priceUsd,
            assigned_truck_id: input.assignedTruckId || null,
            assigned_carrier: input.assignedCarrier?.trim() || null,
            distance_km: distKm,
          })
          .select('*, shipment_documents(id, document_type, file_name), shipment_legs(*)')
          .single();
        if (error) throw new Error(error.message);

        const createdOrder = mapShipmentRow(data);
        setState((previous) => ({
          ...previous,
          orders: [createdOrder, ...previous.orders],
        }));
        setShipmentDataStatus('ready');
        showToast(`${reference} — ${input.client}`, 'success');
        return;
      }

      const nextNum = 7847 + state.orders.length;
      const newId = `#GL-${nextNum}`;

      const hasTruck = Boolean(input.assignedTruckId);
      const newOrder: Order = {
        id: newId,
        client: input.client,
        cargo: input.cargo,
        weightTons: input.weightTons,
        originCityId: input.originCityId,
        destCityId: input.destCityId,
        status: hasTruck ? 'in_transit' : 'pending',
        priority: input.priority,
        transportMode,
        priceUsd: input.priceUsd,
        assignedTruckId: input.assignedTruckId,
        assignedCarrier: input.assignedCarrier,
        departureTime: 'Just now',
        eta: 'Today, +4h',
        progress: hasTruck ? 8 : 0,
        distanceKm: distKm,
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      };

      const activity: ActivityItem = {
        id: `act-${Date.now()}`,
        type: 'order',
        title: {
          uz: `Yangi buyurtma ${newId} yaratildi`,
          en: `New order ${newId}`,
          ru: `Новый заказ ${newId}`,
        },
        refId: newId,
        timeAgo: 'Just now',
      };

      setState((prev) => ({
        ...prev,
        orders: [newOrder, ...prev.orders],
        trucks: hasTruck
          ? prev.trucks.map((tr) =>
              tr.id === input.assignedTruckId
                ? {
                    ...tr,
                    status: 'on_route',
                    originCityId: input.originCityId,
                    destCityId: input.destCityId,
                    progress: 8,
                    speedKmh: 74,
                    cargoSummary: `${input.cargo} (${input.weightTons}t)`,
                    distanceKm: distKm,
                    departureTime: 'Now',
                    eta: '+4h 00min',
                    timeLeft: '4h 00min',
                  }
                : tr
            )
          : prev.trucks,
        activities: [activity, ...prev.activities.slice(0, 9)],
      }));

      showToast(`${newId} — ${input.client}`, 'success');
    },
    [auth.client, canDispatchOrders, organizationId, productMode, showToast, state.orders]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      if (!canDispatchOrders) {
        throw new Error('Your current role cannot modify shipment status.');
      }
      if (productMode) {
        if (!auth.client || !organizationId) {
          throw new Error('Your organization session is missing. Sign in again and retry.');
        }
        const currentOrder = state.orders.find((order) => order.id === orderId);
        if (!currentOrder) throw new Error(`Shipment ${orderId} is not available in this organization.`);
        if (status === 'delivered' && !currentOrder.proofOfDelivery) {
          showToast(t.orders.podRequired, 'warning');
          return;
        }

        const { data, error } = await auth.client
          .from('shipments')
          .update({
            status,
            progress: status === 'delivered' ? 100 : status === 'pending' ? 0 : Math.max(15, currentOrder.progress),
          })
          .eq('organization_id', organizationId)
          .eq('reference', orderId)
          .select('*, shipment_documents(id, document_type, file_name), shipment_legs(*)')
          .single();
        if (error) throw new Error(error.message);

        const updatedOrder = mapShipmentRow(data);
        setState((previous) => ({
          ...previous,
          orders: previous.orders.map((order) => (order.id === orderId ? updatedOrder : order)),
        }));
        showToast(`${orderId} updated`, 'info');
        return;
      }

      setState((prev) => {
        const updatedOrders = prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status,
                progress: status === 'delivered' ? 100 : status === 'pending' ? 0 : Math.max(15, o.progress),
              }
            : o
        );
        const activity: ActivityItem = {
          id: `act-${Date.now()}`,
          type: status === 'delivered' ? 'delivery' : 'order',
          title: {
            uz: `Buyurtma ${orderId} → ${status}`,
            en: `Order ${orderId} marked ${status}`,
            ru: `Заказ ${orderId} → ${status}`,
          },
          refId: orderId,
          timeAgo: 'Just now',
        };
        return {
          ...prev,
          orders: updatedOrders,
          activities: [activity, ...prev.activities.slice(0, 9)],
        };
      });
      showToast(`${orderId} updated`, 'info');
    },
    [auth.client, canDispatchOrders, organizationId, productMode, showToast, state.orders, t.orders.podRequired]
  );

  const assignTruckToShipment = useCallback(
    async (orderId: string, truckId: string | null) => {
      if (!canDispatchOrders) {
        throw new Error('Your current role cannot assign vehicles to shipments.');
      }
      if (truckId && !state.trucks.some((truck) => truck.id === truckId)) {
        throw new Error('The selected vehicle is not available in this organization.');
      }
      const currentOrder = state.orders.find((order) => order.id === orderId);
      if (!currentOrder) {
        throw new Error(`Shipment ${orderId} is not available in this organization.`);
      }
      if (currentOrder.status === 'delivered') {
        throw new Error('A delivered shipment can no longer be reassigned.');
      }
      if (
        truckId &&
        state.orders.some(
          (order) =>
            order.id !== orderId &&
            order.assignedTruckId === truckId &&
            order.status !== 'delivered'
        )
      ) {
        throw new Error('This vehicle is already assigned to another active shipment.');
      }

      if (productMode) {
        if (!auth.client || !organizationId) {
          throw new Error('Your organization session is missing. Sign in again and retry.');
        }
        const { data, error } = await auth.client
          .from('shipments')
          .update({ assigned_truck_id: truckId })
          .eq('organization_id', organizationId)
          .eq('reference', orderId)
          .select('*, shipment_documents(id, document_type, file_name), shipment_legs(*)')
          .single();
        if (error) throw new Error(error.message);
        const updatedOrder = mapShipmentRow(data);
        setState((previous) => ({
          ...previous,
          orders: previous.orders.map((order) => order.id === orderId ? updatedOrder : order),
        }));
        return;
      }

      setState((previous) => ({
        ...previous,
        orders: previous.orders.map((order) =>
          order.id === orderId ? { ...order, assignedTruckId: truckId ?? undefined } : order
        ),
      }));
    },
    [auth.client, canDispatchOrders, organizationId, productMode, state.orders, state.trucks]
  );

  const deleteOrder = useCallback(
    async (orderId: string) => {
      if (!canDeleteOrders) {
        throw new Error('Only Admin or Owner roles can delete shipments.');
      }
      if (productMode) {
        if (!auth.client || !organizationId) {
          throw new Error('Your organization session is missing. Sign in again and retry.');
        }
        const { data, error } = await auth.client
          .from('shipments')
          .delete()
          .eq('organization_id', organizationId)
          .eq('reference', orderId)
          .select('reference')
          .single();
        if (error) throw new Error(error.message);
        if (!data) throw new Error(`Shipment ${orderId} could not be deleted.`);
      }
      setState((prev) => ({
        ...prev,
        orders: prev.orders.filter((o) => o.id !== orderId),
      }));
      showToast(`${orderId} deleted`, 'warning');
    },
    [auth.client, canDeleteOrders, organizationId, productMode, showToast]
  );

  const addShipmentLeg = useCallback(
    async (orderId: string, input: AddLegInput) => {
      if (!canDispatchOrders) {
        throw new Error('Your role cannot edit multimodal route legs.');
      }
      const targetOrder = state.orders.find((o) => o.id === orderId);
      if (!targetOrder) throw new Error('Shipment not found.');
      const nextSeq = (targetOrder.legs?.length ?? 0) + 1;

      if (productMode && auth.client && organizationId) {
        const { data: shipmentRow, error: findErr } = await auth.client
          .from('shipments')
          .select('id')
          .eq('organization_id', organizationId)
          .eq('reference', orderId)
          .single();
        if (findErr || !shipmentRow || typeof shipmentRow.id !== 'string') {
          throw new Error(findErr?.message ?? 'Shipment record missing.');
        }

        const { data: legRow, error: insertErr } = await auth.client
          .from('shipment_legs')
          .insert({
            organization_id: organizationId,
            shipment_id: shipmentRow.id,
            sequence_number: nextSeq,
            transport_mode: input.transportMode,
            origin_city_id: input.originCityId,
            destination_city_id: input.destCityId,
            carrier_name: input.carrierName?.trim() || null,
            status: 'planned',
          })
          .select('*')
          .single();
        if (insertErr) throw new Error(insertErr.message);

        const mapped = mapShipmentLegRow(legRow);
        setState((prev) => ({
          ...prev,
          orders: prev.orders.map((o) =>
            o.id === orderId ? { ...o, legs: [...(o.legs ?? []), mapped] } : o
          ),
        }));
        showToast(`Leg #${nextSeq} added to ${orderId}`, 'success');
        return;
      }

      const newLeg = {
        id: `leg-${Date.now()}`,
        sequenceNumber: nextSeq,
        transportMode: input.transportMode,
        originCityId: input.originCityId,
        destCityId: input.destCityId,
        carrierName: input.carrierName?.trim() || undefined,
        status: 'planned' as const,
      };
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, legs: [...(o.legs ?? []), newLeg] } : o
        ),
      }));
      showToast(`Leg #${nextSeq} added to ${orderId}`, 'success');
    },
    [auth.client, canDispatchOrders, organizationId, productMode, showToast, state.orders]
  );

  const updateShipmentLegStatus = useCallback(
    async (orderId: string, legId: string, status: ShipmentLegStatus) => {
      if (!canDispatchOrders) {
        throw new Error('Your role cannot update leg status.');
      }
      if (productMode && auth.client && organizationId) {
        const { error } = await auth.client
          .from('shipment_legs')
          .update({ status })
          .eq('organization_id', organizationId)
          .eq('id', legId);
        if (error) throw new Error(error.message);
      }

      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                legs: (o.legs ?? []).map((leg) => (leg.id === legId ? { ...leg, status } : leg)),
              }
            : o
        ),
      }));
      showToast(`Leg updated → ${status}`, 'info');
    },
    [auth.client, canDispatchOrders, organizationId, productMode, showToast]
  );

  const uploadProofOfDelivery = useCallback(
    async (orderId: string, file: File) => {
      if (!productMode || !auth.client || !organizationId) {
        throw new Error('Proof of delivery upload requires a configured organization workspace.');
      }
      if (!canDispatchOrders) {
        throw new Error('Your role cannot upload proof of delivery.');
      }
      const allowedTypes = new Set(['application/pdf', 'image/jpeg', 'image/png']);
      if (!allowedTypes.has(file.type)) {
        throw new Error('Upload a PDF, JPEG, or PNG proof-of-delivery file.');
      }
      if (file.size < 1 || file.size > 20 * 1024 * 1024) {
        throw new Error('Proof of delivery must be smaller than 20 MB.');
      }

      const { data: shipment, error: shipmentError } = await auth.client
        .from('shipments')
        .select('id')
        .eq('organization_id', organizationId)
        .eq('reference', orderId)
        .single();
      if (shipmentError) throw new Error(shipmentError.message);
      if (!shipment || typeof shipment.id !== 'string') {
        throw new Error(`Shipment ${orderId} could not be found.`);
      }

      const safeFileName = file.name.replace(/[^A-Za-z0-9._-]/g, '_').slice(-120) || 'proof.pdf';
      const objectPath = `${organizationId}/${shipment.id}/${crypto.randomUUID()}-${safeFileName}`;
      const { error: uploadError } = await auth.client.storage
        .from('shipment-documents')
        .upload(objectPath, file, { contentType: file.type, upsert: false });
      if (uploadError) throw new Error(uploadError.message);

      const { data: document, error: documentError } = await auth.client
        .from('shipment_documents')
        .insert({
          organization_id: organizationId,
          shipment_id: shipment.id,
          document_type: 'pod',
          file_name: file.name,
          object_path: objectPath,
          content_type: file.type,
          file_size_bytes: file.size,
        })
        .select('id, file_name')
        .single();
      if (documentError) {
        await auth.client.storage.from('shipment-documents').remove([objectPath]);
        throw new Error(documentError.message);
      }
      if (!document || typeof document.id !== 'string' || typeof document.file_name !== 'string') {
        throw new Error('The proof-of-delivery record was saved but returned invalid metadata.');
      }

      setState((previous) => ({
        ...previous,
        orders: previous.orders.map((order) =>
          order.id === orderId
            ? { ...order, proofOfDelivery: { id: document.id, fileName: document.file_name } }
            : order
        ),
      }));
      showToast(`${file.name} uploaded`, 'success');
    },
    [auth.client, canDispatchOrders, organizationId, productMode, showToast]
  );

  const getProofOfDeliveryUrl = useCallback(
    async (orderId: string) => {
      if (!productMode || !auth.client || !organizationId) {
        throw new Error('Proof of delivery is available only in the configured organization workspace.');
      }
      const { data: shipment, error: shipmentError } = await auth.client
        .from('shipments')
        .select('id')
        .eq('organization_id', organizationId)
        .eq('reference', orderId)
        .single();
      if (shipmentError) throw new Error(shipmentError.message);
      if (!shipment || typeof shipment.id !== 'string') {
        throw new Error(`Shipment ${orderId} could not be found.`);
      }

      const { data: document, error: documentError } = await auth.client
        .from('shipment_documents')
        .select('object_path')
        .eq('organization_id', organizationId)
        .eq('shipment_id', shipment.id)
        .eq('document_type', 'pod')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (documentError) throw new Error(documentError.message);
      if (!document || typeof document.object_path !== 'string') {
        throw new Error(`Shipment ${orderId} has no proof-of-delivery document.`);
      }

      const { data: signedFile, error: signedUrlError } = await auth.client.storage
        .from('shipment-documents')
        .createSignedUrl(document.object_path, 120);
      if (signedUrlError) throw new Error(signedUrlError.message);
      return signedFile.signedUrl;
    },
    [auth.client, organizationId, productMode]
  );

  const addTruck = useCallback(
    async (input: AddTruckInput) => {
      if (!canManageFleet) {
        throw new Error('Your role cannot modify fleet vehicles.');
      }
      const normalizedCode = input.code.startsWith('#') ? input.code : `#${input.code}`;
      const mode = input.mode ?? 'road';

      if (productMode && auth.client && organizationId) {
        const { data, error } = await auth.client
          .from('fleet_units')
          .insert({
            organization_id: organizationId,
            code: normalizedCode,
            plate: input.plate.trim(),
            model: input.model.trim(),
            transport_mode: mode,
            driver_name: input.driverName.trim(),
            driver_phone: input.driverPhone.trim(),
            status: 'idle',
          })
          .select('*')
          .single();
        if (error) {
          throw new Error(error.message);
        }
        const created = mapFleetUnitRow(data);
        setState((prev) => ({ ...prev, trucks: [created, ...prev.trucks] }));
        setSelectedTruckId(created.id);
        showToast(`${created.code} (${created.plate}) added`, 'success');
        return;
      }

      const newTruck: Truck = {
        id: `truck-${Date.now().toString().slice(-4)}`,
        code: normalizedCode,
        plate: input.plate,
        model: input.model,
        mode,
        driverName: input.driverName,
        driverPhone: input.driverPhone,
        status: 'idle',
        originCityId: 'tashkent',
        destCityId: 'tashkent',
        progress: 0,
        speedKmh: 0,
        fuelPercent: 98,
        tempCelsius: 18.0,
        cargoSummary: 'Ready at Global Hub',
        departureTime: '--:--',
        eta: '--:--',
        timeLeft: '--',
        distanceKm: 0,
      };
      setState((prev) => ({
        ...prev,
        trucks: [newTruck, ...prev.trucks],
      }));
      showToast(`${newTruck.code} (${newTruck.plate}) added`, 'success');
    },
    [auth.client, canManageFleet, organizationId, productMode, showToast]
  );

  const assignDriver = useCallback(
    async (truckId: string, driverUserId: string | null) => {
      if (!canManageFleet) throw new Error('Your role cannot assign fleet drivers.');
      const truck = state.trucks.find((item) => item.id === truckId);
      if (!truck) throw new Error('The selected vehicle is not available.');
      const driver = driverUserId
        ? teamMembers.find((member) => member.userId === driverUserId && member.role === 'driver')
        : undefined;
      if (driverUserId && !driver) throw new Error('Select an active driver in this organization.');

      if (productMode) {
        if (!auth.client || !organizationId) {
          throw new Error('Your organization session is missing. Sign in again and retry.');
        }
        const { error } = await auth.client
          .from('fleet_units')
          .update({
            driver_user_id: driverUserId,
            ...(driver
              ? {
                  driver_name: driver.displayName ?? driver.email ?? truck.driverName,
                  driver_phone: '',
                }
              : {}),
          })
          .eq('organization_id', organizationId)
          .eq('id', truckId);
        if (error) throw new Error(error.message);
      }

      setState((previous) => ({
        ...previous,
        trucks: previous.trucks.map((item) =>
          item.id === truckId
            ? {
                ...item,
                driverUserId: driverUserId ?? undefined,
                ...(driver
                  ? {
                      driverName: driver.displayName ?? driver.email ?? item.driverName,
                      driverPhone: '',
                    }
                  : {}),
              }
            : item
        ),
      }));
      showToast(driver ? `Driver assigned: ${driver.email ?? driver.userId}` : 'Driver unassigned.', 'success');
    },
    [auth.client, canManageFleet, organizationId, productMode, showToast, state.trucks, teamMembers]
  );

  const updateTruckStatus = useCallback(
    async (truckId: string, status: TruckStatus) => {
      if (!canManageFleet) {
        showToast('Your role cannot modify fleet status.', 'warning');
        return;
      }
      const nextSpeed = status === 'on_route' ? 74 : 0;
      if (productMode && auth.client && organizationId) {
        const { error } = await auth.client
          .from('fleet_units')
          .update({ status, speed_kmh: nextSpeed })
          .eq('organization_id', organizationId)
          .eq('id', truckId);
        if (error) {
          showToast(error.message, 'warning');
          return;
        }
      }

      setState((prev) => ({
        ...prev,
        trucks: prev.trucks.map((tr) =>
          tr.id === truckId ? { ...tr, status, speedKmh: nextSpeed } : tr
        ),
      }));
      showToast(`Unit status updated → ${status}`, 'info');
    },
    [auth.client, canManageFleet, organizationId, productMode, showToast]
  );

  const applyIncidentReroute = useCallback(
    async (incidentId: string) => {
      if (!canDispatchOrders) {
        showToast('Your role cannot dispatch emergency reroutes.', 'warning');
        return;
      }
      if (productMode && auth.client && organizationId) {
        const { error } = await auth.client
          .from('incidents')
          .update({ reroute_applied: true })
          .eq('organization_id', organizationId)
          .eq('id', incidentId);
        if (error) {
          showToast(error.message, 'warning');
          return;
        }
      }

      setState((prev) => {
        const target = prev.incidents.find((i) => i.id === incidentId);
        if (!target) return prev;
        return {
          ...prev,
          incidents: prev.incidents.map((inc) =>
            inc.id === incidentId ? { ...inc, rerouteApplied: true } : inc
          ),
          trucks: prev.trucks.map((tr) =>
            target.affectedTruckIds.includes(tr.id)
              ? { ...tr, isRerouted: true, status: 'on_route', speedKmh: 66 }
              : tr
          ),
          activities: [
            {
              id: `act-${Date.now()}`,
              type: 'fleet',
              title: {
                uz: `${target.highway} bo‘yicha global aylanma yo‘l faollashtirildi`,
                en: `Global bypass dispatched for ${target.highway}`,
                ru: `Активирован глобальный объезд для ${target.highway}`,
              },
              refId: target.highway,
              timeAgo: 'Just now',
            },
            ...prev.activities.slice(0, 9),
          ],
        };
      });
      showToast(t.emergency.alternativeApplied, 'success');
    },
    [auth.client, canDispatchOrders, organizationId, productMode, showToast, t.emergency.alternativeApplied]
  );

  const resolveIncident = useCallback(
    async (incidentId: string) => {
      if (!canDispatchOrders) {
        showToast('Your role cannot resolve incidents.', 'warning');
        return;
      }
      if (productMode && auth.client && organizationId) {
        const { error } = await auth.client
          .from('incidents')
          .update({ resolved: true })
          .eq('organization_id', organizationId)
          .eq('id', incidentId);
        if (error) {
          showToast(error.message, 'warning');
          return;
        }
      }

      setState((prev) => ({
        ...prev,
        incidents: prev.incidents.map((inc) =>
          inc.id === incidentId ? { ...inc, resolved: true } : inc
        ),
      }));
      showToast('Incident resolved', 'success');
    },
    [auth.client, canDispatchOrders, organizationId, productMode, showToast]
  );

  const reportIncident = useCallback(
    async (highway: string, titleEn: string, cityId: string) => {
      if (!canDispatchOrders) {
        showToast('Your role cannot report incidents.', 'warning');
        return;
      }
      const city = CITIES.find((c) => c.id === cityId) ?? CITIES[0];

      if (productMode && auth.client && organizationId) {
        const { data, error } = await auth.client
          .from('incidents')
          .insert({
            organization_id: organizationId,
            title: titleEn.trim(),
            description: `Emergency disruption reported along ${highway} corridor`,
            highway: highway.trim(),
            location_city_id: cityId,
            severity: 'warning',
            recommended_route_label: 'Regional Secondary Bypass Route',
            detour_extra_km: 28,
            detour_extra_min: 25,
          })
          .select('*')
          .single();
        if (error) {
          showToast(error.message, 'warning');
          return;
        }
        const created = mapIncidentRow(data);
        setState((prev) => ({ ...prev, incidents: [created, ...prev.incidents] }));
        showToast(`${highway} incident reported`, 'warning');
        return;
      }

      const newInc: Incident = {
        id: `inc-${Date.now()}`,
        title: { uz: titleEn, en: titleEn, ru: titleEn },
        description: {
          uz: `${highway} yo‘nalishida dispetcher tomonidan favqulodda holat qayd etildi`,
          en: `Emergency disruption reported along ${highway} corridor`,
          ru: `Зафиксировано происшествие на трассе ${highway}`,
        },
        highway,
        locationCityId: cityId,
        x: city.x,
        y: city.y,
        severity: 'warning',
        reportedAgo: 'Just now',
        affectedTruckIds: [],
        recommendedRouteLabel: {
          uz: 'Muqobil mintaqaviy aylanma yo‘l',
          en: 'Regional Secondary Bypass Route',
          ru: 'Региональный объездной маршрут',
        },
        detourExtraKm: 28,
        detourExtraMin: 25,
        resolved: false,
        rerouteApplied: false,
      };
      setState((prev) => ({
        ...prev,
        incidents: [newInc, ...prev.incidents],
      }));
      showToast(`${highway} incident reported`, 'warning');
    },
    [auth.client, canDispatchOrders, organizationId, productMode, showToast]
  );

  const inviteMember = useCallback(
    async (email: string, inviteRole: TeamInvite['role']) => {
      if (!canManageTeam) {
        throw new Error('Only organization owners or admins can invite team members.');
      }
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail.includes('@')) throw new Error('Enter a valid email address.');

      if (productMode && auth.client && organizationId) {
        const { data, error } = await auth.client
          .from('organization_invites')
          .insert({
            organization_id: organizationId,
            email: cleanEmail,
            role: inviteRole,
          })
          .select('id, email, role, status, created_at')
          .single();
        if (error) throw new Error(error.message);
        if (isRecord(data) && typeof data.id === 'string') {
          setTeamInvites((prev) => [
            {
              id: data.id as string,
              email: cleanEmail,
              role: inviteRole,
              status: 'pending',
              createdAt: new Date().toISOString().slice(0, 10),
            },
            ...prev,
          ]);
        }
        showToast(`Invite created for ${cleanEmail}`, 'success');
        return;
      }

      setTeamInvites((prev) => [
        {
          id: `inv-${Date.now()}`,
          email: cleanEmail,
          role: inviteRole,
          status: 'pending',
          createdAt: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ]);
      showToast(`Invite created for ${cleanEmail}`, 'success');
    },
    [auth.client, canManageTeam, organizationId, productMode, showToast]
  );

  const updateMemberRole = useCallback(
    async (userId: string, nextRole: TeamInvite['role']) => {
      if (!canManageTeam) throw new Error('Only owners or admins can change roles.');
      if (productMode && auth.client && organizationId) {
        const { error } = await auth.client.rpc('update_organization_member_role', {
          target_org: organizationId,
          target_user: userId,
          new_role: nextRole,
        });
        if (error) throw new Error(error.message);
      }
      setTeamMembers((prev) =>
        prev.map((m) => (m.userId === userId ? { ...m, role: nextRole } : m))
      );
      showToast('Member role updated', 'info');
    },
    [auth.client, canManageTeam, organizationId, productMode, showToast]
  );

  const revokeInvite = useCallback(
    async (inviteId: string) => {
      if (!canManageTeam) throw new Error('Only owners or admins can revoke invites.');
      if (productMode && auth.client && organizationId) {
        const { data, error } = await auth.client
          .from('organization_invites')
          .update({ status: 'revoked' })
          .eq('organization_id', organizationId)
          .eq('id', inviteId)
          .eq('status', 'pending')
          .select('id')
          .maybeSingle();
        if (error) throw new Error(error.message);
        if (!data) throw new Error('This invite is no longer pending.');
      }
      setTeamInvites((prev) =>
        prev.map((invite) =>
          invite.id === inviteId ? { ...invite, status: 'revoked' } : invite
        )
      );
      showToast('Invite revoked', 'warning');
    },
    [auth.client, canManageTeam, organizationId, productMode, showToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const updateSettings = useCallback((partial: Partial<TMSSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  }, []);

  const uploadBackgroundVideo = useCallback(
    async (file: File) => {
      try {
        const objUrl = await saveCustomVideoBlob(file);
        if (uploadedVideoUrlRef.current) URL.revokeObjectURL(uploadedVideoUrlRef.current);
        uploadedVideoUrlRef.current = objUrl;
        setUploadedVideoUrl(objUrl);
        showToast(`${file.name} — video updated!`, 'success');
      } catch (error) {
        console.error('Failed to save custom background video.', error);
        showToast('Could not save the selected background video.', 'warning');
      }
    },
    [showToast]
  );

  const setCustomVideoUrl = useCallback(
    async (url: string) => {
      try {
        await clearCustomVideoBlob();
      } catch (error) {
        console.error('Failed to remove the uploaded background video.', error);
        showToast('Could not remove the uploaded background video.', 'warning');
        return;
      }
      if (uploadedVideoUrlRef.current) URL.revokeObjectURL(uploadedVideoUrlRef.current);
      uploadedVideoUrlRef.current = null;
      setUploadedVideoUrl(null);
      updateSettings({ backgroundVideoUrl: url.trim() || DEFAULT_SETTINGS.backgroundVideoUrl });
      showToast('Background video URL updated!', 'success');
    },
    [updateSettings, showToast]
  );

  const resetBackgroundVideo = useCallback(async () => {
    try {
      await clearCustomVideoBlob();
    } catch (error) {
      console.error('Failed to reset the background video.', error);
      showToast('Could not reset the background video.', 'warning');
      return;
    }
    if (uploadedVideoUrlRef.current) URL.revokeObjectURL(uploadedVideoUrlRef.current);
    uploadedVideoUrlRef.current = null;
    setUploadedVideoUrl(null);
    updateSettings({ backgroundVideoUrl: DEFAULT_SETTINGS.backgroundVideoUrl });
    showToast('Default Earth video restored', 'info');
  }, [updateSettings, showToast]);

  const activeVideoUrl = uploadedVideoUrl ?? (state.settings.backgroundVideoUrl || '/videos/earth-spin.mp4');

  const resetDemoData = useCallback(() => {
    if (productMode) {
      showToast('Organization records cannot be reset here.', 'warning');
      return;
    }
    localStorage.removeItem(STORAGE_KEY);
    setState({
      language: state.language,
      role: 'Admin',
      orders: INITIAL_ORDERS,
      trucks: INITIAL_TRUCKS,
      incidents: INITIAL_INCIDENTS,
      activities: INITIAL_ACTIVITIES,
      notifications: INITIAL_NOTIFICATIONS,
      settings: DEFAULT_SETTINGS,
    });
    showToast(translations[state.language].settings.resetToast, 'info');
  }, [productMode, state.language, showToast]);

  const openCreateOrderFromRoute = useCallback((originId: string, destId: string) => {
    setRouteDraft({ originId, destId });
    setActiveTab('orders');
  }, []);

  const clearRouteDraft = useCallback(() => setRouteDraft(null), []);

  const formatMoney = useCallback(
    (usd: number) => {
      if (state.settings.currency === 'UZS') {
        const uzs = Math.round(usd * 12850);
        return `${uzs.toLocaleString('en-US')} UZS`;
      }
      return `$${usd.toLocaleString('en-US')}`;
    },
    [state.settings.currency]
  );

  const getCityName = useCallback(
    (cityId: string) => {
      const found = CITIES.find((c) => c.id === cityId);
      return found ? found.name[state.language] : cityId;
    },
    [state.language]
  );

  const value: TMSContextValue = {
    activeTab,
    setActiveTab,
    language: state.language,
    setLanguage,
    t,
    role: state.role,
    setRole,
    canDispatchOrders,
    canDeleteOrders,
    canManageFleet,
    canManageTeam,
    assignDriver,
    orders: state.orders,
    trucks: state.trucks,
    incidents: state.incidents,
    shipmentDataStatus,
    shipmentDataError,
    liveHazards,
    liveHazardStatus,
    liveHazardsUpdatedAt,
    liveHazardError,
    activities: state.activities,
    notifications: state.notifications,
    settings: state.settings,
    selectedTruckId,
    setSelectedTruckId,
    routeDraft,
    openCreateOrderFromRoute,
    clearRouteDraft,
    createOrder,
    updateOrderStatus,
    assignTruckToShipment,
    deleteOrder,
    addShipmentLeg,
    updateShipmentLegStatus,
    uploadProofOfDelivery,
    getProofOfDeliveryUrl,
    addTruck,
    updateTruckStatus,
    applyIncidentReroute,
    resolveIncident,
    reportIncident,
    teamMembers,
    teamInvites,
    inviteMember,
    updateMemberRole,
    revokeInvite,
    markNotificationRead,
    markAllNotificationsRead,
    updateSettings,
    activeVideoUrl,
    uploadBackgroundVideo,
    setCustomVideoUrl,
    resetBackgroundVideo,
    resetDemoData,
    showToast,
    toasts,
    formatMoney,
    getCityName,
  };

  return <TMSContext.Provider value={value}>{children}</TMSContext.Provider>;
};

export function useTMS() {
  const ctx = useContext(TMSContext);
  if (!ctx) throw new Error('useTMS must be used within TMSProvider');
  return ctx;
}

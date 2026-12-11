import { CITIES } from './geography';
import type {
  ActivityItem,
  Incident,
  IncidentSeverity,
  Order,
  OrderPriority,
  OrderStatus,
  ShipmentLeg,
  ShipmentLegStatus,
  TransportMode,
  Truck,
  TruckStatus,
} from '../types/tms';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requiredString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`Shipment response is missing a valid ${key} field.`);
  }
  return value;
}

function requiredNumber(record: Record<string, unknown>, key: string): number {
  const value = record[key];
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`Shipment response is missing a valid ${key} field.`);
  }
  return value;
}

function isStatus(value: unknown): value is OrderStatus {
  return value === 'pending' || value === 'in_transit' || value === 'delivered' || value === 'delayed';
}

function isPriority(value: unknown): value is OrderPriority {
  return value === 'standard' || value === 'express' || value === 'critical';
}

function isTransportMode(value: unknown): value is TransportMode {
  return value === 'road' || value === 'sea' || value === 'air';
}

function isLegStatus(value: unknown): value is ShipmentLegStatus {
  return value === 'planned' || value === 'in_transit' || value === 'completed' || value === 'delayed';
}

function isTruckStatus(value: unknown): value is TruckStatus {
  return (
    value === 'on_route' ||
    value === 'delivered' ||
    value === 'delayed' ||
    value === 'idle' ||
    value === 'maintenance'
  );
}

function isSeverity(value: unknown): value is IncidentSeverity {
  return value === 'critical' || value === 'warning' || value === 'info';
}

export function mapShipmentLegRow(value: unknown): ShipmentLeg {
  if (!isRecord(value)) throw new Error('Shipment leg is not an object.');
  const mode = value.transport_mode;
  const status = value.status;
  if (!isTransportMode(mode)) throw new Error('Shipment leg has invalid transport mode.');
  if (!isLegStatus(status)) throw new Error('Shipment leg has invalid status.');

  return {
    id: requiredString(value, 'id'),
    sequenceNumber: requiredNumber(value, 'sequence_number'),
    transportMode: mode,
    originCityId: requiredString(value, 'origin_city_id'),
    destCityId: requiredString(value, 'destination_city_id'),
    carrierName: typeof value.carrier_name === 'string' ? value.carrier_name : undefined,
    status,
  };
}

export function mapShipmentRow(value: unknown): Order {
  if (!isRecord(value)) throw new Error('Shipment response is not an object.');

  const status = value.status;
  const priority = value.priority;
  const transportMode = value.transport_mode;
  if (!isStatus(status)) throw new Error('Shipment response has an unsupported status.');
  if (!isPriority(priority)) throw new Error('Shipment response has an unsupported priority.');
  if (!isTransportMode(transportMode)) {
    throw new Error('Shipment response has an unsupported transport mode.');
  }

  let proofOfDelivery: Order['proofOfDelivery'];
  if (Array.isArray(value.shipment_documents)) {
    const pod = value.shipment_documents.find(
      (document) => isRecord(document) && document.document_type === 'pod'
    );
    if (isRecord(pod)) {
      proofOfDelivery = {
        id: requiredString(pod, 'id'),
        fileName: requiredString(pod, 'file_name'),
      };
    }
  }

  let legs: ShipmentLeg[] | undefined;
  if (Array.isArray(value.shipment_legs)) {
    legs = value.shipment_legs
      .map(mapShipmentLegRow)
      .sort((a, b) => a.sequenceNumber - b.sequenceNumber);
  }

  return {
    id: requiredString(value, 'reference'),
    trackingToken: typeof value.tracking_token === 'string' ? value.tracking_token : undefined,
    client: requiredString(value, 'client_name'),
    cargo: requiredString(value, 'cargo_description'),
    weightTons: requiredNumber(value, 'weight_tons'),
    originCityId: requiredString(value, 'origin_city_id'),
    destCityId: requiredString(value, 'destination_city_id'),
    status,
    priority,
    transportMode,
    priceUsd: requiredNumber(value, 'price_usd'),
    assignedTruckId:
      typeof value.assigned_truck_id === 'string' ? value.assigned_truck_id : undefined,
    assignedCarrier: typeof value.assigned_carrier === 'string' ? value.assigned_carrier : undefined,
    departureTime: typeof value.departure_time === 'string' ? value.departure_time : '',
    eta: typeof value.eta === 'string' ? value.eta : '',
    progress: requiredNumber(value, 'progress'),
    distanceKm: typeof value.distance_km === 'number' ? value.distance_km : 0,
    createdAt: requiredString(value, 'created_at'),
    notes: typeof value.notes === 'string' ? value.notes : undefined,
    proofOfDelivery,
    legs,
  };
}

export function mapFleetUnitRow(value: unknown): Truck {
  if (!isRecord(value)) throw new Error('Fleet unit row is not an object.');
  const mode = value.transport_mode;
  const status = value.status;
  if (!isTransportMode(mode)) throw new Error('Fleet unit has invalid transport mode.');
  if (!isTruckStatus(status)) throw new Error('Fleet unit has invalid status.');

  return {
    id: requiredString(value, 'id'),
    driverUserId:
      typeof value.driver_user_id === 'string' ? value.driver_user_id : undefined,
    code: requiredString(value, 'code'),
    plate: requiredString(value, 'plate'),
    model: requiredString(value, 'model'),
    mode,
    driverName: requiredString(value, 'driver_name'),
    driverPhone: typeof value.driver_phone === 'string' ? value.driver_phone : '',
    status,
    originCityId: typeof value.origin_city_id === 'string' ? value.origin_city_id : 'tashkent',
    destCityId: typeof value.destination_city_id === 'string' ? value.destination_city_id : 'tashkent',
    progress: typeof value.progress === 'number' ? value.progress : 0,
    speedKmh: typeof value.speed_kmh === 'number' ? value.speed_kmh : 0,
    fuelPercent: typeof value.fuel_percent === 'number' ? value.fuel_percent : 100,
    tempCelsius: typeof value.temp_celsius === 'number' ? value.temp_celsius : 18,
    cargoSummary: typeof value.cargo_summary === 'string' ? value.cargo_summary : 'Ready at Hub',
    departureTime: typeof value.departure_time === 'string' ? value.departure_time : '--:--',
    eta: typeof value.eta === 'string' ? value.eta : '--:--',
    timeLeft: typeof value.time_left === 'string' ? value.time_left : '--',
    distanceKm: typeof value.distance_km === 'number' ? value.distance_km : 0,
    isRerouted: Boolean(value.is_rerouted),
  };
}

export function mapIncidentRow(value: unknown): Incident {
  if (!isRecord(value)) throw new Error('Incident row is not an object.');
  const severity = value.severity;
  if (!isSeverity(severity)) throw new Error('Incident row has invalid severity.');

  const cityId = typeof value.location_city_id === 'string' ? value.location_city_id : 'tashkent';
  const city = CITIES.find((c) => c.id === cityId) ?? CITIES[0];
  const title = requiredString(value, 'title');
  const description = typeof value.description === 'string' ? value.description : '';
  const recommended =
    typeof value.recommended_route_label === 'string'
      ? value.recommended_route_label
      : 'Alternative Safe Bypass';

  const createdAt = typeof value.created_at === 'string' ? value.created_at : '';
  const affected = Array.isArray(value.affected_truck_ids)
    ? value.affected_truck_ids.filter((id): id is string => typeof id === 'string')
    : [];

  return {
    id: requiredString(value, 'id'),
    title: { uz: title, en: title, ru: title },
    description: { uz: description, en: description, ru: description },
    highway: requiredString(value, 'highway'),
    locationCityId: cityId,
    x: city.x,
    y: city.y,
    severity,
    reportedAgo: createdAt ? createdAt.slice(0, 16).replace('T', ' ') : 'Just now',
    affectedTruckIds: affected,
    recommendedRouteLabel: { uz: recommended, en: recommended, ru: recommended },
    detourExtraKm: typeof value.detour_extra_km === 'number' ? value.detour_extra_km : 25,
    detourExtraMin: typeof value.detour_extra_min === 'number' ? value.detour_extra_min : 20,
    resolved: Boolean(value.resolved),
    rerouteApplied: Boolean(value.reroute_applied),
  };
}

export function mapShipmentEventToActivity(value: unknown): ActivityItem | null {
  if (!isRecord(value)) return null;
  const id = typeof value.id === 'string' ? value.id : '';
  const eventType = typeof value.event_type === 'string' ? value.event_type : '';
  const status = typeof value.status === 'string' ? value.status : '';
  const occurredAt = typeof value.occurred_at === 'string' ? value.occurred_at : '';
  const details = isRecord(value.details) ? value.details : {};
  const ref = typeof details.reference === 'string' ? details.reference : status;
  if (!id || !eventType) return null;

  const isDelivery = status === 'delivered';
  const label =
    eventType === 'shipment.created'
      ? `Shipment ${ref} created`
      : `Shipment ${ref} → ${status}`;

  return {
    id,
    type: isDelivery ? 'delivery' : 'order',
    title: { uz: label, en: label, ru: label },
    refId: ref || 'SYS',
    timeAgo: occurredAt ? occurredAt.slice(0, 16).replace('T', ' ') : 'Just now',
  };
}

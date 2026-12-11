import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import {
  CircleMarker,
  MapContainer,
  Polyline,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
} from 'react-leaflet';
import type { LatLngBoundsExpression, PathOptions } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CITIES, GLOBAL_ROUTE_PAIRS } from '../../data/geography';
import { useTMS } from '../../context/TMSContext';
import type { CityNode, Incident, LiveHazard, RouteOption, Truck } from '../../types/tms';

interface WorldMapProps {
  mode: 'tracking' | 'routes' | 'emergency' | 'regions';
  trucks?: Truck[];
  selectedTruckId?: string;
  onSelectTruck?: (truckId: string) => void;
  routeOptions?: RouteOption[];
  selectedRouteId?: string;
  onSelectRoute?: (routeId: string) => void;
  incidents?: Incident[];
  activeIncident?: Incident | null;
  onSelectIncident?: (incident: Incident) => void;
  liveHazards?: LiveHazard[];
  selectedHazard?: LiveHazard | null;
  onSelectHazard?: (hazardId: string) => void;
  regionHighlights?: { cityId: string; share: number; color: string }[];
  className?: string;
}

type Coordinate = [number, number];

const INITIAL_CENTER: Coordinate = [25, 10];
const INITIAL_ZOOM = 2;
const GLOBAL_ROUTES = GLOBAL_ROUTE_PAIRS.map(({ from, to }) => ({
  id: `${from}-${to}`,
  from,
  to,
}));

function greatCirclePoint(from: Coordinate, to: Coordinate, progress: number): Coordinate {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const toDegrees = (radians: number) => (radians * 180) / Math.PI;
  const [lat1, lon1] = from.map(toRadians);
  const [lat2, lon2] = to.map(toRadians);
  const delta = Math.acos(
    Math.min(
      1,
      Math.max(
        -1,
        Math.sin(lat1) * Math.sin(lat2) +
          Math.cos(lat1) * Math.cos(lat2) * Math.cos(lon2 - lon1)
      )
    )
  );

  if (delta < 0.000001) return from;

  const a = Math.sin((1 - progress) * delta) / Math.sin(delta);
  const b = Math.sin(progress * delta) / Math.sin(delta);
  const x = a * Math.cos(lat1) * Math.cos(lon1) + b * Math.cos(lat2) * Math.cos(lon2);
  const y = a * Math.cos(lat1) * Math.sin(lon1) + b * Math.cos(lat2) * Math.sin(lon2);
  const z = a * Math.sin(lat1) + b * Math.sin(lat2);

  return [
    toDegrees(Math.atan2(z, Math.sqrt(x * x + y * y))),
    toDegrees(Math.atan2(y, x)),
  ];
}

function greatCircleSegments(from: Coordinate, to: Coordinate, steps = 48): Coordinate[][] {
  const points = Array.from({ length: steps + 1 }, (_, index) =>
    greatCirclePoint(from, to, index / steps)
  );
  const segments: Coordinate[][] = [[points[0]]];

  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    if (Math.abs(current[1] - previous[1]) > 180) {
      const currentLongitude = current[1] > 0 ? current[1] - 360 : current[1] + 360;
      const boundary = previous[1] > 0 ? 180 : -180;
      const ratio = (boundary - previous[1]) / (currentLongitude - previous[1]);
      const crossingLatitude = previous[0] + (current[0] - previous[0]) * ratio;
      segments[segments.length - 1].push([crossingLatitude, boundary]);
      segments.push([[crossingLatitude, -boundary], current]);
    } else {
      segments[segments.length - 1].push(current);
    }
  }

  return segments;
}

function splitAtDateLine(points: Coordinate[]): Coordinate[][] {
  const segments: Coordinate[][] = [[points[0]]];
  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    if (Math.abs(current[1] - previous[1]) > 180) {
      const currentLongitude = current[1] > 0 ? current[1] - 360 : current[1] + 360;
      const boundary = previous[1] > 0 ? 180 : -180;
      const ratio = (boundary - previous[1]) / (currentLongitude - previous[1]);
      const crossingLatitude = previous[0] + (current[0] - previous[0]) * ratio;
      segments[segments.length - 1].push([crossingLatitude, boundary]);
      segments.push([[crossingLatitude, -boundary], current]);
    } else {
      segments[segments.length - 1].push(current);
    }
  }
  return segments;
}

function findCity(cityId?: string): CityNode | undefined {
  return CITIES.find((city) => city.id === cityId);
}

function findRouteCities(route: RouteOption) {
  const first = route.waypoints[0];
  const last = route.waypoints[route.waypoints.length - 1];
  const origin = CITIES.find((city) => city.x === first[0] && city.y === first[1]);
  const destination = CITIES.find((city) => city.x === last[0] && city.y === last[1]);
  return origin && destination ? { origin, destination } : null;
}

function getRouteKey(route?: RouteOption): string {
  if (!route) return '';
  const first = route.waypoints[0];
  const last = route.waypoints[route.waypoints.length - 1];
  return `${route.id}:${first.join(',')}:${last.join(',')}`;
}

function getTruckPosition(truck: Truck): Coordinate | null {
  const origin = findCity(truck.originCityId);
  const destination = findCity(truck.destCityId);
  if (!origin || !destination) return null;
  const progress = Math.min(1, Math.max(0, truck.progress / 100));
  return greatCirclePoint(
    [origin.latitude, origin.longitude],
    [destination.latitude, destination.longitude],
    progress
  );
}

function useAnimatedPosition(target: Coordinate, enabled: boolean): Coordinate {
  const [position, setPosition] = useState(target);
  const currentPosition = useRef(target);

  useEffect(() => {
    if (!enabled) {
      currentPosition.current = target;
      setPosition(target);
      return;
    }
    const startPosition = currentPosition.current;
    const startedAt = performance.now();
    const duration = 2600;
    let frameId = 0;

    const animate = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const next = greatCirclePoint(startPosition, target, progress);
      currentPosition.current = next;
      setPosition(next);
      if (progress < 1) frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [enabled, target[0], target[1]]);

  return position;
}

function getModeColor(truck: Truck): string {
  if (truck.status === 'delayed') return '#ef4444';
  if (truck.mode === 'air') return '#a78bfa';
  if (truck.mode === 'sea') return '#f59e0b';
  return '#0ea5e9';
}

interface AnimatedTruckMarkerProps {
  truck: Truck;
  target: Coordinate;
  selected: boolean;
  animationsEnabled: boolean;
  getCityName: (cityId: string) => string;
  kmhLabel: string;
  onSelect?: (truckId: string) => void;
}

const AnimatedTruckMarker: React.FC<AnimatedTruckMarkerProps> = ({
  truck,
  target,
  selected,
  animationsEnabled,
  getCityName,
  kmhLabel,
  onSelect,
}) => {
  const position = useAnimatedPosition(target, animationsEnabled);
  const color = getModeColor(truck);

  return (
    <>
      {selected && (
        <CircleMarker
          center={position}
          radius={19}
          pathOptions={{ color, weight: 2, fillColor: color, fillOpacity: 0.18 }}
          interactive={false}
        />
      )}
      <CircleMarker
        center={position}
        radius={selected ? 10 : 7}
        pathOptions={{
          color: '#ffffff',
          weight: 2,
          fillColor: color,
          fillOpacity: 1,
        }}
        eventHandlers={{ click: () => onSelect?.(truck.id) }}
      >
        <Tooltip
          direction="top"
          offset={[0, -8]}
          permanent={selected}
          className="cargoline-map-tooltip"
        >
          <span className="font-semibold">{truck.code}</span>
          <span> · {truck.speedKmh} {kmhLabel} · {truck.mode.toUpperCase()}</span>
        </Tooltip>
        <Popup>
          <div className="space-y-1">
            <strong>{truck.code} · {truck.model}</strong>
            <div>{getCityName(truck.originCityId)} → {getCityName(truck.destCityId)}</div>
            <div>{truck.progress}% · {truck.speedKmh} {kmhLabel}</div>
            <div>{truck.driverName}</div>
          </div>
        </Popup>
      </CircleMarker>
    </>
  );
};

interface MapViewportProps {
  mode: WorldMapProps['mode'];
  selectedTruckId?: string;
  selectedTruckPosition: Coordinate | null;
  selectedRoute?: RouteOption;
  activeIncident?: Incident | null;
  selectedHazard?: LiveHazard | null;
}

const MapViewport: React.FC<MapViewportProps> = ({
  mode,
  selectedTruckId,
  selectedTruckPosition,
  selectedRoute,
  activeIncident,
  selectedHazard,
}) => {
  const map = useMap();
  const previousTruckId = useRef(selectedTruckId);
  const previousRouteKey = useRef(getRouteKey(selectedRoute));
  const previousIncidentId = useRef(activeIncident?.id);
  const previousHazardId = useRef(selectedHazard?.id);

  useEffect(() => {
    const truckChanged = previousTruckId.current !== selectedTruckId;
    const routeKey = getRouteKey(selectedRoute);
    const routeChanged = previousRouteKey.current !== routeKey;
    const incidentChanged = previousIncidentId.current !== activeIncident?.id;
    const hazardChanged = previousHazardId.current !== selectedHazard?.id;
    previousTruckId.current = selectedTruckId;
    previousRouteKey.current = routeKey;
    previousIncidentId.current = activeIncident?.id;
    previousHazardId.current = selectedHazard?.id;

    if (mode === 'tracking' && truckChanged && selectedTruckPosition && selectedTruckId) {
      map.flyTo(selectedTruckPosition, Math.max(map.getZoom(), 3), { animate: false });
      return;
    }

    if (mode === 'routes' && routeChanged && selectedRoute) {
      const cities = findRouteCities(selectedRoute);
      if (cities) {
        const bounds: LatLngBoundsExpression = [
          [cities.origin.latitude, cities.origin.longitude],
          [cities.destination.latitude, cities.destination.longitude],
        ];
        map.fitBounds(bounds, { padding: [48, 48], maxZoom: 4, animate: false });
      }
      return;
    }

    if (mode === 'emergency' && incidentChanged && activeIncident) {
      const city = findCity(activeIncident.locationCityId);
      if (city) map.flyTo([city.latitude, city.longitude], Math.max(map.getZoom(), 3), { animate: false });
      return;
    }

    if (mode === 'emergency' && hazardChanged && selectedHazard) {
      map.flyTo(
        [selectedHazard.latitude, selectedHazard.longitude],
        Math.max(map.getZoom(), 5),
        { animate: true, duration: 0.8 }
      );
    }
  }, [
    activeIncident?.id,
    map,
    mode,
    selectedHazard?.id,
    selectedHazard?.latitude,
    selectedHazard?.longitude,
    selectedRoute,
    selectedTruckId,
    selectedTruckPosition,
  ]);

  return null;
};

const MapAutoPan: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  const map = useMap();
  const [pausedForInteraction, setPausedForInteraction] = useState(false);

  useEffect(() => {
    if (!enabled || pausedForInteraction) return;
    let direction = 1;
    let segmentStartedAt = performance.now() + 7000;
    let previousProgress = 0;
    let frameId = 0;
    const panDistance = 120;
    const panDuration = 3200;
    const segmentInterval = 7000;

    const animate = (now: number) => {
      if (now >= segmentStartedAt) {
        const progress = Math.min(1, (now - segmentStartedAt) / panDuration);
        const easedProgress = progress * (2 - progress);
        const distance = (easedProgress - previousProgress) * panDistance;
        if (distance !== 0) map.panBy([direction * distance, 0], { animate: false });
        previousProgress = easedProgress;

        if (progress === 1) {
          direction *= -1;
          segmentStartedAt = now + segmentInterval - panDuration;
          previousProgress = 0;
        }
      }
      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [enabled, map, pausedForInteraction]);

  useEffect(() => {
    let resumeTimer: number | undefined;
    const pauseForUser = () => {
      setPausedForInteraction(true);
      if (resumeTimer) window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => setPausedForInteraction(false), 10000);
    };

    map.on('dragstart', pauseForUser);
    map.on('zoomstart', pauseForUser);
    return () => {
      map.off('dragstart', pauseForUser);
      map.off('zoomstart', pauseForUser);
      if (resumeTimer) window.clearTimeout(resumeTimer);
    };
  }, [map]);

  return null;
};

interface MapControlsProps {
  autoPanEnabled: boolean;
  onToggleAutoPan: () => void;
  showAutoPan: boolean;
  autoPanLabel: string;
  pauseAutoPanLabel: string;
  resumeAutoPanLabel: string;
}

const MapControls: React.FC<MapControlsProps> = ({
  autoPanEnabled,
  onToggleAutoPan,
  showAutoPan,
  autoPanLabel,
  pauseAutoPanLabel,
  resumeAutoPanLabel,
}) => {
  const map = useMap();

  return (
    <div className="absolute bottom-4 right-4 z-[1000] flex flex-col gap-1.5">
      {showAutoPan && (
        <button
          type="button"
          onClick={onToggleAutoPan}
          className={`tms-card-strong flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] ${
            autoPanEnabled ? 'text-emerald-400' : 'text-[var(--text-secondary)]'
          } hover:border-[var(--border-glow)]`}
          aria-label={autoPanEnabled ? pauseAutoPanLabel : resumeAutoPanLabel}
          title={autoPanLabel}
        >
          {autoPanEnabled ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
      )}
      <button
        type="button"
        onClick={() => map.zoomIn()}
        className="tms-card-strong flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-glow)]"
        aria-label="Zoom in"
      >
        <Plus className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => map.zoomOut()}
        className="tms-card-strong flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-glow)]"
        aria-label="Zoom out"
      >
        <Minus className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => map.setView(INITIAL_CENTER, INITIAL_ZOOM, { animate: false })}
        className="tms-card-strong flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-glow)] hover:text-[var(--text-primary)]"
        aria-label="Reset map view"
      >
        <RotateCcw className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

export const WorldMap: React.FC<WorldMapProps> = ({
  mode,
  trucks = [],
  selectedTruckId,
  onSelectTruck,
  routeOptions = [],
  selectedRouteId,
  onSelectRoute,
  incidents = [],
  activeIncident,
  onSelectIncident,
  liveHazards = [],
  selectedHazard,
  onSelectHazard,
  regionHighlights = [],
  className = '',
}) => {
  const { language, getCityName, settings, t } = useTMS();
  const [autoPanEnabled, setAutoPanEnabled] = useState(true);
  const selectedTruck = trucks.find((truck) => truck.id === selectedTruckId);
  const selectedTruckPosition = selectedTruck ? getTruckPosition(selectedTruck) : null;
  const selectedRoute = routeOptions.find((route) => route.id === selectedRouteId);
  const isDarkMap = document.documentElement.classList.contains('dark');
  const activeTrucks = trucks.filter(
    (truck) => truck.status === 'on_route' || truck.status === 'delayed'
  );

  const selectedRouteCities = useMemo(
    () => (selectedRoute ? findRouteCities(selectedRoute) : null),
    [selectedRoute]
  );

  return (
    <div
      className={`relative isolate overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--map-bg)] ${className}`}
    >
      <MapContainer
        center={INITIAL_CENTER}
        zoom={INITIAL_ZOOM}
        minZoom={2}
        maxZoom={12}
        scrollWheelZoom
        zoomControl={false}
        worldCopyJump
        className={`cargoline-live-map z-0 h-full w-full ${isDarkMap ? 'cargoline-map-dark' : ''}`}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={20}
        />
        <MapViewport
          mode={mode}
          selectedTruckId={selectedTruckId}
          selectedTruckPosition={selectedTruckPosition}
          selectedRoute={selectedRoute}
          activeIncident={activeIncident}
          selectedHazard={selectedHazard}
        />
        <MapAutoPan enabled={mode === 'tracking' && autoPanEnabled && settings.animations} />
        <MapControls
          autoPanEnabled={autoPanEnabled && settings.animations}
          onToggleAutoPan={() => setAutoPanEnabled((enabled) => !enabled)}
          showAutoPan={mode === 'tracking'}
          autoPanLabel={t.tracking.autoPan}
          pauseAutoPanLabel={t.tracking.pauseAutoPan}
          resumeAutoPanLabel={t.tracking.resumeAutoPan}
        />

        {mode === 'tracking' &&
          GLOBAL_ROUTES.map((route) => {
            const origin = findCity(route.from);
            const destination = findCity(route.to);
            if (!origin || !destination) return null;
            return (
              <Polyline
                key={route.id}
                positions={greatCircleSegments(
                  [origin.latitude, origin.longitude],
                  [destination.latitude, destination.longitude]
                )}
                pathOptions={{
                  color: '#94a3b8',
                  weight: 1.5,
                  opacity: 0.26,
                  dashArray: '3 9',
                  className: 'cargoline-corridor-flow',
                }}
              >
                <Tooltip className="cargoline-map-tooltip">
                  {getCityName(origin.id)} → {getCityName(destination.id)}
                </Tooltip>
              </Polyline>
            );
          })}

        {(mode === 'tracking' || mode === 'emergency') &&
          activeTrucks.map((truck) => {
            const origin = findCity(truck.originCityId);
            const destination = findCity(truck.destCityId);
            const position = getTruckPosition(truck);
            if (!origin || !destination || !position) return null;

            const color = getModeColor(truck);
            const routeStyle: PathOptions = {
              color,
              weight: truck.id === selectedTruckId ? 4 : 2,
              opacity: truck.id === selectedTruckId ? 0.9 : 0.45,
              dashArray: truck.status === 'delayed' ? '7 8' : undefined,
            };

            return (
              <React.Fragment key={truck.id}>
                <Polyline
                  positions={greatCircleSegments(
                    [origin.latitude, origin.longitude],
                    [destination.latitude, destination.longitude]
                  )}
                  pathOptions={routeStyle}
                />
                <AnimatedTruckMarker
                  truck={truck}
                  target={position}
                  selected={truck.id === selectedTruckId}
                  animationsEnabled={settings.animations}
                  getCityName={getCityName}
                  kmhLabel={t.common.kmh}
                  onSelect={onSelectTruck}
                />
              </React.Fragment>
            );
          })}

        {mode === 'routes' &&
          routeOptions.map((route) => {
            const cities = findRouteCities(route);
            if (!cities) return null;
            const selected = route.id === selectedRouteId;
            return (
              <Polyline
                key={route.id}
                positions={
                  route.coordinates
                    ? splitAtDateLine(route.coordinates)
                    : greatCircleSegments(
                        [cities.origin.latitude, cities.origin.longitude],
                        [cities.destination.latitude, cities.destination.longitude]
                      )
                }
                pathOptions={{
                  color: route.color,
                  weight: selected ? 6 : 3,
                  opacity: selected ? 0.95 : 0.5,
                  dashArray: selected ? undefined : '8 8',
                }}
                eventHandlers={{ click: () => onSelectRoute?.(route.id) }}
              >
                <Tooltip className="cargoline-map-tooltip">
                  {route.distanceKm.toLocaleString(language)} km · {route.durationLabel}
                </Tooltip>
              </Polyline>
            );
          })}

        {mode !== 'regions' &&
          liveHazards.map((hazard) => {
            const severe = /earthquake|volcano|wildfire|severe storm/i.test(hazard.category);
            const color = severe ? '#ef4444' : '#f97316';
            const selected = hazard.id === selectedHazard?.id;
            return (
              <CircleMarker
                key={hazard.id}
                center={[hazard.latitude, hazard.longitude]}
                radius={selected ? 11 : severe ? 9 : 7}
                pathOptions={{
                  color: '#ffffff',
                  weight: selected ? 3 : 1.5,
                  fillColor: color,
                  fillOpacity: selected ? 1 : 0.9,
                }}
                eventHandlers={{ click: () => onSelectHazard?.(hazard.id) }}
              >
                <Tooltip className="cargoline-map-tooltip">
                  {hazard.category} · {hazard.title}
                </Tooltip>
                <Popup>
                  <div className="space-y-1">
                    <strong>{hazard.title}</strong>
                    <div>{hazard.category} · {hazard.occurredAt}</div>
                    <a href={hazard.sourceUrl} target="_blank" rel="noreferrer">
                      NASA EONET
                    </a>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}

        {mode === 'emergency' &&
          incidents.map((incident) => {
            const city = findCity(incident.locationCityId);
            if (!city) return null;
            const selected = incident.id === activeIncident?.id;
            return (
              <React.Fragment key={incident.id}>
                {!incident.resolved &&
                  incident.affectedTruckIds.map((truckId) => {
                    const truck = trucks.find((item) => item.id === truckId);
                    const destination = findCity(truck?.destCityId);
                    if (!destination) return null;
                    return (
                      <Polyline
                        key={`${incident.id}-${truckId}`}
                        positions={greatCircleSegments(
                          [city.latitude, city.longitude],
                          [destination.latitude, destination.longitude]
                        )}
                        pathOptions={{
                          color: incident.rerouteApplied ? '#10b981' : '#f59e0b',
                          weight: selected ? 4 : 2,
                          dashArray: '8 8',
                          opacity: selected ? 0.9 : 0.5,
                        }}
                      />
                    );
                  })}
                <CircleMarker
                  center={[city.latitude, city.longitude]}
                  radius={selected ? 13 : 10}
                  pathOptions={{
                    color: '#ffffff',
                    weight: 2,
                    fillColor: incident.resolved ? '#10b981' : '#ef4444',
                    fillOpacity: 0.9,
                  }}
                  eventHandlers={{ click: () => onSelectIncident?.(incident) }}
                >
                  <Tooltip permanent={selected} className="cargoline-map-tooltip">
                    {incident.highway}
                  </Tooltip>
                  <Popup>
                    <div className="space-y-1">
                      <strong>{incident.title[language]}</strong>
                      <div>{getCityName(incident.locationCityId)} · {incident.reportedAgo}</div>
                      <div>{incident.description[language]}</div>
                    </div>
                  </Popup>
                </CircleMarker>
              </React.Fragment>
            );
          })}

        {mode === 'routes' && selectedRouteCities && (
          <>
            <CircleMarker
              center={[selectedRouteCities.origin.latitude, selectedRouteCities.origin.longitude]}
              radius={7}
              pathOptions={{ color: '#ffffff', weight: 2, fillColor: '#10b981', fillOpacity: 1 }}
            >
              <Tooltip permanent className="cargoline-map-tooltip">
                {getCityName(selectedRouteCities.origin.id)}
              </Tooltip>
            </CircleMarker>
            <CircleMarker
              center={[
                selectedRouteCities.destination.latitude,
                selectedRouteCities.destination.longitude,
              ]}
              radius={7}
              pathOptions={{ color: '#ffffff', weight: 2, fillColor: '#ef4444', fillOpacity: 1 }}
            >
              <Tooltip permanent className="cargoline-map-tooltip">
                {getCityName(selectedRouteCities.destination.id)}
              </Tooltip>
            </CircleMarker>
          </>
        )}

        {CITIES.map((city) => {
          if (mode === 'emergency') return null;
          const highlight = regionHighlights.find((region) => region.cityId === city.id);
          const isEndpoint =
            mode === 'tracking' &&
            selectedTruck &&
            (selectedTruck.originCityId === city.id || selectedTruck.destCityId === city.id);
          if (mode === 'regions' && !city.isHub && !highlight) return null;

          return (
            <CircleMarker
              key={city.id}
              center={[city.latitude, city.longitude]}
              radius={highlight ? 11 : isEndpoint ? 8 : city.isHub ? 5 : 3}
              pathOptions={{
                color: highlight?.color ?? (isEndpoint ? '#38bdf8' : '#fbbf24'),
                weight: isEndpoint || highlight ? 2 : 1,
                fillColor: highlight?.color ?? (isEndpoint ? '#38bdf8' : '#f59e0b'),
                fillOpacity: highlight ? 0.82 : city.isHub ? 0.9 : 0.65,
              }}
            >
              <Tooltip
                permanent={Boolean(city.isHub || isEndpoint || highlight)}
                direction="top"
                offset={[0, -3]}
                className="cargoline-map-tooltip"
              >
                {getCityName(city.id)}
                {highlight && ` · ${highlight.share}%`}
              </Tooltip>
            </CircleMarker>
          );
        })}
      </MapContainer>

      {mode === 'tracking' && (
        <div className="pointer-events-none absolute left-3 top-3 z-[1000] flex flex-wrap items-center gap-2 sm:left-4 sm:top-4">
          {selectedTruck && (
            <div className="rounded-xl border border-sky-500/35 bg-slate-950/85 px-3 py-1.5 text-xs font-semibold text-sky-200 backdrop-blur-md">
              {getCityName(selectedTruck.originCityId)} → {getCityName(selectedTruck.destCityId)}
            </div>
          )}
          <div
            className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 font-mono-num text-[10px] font-semibold backdrop-blur-md ${
              settings.autoRefreshTelemetry
                ? 'border-emerald-500/35 bg-slate-950/85 text-emerald-300'
                : 'border-amber-500/35 bg-slate-950/85 text-amber-300'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                settings.autoRefreshTelemetry ? 'animate-ping bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            {t.tracking.gpsLabel} · {settings.autoRefreshTelemetry
              ? t.tracking.realtime
              : t.tracking.paused}
          </div>
          {autoPanEnabled && settings.animations && (
            <div className="rounded-xl border border-sky-500/30 bg-slate-950/85 px-2.5 py-1.5 font-mono-num text-[10px] font-semibold text-sky-200 backdrop-blur-md">
              {t.tracking.autoPan}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

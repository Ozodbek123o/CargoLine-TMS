import { describe, expect, it } from 'vitest';
import type { Truck } from '../types/tms';
import { getSelectedTruck } from './tracking';

const truck = (id: string, status: Truck['status'] = 'idle'): Truck => ({
  id,
  code: id,
  plate: '01 A 000 AA',
  model: 'Truck',
  mode: 'road',
  driverName: 'Driver',
  driverPhone: '',
  status,
  originCityId: 'tashkent',
  destCityId: 'rotterdam',
  progress: 10,
  speedKmh: 50,
  fuelPercent: 80,
  tempCelsius: 18,
  cargoSummary: '',
  departureTime: '',
  eta: '',
  timeLeft: '',
  distanceKm: 100,
});

describe('getSelectedTruck', () => {
  it('returns null when the fleet is undefined or empty', () => {
    expect(getSelectedTruck(undefined, 'missing')).toBeNull();
    expect(getSelectedTruck([], 'missing')).toBeNull();
  });

  it('falls back from a stale selection to an active truck, then to the first truck', () => {
    const trucks = [truck('idle-1'), truck('active-1', 'on_route')];
    expect(getSelectedTruck(trucks, 'removed')).toBe(trucks[1]);
    expect(getSelectedTruck([trucks[0]], 'removed')).toBe(trucks[0]);
  });

  it('keeps the selected truck when it exists', () => {
    const trucks = [truck('selected'), truck('active', 'on_route')];
    expect(getSelectedTruck(trucks, 'selected')).toBe(trucks[0]);
  });
});

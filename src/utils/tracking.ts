import type { Truck } from '../types/tms';

export function getSelectedTruck(
  trucks: readonly Truck[] | undefined,
  selectedTruckId: string | undefined
): Truck | null {
  const availableTrucks = Array.isArray(trucks) ? trucks : [];
  const activeTruck = availableTrucks.find(
    (truck) => truck.status === 'on_route' || truck.status === 'delayed' || truck.status === 'delivered'
  );

  return availableTrucks.find((truck) => truck.id === selectedTruckId) ?? activeTruck ?? availableTrucks[0] ?? null;
}

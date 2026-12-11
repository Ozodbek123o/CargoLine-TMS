export const MAX_SHIPMENT_WEIGHT_TONS = 99_999_999.99;

export function isValidShipmentWeight(weightTons: number): boolean {
  return Number.isFinite(weightTons) && weightTons >= 0.01 && weightTons <= MAX_SHIPMENT_WEIGHT_TONS;
}

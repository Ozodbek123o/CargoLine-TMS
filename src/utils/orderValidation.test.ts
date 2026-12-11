import { describe, expect, it } from 'vitest';
import { isValidShipmentWeight, MAX_SHIPMENT_WEIGHT_TONS } from './orderValidation';

describe('isValidShipmentWeight', () => {
  it('allows weights over 45 tons within the database numeric range', () => {
    expect(isValidShipmentWeight(45.01)).toBe(true);
    expect(isValidShipmentWeight(MAX_SHIPMENT_WEIGHT_TONS)).toBe(true);
  });

  it('rejects non-positive, non-finite, and out-of-range values', () => {
    expect(isValidShipmentWeight(0)).toBe(false);
    expect(isValidShipmentWeight(0.001)).toBe(false);
    expect(isValidShipmentWeight(-1)).toBe(false);
    expect(isValidShipmentWeight(Number.NaN)).toBe(false);
    expect(isValidShipmentWeight(Number.POSITIVE_INFINITY)).toBe(false);
    expect(isValidShipmentWeight(MAX_SHIPMENT_WEIGHT_TONS + 0.01)).toBe(false);
  });
});

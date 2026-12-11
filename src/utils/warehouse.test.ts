import { describe, expect, it } from 'vitest';
import {
  applyStockOperation,
  filterProducts,
  type WarehouseProduct,
} from './warehouse';

const products: WarehouseProduct[] = [
  {
    id: 'PRD-001',
    name: 'Podshipnik',
    sku: 'BEAR-20',
    category: 'Spares',
    unit: 'dona',
    quantity: 12,
    minQuantity: 20,
    warehouseId: 'WH-01',
    location: 'A-12',
  },
  {
    id: 'PRD-002',
    name: 'Motor moyi',
    sku: 'OIL-05',
    category: 'Consumables',
    unit: 'litr',
    quantity: 80,
    minQuantity: 30,
    warehouseId: 'WH-02',
    location: 'B-03',
  },
];

describe('warehouse operations', () => {
  it('filters products by search, warehouse, category and low stock', () => {
    expect(filterProducts(products, 'bear', 'All', 'All', false)).toEqual([products[0]]);
    expect(filterProducts(products, '', 'WH-02', 'Consumables', false)).toEqual([products[1]]);
    expect(filterProducts(products, '', 'All', 'All', true)).toEqual([products[0]]);
  });

  it('adds and removes stock without allowing negative quantity', () => {
    expect(applyStockOperation(products, 'PRD-001', 'in', 8)[0].quantity).toBe(20);
    expect(applyStockOperation(products, 'PRD-001', 'out', 5)[0].quantity).toBe(7);
    expect(applyStockOperation(products, 'PRD-001', 'out', 99)[0].quantity).toBe(12);
  });
});

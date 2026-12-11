export type WarehouseStatus = 'active' | 'warning';
export type StockOperationType = 'in' | 'out';

export interface Warehouse {
  id: string;
  name: string;
  location: string;
  capacity: number;
  status: WarehouseStatus;
}

export interface WarehouseProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  unit: string;
  quantity: number;
  minQuantity: number;
  warehouseId: string;
  location: string;
}

export interface StockTransaction {
  id: string;
  productId: string;
  warehouseId: string;
  type: StockOperationType;
  quantity: number;
  date: string;
  note: string;
}

export function filterProducts(
  products: WarehouseProduct[],
  search: string,
  warehouseId: 'All' | string,
  category: 'All' | string,
  lowStockOnly: boolean
): WarehouseProduct[] {
  const term = search.trim().toLowerCase();
  return products.filter((product) => {
    if (warehouseId !== 'All' && product.warehouseId !== warehouseId) return false;
    if (category !== 'All' && product.category !== category) return false;
    if (lowStockOnly && product.quantity > product.minQuantity) return false;
    if (!term) return true;
    return `${product.id} ${product.name} ${product.sku} ${product.category} ${product.location}`
      .toLowerCase()
      .includes(term);
  });
}

export function applyStockOperation(
  products: WarehouseProduct[],
  productId: string,
  type: StockOperationType,
  quantity: number
): WarehouseProduct[] {
  if (!Number.isFinite(quantity) || quantity <= 0) return products;
  return products.map((product) => {
    if (product.id !== productId) return product;
    if (type === 'out' && quantity > product.quantity) return product;
    return {
      ...product,
      quantity: type === 'in'
        ? product.quantity + quantity
        : product.quantity - quantity,
    };
  });
}

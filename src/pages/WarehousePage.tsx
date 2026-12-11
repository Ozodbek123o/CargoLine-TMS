import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Edit3,
  MapPin,
  Package,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useTMS } from '../context/TMSContext';
import {
  applyStockOperation,
  filterProducts,
  type StockOperationType,
  type StockTransaction,
  type Warehouse,
  type WarehouseProduct,
} from '../utils/warehouse';
import { Button, StatusBadge } from '../components/common';

const WAREHOUSE_STORAGE_KEY = 'cargoline_warehouses';
const PRODUCT_STORAGE_KEY = 'cargoline_warehouse_products';
const TRANSACTION_STORAGE_KEY = 'cargoline_warehouse_transactions';

const INITIAL_WAREHOUSES: Warehouse[] = [
  { id: 'WH-01', name: 'Toshkent Markaziy Ombori', location: 'Toshkent, Sergeli', capacity: 85, status: 'active' },
  { id: 'WH-02', name: 'Samarqand Logistika Hub', location: 'Samarqand shahri', capacity: 62, status: 'active' },
  { id: 'WH-03', name: 'Navoiy Erkin Iqtisodiy Zona', location: 'Navoiy viloyati', capacity: 94, status: 'warning' },
];

const INITIAL_PRODUCTS: WarehouseProduct[] = [
  { id: 'PRD-001', name: 'Konteyner qulfi', sku: 'LOCK-220', category: 'Safety', unit: 'dona', quantity: 320, minQuantity: 80, warehouseId: 'WH-01', location: 'A-12' },
  { id: 'PRD-002', name: 'Yuk polotno', sku: 'COV-150', category: 'Cargo', unit: 'dona', quantity: 145, minQuantity: 50, warehouseId: 'WH-01', location: 'B-04' },
  { id: 'PRD-003', name: 'Motor moyi 5W-40', sku: 'OIL-540', category: 'Consumables', unit: 'litr', quantity: 180, minQuantity: 240, warehouseId: 'WH-02', location: 'C-08' },
  { id: 'PRD-004', name: 'Avtomobil akkumulyatori', sku: 'BAT-125', category: 'Spares', unit: 'dona', quantity: 48, minQuantity: 30, warehouseId: 'WH-02', location: 'D-02' },
  { id: 'PRD-005', name: 'Yuk paleti', sku: 'PAL-EUR', category: 'Cargo', unit: 'dona', quantity: 620, minQuantity: 200, warehouseId: 'WH-03', location: 'E-01' },
];

const INITIAL_TRANSACTIONS: StockTransaction[] = [
  { id: 'TX-1001', productId: 'PRD-001', warehouseId: 'WH-01', type: 'in', quantity: 100, date: '2026-12-10', note: 'Yangi partiya' },
  { id: 'TX-1002', productId: 'PRD-003', warehouseId: 'WH-02', type: 'out', quantity: 60, date: '2026-12-09', note: 'Avtoparkga berildi' },
];

function loadArray<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed as T[] : fallback;
  } catch {
    return fallback;
  }
}

export const WarehousePage: React.FC = () => {
  const { showToast, t } = useTMS();
  const copy = t.modules.warehouse;
  const [warehouses] = useState<Warehouse[]>(() =>
    loadArray(WAREHOUSE_STORAGE_KEY, INITIAL_WAREHOUSES)
  );
  const [products, setProducts] = useState<WarehouseProduct[]>(() =>
    loadArray(PRODUCT_STORAGE_KEY, INITIAL_PRODUCTS)
  );
  const [transactions, setTransactions] = useState<StockTransaction[]>(() =>
    loadArray(TRANSACTION_STORAGE_KEY, INITIAL_TRANSACTIONS)
  );
  const [search, setSearch] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState<'All' | string>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | string>('All');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [operationOpen, setOperationOpen] = useState(false);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<WarehouseProduct | null>(null);

  const [operationProductId, setOperationProductId] = useState('');
  const [operationType, setOperationType] = useState<StockOperationType>('in');
  const [operationQuantity, setOperationQuantity] = useState(1);
  const [operationNote, setOperationNote] = useState('');
  const [operationDate, setOperationDate] = useState(new Date().toISOString().slice(0, 10));

  const [productName, setProductName] = useState('');
  const [productSku, setProductSku] = useState('');
  const [productCategory, setProductCategory] = useState('Cargo');
  const [productUnit, setProductUnit] = useState('dona');
  const [productQuantity, setProductQuantity] = useState(0);
  const [productMinQuantity, setProductMinQuantity] = useState(0);
  const [productWarehouseId, setProductWarehouseId] = useState('WH-01');
  const [productLocation, setProductLocation] = useState('');

  useEffect(() => {
    localStorage.setItem(WAREHOUSE_STORAGE_KEY, JSON.stringify(warehouses));
  }, [warehouses]);
  useEffect(() => {
    localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(products));
  }, [products]);
  useEffect(() => {
    localStorage.setItem(TRANSACTION_STORAGE_KEY, JSON.stringify(transactions));
  }, [transactions]);

  const categories = useMemo(
    () => [...new Set(products.map((product) => product.category))].sort(),
    [products]
  );
  const filteredProducts = useMemo(
    () => filterProducts(products, search, warehouseFilter, categoryFilter, lowStockOnly),
    [products, search, warehouseFilter, categoryFilter, lowStockOnly]
  );
  const lowStockCount = products.filter((product) => product.quantity <= product.minQuantity).length;
  const totalItems = products.reduce((total, product) => total + product.quantity, 0);

  const openOperation = (productId?: string) => {
    setOperationProductId(productId ?? products[0]?.id ?? '');
    setOperationType('in');
    setOperationQuantity(1);
    setOperationNote('');
    setOperationDate(new Date().toISOString().slice(0, 10));
    setOperationOpen(true);
  };

  const handleOperation = (event: React.FormEvent) => {
    event.preventDefault();
    const product = products.find((item) => item.id === operationProductId);
    if (!product) {
      showToast('Mahsulot tanlanmadi.', 'warning');
      return;
    }
    if (!Number.isFinite(operationQuantity) || operationQuantity <= 0) {
      showToast('Musbat miqdor kiriting.', 'warning');
      return;
    }
    if (operationType === 'out' && operationQuantity > product.quantity) {
      showToast(`Omborda yetarli qoldiq yo‘q. Mavjud: ${product.quantity} ${product.unit}.`, 'warning');
      return;
    }
    setProducts((current) =>
      applyStockOperation(current, product.id, operationType, operationQuantity)
    );
    const maxId = transactions.reduce((max, transaction) => {
      const number = Number(transaction.id.replace(/\D/g, ''));
      return Number.isFinite(number) ? Math.max(max, number) : max;
    }, 1000);
    setTransactions((current) => [
      {
        id: `TX-${maxId + 1}`,
        productId: product.id,
        warehouseId: product.warehouseId,
        type: operationType,
        quantity: operationQuantity,
        date: operationDate,
        note: operationNote.trim(),
      },
      ...current,
    ]);
    showToast(operationType === 'in' ? 'Kirim operatsiyasi saqlandi.' : 'Chiqim operatsiyasi saqlandi.', 'success');
    setOperationOpen(false);
  };

  const openProductCreate = () => {
    setEditingProduct(null);
    setProductName('');
    setProductSku('');
    setProductCategory('Cargo');
    setProductUnit('dona');
    setProductQuantity(0);
    setProductMinQuantity(0);
    setProductWarehouseId(warehouses[0]?.id ?? '');
    setProductLocation('');
    setProductModalOpen(true);
  };

  const openProductEdit = (product: WarehouseProduct) => {
    setEditingProduct(product);
    setProductName(product.name);
    setProductSku(product.sku);
    setProductCategory(product.category);
    setProductUnit(product.unit);
    setProductQuantity(product.quantity);
    setProductMinQuantity(product.minQuantity);
    setProductWarehouseId(product.warehouseId);
    setProductLocation(product.location);
    setProductModalOpen(true);
  };

  const handleProductSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!productName.trim() || !productSku.trim()) {
      showToast('Mahsulot nomi va SKU talab qilinadi.', 'warning');
      return;
    }
    if (!Number.isFinite(productQuantity) || productQuantity < 0 || productMinQuantity < 0) {
      showToast('Miqdor musbat yoki 0 bo‘lishi kerak.', 'warning');
      return;
    }
    if (editingProduct) {
      setProducts((current) =>
        current.map((product) =>
          product.id === editingProduct.id
            ? {
                ...product,
                name: productName.trim(),
                sku: productSku.trim(),
                category: productCategory,
                unit: productUnit,
                quantity: productQuantity,
                minQuantity: productMinQuantity,
                warehouseId: productWarehouseId,
                location: productLocation.trim(),
              }
            : product
        )
      );
      showToast(`${editingProduct.id} tahrirlandi.`, 'success');
    } else {
      const maxId = products.reduce((max, product) => {
        const number = Number(product.id.replace(/\D/g, ''));
        return Number.isFinite(number) ? Math.max(max, number) : max;
      }, 0);
      setProducts((current) => [
        ...current,
        {
          id: `PRD-${String(maxId + 1).padStart(3, '0')}`,
          name: productName.trim(),
          sku: productSku.trim(),
          category: productCategory,
          unit: productUnit,
          quantity: productQuantity,
          minQuantity: productMinQuantity,
          warehouseId: productWarehouseId,
          location: productLocation.trim(),
        },
      ]);
      showToast('Yangi mahsulot qo‘shildi.', 'success');
    }
    setProductModalOpen(false);
  };

  const getWarehouseName = (warehouseId: string) =>
    warehouses.find((warehouse) => warehouse.id === warehouseId)?.name ?? warehouseId;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold">{copy.title}</h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">{copy.subtitle}</p>
        </div>
        <Button onClick={() => openOperation()} disabled={products.length === 0} variant="primary">
          <ArrowUpCircle className="h-4 w-4" /> {copy.operation}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {warehouses.map((warehouse) => {
          const warehouseProducts = products.filter((product) => product.warehouseId === warehouse.id);
          const warehouseQuantity = warehouseProducts.reduce((total, product) => total + product.quantity, 0);
          return (
            <div key={warehouse.id} className="tms-card space-y-3 rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono-num text-xs font-bold text-[var(--accent-bright)]">{warehouse.id}</span>
                <StatusBadge dot tone={warehouse.status === 'active' ? 'success' : 'warning'}>
                  {warehouse.status}
                </StatusBadge>
              </div>
              <div>
                <h2 className="font-display text-base font-bold">{warehouse.name}</h2>
                <p className="mt-1 flex items-center gap-1 text-xs text-[var(--text-secondary)]"><MapPin className="h-3.5 w-3.5" /> {warehouse.location}</p>
              </div>
              <div className="border-t border-[var(--border-subtle)] pt-2 text-xs">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">Bandlik</span>
                  <strong className="font-mono-num">{warehouse.capacity}%</strong>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-surface)]">
                  <div className={`h-full rounded-full ${warehouse.capacity >= 90 ? 'bg-amber-400' : 'bg-[var(--accent-primary)]'}`} style={{ width: `${warehouse.capacity}%` }} />
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">Mahsulotlar:</span>
                  <strong className="font-mono-num">{warehouseQuantity} dona/ birlik</strong>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="tms-card rounded-2xl p-4"><p className="text-xs text-[var(--text-secondary)]">Jami qoldiq</p><p className="mt-1 font-mono-num text-2xl font-extrabold">{totalItems}</p></div>
        <div className="tms-card rounded-2xl p-4"><p className="text-xs text-[var(--text-secondary)]">Mahsulot turlari</p><p className="mt-1 font-mono-num text-2xl font-extrabold">{products.length}</p></div>
        <div className="tms-card rounded-2xl p-4"><p className="text-xs text-[var(--text-secondary)]">Kam qoldiq</p><p className="mt-1 font-mono-num text-2xl font-extrabold text-amber-400">{lowStockCount}</p></div>
        <div className="tms-card rounded-2xl p-4"><p className="text-xs text-[var(--text-secondary)]">Omborlar</p><p className="mt-1 font-mono-num text-2xl font-extrabold">{warehouses.length}</p></div>
      </div>

      <div className="tms-card rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={copy.search} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pl-9 pr-4 text-xs focus:border-[var(--accent-bright)] focus:outline-none" />
          </div>
          <select value={warehouseFilter} onChange={(event) => setWarehouseFilter(event.target.value)} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs">
            <option value="All">Barcha omborlar</option>
            {warehouses.map((warehouse) => <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>)}
          </select>
          <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs">
            <option value="All">Barcha kategoriyalar</option>
            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
          <button onClick={() => setLowStockOnly((current) => !current)} className={`rounded-xl border px-3 py-2 text-xs font-bold ${lowStockOnly ? 'border-amber-500/50 bg-amber-500/10 text-amber-400' : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'}`}>
            Kam qoldiq
          </button>
          <button onClick={openProductCreate} className="ml-auto flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-bold hover:bg-[var(--bg-hover)]">
            <Plus className="h-4 w-4" /> Mahsulot
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                <th className="pb-3">Mahsulot</th><th className="pb-3">Kategoriya</th><th className="pb-3">Ombor</th>
                <th className="pb-3">Joy</th><th className="pb-3">Qoldiq</th><th className="pb-3 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filteredProducts.map((product) => {
                const low = product.quantity <= product.minQuantity;
                return (
                  <tr key={product.id} className="hover:bg-[var(--bg-hover)]">
                    <td className="py-3"><span className="font-mono-num text-[10px] text-[var(--accent-bright)]">{product.sku}</span><div className="mt-0.5 font-semibold">{product.name}</div></td>
                    <td className="py-3">{product.category}</td>
                    <td className="py-3">{getWarehouseName(product.warehouseId)}</td>
                    <td className="py-3 font-mono-num">{product.location || '—'}</td>
                    <td className="py-3"><span className={`font-mono-num font-bold ${low ? 'text-amber-400' : 'text-[var(--text-primary)]'}`}>{product.quantity} {product.unit}</span>{low && <span className="ml-2 text-[10px] text-amber-400">Kam qoldiq</span>}</td>
                    <td className="py-3">
                      <div className="flex justify-end gap-1">
                        <button title="Kirim / chiqim" onClick={() => openOperation(product.id)} className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-bright)]"><Package className="h-4 w-4" /></button>
                        <button title="Tahrirlash" onClick={() => openProductEdit(product)} className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]"><Edit3 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredProducts.length === 0 && <div className="py-10 text-center text-sm text-[var(--text-secondary)]">Mahsulotlar topilmadi.</div>}
        </div>
      </div>

      <div className="tms-card rounded-2xl p-5">
        <h2 className="font-display text-sm font-bold">So‘nggi operatsiyalar</h2>
        <div className="mt-3 divide-y divide-[var(--border-subtle)]">
          {transactions.slice(0, 8).map((transaction) => {
            const product = products.find((item) => item.id === transaction.productId);
            return (
              <div key={transaction.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
                <div className="flex items-center gap-2">
                  {transaction.type === 'in'
                    ? <ArrowDownCircle className="h-4 w-4 text-emerald-400" />
                    : <ArrowUpCircle className="h-4 w-4 text-red-400" />}
                  <div><span className="font-mono-num text-[var(--accent-bright)]">{transaction.id}</span><span className="ml-2 font-semibold">{product?.name ?? transaction.productId}</span></div>
                </div>
                <div className="text-[var(--text-secondary)]">{transaction.date} • {transaction.quantity} birlik • {transaction.note || 'Izohsiz'}</div>
              </div>
            );
          })}
          {transactions.length === 0 && <p className="py-6 text-center text-sm text-[var(--text-secondary)]">Operatsiyalar yo‘q.</p>}
        </div>
      </div>

      {operationOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form onSubmit={handleOperation} className="tms-card-strong w-full max-w-md space-y-4 rounded-2xl border border-[var(--border-subtle)] p-6">
            <div className="flex items-center justify-between"><h3 className="font-display text-lg font-bold">Kirim / Chiqim operatsiyasi</h3><button type="button" onClick={() => setOperationOpen(false)} className="rounded-lg p-1 text-[var(--text-muted)]"><X className="h-5 w-5" /></button></div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold text-[var(--text-secondary)] sm:col-span-2">Mahsulot
                <select value={operationProductId} onChange={(event) => setOperationProductId(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm">{products.map((product) => <option key={product.id} value={product.id}>{product.name} ({product.sku})</option>)}</select>
              </label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Operatsiya
                <select value={operationType} onChange={(event) => setOperationType(event.target.value as StockOperationType)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm"><option value="in">Kirim</option><option value="out">Chiqim</option></select>
              </label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Miqdor
                <input type="number" min="0.01" step="0.01" value={operationQuantity} onChange={(event) => setOperationQuantity(Number(event.target.value))} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm" />
              </label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Sana
                <input type="date" value={operationDate} onChange={(event) => setOperationDate(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm" />
              </label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Izoh
                <input value={operationNote} onChange={(event) => setOperationNote(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm" />
              </label>
            </div>
            <div className="flex justify-end gap-2"><button type="button" onClick={() => setOperationOpen(false)} className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-bold">Bekor qilish</button><button type="submit" className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white">Saqlash</button></div>
          </form>
        </div>
      )}

      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form onSubmit={handleProductSubmit} className="tms-card-strong max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[var(--border-subtle)] p-6">
            <div className="flex items-center justify-between"><h3 className="font-display text-lg font-bold">{editingProduct ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot'}</h3><button type="button" onClick={() => setProductModalOpen(false)} className="rounded-lg p-1 text-[var(--text-muted)]"><X className="h-5 w-5" /></button></div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Mahsulot nomi<input required value={productName} onChange={(event) => setProductName(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm" /></label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">SKU<input required value={productSku} onChange={(event) => setProductSku(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm" /></label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Kategoriya<input value={productCategory} onChange={(event) => setProductCategory(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm" /></label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Birlik<input value={productUnit} onChange={(event) => setProductUnit(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm" /></label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Qoldiq<input type="number" min="0" step="0.01" value={productQuantity} onChange={(event) => setProductQuantity(Number(event.target.value))} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm" /></label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Minimal qoldiq<input type="number" min="0" step="0.01" value={productMinQuantity} onChange={(event) => setProductMinQuantity(Number(event.target.value))} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm" /></label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Ombor<select value={productWarehouseId} onChange={(event) => setProductWarehouseId(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm">{warehouses.map((warehouse) => <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>)}</select></label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Joylashuv<input value={productLocation} onChange={(event) => setProductLocation(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm" /></label>
            </div>
            <div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setProductModalOpen(false)} className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-bold">Bekor qilish</button><button type="submit" className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white">{editingProduct ? 'Saqlash' : 'Qo‘shish'}</button></div>
          </form>
        </div>
      )}
    </div>
  );
};

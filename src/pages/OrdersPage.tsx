import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  FileText,
  FileCheck2,
  Kanban,
  List,
  MapPin,
  Package,
  Plus,
  Printer,
  Search,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { CITIES } from '../data/geography';
import { useTMS } from '../context/TMSContext';
import type { Order, OrderPriority, OrderStatus, TransportMode } from '../types/tms';
import { MAX_SHIPMENT_WEIGHT_TONS } from '../utils/orderValidation';

export const OrdersPage: React.FC = () => {
  const {
    t,
    language,
    orders,
    trucks,
    shipmentDataStatus,
    shipmentDataError,
    canDispatchOrders,
    createOrder,
    updateOrderStatus,
    assignTruckToShipment,
    deleteOrder,
    uploadProofOfDelivery,
    getProofOfDeliveryUrl,
    formatMoney,
    getCityName,
    routeDraft,
    clearRouteDraft,
    setSelectedTruckId,
    setActiveTab,
    showToast,
  } = useTMS();

  const [viewMode, setViewMode] = useState<'table' | 'board'>('table');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [assigningTruck, setAssigningTruck] = useState(false);
  const [waybillOrder, setWaybillOrder] = useState<Order | null>(null);
  const [inspectedOrder, setInspectedOrder] = useState<Order | null>(null);

  // Create form state
  const [client, setClient] = useState('');
  const [cargo, setCargo] = useState('');
  const [weightTons, setWeightTons] = useState(15);
  const [originCityId, setOriginCityId] = useState('tashkent');
  const [destCityId, setDestCityId] = useState('rotterdam');
  const [priority, setPriority] = useState<OrderPriority>('express');
  const [transportMode, setTransportMode] = useState<TransportMode>('road');
  const [assignedCarrier, setAssignedCarrier] = useState('');
  const [priceUsd, setPriceUsd] = useState(2500);
  const [assignedTruckId, setAssignedTruckId] = useState('');

  useEffect(() => {
    if (routeDraft) {
      setOriginCityId(routeDraft.originId);
      setDestCityId(routeDraft.destId);
      setCreateOpen(true);
      clearRouteDraft();
    }
  }, [routeDraft, clearRouteDraft]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          o.id.toLowerCase().includes(q) ||
          o.client.toLowerCase().includes(q) ||
          o.cargo.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, statusFilter, search]);

  const availableTrucks = trucks.filter(
    (truck) =>
      (truck.status === 'idle' || truck.status === 'delivered') &&
      !orders.some(
        (order) =>
          order.assignedTruckId === truck.id &&
          order.status !== 'delivered'
      )
  );

  const handleAssignTruck = async (truckId: string) => {
    if (!inspectedOrder || assigningTruck) return;
    setAssigningTruck(true);
    try {
      await assignTruckToShipment(inspectedOrder.id, truckId || null);
      setInspectedOrder((previous) =>
        previous
          ? { ...previous, assignedTruckId: truckId || undefined }
          : null
      );
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Transportni biriktirib bo‘lmadi.', 'warning');
    } finally {
      setAssigningTruck(false);
    }
  };

  const copyTrackingLink = async (order: Order) => {
    if (!order.trackingToken) return;
    const url = new URL('/track', window.location.origin);
    url.searchParams.set('code', order.trackingToken);
    url.searchParams.set('lang', language);
    try {
      await navigator.clipboard.writeText(url.toString());
      showToast(t.orders.trackingLinkCopied, 'success');
    } catch {
      showToast(t.orders.trackingLinkCopyFailed, 'warning');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!client.trim() || !cargo.trim()) return;
    setSubmittingOrder(true);
    try {
      await createOrder({
        client: client.trim(),
        cargo: cargo.trim(),
        weightTons,
        originCityId,
        destCityId,
        priority,
        transportMode,
        priceUsd,
        assignedTruckId: assignedTruckId || undefined,
        assignedCarrier: assignedCarrier || undefined,
      });
      setClient('');
      setCargo('');
      setAssignedCarrier('');
      setAssignedTruckId('');
      setCreateOpen(false);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Shipment could not be created.', 'warning');
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handlePodUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file || !inspectedOrder) return;
    try {
      await uploadProofOfDelivery(inspectedOrder.id, file);
      setInspectedOrder((previous) =>
        previous
          ? { ...previous, proofOfDelivery: { id: 'uploaded', fileName: file.name } }
          : previous
      );
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'POD upload failed.', 'warning');
    } finally {
      input.value = '';
    }
  };

  const handleOpenPod = (orderId: string) => {
    const podWindow = window.open('about:blank', '_blank');
    if (!podWindow) {
      showToast('Allow pop-ups to open the POD document.', 'warning');
      return;
    }
    podWindow.opener = null;
    void getProofOfDeliveryUrl(orderId)
      .then((url) => {
        podWindow.location.href = url;
      })
      .catch((error: unknown) => {
        podWindow.close();
        showToast(error instanceof Error ? error.message : 'POD could not be opened.', 'warning');
      });
  };

  const handleStatusChange = (orderId: string, status: OrderStatus) => {
    void updateOrderStatus(orderId, status).catch((error: unknown) => {
      showToast(error instanceof Error ? error.message : 'Shipment status could not be updated.', 'warning');
    });
  };

  const handleDelete = (orderId: string) => {
    void deleteOrder(orderId).catch((error: unknown) => {
      showToast(error instanceof Error ? error.message : 'Shipment could not be deleted.', 'warning');
    });
  };

  const exportCsv = () => {
    const header = 'ID,Client,Cargo,WeightTons,Origin,Dest,Status,PriceUSD\n';
    const rows = filteredOrders
      .map(
        (o) =>
          `${o.id},"${o.client}","${o.cargo}",${o.weightTons},${o.originCityId},${o.destCityId},${o.status},${o.priceUsd}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Orders exported to CSV', 'success');
  };

  const filterTabs: { id: 'all' | OrderStatus; label: string }[] = [
    { id: 'all', label: t.orders.allStatuses },
    { id: 'pending', label: t.orders.pending },
    { id: 'in_transit', label: t.orders.inTransit },
    { id: 'delivered', label: t.orders.delivered },
    { id: 'delayed', label: t.orders.delayed },
  ];

  const boardColumns: { status: OrderStatus; label: string; accent: string }[] = [
    { status: 'pending', label: t.orders.pending, accent: 'border-amber-500/40 text-amber-400' },
    { status: 'in_transit', label: t.orders.inTransit, accent: 'border-sky-500/40 text-sky-400' },
    { status: 'delayed', label: t.orders.delayed, accent: 'border-red-500/40 text-red-400' },
    { status: 'delivered', label: t.orders.delivered, accent: 'border-emerald-500/40 text-emerald-400' },
  ];

  const inspectedTruck = inspectedOrder
    ? trucks.find((x) => x.id === inspectedOrder.assignedTruckId)
    : undefined;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold">{t.orders.title}</h1>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{t.orders.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Table / Dispatch Board Toggle */}
          <div className="flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
            <button
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                viewMode === 'table'
                  ? 'bg-[var(--accent)] text-slate-950'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>Table</span>
            </button>
            <button
              onClick={() => setViewMode('board')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                viewMode === 'board'
                  ? 'bg-[var(--accent)] text-slate-950'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Kanban className="h-3.5 w-3.5" />
              <span>Board</span>
            </button>
          </div>

          <button
            onClick={exportCsv}
            className="tms-card inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition hover:border-[var(--border-glow)]"
          >
            <Download className="h-3.5 w-3.5 text-sky-400" />
            <span>{t.orders.exportCsv}</span>
          </button>
          <button
            onClick={() => setCreateOpen(true)}
            disabled={shipmentDataStatus === 'loading'}
            className="tms-glow-btn tms-shimmer inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-white"
          >
            <Plus className="h-4 w-4" />
            <span>{t.orders.newOrder}</span>
          </button>
        </div>
      </div>

      {(shipmentDataStatus === 'loading' || shipmentDataStatus === 'error') && (
        <div
          role={shipmentDataStatus === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border px-4 py-3 text-xs ${
            shipmentDataStatus === 'error'
              ? 'border-red-500/30 bg-red-500/10 text-red-300'
              : 'border-sky-500/25 bg-sky-500/10 text-sky-200'
          }`}
        >
          {shipmentDataStatus === 'loading'
            ? 'Loading organization shipments…'
            : shipmentDataError}
        </div>
      )}

      {/* Filters & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${
                statusFilter === tab.id
                  ? 'tms-nav-active text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5">
          <Search className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.common.search}
            className="w-44 bg-transparent text-xs focus:outline-none"
          />
        </div>
      </div>

      {/* TABLE VIEW */}
      {viewMode === 'table' ? (
        <div className="tms-card overflow-hidden rounded-2xl p-5">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  <th className="pb-3 font-semibold">{t.orders.orderId}</th>
                  <th className="pb-3 font-semibold">{t.orders.client}</th>
                  <th className="pb-3 font-semibold">{t.orders.route}</th>
                  <th className="pb-3 font-semibold">{t.orders.cargo}</th>
                  <th className="pb-3 font-semibold">{t.orders.truck}</th>
                  <th className="pb-3 font-semibold">{t.orders.status}</th>
                  <th className="pb-3 font-semibold">{t.orders.price}</th>
                  <th className="pb-3 text-right font-semibold">{t.orders.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredOrders.map((ord) => {
                  const tr = trucks.find((x) => x.id === ord.assignedTruckId);
                  return (
                    <tr
                      key={ord.id}
                      onClick={() => setInspectedOrder(ord)}
                      className="cursor-pointer transition hover:bg-[var(--bg-surface-hover)]/55"
                    >
                      <td className="py-3.5 font-mono-num font-bold text-[var(--accent-bright)]">
                        {ord.id}
                      </td>
                      <td className="py-3.5 font-semibold">{ord.client}</td>
                      <td className="py-3.5 text-xs">
                        <div className="font-semibold">
                          {getCityName(ord.originCityId)} → {getCityName(ord.destCityId)}
                        </div>
                        <div className="text-[var(--text-muted)]">
                          {ord.distanceKm > 0 ? `${ord.distanceKm} ${t.common.km}` : '—'}
                        </div>
                      </td>
                      <td className="py-3.5 text-xs">
                        <div>{ord.cargo}</div>
                        <div className="font-mono-num text-[var(--text-muted)]">
                          {ord.weightTons} {t.common.tons}
                        </div>
                      </td>
                      <td className="py-3.5 text-xs">
                        {tr ? (
                          <span className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-2 py-1 font-mono-num font-semibold text-sky-300">
                            {tr.code}
                          </span>
                        ) : (
                          ord.assignedCarrier ? (
                            <span className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-2 py-1 font-semibold text-sky-300">
                              {ord.assignedCarrier}
                            </span>
                          ) : (
                            <span className="text-[var(--text-muted)]">{t.orders.unassigned}</span>
                          )
                        )}
                      </td>
                      <td className="py-3.5" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={ord.status}
                          onChange={(e) => handleStatusChange(ord.id, e.target.value as OrderStatus)}
                          disabled={shipmentDataStatus === 'loading'}
                          className={`rounded-lg border px-2 py-1 text-xs font-bold focus:outline-none ${
                            ord.status === 'delivered'
                              ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-400'
                              : ord.status === 'delayed'
                              ? 'border-red-500/35 bg-red-500/15 text-red-400'
                              : ord.status === 'in_transit'
                              ? 'border-sky-500/35 bg-sky-500/15 text-sky-400'
                              : 'border-amber-500/35 bg-amber-500/15 text-amber-400'
                          }`}
                        >
                          <option value="pending" className="bg-slate-900 text-white">{t.orders.pending}</option>
                          <option value="in_transit" className="bg-slate-900 text-white">{t.orders.inTransit}</option>
                          <option value="delivered" className="bg-slate-900 text-white">{t.orders.delivered}</option>
                          <option value="delayed" className="bg-slate-900 text-white">{t.orders.delayed}</option>
                        </select>
                      </td>
                      <td className="py-3.5 font-mono-num font-bold">
                        {formatMoney(ord.priceUsd)}
                      </td>
                      <td className="py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1.5">
                          {ord.trackingToken && (
                            <button
                              onClick={() => void copyTrackingLink(ord)}
                              title={t.orders.copyTrackingLink}
                              aria-label={t.orders.copyTrackingLink}
                              className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-secondary)] hover:border-[var(--border-glow)] hover:text-[var(--accent-bright)]"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => setWaybillOrder(ord)}
                            title={t.orders.waybill}
                            className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-secondary)] hover:border-[var(--border-glow)] hover:text-[var(--accent-bright)]"
                          >
                            <FileText className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(ord.id)}
                            title={t.common.delete}
                            className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-secondary)] hover:border-red-500/40 hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* KANBAN DISPATCH BOARD VIEW */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {boardColumns.map((col) => {
            const colOrders = filteredOrders.filter((o) => o.status === col.status);
            return (
              <div
                key={col.status}
                className="tms-card flex flex-col rounded-2xl p-4"
              >
                <div className={`mb-3 flex items-center justify-between border-b pb-2.5 ${col.accent}`}>
                  <span className="font-display text-sm font-bold">{col.label}</span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono-num text-xs font-bold">
                    {colOrders.length}
                  </span>
                </div>
                <div className="space-y-3">
                  {colOrders.map((ord) => (
                    <div
                      key={ord.id}
                      onClick={() => setInspectedOrder(ord)}
                      className="cursor-pointer rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 transition hover:-translate-y-0.5 hover:border-[var(--border-glow)]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-num text-xs font-extrabold text-[var(--accent-bright)]">
                          {ord.id}
                        </span>
                        <span className="font-mono-num text-xs font-bold text-emerald-400">
                          {formatMoney(ord.priceUsd)}
                        </span>
                      </div>
                      <div className="mt-1 text-sm font-bold">{ord.client}</div>
                      <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        {getCityName(ord.originCityId)} → {getCityName(ord.destCityId)}
                      </div>
                      <div className="mt-2.5 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                        <span>{ord.weightTons} {t.common.tons}</span>
                        <span className="font-mono-num font-semibold">{ord.progress}%</span>
                      </div>
                    </div>
                  ))}
                  {colOrders.length === 0 && (
                    <div className="py-8 text-center text-xs text-[var(--text-muted)]">
                      —
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Slide-Over Shipment Inspector Drawer */}
      {inspectedOrder && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm"
          onClick={() => setInspectedOrder(null)}
        >
          <div
            className="tms-card-strong flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-[var(--border-subtle)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-5">
              <div className="flex items-start justify-between border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <span className="font-mono-num text-xs font-bold text-[var(--accent-bright)]">
                    {inspectedOrder.id} • {inspectedOrder.priority.toUpperCase()}
                  </span>
                  <h3 className="mt-1 font-display text-xl font-extrabold">
                    {inspectedOrder.client}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {inspectedOrder.cargo} ({inspectedOrder.weightTons} {t.common.tons})
                  </p>
                </div>
                <button
                  onClick={() => setInspectedOrder(null)}
                  className="rounded-lg p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Corridor Summary */}
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex items-center justify-between text-sm font-bold">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-sky-400" />
                    {getCityName(inspectedOrder.originCityId)}
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">
                    {inspectedOrder.distanceKm > 0
                      ? `${inspectedOrder.distanceKm} ${t.common.km}`
                      : '—'}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-emerald-400" />
                    {getCityName(inspectedOrder.destCityId)}
                  </span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-700/40">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400"
                    style={{ width: `${inspectedOrder.progress}%` }}
                  />
                </div>
              </div>

              {/* Shipment Milestone Timeline */}
              <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Shipment Timeline
                </div>
                {[
                  { label: 'Order Created & Confirmed', done: true },
                  { label: 'Cargo Loaded & Sealed', done: inspectedOrder.progress > 0 },
                  { label: 'In Transit Corridor Telemetry', done: inspectedOrder.progress >= 25 },
                  { label: 'Final Delivery & POD', done: inspectedOrder.status === 'delivered' },
                ].map((step) => (
                  <div key={step.label} className="flex items-center gap-2.5 text-xs">
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        step.done ? 'text-emerald-400' : 'text-[var(--text-muted)] opacity-40'
                      }`}
                    />
                    <span className={step.done ? 'font-semibold' : 'text-[var(--text-muted)]'}>
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Assigned Truck */}
              {canDispatchOrders && inspectedOrder.status !== 'delivered' && (
                <label className="block rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs font-semibold text-[var(--text-secondary)]">
                  {t.orders.assignTruckLabel}
                  <select
                    value={inspectedOrder.assignedTruckId ?? ''}
                    disabled={assigningTruck}
                    onChange={(event) => void handleAssignTruck(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] disabled:opacity-50"
                  >
                    <option value="">{t.orders.unassigned}</option>
                    {trucks
                      .filter((truck) =>
                        truck.id === inspectedOrder.assignedTruckId ||
                        ((truck.status === 'idle' || truck.status === 'delivered') &&
                          !orders.some(
                            (order) =>
                              order.id !== inspectedOrder.id &&
                              order.assignedTruckId === truck.id &&
                              order.status !== 'delivered'
                          ))
                      )
                      .map((truck) => (
                        <option key={truck.id} value={truck.id}>
                          {truck.code} · {truck.driverName}
                        </option>
                      ))}
                  </select>
                </label>
              )}
              {inspectedTruck && (
                <div className="flex items-center justify-between rounded-2xl border border-sky-500/30 bg-sky-500/10 p-4">
                  <div className="flex items-center gap-3">
                    <Truck className="h-5 w-5 text-sky-400" />
                    <div>
                      <div className="font-mono-num text-sm font-bold">
                        {inspectedTruck.code} • {inspectedTruck.plate}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        {inspectedTruck.driverName}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedTruckId(inspectedTruck.id);
                      setInspectedOrder(null);
                      setActiveTab('tracking');
                    }}
                    className="rounded-xl bg-sky-500 px-3 py-1.5 text-xs font-bold text-slate-950"
                  >
                    {t.fleet.assignRoute}
                  </button>
                </div>
              )}

              {shipmentDataStatus !== 'demo' && (
                <section className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-secondary)]">
                    <FileCheck2 className="h-4 w-4 text-emerald-400" />
                    {t.orders.uploadPod}
                  </div>
                  {inspectedOrder.proofOfDelivery && (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="truncate text-[var(--text-secondary)]">
                        {inspectedOrder.proofOfDelivery.fileName}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleOpenPod(inspectedOrder.id)}
                        className="font-semibold text-[var(--accent-bright)] underline"
                      >
                        {t.orders.openPod}
                      </button>
                    </div>
                  )}
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold hover:border-[var(--border-glow)]">
                    <FileText className="h-3.5 w-3.5" />
                    {t.orders.uploadPod}
                    <input
                      type="file"
                      accept="application/pdf,image/jpeg,image/png"
                      onChange={handlePodUpload}
                      className="sr-only"
                    />
                  </label>
                  {inspectedOrder.status !== 'delivered' && !inspectedOrder.proofOfDelivery && (
                    <p className="text-[11px] text-amber-300">{t.orders.podRequired}</p>
                  )}
                </section>
              )}

              <div className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <span className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <Package className="h-4 w-4 text-amber-400" />
                  {t.orders.price}
                </span>
                <span className="font-mono-num text-lg font-extrabold text-emerald-400">
                  {formatMoney(inspectedOrder.priceUsd)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex gap-2.5 border-t border-[var(--border-subtle)] pt-4">
              <button
                onClick={() => {
                  setWaybillOrder(inspectedOrder);
                  setInspectedOrder(null);
                }}
                className="tms-glow-btn flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold text-white"
              >
                <FileText className="h-4 w-4" />
                <span>{t.orders.waybill}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Order Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSubmit}
            className="tms-card-strong w-full max-w-lg space-y-4 rounded-2xl border border-[var(--border-subtle)] p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">{t.orders.createTitle}</h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.orders.clientLabel}
                </label>
                <input
                  required
                  value={client}
                  onChange={(e) => setClient(e.target.value)}
                  placeholder="UzAuto Motors Logistics"
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:border-[var(--border-glow)] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.orders.cargoLabel}
                </label>
                <input
                  required
                  value={cargo}
                  onChange={(e) => setCargo(e.target.value)}
                  placeholder="Automotive Components"
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:border-[var(--border-glow)] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.orders.originLabel}
                </label>
                <select
                  value={originCityId}
                  onChange={(e) => setOriginCityId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none"
                >
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                      {c.name[language]}
                    </option>
                  ))}
                </select>
                </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.orders.destLabel}
                </label>
                <select
                  value={destCityId}
                  onChange={(e) => setDestCityId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none"
                >
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                      {c.name[language]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.orders.weightLabel}
                </label>
                <input
                  type="number"
                  min={0.01}
                  max={MAX_SHIPMENT_WEIGHT_TONS}
                  step={0.01}
                  value={weightTons}
                  onChange={(e) => setWeightTons(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.orders.priceLabel}
                </label>
                <input
                  type="number"
                  min={100}
                  step={50}
                  value={priceUsd}
                  onChange={(e) => setPriceUsd(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.orders.priorityLabel}
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as OrderPriority)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none"
                >
                  <option value="standard" className="bg-slate-900 text-white">Standard</option>
                  <option value="express" className="bg-slate-900 text-white">Express</option>
                  <option value="critical" className="bg-slate-900 text-white">Critical</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.orders.transportMode}
                </label>
                <select
                  value={transportMode}
                  onChange={(e) => setTransportMode(e.target.value as TransportMode)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none"
                >
                  <option value="road" className="bg-slate-900 text-white">{t.orders.modeRoad}</option>
                  <option value="sea" className="bg-slate-900 text-white">{t.orders.modeSea}</option>
                  <option value="air" className="bg-slate-900 text-white">{t.orders.modeAir}</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.orders.assignTruckLabel}
                </label>
                <select
                  value={assignedTruckId}
                  onChange={(e) => setAssignedTruckId(e.target.value)}
                  disabled={shipmentDataStatus === 'loading'}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none disabled:opacity-50"
                >
                  <option value="" className="bg-slate-900 text-white">{t.orders.unassigned}</option>
                  {availableTrucks.map((tr) => (
                    <option key={tr.id} value={tr.id} className="bg-slate-900 text-white">
                      {tr.code} ({tr.driverName})
                    </option>
                  ))}
                </select>
              </div>
              {shipmentDataStatus !== 'demo' && (
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)]">
                    {t.orders.assignedCarrier}
                  </label>
                  <input
                    value={assignedCarrier}
                    onChange={(e) => setAssignedCarrier(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold"
              >
                {t.orders.cancel}
              </button>
              <button
                type="submit"
                disabled={shipmentDataStatus === 'loading' || submittingOrder}
                className="tms-glow-btn rounded-xl px-5 py-2 text-xs font-bold text-white"
              >
                {t.orders.submitOrder}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Printable Waybill (TTN) Modal */}
      {waybillOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="tms-card-strong w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] p-6">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div>
                <div className="font-display text-lg font-extrabold">
                  CargoLineTMS • {t.orders.waybill}
                </div>
                <div className="font-mono-num text-xs text-[var(--accent-bright)]">
                  {waybillOrder.id} • {waybillOrder.createdAt}
                </div>
              </div>
              <button
                onClick={() => setWaybillOrder(null)}
                className="no-print rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                <div>
                  <div className="text-[11px] text-[var(--text-muted)]">{t.orders.client}</div>
                  <div className="font-bold">{waybillOrder.client}</div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--text-muted)]">{t.orders.price}</div>
                  <div className="font-mono-num font-bold text-emerald-400">
                    {formatMoney(waybillOrder.priceUsd)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--text-muted)]">{t.orders.originLabel}</div>
                  <div className="font-semibold">{getCityName(waybillOrder.originCityId)}</div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--text-muted)]">{t.orders.destLabel}</div>
                  <div className="font-semibold">{getCityName(waybillOrder.destCityId)}</div>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                <div className="text-[11px] text-[var(--text-muted)]">{t.orders.cargo}</div>
                <div className="font-semibold">
                  {waybillOrder.cargo} ({waybillOrder.weightTons} {t.common.tons})
                </div>
              </div>
            </div>

            <div className="no-print mt-5 flex justify-end gap-2">
              <button
                onClick={() => setWaybillOrder(null)}
                className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold"
              >
                {t.common.close}
              </button>
              <button
                onClick={() => window.print()}
                className="tms-glow-btn inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-white"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>{t.orders.printWaybill}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

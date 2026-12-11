import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Edit3,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  UserRound,
} from 'lucide-react';
import { useTMS } from '../context/TMSContext';
import { DEMO_CUSTOMERS } from '../data/customers';
import {
  filterCustomers,
  getCustomerOrders,
  mergeDemoCustomers,
  type CRMCustomer,
  type CustomerStatus,
} from '../utils/crm';
import { Button, ConfirmationDialog, Modal, StatusBadge } from '../components/common';

const CRM_STORAGE_KEY = 'cargoline_crm_customers';

function loadCustomers(): CRMCustomer[] {
  try {
    const raw = localStorage.getItem(CRM_STORAGE_KEY);
    if (!raw) return mergeDemoCustomers(DEMO_CUSTOMERS);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed as CRMCustomer[] : mergeDemoCustomers(DEMO_CUSTOMERS);
  } catch {
    return mergeDemoCustomers(DEMO_CUSTOMERS);
  }
}

export const CRMPage: React.FC = () => {
  const { orders, getCityName, formatMoney, setActiveTab, showToast, t } = useTMS();
  const copy = t.modules.crm;
  const [customers, setCustomers] = useState<CRMCustomer[]>(loadCustomers);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | CustomerStatus>('All');
  const [segmentFilter, setSegmentFilter] = useState<'All' | CRMCustomer['segment']>('All');
  const [selectedCustomer, setSelectedCustomer] = useState<CRMCustomer | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CRMCustomer | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CRMCustomer | null>(null);

  const [name, setName] = useState('');
  const [country, setCountry] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<CustomerStatus>('lead');
  const [segment, setSegment] = useState<CRMCustomer['segment']>('SMB');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    localStorage.setItem(CRM_STORAGE_KEY, JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    if (selectedCustomer) {
      const updated = customers.find((customer) => customer.id === selectedCustomer.id);
      if (updated) setSelectedCustomer(updated);
    }
  }, [customers, selectedCustomer?.id]);

  const filteredCustomers = useMemo(
    () => filterCustomers(customers, search, statusFilter, segmentFilter),
    [customers, search, statusFilter, segmentFilter]
  );

  const openCreate = () => {
    setEditingCustomer(null);
    setName('');
    setCountry('');
    setContactName('');
    setEmail('');
    setPhone('');
    setStatus('lead');
    setSegment('SMB');
    setAddress('');
    setNotes('');
    setEditOpen(true);
  };

  const openEdit = (customer: CRMCustomer) => {
    setEditingCustomer(customer);
    setName(customer.name);
    setCountry(customer.country);
    setContactName(customer.contactName);
    setEmail(customer.email);
    setPhone(customer.phone);
    setStatus(customer.status);
    setSegment(customer.segment);
    setAddress(customer.address);
    setNotes(customer.notes);
    setEditOpen(true);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      showToast('Mijoz nomi talab qilinadi.', 'warning');
      return;
    }
    if (editingCustomer) {
      setCustomers((current) =>
        current.map((customer) =>
          customer.id === editingCustomer.id
            ? {
                ...customer,
                name: name.trim(),
                country: country.trim(),
                contactName: contactName.trim(),
                email: email.trim(),
                phone: phone.trim(),
                status,
                segment,
                address: address.trim(),
                notes: notes.trim(),
              }
            : customer
        )
      );
      showToast(`${editingCustomer.name} ma’lumotlari saqlandi.`, 'success');
    } else {
      const maxId = customers.reduce((max, customer) => {
        const number = Number(customer.id.replace(/\D/g, ''));
        return Number.isFinite(number) ? Math.max(max, number) : max;
      }, 0);
      setCustomers((current) => [
        {
          id: `cust-${maxId + 1}`,
          name: name.trim(),
          country: country.trim(),
          contactName: contactName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          status,
          segment,
          address: address.trim(),
          notes: notes.trim(),
        },
        ...current,
      ]);
      showToast('Yangi mijoz qo‘shildi.', 'success');
    }
    setEditOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setCustomers((current) => current.filter((customer) => customer.id !== deleteTarget.id));
    if (selectedCustomer?.id === deleteTarget.id) setSelectedCustomer(null);
    showToast(`${deleteTarget.name} o‘chirildi.`, 'warning');
    setDeleteTarget(null);
  };

  const statusTone = (customerStatus: CustomerStatus) =>
    customerStatus === 'active'
      ? 'success'
      : customerStatus === 'lead'
        ? 'warning'
        : 'neutral';

  const statusLabel = (customerStatus: CustomerStatus) =>
    customerStatus === 'active' ? 'Faol' : customerStatus === 'lead' ? 'Potensial' : 'Nofaol';

  const selectedOrders = selectedCustomer
    ? getCustomerOrders(customers, orders, selectedCustomer.id)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold">{copy.title}</h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {copy.subtitle}
          </p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus className="h-4 w-4" /> {copy.newCustomer}
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Jami mijozlar', value: customers.length, tone: 'text-[var(--text-primary)]' },
          { label: 'Faol mijozlar', value: customers.filter((customer) => customer.status === 'active').length, tone: 'text-emerald-400' },
          { label: 'Potensial mijozlar', value: customers.filter((customer) => customer.status === 'lead').length, tone: 'text-amber-400' },
          { label: 'Nofaol mijozlar', value: customers.filter((customer) => customer.status === 'inactive').length, tone: 'text-slate-400' },
        ].map((item) => (
          <div key={item.label} className="tms-card rounded-2xl p-4">
            <p className="text-xs text-[var(--text-secondary)]">{item.label}</p>
            <p className={`mt-1 font-mono-num text-2xl font-extrabold ${item.tone}`}>{item.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_390px]">
        <div className="tms-card rounded-2xl p-5">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={copy.search}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pl-9 pr-4 text-xs outline-none focus:border-[var(--accent-bright)]"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as 'All' | CustomerStatus)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
            >
              <option value="All">Barcha holatlar</option>
              <option value="active">Faol</option>
              <option value="lead">Potensial</option>
              <option value="inactive">Nofaol</option>
            </select>
            <select
              value={segmentFilter}
              onChange={(event) => setSegmentFilter(event.target.value as 'All' | CRMCustomer['segment'])}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
            >
              <option value="All">Barcha segmentlar</option>
              <option value="Enterprise">Enterprise</option>
              <option value="SMB">SMB</option>
              <option value="Government">Government</option>
            </select>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {filteredCustomers.map((customer) => {
              const customerOrders = getCustomerOrders(customers, orders, customer.id);
              const selected = selectedCustomer?.id === customer.id;
              return (
                <button
                  key={customer.id}
                  type="button"
                  onClick={() => setSelectedCustomer(customer)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-2 py-3 text-left transition-colors ${
                    selected ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--bg-surface-hover)]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)]/10 font-bold text-[var(--accent-bright)]">
                      {customer.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold">{customer.name}</p>
                      <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                        {customer.contactName} • {customer.country}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="hidden font-mono-num text-[10px] text-[var(--text-secondary)] sm:inline">
                      {customerOrders.length} buyurtma
                    </span>
                    <StatusBadge dot tone={statusTone(customer.status)}>
                      {statusLabel(customer.status)}
                    </StatusBadge>
                  </div>
                </button>
              );
            })}
            {filteredCustomers.length === 0 && (
              <div className="py-10 text-center text-sm text-[var(--text-secondary)]">
                Mijozlar topilmadi.
              </div>
            )}
          </div>
        </div>

        <aside className="tms-card rounded-2xl p-5">
          {selectedCustomer ? (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent-primary)]/10 text-lg font-bold text-[var(--accent-bright)]">
                    {selectedCustomer.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <h2 className="font-display text-base font-bold">{selectedCustomer.name}</h2>
                    <p className="text-xs text-[var(--text-secondary)]">{selectedCustomer.segment}</p>
                  </div>
                </div>
                <StatusBadge dot tone={statusTone(selectedCustomer.status)}>
                  {statusLabel(selectedCustomer.status)}
                </StatusBadge>
              </div>

              <div className="grid gap-2 text-xs">
                <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] p-3">
                  <UserRound className="h-4 w-4 text-[var(--accent-bright)]" />
                  <span>{selectedCustomer.contactName || 'Aloqa shaxsi ko‘rsatilmagan'}</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] p-3">
                  <Mail className="h-4 w-4 text-[var(--accent-bright)]" />
                  <span className="break-all">{selectedCustomer.email || '—'}</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] p-3">
                  <Phone className="h-4 w-4 text-[var(--accent-bright)]" />
                  <span>{selectedCustomer.phone || '—'}</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] p-3">
                  <MapPin className="h-4 w-4 text-[var(--accent-bright)]" />
                  <span>{selectedCustomer.address || selectedCustomer.country || '—'}</span>
                </div>
                <div className="flex items-start gap-2 rounded-xl border border-[var(--border-subtle)] p-3">
                  <Building2 className="mt-0.5 h-4 w-4 text-[var(--accent-bright)]" />
                  <span className="text-[var(--text-secondary)]">{selectedCustomer.notes || 'Izoh mavjud emas.'}</span>
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold">Buyurtmalar tarixi</h3>
                  <span className="font-mono-num text-xs text-[var(--text-secondary)]">
                    {selectedOrders.length} ta
                  </span>
                </div>
                <div className="max-h-52 divide-y divide-[var(--border-subtle)] overflow-y-auto">
                  {selectedOrders.map((order) => (
                    <button
                      key={order.id}
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="w-full py-3 text-left hover:text-[var(--accent-bright)]"
                    >
                      <div className="flex justify-between gap-2 text-xs">
                        <span className="font-mono-num font-bold">{order.id}</span>
                        <span className="font-mono-num">{formatMoney(order.priceUsd)}</span>
                      </div>
                      <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                        {getCityName(order.originCityId)} → {getCityName(order.destCityId)} • {order.status}
                      </p>
                    </button>
                  ))}
                  {selectedOrders.length === 0 && (
                    <p className="py-6 text-center text-xs text-[var(--text-secondary)]">
                      Buyurtmalar yo‘q.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => openEdit(selectedCustomer)}>
                  <Edit3 className="h-4 w-4" /> Tahrirlash
                </Button>
                <Button variant="danger" onClick={() => setDeleteTarget(selectedCustomer)}>
                  O‘chirish
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex min-h-64 items-center justify-center text-center text-sm text-[var(--text-secondary)]">
              Batafsil ma’lumot uchun mijozni tanlang.
            </div>
          )}
        </aside>
      </div>

      <Modal
        open={editOpen}
        title={editingCustomer ? 'Mijozni tahrirlash' : 'Yangi mijoz'}
        onClose={() => setEditOpen(false)}
        size="xl"
      >
        <form onSubmit={handleSubmit}>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-[var(--text-secondary)]">
              Mijoz nomi
              <input required value={name} onChange={(event) => setName(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-bright)]" />
            </label>
            <label className="text-xs font-semibold text-[var(--text-secondary)]">
              Mamlakat
              <input value={country} onChange={(event) => setCountry(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-bright)]" />
            </label>
            <label className="text-xs font-semibold text-[var(--text-secondary)]">
              Aloqa shaxsi
              <input value={contactName} onChange={(event) => setContactName(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-bright)]" />
            </label>
            <label className="text-xs font-semibold text-[var(--text-secondary)]">
              Email
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-bright)]" />
            </label>
            <label className="text-xs font-semibold text-[var(--text-secondary)]">
              Telefon
              <input value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-bright)]" />
            </label>
            <label className="text-xs font-semibold text-[var(--text-secondary)]">
              Segment
              <select value={segment} onChange={(event) => setSegment(event.target.value as CRMCustomer['segment'])} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm outline-none">
                <option value="Enterprise">Enterprise</option>
                <option value="SMB">SMB</option>
                <option value="Government">Government</option>
              </select>
            </label>
            <label className="text-xs font-semibold text-[var(--text-secondary)]">
              Ishlash holati
              <select value={status} onChange={(event) => setStatus(event.target.value as CustomerStatus)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm outline-none">
                <option value="lead">Potensial</option>
                <option value="active">Faol</option>
                <option value="inactive">Nofaol</option>
              </select>
            </label>
            <label className="text-xs font-semibold text-[var(--text-secondary)]">
              Manzil
              <input value={address} onChange={(event) => setAddress(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-bright)]" />
            </label>
            <label className="text-xs font-semibold text-[var(--text-secondary)] sm:col-span-2">
              Izoh
              <textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} className="mt-1 w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-bright)]" />
            </label>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditOpen(false)}>Bekor qilish</Button>
            <Button type="submit" variant="primary">{editingCustomer ? 'Saqlash' : 'Qo‘shish'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        title="Mijozni o‘chirish"
        message={deleteTarget ? `${deleteTarget.name} o‘chirilsinmi?` : ''}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

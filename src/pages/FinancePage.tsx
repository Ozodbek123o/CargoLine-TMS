import React, { useEffect, useMemo, useState } from 'react';
import {
  DollarSign,
  Edit3,
  Plus,
  ReceiptText,
  Search,
  TrendingDown,
  TrendingUp,
  Trash2,
  X,
} from 'lucide-react';
import { useTMS } from '../context/TMSContext';
import {
  calculateFinanceSummary,
  type Expense,
  type ExpenseStatus,
  type Invoice,
  type InvoiceStatus,
} from '../utils/finance';
import { Button, ConfirmationDialog, StatusBadge } from '../components/common';

const INVOICE_STORAGE_KEY = 'cargoline_finance_invoices';
const EXPENSE_STORAGE_KEY = 'cargoline_finance_expenses';

const INITIAL_INVOICES: Invoice[] = [
  { id: 'INV-1001', client: 'UzAuto Motors', amount: 12500, currency: 'USD', status: 'paid', date: '2026-12-01' },
  { id: 'INV-1002', client: 'Tashkent Logistics', amount: 8400, currency: 'USD', status: 'pending', date: '2026-12-05' },
  { id: 'INV-1003', client: 'Silk Road Trans', amount: 15200, currency: 'USD', status: 'overdue', date: '2026-11-20' },
];

const INITIAL_EXPENSES: Expense[] = [
  { id: 'EXP-1001', title: 'Yoqulgi xarajati', category: 'Transport', amount: 4200, currency: 'USD', status: 'paid', date: '2026-12-02' },
  { id: 'EXP-1002', title: 'Ofis ijara', category: 'Operations', amount: 2800, currency: 'USD', status: 'paid', date: '2026-12-01' },
  { id: 'EXP-1003', title: 'Texnik xizmat', category: 'Maintenance', amount: 1900, currency: 'USD', status: 'pending', date: '2026-12-06' },
];

function loadStoredArray<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed as T[] : fallback;
  } catch {
    return fallback;
  }
}

export const FinancePage: React.FC = () => {
  const { formatMoney, showToast, t } = useTMS();
  const copy = t.modules.finance;
  const [invoices, setInvoices] = useState<Invoice[]>(() =>
    loadStoredArray(INVOICE_STORAGE_KEY, INITIAL_INVOICES)
  );
  const [expenses, setExpenses] = useState<Expense[]>(() =>
    loadStoredArray(EXPENSE_STORAGE_KEY, INITIAL_EXPENSES)
  );
  const [activeView, setActiveView] = useState<'invoices' | 'expenses'>('invoices');
  const [search, setSearch] = useState('');
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'invoice' | 'expense'; id: string } | null>(null);

  const [invoiceClient, setInvoiceClient] = useState('');
  const [invoiceAmount, setInvoiceAmount] = useState(0);
  const [invoiceStatus, setInvoiceStatus] = useState<InvoiceStatus>('pending');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().slice(0, 10));

  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('Operations');
  const [expenseAmount, setExpenseAmount] = useState(0);
  const [expenseStatus, setExpenseStatus] = useState<ExpenseStatus>('pending');
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().slice(0, 10));

  useEffect(() => {
    localStorage.setItem(INVOICE_STORAGE_KEY, JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem(EXPENSE_STORAGE_KEY, JSON.stringify(expenses));
  }, [expenses]);

  const summary = useMemo(
    () => calculateFinanceSummary(invoices, expenses),
    [invoices, expenses]
  );

  const filteredInvoices = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return invoices;
    return invoices.filter((invoice) =>
      `${invoice.id} ${invoice.client}`.toLowerCase().includes(term)
    );
  }, [invoices, search]);

  const filteredExpenses = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return expenses;
    return expenses.filter((expense) =>
      `${expense.id} ${expense.title} ${expense.category}`.toLowerCase().includes(term)
    );
  }, [expenses, search]);

  const openInvoiceCreate = () => {
    setEditingInvoice(null);
    setInvoiceClient('');
    setInvoiceAmount(0);
    setInvoiceStatus('pending');
    setInvoiceDate(new Date().toISOString().slice(0, 10));
    setInvoiceModalOpen(true);
  };

  const openInvoiceEdit = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setInvoiceClient(invoice.client);
    setInvoiceAmount(invoice.amount);
    setInvoiceStatus(invoice.status);
    setInvoiceDate(invoice.date);
    setInvoiceModalOpen(true);
  };

  const handleInvoiceSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!invoiceClient.trim() || invoiceAmount <= 0) {
      showToast('Mijoz va musbat summa talab qilinadi.', 'warning');
      return;
    }
    if (editingInvoice) {
      setInvoices((current) =>
        current.map((invoice) =>
          invoice.id === editingInvoice.id
            ? { ...invoice, client: invoiceClient.trim(), amount: invoiceAmount, status: invoiceStatus, date: invoiceDate }
            : invoice
        )
      );
      showToast(`${editingInvoice.id} tahrirlandi.`, 'success');
    } else {
      const nextNumber = invoices.reduce((max, invoice) => {
        const number = Number(invoice.id.replace(/\D/g, ''));
        return Number.isFinite(number) ? Math.max(max, number) : max;
      }, 1000) + 1;
      setInvoices((current) => [
        {
          id: `INV-${nextNumber}`,
          client: invoiceClient.trim(),
          amount: invoiceAmount,
          currency: 'USD',
          status: invoiceStatus,
          date: invoiceDate,
        },
        ...current,
      ]);
      showToast('Yangi invoys yaratildi.', 'success');
    }
    setInvoiceModalOpen(false);
  };

  const openExpenseCreate = () => {
    setEditingExpense(null);
    setExpenseTitle('');
    setExpenseCategory('Operations');
    setExpenseAmount(0);
    setExpenseStatus('pending');
    setExpenseDate(new Date().toISOString().slice(0, 10));
    setExpenseModalOpen(true);
  };

  const openExpenseEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setExpenseTitle(expense.title);
    setExpenseCategory(expense.category);
    setExpenseAmount(expense.amount);
    setExpenseStatus(expense.status);
    setExpenseDate(expense.date);
    setExpenseModalOpen(true);
  };

  const handleExpenseSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!expenseTitle.trim() || expenseAmount <= 0) {
      showToast('Nomi va musbat summa talab qilinadi.', 'warning');
      return;
    }
    if (editingExpense) {
      setExpenses((current) =>
        current.map((expense) =>
          expense.id === editingExpense.id
            ? { ...expense, title: expenseTitle.trim(), category: expenseCategory, amount: expenseAmount, status: expenseStatus, date: expenseDate }
            : expense
        )
      );
      showToast(`${editingExpense.id} tahrirlandi.`, 'success');
    } else {
      const nextNumber = expenses.reduce((max, expense) => {
        const number = Number(expense.id.replace(/\D/g, ''));
        return Number.isFinite(number) ? Math.max(max, number) : max;
      }, 1000) + 1;
      setExpenses((current) => [
        {
          id: `EXP-${nextNumber}`,
          title: expenseTitle.trim(),
          category: expenseCategory,
          amount: expenseAmount,
          currency: 'USD',
          status: expenseStatus,
          date: expenseDate,
        },
        ...current,
      ]);
      showToast('Yangi xarajat qo‘shildi.', 'success');
    }
    setExpenseModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'invoice') {
      setInvoices((current) => current.filter((invoice) => invoice.id !== deleteTarget.id));
      showToast(`${deleteTarget.id} o‘chirildi.`, 'warning');
    } else {
      setExpenses((current) => current.filter((expense) => expense.id !== deleteTarget.id));
      showToast(`${deleteTarget.id} o‘chirildi.`, 'warning');
    }
    setDeleteTarget(null);
  };

  const statusBadge = (status: InvoiceStatus | ExpenseStatus) => (
    <StatusBadge
      dot
      tone={status === 'paid' ? 'success' : status === 'pending' ? 'warning' : 'danger'}
    >
      {status}
    </StatusBadge>
  );

  const expenseCategories = useMemo(() => {
    const totals = new Map<string, number>();
    expenses.filter((expense) => expense.status === 'paid').forEach((expense) => {
      totals.set(expense.category, (totals.get(expense.category) ?? 0) + expense.amount);
    });
    return [...totals.entries()].sort((a, b) => b[1] - a[1]);
  }, [expenses]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">{copy.title}</h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">{copy.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[
          { label: copy.paidRevenue, value: summary.revenue, icon: TrendingUp, tone: 'text-emerald-400' },
          { label: copy.paidExpense, value: summary.expenses, icon: TrendingDown, tone: 'text-red-400' },
          { label: copy.outstanding, value: summary.outstanding, icon: DollarSign, tone: 'text-amber-400' },
          { label: copy.overdue, value: summary.overdue, icon: ReceiptText, tone: 'text-red-400' },
          { label: copy.netProfit, value: summary.net, icon: TrendingUp, tone: summary.net >= 0 ? 'text-emerald-400' : 'text-red-400' },
        ].map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="tms-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
              <span>{label}</span>
              <Icon className={`h-5 w-5 ${tone}`} />
            </div>
            <div className={`mt-2 font-mono-num text-xl font-extrabold ${tone}`}>{formatMoney(value)}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="tms-card rounded-2xl p-5">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="flex rounded-xl border border-[var(--border-subtle)] p-1">
              <button
                onClick={() => setActiveView('invoices')}
                className={`rounded-lg px-3 py-2 text-xs font-bold transition-colors ${activeView === 'invoices' ? 'bg-[var(--accent-primary)] text-white' : 'text-[var(--text-secondary)]'}`}
              >
                {copy.invoices}
              </button>
              <button
                onClick={() => setActiveView('expenses')}
                className={`rounded-lg px-3 py-2 text-xs font-bold transition-colors ${activeView === 'expenses' ? 'bg-[var(--accent-primary)] text-white' : 'text-[var(--text-secondary)]'}`}
              >
                {copy.expenses}
              </button>
            </div>
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={activeView === 'invoices' ? 'Invoys yoki mijoz...' : 'Xarajat yoki kategoriya...'}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pl-9 pr-4 text-xs focus:border-[var(--accent-bright)] focus:outline-none"
              />
            </div>
            <Button
              onClick={activeView === 'invoices' ? openInvoiceCreate : openExpenseCreate}
              variant="primary"
              className="ml-auto"
            >
              <Plus className="h-4 w-4" />
              {activeView === 'invoices' ? 'Yangi Invoys' : 'Yangi Xarajat'}
            </Button>
          </div>

          <div className="overflow-x-auto">
            {activeView === 'invoices' ? (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                    <th className="pb-3">Invoys</th><th className="pb-3">Mijoz</th><th className="pb-3">Sana</th>
                    <th className="pb-3">Summa</th><th className="pb-3">Holat</th><th className="pb-3 text-right">Amallar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filteredInvoices.map((invoice) => (
                    <tr key={invoice.id} className="hover:bg-[var(--bg-hover)]">
                      <td className="py-3 font-mono-num font-bold text-[var(--accent-bright)]">{invoice.id}</td>
                      <td className="py-3 font-semibold">{invoice.client}</td>
                      <td className="py-3 text-[var(--text-secondary)]">{invoice.date}</td>
                      <td className="py-3 font-mono-num font-bold">{formatMoney(invoice.amount)}</td>
                      <td className="py-3">{statusBadge(invoice.status)}</td>
                      <td className="py-3">
                        <div className="flex justify-end gap-1">
                          <button title="Tahrirlash" onClick={() => openInvoiceEdit(invoice)} className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]"><Edit3 className="h-4 w-4" /></button>
                          <button title="O‘chirish" onClick={() => setDeleteTarget({ type: 'invoice', id: invoice.id })} className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-red-500/10 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                    <th className="pb-3">Xarajat</th><th className="pb-3">Kategoriya</th><th className="pb-3">Sana</th>
                    <th className="pb-3">Summa</th><th className="pb-3">Holat</th><th className="pb-3 text-right">Amallar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filteredExpenses.map((expense) => (
                    <tr key={expense.id} className="hover:bg-[var(--bg-hover)]">
                      <td className="py-3">
                        <span className="font-mono-num text-[10px] text-[var(--accent-bright)]">{expense.id}</span>
                        <div className="mt-0.5 font-semibold">{expense.title}</div>
                      </td>
                      <td className="py-3">{expense.category}</td>
                      <td className="py-3 text-[var(--text-secondary)]">{expense.date}</td>
                      <td className="py-3 font-mono-num font-bold">{formatMoney(expense.amount)}</td>
                      <td className="py-3">{statusBadge(expense.status)}</td>
                      <td className="py-3">
                        <div className="flex justify-end gap-1">
                          <button title="Tahrirlash" onClick={() => openExpenseEdit(expense)} className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]"><Edit3 className="h-4 w-4" /></button>
                          <button title="O‘chirish" onClick={() => setDeleteTarget({ type: 'expense', id: expense.id })} className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-red-500/10 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="tms-card rounded-2xl p-5">
          <h2 className="font-display text-sm font-bold">To‘langan xarajatlar bo‘limlari</h2>
          <div className="mt-4 space-y-4">
            {expenseCategories.map(([category, amount]) => {
              const percentage = summary.expenses ? Math.round((amount / summary.expenses) * 100) : 0;
              return (
                <div key={category}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-semibold">{category}</span>
                    <span className="font-mono-num text-[var(--text-secondary)]">{formatMoney(amount)}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-surface)]">
                    <div className="h-full rounded-full bg-[var(--accent-primary)]" style={{ width: `${percentage}%` }} />
                  </div>
                </div>
              );
            })}
            {expenseCategories.length === 0 && <p className="text-xs text-[var(--text-secondary)]">To‘langan xarajatlar yo‘q.</p>}
          </div>
        </div>
      </div>

      {invoiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form onSubmit={handleInvoiceSubmit} className="tms-card-strong w-full max-w-md space-y-4 rounded-2xl border border-[var(--border-subtle)] p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">{editingInvoice ? 'Invoysni tahrirlash' : 'Yangi invoys'}</h3>
              <button type="button" onClick={() => setInvoiceModalOpen(false)} className="rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Mijoz
                <input required value={invoiceClient} onChange={(event) => setInvoiceClient(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none" />
              </label>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Summa (USD)
                <input required type="number" min="0.01" step="0.01" value={invoiceAmount} onChange={(event) => setInvoiceAmount(Number(event.target.value))} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none" />
              </label>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">To‘lov holati
                <select value={invoiceStatus} onChange={(event) => setInvoiceStatus(event.target.value as InvoiceStatus)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none">
                  <option value="pending">Pending</option><option value="paid">Paid</option><option value="overdue">Overdue</option>
                </select>
              </label>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Sana
                <input required type="date" value={invoiceDate} onChange={(event) => setInvoiceDate(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none" />
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setInvoiceModalOpen(false)} className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-bold">Bekor qilish</button>
              <button type="submit" className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white">{editingInvoice ? 'Saqlash' : 'Yaratish'}</button>
            </div>
          </form>
        </div>
      )}

      {expenseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form onSubmit={handleExpenseSubmit} className="tms-card-strong w-full max-w-md space-y-4 rounded-2xl border border-[var(--border-subtle)] p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">{editingExpense ? 'Xarajatni tahrirlash' : 'Yangi xarajat'}</h3>
              <button type="button" onClick={() => setExpenseModalOpen(false)} className="rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Nomi
                <input required value={expenseTitle} onChange={(event) => setExpenseTitle(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none" />
              </label>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Kategoriya
                <select value={expenseCategory} onChange={(event) => setExpenseCategory(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none">
                  <option value="Operations">Operations</option><option value="Transport">Transport</option><option value="Maintenance">Maintenance</option><option value="Payroll">Payroll</option><option value="Other">Other</option>
                </select>
              </label>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Summa (USD)
                <input required type="number" min="0.01" step="0.01" value={expenseAmount} onChange={(event) => setExpenseAmount(Number(event.target.value))} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none" />
              </label>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">To‘lov holati
                <select value={expenseStatus} onChange={(event) => setExpenseStatus(event.target.value as ExpenseStatus)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none">
                  <option value="pending">Pending</option><option value="paid">Paid</option>
                </select>
              </label>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Sana
                <input required type="date" value={expenseDate} onChange={(event) => setExpenseDate(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none" />
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setExpenseModalOpen(false)} className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-bold">Bekor qilish</button>
              <button type="submit" className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white">{editingExpense ? 'Saqlash' : 'Qo‘shish'}</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        title="Yozuvni o‘chirish"
        message={deleteTarget ? `${deleteTarget.id} o‘chirilsinmi? Bu amalni ortga qaytarib bo‘lmaydi.` : ''}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

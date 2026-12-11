import { describe, expect, it } from 'vitest';
import { calculateFinanceSummary, type Expense, type Invoice } from './finance';

describe('finance summary', () => {
  it('calculates paid revenue, paid expenses, and net balance', () => {
    const invoices: Invoice[] = [
      { id: 'INV-1', client: 'A', amount: 1000, currency: 'USD', status: 'paid', date: '2026-12-01' },
      { id: 'INV-2', client: 'B', amount: 400, currency: 'USD', status: 'pending', date: '2026-12-02' },
      { id: 'INV-3', client: 'C', amount: 200, currency: 'USD', status: 'overdue', date: '2026-12-03' },
    ];
    const expenses: Expense[] = [
      { id: 'EXP-1', title: 'Fuel', category: 'Transport', amount: 300, currency: 'USD', status: 'paid', date: '2026-12-01' },
      { id: 'EXP-2', title: 'Rent', category: 'Operations', amount: 150, currency: 'USD', status: 'pending', date: '2026-12-02' },
    ];

    expect(calculateFinanceSummary(invoices, expenses)).toEqual({
      revenue: 1000,
      expenses: 300,
      outstanding: 400,
      overdue: 200,
      net: 700,
    });
  });
});

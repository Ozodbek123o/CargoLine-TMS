export type InvoiceStatus = 'paid' | 'pending' | 'overdue';
export type ExpenseStatus = 'paid' | 'pending';

export interface Invoice {
  id: string;
  client: string;
  amount: number;
  currency: 'USD';
  status: InvoiceStatus;
  date: string;
}

export interface Expense {
  id: string;
  title: string;
  category: string;
  amount: number;
  currency: 'USD';
  status: ExpenseStatus;
  date: string;
}

export interface FinanceSummary {
  revenue: number;
  expenses: number;
  outstanding: number;
  overdue: number;
  net: number;
}

export function calculateFinanceSummary(
  invoices: Invoice[],
  expenses: Expense[]
): FinanceSummary {
  return {
    revenue: invoices
      .filter((invoice) => invoice.status === 'paid')
      .reduce((total, invoice) => total + invoice.amount, 0),
    expenses: expenses
      .filter((expense) => expense.status === 'paid')
      .reduce((total, expense) => total + expense.amount, 0),
    outstanding: invoices
      .filter((invoice) => invoice.status === 'pending')
      .reduce((total, invoice) => total + invoice.amount, 0),
    overdue: invoices
      .filter((invoice) => invoice.status === 'overdue')
      .reduce((total, invoice) => total + invoice.amount, 0),
    net: invoices
      .filter((invoice) => invoice.status === 'paid')
      .reduce((total, invoice) => total + invoice.amount, 0)
      - expenses
        .filter((expense) => expense.status === 'paid')
        .reduce((total, expense) => total + expense.amount, 0),
  };
}

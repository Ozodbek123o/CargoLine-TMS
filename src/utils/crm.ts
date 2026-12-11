import type { Order } from '../types/tms';
import type { DemoCustomer } from '../data/customers';

export type CustomerStatus = 'active' | 'lead' | 'inactive';

export interface CRMCustomer {
  id: string;
  name: string;
  country: string;
  contactName: string;
  email: string;
  phone: string;
  status: CustomerStatus;
  segment: 'Enterprise' | 'SMB' | 'Government';
  address: string;
  notes: string;
}

export function filterCustomers(
  customers: CRMCustomer[],
  search: string,
  status: 'All' | CustomerStatus,
  segment: 'All' | CRMCustomer['segment']
): CRMCustomer[] {
  const term = search.trim().toLowerCase();
  return customers.filter((customer) => {
    if (status !== 'All' && customer.status !== status) return false;
    if (segment !== 'All' && customer.segment !== segment) return false;
    if (!term) return true;
    return `${customer.id} ${customer.name} ${customer.country} ${customer.contactName} ${customer.email} ${customer.phone}`
      .toLowerCase()
      .includes(term);
  });
}

export function getCustomerOrders(
  customers: CRMCustomer[],
  orders: Order[],
  customerId: string
): Order[] {
  const customer = customers.find((item) => item.id === customerId);
  if (!customer) return [];
  return orders.filter((order) => order.client === customer.name);
}

export function mergeDemoCustomers(customers: DemoCustomer[]): CRMCustomer[] {
  return customers.map(({ activeOrders: _activeOrders, ...customer }) => customer);
}

import { describe, expect, it } from 'vitest';
import { filterCustomers, getCustomerOrders, type CRMCustomer } from './crm';
import type { Order } from '../types/tms';

const customers: CRMCustomer[] = [
  { id: 'cust-1', name: 'UzPharma Global', country: 'Uzbekistan', contactName: 'Madina', email: 'madina@uzpharma.uz', phone: '+998', status: 'active', segment: 'Enterprise', address: '', notes: '' },
  { id: 'cust-2', name: 'Siemens Mobility', country: 'Germany', contactName: 'Anna', email: 'anna@example.de', phone: '+49', status: 'lead', segment: 'SMB', address: '', notes: '' },
];

describe('CRM helpers', () => {
  it('filters customers by status, segment and search', () => {
    expect(filterCustomers(customers, 'madina', 'All', 'All')).toEqual([customers[0]]);
    expect(filterCustomers(customers, '', 'lead', 'SMB')).toEqual([customers[1]]);
  });

  it('returns order history for a customer', () => {
    const order = { id: '#1', client: 'UzPharma Global' } as Order;
    expect(getCustomerOrders(customers, [order], 'cust-1')).toEqual([order]);
  });
});

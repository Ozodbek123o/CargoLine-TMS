import { describe, expect, it } from 'vitest';
import { filterEmployees, type Employee } from './hr';

const employees: Employee[] = [
  {
    id: 'EMP-01',
    name: 'Alisher Rahimov',
    position: 'Haydovchi',
    department: 'Fleet',
    status: 'active',
    rating: 4.9,
    email: 'alisher@example.com',
    phone: '+998',
    startDate: '2024-01-10',
    address: 'Toshkent',
    notes: '',
  },
  {
    id: 'EMP-02',
    name: 'Jasur Karimov',
    position: 'Menejer',
    department: 'Operations',
    status: 'on_leave',
    rating: 4.8,
    email: 'jasur@example.com',
    phone: '+998',
    startDate: '2023-03-12',
    address: 'Samarqand',
    notes: '',
  },
];

describe('employee filtering', () => {
  it('filters by department and status', () => {
    expect(filterEmployees(employees, '', 'Fleet', 'active')).toEqual([employees[0]]);
    expect(filterEmployees(employees, '', 'Operations', 'active')).toEqual([]);
  });

  it('searches name, position, department and email', () => {
    expect(filterEmployees(employees, 'menejer', 'All', 'All')).toEqual([employees[1]]);
    expect(filterEmployees(employees, 'example.com', 'All', 'All')).toHaveLength(2);
  });
});

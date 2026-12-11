export type EmployeeStatus = 'active' | 'on_leave' | 'inactive';

export interface Employee {
  id: string;
  name: string;
  position: string;
  department: string;
  status: EmployeeStatus;
  rating: number;
  email: string;
  phone: string;
  startDate: string;
  address: string;
  notes: string;
}

export function filterEmployees(
  employees: Employee[],
  search: string,
  department: 'All' | string,
  status: 'All' | EmployeeStatus
): Employee[] {
  const term = search.trim().toLowerCase();
  return employees.filter((employee) => {
    if (department !== 'All' && employee.department !== department) return false;
    if (status !== 'All' && employee.status !== status) return false;
    if (!term) return true;
    return `${employee.id} ${employee.name} ${employee.position} ${employee.department} ${employee.email}`
      .toLowerCase()
      .includes(term);
  });
}

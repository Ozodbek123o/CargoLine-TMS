import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BriefcaseBusiness,
  Building2,
  Edit3,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useTMS } from '../context/TMSContext';
import {
  filterEmployees,
  type Employee,
  type EmployeeStatus,
} from '../utils/hr';
import { Button, ConfirmationDialog, StatusBadge } from '../components/common';

const EMPLOYEE_STORAGE_KEY = 'cargoline_employees';

const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'EMP-01',
    name: 'Alisher Rahimov',
    position: 'Xalqaro Haydovchi',
    department: 'Fleet',
    status: 'active',
    rating: 4.9,
    email: 'alisher.rahimov@cargoline.uz',
    phone: '+998 90 123 45 67',
    startDate: '2023-02-15',
    address: 'Toshkent shahri',
    notes: 'Xalqaro yo‘nalishlarda tajribali haydovchi.',
  },
  {
    id: 'EMP-02',
    name: 'Jasur Karimov',
    position: 'Logistika Menejeri',
    department: 'Operations',
    status: 'active',
    rating: 4.8,
    email: 'jasur.karimov@cargoline.uz',
    phone: '+998 91 234 56 78',
    startDate: '2022-08-01',
    address: 'Toshkent viloyati',
    notes: 'Xalqaro va ichki logistika operatsiyalari.',
  },
  {
    id: 'EMP-03',
    name: 'Dilshod Normatov',
    position: 'Mexanik',
    department: 'Maintenance',
    status: 'on_leave',
    rating: 4.7,
    email: 'dilshod.normatov@cargoline.uz',
    phone: '+998 93 345 67 89',
    startDate: '2024-01-10',
    address: 'Samarqand shahri',
    notes: 'Avtotransport texnik xizmatlari mutaxassisi.',
  },
];

const DEPARTMENTS = ['Fleet', 'Operations', 'Maintenance', 'Finance', 'HR', 'Documents'];

function loadEmployees(): Employee[] {
  try {
    const raw = localStorage.getItem(EMPLOYEE_STORAGE_KEY);
    if (!raw) return INITIAL_EMPLOYEES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed as Employee[] : INITIAL_EMPLOYEES;
  } catch {
    return INITIAL_EMPLOYEES;
  }
}

export const HRPage: React.FC = () => {
  const { showToast, t } = useTMS();
  const copy = t.modules.hr;
  const [employees, setEmployees] = useState<Employee[]>(loadEmployees);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<'All' | string>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | EmployeeStatus>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [detailsEmployee, setDetailsEmployee] = useState<Employee | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);

  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [department, setDepartment] = useState('Fleet');
  const [status, setStatus] = useState<EmployeeStatus>('active');
  const [rating, setRating] = useState(4.5);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    localStorage.setItem(EMPLOYEE_STORAGE_KEY, JSON.stringify(employees));
  }, [employees]);

  const filteredEmployees = useMemo(
    () => filterEmployees(employees, search, departmentFilter, statusFilter),
    [employees, search, departmentFilter, statusFilter]
  );

  const resetForm = () => {
    setName('');
    setPosition('');
    setDepartment('Fleet');
    setStatus('active');
    setRating(4.5);
    setEmail('');
    setPhone('');
    setStartDate(new Date().toISOString().slice(0, 10));
    setAddress('');
    setNotes('');
  };

  const openCreate = () => {
    setEditingEmployee(null);
    resetForm();
    setModalOpen(true);
  };

  const openEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setName(employee.name);
    setPosition(employee.position);
    setDepartment(employee.department);
    setStatus(employee.status);
    setRating(employee.rating);
    setEmail(employee.email);
    setPhone(employee.phone);
    setStartDate(employee.startDate);
    setAddress(employee.address);
    setNotes(employee.notes);
    setModalOpen(true);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !position.trim()) {
      showToast('Ism va lavozim talab qilinadi.', 'warning');
      return;
    }
    if (editingEmployee) {
      setEmployees((current) =>
        current.map((employee) =>
          employee.id === editingEmployee.id
            ? {
                ...employee,
                name: name.trim(),
                position: position.trim(),
                department,
                status,
                rating,
                email: email.trim(),
                phone: phone.trim(),
                startDate,
                address: address.trim(),
                notes: notes.trim(),
              }
            : employee
        )
      );
      showToast(`${editingEmployee.id} ma’lumotlari saqlandi.`, 'success');
    } else {
      const maxId = employees.reduce((max, employee) => {
        const number = Number(employee.id.replace(/\D/g, ''));
        return Number.isFinite(number) ? Math.max(max, number) : max;
      }, 0);
      const employee: Employee = {
        id: `EMP-${String(maxId + 1).padStart(2, '0')}`,
        name: name.trim(),
        position: position.trim(),
        department,
        status,
        rating,
        email: email.trim(),
        phone: phone.trim(),
        startDate,
        address: address.trim(),
        notes: notes.trim(),
      };
      setEmployees((current) => [employee, ...current]);
      showToast('Yangi xodim qo‘shildi.', 'success');
    }
    setModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setEmployees((current) => current.filter((employee) => employee.id !== deleteTarget.id));
    showToast(`${deleteTarget.id} o‘chirildi.`, 'warning');
    setDeleteTarget(null);
  };

  const statusBadge = (employeeStatus: EmployeeStatus) => (
    <StatusBadge
      dot
      tone={employeeStatus === 'active' ? 'success' : employeeStatus === 'on_leave' ? 'warning' : 'neutral'}
    >
      {employeeStatus === 'on_leave' ? 'on leave' : employeeStatus}
    </StatusBadge>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold">{copy.title}</h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">{copy.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <div className="tms-card rounded-xl px-4 py-2 text-center">
            <p className="text-[10px] text-[var(--text-secondary)]">Jami</p>
            <p className="font-mono-num text-lg font-extrabold">{employees.length}</p>
          </div>
          <div className="tms-card rounded-xl px-4 py-2 text-center">
            <p className="text-[10px] text-[var(--text-secondary)]">Faol</p>
            <p className="font-mono-num text-lg font-extrabold text-emerald-400">
              {employees.filter((employee) => employee.status === 'active').length}
            </p>
          </div>
        </div>
      </div>

      <div className="tms-card rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={copy.search}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pl-9 pr-4 text-xs focus:border-[var(--accent-bright)] focus:outline-none"
            />
          </div>
          <select
            value={departmentFilter}
            onChange={(event) => setDepartmentFilter(event.target.value)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
          >
            <option value="All">Barcha bo‘limlar</option>
            {DEPARTMENTS.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as 'All' | EmployeeStatus)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
          >
            <option value="All">Barcha holatlar</option>
            <option value="active">Active</option>
            <option value="on_leave">On leave</option>
            <option value="inactive">Inactive</option>
          </select>
          <Button
            onClick={openCreate}
            variant="primary"
            className="ml-auto"
          >
            <Plus className="h-4 w-4" /> Yangi Xodim
          </Button>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {filteredEmployees.map((employee) => (
            <div key={employee.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <button
                type="button"
                onClick={() => setDetailsEmployee(employee)}
                className="flex min-w-0 items-center gap-3 text-left"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)]/10 font-bold text-[var(--accent-bright)]">
                  {employee.name.split(' ').map((namePart) => namePart[0]).join('').slice(0, 2)}
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-sm font-bold">{employee.name}</h2>
                  <p className="truncate text-xs text-[var(--text-secondary)]">
                    {employee.position} • {employee.department}
                  </p>
                </div>
              </button>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 text-xs font-bold text-amber-400">
                  <Award className="h-4 w-4" /> {employee.rating.toFixed(1)}
                </div>
                {statusBadge(employee.status)}
                <button
                  title="Tahrirlash"
                  onClick={() => openEdit(employee)}
                  className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  title="O‘chirish"
                  onClick={() => setDeleteTarget(employee)}
                  className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
          {filteredEmployees.length === 0 && (
            <div className="py-10 text-center text-sm text-[var(--text-secondary)]">Xodimlar topilmadi.</div>
          )}
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form onSubmit={handleSubmit} className="tms-card-strong max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border-subtle)] p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">{editingEmployee ? 'Xodimni tahrirlash' : 'Yangi xodim'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Ism va familiya
                <input required value={name} onChange={(event) => setName(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none" />
              </label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Lavozim
                <input required value={position} onChange={(event) => setPosition(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none" />
              </label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Bo‘lim
                <select value={department} onChange={(event) => setDepartment(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none">
                  {DEPARTMENTS.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Ish holati
                <select value={status} onChange={(event) => setStatus(event.target.value as EmployeeStatus)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none">
                  <option value="active">Active</option><option value="on_leave">On leave</option><option value="inactive">Inactive</option>
                </select>
              </label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Email
                <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none" />
              </label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Telefon
                <input value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none" />
              </label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Ishga kirgan sana
                <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none" />
              </label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Reyting (1–5)
                <input type="number" min="1" max="5" step="0.1" value={rating} onChange={(event) => setRating(Number(event.target.value))} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none" />
              </label>
              <label className="text-xs font-semibold text-[var(--text-secondary)] sm:col-span-2">Manzil
                <input value={address} onChange={(event) => setAddress(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none" />
              </label>
              <label className="text-xs font-semibold text-[var(--text-secondary)] sm:col-span-2">Izoh
                <textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} className="mt-1 w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:outline-none" />
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-bold">Bekor qilish</button>
              <button type="submit" className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white">{editingEmployee ? 'Saqlash' : 'Qo‘shish'}</button>
            </div>
          </form>
        </div>
      )}

      {detailsEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="tms-card-strong w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent-primary)]/10 text-lg font-bold text-[var(--accent-bright)]">
                  {detailsEmployee.name.split(' ').map((namePart) => namePart[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold">{detailsEmployee.name}</h3>
                  <p className="text-xs text-[var(--text-secondary)]">{detailsEmployee.position}</p>
                </div>
              </div>
              <button onClick={() => setDetailsEmployee(null)} className="rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--border-subtle)] p-3"><p className="text-xs text-[var(--text-secondary)]">Bo‘lim</p><p className="mt-1 flex items-center gap-2 font-semibold"><Building2 className="h-4 w-4 text-[var(--accent-bright)]" />{detailsEmployee.department}</p></div>
              <div className="rounded-xl border border-[var(--border-subtle)] p-3"><p className="text-xs text-[var(--text-secondary)]">Lavozim</p><p className="mt-1 flex items-center gap-2 font-semibold"><BriefcaseBusiness className="h-4 w-4 text-[var(--accent-bright)]" />{detailsEmployee.position}</p></div>
              <div className="rounded-xl border border-[var(--border-subtle)] p-3"><p className="text-xs text-[var(--text-secondary)]">Email</p><p className="mt-1 flex items-center gap-2 font-semibold break-all"><Mail className="h-4 w-4 text-[var(--accent-bright)]" />{detailsEmployee.email || '—'}</p></div>
              <div className="rounded-xl border border-[var(--border-subtle)] p-3"><p className="text-xs text-[var(--text-secondary)]">Telefon</p><p className="mt-1 flex items-center gap-2 font-semibold"><Phone className="h-4 w-4 text-[var(--accent-bright)]" />{detailsEmployee.phone || '—'}</p></div>
              <div className="rounded-xl border border-[var(--border-subtle)] p-3"><p className="text-xs text-[var(--text-secondary)]">Ishga kirgan</p><p className="mt-1 font-semibold">{detailsEmployee.startDate}</p></div>
              <div className="rounded-xl border border-[var(--border-subtle)] p-3"><p className="text-xs text-[var(--text-secondary)]">Holat</p><div className="mt-1">{statusBadge(detailsEmployee.status)}</div></div>
              <div className="rounded-xl border border-[var(--border-subtle)] p-3 sm:col-span-2"><p className="text-xs text-[var(--text-secondary)]">Manzil</p><p className="mt-1 flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4 text-[var(--accent-bright)]" />{detailsEmployee.address || '—'}</p></div>
              <div className="rounded-xl border border-[var(--border-subtle)] p-3 sm:col-span-2"><p className="text-xs text-[var(--text-secondary)]">Izoh</p><p className="mt-1 text-[var(--text-secondary)]">{detailsEmployee.notes || 'Izoh mavjud emas.'}</p></div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => { setDetailsEmployee(null); openEdit(detailsEmployee); }} className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-bold">Tahrirlash</button>
              <button onClick={() => setDetailsEmployee(null)} className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white">Yopish</button>
            </div>
          </div>
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        title="Xodimni o‘chirish"
        message={deleteTarget ? `${deleteTarget.name} o‘chirilsinmi? Bu amalni ortga qaytarib bo‘lmaydi.` : ''}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export const api = {
  // Employees
  getEmployees: async (query = '') => {
    const res = await fetch(`/api/employees${query ? `?q=${query}` : ''}`);
    if (!res.ok) throw new Error('Failed to fetch employees');
    return res.json();
  },
  addEmployee: async (data) => {
    const res = await fetch('/api/employees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to add employee');
    return res.json();
  },
  updateEmployee: async (id, data) => {
    const res = await fetch(`/api/employees/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update employee');
    return res.json();
  },
  deleteEmployee: async (id) => {
    const res = await fetch(`/api/employees/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to delete employee');
    }
    return res.json();
  },

  // Departments
  getDepartments: async () => {
    const res = await fetch('/api/departments');
    if (!res.ok) throw new Error('Failed to fetch departments');
    return res.json();
  },
  addDepartment: async (data) => {
    const res = await fetch('/api/departments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to add department');
    return res.json();
  },
  updateDepartment: async (id, data) => {
    const res = await fetch(`/api/departments/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update department');
    return res.json();
  },
  deleteDepartment: async (id) => {
    const res = await fetch(`/api/departments/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to delete department');
    }
    return res.json();
  },
  addPositionToDepartment: async (deptId, posId) => {
    const res = await fetch(`/api/departments/${deptId}/positions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ positionId: posId }),
    });
    if (!res.ok) throw new Error('Failed to add position');
    return res.json();
  },

  // Positions
  getPositions: async () => {
    const res = await fetch('/api/positions');
    if (!res.ok) throw new Error('Failed to fetch positions');
    return res.json();
  },

  // Dashboard
  getDashboardStats: async () => {
    const res = await fetch('/api/dashboard/stats');
    if (!res.ok) throw new Error('Failed to fetch stats');
    return res.json();
  },
  getPayrollTrends: async () => {
    const res = await fetch('/api/dashboard/payroll-trends');
    if (!res.ok) throw new Error('Failed to fetch trends');
    return res.json();
  },
  getDashboardActions: async () => {
    const res = await fetch('/api/dashboard/actions');
    if (!res.ok) throw new Error('Failed to fetch actions');
    return res.json();
  },
  getDepartmentOverview: async () => {
    const res = await fetch('/api/dashboard/department-overview');
    if (!res.ok) throw new Error('Failed to fetch dept overview');
    return res.json();
  },

  // Payroll
  getPayroll: async (empId) => {
    const res = await fetch(`/api/payroll/${empId}`);
    if (!res.ok) throw new Error('Failed to fetch payroll');
    return res.json();
  },
};

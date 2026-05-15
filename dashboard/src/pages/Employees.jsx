import { useState, useEffect } from 'react';
import { Plus, Filter, Edit2, MoreVertical, Trash2, X } from 'lucide-react';
import { api } from '../services/api';
import './Employees.css';
import './Modal.css';

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [currentEmp, setCurrentEmp] = useState({ name: '', departmentId: '', positionId: '', status: 'ACTIVE' });
  
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);

  useEffect(() => {
    fetchData();
    fetchOptions();
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchData();
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await api.getEmployees(query);
      setEmployees(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchOptions = async () => {
    try {
      const [depts, pos] = await Promise.all([
        api.getDepartments(),
        api.getPositions()
      ]);
      setDepartments(depts);
      setPositions(pos);
    } catch (err) {
      console.error(err);
    }
  };

  const openAddModal = () => {
    setModalMode('add');
    setCurrentEmp({ name: '', departmentId: '', positionId: '', status: 'ACTIVE' });
    setIsModalOpen(true);
  };

  const openEditModal = (emp) => {
    setModalMode('edit');
    // We need to map string dept/pos back to IDs or just edit name/status for simplicity.
    // The API `getEmployee` might be better, or we can find IDs from our options list.
    const deptId = departments.find(d => d.name === emp.department)?.rawId || '';
    // Positions in our mock fetch are simple list.
    const posId = positions.find(p => p.title === emp.position)?.id || '';
    
    setCurrentEmp({ ...emp, departmentId: deptId, positionId: posId });
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    try {
      if (modalMode === 'add') {
        await api.addEmployee(currentEmp);
      } else {
        await api.updateEmployee(currentEmp.rawId, currentEmp);
      }
      setIsModalOpen(false);
      fetchData(); // Refresh table
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (rawId) => {
    if (!window.confirm('Are you sure you want to delete this employee?')) return;
    try {
      await api.deleteEmployee(rawId);
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="page-container">
      <div className="flex-between dashboard-header">
        <div>
          <h1 className="h1">Employee Directory</h1>
          <p className="text-muted">Manage and view all active and inactive personnel records.</p>
        </div>
        <div className="flex-start">
          <input 
            type="text" 
            placeholder="Search employees..." 
            className="form-input" 
            style={{ width: '250px' }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="btn btn-primary" style={{ backgroundColor: 'black' }} onClick={openAddModal}>
            <Plus size={16} /> Add Employee
          </button>
        </div>
      </div>

      <div className="employee-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Employee Name</th>
              <th>ID</th>
              <th>Department</th>
              <th>Position</th>
              <th>Status</th>
              <th>Join Date</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="7" style={{ textAlign: 'center' }}>Loading...</td></tr>
            ) : employees.length === 0 ? (
              <tr><td colSpan="7" style={{ textAlign: 'center' }}>No employees found.</td></tr>
            ) : employees.map((emp, idx) => (
              <tr key={idx}>
                <td>
                  <div className="employee-info-cell">
                    <div className="employee-avatar">
                      {emp.initials}
                    </div>
                    <span className="employee-name">{emp.name}</span>
                  </div>
                </td>
                <td style={{ color: 'var(--text-secondary)' }}>{emp.id}</td>
                <td>{emp.department}</td>
                <td>{emp.position}</td>
                <td>
                  <span className={`status-badge ${emp.status === 'ACTIVE' ? 'status-on-budget' : 'status-review'}`}>
                    {emp.status}
                  </span>
                </td>
                <td style={{ color: 'var(--text-secondary)' }}>{emp.joinDate}</td>
                <td>
                  <div className="flex-start" style={{ justifyContent: 'flex-end' }}>
                    <button className="action-btn" onClick={() => openEditModal(emp)} title="Edit"><Edit2 size={14} /></button>
                    <button className="action-btn" onClick={() => handleDelete(emp.rawId)} title="Delete"><Trash2 size={14} color="var(--danger)" /></button>
                    <a href={`/payroll/${emp.rawId}`} className="action-btn" title="View Payroll"><MoreVertical size={14} /></a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        <div className="pagination-footer">
          <div className="pagination-info">Showing {employees.length} entries</div>
          <div className="pagination-controls">
            <button className="page-btn">&lt;</button>
            <button className="page-btn active">1</button>
            <button className="page-btn">&gt;</button>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">{modalMode === 'add' ? 'Add Employee' : 'Edit Employee'}</h3>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}><X size={20} /></button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={currentEmp.name}
                  onChange={e => setCurrentEmp({...currentEmp, name: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Department</label>
                <select 
                  className="form-select"
                  value={currentEmp.departmentId}
                  onChange={e => setCurrentEmp({...currentEmp, departmentId: e.target.value})}
                >
                  <option value="">Select Department</option>
                  {departments.map(d => <option key={d.rawId} value={d.rawId}>{d.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Position</label>
                <select 
                  className="form-select"
                  value={currentEmp.positionId}
                  onChange={e => setCurrentEmp({...currentEmp, positionId: e.target.value})}
                >
                  <option value="">Select Position</option>
                  {positions.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select 
                  className="form-select"
                  value={currentEmp.status}
                  onChange={e => setCurrentEmp({...currentEmp, status: e.target.value})}
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="ON LEAVE">ON LEAVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setIsModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

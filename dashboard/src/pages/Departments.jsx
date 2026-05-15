import { useState, useEffect } from 'react';
import { Plus, Users, Code, Landmark, Settings, PieChart, X } from 'lucide-react';
import { api } from '../services/api';
import './Departments.css';
import './Modal.css';

const ICON_MAP = {
  'code': Code,
  'people': Users,
  'finance': Landmark,
  'settings': Settings,
  'chart': PieChart
};

export default function Departments() {
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [newDeptName, setNewDeptName] = useState('');

  const [isPosModalOpen, setIsPosModalOpen] = useState(false);
  const [selectedDeptId, setSelectedDeptId] = useState(null);
  const [newPosId, setNewPosId] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [depts, pos] = await Promise.all([
        api.getDepartments(),
        api.getPositions()
      ]);
      setDepartments(depts);
      setPositions(pos);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDepartment = async () => {
    try {
      await api.addDepartment({ name: newDeptName });
      setIsDeptModalOpen(false);
      setNewDeptName('');
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddPosition = async () => {
    try {
      await api.addPositionToDepartment(selectedDeptId, newPosId);
      setIsPosModalOpen(false);
      setNewPosId('');
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  const openPosModal = (deptId) => {
    setSelectedDeptId(deptId);
    setNewPosId('');
    setIsPosModalOpen(true);
  };

  return (
    <div className="page-container">
      <div className="flex-between dashboard-header">
        <div>
          <h1 className="h1">Organization Structure</h1>
          <p className="text-muted">Manage departments, roles, and reporting hierarchies.</p>
        </div>
        <button className="btn btn-primary" style={{ backgroundColor: 'black' }} onClick={() => setIsDeptModalOpen(true)}>
          <Plus size={16} /> New Department
        </button>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="dept-grid">
          {departments.map((dept, idx) => {
            const IconComponent = ICON_MAP[dept.icon] || Users;
            return (
              <div key={idx} className="dept-card">
                <div className="dept-header">
                  <div className="dept-title-area">
                    <div className="dept-icon">
                      <IconComponent size={20} />
                    </div>
                    <div>
                      <h3 className="dept-title">
                        {dept.name} <span className="dept-id">{dept.id}</span>
                      </h3>
                      <div className="dept-stats">
                        <span className="dept-stat-item"><Users size={12} /> {dept.employees} Employees</span>
                        <span className="dept-stat-item"> {dept.budget} Budget</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="roles-list">
                  {dept.positions.map((role, rIdx) => (
                    <div key={rIdx} className="role-item">
                      <span className="role-name">{role.title}</span>
                      <div className="role-count">
                        {role.open && <span className="role-open">OPEN</span>}
                        {role.hc}
                      </div>
                    </div>
                  ))}
                </div>

                <button className="add-position-btn" onClick={() => openPosModal(dept.rawId)}>
                  <Plus size={14} /> Add Position
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Department Modal */}
      {isDeptModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">New Department</h3>
              <button className="modal-close" onClick={() => setIsDeptModalOpen(false)}><X size={20} /></button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Department Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={newDeptName}
                  onChange={e => setNewDeptName(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setIsDeptModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAddDepartment}>Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Position Modal */}
      {isPosModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Add Position to Department</h3>
              <button className="modal-close" onClick={() => setIsPosModalOpen(false)}><X size={20} /></button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Select Position</label>
                <select 
                  className="form-select"
                  value={newPosId}
                  onChange={e => setNewPosId(e.target.value)}
                >
                  <option value="">-- Choose Position --</option>
                  {positions.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setIsPosModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAddPosition}>Add</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

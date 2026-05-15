import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Calendar, Umbrella, UserX, CheckCircle2, Download, Building, Edit2, Play, MoreVertical } from 'lucide-react';
import { api } from '../services/api';
import './Payroll.css';

export default function Payroll() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // Use ID from URL or default to 1 (first employee) if none provided
        const empId = id || 1;
        const result = await api.getPayroll(empId);
        setData(result);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  if (loading) return <div className="page-container">Loading payroll data...</div>;
  if (!data) return <div className="page-container">No payroll data found.</div>;

  return (
    <div className="page-container">
      <div className="flex-between dashboard-header">
        <div>
          <h1 className="h1">{data.employee.name}</h1>
          <div className="payroll-header-info">
            <span className="emp-badge">{data.employee.id}</span>
            <span className="emp-details">{data.employee.title} • {data.employee.dept}</span>
          </div>
        </div>
        <div className="flex-start">
          <button className="btn btn-outline">
            <Edit2 size={16} /> Manual Adjustments
          </button>
          <button className="btn btn-primary" style={{ backgroundColor: 'black' }}>
            <Play size={16} /> Run Payroll
          </button>
        </div>
      </div>

      <div className="payroll-summary-grid">
        <div className="stats-column">
          <div className="payroll-stat-card">
            <div className="stat-left">
              <div className="stat-icon blue"><Calendar size={18} /></div>
              <div>
                <div className="stat-label">Work Days</div>
                <div className="stat-value">{data.attendance.workDays}</div>
              </div>
            </div>
            <div className="stat-right">
              <span className="stat-badge gray">{data.attendance.period}</span>
            </div>
          </div>
          
          <div className="payroll-stat-card">
            <div className="stat-left">
              <div className="stat-icon green"><Umbrella size={18} /></div>
              <div>
                <div className="stat-label">Leave Days</div>
                <div className="stat-value">{data.attendance.leaveDays}</div>
              </div>
            </div>
            <div className="stat-right">
              <span className="stat-badge green">{data.attendance.leaveStatus}</span>
            </div>
          </div>

          <div className="payroll-stat-card">
            <div className="stat-left">
              <div className="stat-icon red"><UserX size={18} /></div>
              <div>
                <div className="stat-label">Absent Days</div>
                <div className="stat-value">{data.attendance.absentDays}</div>
              </div>
            </div>
            <div className="stat-right">
              <span className="stat-badge transparent">{data.attendance.absentStatus}</span>
            </div>
          </div>
        </div>

        <div className="salary-card">
          <div className="deposit-info">
            <Building size={14} /> Direct Deposit: {data.currentPeriod.directDeposit}
          </div>
          
          <div>
            <h3 className="salary-title">Current Period Net Salary</h3>
            <div>
              <span className="salary-amount">{data.currentPeriod.netSalary}</span>
              <span className="salary-currency">USD</span>
            </div>
            <div className="salary-info">
              <CheckCircle2 size={12} color="var(--success)" /> Calculation for {data.currentPeriod.month}
            </div>
          </div>

          <div className="salary-breakdown">
            <div className="breakdown-item">
              <h4><span className="dot gray"></span> Base Salary</h4>
              <p>{data.currentPeriod.baseSalary}</p>
            </div>
            <div className="breakdown-item">
              <h4><span className="dot blue"></span> Bonus & Allowances</h4>
              <p>{data.currentPeriod.bonusAllowances}</p>
            </div>
            <div className="breakdown-item">
              <h4><span className="dot red"></span> Taxes & Deductions</h4>
              <p className="red">{data.currentPeriod.taxesDeductions}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="history-card">
        <div className="history-header">
          <h3 className="history-title">Salary History</h3>
          <a href="#" className="download-link">Download YTD Report <Download size={14} /></a>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Pay Period</th>
              <th style={{ textAlign: 'right' }}>Base Salary</th>
              <th style={{ textAlign: 'right' }}>Bonus</th>
              <th style={{ textAlign: 'right' }}>Deductions</th>
              <th style={{ textAlign: 'right' }}>Net Salary</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {data.salaryHistory.map((row, idx) => (
              <tr key={idx}>
                <td style={{ fontWeight: 500 }}>{row.period}</td>
                <td style={{ textAlign: 'right' }}>{row.base}</td>
                <td style={{ textAlign: 'right' }}>{row.bonus}</td>
                <td style={{ textAlign: 'right', color: 'var(--danger)' }}>{row.deductions}</td>
                <td style={{ textAlign: 'right', fontWeight: 600 }}>{row.net}</td>
                <td>
                  <span className={`status-badge ${row.status === 'PAID' ? 'status-on-budget' : 'status-review'}`}>
                    {row.status}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button className="action-btn"><MoreVertical size={16} /></button>
                </td>
              </tr>
            ))}
            {data.salaryHistory.length === 0 && (
              <tr><td colSpan="7" style={{ textAlign: 'center' }}>No history available.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

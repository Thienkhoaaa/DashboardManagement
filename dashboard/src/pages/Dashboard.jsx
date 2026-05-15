import { useState, useEffect } from 'react';
import { Users, Banknote, CalendarX, BarChart3, Download, Play, AlertTriangle, Clock, FileWarning } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { api } from '../services/api';
import './Dashboard.css';

const ICON_MAP = {
  'Total Headcount': Users,
  'Payroll Processing': Banknote,
  'Leave Balance': CalendarX,
  'YTD DIVIDENDS': BarChart3 // Added fallback mapping
};

const ALERT_ICON_MAP = {
  'warning': AlertTriangle,
  'info': Clock,
  'error': FileWarning
};

export default function Dashboard() {
  const [stats, setStats] = useState([]);
  const [trends, setTrends] = useState([]);
  const [actions, setActions] = useState([]);
  const [deptOverview, setDeptOverview] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [st, tr, ac, dOverview] = await Promise.all([
          api.getDashboardStats(),
          api.getPayrollTrends(),
          api.getDashboardActions(),
          api.getDepartmentOverview()
        ]);
        
        setStats(st);
        setTrends(tr);
        setActions(ac);
        setDeptOverview(dOverview);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <div className="page-container">
      <div className="flex-between dashboard-header">
        <div>
          <h1 className="h1">Dashboard Overview</h1>
          <p className="text-muted">Unified data view for HR, payroll, and attendance metrics.</p>
        </div>
        <div className="flex-start">
          <button className="btn btn-outline">
            <Download size={16} /> Export Report
          </button>
          <button className="btn btn-primary" style={{ backgroundColor: 'black' }}>
            <Play size={16} /> Run Payroll
          </button>
        </div>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <>
          <div className="kpi-grid">
            {stats.map((stat, idx) => {
              const Icon = ICON_MAP[stat.title] || BarChart3;
              let badgeColor = 'badge-info';
              let iconColor = 'var(--info)';
              if (stat.trend === 'up') { badgeColor = 'badge-success'; iconColor = 'var(--success)'; }
              else if (stat.trend === 'down') { badgeColor = 'badge-danger'; iconColor = 'var(--danger)'; }
              
              return (
                <div key={idx} className="kpi-card">
                  <div className="kpi-header">
                    <span className="kpi-title">{stat.title}</span>
                    <Icon size={18} color={iconColor} />
                  </div>
                  <div className="kpi-value-row">
                    <span className="kpi-value">{stat.value}</span>
                    <span className={`badge ${badgeColor}`}>{stat.change}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="dashboard-grid">
            <div className="card chart-card">
              <div className="chart-header">
                <h3 className="chart-title">Payroll & Attendance Trends</h3>
                <button className="btn btn-outline" style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}>
                  YTD
                </button>
              </div>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trends} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} tickFormatter={(value) => `$${value/1000}k`} />
                    <Tooltip />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                    <Line type="monotone" dataKey="Payroll" stroke="var(--info)" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Total Payroll" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <div className="chart-header">
                <h3 className="chart-title flex-start">
                  Action Required
                  <span className="badge badge-danger">{actions.length} New</span>
                </h3>
              </div>
              <div className="alerts-list">
                {actions.map((action, idx) => {
                  const AlertIcon = ALERT_ICON_MAP[action.type] || Clock;
                  return (
                    <div key={idx} className={`alert-item alert-${action.type}`}>
                      <div className="alert-title"><AlertIcon size={14} /> {action.title}</div>
                      <p className="alert-desc">{action.detail}</p>
                      {action.link && <a href="#" className="alert-link">{action.link}</a>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="dashboard-grid" style={{ gridTemplateColumns: '2fr 1fr' }}>
            <div className="card">
              <div className="chart-header">
                <h3 className="chart-title">Department Overview</h3>
                <a href="#" style={{ fontSize: '0.75rem', color: 'var(--info)', textDecoration: 'none' }}>View All</a>
              </div>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Department</th>
                    <th>Headcount</th>
                    <th>Avg Salary</th>
                    <th style={{ textAlign: 'right' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {deptOverview.map((dept, idx) => (
                    <tr key={idx}>
                      <td>{dept.name}</td>
                      <td>{dept.headcount}</td>
                      <td>{dept.avgSalary}</td>
                      <td style={{ textAlign: 'right' }}>
                        <span className={`status-badge ${dept.status === 'ON BUDGET' ? 'status-on-budget' : 'status-review'}`}>
                          {dept.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Dividend component is hardcoded for visual appeal since we don't have a specific GET /api/dividends in api.js yet, but we could add it. */}
            <div className="card">
              <h3 className="chart-title" style={{ marginBottom: '1rem' }}>Dividend Distribution</h3>
              <div className="dividend-chart-area">
                <div className="dividend-box">
                  <span style={{ fontSize: '0.75rem', opacity: 0.9 }}>Total</span>
                  <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>$850K</span>
                </div>
                <div className="dividend-legend">
                  <div className="legend-item">
                    <div className="flex-start">
                      <span className="legend-color" style={{ backgroundColor: 'var(--info)' }}></span>
                      <span>Common Stock</span>
                    </div>
                    <span style={{ fontWeight: 600 }}>65% <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>( $552K)</span></span>
                  </div>
                  <div className="legend-item">
                    <div className="flex-start">
                      <span className="legend-color" style={{ backgroundColor: 'var(--success)' }}></span>
                      <span>Preferred Stock</span>
                    </div>
                    <span style={{ fontWeight: 600 }}>35% <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>( $298K)</span></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
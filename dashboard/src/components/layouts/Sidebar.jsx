import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, CreditCard, Building2 } from 'lucide-react';
import './layout.css';

export default function Sidebar() {
  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Employees', path: '/employees', icon: Users },
    { name: 'Payroll & Attendance', path: '/payroll', icon: CreditCard },
    { name: 'Departments', path: '/departments', icon: Building2 },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h1 className="sidebar-logo">
          <div className="sidebar-logo-icon">P</div>
          PaySync
        </h1>
        <p className="sidebar-subtitle">Enterprise</p>
        <p className="sidebar-section-title">Admin Portal</p>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                isActive ? "sidebar-link active" : "sidebar-link"
              }
            >
              <Icon size={18} />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="user-avatar">JD</div>
        <div className="user-info">
          <p>Jane Doe</p>
          <span>System Admin</span>
        </div>
      </div>
    </div>
  );
}
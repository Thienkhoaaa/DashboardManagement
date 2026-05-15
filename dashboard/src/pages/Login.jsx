import { Shield, Users, CreditCard, User, Lock, Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Login.css';

export default function Login() {
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    navigate('/dashboard');
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-title">Welcome back</h2>
        <p className="login-subtitle">
          Please select your access tier and enter your credentials.
        </p>

        <div style={{ marginBottom: '1.25rem' }}>
          <label className="portal-label">Access Portal</label>
          <div className="portal-grid">
            <button className="portal-btn active">
              <Shield size={16} />
              <span className="portal-btn-text">Admin</span>
            </button>
            <button className="portal-btn">
              <Users size={16} />
              <span className="portal-btn-text">HR Mgr</span>
            </button>
            <button className="portal-btn">
              <CreditCard size={16} />
              <span className="portal-btn-text">Payroll</span>
            </button>
            <button className="portal-btn">
              <User size={16} />
              <span className="portal-btn-text">Employee</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">Work Email</label>
            <div className="input-wrapper">
              <Mail className="input-icon" size={16} />
              <input
                type="email"
                placeholder="name@company.com"
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <div className="form-label-row">
              <label>Password</label>
              <a href="#">Forgot password?</a>
            </div>
            <div className="input-wrapper">
              <Lock className="input-icon" size={16} />
              <input
                type="password"
                placeholder="••••••••"
                className="form-input"
              />
            </div>
          </div>

          <button type="submit" className="login-btn">
            Secure Sign In →
          </button>
        </form>

        <div className="login-footer">
          <Shield size={12} /> Protected by 256-bit enterprise encryption
        </div>
      </div>
    </div>
  );
}
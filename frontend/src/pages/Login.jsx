import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { showToast } from '../components/Toast';

const Login = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  if (user) { navigate('/'); return null; }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      showToast('Welcome back! 👋', 'success');
      navigate('/');
    } catch (err) {
      showToast(err.response?.data?.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '40px 20px',
      background: 'linear-gradient(135deg, var(--bg) 0%, var(--bg2) 100%)',
    }}>
      <div className="card fade-up" style={{ width: '100%', maxWidth: 440, padding: '48px 40px' }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28, margin: '0 auto 16px',
            boxShadow: '0 8px 24px rgba(255,107,53,0.3)',
          }}>🍳</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, marginBottom: 6 }}>
            Welcome Back!
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Log in to your CookBook account</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
              type="email" className="form-input" placeholder="chef@example.com" required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
              type="password" className="form-input" placeholder="Your password" required />
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 16, padding: '14px', marginTop: 8 }}>
            {loading ? '⏳ Logging in...' : '🚀 Log In'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 24, color: 'var(--text-muted)', fontSize: 14 }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Sign up free</Link>
        </div>

        {/* Demo hint */}
        <div style={{ marginTop: 24, padding: '12px 16px', background: 'rgba(255,107,53,0.06)', borderRadius: 10, fontSize: 13, color: 'var(--text-muted)', textAlign: 'center' }}>
          💡 Create an account to get started or use the demo credentials if seeded.
        </div>
      </div>
    </div>
  );
};

export default Login;

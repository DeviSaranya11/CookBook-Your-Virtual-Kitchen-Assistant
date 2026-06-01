import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { showToast } from '../components/Toast';

const Register = () => {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);

  if (user) { navigate('/'); return null; }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { showToast('Passwords do not match', 'error'); return; }
    if (form.password.length < 6) { showToast('Password must be at least 6 characters', 'error'); return; }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      showToast('Welcome to CookBook! 🎉', 'success');
      navigate('/');
    } catch (err) {
      showToast(err.response?.data?.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const perks = ['🔍 Search 500+ recipes', '❤️ Save your favorites', '✨ Create custom recipes', '🌍 Explore global cuisines'];

  return (
    <div style={{
      minHeight: '80vh', display: 'flex', alignItems: 'center',
      padding: '40px 5%',
      background: 'linear-gradient(135deg, var(--bg) 0%, var(--bg2) 100%)',
    }}>
      <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, width: '100%', alignItems: 'center' }}>
        {/* Left: Perks */}
        <div className="fade-up">
          <div style={{
            width: 56, height: 56, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 26, marginBottom: 20,
            boxShadow: '0 8px 24px rgba(255,107,53,0.3)',
          }}>🍳</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px,3.5vw,40px)', fontWeight: 800, marginBottom: 12, lineHeight: 1.2 }}>
            Join the <span style={{ color: 'var(--primary)' }}>CookBook</span> Community
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 16, marginBottom: 32, lineHeight: 1.7 }}>
            Thousands of home chefs sharing recipes, tips, and culinary inspiration.
          </p>
          {perks.map((p, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(255,107,53,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{p.split(' ')[0]}</div>
              <span style={{ fontSize: 15, fontWeight: 500 }}>{p.substring(2)}</span>
            </div>
          ))}
        </div>

        {/* Right: Form */}
        <div className="card fade-up" style={{ padding: '40px 36px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, marginBottom: 24 }}>Create Account</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                className="form-input" placeholder="Gordon Ramsay" required />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                type="email" className="form-input" placeholder="chef@kitchen.com" required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                type="password" className="form-input" placeholder="Min. 6 characters" required />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })}
                type="password" className="form-input" placeholder="Repeat password" required />
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: 15, padding: '14px', marginTop: 4 }}>
              {loading ? '⏳ Creating account...' : '🚀 Create Account'}
            </button>
          </form>
          <div style={{ textAlign: 'center', marginTop: 20, color: 'var(--text-muted)', fontSize: 14 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Log in</Link>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 640px) {
          div[style*="grid-template-columns: 1fr 1fr"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};

export default Register;

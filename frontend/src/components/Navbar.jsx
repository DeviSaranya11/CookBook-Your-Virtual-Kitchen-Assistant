import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [location]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 1000,
      background: scrolled ? (theme === 'light' ? 'rgba(255,248,245,0.95)' : 'rgba(15,23,42,0.95)') : 'transparent',
      backdropFilter: scrolled ? 'blur(20px)' : 'none',
      borderBottom: scrolled ? '1px solid var(--border)' : 'none',
      transition: 'all 0.3s ease',
      padding: '0 5%',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 72 }}>
        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 42, height: 42, borderRadius: '50%',
            background: 'linear-gradient(135deg, #FF6B35, #FF8C5A)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 20, boxShadow: '0 4px 12px rgba(255,107,53,0.35)',
          }}>🍳</div>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: 'var(--dark)' }}>
            Cook<span style={{ color: 'var(--primary)' }}>Book</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} className="desktop-nav">
          {[
            { to: '/', label: '🏠 Home' },
            { to: '/recipes', label: '🍽️ Recipes' },
            { to: '/create', label: '✨ Create' },
            ...(user ? [
              { to: '/favorites', label: '❤️ Favorites' },
              { to: '/my-recipes', label: '📖 My Recipes' },
            ] : []),
          ].map(item => (
            <Link key={item.to} to={item.to} style={{
              textDecoration: 'none',
              padding: '8px 16px',
              borderRadius: 50,
              fontWeight: 500,
              fontSize: 14,
              color: location.pathname === item.to ? 'var(--primary)' : 'var(--text)',
              background: location.pathname === item.to ? 'rgba(255,107,53,0.1)' : 'transparent',
              transition: 'all 0.2s',
            }}>{item.label}</Link>
          ))}

          {/* Theme Toggle */}
          <button 
            onClick={toggleTheme}
            style={{
              background: 'var(--bg2)',
              border: 'none',
              borderRadius: '50%',
              width: 40,
              height: 40,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
              marginLeft: 12,
              color: 'var(--text)',
              transition: 'var(--transition)'
            }}
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginLeft: 8 }}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--secondary), var(--secondary-light))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontWeight: 700, fontSize: 14,
              }}>{user.name?.[0]?.toUpperCase()}</div>
              <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '8px 18px', fontSize: 13 }}>
                Logout
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8, marginLeft: 8 }}>
              <Link to="/login" className="btn btn-ghost" style={{ fontSize: 14 }}>Login</Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '10px 20px', fontSize: 14 }}>Sign Up</Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button onClick={() => setMenuOpen(!menuOpen)} style={{
          display: 'none', background: 'none', border: 'none', cursor: 'pointer',
          fontSize: 22, color: 'var(--text)',
        }} className="hamburger">
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div style={{
          background: 'var(--card-bg)', padding: 20, borderTop: '1px solid var(--border)',
          display: 'flex', flexDirection: 'column', gap: 8,
          boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
        }}>
          {[
            { to: '/', label: '🏠 Home' },
            { to: '/recipes', label: '🍽️ Recipes' },
            { to: '/create', label: '✨ Create Recipe' },
            ...(user ? [
              { to: '/favorites', label: '❤️ Favorites' },
              { to: '/my-recipes', label: '📖 My Recipes' },
            ] : []),
          ].map(item => (
            <Link key={item.to} to={item.to} style={{
              textDecoration: 'none', padding: '12px 16px', borderRadius: 10,
              fontWeight: 500, color: 'var(--text)', background: 'var(--bg)',
            }}>{item.label}</Link>
          ))}

          {/* Mobile Theme Toggle */}
          <button 
            onClick={toggleTheme}
            style={{
              textDecoration: 'none', padding: '12px 16px', borderRadius: 10,
              fontWeight: 500, color: 'var(--text)', background: 'var(--bg)',
              border: 'none', display: 'flex', alignItems: 'center', gap: 10,
              cursor: 'pointer'
            }}
          >
            {theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
          </button>

          {user ? (
            <button onClick={handleLogout} className="btn btn-danger" style={{ marginTop: 8 }}>Logout</button>
          ) : (
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <Link to="/login" className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Login</Link>
              <Link to="/register" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Sign Up</Link>
            </div>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .hamburger { display: flex !important; }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;

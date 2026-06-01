import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => (
  <footer style={{
    background: 'var(--dark)',
    color: 'white',
    padding: '60px 5% 30px',
    marginTop: 80,
  }}>
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 40, marginBottom: 40 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              background: 'linear-gradient(135deg, #FF6B35, #FF8C5A)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
            }}>🍳</div>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>
              Cook<span style={{ color: 'var(--primary)' }}>Book</span>
            </span>
          </div>
          <p style={{ color: '#9CA3AF', lineHeight: 1.7, fontSize: 14 }}>
            Your virtual kitchen assistant — discover, create and share recipes with the world.
          </p>
        </div>

        <div>
          <h4 style={{ marginBottom: 16, fontFamily: 'var(--font-display)', fontSize: 16 }}>Explore</h4>
          {[['/', 'Home'], ['/recipes', 'All Recipes'], ['/create', 'Create Recipe']].map(([to, label]) => (
            <Link key={to} to={to} style={{ display: 'block', color: '#9CA3AF', textDecoration: 'none', marginBottom: 8, fontSize: 14, transition: 'color 0.2s' }}
              onMouseEnter={e => e.target.style.color = 'var(--primary)'}
              onMouseLeave={e => e.target.style.color = '#9CA3AF'}
            >{label}</Link>
          ))}
        </div>

        <div>
          <h4 style={{ marginBottom: 16, fontFamily: 'var(--font-display)', fontSize: 16 }}>Cuisines</h4>
          {['Italian', 'Indian', 'Chinese', 'Mexican', 'Japanese'].map(c => (
            <Link key={c} to={`/recipes?cuisine=${c}`} style={{ display: 'block', color: '#9CA3AF', textDecoration: 'none', marginBottom: 8, fontSize: 14, transition: 'color 0.2s' }}
              onMouseEnter={e => e.target.style.color = 'var(--primary)'}
              onMouseLeave={e => e.target.style.color = '#9CA3AF'}
            >{c}</Link>
          ))}
        </div>

        <div>
          <h4 style={{ marginBottom: 16, fontFamily: 'var(--font-display)', fontSize: 16 }}>Quick Stats</h4>
          {[['🍽️', '500+', 'Recipes'], ['👨‍🍳', '200+', 'Chefs'], ['🌍', '20+', 'Cuisines'], ['⭐', '4.8', 'Avg Rating']].map(([icon, val, label]) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span style={{ fontSize: 18 }}>{icon}</span>
              <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{val}</span>
              <span style={{ color: '#9CA3AF', fontSize: 13 }}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 24, textAlign: 'center', color: '#6B7280', fontSize: 13 }}>
        © {new Date().getFullYear()} CookBook — Your Virtual Kitchen Assistant. Built with ❤️ using MERN Stack.
      </div>
    </div>
  </footer>
);

export default Footer;

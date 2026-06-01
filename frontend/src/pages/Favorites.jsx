// Favorites.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import RecipeCard from '../components/RecipeCard';
import { useAuth } from '../context/AuthContext';
import { showToast } from '../components/Toast';

const Favorites = () => {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState({});

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    axios.get('/api/favorites')
      .then(res => {
        setRecipes(res.data || []);
        const fMap = {};
        (res.data || []).forEach(r => { fMap[r._id] = true; });
        setFavorites(fMap);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const handleFavorite = async (id) => {
    try {
      await axios.post(`/api/favorites/toggle/${id}`);
      setRecipes(r => r.filter(x => x._id !== id));
      showToast('Removed from favorites', 'default');
    } catch { showToast('Error', 'error'); }
  };

  if (!user) return (
    <div style={{ textAlign: 'center', padding: '120px 20px' }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>🔐</div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, marginBottom: 16 }}>Login to see favorites</h2>
      <Link to="/login" className="btn btn-primary">Login</Link>
    </div>
  );

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 5%' }}>
      <div className="fade-up" style={{ marginBottom: 40 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px,4vw,42px)', fontWeight: 800, marginBottom: 8 }}>
          ❤️ My <span style={{ color: 'var(--primary)' }}>Favorites</span>
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>{recipes.length} saved recipes</p>
      </div>
      {loading ? <div className="spinner" /> :
        recipes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 20px' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>🤍</div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 12 }}>No favorites yet</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Explore recipes and save your favorites!</p>
            <Link to="/recipes" className="btn btn-primary">Explore Recipes</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 24 }}>
            {recipes.map(r => <RecipeCard key={r._id} recipe={r} onFavorite={handleFavorite} isFavorited={!!favorites[r._id]} />)}
          </div>
        )
      }
    </div>
  );
};

export { Favorites };
export default Favorites;

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import RecipeCard from '../components/RecipeCard';
import { useAuth } from '../context/AuthContext';
import { showToast } from '../components/Toast';

const MyRecipes = () => {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    axios.get('/api/recipes/user/mine')
      .then(res => setRecipes(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this recipe?')) return;
    try {
      await axios.delete(`/api/recipes/${id}`);
      setRecipes(r => r.filter(x => x._id !== id));
      showToast('Recipe deleted', 'success');
    } catch { showToast('Error deleting', 'error'); }
  };

  if (!user) return (
    <div style={{ textAlign: 'center', padding: '120px 20px' }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>🔐</div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, marginBottom: 16 }}>Login to view your recipes</h2>
      <Link to="/login" className="btn btn-primary">Login</Link>
    </div>
  );

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 5%' }}>
      <div className="fade-up" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px,4vw,42px)', fontWeight: 800, marginBottom: 8 }}>
            📖 My <span style={{ color: 'var(--primary)' }}>Recipes</span>
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>{recipes.length} recipes created</p>
        </div>
        <Link to="/create" className="btn btn-primary">✨ Create New</Link>
      </div>

      {loading ? <div className="spinner" /> :
        recipes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 20px' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>📝</div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 12 }}>No recipes yet</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Share your first recipe with the world!</p>
            <Link to="/create" className="btn btn-primary">Create Recipe ✨</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 24 }}>
            {recipes.map(r => <RecipeCard key={r._id} recipe={r} showActions onDelete={handleDelete} />)}
          </div>
        )
      }
    </div>
  );
};

export default MyRecipes;

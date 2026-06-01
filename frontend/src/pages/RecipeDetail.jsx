import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { showToast } from '../components/Toast';
import RecipeCard from '../components/RecipeCard';

const FOOD_IMAGES = [
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80',
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80',
  'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800&q=80',
  'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=800&q=80',
  'https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=800&q=80',
];

const RecipeDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favorited, setFavorited] = useState(false);
  const [similar, setSimilar] = useState([]);
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [completedSteps, setCompletedSteps] = useState({});

  useEffect(() => {
    setLoading(true);
    axios.get(`/api/recipes/${id}`)
      .then(res => {
        setRecipe(res.data);
        if (user) {
          axios.get(`/api/favorites/check/${id}`)
            .then(r => setFavorited(r.data.favorited))
            .catch(() => {});
        }
        return axios.get(`/api/recipes/recommend/similar?cuisine=${res.data.cuisine}&exclude=${id}`);
      })
      .then(res => setSimilar(res.data || []))
      .catch(() => navigate('/recipes'))
      .finally(() => setLoading(false));
  }, [id, user, navigate]);

  const handleFavorite = async () => {
    if (!user) { showToast('Please login to favorite recipes', 'error'); return; }
    try {
      const res = await axios.post(`/api/favorites/toggle/${id}`);
      setFavorited(res.data.favorited);
      showToast(res.data.favorited ? '❤️ Added to favorites!' : 'Removed from favorites', res.data.favorited ? 'success' : 'default');
    } catch { showToast('Error', 'error'); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this recipe?')) return;
    try {
      await axios.delete(`/api/recipes/${id}`);
      showToast('Recipe deleted', 'success');
      navigate('/my-recipes');
    } catch { showToast('Error deleting', 'error'); }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>;
  if (!recipe) return null;

  const imgUrl = recipe.image || FOOD_IMAGES[parseInt(id?.slice(-1) || '0', 16) % FOOD_IMAGES.length];
  const isOwner = user && recipe.createdBy?._id === user.id;

  return (
    <div>
      {/* Hero Image */}
      <div style={{ position: 'relative', height: 420, overflow: 'hidden' }}>
        <img src={imgUrl} alt={recipe.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={e => { e.target.src = FOOD_IMAGES[0]; }} />
        <div style={{ position: 'absolute', inset: 0, background: 'var(--hero-overlay)' }} />
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '40px 5%', color: 'var(--text-inverted)' }}>
          <div style={{ maxWidth: 1000, margin: '0 auto' }}>
            <div style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
              <span className="badge" style={{ background: 'var(--primary)', color: 'var(--text-inverted)' }}>{recipe.cuisine}</span>
              <span className="badge" style={{ background: 'var(--bg-muted)', color: 'var(--text-inverted)' }}>{recipe.category}</span>
              <span className="badge" style={{ background: 'var(--bg-muted)', color: 'var(--text-inverted)' }}>{recipe.difficulty}</span>
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px,4vw,50px)', fontWeight: 800, marginBottom: 10, lineHeight: 1.2 }}>
              {recipe.title}
            </h1>
            <p style={{ opacity: 0.85, fontSize: 15, marginBottom: 16 }}>By {recipe.createdBy?.name || 'Chef'}</p>
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
              {[
                { icon: '⏱️', label: `${recipe.cookingTime} min` },
                { icon: '👥', label: `${recipe.servings} servings` },
                { icon: '📋', label: `${recipe.ingredients?.length || 0} ingredients` },
                { icon: '🪜', label: `${recipe.steps?.length || 0} steps` },
              ].map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 18 }}>{s.icon}</span>
                  <span style={{ fontWeight: 600 }}>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* Actions */}
        <div style={{ position: 'absolute', top: 20, right: '5%', display: 'flex', gap: 10 }}>
          <button onClick={handleFavorite} style={{
            background: favorited ? 'var(--accent2)' : 'var(--card-bg)',
            color: favorited ? 'white' : 'var(--text)',
            border: 'none', borderRadius: 50, padding: '10px 24px',
            cursor: 'pointer', fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', gap: 8,
            boxShadow: 'var(--shadow)',
            transition: 'var(--transition)'
          }}>
            {favorited ? '❤️ Saved' : '🤍 Save'}
          </button>
          {isOwner && (
            <>
              <Link to={`/edit/${id}`} className="btn btn-primary" style={{ padding: '10px 24px', fontSize: 14 }}>✏️ Edit</Link>
              <button onClick={handleDelete} className="btn btn-danger" style={{ padding: '10px 24px', fontSize: 14 }}>🗑️ Delete</button>
            </>
          )}
        </div>
        <Link to="/recipes" style={{ 
          position: 'absolute', top: 20, left: '5%', 
          background: 'var(--card-bg)', 
          boxShadow: 'var(--shadow)',
          borderRadius: 50, padding: '10px 24px', 
          textDecoration: 'none', color: 'var(--text)', 
          fontWeight: 600, fontSize: 14,
          transition: 'var(--transition)'
        }}>
          ← Back
        </Link>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '48px 5%' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 40 }}>
          {/* Ingredients */}
          <div>
            <div className="card" style={{ padding: 28, position: 'sticky', top: 90 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, marginBottom: 20, color: 'var(--primary)' }}>
                🛒 Ingredients
              </h2>
              {recipe.description && (
                <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.7, marginBottom: 20, paddingBottom: 20, borderBottom: '1px solid var(--border)' }}>
                  {recipe.description}
                </p>
              )}
              {recipe.ingredients?.map((ing, i) => (
                <div key={i} onClick={() => setCheckedIngredients(c => ({ ...c, [i]: !c[i] }))} style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0',
                  borderBottom: '1px solid var(--border)', cursor: 'pointer',
                  opacity: checkedIngredients[i] ? 0.4 : 1, transition: 'all 0.2s',
                }}>
                  <div style={{
                    width: 22, height: 22, borderRadius: '50%',
                    border: `2px solid ${checkedIngredients[i] ? 'var(--secondary)' : 'var(--border)'}`,
                    background: checkedIngredients[i] ? 'var(--secondary)' : 'transparent',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0, transition: 'all 0.2s',
                  }}>
                    {checkedIngredients[i] && <span style={{ color: 'var(--text-inverted)', fontSize: 12 }}>✓</span>}
                  </div>
                  <div>
                    <span style={{ fontWeight: 600, fontSize: 14, textDecoration: checkedIngredients[i] ? 'line-through' : 'none' }}>
                      {ing.name}
                    </span>
                    {ing.quantity && <span style={{ color: 'var(--text-muted)', fontSize: 13 }}> — {ing.quantity}</span>}
                  </div>
                </div>
              ))}
              {recipe.tags?.length > 0 && (
                <div style={{ marginTop: 20 }}>
                  <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>Tags</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {recipe.tags.map((t, i) => (
                      <span key={i} className="badge badge-primary">#{t}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Steps */}
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, marginBottom: 24, color: 'var(--text)' }}>
              👨‍🍳 Instructions
            </h2>
            {recipe.steps?.map((step, i) => (
              <div key={i} onClick={() => setCompletedSteps(c => ({ ...c, [i]: !c[i] }))} style={{
                display: 'flex', gap: 20, marginBottom: 20, cursor: 'pointer',
                opacity: completedSteps[i] ? 0.5 : 1, transition: 'all 0.3s',
              }}>
                <div style={{
                  width: 42, height: 42, borderRadius: '50%', flexShrink: 0,
                  background: completedSteps[i] ? 'var(--secondary)' : 'var(--primary-gradient)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--text-inverted)', fontWeight: 800, fontSize: 15,
                  boxShadow: '0 4px 12px var(--shadow-color)',
                }}>
                  {completedSteps[i] ? '✓' : (step.step || i + 1)}
                </div>
                <div className="card" style={{ flex: 1, padding: '16px 20px', background: completedSteps[i] ? 'var(--bg2)' : 'var(--card-bg)' }}>
                  <p style={{ color: 'var(--text)', lineHeight: 1.7, fontSize: 15, textDecoration: completedSteps[i] ? 'line-through' : 'none' }}>
                    {step.instruction}
                  </p>
                </div>
              </div>
            ))}

            {recipe.steps?.length === 0 && (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No instructions added yet.</div>
            )}
          </div>
        </div>

        {/* Similar Recipes */}
        {similar.length > 0 && (
          <div style={{ marginTop: 64 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, marginBottom: 24 }}>
              🍴 Similar <span style={{ color: 'var(--primary)' }}>Recipes</span>
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
              {similar.map(r => <RecipeCard key={r._id} recipe={r} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecipeDetail;

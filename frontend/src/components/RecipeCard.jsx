import React from 'react';
import { Link } from 'react-router-dom';

const CUISINE_EMOJIS = {
  Italian: '🍝', Indian: '🍛', Chinese: '🥡', Mexican: '🌮',
  American: '🍔', French: '🥐', Japanese: '🍣', Thai: '🍜',
  Mediterranean: '🫒', International: '🌍',
};

const DIFFICULTY_COLORS = {
  Easy: { bg: 'rgba(45,106,79,0.12)', color: '#2D6A4F' },
  Medium: { bg: 'rgba(255,209,102,0.3)', color: '#B7820A' },
  Hard: { bg: 'rgba(239,71,111,0.12)', color: '#EF476F' },
};

const FOOD_IMAGES = [
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80',
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&q=80',
  'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&q=80',
  'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=400&q=80',
  'https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=400&q=80',
  'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=400&q=80',
];

const getImg = (id) => FOOD_IMAGES[parseInt(id?.slice(-1) || '0', 16) % FOOD_IMAGES.length];

const RecipeCard = ({ recipe, onFavorite, isFavorited, showActions, onDelete }) => {
  const diff = DIFFICULTY_COLORS[recipe.difficulty] || DIFFICULTY_COLORS.Medium;
  const imgUrl = recipe.image || getImg(recipe._id);

  return (
    <div className="card fade-up" style={{ display: 'flex', flexDirection: 'column' }}>
      <Link to={`/recipes/${recipe._id}`} style={{ textDecoration: 'none', position: 'relative' }}>
        <div style={{ position: 'relative', overflow: 'hidden', height: 200 }}>
          <img
            src={imgUrl}
            alt={recipe.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
            onError={e => { e.target.src = FOOD_IMAGES[0]; }}
            onMouseEnter={e => { e.target.style.transform = 'scale(1.08)'; }}
            onMouseLeave={e => { e.target.style.transform = 'scale(1)'; }}
          />
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to top, rgba(26,26,46,0.6) 0%, transparent 60%)',
          }} />
          {/* Cuisine badge */}
          <div style={{
            position: 'absolute', top: 12, left: 12,
            background: 'var(--bg-translucent)', backdropFilter: 'blur(8px)',
            padding: '4px 12px', borderRadius: 50,
            fontSize: 12, fontWeight: 600, color: 'var(--text)',
          }}>
            {CUISINE_EMOJIS[recipe.cuisine] || '🌍'} {recipe.cuisine}
          </div>
          {/* Category */}
          <div style={{
            position: 'absolute', top: 12, right: 12,
            background: 'rgba(255,107,53,0.9)',
            padding: '4px 12px', borderRadius: 50,
            fontSize: 11, fontWeight: 700, color: 'white',
          }}>
            {recipe.category}
          </div>
        </div>
      </Link>

      <div style={{ padding: '16px 18px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Link to={`/recipes/${recipe._id}`} style={{ textDecoration: 'none' }}>
          <h3 style={{
            fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700,
            color: 'var(--dark)', marginBottom: 8, lineHeight: 1.3,
          }}>{recipe.title}</h3>
        </Link>

        {recipe.description && (
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 12, lineHeight: 1.5,
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {recipe.description}
          </p>
        )}

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          <span style={{ background: diff.bg, color: diff.color, padding: '3px 10px', borderRadius: 50, fontSize: 11, fontWeight: 700 }}>
            {recipe.difficulty}
          </span>
          <span style={{ background: 'rgba(255,107,53,0.1)', color: 'var(--primary)', padding: '3px 10px', borderRadius: 50, fontSize: 11, fontWeight: 600 }}>
            ⏱️ {recipe.cookingTime}m
          </span>
          <span style={{ background: 'rgba(45,106,79,0.1)', color: 'var(--secondary)', padding: '3px 10px', borderRadius: 50, fontSize: 11, fontWeight: 600 }}>
            👥 {recipe.servings}
          </span>
        </div>

        <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            By {recipe.createdBy?.name || 'Chef'}
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            {onFavorite && (
              <button onClick={() => onFavorite(recipe._id)} style={{
                background: isFavorited ? 'rgba(239,71,111,0.12)' : 'var(--bg2)',
                border: 'none', borderRadius: 50, width: 34, height: 34,
                cursor: 'pointer', fontSize: 16, transition: 'all 0.2s',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {isFavorited ? '❤️' : '🤍'}
              </button>
            )}
            {showActions && (
              <>
                <Link to={`/edit/${recipe._id}`} style={{
                  background: 'rgba(45,106,79,0.1)', border: 'none', borderRadius: 50,
                  width: 34, height: 34, cursor: 'pointer', fontSize: 14,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none',
                }}>✏️</Link>
                <button onClick={() => onDelete(recipe._id)} style={{
                  background: 'rgba(239,71,111,0.1)', border: 'none', borderRadius: 50,
                  width: 34, height: 34, cursor: 'pointer', fontSize: 14,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>🗑️</button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecipeCard;

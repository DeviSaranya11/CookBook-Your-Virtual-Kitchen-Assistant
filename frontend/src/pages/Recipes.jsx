import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import RecipeCard from '../components/RecipeCard';
import { useAuth } from '../context/AuthContext';
import { showToast } from '../components/Toast';

const CUISINES = ['All', 'Italian', 'Indian', 'Chinese', 'Mexican', 'American', 'French', 'Japanese', 'Thai', 'Mediterranean', 'International'];
const CATEGORIES = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert', 'Beverage'];
const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];

const Recipes = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [favorites, setFavorites] = useState({});

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [cuisine, setCuisine] = useState(searchParams.get('cuisine') || 'All');
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [ingredients, setIngredients] = useState('');

  const [isListening, setIsListening] = useState(false);

  const fetchRecipes = useCallback(async (pg = 1) => {
    setLoading(true);
    try {
      const params = { page: pg, limit: 12 };
      if (search) params.search = search;
      if (cuisine !== 'All') params.cuisine = cuisine;
      if (category !== 'All') params.category = category;
      if (difficulty !== 'All') params.difficulty = difficulty;
      if (ingredients) params.ingredients = ingredients;

      const res = await axios.get('/api/recipes', { params });
      setRecipes(res.data.recipes || []);
      setTotal(res.data.total || 0);
      setPages(res.data.pages || 1);
      setPage(pg);
    } catch {
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  }, [search, cuisine, category, difficulty, ingredients]);

  useEffect(() => {
    fetchRecipes(1);
  }, [fetchRecipes]);

  const startVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast('Voice search is not supported in this browser', 'error');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setSearch(transcript);
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      if (event.error !== 'no-speech') {
        showToast(`Voice search error: ${event.error}`, 'error');
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleFavorite = async (id) => {
    if (!user) { showToast('Please login to save favorites', 'error'); return; }
    try {
      const res = await axios.post(`/api/favorites/toggle/${id}`);
      setFavorites(f => ({ ...f, [id]: res.data.favorited }));
      showToast(res.data.favorited ? 'Added to favorites ❤️' : 'Removed', res.data.favorited ? 'success' : 'default');
    } catch { showToast('Error', 'error'); }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchRecipes(1);
  };

  return (
    <div style={{ padding: '40px 5%', maxWidth: 1300, margin: '0 auto' }}>
      {/* Header */}
      <div className="fade-up" style={{ marginBottom: 40, textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px,4vw,46px)', fontWeight: 800, marginBottom: 10 }}>
          All <span style={{ color: 'var(--primary)' }}>Recipes</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 16 }}>{total} recipes found</p>
      </div>

      {/* Search & Filters */}
      <div className="card fade-up" style={{ padding: 28, marginBottom: 36 }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flex: 1, minWidth: 200, position: 'relative' }}>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={isListening ? "Listening..." : "🔍 Search recipes, ingredients..."}
              className="form-input"
              style={{ width: '100%', paddingRight: 45 }}
            />
            <button
              type="button"
              onClick={startVoiceSearch}
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                background: isListening ? 'var(--primary)' : 'transparent',
                border: 'none',
                cursor: 'pointer',
                fontSize: 18,
                width: 32,
                height: 32,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: isListening ? 'white' : 'inherit',
                transition: 'all 0.2s',
                boxShadow: isListening ? '0 0 10px var(--primary)' : 'none'
              }}
              title={isListening ? "Listening..." : "Search by voice"}
            >
              🎤
            </button>
          </div>
          <input
            value={ingredients}
            onChange={e => setIngredients(e.target.value)}
            placeholder="🥕 Ingredients (comma separated)"
            className="form-input"
            style={{ flex: 1, minWidth: 200 }}
          />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-muted)' }}>Filter:</span>
          {/* Cuisine */}
          <select value={cuisine} onChange={e => setCuisine(e.target.value)} className="form-input" style={{ width: 'auto', padding: '8px 14px' }}>
            {CUISINES.map(c => <option key={c}>{c}</option>)}
          </select>
          {/* Category */}
          <select value={category} onChange={e => setCategory(e.target.value)} className="form-input" style={{ width: 'auto', padding: '8px 14px' }}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          {/* Difficulty */}
          <select value={difficulty} onChange={e => setDifficulty(e.target.value)} className="form-input" style={{ width: 'auto', padding: '8px 14px' }}>
            {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
          </select>
          {(search || cuisine !== 'All' || category !== 'All' || difficulty !== 'All' || ingredients) && (
            <button onClick={() => { setSearch(''); setCuisine('All'); setCategory('All'); setDifficulty('All'); setIngredients(''); }} className="btn btn-ghost" style={{ padding: '8px 14px', fontSize: 13 }}>
              ✕ Clear
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 24 }}>
          {[...Array(8)].map((_, i) => (
            <div key={i} style={{ borderRadius: 18, overflow: 'hidden', background: 'white' }}>
              <div className="skeleton" style={{ height: 200 }} />
              <div style={{ padding: 16 }}>
                <div className="skeleton" style={{ height: 20, marginBottom: 8 }} />
                <div className="skeleton" style={{ height: 14, width: '60%' }} />
              </div>
            </div>
          ))}
        </div>
      ) : recipes.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>🍽️</div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 10 }}>No recipes found</h3>
          <p style={{ color: 'var(--text-muted)' }}>Try a different search or clear filters</p>
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 24, marginBottom: 40 }}>
            {recipes.map(r => (
              <RecipeCard key={r._id} recipe={r} onFavorite={handleFavorite} isFavorited={!!favorites[r._id]} />
            ))}
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
              {[...Array(pages)].map((_, i) => (
                <button key={i} onClick={() => fetchRecipes(i + 1)} style={{
                  width: 40, height: 40, borderRadius: '50%', border: 'none',
                  background: page === i + 1 ? 'var(--primary)' : 'var(--surface)',
                  color: page === i + 1 ? 'white' : 'var(--text)',
                  cursor: 'pointer', fontWeight: 600,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  transition: 'all 0.2s',
                }}>{i + 1}</button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Recipes;

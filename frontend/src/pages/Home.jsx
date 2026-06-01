import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import RecipeCard from '../components/RecipeCard';
import { showToast } from '../components/Toast';
import { useAuth } from '../context/AuthContext';

const HERO_STATS = [
  { icon: '🍽️', value: '500+', label: 'Recipes' },
  { icon: '👨‍🍳', value: '200+', label: 'Chefs' },
  { icon: '🌍', value: '20+', label: 'Cuisines' },
  { icon: '⭐', value: '4.8', label: 'Rating' },
];

const CUISINES = [
  { name: 'Italian', emoji: '🍝', color: '#E8D5B7' },
  { name: 'Indian', emoji: '🍛', color: '#FFD6A5' },
  { name: 'Chinese', emoji: '🥡', color: '#FFADAD' },
  { name: 'Mexican', emoji: '🌮', color: '#CAFFBF' },
  { name: 'Japanese', emoji: '🍣', color: '#BDE0FE' },
  { name: 'Mediterranean', emoji: '🫒', color: '#CDB4DB' },
];

const HOW_IT_WORKS = [
  { icon: '🔍', title: 'Search Recipes', desc: 'Find recipes by ingredients, cuisine, or dish name.' },
  { icon: '📖', title: 'View Instructions', desc: 'Follow step-by-step cooking instructions with ease.' },
  { icon: '❤️', title: 'Save Favorites', desc: 'Bookmark your favorite recipes and revisit anytime.' },
  { icon: '✨', title: 'Create Your Own', desc: 'Share your culinary creations with the community.' },
];

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [featuredRecipes, setFeaturedRecipes] = useState([]);
  const [heroRecipes, setHeroRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [favorites, setFavorites] = useState({});
  const [isListening, setIsListening] = useState(false);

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

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setSearch(transcript);
      if (transcript.trim()) navigate(`/recipes?search=${encodeURIComponent(transcript)}`);
    };
    recognition.onerror = (event) => {
      setIsListening(false);
      if (event.error !== 'no-speech') {
        showToast(`Voice search error: ${event.error}`, 'error');
      }
    };
    recognition.start();
  };

  useEffect(() => {
    // Fetch featured recipes
    axios.get('/api/recipes?limit=8')
      .then(res => setFeaturedRecipes(res.data.recipes || []))
      .catch(() => setFeaturedRecipes([]))
      .finally(() => setLoading(false));

    // Fetch specific recipes for the hero section
    const heroTitles = ['Ultimate Healthy Buddha Bowl', 'Family Pizza Night (Pepperoni)', 'Fluffy Sweet Pancakes'];
    axios.get('/api/recipes')
      .then(res => {
        const all = res.data.recipes || [];
        const found = heroTitles.map(t => all.find(r => r.title === t)).filter(Boolean);
        setHeroRecipes(found);
      });
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/recipes?search=${encodeURIComponent(search)}`);
  };

  const handleFavorite = async (id) => {
    if (!user) { showToast('Please login to save favorites', 'error'); return; }
    try {
      const res = await axios.post(`/api/favorites/toggle/${id}`);
      setFavorites(f => ({ ...f, [id]: res.data.favorited }));
      showToast(res.data.favorited ? 'Added to favorites ❤️' : 'Removed from favorites', res.data.favorited ? 'success' : 'default');
    } catch { showToast('Error updating favorites', 'error'); }
  };

  const getHeroCardStyle = (index) => {
    const styles = [
      { gridRow: '1 / 3', transform: 'rotate(-2deg)' },
      { transform: 'rotate(1deg)' },
      { transform: 'rotate(-1deg)' }
    ];
    return styles[index] || {};
  };

  const heroLabels = ['Healthy Bowl', 'Pizza Night', 'Sweet Pancakes'];

  return (
    <div>
      {/* HERO */}
      <section style={{
        minHeight: '90vh',
        background: 'var(--hero-gradient)',
        display: 'flex', alignItems: 'center',
        padding: '80px 5% 60px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Decorative blobs */}
        {[
          { top: -80, right: -80, size: 400, color: 'rgba(255,107,53,0.08)' },
          { bottom: -60, left: -60, size: 300, color: 'rgba(45,106,79,0.07)' },
          { top: '30%', right: '15%', size: 200, color: 'rgba(255,209,102,0.15)' },
        ].map((b, i) => (
          <div key={i} style={{
            position: 'absolute',
            top: b.top, bottom: b.bottom, left: b.left, right: b.right,
            width: b.size, height: b.size,
            borderRadius: '50%',
            background: b.color,
            pointerEvents: 'none',
          }} />
        ))}

        <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}>
          {/* Left */}
          <div className="fade-up">
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,107,53,0.12)', borderRadius: 50, padding: '6px 16px', marginBottom: 24 }}>
              <span>🍳</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--primary)' }}>Your Virtual Kitchen Assistant</span>
            </div>
            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(40px, 5vw, 64px)',
              fontWeight: 800,
              lineHeight: 1.15,
              color: 'var(--dark)',
              marginBottom: 20,
            }}>
              Cook Something <span style={{
                background: 'linear-gradient(135deg, var(--primary), var(--accent2))',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>Amazing</span> Today
            </h1>
            <p style={{ fontSize: 18, color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: 36, maxWidth: 480 }}>
              Discover thousands of recipes, organize your favorites, and share your own culinary masterpieces with a community of food lovers.
            </p>

            {/* Search bar */}
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: 0, marginBottom: 36, maxWidth: 480 }}>
              <div style={{ flex: 1, position: 'relative', display: 'flex' }}>
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder={isListening ? "Listening..." : "Search by dish, ingredient..."}
                  style={{
                    flex: 1, padding: '16px 45px 16px 20px', border: '2px solid var(--border)',
                    borderRight: 'none', borderRadius: '50px 0 0 50px',
                    fontFamily: 'var(--font-body)', fontSize: 15, outline: 'none',
                    background: 'var(--surface)',
                  }}
                />
                <button
                  type="button"
                  onClick={startVoiceSearch}
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: isListening ? 'var(--primary)' : 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: 20,
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: isListening ? 'white' : 'var(--text-muted)',
                    transition: 'all 0.2s',
                    boxShadow: isListening ? '0 0 10px var(--primary)' : 'none'
                  }}
                  title={isListening ? "Listening..." : "Search by voice"}
                >
                  🎤
                </button>
              </div>
              <button type="submit" className="btn btn-primary" style={{ borderRadius: '0 50px 50px 0', padding: '16px 28px', fontSize: 15 }}>
                🔍 Search
              </button>
            </form>

            <div style={{ display: 'flex', gap: 12 }}>
              <Link to="/recipes" className="btn btn-primary">Explore Recipes 🍽️</Link>
              {!user && <Link to="/register" className="btn btn-secondary">Join Free</Link>}
            </div>
          </div>

          {/* Right - Recipe cards collage */}
          <div style={{ position: 'relative', height: 480, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}
            className="fade-up" >
            {(heroRecipes.length > 0 ? heroRecipes : [
              { image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&q=80', cookingTime: 20, _id: 'temp1' },
              { image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300&q=80', cookingTime: 45, _id: 'temp2' },
              { image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=300&q=80', cookingTime: 15, _id: 'temp3' },
            ]).slice(0, 3).map((recipe, i) => (
              <Link key={recipe._id} to={recipe._id.startsWith('temp') ? '#' : `/recipes/${recipe._id}`} style={{
                textDecoration: 'none',
                borderRadius: 20, overflow: 'hidden', boxShadow: '0 12px 40px rgba(0,0,0,0.12)',
                transition: 'all 0.3s ease', cursor: 'pointer',
                position: 'relative',
                ...getHeroCardStyle(i),
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.04) rotate(0deg)'; e.currentTarget.style.zIndex = 10; }}
                onMouseLeave={e => { e.currentTarget.style.transform = getHeroCardStyle(i).transform; e.currentTarget.style.zIndex = 1; }}
              >
                <img src={recipe.image} alt={heroLabels[i]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{
                  position: 'absolute', bottom: 0, left: 0, right: 0,
                  background: 'linear-gradient(transparent, rgba(0,0,0,0.7))',
                  padding: '16px', color: 'white',
                }}>
                  <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 2 }}>{heroLabels[i]}</div>
                  <div style={{ fontSize: 11, opacity: 0.9, display: 'flex', alignItems: 'center', gap: 4 }}>
                    ⏱ {recipe.cookingTime}min
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section style={{ background: 'var(--dark)', padding: '40px 5%' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24 }}>
          {HERO_STATS.map((s, i) => (
            <div key={i} style={{ textAlign: 'center', color: 'white' }}>
              <div style={{ fontSize: 32, marginBottom: 4 }}>{s.icon}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, color: 'var(--primary)' }}>{s.value}</div>
              <div style={{ color: '#9CA3AF', fontSize: 14 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CUISINES */}
      <section style={{ padding: '80px 5%' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px,4vw,42px)', fontWeight: 800, marginBottom: 12 }}>
              Explore by <span style={{ color: 'var(--primary)' }}>Cuisine</span>
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 16, maxWidth: 500, margin: '0 auto' }}>
              Dive into global flavors — from Italian classics to spicy Indian curries
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 20 }}>
            {CUISINES.map((c, i) => (
              <Link key={i} to={`/recipes?cuisine=${c.name}`} style={{ textDecoration: 'none' }}>
                <div style={{
                  background: c.color,
                  borderRadius: 20, padding: '32px 20px', textAlign: 'center',
                  cursor: 'pointer', transition: 'all 0.3s ease',
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-8px) scale(1.04)'; e.currentTarget.style.boxShadow = '0 16px 40px rgba(0,0,0,0.12)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
                >
                  <div style={{ fontSize: 40, marginBottom: 10 }}>{c.emoji}</div>
                  <div style={{ fontWeight: 700, color: 'var(--dark)', fontSize: 15 }}>{c.name}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED RECIPES */}
      <section style={{ padding: '0 5% 80px', background: 'var(--bg2)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', paddingTop: 80 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40, flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(26px,3.5vw,38px)', fontWeight: 800, marginBottom: 8 }}>
                🔥 Featured <span style={{ color: 'var(--primary)' }}>Recipes</span>
              </h2>
              <p style={{ color: 'var(--text-muted)' }}>Handpicked dishes our community loves</p>
            </div>
            <Link to="/recipes" className="btn btn-secondary">View All →</Link>
          </div>

          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 24 }}>
              {[...Array(4)].map((_, i) => (
                <div key={i} style={{ borderRadius: 18, overflow: 'hidden' }}>
                  <div className="skeleton" style={{ height: 200 }} />
                  <div style={{ padding: 16 }}>
                    <div className="skeleton" style={{ height: 22, marginBottom: 8, borderRadius: 6 }} />
                    <div className="skeleton" style={{ height: 14, width: '60%', borderRadius: 6 }} />
                  </div>
                </div>
              ))}
            </div>
          ) : featuredRecipes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px' }}>
              <div style={{ fontSize: 60, marginBottom: 16 }}>🍽️</div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 12 }}>No recipes yet!</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Be the first to share a delicious recipe.</p>
              <Link to="/create" className="btn btn-primary">Create First Recipe ✨</Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 24 }}>
              {featuredRecipes.map(r => (
                <RecipeCard key={r._id} recipe={r} onFavorite={handleFavorite} isFavorited={!!favorites[r._id]} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ padding: '80px 5%' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(26px,3.5vw,38px)', fontWeight: 800, marginBottom: 12 }}>
              How It <span style={{ color: 'var(--primary)' }}>Works</span>
            </h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: 500, margin: '0 auto' }}>
              From search to plate in four simple steps
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 32 }}>
            {HOW_IT_WORKS.map((item, i) => (
              <div key={i} className="fade-up" style={{ textAlign: 'center', animationDelay: `${i * 0.1}s` }}>
                <div style={{
                  width: 80, height: 80, borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--bg2), var(--border))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 36, margin: '0 auto 20px',
                  boxShadow: '0 8px 24px rgba(255,107,53,0.12)',
                }}>{item.icon}</div>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: 'var(--primary)', color: 'white',
                  fontSize: 13, fontWeight: 800,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '-48px auto 24px 56px',
                  border: '3px solid white',
                }}>{i + 1}</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 10 }}>{item.title}</h3>
                <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, fontSize: 14 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section style={{
          margin: '0 5% 80px',
          borderRadius: 28,
          background: 'linear-gradient(135deg, var(--dark), var(--dark2))',
          padding: '70px 60px',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,107,53,0.12)' }} />
          <div style={{ position: 'absolute', bottom: -40, left: -40, width: 150, height: 150, borderRadius: '50%', background: 'rgba(255,209,102,0.1)' }} />
          <div style={{ position: 'relative' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>👨‍🍳</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(24px,3.5vw,38px)', fontWeight: 800, color: 'white', marginBottom: 14 }}>
              Ready to Start Cooking?
            </h2>
            <p style={{ color: '#9CA3AF', fontSize: 16, marginBottom: 32, maxWidth: 480, margin: '0 auto 32px' }}>
              Join thousands of home chefs. Create, discover, and share amazing recipes today.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary" style={{ fontSize: 16, padding: '14px 32px' }}>Get Started Free 🚀</Link>
              <Link to="/recipes" className="btn btn-ghost" style={{ color: 'white', border: '2px solid rgba(255,255,255,0.2)', padding: '14px 32px', borderRadius: 50, fontSize: 16 }}>Browse Recipes</Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { showToast } from '../components/Toast';

const CUISINES = ['International', 'Italian', 'Indian', 'Chinese', 'Mexican', 'American', 'French', 'Japanese', 'Thai', 'Mediterranean'];
const CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert', 'Beverage'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

const CreateRecipe = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', cuisine: 'International',
    category: 'Dinner', difficulty: 'Medium',
    cookingTime: 30, servings: 4, image: '', isPublic: true, tags: '',
  });
  const [ingredientsText, setIngredientsText] = useState('');
  const [stepsText, setStepsText] = useState('');

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    if (isEdit) {
      axios.get(`/api/recipes/${id}`)
        .then(res => {
          const r = res.data;
          setForm({
            title: r.title, description: r.description || '',
            cuisine: r.cuisine, category: r.category, difficulty: r.difficulty,
            cookingTime: r.cookingTime, servings: r.servings,
            image: r.image || '', isPublic: r.isPublic,
            tags: (r.tags || []).join(', '),
          });
          
          if (r.ingredients?.length) {
            const text = r.ingredients.map(i => i.quantity ? `${i.quantity} ${i.name}` : i.name).join('\n');
            setIngredientsText(text);
          }

          if (r.steps?.length) {
            const text = r.steps.map(s => s.instruction).join('\n');
            setStepsText(text);
          }
        })
        .catch(() => navigate('/recipes'));
    }
  }, [id, user, navigate, isEdit]);

  const parseIngredients = (text) => {
    return text.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .map(line => {
        if (line.includes(',')) {
          const [name, qty] = line.split(',').map(s => s.trim());
          return { name, quantity: qty };
        }
        const match = line.match(/^([\d\/\s\-\.]+\s*(?:g|kg|ml|l|oz|lb|cups?|tbsps?|tsps?|pieces?|cloves?|slices?)?)\s+(.+)$/i);
        if (match) {
          return { quantity: match[1].trim(), name: match[2].trim() };
        }
        return { name: line, quantity: '' };
      });
  };

  const parseSteps = (text) => {
    return text.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .map((line, i) => {
        // Remove leading numbers (1. or 1) ), bullets (-, *, •)
        const instruction = line.replace(/^(\d+[\.\)\-\s]+|[\-\*\•]\s*)/, '').trim();
        return { step: i + 1, instruction };
      });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { showToast('Title is required', 'error'); return; }
    
    const parsedIngredients = parseIngredients(ingredientsText);
    if (parsedIngredients.length === 0) { showToast('Please add at least one ingredient', 'error'); return; }
    
    const parsedSteps = parseSteps(stepsText);
    if (parsedSteps.length === 0) { showToast('Please add at least one step', 'error'); return; }

    setLoading(true);
    try {
      const payload = {
        ...form,
        cookingTime: Number(form.cookingTime),
        servings: Number(form.servings),
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        ingredients: parsedIngredients, 
        steps: parsedSteps,
      };
      if (isEdit) {
        await axios.put(`/api/recipes/${id}`, payload);
        showToast('Recipe updated! ✅', 'success');
        navigate(`/recipes/${id}`);
      } else {
        const res = await axios.post('/api/recipes', payload);
        showToast('Recipe created! 🎉', 'success');
        navigate(`/recipes/${res.data._id}`);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Error saving recipe', 'error');
    } finally {
      setLoading(false);
    }
  };

  const inputSection = (title, emoji, children) => (
    <div className="card" style={{ padding: 28, marginBottom: 24 }}>
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 20, color: 'var(--dark)' }}>
        {emoji} {title}
      </h3>
      {children}
    </div>
  );

  return (
    <div style={{ maxWidth: 860, margin: '0 auto', padding: '40px 5% 80px' }}>
      <div className="fade-up" style={{ marginBottom: 36, textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px,4vw,42px)', fontWeight: 800, marginBottom: 8 }}>
          {isEdit ? '✏️ Edit' : '✨ Create'} <span style={{ color: 'var(--primary)' }}>Recipe</span>
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>{isEdit ? 'Update your recipe details' : 'Share your culinary masterpiece with the world'}</p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Basic Info */}
        {inputSection('Basic Information', '📋', (
          <>
            <div className="form-group">
              <label className="form-label">Recipe Title *</label>
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                className="form-input" placeholder="e.g., Creamy Mushroom Pasta" required />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                className="form-input" placeholder="Describe your recipe in a few sentences..." rows={3} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16 }}>
              {[
                { label: 'Cuisine', key: 'cuisine', options: CUISINES },
                { label: 'Category', key: 'category', options: CATEGORIES },
                { label: 'Difficulty', key: 'difficulty', options: DIFFICULTIES },
              ].map(f => (
                <div key={f.key} className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">{f.label}</label>
                  <select value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} className="form-input">
                    {f.options.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              ))}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Cooking Time (min)</label>
                <input type="number" value={form.cookingTime} onChange={e => setForm({ ...form, cookingTime: e.target.value })}
                  className="form-input" min={1} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Servings</label>
                <input type="number" value={form.servings} onChange={e => setForm({ ...form, servings: e.target.value })}
                  className="form-input" min={1} />
              </div>
            </div>
            <div className="form-group" style={{ marginTop: 16 }}>
              <label className="form-label">Recipe Image</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <input 
                  value={form.image} 
                  onChange={e => setForm({ ...form, image: e.target.value })}
                  className="form-input" 
                  placeholder="Paste image URL (e.g. https://...)" 
                />
                
                <div style={{ textAlign: 'center', position: 'relative' }}>
                  <div style={{ position: 'relative', display: 'inline-block', width: '100%' }}>
                    <div 
                      className="image-upload-container"
                      onClick={() => document.getElementById('image-upload').click()}
                    >
                      <span style={{ fontSize: 24 }}>📸</span>
                      <p style={{ marginTop: 8, fontSize: 14, fontWeight: 600 }}>Click to upload an image</p>
                      <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>PNG, JPG or WEBP (Max 5MB)</p>
                    </div>
                    <input 
                      id="image-upload"
                      type="file" 
                      accept="image/*"
                      className="file-input-hidden"
                      onChange={async (e) => {
                        const file = e.target.files[0];
                        if (file) {
                          if (file.size > 5 * 1024 * 1024) {
                            showToast('File is too large (max 5MB)', 'error');
                            return;
                          }
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setForm({ ...form, image: reader.result });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </div>
                </div>

                {form.image && (
                  <div className="image-preview-wrapper fade-in">
                    <img src={form.image} alt="Preview" className="image-preview-img" />
                    <button 
                      type="button" 
                      className="remove-image-btn"
                      onClick={() => setForm({ ...form, image: '' })}
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Tags (comma separated)</label>
              <input value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })}
                className="form-input" placeholder="vegetarian, spicy, quick..." />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontWeight: 600 }}>
              <input type="checkbox" checked={form.isPublic} onChange={e => setForm({ ...form, isPublic: e.target.checked })} />
              Make recipe public
            </label>
          </>
        ))}

        {/* Ingredients */}
        {inputSection('Ingredients', '🛒', (
          <div className="form-group">
            <label className="form-label">List your ingredients (one per line)</label>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
              Format: <b>Quantity Name</b> (e.g. <i>400g Pasta</i>) or <b>Name, Quantity</b> (e.g. <i>Pasta, 400g</i>)
            </p>
            <textarea 
              value={ingredientsText} 
              onChange={e => setIngredientsText(e.target.value)}
              className="form-input" 
              placeholder="Example:&#10;400g Penne pasta&#10;2 tbsp Olive oil&#10;Salt to taste" 
              rows={10}
              style={{ fontFamily: 'monospace', lineHeight: '1.6' }}
            />
            {ingredientsText.trim() && (
              <div style={{ marginTop: 20, padding: 16, background: 'var(--bg2)', borderRadius: 'var(--radius-sm)' }}>
                <p style={{ fontWeight: 700, fontSize: 13, marginBottom: 10, color: 'var(--secondary)' }}>Previewing {parseIngredients(ingredientsText).length} items:</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {parseIngredients(ingredientsText).slice(0, 8).map((ing, i) => (
                    <div key={i} style={{ fontSize: 13 }}>
                      <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{ing.quantity || '-'}</span> {ing.name}
                    </div>
                  ))}
                  {parseIngredients(ingredientsText).length > 8 && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>...and {parseIngredients(ingredientsText).length - 8} more</div>}
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Steps */}
        {inputSection('Cooking Instructions', '👨‍🍳', (
          <div className="form-group">
            <label className="form-label">List your steps (one per line)</label>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
              Just type each step on a new line. You can include numbers (1., 2.) or bullets (-, *), they will be automatically cleaned up.
            </p>
            <textarea 
              value={stepsText} 
              onChange={e => setStepsText(e.target.value)}
              className="form-input" 
              placeholder="Example:&#10;1. Boil the water&#10;2. Add pasta and cook for 10 mins&#10;3. Drain and serve" 
              rows={10}
              style={{ fontFamily: 'monospace', lineHeight: '1.6' }}
            />
            {stepsText.trim() && (
              <div style={{ marginTop: 20, padding: 16, background: 'var(--bg2)', borderRadius: 'var(--radius-sm)' }}>
                <p style={{ fontWeight: 700, fontSize: 13, marginBottom: 10, color: 'var(--secondary)' }}>Previewing {parseSteps(stepsText).length} steps:</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {parseSteps(stepsText).slice(0, 5).map((step, i) => (
                    <div key={i} style={{ fontSize: 13, display: 'flex', gap: 8 }}>
                      <span style={{ color: 'white', background: 'var(--primary)', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, flexShrink: 0 }}>{step.step}</span>
                      <span>{step.instruction}</span>
                    </div>
                  ))}
                  {parseSteps(stepsText).length > 5 && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 26 }}>...and {parseSteps(stepsText).length - 5} more steps</div>}
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Submit */}
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
          <button type="button" onClick={() => navigate(-1)} className="btn btn-ghost" style={{ fontSize: 15, padding: '14px 28px' }}>Cancel</button>
          <button type="submit" disabled={loading} className="btn btn-primary" style={{ fontSize: 16, padding: '14px 36px', minWidth: 180 }}>
            {loading ? '⏳ Saving...' : isEdit ? '✅ Update Recipe' : '🚀 Publish Recipe'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateRecipe;

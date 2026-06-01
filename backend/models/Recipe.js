const mongoose = require('mongoose');

const recipeSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  ingredients: [{ name: String, quantity: String }],
  steps: [{ step: Number, instruction: String }],
  cookingTime: { type: Number, default: 30 }, // minutes
  servings: { type: Number, default: 4 },
  cuisine: { type: String, default: 'International' },
  category: { type: String, enum: ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert', 'Beverage'], default: 'Dinner' },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
  image: { type: String, default: '' },
  tags: [String],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isPublic: { type: Boolean, default: true },
  likes: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

recipeSchema.index({ title: 'text', description: 'text', tags: 'text', cuisine: 'text' });

module.exports = mongoose.model('Recipe', recipeSchema);

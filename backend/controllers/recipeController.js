const Recipe = require('../models/Recipe');

// Get all public recipes (with search/filter)
exports.getAllRecipes = async (req, res) => {
  try {
    const { search, cuisine, category, difficulty, ingredients, page = 1, limit = 12 } = req.query;
    const query = { isPublic: true };

    if (search) query.$text = { $search: search };
    if (cuisine) query.cuisine = new RegExp(cuisine, 'i');
    if (category) query.category = category;
    if (difficulty) query.difficulty = difficulty;
    if (ingredients) {
      const ingList = ingredients.split(',').map(i => i.trim());
      query['ingredients.name'] = { $in: ingList.map(i => new RegExp(i, 'i')) };
    }

    const total = await Recipe.countDocuments(query);
    const recipes = await Recipe.find(query)
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ recipes, total, pages: Math.ceil(total / limit), page: Number(page) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get single recipe
exports.getRecipeById = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id).populate('createdBy', 'name email');
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });
    res.json(recipe);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create recipe
exports.createRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json(recipe);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update recipe
exports.updateRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: 'Not found' });
    if (recipe.createdBy.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized' });

    const updated = await Recipe.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete recipe
exports.deleteRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: 'Not found' });
    if (recipe.createdBy.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized' });

    await Recipe.findByIdAndDelete(req.params.id);
    res.json({ message: 'Recipe deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// My recipes
exports.getMyRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.find({ createdBy: req.user.id }).sort({ createdAt: -1 });
    res.json(recipes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get recommendations based on cuisine
exports.getRecommendations = async (req, res) => {
  try {
    const { cuisine, exclude } = req.query;
    const recipes = await Recipe.find({
      isPublic: true,
      cuisine: new RegExp(cuisine, 'i'),
      _id: { $ne: exclude }
    }).limit(4).populate('createdBy', 'name');
    res.json(recipes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

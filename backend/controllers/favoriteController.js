const Favorite = require('../models/Favorite');
const Recipe = require('../models/Recipe');

// Get user favorites
exports.getUserFavorites = async (req, res) => {
  try {
    const favs = await Favorite.find({ userId: req.user.id }).populate({
      path: 'recipeId',
      populate: { path: 'createdBy', select: 'name' }
    });
    res.json(favs.map(f => f.recipeId).filter(Boolean));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Toggle favorite
exports.toggleFavorite = async (req, res) => {
  try {
    const { recipeId } = req.params;
    const existing = await Favorite.findOne({ userId: req.user.id, recipeId });
    if (existing) {
      await Favorite.deleteOne({ _id: existing._id });
      return res.json({ favorited: false });
    }
    await Favorite.create({ userId: req.user.id, recipeId });
    res.json({ favorited: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Check if recipe is favorited
exports.checkIsFavorited = async (req, res) => {
  try {
    const fav = await Favorite.findOne({ userId: req.user.id, recipeId: req.params.recipeId });
    res.json({ favorited: !!fav });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

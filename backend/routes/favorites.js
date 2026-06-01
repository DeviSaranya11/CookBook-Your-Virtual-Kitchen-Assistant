const express = require('express');
const favoriteController = require('../controllers/favoriteController');
const auth = require('../middleware/auth');

const router = express.Router();

// Get user favorites
router.get('/', auth, favoriteController.getUserFavorites);

// Toggle favorite
router.post('/toggle/:recipeId', auth, favoriteController.toggleFavorite);

// Check if recipe is favorited
router.get('/check/:recipeId', auth, favoriteController.checkIsFavorited);

module.exports = router;

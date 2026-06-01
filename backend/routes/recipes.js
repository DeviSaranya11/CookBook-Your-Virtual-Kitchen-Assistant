const express = require('express');
const recipeController = require('../controllers/recipeController');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all public recipes (with search/filter)
router.get('/', recipeController.getAllRecipes);

// My recipes
router.get('/user/mine', auth, recipeController.getMyRecipes);

// Get recommendations based on cuisine
router.get('/recommend/similar', recipeController.getRecommendations);

// Get single recipe
router.get('/:id', recipeController.getRecipeById);

// Create recipe
router.post('/', auth, recipeController.createRecipe);

// Update recipe
router.put('/:id', auth, recipeController.updateRecipe);

// Delete recipe
router.delete('/:id', auth, recipeController.deleteRecipe);

module.exports = router;

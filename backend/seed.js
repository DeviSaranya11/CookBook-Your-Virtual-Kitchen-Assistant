const path = require('path');
const fs = require('fs');

// Always resolve .env relative to THIS file, not the working directory
const envPath = path.join(__dirname, '.env');
const envExamplePath = path.join(__dirname, '.env.example');

if (fs.existsSync(envPath)) {
  require('dotenv').config({ path: envPath });
} else if (fs.existsSync(envExamplePath)) {
  require('dotenv').config({ path: envExamplePath });
}

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Recipe = require('./models/Recipe');

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error('❌ MONGO_URI is not set. Check your .env file.');
  process.exit(1);
}

const sampleRecipes = [
  {
    title: 'Creamy Mushroom Pasta',
    description: 'A rich and creamy pasta with earthy mushrooms and Parmesan — ready in 30 minutes.',
    cuisine: 'Italian', category: 'Dinner', difficulty: 'Easy', cookingTime: 30, servings: 4,
    image: 'https://www.saltandlavender.com/wp-content/uploads/2018/07/creamy-mushroom-pasta-recipe-2.jpg',
    tags: ['pasta', 'vegetarian', 'creamy'],
    ingredients: [
      { name: 'Penne pasta', quantity: '400g' }, { name: 'Mushrooms', quantity: '300g, sliced' },
      { name: 'Heavy cream', quantity: '200ml' }, { name: 'Parmesan cheese', quantity: '80g, grated' },
      { name: 'Garlic cloves', quantity: '3, minced' }, { name: 'Butter', quantity: '2 tbsp' },
      { name: 'Olive oil', quantity: '2 tbsp' }, { name: 'Salt & pepper', quantity: 'to taste' },
    ],
    steps: [
      { step: 1, instruction: 'Boil salted water and cook penne pasta until al dente. Reserve 1 cup of pasta water.' },
      { step: 2, instruction: 'Heat olive oil and butter. Add garlic and cook for 1 minute until fragrant.' },
      { step: 3, instruction: 'Add sliced mushrooms and cook for 5-7 minutes until golden. Season with salt and pepper.' },
      { step: 4, instruction: 'Pour in heavy cream and simmer 3-4 minutes until slightly thickened.' },
      { step: 5, instruction: 'Add drained pasta and toss. Add pasta water as needed.' },
      { step: 6, instruction: 'Stir in Parmesan and serve immediately, garnished with fresh parsley.' },
    ],
  },
  {
    title: 'Butter Chicken (Murgh Makhani)',
    description: 'The king of Indian curries — tender chicken in a rich, aromatic tomato-cream sauce.',
    cuisine: 'Indian', category: 'Dinner', difficulty: 'Medium', cookingTime: 50, servings: 4,
    image: 'https://i.pinimg.com/originals/b1/6e/0a/b16e0a64fb1c4c6feba0d4c93477042c.jpg',
    tags: ['curry', 'chicken', 'spicy'],
    ingredients: [
      { name: 'Chicken thighs', quantity: '700g, cubed' }, { name: 'Yogurt', quantity: '150g' },
      { name: 'Garam masala', quantity: '2 tsp' }, { name: 'Turmeric', quantity: '1 tsp' },
      { name: 'Tomatoes', quantity: '400g, crushed' }, { name: 'Heavy cream', quantity: '150ml' },
      { name: 'Butter', quantity: '3 tbsp' }, { name: 'Onion', quantity: '1 large, diced' },
      { name: 'Ginger-garlic paste', quantity: '2 tbsp' },
    ],
    steps: [
      { step: 1, instruction: 'Marinate chicken in yogurt, garam masala, and turmeric for at least 30 minutes.' },
      { step: 2, instruction: 'Cook marinated chicken until charred on edges. Set aside.' },
      { step: 3, instruction: 'Melt butter and sauté onions until golden. Add ginger-garlic paste, cook 2 minutes.' },
      { step: 4, instruction: 'Add crushed tomatoes and spices. Simmer 15 minutes until oil separates.' },
      { step: 5, instruction: 'Blend sauce smooth, return to pan, add chicken and cream. Simmer 10 minutes.' },
      { step: 6, instruction: 'Serve with naan or basmati rice, garnished with cream and coriander.' },
    ],
  },
  {
    title: 'Avocado Toast with Poached Eggs',
    description: 'The ultimate breakfast — creamy avocado on sourdough with perfectly poached eggs.',
    cuisine: 'American', category: 'Breakfast', difficulty: 'Easy', cookingTime: 15, servings: 2,
    image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=800&q=80',
    tags: ['breakfast', 'healthy', 'eggs'],
    ingredients: [
      { name: 'Sourdough bread', quantity: '2 thick slices' }, { name: 'Ripe avocados', quantity: '2' },
      { name: 'Eggs', quantity: '2' }, { name: 'Lemon juice', quantity: '1 tbsp' },
      { name: 'Red pepper flakes', quantity: 'pinch' }, { name: 'Salt & pepper', quantity: 'to taste' },
    ],
    steps: [
      { step: 1, instruction: 'Toast sourdough until golden and crispy.' },
      { step: 2, instruction: 'Mash avocados with lemon juice, salt, and pepper.' },
      { step: 3, instruction: 'Poach eggs in simmering water with vinegar for 3-4 minutes.' },
      { step: 4, instruction: 'Spread avocado on toast. Top with poached egg.' },
      { step: 5, instruction: 'Season with red pepper flakes and a drizzle of olive oil.' },
    ],
  },
  {
    title: 'Homemade Margherita Pizza',
    description: 'Classic Neapolitan pizza with San Marzano tomatoes, fresh mozzarella, and basil.',
    cuisine: 'Italian', category: 'Dinner', difficulty: 'Medium', cookingTime: 60, servings: 2,
    image: 'https://www.cookingclassy.com/wp-content/uploads/2017/08/margherita-pizza-9.jpg',
    tags: ['pizza', 'vegetarian', 'italian'],
    ingredients: [
      { name: 'Pizza flour (00)', quantity: '300g' }, { name: 'Active dry yeast', quantity: '7g' },
      { name: 'San Marzano tomatoes', quantity: '200g, crushed' }, { name: 'Fresh mozzarella', quantity: '150g, torn' },
      { name: 'Fresh basil', quantity: 'handful' }, { name: 'Olive oil', quantity: '2 tbsp' },
    ],
    steps: [
      { step: 1, instruction: 'Dissolve yeast in warm water. Wait 5 minutes until foamy.' },
      { step: 2, instruction: 'Mix flour, salt, yeast water, olive oil. Knead 10 minutes.' },
      { step: 3, instruction: 'Let dough rise covered for 1 hour until doubled.' },
      { step: 4, instruction: 'Preheat oven to 250°C with a pizza stone inside.' },
      { step: 5, instruction: 'Stretch dough thin. Spread tomatoes, top with mozzarella.' },
      { step: 6, instruction: 'Bake 10-12 minutes. Top with fresh basil.' },
    ],
  },
  {
    title: 'Chocolate Lava Cake',
    description: 'Decadent individual chocolate cakes with a gooey molten centre.',
    cuisine: 'French', category: 'Dessert', difficulty: 'Medium', cookingTime: 25, servings: 4,
    image: 'https://i.pinimg.com/originals/54/1e/43/541e4347b37779d800449d29964d74a3.png',
    tags: ['chocolate', 'dessert', 'decadent'],
    ingredients: [
      { name: 'Dark chocolate (70%)', quantity: '200g' }, { name: 'Butter', quantity: '120g' },
      { name: 'Eggs', quantity: '4' }, { name: 'Egg yolks', quantity: '4' },
      { name: 'Caster sugar', quantity: '120g' }, { name: 'Plain flour', quantity: '60g' },
    ],
    steps: [
      { step: 1, instruction: 'Preheat oven to 200°C. Butter 4 ramekins and dust with cocoa.' },
      { step: 2, instruction: 'Melt chocolate and butter together. Cool slightly.' },
      { step: 3, instruction: 'Whisk eggs, yolks, and sugar until pale and fluffy.' },
      { step: 4, instruction: 'Fold chocolate into egg mixture. Fold in flour.' },
      { step: 5, instruction: 'Bake 10-12 minutes — centres should still wobble.' },
      { step: 6, instruction: 'Rest 1 minute, turn out. Serve with vanilla ice cream.' },
    ],
  },
  {
    title: 'Thai Green Curry',
    description: 'Fragrant and fiery Thai green curry with coconut milk and jasmine rice.',
    cuisine: 'Thai', category: 'Dinner', difficulty: 'Medium', cookingTime: 35, servings: 4,
    image: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=800&q=80',
    tags: ['curry', 'thai', 'spicy', 'coconut'],
    ingredients: [
      { name: 'Green curry paste', quantity: '3 tbsp' }, { name: 'Coconut milk', quantity: '400ml' },
      { name: 'Chicken breast', quantity: '500g, sliced' }, { name: 'Bell peppers', quantity: '2, sliced' },
      { name: 'Fish sauce', quantity: '2 tbsp' }, { name: 'Thai basil', quantity: 'handful' },
    ],
    steps: [
      { step: 1, instruction: 'Heat coconut cream in a wok until it sizzles and separates.' },
      { step: 2, instruction: 'Add curry paste and fry 2 minutes until fragrant.' },
      { step: 3, instruction: 'Add chicken and cook until no longer pink.' },
      { step: 4, instruction: 'Pour in remaining coconut milk. Add peppers and lime leaves.' },
      { step: 5, instruction: 'Season with fish sauce. Simmer 10-12 minutes.' },
      { step: 6, instruction: 'Stir in Thai basil. Serve over jasmine rice.' },
    ],
  },
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB Atlas');

  await User.deleteMany({});
  await Recipe.deleteMany({});
  console.log('🗑️  Cleared existing data');

  const hashed = await bcrypt.hash('password123', 12);
  const user = await User.create({ name: 'Demo Chef', email: 'demo@cookbook.com', password: hashed });
  console.log('👤 Created demo user: demo@cookbook.com / password123');

  for (const r of sampleRecipes) {
    await Recipe.create({ ...r, createdBy: user._id });
  }
  console.log(`🍽️  Created ${sampleRecipes.length} sample recipes`);
  console.log('\n✨ Seed complete! Login with: demo@cookbook.com / password123');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});

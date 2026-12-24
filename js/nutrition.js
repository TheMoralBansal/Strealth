/**
 * STREALTh – Module 3: Nutrition & Healthy Recipe Kitchen
 * Features:
 * 1. Healthy Recipe Library (Indian vegetarian, High-Protein, Iron-Rich, High-Fiber,
 *    Breakfast, Lunch/Dinner, Diabetes-Conscious, Heart-Healthy, Low-Sodium, PCOS-Conscious, Weight-Management)
 * 2. Recipe Details (Nutritional macros, ingredients, steps, allergens, preparation time)
 * 3. Smart Recipe Finder (Multi-ingredient search & pantry ingredient chips with match % ranking)
 * 4. Dietary & Allergy Filters (Gluten-Free, Dairy-Free, Nut-Free, etc.)
 * 5. Meal Logging (Log Breakfast, Lunch, Dinner, Snacks with 1-click recipe sync to Health Tracker)
 * 6. Daily Nutrition Summary & Insights (Calories, Protein, Carbs, Fat, Fiber progress)
 */

(function () {
  'use strict';

  const STORAGE_KEY_SAVED = 'strealth_saved_recipes';
  const STORAGE_KEY_MEALS = 'strealth_food_logs';

  // ─── 1. COMPREHENSIVE RECIPE DATABASE ──────────────────────────────────────

  const RECIPES = [
    {
      id: 1,
      name: 'Dal Palak (Spinach Lentil Curry)',
      emoji: '🥬',
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop&q=80',
      description: 'Iron-rich spinach lentil curry packed with plant protein and fiber.',
      calories: 195,
      protein: 11,
      carbs: 28,
      fat: 3.5,
      fiber: 6.5,
      time: 25,
      serves: 2,
      tags: ['indian-veg', 'iron-rich', 'high-fiber', 'high-protein', 'lunch', 'dinner', 'diabetes-friendly', 'heart-healthy', 'low-sodium'],
      allergens: [],
      ingredients: [
        '1 cup toor dal (pigeon pea lentils)',
        '2 cups fresh spinach leaves (chopped)',
        '1 ripe tomato (finely chopped)',
        '1 small onion (chopped)',
        '2 garlic cloves (minced)',
        '1 tsp cumin seeds (jeera)',
        '1/2 tsp turmeric powder',
        '1 tsp grated fresh ginger',
        '1/2 tsp rock salt / low sodium salt'
      ],
      steps: [
        'Wash toor dal and pressure cook with turmeric and 2 cups water for 3-4 whistles until soft.',
        'Heat a teaspoon of olive oil or ghee in a pan. Splutter cumin seeds.',
        'Sauté minced garlic, grated ginger, and chopped onions until translucent.',
        'Add chopped tomatoes and cook for 3 minutes until soft and pulpy.',
        'Add freshly chopped spinach and sauté for 4 minutes until wilted.',
        'Stir cooked dal into the spinach mixture, add 1/2 cup water, and simmer for 5 minutes.',
        'Garnish with fresh lemon juice and serve hot with brown rice or roti.'
      ]
    },
    {
      id: 2,
      name: 'Vegetable Oats Upma',
      emoji: '🥣',
      image: 'https://images.unsplash.com/photo-1505253758473-96b3015f240a?w=600&auto=format&fit=crop&q=80',
      description: 'Fiber-loaded slow-burning breakfast with crunchy vegetables and mustard tempering.',
      calories: 220,
      protein: 8.5,
      carbs: 37,
      fat: 4.5,
      fiber: 6.0,
      time: 15,
      serves: 1,
      tags: ['indian-veg', 'high-fiber', 'breakfast', 'weight-management', 'heart-healthy', 'diabetes-friendly'],
      allergens: [],
      ingredients: [
        '1 cup rolled oats',
        '1/2 cup mixed diced vegetables (carrots, French beans, green peas)',
        '1 tsp mustard seeds',
        '8 fresh curry leaves',
        '1 green chilli (slit lengthwise)',
        '1 tsp cold-pressed peanut or coconut oil',
        '1 tbsp fresh lemon juice',
        'Rock salt to taste'
      ],
      steps: [
        'Dry roast the rolled oats in a pan over medium heat for 3-4 minutes until aromatic. Set aside.',
        'Heat 1 tsp oil in the same pan. Add mustard seeds and let them crackle.',
        'Add curry leaves and green chilli; sauté for 20 seconds.',
        'Add mixed vegetables and splash 2 tbsp water; cover and cook for 3 minutes.',
        'Pour 1.5 cups water and salt. Bring to a rolling boil.',
        'Gradually stir in the roasted oats, stirring continuously to prevent lumps.',
        'Simmer for 3 minutes until soft and creamy. Squeeze lemon juice before serving.'
      ]
    },
    {
      id: 3,
      name: 'Paneer Tikka Skewers',
      emoji: '🧀',
      image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600&auto=format&fit=crop&q=80',
      description: 'High-protein grilled cottage cheese marinated in hung curd and aromatic spices.',
      calories: 290,
      protein: 19,
      carbs: 8.5,
      fat: 20,
      fiber: 2.0,
      time: 30,
      serves: 2,
      tags: ['indian-veg', 'high-protein', 'snack', 'pcos-friendly', 'weight-management', 'dinner'],
      allergens: ['Dairy'],
      ingredients: [
        '200g low-fat paneer (cubed)',
        '1/2 cup thick hung curd (Greek yogurt)',
        '1 bell pepper / capsicum (diced)',
        '1 small onion (petals separated)',
        '1 tsp Kashmiri red chilli powder',
        '1 tsp roasted cumin powder',
        '1 tsp kasuri methi (crushed)',
        '1 tsp ginger-garlic paste',
        '1/2 tsp chaat masala and lemon juice'
      ],
      steps: [
        'In a bowl, whisk hung curd with ginger-garlic paste, chilli powder, cumin, kasuri methi, and salt.',
        'Gently fold in paneer cubes, capsicum, and onion petals until well coated.',
        'Marinate for at least 20-30 minutes in refrigerator.',
        'Thread paneer and vegetables onto wooden skewers.',
        'Grill on a non-stick tawa or bake in an oven at 200°C for 15 minutes, flipping once.',
        'Sprinkle chaat masala, squeeze lemon, and serve with mint-coriander chutney.'
      ]
    },
    {
      id: 4,
      name: 'Sprouted Moong & Paneer Salad',
      emoji: '🥗',
      image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&auto=format&fit=crop&q=80',
      description: 'Enzyme-rich raw green gram sprouts with crunchy cucumber, pomegranate and paneer.',
      calories: 175,
      protein: 13,
      carbs: 22,
      fat: 4.0,
      fiber: 7.5,
      time: 10,
      serves: 2,
      tags: ['indian-veg', 'high-protein', 'iron-rich', 'high-fiber', 'breakfast', 'snack', 'weight-management', 'diabetes-friendly', 'pcos-friendly'],
      allergens: ['Dairy (optional paneer)'],
      ingredients: [
        '1.5 cups sprouted green gram (moong)',
        '50g fresh paneer (diced into mini cubes)',
        '1/2 cucumber (finely diced)',
        '1 small tomato (seeded and diced)',
        '2 tbsp fresh pomegranate seeds',
        '1 green chilli (finely minced)',
        '1 tbsp chopped coriander leaves',
        '1 tbsp lemon juice & pink Himalayan salt'
      ],
      steps: [
        'Steam the sprouted moong for 3 minutes if you prefer them soft, or use fresh raw sprouts.',
        'In a mixing bowl, combine sprouted moong, diced paneer, cucumber, and tomatoes.',
        'Add fresh coriander leaves, minced green chilli, and pomegranate seeds.',
        'Drizzle fresh lemon juice and season with pink salt and roasted cumin powder.',
        'Toss gently and serve immediately as a refreshing nutrient-packed salad.'
      ]
    },
    {
      id: 5,
      name: 'Moong Dal Cheela (Lentil Crêpe)',
      emoji: '🥞',
      image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600&auto=format&fit=crop&q=80',
      description: 'Crispy protein-rich savory pancake filled with grated paneer and herbs.',
      calories: 210,
      protein: 14,
      carbs: 26,
      fat: 5.5,
      fiber: 5.0,
      time: 20,
      serves: 1,
      tags: ['indian-veg', 'high-protein', 'breakfast', 'pcos-friendly', 'diabetes-friendly', 'weight-management'],
      allergens: [],
      ingredients: [
        '1 cup yellow moong dal (soaked 2 hours)',
        '1 green chilli and 1 inch fresh ginger',
        '1/4 tsp asafoetida (hing)',
        '3 tbsp grated paneer or tofu (for filling)',
        '2 tbsp finely chopped coriander',
        '1 tsp cold-pressed oil',
        'Salt to taste'
      ],
      steps: [
        'Drain soaked moong dal and blend with ginger, green chilli, hing, salt, and 1/4 cup water into a smooth batter.',
        'Heat a non-stick tawa over medium flame and brush with a few drops of oil.',
        'Pour a ladleful of batter in the center and spread outwards into a circular crêpe.',
        'Cook for 2 minutes until edges become golden and crisp.',
        'Sprinkle grated paneer and coriander in the center, fold in half, and serve hot with green chutney.'
      ]
    },
    {
      id: 6,
      name: 'Methi Ragi Dosa (Finger Millet Crêpe)',
      emoji: '🌾',
      image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80',
      description: 'Calcium-dense finger millet crêpes infused with iron-rich fresh fenugreek leaves.',
      calories: 185,
      protein: 6.5,
      carbs: 34,
      fat: 3.0,
      fiber: 7.0,
      time: 20,
      serves: 2,
      tags: ['indian-veg', 'iron-rich', 'high-fiber', 'breakfast', 'dinner', 'diabetes-friendly', 'heart-healthy', 'pcos-friendly'],
      allergens: [],
      ingredients: [
        '1 cup ragi flour (finger millet)',
        '1/4 cup rice flour or oats flour',
        '1/2 cup fresh methi (fenugreek) leaves (washed and chopped)',
        '1/4 cup sour curd or buttermilk',
        '1 green chilli (chopped)',
        '1/2 tsp cumin seeds',
        'Water for batter',
        'Salt to taste'
      ],
      steps: [
        'In a bowl, whisk ragi flour, rice flour, sour curd, and 1.5 cups water into a thin, lump-free batter.',
        'Add chopped methi leaves, cumin seeds, green chilli, and salt.',
        'Let the batter rest for 10 minutes.',
        'Heat a tawa on high. Pour batter from the perimeter toward center like rava dosa.',
        'Drizzle a few drops of oil and cook on medium flame for 3 minutes until crisp and lace-like.',
        'Fold and serve hot with coconut or tomato chutney.'
      ]
    },
    {
      id: 7,
      name: 'Palak Tofu / Paneer Bhurji',
      emoji: '🍳',
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop&q=80',
      description: 'Scrambled paneer or tofu tossed with sautéed spinach, turmeric, and cumin.',
      calories: 240,
      protein: 17,
      carbs: 9,
      fat: 15,
      fiber: 3.5,
      time: 15,
      serves: 2,
      tags: ['indian-veg', 'high-protein', 'iron-rich', 'breakfast', 'dinner', 'pcos-friendly', 'diabetes-friendly'],
      allergens: ['Dairy (if using paneer) / Soy (if using tofu)'],
      ingredients: [
        '150g crumbled paneer or firm tofu',
        '1.5 cups shredded baby spinach',
        '1 onion (diced)',
        '1 tomato (diced)',
        '1/2 tsp turmeric powder',
        '1/2 tsp garam masala',
        '1 tsp olive oil or ghee',
        'Salt and pepper to taste'
      ],
      steps: [
        'Heat oil in a skillet. Sauté onions until golden.',
        'Add tomatoes and cook until soft and fragrant.',
        'Add turmeric, garam masala, and shredded spinach; cook for 3 minutes until spinach wilts.',
        'Fold in crumbled paneer or tofu. Mix well and cook for another 3 minutes.',
        'Season with salt and black pepper. Serve with multigrain toast or phulka.'
      ]
    },
    {
      id: 8,
      name: 'Rajma & Brown Rice Bowl',
      emoji: '🍛',
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop&q=80',
      description: 'Heart-healthy complete amino acid protein meal cooked in home-style tomato gravy.',
      calories: 330,
      protein: 15,
      carbs: 55,
      fat: 4.5,
      fiber: 11.0,
      time: 35,
      serves: 2,
      tags: ['indian-veg', 'high-protein', 'high-fiber', 'iron-rich', 'lunch', 'dinner', 'heart-healthy', 'low-sodium'],
      allergens: [],
      ingredients: [
        '1 cup kidney beans (rajma, soaked overnight)',
        '1 cup cooked brown rice',
        '2 ripe tomatoes (pureed)',
        '1 onion (finely minced)',
        '1 tsp ginger-garlic paste',
        '1 tsp cumin seeds',
        '1 tsp coriander powder',
        '1/2 tsp low-sodium salt',
        '1 tsp ghee or mustard oil'
      ],
      steps: [
        'Pressure cook soaked rajma with 3 cups water and salt for 6 whistles until completely soft.',
        'In a pan, heat ghee and add cumin seeds. Add minced onions and brown them gently.',
        'Add ginger-garlic paste followed by tomato purée and ground spices.',
        'Simmer until oil starts separating from the masala.',
        'Add cooked rajma with its broth, mash a few beans to thicken gravy, and simmer 12 minutes.',
        'Serve warm with steamed brown rice and a side of sliced cucumber.'
      ]
    },
    {
      id: 9,
      name: 'Probiotic Curd Rice with Pomegranate',
      emoji: '🍚',
      image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&auto=format&fit=crop&q=80',
      description: 'Gut-nourishing probiotic comfort meal with mustard, curry leaves, and ruby pomegranate.',
      calories: 215,
      protein: 7.0,
      carbs: 35,
      fat: 5.0,
      fiber: 2.5,
      time: 12,
      serves: 2,
      tags: ['indian-veg', 'lunch', 'heart-healthy', 'easy-digestion', 'low-sodium'],
      allergens: ['Dairy'],
      ingredients: [
        '1 cup cooked soft rice',
        '1 cup fresh homemade curd (probiotic yogurt)',
        '2 tbsp milk',
        '1/2 cucumber (grated)',
        '2 tbsp fresh pomegranate pearls',
        '1 tsp mustard seeds and 6 curry leaves',
        '1/2 green chilli (minced)',
        '1 tsp oil & pinch of salt'
      ],
      steps: [
        'Gently mash warm cooked rice with a spoon.',
        'Mix in fresh curd, milk, and grated cucumber until rich and creamy.',
        'In a small tadka pan, heat 1 tsp oil. Splutter mustard seeds, curry leaves, and green chilli.',
        'Pour tempering over the curd rice and fold in gently.',
        'Garnish with pomegranate pearls and fresh coriander before serving.'
      ]
    },
    {
      id: 10,
      name: 'Besan & Vegetable Cheela',
      emoji: '🥞',
      image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600&auto=format&fit=crop&q=80',
      description: 'Chickpea flour savory crêpe loaded with carom seeds, grated carrots, and spinach.',
      calories: 165,
      protein: 9.5,
      carbs: 21,
      fat: 4.5,
      fiber: 4.5,
      time: 15,
      serves: 1,
      tags: ['indian-veg', 'high-protein', 'breakfast', 'weight-management', 'diabetes-friendly', 'pcos-friendly'],
      allergens: [],
      ingredients: [
        '1 cup besan (gram/chickpea flour)',
        '1/4 cup grated carrots',
        '1/4 cup finely shredded spinach',
        '1/4 tsp ajwain (carom seeds)',
        '1/4 tsp turmeric and pinch of hing',
        'Water for pouring consistency batter',
        'Salt and 1 tsp oil'
      ],
      steps: [
        'Whisk besan with water to form a smooth, lump-free batter of dosa consistency.',
        'Stir in grated carrots, shredded spinach, ajwain, turmeric, and salt.',
        'Heat a tawa, pour a ladleful, and spread gently into a round pancake.',
        'Cook on medium heat for 2-3 minutes until golden crisp on bottom.',
        'Flip and cook 2 minutes more. Serve warm with mint chutney.'
      ]
    },
    {
      id: 11,
      name: 'High-Fiber Fenugreek Thepla',
      emoji: '🫓',
      image: 'https://images.unsplash.com/photo-1505253758473-96b3015f240a?w=600&auto=format&fit=crop&q=80',
      description: 'Traditional Gujarati flatbread made with whole wheat, fresh methi leaves, and curd.',
      calories: 180,
      protein: 6.0,
      carbs: 29,
      fat: 4.5,
      fiber: 5.5,
      time: 25,
      serves: 2,
      tags: ['indian-veg', 'high-fiber', 'iron-rich', 'breakfast', 'pcos-friendly', 'diabetes-friendly'],
      allergens: ['Gluten', 'Dairy'],
      ingredients: [
        '1 cup whole wheat flour',
        '1/2 cup fresh methi leaves (washed and chopped)',
        '2 tbsp fresh curd',
        '1/2 tsp turmeric powder',
        '1/2 tsp carom seeds (ajwain)',
        '1 tsp sesame seeds (til)',
        '1 tsp oil and warm water for dough',
        'Pinch of salt'
      ],
      steps: [
        'Combine whole wheat flour, chopped methi, curd, turmeric, ajwain, sesame seeds, and salt.',
        'Knead into a soft dough adding warm water as required.',
        'Divide into small balls and roll out thinly.',
        'Roast on a hot tawa with a few drops of oil until light golden spots appear on both sides.',
        'Enjoy warm with green tea or plain curd.'
      ]
    },
    {
      id: 12,
      name: 'Superfood Quinoa Khichdi',
      emoji: '🍲',
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop&q=80',
      description: 'One-pot gut-friendly khichdi made with organic quinoa and yellow moong lentils.',
      calories: 235,
      protein: 12,
      carbs: 38,
      fat: 3.8,
      fiber: 6.0,
      time: 25,
      serves: 2,
      tags: ['indian-veg', 'high-protein', 'high-fiber', 'dinner', 'diabetes-friendly', 'heart-healthy', 'weight-management'],
      allergens: [],
      ingredients: [
        '1/2 cup quinoa (rinsed well)',
        '1/2 cup yellow moong dal',
        '1 cup mixed vegetables (beans, carrots, peas)',
        '1 tsp cumin seeds',
        '1/2 tsp turmeric powder and ginger paste',
        '1 tsp cow ghee or olive oil',
        '3 cups water & rock salt'
      ],
      steps: [
        'Rinse quinoa and moong dal thoroughly together.',
        'In a pressure cooker, heat 1 tsp ghee. Add cumin seeds and let them splutter.',
        'Add ginger paste and mixed vegetables; sauté for 2 minutes.',
        'Add rinsed quinoa, moong dal, turmeric, and 3 cups of water with salt.',
        'Close lid and cook for 3-4 whistles on medium flame.',
        'Let pressure release naturally. Stir and serve hot with roasted papad or curd.'
      ]
    }
  ];

  // ─── 2. CATEGORY FILTERS ──────────────────────────────────────────────────

  const CATEGORIES = [
    { label: 'All Recipes', value: 'all' },
    { label: '🥗 Indian Vegetarian', value: 'indian-veg' },
    { label: '💪 High-Protein', value: 'high-protein' },
    { label: '🩸 Iron-Rich', value: 'iron-rich' },
    { label: '🌾 High-Fibre', value: 'high-fiber' },
    { label: '🌅 Breakfast', value: 'breakfast' },
    { label: '🍲 Lunch & Dinner', value: 'lunch' },
    { label: '🩺 Diabetes-Conscious', value: 'diabetes-friendly' },
    { label: '❤️ Heart-Healthy', value: 'heart-healthy' },
    { label: '🧂 Low-Sodium', value: 'low-sodium' },
    { label: '🌸 PCOS-Conscious', value: 'pcos-friendly' },
    { label: '⚖️ Weight-Management', value: 'weight-management' }
  ];

  const COMMON_PANTRY = [
    'Paneer', 'Spinach', 'Oats', 'Curd', 'Moong Dal', 'Tomatoes',
    'Onion', 'Besan', 'Ragi', 'Quinoa', 'Methi', 'Rajma', 'Cucumber'
  ];

  // ─── 3. STATE MANAGEMENT ──────────────────────────────────────────────────

  let currentCategory = 'all';
  let searchQuery = '';
  let selectedIngredients = [];
  let allergyExclusions = []; // e.g. 'Dairy', 'Gluten'

  function getTodayKey() {
    return new Date().toISOString().slice(0, 10);
  }

  function getSavedIds() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY_SAVED) || '[]');
    } catch {
      return [];
    }
  }

  function toggleSave(id) {
    const list = getSavedIds();
    const idx = list.indexOf(id);
    if (idx === -1) list.push(id);
    else list.splice(idx, 1);
    localStorage.setItem(STORAGE_KEY_SAVED, JSON.stringify(list));
    renderView();
  }

  function loadFoodLogs() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY_MEALS) || '{}');
    } catch {
      return {};
    }
  }

  function saveFoodLogs(logs) {
    localStorage.setItem(STORAGE_KEY_MEALS, JSON.stringify(logs));
  }

  function getTodayMeals() {
    const logs = loadFoodLogs();
    const today = getTodayKey();
    if (!logs[today]) {
      logs[today] = [];
      saveFoodLogs(logs);
    }
    return logs[today];
  }

  function logMeal(mealItem) {
    const logs = loadFoodLogs();
    const today = getTodayKey();
    if (!logs[today]) logs[today] = [];
    
    logs[today].unshift({
      id: Date.now(),
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      ...mealItem
    });
    saveFoodLogs(logs);

    // Sync to Universal Health Tracker
    try {
      const htLogs = JSON.parse(localStorage.getItem('strealth_health_logs') || '{}');
      if (!htLogs[today]) {
        htLogs[today] = {
          date: today,
          water: 0, steps: 0, sleepHours: 0,
          meals: { breakfast: '', lunch: '', dinner: '', snacks: '' },
          workout: { done: false, type: '', duration: 0 },
          vitals: {}
        };
      }
      htLogs[today].meals = htLogs[today].meals || {};
      const mealTypeKey = (mealItem.mealType || 'lunch').toLowerCase();
      const existing = htLogs[today].meals[mealTypeKey];
      htLogs[today].meals[mealTypeKey] = existing ? `${existing}, ${mealItem.name}` : mealItem.name;
      localStorage.setItem('strealth_health_logs', JSON.stringify(htLogs));
    } catch (e) {
      console.warn('Health tracker sync error:', e);
    }

    renderView();
    showToast(`Logged "${mealItem.name}" to ${mealItem.mealType}! 🍽️`);
  }

  function deleteMeal(mealId) {
    const logs = loadFoodLogs();
    const today = getTodayKey();
    if (logs[today]) {
      logs[today] = logs[today].filter(m => m.id !== mealId);
      saveFoodLogs(logs);
      renderView();
      showToast('Meal removed from today’s log.');
    }
  }

  function showToast(msg) {
    const toast = document.getElementById('nutrition-toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 2500);
  }

  // ─── 4. SEARCH & FILTERING ENGINE ─────────────────────────────────────────

  function computeRecipeMatch(recipe) {
    if (selectedIngredients.length === 0) return { matches: 0, pct: 0 };
    const ingText = recipe.ingredients.join(' ').toLowerCase();
    let matches = 0;
    selectedIngredients.forEach(item => {
      if (ingText.includes(item.toLowerCase())) matches++;
    });
    const pct = Math.round((matches / selectedIngredients.length) * 100);
    return { matches, pct };
  }

  function getFilteredRecipes() {
    let list = RECIPES.filter(recipe => {
      // 1. Category filter
      if (currentCategory !== 'all') {
        if (currentCategory === 'lunch') {
          if (!recipe.tags.includes('lunch') && !recipe.tags.includes('dinner')) return false;
        } else if (!recipe.tags.includes(currentCategory)) {
          return false;
        }
      }

      // 2. Allergy exclusion filter
      if (allergyExclusions.length > 0) {
        const hasAllergen = allergyExclusions.some(allg => {
          return recipe.allergens.some(a => a.toLowerCase().includes(allg.toLowerCase()));
        });
        if (hasAllergen) return false;
      }

      // 3. Text search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const inName = recipe.name.toLowerCase().includes(q);
        const inDesc = recipe.description.toLowerCase().includes(q);
        const inTag = recipe.tags.some(t => t.includes(q));
        const inIng = recipe.ingredients.some(i => i.toLowerCase().includes(q));
        if (!inName && !inDesc && !inTag && !inIng) return false;
      }

      return true;
    });

    // If ingredient filter is active, rank by matching ingredient percentage
    if (selectedIngredients.length > 0) {
      list = list.map(recipe => ({
        ...recipe,
        matchData: computeRecipeMatch(recipe)
      })).filter(r => r.matchData.matches > 0);

      list.sort((a, b) => b.matchData.pct - a.matchData.pct);
    }

    return list;
  }

  // ─── 5. UI RENDERING ──────────────────────────────────────────────────────

  function renderView() {
    const mount = document.getElementById('nutrition-mount-point') || document.getElementById('nutrition-mount');
    if (!mount) return;

    const savedIds = getSavedIds();
    const todayMeals = getTodayMeals();
    const filteredRecipes = getFilteredRecipes();

    // Calculate Today's Totals
    const totalCals = todayMeals.reduce((acc, m) => acc + (m.calories || 0), 0);
    const totalP = todayMeals.reduce((acc, m) => acc + (m.protein || 0), 0);
    const totalC = todayMeals.reduce((acc, m) => acc + (m.carbs || 0), 0);
    const totalF = todayMeals.reduce((acc, m) => acc + (m.fat || 0), 0);
    const totalFib = todayMeals.reduce((acc, m) => acc + (m.fiber || 0), 0);

    const calGoal = 2000;
    const calPct = Math.min(100, Math.round((totalCals / calGoal) * 100));

    mount.innerHTML = `
      <div class="p-4 space-y-5 max-w-sm mx-auto">

        <!-- Health Section Sub-Nav Pills -->
        <div class="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <button type="button" onclick="window.switchView('myhealth')" class="px-3 py-1.5 rounded-xl bg-white text-gray-700 border border-gray-200 text-[11px] font-bold whitespace-nowrap hover:bg-gray-50">← Wellness Hub</button>
          <button type="button" class="px-3 py-1.5 rounded-xl bg-burgundy text-white text-[11px] font-bold whitespace-nowrap shadow-xs">🥗 Nutrition & Recipes</button>
          <button type="button" onclick="window.switchView('bloom')" class="px-3 py-1.5 rounded-xl bg-pink-50 text-pink-700 border border-pink-200 text-[11px] font-bold whitespace-nowrap hover:bg-pink-100">🌸 Bloom Care</button>
          <button type="button" onclick="window.switchView('mindcare')" class="px-3 py-1.5 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 text-[11px] font-bold whitespace-nowrap hover:bg-purple-100">🧘 MindCare</button>
        </div>

        <!-- Header -->
        <div class="flex items-center justify-between">
          <div>
            <div class="flex items-center gap-2">
              <span class="text-xs uppercase font-extrabold tracking-wider text-burgundy">Nutrition Kitchen</span>
              <span class="text-[10px] bg-amber-100 text-amber-800 font-semibold px-2 py-0.5 rounded-full">Whole Foods</span>
            </div>
            <h2 class="font-heading font-extrabold text-2xl text-gray-900">Recipes & Meals</h2>
          </div>
          <div class="w-10 h-10 rounded-2xl bg-burgundy flex items-center justify-center shadow-md">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
            </svg>
          </div>
        </div>

        <!-- 1. DAILY NUTRITION DASHBOARD & SUMMARY -->
        <div class="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="font-bold text-sm text-gray-900">📊 Today's Intake</h3>
            <span class="text-xs font-semibold text-burgundy">${totalCals} / ${calGoal} kcal</span>
          </div>

          <!-- Calorie progress bar -->
          <div class="h-2.5 bg-gray-100 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-amber-400 to-burgundy rounded-full transition-all duration-300" style="width: ${calPct}%"></div>
          </div>

          <!-- Macros Pills -->
          <div class="grid grid-cols-4 gap-1.5 text-center pt-1">
            <div class="bg-card-bg p-2 rounded-xl border border-gray-100">
              <span class="text-[9px] text-gray-400 font-bold block">Protein</span>
              <span class="text-xs font-extrabold text-blue-600">${totalP}g</span>
            </div>
            <div class="bg-card-bg p-2 rounded-xl border border-gray-100">
              <span class="text-[9px] text-gray-400 font-bold block">Carbs</span>
              <span class="text-xs font-extrabold text-amber-600">${totalC}g</span>
            </div>
            <div class="bg-card-bg p-2 rounded-xl border border-gray-100">
              <span class="text-[9px] text-gray-400 font-bold block">Fats</span>
              <span class="text-xs font-extrabold text-rose">${totalF}g</span>
            </div>
            <div class="bg-card-bg p-2 rounded-xl border border-gray-100">
              <span class="text-[9px] text-gray-400 font-bold block">Fibre</span>
              <span class="text-xs font-extrabold text-emerald-600">${totalFib}g</span>
            </div>
          </div>

          <!-- Today's Logged Meals Accordion/List -->
          <div class="pt-2 border-t border-gray-100">
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs font-bold text-gray-700">Meals Logged (${todayMeals.length})</span>
              <button onclick="window.nutritionModule.promptCustomMeal()" class="text-[10px] text-burgundy font-bold hover:underline">+ Log Custom Meal</button>
            </div>

            ${todayMeals.length === 0 ? `
              <p class="text-xs text-gray-400 italic text-center py-2">No meals logged yet today. Click "Log Meal" on any recipe below!</p>
            ` : `
              <div class="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                ${todayMeals.map(m => `
                  <div class="flex items-center justify-between p-2 rounded-xl bg-card-bg border border-gray-100 text-xs">
                    <div>
                      <span class="text-[10px] font-bold uppercase text-burgundy mr-1">${m.mealType}:</span>
                      <span class="font-semibold text-gray-800">${m.name}</span>
                      <span class="text-[10px] text-gray-400 block">${m.calories} cal | P:${m.protein}g C:${m.carbs}g F:${m.fat}g Fib:${m.fiber}g</span>
                    </div>
                    <button onclick="window.nutritionModule.deleteMealItem(${m.id})" class="text-gray-400 hover:text-red-600 p-1 font-bold text-xs">✕</button>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        </div>

        <!-- 2. SMART RECIPE FINDER (INGREDIENT SEARCH & PANTRY CHIPS) -->
        <div class="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-1.5">
              <span class="text-lg">🥕</span>
              <h3 class="font-bold text-sm text-gray-900">Smart Pantry Finder</h3>
            </div>
            ${selectedIngredients.length > 0 ? `
              <button onclick="window.nutritionModule.clearIngredients()" class="text-[10px] text-red-500 font-semibold hover:underline">Clear Selected</button>
            ` : ''}
          </div>
          <p class="text-xs text-gray-500 leading-relaxed">
            Select what you have at home (e.g. <em>paneer, spinach, oats, curd</em>) to discover recipes you can cook right now:
          </p>

          <!-- Selected Ingredients Input/Display -->
          <div class="flex gap-2">
            <input id="nut-ing-input" type="text" placeholder="Type ingredient & press Enter (e.g. paneer)"
              onkeydown="if(event.key==='Enter'){window.nutritionModule.addIngredientInput(this.value);this.value='';}"
              class="flex-1 p-2.5 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-burgundy outline-none">
            <button onclick="const el=document.getElementById('nut-ing-input');if(el.value){window.nutritionModule.addIngredientInput(el.value);el.value='';}"
              class="px-3.5 py-2 bg-burgundy text-white rounded-xl text-xs font-bold hover:opacity-90 transition-all">Add</button>
          </div>

          <!-- Quick Pantry Pills -->
          <div class="flex flex-wrap gap-1.5 pt-1">
            ${COMMON_PANTRY.map(item => {
              const active = selectedIngredients.includes(item.toLowerCase());
              return `
                <button onclick="window.nutritionModule.togglePantryChip('${item.toLowerCase()}')"
                  class="px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${
                    active ? 'bg-burgundy text-white border-burgundy shadow-xs' : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                  }">
                  ${active ? '✓ ' : '+ '} ${item}
                </button>
              `;
            }).join('')}
          </div>

          ${selectedIngredients.length > 0 ? `
            <div class="p-2.5 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-center justify-between">
              <span>Showing recipes matching: <strong>${selectedIngredients.join(', ')}</strong></span>
              <span class="text-[10px] bg-amber-200 font-bold px-2 py-0.5 rounded-full">${filteredRecipes.length} found</span>
            </div>
          ` : ''}
        </div>

        <!-- 3. SEARCH & ALLERGY FILTERS -->
        <div class="space-y-2">
          <!-- Text search -->
          <div class="relative">
            <input type="text" placeholder="Search recipes by name, tag, or ingredients..." value="${searchQuery}"
              oninput="window.nutritionModule.setSearchQuery(this.value)"
              class="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-white border border-gray-200 text-xs focus:ring-2 focus:ring-burgundy outline-none shadow-xs">
            <svg class="w-4 h-4 text-gray-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </div>

          <!-- Allergy Exclusions Toggle -->
          <div class="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            <span class="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex-shrink-0">Allergens:</span>
            ${['Dairy', 'Gluten', 'Nuts', 'Soy'].map(allg => {
              const excluded = allergyExclusions.includes(allg);
              return `
                <button onclick="window.nutritionModule.toggleAllergy('${allg}')"
                  class="px-2.5 py-1 rounded-xl text-[10px] font-bold border transition-all flex-shrink-0 ${
                    excluded ? 'bg-red-500 text-white border-red-500' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                  }">
                  ${excluded ? '🚫 No ' : 'Allow '} ${allg}
                </button>
              `;
            }).join('')}
          </div>

          <!-- Horizontal Category Filter Chips -->
          <div class="flex gap-1.5 overflow-x-auto pb-2 scrollbar-none">
            ${CATEGORIES.map(cat => `
              <button onclick="window.nutritionModule.setCategory('${cat.value}')"
                class="px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                  currentCategory === cat.value
                    ? 'bg-burgundy text-white border-burgundy shadow-xs'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }">
                ${cat.label}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- 4. RECIPES LIST -->
        <div class="space-y-4">
          <div class="flex items-center justify-between text-xs text-gray-500">
            <span>Showing <strong>${filteredRecipes.length}</strong> recipes</span>
            <span>Approx. values</span>
          </div>

          ${filteredRecipes.length === 0 ? `
            <div class="bg-white rounded-2xl p-8 text-center border border-gray-100 shadow-xs space-y-2">
              <span class="text-4xl">🍳</span>
              <h4 class="font-bold text-sm text-gray-800">No matching recipes found</h4>
              <p class="text-xs text-gray-400">Try removing some ingredient filters or search keywords.</p>
              <button onclick="window.nutritionModule.resetFilters()" class="mt-2 px-4 py-2 bg-burgundy text-white text-xs font-bold rounded-xl">Reset All Filters</button>
            </div>
          ` : `
            <div class="space-y-4">
              ${filteredRecipes.map(recipe => {
                const isSaved = savedIds.includes(recipe.id);
                const matchBadge = recipe.matchData ? `
                  <div class="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full mb-1">
                    🎯 ${recipe.matchData.matches} of ${selectedIngredients.length} ingredients matched (${recipe.matchData.pct}%)
                  </div>
                ` : '';

                return `
                  <div class="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-xs hover:shadow-md transition-all">
                    <!-- Image Banner -->
                    <div class="relative h-40 bg-gray-100 overflow-hidden">
                      <img src="${recipe.image}" alt="${recipe.name}" class="w-full h-full object-cover">
                      <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20"></div>
                      
                      <!-- Top Badges -->
                      <div class="absolute top-3 left-3 right-3 flex items-center justify-between">
                        <span class="bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-bold text-gray-800 shadow-sm flex items-center gap-1">
                          <span>${recipe.emoji}</span>
                          <span>${recipe.time}m</span>
                        </span>
                        <button onclick="window.nutritionModule.toggleSaveRecipe(${recipe.id})"
                          class="w-8 h-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-sm shadow-sm transition-transform active:scale-90 ${isSaved ? 'text-amber-500' : 'text-gray-400 hover:text-amber-500'}">
                          ${isSaved ? '★' : '☆'}
                        </button>
                      </div>

                      <!-- Bottom Image Title -->
                      <div class="absolute bottom-3 left-3 right-3 text-white">
                        <h4 class="font-heading font-extrabold text-base leading-snug drop-shadow-sm">${recipe.name}</h4>
                        <div class="text-[11px] text-white/90 flex gap-2 font-medium mt-0.5">
                          <span>🔥 ${recipe.calories} kcal</span>
                          <span>•</span>
                          <span>💪 ${recipe.protein}g protein</span>
                          <span>•</span>
                          <span>👥 Serves ${recipe.serves}</span>
                        </div>
                      </div>
                    </div>

                    <!-- Card Body -->
                    <div class="p-4 space-y-3">
                      ${matchBadge}
                      <p class="text-xs text-gray-600 leading-relaxed">${recipe.description}</p>

                      <!-- Tags -->
                      <div class="flex flex-wrap gap-1">
                        ${recipe.tags.slice(0, 3).map(t => `
                          <span class="text-[10px] bg-card-bg text-gray-600 px-2 py-0.5 rounded-md font-semibold border border-gray-100">${t.replace('-', ' ')}</span>
                        `).join('')}
                        ${recipe.allergens.length > 0 ? `
                          <span class="text-[10px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded-md font-bold border border-amber-200">⚠️ ${recipe.allergens.join(', ')}</span>
                        ` : ''}
                      </div>

                      <!-- Actions: View Recipe & Log Meal -->
                      <div class="grid grid-cols-2 gap-2 pt-1">
                        <button onclick="window.nutritionModule.openRecipeDetail(${recipe.id})"
                          class="py-2 px-3 bg-gray-50 hover:bg-gray-100 text-gray-800 rounded-xl text-xs font-bold border border-gray-200 transition-all text-center">
                          View Details 📖
                        </button>
                        <button onclick="window.nutritionModule.promptLogMealModal(${recipe.id})"
                          class="py-2 px-3 bg-burgundy text-white rounded-xl text-xs font-bold hover:opacity-90 transition-all text-center shadow-xs">
                          Log as Meal 🍽️
                        </button>
                      </div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>

        <!-- 5. MEDICAL DISCLAIMER FOOTER -->
        <div class="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex gap-2.5 items-start">
          <span class="text-base flex-shrink-0">⚠️</span>
          <p class="text-[11px] text-amber-800 leading-relaxed">
            <strong>Nutrition Disclaimer:</strong> All nutritional values (calories, macros, micronutrients) are approximate estimates derived from standardized food tables and standard portion sizes. These recipes are for general educational wellness and do not treat, cure, or diagnose any medical conditions. Please consult a registered clinical dietitian for personalized medical nutrition therapy.
          </p>
        </div>

        <!-- Modals Container -->
        <div id="recipe-modal-container"></div>
        <div id="log-meal-modal-container"></div>
        <div id="nutrition-toast" class="hidden fixed bottom-24 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-4 py-2.5 rounded-xl shadow-2xl z-50 font-semibold transition-all"></div>

      </div>
    `;
  }

  // ─── 6. DETAIL MODAL & LOGGING MODAL ──────────────────────────────────────

  function openRecipeDetail(recipeId) {
    const recipe = RECIPES.find(r => r.id === recipeId);
    if (!recipe) return;

    const modalEl = document.getElementById('recipe-modal-container');
    if (!modalEl) return;

    modalEl.innerHTML = `
      <div class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-3">
        <div class="bg-white rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto p-5 shadow-2xl space-y-4 animate-in slide-in-from-bottom-4">
          
          <div class="flex items-center justify-between pb-2 border-b border-gray-100">
            <div>
              <span class="text-xs font-bold text-burgundy uppercase tracking-wider">Recipe Card</span>
              <h3 class="font-heading font-extrabold text-lg text-gray-900">${recipe.name}</h3>
            </div>
            <button onclick="document.getElementById('recipe-modal-container').innerHTML=''"
              class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 font-bold">✕</button>
          </div>

          <div class="relative h-44 rounded-2xl overflow-hidden">
            <img src="${recipe.image}" alt="${recipe.name}" class="w-full h-full object-cover">
          </div>

          <!-- Nutritional Breakdown Table -->
          <div class="bg-card-bg p-3.5 rounded-2xl border border-gray-100">
            <h4 class="font-bold text-xs text-gray-800 mb-2 uppercase tracking-wider">Nutritional Breakdown (Per Serving)</h4>
            <div class="grid grid-cols-5 gap-1.5 text-center">
              <div class="bg-white p-2 rounded-xl border border-gray-100">
                <span class="text-[9px] text-gray-400 font-bold block">Energy</span>
                <span class="text-xs font-extrabold text-burgundy">${recipe.calories} kcal</span>
              </div>
              <div class="bg-white p-2 rounded-xl border border-gray-100">
                <span class="text-[9px] text-gray-400 font-bold block">Protein</span>
                <span class="text-xs font-extrabold text-blue-600">${recipe.protein}g</span>
              </div>
              <div class="bg-white p-2 rounded-xl border border-gray-100">
                <span class="text-[9px] text-gray-400 font-bold block">Carbs</span>
                <span class="text-xs font-extrabold text-amber-600">${recipe.carbs}g</span>
              </div>
              <div class="bg-white p-2 rounded-xl border border-gray-100">
                <span class="text-[9px] text-gray-400 font-bold block">Fats</span>
                <span class="text-xs font-extrabold text-rose">${recipe.fat}g</span>
              </div>
              <div class="bg-white p-2 rounded-xl border border-gray-100">
                <span class="text-[9px] text-gray-400 font-bold block">Fibre</span>
                <span class="text-xs font-extrabold text-emerald-600">${recipe.fiber}g</span>
              </div>
            </div>
          </div>

          <!-- Ingredients -->
          <div>
            <h4 class="font-bold text-xs text-gray-800 mb-1.5 uppercase tracking-wider">🛒 Ingredients (${recipe.ingredients.length})</h4>
            <ul class="space-y-1 bg-gray-50 p-3 rounded-2xl text-xs text-gray-700">
              ${recipe.ingredients.map(ing => `<li class="flex items-start gap-1.5"><span>•</span><span>${ing}</span></li>`).join('')}
            </ul>
          </div>

          <!-- Instructions -->
          <div>
            <h4 class="font-bold text-xs text-gray-800 mb-1.5 uppercase tracking-wider">👩‍🍳 Step-by-Step Preparation</h4>
            <div class="space-y-2">
              ${recipe.steps.map((st, idx) => `
                <div class="flex gap-2.5 items-start text-xs text-gray-700">
                  <span class="w-5 h-5 rounded-full bg-burgundy text-white font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">${idx + 1}</span>
                  <p class="leading-relaxed">${st}</p>
                </div>
              `).join('')}
            </div>
          </div>

          ${recipe.allergens.length > 0 ? `
            <div class="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
              ⚠️ <strong>Allergen Notice:</strong> Contains ${recipe.allergens.join(', ')}.
            </div>
          ` : ''}

          <!-- Quick Log Meal Button -->
          <button onclick="document.getElementById('recipe-modal-container').innerHTML='';window.nutritionModule.promptLogMealModal(${recipe.id})"
            class="w-full py-3 bg-burgundy text-white font-bold rounded-2xl text-xs hover:opacity-95 shadow-md">
            Log This Recipe as a Meal Today 🍽️
          </button>
        </div>
      </div>
    `;
  }

  function promptLogMealModal(recipeId) {
    const recipe = RECIPES.find(r => r.id === recipeId);
    if (!recipe) return;

    const modalEl = document.getElementById('log-meal-modal-container');
    if (!modalEl) return;

    modalEl.innerHTML = `
      <div class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-3">
        <div class="bg-white rounded-3xl w-full max-w-sm p-5 shadow-2xl space-y-4 animate-in slide-in-from-bottom-4">
          <div class="flex items-center justify-between pb-2 border-b border-gray-100">
            <div>
              <span class="text-xs font-bold text-burgundy uppercase">Quick Meal Log</span>
              <h3 class="font-heading font-extrabold text-base text-gray-900">${recipe.name}</h3>
            </div>
            <button onclick="document.getElementById('log-meal-modal-container').innerHTML=''" class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-bold">✕</button>
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-700 mb-1.5">Select Meal Time</label>
            <div class="grid grid-cols-2 gap-2">
              ${['Breakfast', 'Lunch', 'Dinner', 'Snacks'].map((mType, i) => `
                <button type="button" onclick="window.nutritionModule.selectMealType('${mType}')"
                  id="meal-type-btn-${mType}"
                  class="p-2.5 rounded-xl border text-xs font-bold transition-all ${i === 1 ? 'bg-burgundy text-white border-burgundy' : 'bg-gray-50 text-gray-700 border-gray-200'}">
                  ${mType}
                </button>
              `).join('')}
            </div>
            <input type="hidden" id="selected-meal-type-val" value="Lunch">
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-700 mb-1">Serving Size</label>
            <select id="log-serving-multiplier" class="w-full p-2.5 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-burgundy outline-none">
              <option value="1">1 Serving (${recipe.calories} kcal, ${recipe.protein}g protein)</option>
              <option value="1.5">1.5 Servings (${Math.round(recipe.calories * 1.5)} kcal)</option>
              <option value="2">2 Servings (${recipe.calories * 2} kcal)</option>
              <option value="0.5">Half Serving (${Math.round(recipe.calories * 0.5)} kcal)</option>
            </select>
          </div>

          <button onclick="window.nutritionModule.submitLoggedMeal(${recipe.id})"
            class="w-full py-3 bg-burgundy text-white rounded-2xl text-xs font-bold hover:opacity-95 shadow-md">
            Confirm & Add to Tracker 🍽️
          </button>
        </div>
      </div>
    `;
  }

  function promptCustomMeal() {
    const modalEl = document.getElementById('log-meal-modal-container');
    if (!modalEl) return;

    modalEl.innerHTML = `
      <div class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-3">
        <div class="bg-white rounded-3xl w-full max-w-sm p-5 shadow-2xl space-y-4 animate-in slide-in-from-bottom-4">
          <div class="flex items-center justify-between pb-2 border-b border-gray-100">
            <h3 class="font-heading font-extrabold text-base text-gray-900">Log Custom Meal</h3>
            <button onclick="document.getElementById('log-meal-modal-container').innerHTML=''" class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-bold">✕</button>
          </div>

          <div class="space-y-2">
            <div>
              <label class="block text-xs font-bold text-gray-700 mb-1">Meal Description</label>
              <input id="custom-meal-name" type="text" placeholder="e.g. 2 Rotis with Paneer Bhurji & Salad" class="w-full p-2.5 rounded-xl border border-gray-200 text-xs outline-none focus:ring-2 focus:ring-burgundy">
            </div>
            <div>
              <label class="block text-xs font-bold text-gray-700 mb-1">Meal Time</label>
              <select id="custom-meal-type" class="w-full p-2.5 rounded-xl border border-gray-200 text-xs outline-none">
                <option value="Breakfast">Breakfast</option>
                <option value="Lunch" selected>Lunch</option>
                <option value="Dinner">Dinner</option>
                <option value="Snacks">Snacks</option>
              </select>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="text-[10px] font-bold text-gray-500">Calories (kcal)</label>
                <input id="custom-meal-cals" type="number" placeholder="e.g. 350" class="w-full p-2 rounded-xl border border-gray-200 text-xs outline-none">
              </div>
              <div>
                <label class="text-[10px] font-bold text-gray-500">Protein (g)</label>
                <input id="custom-meal-protein" type="number" placeholder="e.g. 15" class="w-full p-2 rounded-xl border border-gray-200 text-xs outline-none">
              </div>
            </div>
          </div>

          <button onclick="window.nutritionModule.submitCustomMeal()" class="w-full py-3 bg-burgundy text-white rounded-2xl text-xs font-bold hover:opacity-95 shadow-md">
            Save Custom Meal 🍽️
          </button>
        </div>
      </div>
    `;
  }

  // ─── 7. EXPORTED API ──────────────────────────────────────────────────────

  window.nutritionModule = {
    render(containerId) {
      renderView();
    },
    setCategory(cat) {
      currentCategory = cat;
      renderView();
    },
    setSearchQuery(q) {
      searchQuery = q;
      renderView();
    },
    addIngredientInput(val) {
      if (!val) return;
      const terms = val.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
      terms.forEach(t => {
        if (!selectedIngredients.includes(t)) selectedIngredients.push(t);
      });
      renderView();
    },
    togglePantryChip(item) {
      const idx = selectedIngredients.indexOf(item);
      if (idx === -1) selectedIngredients.push(item);
      else selectedIngredients.splice(idx, 1);
      renderView();
    },
    clearIngredients() {
      selectedIngredients = [];
      renderView();
    },
    toggleAllergy(allg) {
      const idx = allergyExclusions.indexOf(allg);
      if (idx === -1) allergyExclusions.push(allg);
      else allergyExclusions.splice(idx, 1);
      renderView();
    },
    resetFilters() {
      currentCategory = 'all';
      searchQuery = '';
      selectedIngredients = [];
      allergyExclusions = [];
      renderView();
    },
    toggleSaveRecipe(id) {
      toggleSave(id);
    },
    openRecipeDetail,
    promptLogMealModal,
    promptCustomMeal,
    selectMealType(type) {
      document.getElementById('selected-meal-type-val').value = type;
      ['Breakfast', 'Lunch', 'Dinner', 'Snacks'].forEach(m => {
        const btn = document.getElementById(`meal-type-btn-${m}`);
        if (btn) {
          if (m === type) {
            btn.className = 'p-2.5 rounded-xl border text-xs font-bold transition-all bg-burgundy text-white border-burgundy';
          } else {
            btn.className = 'p-2.5 rounded-xl border text-xs font-bold transition-all bg-gray-50 text-gray-700 border-gray-200';
          }
        }
      });
    },
    submitLoggedMeal(recipeId) {
      const recipe = RECIPES.find(r => r.id === recipeId);
      if (!recipe) return;

      const mealType = document.getElementById('selected-meal-type-val')?.value || 'Lunch';
      const mult = parseFloat(document.getElementById('log-serving-multiplier')?.value || '1');

      logMeal({
        name: recipe.name,
        mealType: mealType,
        calories: Math.round(recipe.calories * mult),
        protein: Math.round(recipe.protein * mult * 10) / 10,
        carbs: Math.round(recipe.carbs * mult * 10) / 10,
        fat: Math.round(recipe.fat * mult * 10) / 10,
        fiber: Math.round(recipe.fiber * mult * 10) / 10
      });

      document.getElementById('log-meal-modal-container').innerHTML = '';
    },
    submitCustomMeal() {
      const name = document.getElementById('custom-meal-name')?.value.trim();
      if (!name) {
        alert('Please enter a meal description.');
        return;
      }
      const mealType = document.getElementById('custom-meal-type')?.value || 'Lunch';
      const cals = parseInt(document.getElementById('custom-meal-cals')?.value || '250', 10);
      const protein = parseFloat(document.getElementById('custom-meal-protein')?.value || '10');

      logMeal({
        name,
        mealType,
        calories: cals,
        protein,
        carbs: Math.round(cals * 0.12),
        fat: Math.round(cals * 0.04),
        fiber: 3.5
      });

      document.getElementById('log-meal-modal-container').innerHTML = '';
    },
    deleteMealItem(id) {
      deleteMeal(id);
    }
  };

})();

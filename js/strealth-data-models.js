/**
 * STREALTh Data Models & Storage Layer
 * Pure Vanilla JS — localStorage backed
 * Prefix: "strealth_" (distinct from legacy "stealth_" / "whisper_" keys)
 */

;(function (window) {
  'use strict';

  /* ============================================================
   * 0. STORAGE KEY REGISTRY
   * ============================================================ */
  const KEYS = {
    HEALTH_LOGS          : 'strealth_health_logs',
    BMI_HISTORY          : 'strealth_bmi_history',
    FOOD_LOGS            : 'strealth_food_logs',
    MINDCARE_LOGS        : 'strealth_mindcare_logs',
    FAMILY_CIRCLE        : 'strealth_family_circle',
    AI_CONVERSATIONS     : 'strealth_ai_conversations',
    INTELLIGENCE_REPORTS : 'strealth_intelligence_reports',
    USER_GOALS           : 'strealth_user_goals',
    BADGES               : 'strealth_badges',
  };

  /* ============================================================
   * 1. TINY STORAGE HELPERS
   * ============================================================ */
  function _get(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.error('[STREALTh] _get error', key, e);
      return null;
    }
  }

  function _set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('[STREALTh] _set error', key, e);
      return false;
    }
  }

  function _today() {
    return new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
  }

  function _uuid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0;
      return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    });
  }

  function _clamp(val, min, max) {
    return Math.min(Math.max(Number(val) || 0, min), max);
  }

  /* ============================================================
   * 2. RECIPE DATABASE  — window.strealthRecipeDB
   * ============================================================ */
  const strealthRecipeDB = [
    {
      id          : 'recipe_dal_palak',
      name        : 'Dal Palak',
      emoji       : '🍲',
      description : 'A nourishing lentil and spinach curry packed with plant-based iron and protein, spiced with cumin and turmeric.',
      category    : ['lunch', 'dinner'],
      tags        : ['iron-rich', 'high-protein', 'gluten-free', 'vegan'],
      calories    : 210,
      protein     : 13,
      carbs       : 28,
      fat         : 5,
      fiber       : 9,
      cookTime    : '30 min',
      servings    : 2,
      ingredients : [
        '1 cup yellow moong dal (rinsed)',
        '2 cups fresh spinach (palak), chopped',
        '1 medium onion, finely chopped',
        '1 tomato, chopped',
        '1 tsp cumin seeds',
        '½ tsp turmeric powder',
        '1 tsp coriander powder',
        '½ tsp red chilli powder',
        '1 tbsp ghee or olive oil',
        'Salt to taste',
        'Fresh coriander for garnish',
      ],
      steps : [
        'Pressure cook dal with 2.5 cups water and turmeric for 3 whistles. Let pressure release.',
        'Heat ghee in a pan; add cumin seeds and let them splutter.',
        'Add onions and sauté until golden. Add tomatoes and cook until soft.',
        'Add coriander powder, red chilli, and salt; cook 2 min.',
        'Add spinach and sauté until wilted (2–3 min).',
        'Pour in cooked dal, mix well, and simmer 5 min. Garnish with coriander.',
      ],
      allergens    : ['none'],
      dietaryNotes : 'Suitable for vegetarians and vegans. Use ghee for vegetarian or oil for vegan version.',
    },
    {
      id          : 'recipe_oats_upma',
      name        : 'Oats Upma',
      emoji       : '🥣',
      description : 'A quick, fiber-rich savory porridge made with rolled oats and colorful vegetables — a healthier spin on classic upma.',
      category    : ['breakfast'],
      tags        : ['fiber-rich', 'low-fat', 'quick', 'vegetarian', 'breakfast'],
      calories    : 185,
      protein     : 7,
      carbs       : 30,
      fat         : 4,
      fiber       : 6,
      cookTime    : '15 min',
      servings    : 2,
      ingredients : [
        '1 cup rolled oats',
        '1 small carrot, finely diced',
        '¼ cup green peas (fresh or frozen)',
        '1 small onion, chopped',
        '1 green chilli, slit',
        '8–10 curry leaves',
        '1 tsp mustard seeds',
        '1 tsp oil',
        '½ tsp ginger, grated',
        'Salt & lemon juice to taste',
      ],
      steps : [
        'Dry roast oats in a pan on medium heat for 3 min until lightly golden. Set aside.',
        'Heat oil; add mustard seeds, curry leaves, and green chilli.',
        'Add onion and ginger; sauté until translucent.',
        'Add carrot and peas; cook 3 min.',
        'Pour 1.5 cups water, add salt, bring to boil.',
        'Stir in roasted oats; cook 3–4 min stirring until absorbed. Squeeze lemon and serve.',
      ],
      allergens    : ['gluten (oats)'],
      dietaryNotes : 'Use certified gluten-free oats if celiac. Low glycemic index option.',
    },
    {
      id          : 'recipe_paneer_tikka',
      name        : 'Paneer Tikka',
      emoji       : '🧀',
      description : 'Marinated cottage cheese cubes grilled to smoky perfection — a high-protein snack or starter loved across India.',
      category    : ['snack', 'starter'],
      tags        : ['high-protein', 'gluten-free', 'vegetarian', 'low-carb'],
      calories    : 290,
      protein     : 20,
      carbs       : 10,
      fat         : 18,
      fiber       : 2,
      cookTime    : '25 min',
      servings    : 2,
      ingredients : [
        '250 g paneer, cubed',
        '½ cup hung curd (Greek yoghurt)',
        '1 tsp red chilli powder',
        '1 tsp cumin powder',
        '1 tsp garam masala',
        '1 tsp ginger-garlic paste',
        '1 tbsp lemon juice',
        '1 tbsp oil',
        '½ capsicum (bell pepper), cubed',
        'Chaat masala for sprinkling',
        'Salt to taste',
      ],
      steps : [
        'Mix curd, chilli powder, cumin, garam masala, ginger-garlic paste, lemon juice, oil, and salt into a smooth marinade.',
        'Add paneer and capsicum; coat well. Marinate at least 20 min (or refrigerate overnight).',
        'Thread onto skewers alternating paneer and capsicum.',
        'Grill on a hot pan or oven at 220 °C for 10–12 min, turning halfway.',
        'Sprinkle chaat masala and serve with mint chutney.',
      ],
      allergens    : ['dairy'],
      dietaryNotes : 'Rich in calcium and complete protein. Avoid if lactose intolerant.',
    },
    {
      id          : 'recipe_moong_dal_chilla',
      name        : 'Moong Dal Chilla',
      emoji       : '🫓',
      description : 'Savory green moong dal pancakes — naturally gluten-free, protein-dense, and ready in minutes.',
      category    : ['breakfast', 'snack'],
      tags        : ['high-protein', 'gluten-free', 'vegan', 'quick', 'breakfast'],
      calories    : 170,
      protein     : 11,
      carbs       : 24,
      fat         : 3,
      fiber       : 5,
      cookTime    : '20 min',
      servings    : 4,
      ingredients : [
        '1 cup whole moong dal (soaked 4–6 hr)',
        '1 green chilli',
        '½ tsp ginger, grated',
        '¼ tsp asafoetida (hing)',
        '1 small onion, finely chopped',
        '2 tbsp fresh coriander, chopped',
        'Salt to taste',
        'Oil for cooking',
      ],
      steps : [
        'Drain soaked moong dal. Blend with green chilli, ginger, and ¼ cup water to a smooth batter.',
        'Mix in onion, coriander, hing, and salt.',
        'Heat a non-stick pan, grease lightly.',
        'Pour a ladleful of batter; spread into a thin circle.',
        'Cook on medium heat 2–3 min per side until golden. Repeat.',
        'Serve with green chutney.',
      ],
      allergens    : ['none'],
      dietaryNotes : 'Excellent for PCOS management — high protein, low GI. Vegan-friendly.',
    },
    {
      id          : 'recipe_vegetable_khichdi',
      name        : 'Vegetable Khichdi',
      emoji       : '🍚',
      description : 'The ultimate comfort food — a balanced one-pot meal of rice, lentils, and vegetables with gentle spicing.',
      category    : ['lunch', 'dinner'],
      tags        : ['balanced', 'gluten-free', 'easy-to-digest', 'vegan'],
      calories    : 240,
      protein     : 10,
      carbs       : 40,
      fat         : 5,
      fiber       : 7,
      cookTime    : '25 min',
      servings    : 3,
      ingredients : [
        '½ cup rice',
        '½ cup moong dal (yellow, split)',
        '1 small carrot, diced',
        '¼ cup cauliflower florets',
        '¼ cup green peas',
        '1 tsp ghee',
        '½ tsp cumin seeds',
        '½ tsp turmeric',
        '1 bay leaf',
        'Salt to taste',
        '3 cups water',
      ],
      steps : [
        'Rinse rice and dal together; soak 10 min.',
        'Heat ghee in pressure cooker; add cumin and bay leaf.',
        'Add vegetables; sauté 2 min.',
        'Add soaked rice-dal mix, turmeric, salt, and 3 cups water.',
        'Pressure cook 3 whistles. Let rest 5 min before opening.',
        'Mash lightly and serve warm with a drizzle of ghee.',
      ],
      allergens    : ['none (use oil instead of ghee for vegan)'],
      dietaryNotes : 'Easily digestible; ideal for recovery days or upset stomach. Ayurvedic staple.',
    },
    {
      id          : 'recipe_ragi_dosa',
      name        : 'Ragi Dosa',
      emoji       : '🫔',
      description : 'Crispy finger millet dosa — naturally calcium-rich, gluten-free, and a wholesome alternative to regular dosa.',
      category    : ['breakfast'],
      tags        : ['calcium-rich', 'gluten-free', 'vegan', 'breakfast', 'fiber-rich'],
      calories    : 160,
      protein     : 5,
      carbs       : 29,
      fat         : 2,
      fiber       : 4,
      cookTime    : '20 min',
      servings    : 4,
      ingredients : [
        '1 cup ragi (finger millet) flour',
        '¼ cup rice flour',
        '¼ cup sour buttermilk or water',
        '1 small onion, finely chopped',
        '2 tbsp fresh coriander, chopped',
        '1 green chilli, finely chopped',
        '½ tsp cumin seeds',
        'Salt to taste',
        'Oil for cooking',
      ],
      steps : [
        'Mix ragi flour and rice flour. Add buttermilk/water gradually to form a smooth, thin, pourable batter.',
        'Stir in onion, coriander, chilli, cumin, and salt. Rest 10 min.',
        'Heat a non-stick pan; grease lightly.',
        'Pour batter, spread thin (like rava dosa — pour and spread by tilting pan).',
        'Drizzle oil on edges; cook until crispy and edges lift.',
        'Serve hot with coconut chutney or sambar.',
      ],
      allergens    : ['none'],
      dietaryNotes : 'Excellent source of calcium — good for bone health and iron deficiency anaemia.',
    },
    {
      id          : 'recipe_palak_paneer',
      name        : 'Palak Paneer',
      emoji       : '🥬',
      description : 'Classic spinach and cottage cheese curry — a powerhouse of iron and protein beloved across India.',
      category    : ['lunch', 'dinner'],
      tags        : ['iron-rich', 'high-protein', 'gluten-free', 'vegetarian'],
      calories    : 270,
      protein     : 17,
      carbs       : 15,
      fat         : 16,
      fiber       : 5,
      cookTime    : '30 min',
      servings    : 3,
      ingredients : [
        '250 g paneer, cubed',
        '3 cups spinach (palak), blanched',
        '1 onion, finely chopped',
        '2 tomatoes, pureed',
        '1 tsp ginger-garlic paste',
        '1 tsp cumin seeds',
        '1 tsp garam masala',
        '½ tsp turmeric',
        '2 tbsp cream or cashew paste (optional)',
        '1 tbsp oil',
        'Salt to taste',
      ],
      steps : [
        'Blanch spinach in boiling water 2 min; drain and blend to a smooth puree.',
        'Heat oil; add cumin seeds, then onion. Cook until golden.',
        'Add ginger-garlic paste; sauté 1 min. Add tomato puree; cook until oil separates.',
        'Add turmeric, garam masala, salt; cook 2 min.',
        'Pour in spinach puree; simmer 5 min.',
        'Add paneer cubes and cream/cashew paste; simmer 3 min. Serve with roti or rice.',
      ],
      allergens    : ['dairy'],
      dietaryNotes : 'Rich in Vitamin C (spinach) which enhances iron absorption from both spinach and paneer.',
    },
    {
      id          : 'recipe_sprouts_salad',
      name        : 'Sprouts Salad',
      emoji       : '🌱',
      description : 'A crunchy, no-cook salad loaded with sprouted lentils, fresh veggies, and a tangy chaat-style dressing.',
      category    : ['breakfast', 'snack'],
      tags        : ['high-fiber', 'vegan', 'gluten-free', 'no-cook', 'weight-loss'],
      calories    : 140,
      protein     : 9,
      carbs       : 22,
      fat         : 2,
      fiber       : 8,
      cookTime    : '10 min',
      servings    : 2,
      ingredients : [
        '1 cup mixed sprouts (moong, chana, moth)',
        '1 small cucumber, diced',
        '1 small tomato, diced',
        '½ small onion, finely chopped',
        '1 green chilli, finely chopped (optional)',
        '2 tbsp fresh coriander',
        '1 tbsp lemon juice',
        '¼ tsp chaat masala',
        '¼ tsp black salt',
        'Pomegranate arils for garnish (optional)',
      ],
      steps : [
        'Steam sprouts lightly for 2–3 min if preferred softer, or use raw for maximum nutrition.',
        'Combine sprouts, cucumber, tomato, and onion in a bowl.',
        'Add chilli, coriander, lemon juice, chaat masala, and black salt.',
        'Toss well. Garnish with pomegranate arils.',
        'Serve immediately.',
      ],
      allergens    : ['none'],
      dietaryNotes : 'Excellent for weight management and gut health. Enzymes from sprouts aid digestion.',
    },
    {
      id          : 'recipe_curd_rice',
      name        : 'Curd Rice',
      emoji       : '🍶',
      description : 'A cooling South Indian probiotic classic — tempered curd mixed with soft rice and curry leaves.',
      category    : ['lunch', 'dinner'],
      tags        : ['probiotic', 'gluten-free', 'gut-health', 'easy-to-digest', 'vegetarian'],
      calories    : 200,
      protein     : 7,
      carbs       : 35,
      fat         : 4,
      fiber       : 1,
      cookTime    : '15 min',
      servings    : 2,
      ingredients : [
        '1 cup cooked rice (slightly mushy)',
        '¾ cup fresh curd (plain yoghurt)',
        '2 tbsp milk',
        '1 tsp oil or ghee',
        '½ tsp mustard seeds',
        '8–10 curry leaves',
        '1 dried red chilli',
        '1 tsp ginger, grated',
        '2 tbsp pomegranate arils or grapes (optional)',
        'Salt to taste',
        'Fresh coriander to garnish',
      ],
      steps : [
        'Mash cooked rice slightly; mix in curd and milk until creamy. Add salt.',
        'Heat oil; add mustard seeds until they splutter.',
        'Add curry leaves, dried red chilli, and ginger; sauté 30 sec.',
        'Pour tempering over curd rice; mix gently.',
        'Top with pomegranate arils and coriander. Serve at room temperature or chilled.',
      ],
      allergens    : ['dairy'],
      dietaryNotes : 'Rich in probiotics — excellent for gut microbiome. Cooling food ideal in summer.',
    },
    {
      id          : 'recipe_besan_cheela',
      name        : 'Besan Cheela',
      emoji       : '🥞',
      description : 'High-protein chickpea flour pancakes flavored with herbs and spices — a fitness-friendly Indian staple.',
      category    : ['breakfast', 'snack'],
      tags        : ['high-protein', 'gluten-free', 'vegan', 'quick', 'breakfast'],
      calories    : 180,
      protein     : 10,
      carbs       : 24,
      fat         : 4,
      fiber       : 5,
      cookTime    : '15 min',
      servings    : 3,
      ingredients : [
        '1 cup besan (chickpea flour)',
        '¼ cup water (adjust for batter consistency)',
        '1 small onion, finely chopped',
        '1 small tomato, finely chopped',
        '2 tbsp fresh coriander',
        '1 green chilli, chopped',
        '½ tsp cumin powder',
        '¼ tsp turmeric',
        '½ tsp red chilli powder',
        'Salt to taste',
        'Oil for cooking',
      ],
      steps : [
        'Whisk besan with water to a smooth, lump-free batter (consistency of dosa batter).',
        'Mix in onion, tomato, coriander, chilli, and all spices.',
        'Heat a non-stick pan; grease lightly.',
        'Pour a ladle of batter; spread into a circle.',
        'Cook 2–3 min until edges turn crisp; flip and cook 1–2 min more.',
        'Serve hot with green chutney or low-fat yoghurt.',
      ],
      allergens    : ['legumes (chickpea)'],
      dietaryNotes : 'Naturally gluten-free. Rich in plant protein and B-vitamins. Good for PCOS management.',
    },
    {
      id          : 'recipe_methi_thepla',
      name        : 'Methi Thepla',
      emoji       : '🫓',
      description : 'Gujarati flatbread made with fresh fenugreek leaves — a fiber-rich, spiced on-the-go meal.',
      category    : ['breakfast', 'snack'],
      tags        : ['fiber-rich', 'iron-rich', 'vegetarian', 'breakfast'],
      calories    : 150,
      protein     : 5,
      carbs       : 24,
      fat         : 4,
      fiber       : 4,
      cookTime    : '25 min',
      servings    : 4,
      ingredients : [
        '1 cup whole wheat flour (atta)',
        '½ cup fresh methi (fenugreek) leaves, finely chopped',
        '2 tbsp besan (chickpea flour)',
        '¼ cup low-fat curd',
        '1 tsp oil',
        '½ tsp turmeric',
        '½ tsp red chilli powder',
        '½ tsp cumin seeds',
        'Salt to taste',
        'Oil for cooking',
      ],
      steps : [
        'Combine atta, besan, methi leaves, and all spices in a bowl.',
        'Add curd and 1 tsp oil; knead into a soft dough adding water as needed.',
        'Rest dough 10 min. Divide into 8 equal balls.',
        'Roll each ball thin (thinner than regular roti).',
        'Cook on a hot tawa 1–2 min per side, pressing gently, with a little oil.',
        'Serve with curd or pickle. Store in an airtight box for travel.',
      ],
      allergens    : ['gluten (wheat)', 'dairy (curd)'],
      dietaryNotes : 'Fenugreek helps regulate blood sugar. Great for diabetic and PCOS management.',
    },
    {
      id          : 'recipe_rajma_chawal',
      name        : 'Rajma Chawal',
      emoji       : '🫘',
      description : 'Kidney beans in a rich tomato-onion gravy served over steamed rice — North India\'s ultimate comfort protein meal.',
      category    : ['lunch', 'dinner'],
      tags        : ['high-protein', 'high-carbs', 'iron-rich', 'vegan', 'gluten-free'],
      calories    : 320,
      protein     : 14,
      carbs       : 55,
      fat         : 5,
      fiber       : 10,
      cookTime    : '40 min',
      servings    : 3,
      ingredients : [
        '1 cup rajma (kidney beans), soaked overnight',
        '1 cup basmati rice',
        '1 large onion, pureed',
        '2 large tomatoes, pureed',
        '1 tsp ginger-garlic paste',
        '1 tsp cumin seeds',
        '1 tsp coriander powder',
        '1 tsp garam masala',
        '½ tsp turmeric',
        '1 tbsp oil',
        'Salt to taste',
        'Fresh coriander to garnish',
      ],
      steps : [
        'Pressure cook soaked rajma with 3 cups water and salt for 5–6 whistles until soft. Reserve cooking water.',
        'Heat oil; add cumin seeds until they crackle.',
        'Add onion puree; cook 8–10 min until deep golden.',
        'Add ginger-garlic paste; cook 2 min. Add tomato puree; cook until oil separates.',
        'Add all spices; cook 2 min. Add cooked rajma with its water; simmer 15 min.',
        'Cook rice separately. Serve rajma over rice, garnished with coriander and a lemon wedge.',
      ],
      allergens    : ['legumes (kidney beans)'],
      dietaryNotes : 'Complete protein when paired with rice (amino acid complementation). Vegan and gluten-free.',
    },
  ];

  /* ============================================================
   * 3. HEALTH TRACKER — window.strealthHealthTracker
   * ============================================================ */
  const strealthHealthTracker = {
    _load() {
      return _get(KEYS.HEALTH_LOGS) || {};
    },
    _save(logs) {
      return _set(KEYS.HEALTH_LOGS, logs);
    },

    getTodayLog() {
      try {
        const logs = this._load();
        return logs[_today()] || null;
      } catch (e) {
        console.error('[strealthHealthTracker] getTodayLog error', e);
        return null;
      }
    },

    saveHealthLog(data) {
      try {
        if (!data || typeof data !== 'object') throw new Error('Invalid data');
        const logs  = this._load();
        const date  = data.date || _today();
        const entry = {
          date,
          waterMl         : _clamp(data.waterMl, 0, 10000),
          steps           : _clamp(data.steps, 0, 100000),
          weightKg        : data.weightKg   ? _clamp(data.weightKg, 10, 500) : null,
          bpSystolic      : data.bpSystolic  ? _clamp(data.bpSystolic, 50, 300) : null,
          bpDiastolic     : data.bpDiastolic ? _clamp(data.bpDiastolic, 30, 200) : null,
          glucoseMgdl     : data.glucoseMgdl ? _clamp(data.glucoseMgdl, 20, 800) : null,
          heartRate       : data.heartRate   ? _clamp(data.heartRate, 20, 300) : null,
          headacheEpisode : !!data.headacheEpisode,
          energyLevel     : _clamp(data.energyLevel, 1, 5),
          updatedAt       : new Date().toISOString(),
        };
        logs[date] = entry;
        this._save(logs);
        return { success: true, entry };
      } catch (e) {
        console.error('[strealthHealthTracker] saveHealthLog error', e);
        return { success: false, error: e.message };
      }
    },

    getLogsForRange(startDate, endDate) {
      try {
        const logs   = this._load();
        const start  = new Date(startDate);
        const end    = new Date(endDate);
        return Object.values(logs).filter(function (log) {
          const d = new Date(log.date);
          return d >= start && d <= end;
        }).sort(function (a, b) { return a.date.localeCompare(b.date); });
      } catch (e) {
        console.error('[strealthHealthTracker] getLogsForRange error', e);
        return [];
      }
    },

    deleteLog(date) {
      try {
        const logs = this._load();
        if (!logs[date]) return { success: false, error: 'Log not found' };
        delete logs[date];
        this._save(logs);
        return { success: true };
      } catch (e) {
        console.error('[strealthHealthTracker] deleteLog error', e);
        return { success: false, error: e.message };
      }
    },
  };

  /* ============================================================
   * 4. BMI CALCULATOR — window.strealthBMI
   * ============================================================ */
  const strealthBMI = {
    calculate(weightKg, heightCm) {
      try {
        const w = Number(weightKg);
        const h = Number(heightCm) / 100; // metres
        if (!w || !h || w <= 0 || h <= 0) throw new Error('Invalid inputs');
        const bmi = parseFloat((w / (h * h)).toFixed(1));
        let category, color;
        if      (bmi < 18.5) { category = 'Underweight'; color = '#3B82F6'; }
        else if (bmi < 25.0) { category = 'Normal weight'; color = '#22C55E'; }
        else if (bmi < 30.0) { category = 'Overweight'; color = '#F59E0B'; }
        else                  { category = 'Obese'; color = '#EF4444'; }
        return { bmi, category, color };
      } catch (e) {
        console.error('[strealthBMI] calculate error', e);
        return null;
      }
    },

    saveRecord(weightKg, heightCm) {
      try {
        const result = this.calculate(weightKg, heightCm);
        if (!result) throw new Error('Calculation failed');
        const records = _get(KEYS.BMI_HISTORY) || [];
        records.push({
          id        : _uuid(),
          date      : _today(),
          weightKg  : parseFloat(Number(weightKg).toFixed(1)),
          heightCm  : parseFloat(Number(heightCm).toFixed(1)),
          bmi       : result.bmi,
          category  : result.category,
          recordedAt: new Date().toISOString(),
        });
        _set(KEYS.BMI_HISTORY, records);
        return { success: true, record: records[records.length - 1] };
      } catch (e) {
        console.error('[strealthBMI] saveRecord error', e);
        return { success: false, error: e.message };
      }
    },

    getHistory() {
      try {
        const records = _get(KEYS.BMI_HISTORY) || [];
        return records.slice().sort(function (a, b) { return a.date.localeCompare(b.date); });
      } catch (e) {
        console.error('[strealthBMI] getHistory error', e);
        return [];
      }
    },

    convertLbsToKg(lbs) {
      return parseFloat((Number(lbs) * 0.453592).toFixed(2));
    },

    convertFtInToCm(ft, inches) {
      return parseFloat(((Number(ft) * 30.48) + (Number(inches) * 2.54)).toFixed(1));
    },
  };

  /* ============================================================
   * 5. MIND CARE — window.strealthMindCare
   * ============================================================ */
  const strealthMindCare = {
    _load() {
      return _get(KEYS.MINDCARE_LOGS) || { stressLogs: [], journalEntries: [], breathingSessions: [] };
    },
    _save(data) {
      return _set(KEYS.MINDCARE_LOGS, data);
    },

    saveStressLog(level, note, date) {
      try {
        const data = this._load();
        data.stressLogs.push({
          id    : _uuid(),
          date  : date || _today(),
          level : _clamp(level, 1, 10),
          note  : (note || '').trim().slice(0, 500),
          savedAt: new Date().toISOString(),
        });
        this._save(data);
        return { success: true };
      } catch (e) {
        console.error('[strealthMindCare] saveStressLog error', e);
        return { success: false, error: e.message };
      }
    },

    getStressHistory(days) {
      try {
        const d       = Math.abs(parseInt(days) || 7);
        const data    = this._load();
        const cutoff  = new Date();
        cutoff.setDate(cutoff.getDate() - d);
        return data.stressLogs.filter(function (l) {
          return new Date(l.date) >= cutoff;
        }).sort(function (a, b) { return a.date.localeCompare(b.date); });
      } catch (e) {
        console.error('[strealthMindCare] getStressHistory error', e);
        return [];
      }
    },

    saveJournalEntry(text, mood, date) {
      try {
        if (!text || !text.trim()) throw new Error('Journal text is required');
        const data = this._load();
        data.journalEntries.push({
          id      : _uuid(),
          date    : date || _today(),
          text    : text.trim().slice(0, 2000),
          mood    : (mood || '').trim().slice(0, 50),
          savedAt : new Date().toISOString(),
        });
        this._save(data);
        return { success: true };
      } catch (e) {
        console.error('[strealthMindCare] saveJournalEntry error', e);
        return { success: false, error: e.message };
      }
    },

    getJournalEntries(limit) {
      try {
        const n    = Math.abs(parseInt(limit) || 20);
        const data = this._load();
        return data.journalEntries
          .slice()
          .sort(function (a, b) { return b.date.localeCompare(a.date); })
          .slice(0, n);
      } catch (e) {
        console.error('[strealthMindCare] getJournalEntries error', e);
        return [];
      }
    },

    saveBreathingSession(type, durationSeconds, date) {
      try {
        const data = this._load();
        data.breathingSessions.push({
          id              : _uuid(),
          date            : date || _today(),
          type            : (type || 'box-breathing').trim(),
          durationSeconds : _clamp(durationSeconds, 0, 7200),
          savedAt         : new Date().toISOString(),
        });
        this._save(data);
        return { success: true };
      } catch (e) {
        console.error('[strealthMindCare] saveBreathingSession error', e);
        return { success: false, error: e.message };
      }
    },

    getBreathingSessions(limit) {
      try {
        const n    = Math.abs(parseInt(limit) || 10);
        const data = this._load();
        return data.breathingSessions
          .slice()
          .sort(function (a, b) { return b.date.localeCompare(a.date); })
          .slice(0, n);
      } catch (e) {
        console.error('[strealthMindCare] getBreathingSessions error', e);
        return [];
      }
    },
  };

  /* ============================================================
   * 6. FAMILY CIRCLE — window.strealthFamilyCircle
   * ============================================================ */
  const strealthFamilyCircle = {
    _load() {
      return _get(KEYS.FAMILY_CIRCLE) || { members: [], milestones: [] };
    },
    _save(data) {
      return _set(KEYS.FAMILY_CIRCLE, data);
    },

    getMembers() {
      try {
        return this._load().members;
      } catch (e) {
        console.error('[strealthFamilyCircle] getMembers error', e);
        return [];
      }
    },

    inviteMember(memberData) {
      try {
        if (!memberData || !memberData.name) throw new Error('Member name is required');
        const data   = this._load();
        const member = {
          id       : _uuid(),
          name     : memberData.name.trim().slice(0, 100),
          relation : (memberData.relation || '').trim().slice(0, 50),
          phone    : (memberData.phone || '').trim().slice(0, 20),
          permissions: {
            reminders   : !!(memberData.permissions && memberData.permissions.reminders),
            milestones  : !!(memberData.permissions && memberData.permissions.milestones),
            measurements: !!(memberData.permissions && memberData.permissions.measurements),
          },
          addedAt  : new Date().toISOString(),
          status   : 'invited',
        };
        data.members.push(member);
        this._save(data);
        return { success: true, member };
      } catch (e) {
        console.error('[strealthFamilyCircle] inviteMember error', e);
        return { success: false, error: e.message };
      }
    },

    updatePermissions(memberId, permissions) {
      try {
        const data   = this._load();
        const member = data.members.find(function (m) { return m.id === memberId; });
        if (!member) throw new Error('Member not found');
        member.permissions = Object.assign({}, member.permissions, permissions);
        this._save(data);
        return { success: true, member };
      } catch (e) {
        console.error('[strealthFamilyCircle] updatePermissions error', e);
        return { success: false, error: e.message };
      }
    },

    removeMember(memberId) {
      try {
        const data = this._load();
        const idx  = data.members.findIndex(function (m) { return m.id === memberId; });
        if (idx === -1) throw new Error('Member not found');
        data.members.splice(idx, 1);
        this._save(data);
        return { success: true };
      } catch (e) {
        console.error('[strealthFamilyCircle] removeMember error', e);
        return { success: false, error: e.message };
      }
    },

    getSharedMilestones() {
      try {
        return this._load().milestones.filter(function (m) { return m.shared; });
      } catch (e) {
        console.error('[strealthFamilyCircle] getSharedMilestones error', e);
        return [];
      }
    },
  };

  /* ============================================================
   * 7. INTELLIGENCE ENGINE — window.strealthIntelligence
   * ============================================================ */
  const strealthIntelligence = {
    generateWeeklyReport() {
      try {
        const today  = new Date();
        const start  = new Date(today);
        start.setDate(start.getDate() - 6);
        const startStr = start.toISOString().slice(0, 10);
        const endStr   = today.toISOString().slice(0, 10);

        // Pull health logs
        const healthLogs = strealthHealthTracker.getLogsForRange(startStr, endStr);

        // Pull stress data from mindcare
        const mindData   = _get(KEYS.MINDCARE_LOGS) || { stressLogs: [], journalEntries: [], breathingSessions: [] };
        const stressLogs = mindData.stressLogs.filter(function (l) {
          return l.date >= startStr && l.date <= endStr;
        });

        // Minimum data guard
        const totalDaysWithData = new Set(
          healthLogs.map(function (l) { return l.date; })
            .concat(stressLogs.map(function (l) { return l.date; }))
        ).size;

        if (totalDaysWithData < 3) {
          return {
            success        : false,
            message        : 'More data needed. Please log your health data for at least 3 days to generate a meaningful report.',
            daysLogged     : totalDaysWithData,
            daysRequired   : 3,
          };
        }

        // ---- Transparent scoring (each sub-score 0–20) ----

        // 1. Hydration score (avg water vs 2000 ml goal)
        let hydrationScore = 0;
        if (healthLogs.length) {
          const avgWater  = healthLogs.reduce(function (s, l) { return s + (l.waterMl || 0); }, 0) / healthLogs.length;
          hydrationScore  = Math.min(20, Math.round((avgWater / 2000) * 20));
        }

        // 2. Activity score (avg steps vs 7500 goal)
        let activityScore = 0;
        if (healthLogs.length) {
          const avgSteps  = healthLogs.reduce(function (s, l) { return s + (l.steps || 0); }, 0) / healthLogs.length;
          activityScore   = Math.min(20, Math.round((avgSteps / 7500) * 20));
        }

        // 3. Mood / stress score (invert: lower stress = higher score)
        let moodScore = 10; // neutral default
        if (stressLogs.length) {
          const avgStress = stressLogs.reduce(function (s, l) { return s + (l.level || 5); }, 0) / stressLogs.length;
          moodScore       = Math.min(20, Math.round(((10 - avgStress) / 9) * 20));
        }

        // 4. Sleep score — using energyLevel as a proxy (1–5 → 0–20)
        let sleepScore = 10; // neutral default
        if (healthLogs.length) {
          const avgEnergy = healthLogs.reduce(function (s, l) { return s + (l.energyLevel || 3); }, 0) / healthLogs.length;
          sleepScore      = Math.min(20, Math.round(((avgEnergy - 1) / 4) * 20));
        }

        // 5. Logging consistency score (days logged out of 7)
        const consistencyScore = Math.min(20, Math.round((totalDaysWithData / 7) * 20));

        const totalScore = hydrationScore + activityScore + moodScore + sleepScore + consistencyScore;
        const dataCompleteness = Math.round((totalDaysWithData / 7) * 100);

        // ---- Insights (from real data only) ----
        const insights = [];
        const suggestions = [];
        const patterns   = [];

        if (healthLogs.length) {
          const avgWater = healthLogs.reduce(function (s, l) { return s + (l.waterMl || 0); }, 0) / healthLogs.length;
          if (avgWater < 1500) {
            insights.push('Your average daily water intake (' + Math.round(avgWater) + ' ml) was below the recommended 2000 ml.');
            suggestions.push('Try keeping a 500 ml bottle at your desk and refilling it 4× a day to hit your hydration goal.');
          } else if (avgWater >= 2000) {
            insights.push('Great hydration! You averaged ' + Math.round(avgWater) + ' ml/day this week. 🎉');
          }

          const avgSteps = healthLogs.reduce(function (s, l) { return s + (l.steps || 0); }, 0) / healthLogs.length;
          if (avgSteps < 5000) {
            insights.push('Your average daily steps (' + Math.round(avgSteps) + ') were below 5000. Even short walks add up.');
            suggestions.push('Add a 10-minute walk after each meal to gradually raise your step count.');
          } else if (avgSteps >= 7500) {
            insights.push('You\'re staying active — averaging ' + Math.round(avgSteps) + ' steps/day. Keep it up! 🚶');
          }

          const headacheDays = healthLogs.filter(function (l) { return l.headacheEpisode; }).length;
          if (headacheDays >= 3) {
            insights.push('You reported headaches on ' + headacheDays + ' of the last 7 days. This is worth discussing with your doctor.');
            patterns.push('Frequent headache episodes (≥3 days this week)');
          }

          const energyVals = healthLogs.filter(function (l) { return l.energyLevel; }).map(function (l) { return l.energyLevel; });
          if (energyVals.length) {
            const avgEnergy = energyVals.reduce(function (s, v) { return s + v; }, 0) / energyVals.length;
            if (avgEnergy < 2.5) {
              insights.push('Your energy levels were consistently low this week (avg ' + avgEnergy.toFixed(1) + '/5). Focus on sleep quality and nutrition.');
              patterns.push('Consistently low energy levels');
            }
          }
        }

        if (stressLogs.length) {
          const avgStress = stressLogs.reduce(function (s, l) { return s + l.level; }, 0) / stressLogs.length;
          if (avgStress >= 7) {
            insights.push('Your average stress level was high (' + avgStress.toFixed(1) + '/10) this week.');
            suggestions.push('Try a 5-minute box-breathing session each morning to lower your baseline stress.');
            patterns.push('Elevated stress across the week');
          } else if (avgStress <= 4) {
            insights.push('Your stress was well managed this week (avg ' + avgStress.toFixed(1) + '/10). Great work! 🧘');
          }
        }

        if (consistencyScore < 10) {
          suggestions.push('Logging daily only takes 2 minutes. Consistent data makes your insights much more accurate — try setting a daily reminder.');
        }

        // Save report
        const reports = _get(KEYS.INTELLIGENCE_REPORTS) || [];
        const report  = {
          id              : _uuid(),
          generatedAt     : new Date().toISOString(),
          weekStart       : startStr,
          weekEnd         : endStr,
          score           : totalScore,
          scoreBreakdown  : { hydrationScore, activityScore, moodScore, sleepScore, consistencyScore },
          dataCompleteness,
          daysLogged      : totalDaysWithData,
          insights,
          suggestions,
          patterns,
        };
        reports.push(report);
        // Keep last 12 reports
        if (reports.length > 12) reports.splice(0, reports.length - 12);
        _set(KEYS.INTELLIGENCE_REPORTS, reports);

        return { success: true, report };
      } catch (e) {
        console.error('[strealthIntelligence] generateWeeklyReport error', e);
        return { success: false, error: e.message };
      }
    },
  };

  /* ============================================================
   * 8. GOALS — window.strealthGoals
   * ============================================================ */
  const strealthGoals = {
    _load() { return _get(KEYS.USER_GOALS) || []; },
    _save(goals) { return _set(KEYS.USER_GOALS, goals); },

    getGoals() {
      try { return this._load(); }
      catch (e) { console.error('[strealthGoals] getGoals error', e); return []; }
    },

    saveGoal(goal) {
      try {
        if (!goal || !goal.title) throw new Error('Goal title is required');
        const goals = this._load();
        const entry = {
          id          : goal.id || _uuid(),
          title       : goal.title.trim().slice(0, 200),
          description : (goal.description || '').trim().slice(0, 500),
          category    : (goal.category || 'general').trim(),
          targetDate  : goal.targetDate || null,
          achieved    : !!goal.achieved,
          createdAt   : goal.createdAt || new Date().toISOString(),
          updatedAt   : new Date().toISOString(),
        };
        const idx = goals.findIndex(function (g) { return g.id === entry.id; });
        if (idx >= 0) goals[idx] = entry; else goals.push(entry);
        this._save(goals);
        return { success: true, goal: entry };
      } catch (e) {
        console.error('[strealthGoals] saveGoal error', e);
        return { success: false, error: e.message };
      }
    },

    deleteGoal(id) {
      try {
        const goals = this._load();
        const idx   = goals.findIndex(function (g) { return g.id === id; });
        if (idx === -1) throw new Error('Goal not found');
        goals.splice(idx, 1);
        this._save(goals);
        return { success: true };
      } catch (e) {
        console.error('[strealthGoals] deleteGoal error', e);
        return { success: false, error: e.message };
      }
    },

    markAchieved(id) {
      try {
        const goals = this._load();
        const goal  = goals.find(function (g) { return g.id === id; });
        if (!goal) throw new Error('Goal not found');
        goal.achieved  = true;
        goal.achievedAt = new Date().toISOString();
        goal.updatedAt  = new Date().toISOString();
        this._save(goals);
        return { success: true, goal };
      } catch (e) {
        console.error('[strealthGoals] markAchieved error', e);
        return { success: false, error: e.message };
      }
    },
  };

  /* ============================================================
   * 9. BADGES — window.strealthBadges
   * ============================================================ */
  const strealthBadges = {
    BADGE_DEFINITIONS: [
      {
        id         : 'badge_first_log',
        name       : 'First Step',
        emoji      : '👣',
        description: 'Logged your first health entry.',
        condition  : 'health_log_count >= 1',
      },
      {
        id         : 'badge_7day_streak',
        name       : '7-Day Streak',
        emoji      : '🔥',
        description: 'Logged health data 7 days in a row.',
        condition  : 'consecutive_health_days >= 7',
      },
      {
        id         : 'badge_first_bmi',
        name       : 'Know Your Numbers',
        emoji      : '📊',
        description: 'Completed your first BMI check.',
        condition  : 'bmi_record_count >= 1',
      },
      {
        id         : 'badge_first_recipe',
        name       : 'Healthy Chef',
        emoji      : '🍳',
        description: 'Saved your first recipe.',
        condition  : 'saved_recipes_count >= 1',
      },
      {
        id         : 'badge_hydration_hero',
        name       : 'Hydration Hero',
        emoji      : '💧',
        description: 'Logged 2000 ml+ water on 5 days.',
        condition  : 'hydration_days_2000ml >= 5',
      },
      {
        id         : 'badge_step_master',
        name       : 'Step Master',
        emoji      : '🚶',
        description: 'Hit 7500 steps on 5 different days.',
        condition  : 'steps_7500_days >= 5',
      },
      {
        id         : 'badge_mindful_week',
        name       : 'Mindful Week',
        emoji      : '🧘',
        description: 'Completed at least 5 breathing or journal sessions in a week.',
        condition  : 'mindcare_sessions_this_week >= 5',
      },
      {
        id         : 'badge_family_circle',
        name       : 'Circle of Care',
        emoji      : '❤️',
        description: 'Added your first family circle member.',
        condition  : 'family_member_count >= 1',
      },
      {
        id         : 'badge_goal_achiever',
        name       : 'Goal Achiever',
        emoji      : '🏆',
        description: 'Marked your first wellness goal as achieved.',
        condition  : 'achieved_goals_count >= 1',
      },
      {
        id         : 'badge_insight_seeker',
        name       : 'Insight Seeker',
        emoji      : '🔍',
        description: 'Generated your first weekly intelligence report.',
        condition  : 'intelligence_reports_count >= 1',
      },
    ],

    _load() { return _get(KEYS.BADGES) || []; },
    _save(b) { return _set(KEYS.BADGES, b); },

    getBadges() {
      try { return this._load(); }
      catch (e) { console.error('[strealthBadges] getBadges error', e); return []; }
    },

    checkAndAward() {
      try {
        const earned  = this._load();
        const earnedIds = earned.map(function (b) { return b.id; });
        const newBadges = [];

        // Gather stats
        const healthLogs      = Object.values(_get(KEYS.HEALTH_LOGS) || {});
        const bmiHistory      = _get(KEYS.BMI_HISTORY) || [];
        const mindData        = _get(KEYS.MINDCARE_LOGS) || { stressLogs: [], journalEntries: [], breathingSessions: [] };
        const familyData      = _get(KEYS.FAMILY_CIRCLE) || { members: [] };
        const goals           = _get(KEYS.USER_GOALS) || [];
        const reports         = _get(KEYS.INTELLIGENCE_REPORTS) || [];

        const stats = {
          health_log_count            : healthLogs.length,
          bmi_record_count            : bmiHistory.length,
          saved_recipes_count         : (JSON.parse(localStorage.getItem('strealth_saved_recipes') || '[]')).length,
          hydration_days_2000ml       : healthLogs.filter(function (l) { return (l.waterMl || 0) >= 2000; }).length,
          steps_7500_days             : healthLogs.filter(function (l) { return (l.steps || 0) >= 7500; }).length,
          family_member_count         : familyData.members.length,
          achieved_goals_count        : goals.filter(function (g) { return g.achieved; }).length,
          intelligence_reports_count  : reports.length,
        };

        // Breathing + journal sessions this week
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const weekAgoStr = weekAgo.toISOString().slice(0, 10);
        stats.mindcare_sessions_this_week =
          mindData.breathingSessions.filter(function (s) { return s.date >= weekAgoStr; }).length +
          mindData.journalEntries.filter(function (s) { return s.date >= weekAgoStr; }).length;

        // 7-day streak calculation
        const sortedDates = healthLogs.map(function (l) { return l.date; }).sort();
        let maxStreak = 0, currentStreak = 0;
        for (let i = 0; i < sortedDates.length; i++) {
          if (i === 0) { currentStreak = 1; continue; }
          const prev = new Date(sortedDates[i - 1]);
          const curr = new Date(sortedDates[i]);
          const diff = (curr - prev) / (1000 * 60 * 60 * 24);
          currentStreak = (diff === 1) ? currentStreak + 1 : 1;
          maxStreak = Math.max(maxStreak, currentStreak);
        }
        stats.consecutive_health_days = Math.max(currentStreak, maxStreak);

        // Award logic
        const conditionMap = {
          badge_first_log       : stats.health_log_count >= 1,
          badge_7day_streak     : stats.consecutive_health_days >= 7,
          badge_first_bmi       : stats.bmi_record_count >= 1,
          badge_first_recipe    : stats.saved_recipes_count >= 1,
          badge_hydration_hero  : stats.hydration_days_2000ml >= 5,
          badge_step_master     : stats.steps_7500_days >= 5,
          badge_mindful_week    : stats.mindcare_sessions_this_week >= 5,
          badge_family_circle   : stats.family_member_count >= 1,
          badge_goal_achiever   : stats.achieved_goals_count >= 1,
          badge_insight_seeker  : stats.intelligence_reports_count >= 1,
        };

        this.BADGE_DEFINITIONS.forEach(function (def) {
          if (!earnedIds.includes(def.id) && conditionMap[def.id]) {
            const badge = Object.assign({}, def, { earnedAt: new Date().toISOString() });
            earned.push(badge);
            newBadges.push(badge);
          }
        });

        if (newBadges.length) this._save(earned);
        return { success: true, newBadges, totalBadges: earned.length };
      } catch (e) {
        console.error('[strealthBadges] checkAndAward error', e);
        return { success: false, error: e.message };
      }
    },
  };

  /* ============================================================
   * 10. DEMO SEED DATA (Archi)
   * ============================================================ */
  function _seedDemoData() {
    // Guard: only seed if not already seeded
    if (localStorage.getItem('strealth_demo_seeded') === 'archi_v1') return;

    // ---- BMI History (3 records over past month) ----
    if (!_get(KEYS.BMI_HISTORY) || _get(KEYS.BMI_HISTORY).length === 0) {
      const bmiRecords = [
        { id: _uuid(), date: _offsetDate(-30), weightKg: 68.5, heightCm: 163, bmi: 25.8, category: 'Overweight',  recordedAt: _offsetISO(-30) },
        { id: _uuid(), date: _offsetDate(-15), weightKg: 67.9, heightCm: 163, bmi: 25.5, category: 'Overweight',  recordedAt: _offsetISO(-15) },
        { id: _uuid(), date: _offsetDate(0),   weightKg: 67.1, heightCm: 163, bmi: 25.2, category: 'Overweight',  recordedAt: _offsetISO(0)   },
      ];
      _set(KEYS.BMI_HISTORY, bmiRecords);
    }

    // ---- Family Circle (2 members) ----
    if (!_get(KEYS.FAMILY_CIRCLE) || (_get(KEYS.FAMILY_CIRCLE).members || []).length === 0) {
      const familyData = {
        members: [
          {
            id         : _uuid(),
            name       : 'Maa',
            relation   : 'Mother',
            phone      : '+91-98765-00001',
            permissions: { reminders: true, milestones: true, measurements: false },
            addedAt    : _offsetISO(-20),
            status     : 'active',
          },
          {
            id         : _uuid(),
            name       : 'Dad',
            relation   : 'Father',
            phone      : '+91-98765-00002',
            permissions: { reminders: true, milestones: false, measurements: false },
            addedAt    : _offsetISO(-20),
            status     : 'active',
          },
        ],
        milestones: [],
      };
      _set(KEYS.FAMILY_CIRCLE, familyData);
    }

    // ---- MindCare: 5 stress logs + 3 journal entries ----
    const existingMind = _get(KEYS.MINDCARE_LOGS);
    if (!existingMind || (existingMind.stressLogs || []).length === 0) {
      const mindcareData = {
        stressLogs: [
          { id: _uuid(), date: _offsetDate(-6), level: 7, note: 'Deadline pressure at work. Felt overwhelmed in the evening.', savedAt: _offsetISO(-6) },
          { id: _uuid(), date: _offsetDate(-5), level: 6, note: 'Still a bit stressed but managed to take a short walk.', savedAt: _offsetISO(-5) },
          { id: _uuid(), date: _offsetDate(-4), level: 8, note: 'Headache again. Skipped lunch. Need to manage better.', savedAt: _offsetISO(-4) },
          { id: _uuid(), date: _offsetDate(-2), level: 4, note: 'Better today. Did 10 min breathing. Helped a lot!', savedAt: _offsetISO(-2) },
          { id: _uuid(), date: _offsetDate(-1), level: 3, note: 'Weekend. Spent time with family. Feeling much calmer.', savedAt: _offsetISO(-1) },
        ],
        journalEntries: [
          {
            id      : _uuid(),
            date    : _offsetDate(-5),
            text    : 'Today was tough. The stress at work is getting to me and I keep forgetting to drink enough water. I want to be more consistent with my health habits this week. Small steps.',
            mood    : 'anxious',
            savedAt : _offsetISO(-5),
          },
          {
            id      : _uuid(),
            date    : _offsetDate(-3),
            text    : 'Tried the breathing exercise from STREALTh today. Five minutes of box breathing before my meeting actually helped. I should do this every morning.',
            mood    : 'hopeful',
            savedAt : _offsetISO(-3),
          },
          {
            id      : _uuid(),
            date    : _offsetDate(-1),
            text    : 'Had a lovely Sunday with Maa and Dad. Made oats upma for breakfast — everyone liked it! Feeling grateful and much lighter. Ready for the new week.',
            mood    : 'happy',
            savedAt : _offsetISO(-1),
          },
        ],
        breathingSessions: [],
      };
      _set(KEYS.MINDCARE_LOGS, mindcareData);
    }

    // Mark as seeded
    localStorage.setItem('strealth_demo_seeded', 'archi_v1');
    console.info('[STREALTh] Demo data seeded for Archi ✓');
  }

  function _offsetDate(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function _offsetISO(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString();
  }

  /* ============================================================
   * 11. EXPOSE TO WINDOW
   * ============================================================ */
  window.strealthRecipeDB      = strealthRecipeDB;
  window.strealthHealthTracker = strealthHealthTracker;
  window.strealthBMI           = strealthBMI;
  window.strealthMindCare      = strealthMindCare;
  window.strealthFamilyCircle  = strealthFamilyCircle;
  window.strealthIntelligence  = strealthIntelligence;
  window.strealthGoals         = strealthGoals;
  window.strealthBadges        = strealthBadges;

  // Expose key registry for debugging/reference
  window._strealthKEYS = KEYS;

  // Seed demo data on load
  _seedDemoData();

  console.info('[STREALTh] Data models loaded ✓ | Keys:', Object.values(KEYS).join(', '));

}(window));

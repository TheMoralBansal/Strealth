/**
 * STREALTh – Social Wellness & Nutrition Hub (Health Section)
 * Clean, social-first health hub focused on Nutrition, Meals, Mind & Mood, and Optional Bloom Care
 * window.healthTrackerModule
 */

(function () {
  'use strict';

  const STORE_KEY = 'strealth_health_logs';
  const FOOD_LOGS_KEY = 'strealth_food_logs';

  function getTodayKey() {
    return new Date().toISOString().slice(0, 10);
  }

  function loadAllLogs() {
    try {
      return JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    } catch (e) {
      return {};
    }
  }

  function saveAllLogs(logs) {
    localStorage.setItem(STORE_KEY, JSON.stringify(logs));
  }

  function createEmptyLog(dateKey) {
    const user = (window.stealthStore && window.stealthStore.getUser) ? window.stealthStore.getUser() : { displayName: 'Archi' };
    return {
      date: dateKey,
      user: user.displayName || 'Archi',
      mood: 4,
      stress: 2,
      energy: 4,
      meals: {
        breakfast: '',
        lunch: '',
        dinner: '',
        snacks: ''
      },
      updatedAt: new Date().toISOString()
    };
  }

  let selectedDate = getTodayKey();

  function getLogForDate(dateKey) {
    const logs = loadAllLogs();
    if (!logs[dateKey]) {
      logs[dateKey] = createEmptyLog(dateKey);
      saveAllLogs(logs);
    }
    if (!logs[dateKey].meals) {
      logs[dateKey].meals = { breakfast: '', lunch: '', dinner: '', snacks: '' };
    }
    return logs[dateKey];
  }

  function saveLogForDate(dateKey, logData) {
    const logs = loadAllLogs();
    logData.updatedAt = new Date().toISOString();
    logs[dateKey] = logData;
    saveAllLogs(logs);
  }

  function getTodayNutritionSummary(dateKey) {
    try {
      const foodLogs = JSON.parse(localStorage.getItem(FOOD_LOGS_KEY) || '{}');
      const dayMeals = foodLogs[dateKey] || [];
      return dayMeals.reduce(
        (acc, m) => ({
          calories: acc.calories + (Number(m.calories) || 0),
          protein: +(acc.protein + (Number(m.protein) || 0)).toFixed(1),
          carbs: +(acc.carbs + (Number(m.carbs) || 0)).toFixed(1),
          fat: +(acc.fat + (Number(m.fat) || 0)).toFixed(1),
          fiber: +(acc.fiber + (Number(m.fiber) || 0)).toFixed(1),
          count: acc.count + 1
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, count: 0 }
      );
    } catch {
      return { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, count: 0 };
    }
  }

  function showToast(msg) {
    const toast = document.getElementById('ht-toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 2600);
  }

  function render(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const currentLog = getLogForDate(selectedDate);
    const nut = getTodayNutritionSummary(selectedDate);
    const calGoal = 2000;
    const calPct = Math.min(100, Math.round((nut.calories / calGoal) * 100));

    const user = (window.stealthStore && window.stealthStore.getUser) ? window.stealthStore.getUser() : { displayName: 'Archi' };
    const breakdown = (window.stealthStore && window.stealthStore.calculateScoreBreakdown)
      ? window.stealthStore.calculateScoreBreakdown()
      : { totalScore: 68 };
    const totalDays = (window.stealthStore && window.stealthStore.getTotalDaysLogged)
      ? window.stealthStore.getTotalDaysLogged()
      : 6;
    const stage = (window.stealthStore && window.stealthStore.getTwinStage)
      ? window.stealthStore.getTwinStage(breakdown.totalScore, totalDays)
      : { stage: 2, name: 'Fledgling' };

    container.innerHTML = `
      <div class="p-4 space-y-5 max-w-sm mx-auto">

        <!-- Header -->
        <div class="flex items-center justify-between">
          <div>
            <div class="flex items-center gap-2">
              <span class="text-xs uppercase font-extrabold tracking-wider text-burgundy">Social + Health Hub</span>
              <span class="text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded-full">All Genders</span>
            </div>
            <h2 class="font-heading font-extrabold text-2xl text-gray-900">Nutrition & Wellness</h2>
          </div>
          <button onclick="window.switchView('nutrition')" class="w-10 h-10 rounded-2xl bg-burgundy text-white flex items-center justify-center shadow-md hover:opacity-95 transition-all" title="Open Nutrition Kitchen">
            <span class="text-lg">🥗</span>
          </button>
        </div>

        <!-- Clean Co-Founder Sub-Navigation Pills -->
        <div class="flex gap-1.5 overflow-x-auto pb-1 mb-1 no-scrollbar" style="-webkit-overflow-scrolling:touch">
          <button type="button" onclick="window.healthTrackerModule.scrollToSection('dashboard')" class="px-3 py-1.5 rounded-xl bg-burgundy text-white text-[11px] font-bold whitespace-nowrap shadow-xs">🌿 Wellness Hub</button>
          <button type="button" onclick="window.switchView('nutrition')" class="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 text-[11px] font-bold whitespace-nowrap hover:bg-amber-100">🥗 Nutrition & Recipes</button>
          <button type="button" onclick="window.switchView('bloom')" class="px-3 py-1.5 rounded-xl bg-pink-50 text-pink-700 border border-pink-200 text-[11px] font-bold whitespace-nowrap hover:bg-pink-100">🌸 Bloom Care</button>
          <button type="button" onclick="window.switchView('mindcare')" class="px-3 py-1.5 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 text-[11px] font-bold whitespace-nowrap hover:bg-purple-100">🧘 MindCare</button>
          <button type="button" onclick="document.getElementById('checkinModal') && document.getElementById('checkinModal').classList.remove('hidden')" class="px-3 py-1.5 rounded-xl bg-white text-gray-700 border border-gray-200 text-[11px] font-bold whitespace-nowrap hover:bg-gray-50">🎤 Daily Check-in</button>
        </div>

        <!-- Date Selector -->
        <div class="bg-card-bg rounded-2xl p-3 border border-gray-200 shadow-xs flex items-center justify-between">
          <button onclick="window.healthTrackerModule.shiftDate(-1)" class="w-8 h-8 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-100 font-bold transition-all">‹</button>
          <div class="text-center">
            <label class="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Wellness Day</label>
            <input id="ht-date-picker" type="date" value="${selectedDate}" onchange="window.healthTrackerModule.selectDate(this.value)"
              class="font-bold text-xs text-gray-800 bg-transparent text-center cursor-pointer outline-none focus:text-burgundy">
          </div>
          <button onclick="window.healthTrackerModule.shiftDate(1)" class="w-8 h-8 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-100 font-bold transition-all">›</button>
        </div>

        <!-- 1. NUTRITION & RECIPE KITCHEN SPOTLIGHT CARD -->
        <div class="bg-gradient-to-br from-[#fffaf5] via-white to-[#fdf2f4] rounded-3xl p-4 border border-amber-200/80 shadow-xs space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="text-xl">🥗</span>
              <div>
                <h3 class="font-heading font-extrabold text-sm text-gray-900">Today's Nutrients & Fuel</h3>
                <p class="text-[10px] text-gray-500">${nut.count} healthy recipe meal(s) logged</p>
              </div>
            </div>
            <span class="text-xs font-extrabold text-burgundy bg-burgundy/10 px-2.5 py-1 rounded-full">${nut.calories} / ${calGoal} kcal</span>
          </div>

          <div class="h-2.5 bg-amber-100/70 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-amber-400 to-burgundy rounded-full transition-all duration-300" style="width: ${calPct}%"></div>
          </div>

          <div class="grid grid-cols-4 gap-1.5 text-center">
            <div class="bg-white p-2 rounded-xl border border-gray-100">
              <span class="text-[9px] text-gray-400 font-bold block">Protein</span>
              <span class="text-xs font-extrabold text-blue-600">${nut.protein}g</span>
            </div>
            <div class="bg-white p-2 rounded-xl border border-gray-100">
              <span class="text-[9px] text-gray-400 font-bold block">Carbs</span>
              <span class="text-xs font-extrabold text-amber-600">${nut.carbs}g</span>
            </div>
            <div class="bg-white p-2 rounded-xl border border-gray-100">
              <span class="text-[9px] text-gray-400 font-bold block">Fats</span>
              <span class="text-xs font-extrabold text-rose">${nut.fat}g</span>
            </div>
            <div class="bg-white p-2 rounded-xl border border-gray-100">
              <span class="text-[9px] text-gray-400 font-bold block">Fibre</span>
              <span class="text-xs font-extrabold text-emerald-600">${nut.fiber}g</span>
            </div>
          </div>

          <button type="button" onclick="window.switchView('nutrition')"
            class="w-full py-2.5 px-4 bg-burgundy hover:bg-burgundy-dark text-white rounded-2xl text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-2">
            <span>🍳</span>
            <span>Open Nutrition Kitchen (12 Recipes & Pantry Finder)</span>
            <span>→</span>
          </button>
        </div>

        <!-- 2. FOOD & MEAL JOURNAL (WITH SOCIAL SHARE) -->
        <div class="bg-white rounded-3xl p-4 border border-gray-100 shadow-xs space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="text-lg">🍽️</span>
              <h3 class="font-bold text-sm text-gray-900">Daily Clean Fuel Log</h3>
            </div>
            <span class="text-[10px] text-gray-400">Share wins with friends</span>
          </div>

          <div class="space-y-2">
            <div>
              <label class="text-[10px] font-bold text-gray-600 block mb-0.5">Breakfast</label>
              <input id="ht-meal-breakfast" type="text" placeholder="e.g. Oats upma, sprouted moong, chai" value="${currentLog.meals.breakfast || ''}"
                class="w-full p-2 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-burgundy outline-none">
            </div>
            <div>
              <label class="text-[10px] font-bold text-gray-600 block mb-0.5">Lunch</label>
              <input id="ht-meal-lunch" type="text" placeholder="e.g. Dal palak, roti, cucumber salad" value="${currentLog.meals.lunch || ''}"
                class="w-full p-2 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-burgundy outline-none">
            </div>
            <div>
              <label class="text-[10px] font-bold text-gray-600 block mb-0.5">Dinner</label>
              <input id="ht-meal-dinner" type="text" placeholder="e.g. Quinoa khichdi, roasted paneer" value="${currentLog.meals.dinner || ''}"
                class="w-full p-2 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-burgundy outline-none">
            </div>
            <div>
              <label class="text-[10px] font-bold text-gray-600 block mb-0.5">Healthy Snacks</label>
              <input id="ht-meal-snacks" type="text" placeholder="e.g. Roasted chana, fruit bowl" value="${currentLog.meals.snacks || ''}"
                class="w-full p-2 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-burgundy outline-none">
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2 pt-1">
            <button onclick="window.healthTrackerModule.saveMeals()" class="py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs">Save Meals 🍽️</button>
            <button onclick="window.healthTrackerModule.shareHealthyMealToSocial()" class="py-2.5 bg-rose/10 hover:bg-rose/20 text-burgundy border border-rose/30 rounded-xl text-xs font-bold transition-all">✨ Share Win to Gather</button>
          </div>
        </div>

        <!-- 3. MOOD, STRESS & MIND BALANCE -->
        <div class="bg-white rounded-3xl p-4 border border-gray-100 shadow-xs space-y-3 transition-all">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="text-lg">🧘</span>
              <h3 class="font-bold text-sm text-gray-900">Mood & Mind Balance</h3>
            </div>
            <button type="button" onclick="window.switchView('mindcare')" class="text-[11px] font-bold text-purple-700 hover:underline">Guided Breathing →</button>
          </div>

          <div>
            <label class="text-[10px] font-bold text-gray-500 block mb-1.5">How is your vibe today?</label>
            <div class="grid grid-cols-5 gap-1.5 text-center">
              ${[
                { val: 1, emoji: '😞', label: 'Low' },
                { val: 2, emoji: '🙁', label: 'Meh' },
                { val: 3, emoji: '😐', label: 'Okay' },
                { val: 4, emoji: '🙂', label: 'Good' },
                { val: 5, emoji: '😄', label: 'Great' }
              ].map(m => `
                <button type="button" onclick="window.healthTrackerModule.setMood(${m.val})"
                  class="p-2 rounded-xl border transition-all ${currentLog.mood === m.val ? 'bg-burgundy text-white border-burgundy shadow-sm' : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'}">
                  <div class="text-xl">${m.emoji}</div>
                  <div class="text-[9px] font-semibold mt-0.5">${m.label}</div>
                </button>
              `).join('')}
            </div>
          </div>

          <div>
            <div class="flex justify-between items-center mb-1">
              <label class="text-[10px] font-bold text-gray-500">Stress Check (1-10)</label>
              <span id="ht-stress-val" class="text-xs font-bold text-burgundy">${currentLog.stress || 2}/10</span>
            </div>
            <input id="ht-input-stress" type="range" min="1" max="10" value="${currentLog.stress || 2}"
              oninput="document.getElementById('ht-stress-val').textContent = this.value + '/10'"
              class="w-full accent-burgundy cursor-pointer">
            <div class="flex justify-between text-[9px] text-gray-400">
              <span>Calm</span>
              <span>Balanced</span>
              <span>Stressed</span>
            </div>
          </div>

          <div>
            <label class="text-[10px] font-bold text-gray-500 block mb-1">Energy Vibe</label>
            <div class="grid grid-cols-5 gap-1 text-center">
              ${['Drained', 'Low', 'Steady', 'High', 'Radiant'].map((eLbl, idx) => `
                <button type="button" onclick="window.healthTrackerModule.setEnergy(${idx + 1})"
                  class="py-1 px-1 rounded-lg text-[9px] font-bold border transition-all ${currentLog.energy === (idx + 1) ? 'bg-amber-500 text-white border-amber-500' : 'bg-gray-50 text-gray-600 border-gray-200'}">
                  ${eLbl}
                </button>
              `).join('')}
            </div>
          </div>
          <button onclick="window.healthTrackerModule.saveMentalState()" class="w-full py-2.5 bg-gray-900 text-white rounded-xl text-xs font-bold hover:opacity-90 transition-all">Save Mood & Vibe 🧠</button>
        </div>

        <!-- 4. LIVING TWIN & SOCIAL CIRCLE BRIDGE -->
        <div class="bg-gradient-to-r from-burgundy to-burgundy-dark rounded-3xl p-4 text-white shadow-md flex items-center justify-between gap-3">
          <div>
            <span class="text-[10px] uppercase font-bold text-gold tracking-wider block">Your Living Companion</span>
            <h4 class="font-heading font-extrabold text-sm mt-0.5">${user.displayName || 'Archi'}'s Twin · ${stage.name}</h4>
            <p class="text-[11px] text-white/80 mt-0.5">Clean meals & positive mood boost your Twin (${breakdown.totalScore}/100)!</p>
          </div>
          <button type="button" onclick="window.switchView('twin')" class="px-3 py-2 rounded-xl bg-gold text-gray-900 text-xs font-extrabold whitespace-nowrap shadow-xs hover:bg-gold-light transition-all">
            View Twin →
          </button>
        </div>

        <!-- Toast notification -->
        <div id="ht-toast" class="hidden fixed bottom-24 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-4 py-2.5 rounded-xl shadow-2xl z-50 transition-all font-semibold"></div>

      </div>
    `;
  }

  function reRender() {
    const mount = document.getElementById('myhealth-mount-point') ? 'myhealth-mount-point' : 'myhealth-mount';
    render(mount);
  }

  window.healthTrackerModule = {
    render,
    selectDate(dateKey) {
      selectedDate = dateKey;
      reRender();
      showToast(`Viewing date: ${dateKey}`);
    },
    shiftDate(delta) {
      const d = new Date(selectedDate);
      d.setDate(d.getDate() + delta);
      selectedDate = d.toISOString().slice(0, 10);
      reRender();
    },
    setMood(val) {
      const log = getLogForDate(selectedDate);
      log.mood = val;
      saveLogForDate(selectedDate, log);
      reRender();
    },
    setEnergy(val) {
      const log = getLogForDate(selectedDate);
      log.energy = val;
      saveLogForDate(selectedDate, log);
      reRender();
    },
    saveMentalState() {
      const stress = parseInt(document.getElementById('ht-input-stress')?.value || '2', 10);
      const log = getLogForDate(selectedDate);
      log.stress = stress;
      saveLogForDate(selectedDate, log);
      reRender();
      showToast('Mood & mind vibe saved! 🧠');
    },
    saveMeals() {
      const log = getLogForDate(selectedDate);
      log.meals = {
        breakfast: document.getElementById('ht-meal-breakfast')?.value.trim() || '',
        lunch: document.getElementById('ht-meal-lunch')?.value.trim() || '',
        dinner: document.getElementById('ht-meal-dinner')?.value.trim() || '',
        snacks: document.getElementById('ht-meal-snacks')?.value.trim() || ''
      };
      saveLogForDate(selectedDate, log);
      reRender();
      showToast('Daily meals saved! 🍽️');
    },
    shareHealthyMealToSocial() {
      this.saveMeals();
      if (window.openShareModal) {
        window.openShareModal({
          badgeTitle: '🥗 Clean Fuel Day Logged',
          twinStage: 3,
          twinStageName: 'Nutrition Win'
        });
      } else {
        window.switchView('social');
      }
    },
    getTodayLog() {
      return getLogForDate(getTodayKey());
    },
    getPast7Days() {
      const logs = loadAllLogs();
      const result = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const k = d.toISOString().slice(0, 10);
        result.push(logs[k] || { date: k, water: 0, steps: 0, sleepHours: 0, workout: { done: false, duration: 0 } });
      }
      return result;
    },
    scrollToSection(sec) {
      if (sec === 'dashboard') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

})();

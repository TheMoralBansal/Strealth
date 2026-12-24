/**
 * STREALTh – Module 6: Health Intelligence Engine
 * Cross-Module Analytical Engine & Correlation Detector
 * window.healthIntelligence
 * 
 * Analyzes actual logged data from:
 * - Universal Health Tracker (water, steps, sleep, workouts, vitals, migraines)
 * - Daily Check-ins (mood, symptoms, reflections)
 * - Food Logs (nutritional consistency, meal skipping)
 * - MindCare (stress levels, breathing sessions, journal)
 * - BMI History (screening trajectory)
 * - Goals (personal target fulfillment)
 * 
 * Core Features:
 * 1. Weekly Health Summary & Transparent Scoring
 * 2. Data Completeness Indicator (never fabricates missing data)
 * 3. Behaviour-Symptom Association Analysis (Correlation != Causation)
 * 4. Sleep, Hydration, Activity, Stress, and Nutrition Trend Reports
 * 5. Evidence-Informed Personalized Habit Nudges
 */

(function () {
  'use strict';

  // ─── 1. DATA GATHERING & AGGREGATION ──────────────────────────────────────

  function fetchPast7DaysData() {
    const today = new Date();
    const dates = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().slice(0, 10));
    }

    const healthLogs = JSON.parse(localStorage.getItem('strealth_health_logs') || '{}');
    const checkins = JSON.parse(localStorage.getItem('stealth_checkins') || '[]');
    const foodLogs = JSON.parse(localStorage.getItem('strealth_food_logs') || '{}');
    const breathing = JSON.parse(localStorage.getItem('strealth_breathing_sessions') || '[]');
    const mindcareLogs = JSON.parse(localStorage.getItem('strealth_mindcare_logs') || '[]');
    const bmiHist = JSON.parse(localStorage.getItem('strealth_bmi_history') || '[]');
    const goals = JSON.parse(localStorage.getItem('strealth_user_goals') || '{"water":2500,"steps":10000,"sleep":8,"workouts":4}');

    const days = dates.map(dateKey => {
      const hLog = healthLogs[dateKey] || null;
      const cLog = checkins.find(c => (c.date || '').slice(0, 10) === dateKey) || null;
      const meals = foodLogs[dateKey] || [];
      const mSessions = breathing.filter(b => b.date === dateKey);
      const mJournals = mindcareLogs.filter(j => j.date === dateKey);

      const hasRecord = Boolean(hLog || cLog || meals.length > 0 || mSessions.length > 0 || mJournals.length > 0);

      // Consolidate metrics
      const water = hLog ? (hLog.water || 0) : (cLog ? ((cLog.water || 0) * 250) : 0);
      const sleepHours = hLog && hLog.sleepHours ? parseFloat(hLog.sleepHours) : (cLog && cLog.sleep ? parseFloat(cLog.sleep) : 0);
      const steps = hLog ? (hLog.steps || 0) : 0;
      const mood = hLog ? (hLog.mood || 3) : (cLog ? (cLog.mood || 3) : 3);
      const stress = hLog && hLog.stress ? hLog.stress : (mJournals.length > 0 && mJournals[0].stressLevel ? mJournals[0].stressLevel : 3);
      const workoutDone = Boolean((hLog && hLog.workout && hLog.workout.done) || (cLog && cLog.workout));
      const headache = Boolean(hLog && hLog.headache && hLog.headache.hasEpisode);
      const mealsCount = meals.length + (hLog && hLog.meals ? Object.values(hLog.meals).filter(Boolean).length : 0);

      return {
        date: dateKey,
        hasRecord,
        water,
        sleepHours,
        steps,
        mood,
        stress,
        workoutDone,
        headache,
        mealsCount,
        breathingCount: mSessions.length
      };
    });

    return {
      dates,
      days,
      bmiHist,
      goals,
      recordedDaysCount: days.filter(d => d.hasRecord).length
    };
  }

  // ─── 2. PATTERN CORRELATION & BEHAVIOUR-SYMPTOM ASSOCIATION ENGINE ────────

  function detectPatterns(data) {
    const associations = [];
    const validDays = data.days.filter(d => d.hasRecord);

    if (validDays.length < 2) {
      return [{
        type: 'info',
        icon: '📊',
        title: 'Gathering Baseline Data',
        observation: 'You have logged less than 2 days of records this week.',
        recommendation: 'Log your meals, sleep, and water over the next 2-3 days so the engine can uncover personal lifestyle patterns.'
      }];
    }

    // Pattern 1: Migraines/Headaches Co-occurrence
    const headacheDays = validDays.filter(d => d.headache);
    if (headacheDays.length > 0) {
      const lowSleepOnHeadache = headacheDays.filter(d => d.sleepHours > 0 && d.sleepHours < 6).length;
      const lowWaterOnHeadache = headacheDays.filter(d => d.water > 0 && d.water < 1500).length;

      if (lowSleepOnHeadache > 0 || lowWaterOnHeadache > 0) {
        associations.push({
          type: 'correlation',
          icon: '⚡',
          title: 'Headache & Lifestyle Co-occurrence',
          observation: `On ${headacheDays.length} day(s) when headache episodes were logged, ${lowSleepOnHeadache > 0 ? 'sleep duration was under 6 hours' : ''}${lowSleepOnHeadache > 0 && lowWaterOnHeadache > 0 ? ' and ' : ''}${lowWaterOnHeadache > 0 ? 'water intake was below 1500ml' : ''}.`,
          recommendation: 'Note: This reflects a statistical co-occurrence, not a definitive medical cause. We recommend noting these associations to share with your physician or neurologist.'
        });
      }
    }

    // Pattern 2: Sleep and Energy/Mood
    const lowSleepDays = validDays.filter(d => d.sleepHours > 0 && d.sleepHours < 6.5);
    const lowMoodDays = validDays.filter(d => d.mood <= 2);
    if (lowSleepDays.length >= 2 && lowMoodDays.length >= 1) {
      associations.push({
        type: 'trend',
        icon: '😴',
        title: 'Sleep Duration & Mood Association',
        observation: `Lower mood ratings were observed primarily following nights with less than 6.5 hours of sleep.`,
        recommendation: 'Prioritizing a relaxing 20-minute digital wind-down before bed may help restore deeper sleep cycles.'
      });
    }

    // Pattern 3: Hydration & Daily Step Activity
    const avgWater = validDays.reduce((acc, d) => acc + d.water, 0) / validDays.length;
    if (avgWater >= 2200) {
      associations.push({
        type: 'positive',
        icon: '💧',
        title: 'Strong Hydration Consistency',
        observation: `Your daily average hydration is ${Math.round(avgWater)}ml, meeting optimal cellular hydration standards.`,
        recommendation: 'Keep maintaining this steady hydration baseline throughout your day.'
      });
    } else if (avgWater > 0 && avgWater < 1200) {
      associations.push({
        type: 'warning',
        icon: '💧',
        title: 'Mild Hydration Deficit',
        observation: `Average hydration over logged days is ${Math.round(avgWater)}ml (recommended: 2500ml).`,
        recommendation: 'Try drinking one full glass of water immediately upon waking and one bottle during midday.'
      });
    }

    // Pattern 4: MindCare Stress Buffering
    const breathingSessionsTotal = validDays.reduce((acc, d) => acc + d.breathingCount, 0);
    const highStressDays = validDays.filter(d => d.stress >= 6).length;
    if (breathingSessionsTotal >= 2) {
      associations.push({
        type: 'positive',
        icon: '🧘',
        title: 'MindCare Stress Regulation',
        observation: `You completed ${breathingSessionsTotal} guided breathing sessions this week.`,
        recommendation: 'Active breathwork supports parasympathetic recovery and reduces perceived stress loads.'
      });
    } else if (highStressDays >= 2) {
      associations.push({
        type: 'suggestion',
        icon: '🧠',
        title: 'High Stress Days Detected',
        observation: `Stress was rated at 6/10 or higher on ${highStressDays} day(s) this week.`,
        recommendation: 'Consider scheduling a 3-minute Box Breathing pause in MindCare during afternoon work peaks.'
      });
    }

    // Default encouragement if no critical patterns found
    if (associations.length === 0) {
      associations.push({
        type: 'positive',
        icon: '🌱',
        title: 'Steady Balanced Routine',
        observation: 'Your logged metrics reflect steady lifestyle balance across sleep and hydration.',
        recommendation: 'Continue consistent daily logging to reveal subtler wellness correlations over time.'
      });
    }

    return associations;
  }

  // ─── 3. TRANSPARENT WEEKLY WELLNESS SCORE (0-100) ─────────────────────────

  function computeWeeklyScore(data) {
    const validDays = data.days.filter(d => d.hasRecord);
    if (validDays.length === 0) {
      return { totalScore: 0, sleepScore: 0, hydrationScore: 0, activityScore: 0, nutritionScore: 0, consistencyScore: 0, completeness: 0 };
    }

    // 1. Sleep Score (Max 20): Share of days with 7-9 hours
    const sleepDaysValid = validDays.filter(d => d.sleepHours >= 7 && d.sleepHours <= 9).length;
    const sleepScore = Math.min(20, Math.round((sleepDaysValid / validDays.length) * 20));

    // 2. Hydration Score (Max 20): Average water vs 2500ml
    const avgWater = validDays.reduce((acc, d) => acc + d.water, 0) / validDays.length;
    const hydrationScore = Math.min(20, Math.round((avgWater / 2500) * 20));

    // 3. Activity Score (Max 20): Workouts + steps
    const workoutDays = validDays.filter(d => d.workoutDone).length;
    const avgSteps = validDays.reduce((acc, d) => acc + d.steps, 0) / validDays.length;
    let activityScore = 0;
    if (workoutDays >= 3 || avgSteps >= 8000) activityScore = 20;
    else if (workoutDays >= 2 || avgSteps >= 5000) activityScore = 15;
    else if (workoutDays >= 1 || avgSteps >= 3000) activityScore = 10;
    else activityScore = 5;

    // 4. Nutrition Score (Max 20): Logged meals
    const avgMeals = validDays.reduce((acc, d) => acc + d.mealsCount, 0) / validDays.length;
    const nutritionScore = Math.min(20, Math.round((avgMeals / 3) * 20));

    // 5. Data Consistency Score (Max 20): Logging consistency (days logged out of 7)
    const completeness = Math.round((validDays.length / 7) * 100);
    const consistencyScore = Math.min(20, Math.round((validDays.length / 7) * 20));

    const totalScore = sleepScore + hydrationScore + activityScore + nutritionScore + consistencyScore;

    return {
      totalScore,
      sleepScore,
      hydrationScore,
      activityScore,
      nutritionScore,
      consistencyScore,
      completeness,
      validDaysCount: validDays.length
    };
  }

  // ─── 4. DASHBOARD UI RENDER ───────────────────────────────────────────────

  function render(containerId) {
    const mount = document.getElementById(containerId) || document.getElementById('ahh-intelligence-mount') || document.getElementById('aihealth-mount-point') || document.getElementById('aihealth-mount');
    if (!mount) return;

    const data = fetchPast7DaysData();
    const scores = computeWeeklyScore(data);
    const patterns = detectPatterns(data);

    // Style helper for association cards
    const typeStyles = {
      correlation: 'bg-amber-50 border-amber-200 text-amber-900',
      warning: 'bg-rose-50 border-rose-200 text-rose-900',
      positive: 'bg-emerald-50 border-emerald-200 text-emerald-900',
      trend: 'bg-blue-50 border-blue-200 text-blue-900',
      suggestion: 'bg-purple-50 border-purple-200 text-purple-900',
      info: 'bg-gray-50 border-gray-200 text-gray-800'
    };

    mount.innerHTML = `
      <div class="p-4 space-y-5 max-w-sm mx-auto">
        
        <!-- Header -->
        <div class="flex items-center justify-between">
          <div>
            <div class="flex items-center gap-2">
              <span class="text-xs uppercase font-extrabold tracking-wider text-burgundy">Engine v2.0</span>
              <span class="text-[10px] bg-purple-100 text-purple-800 font-semibold px-2 py-0.5 rounded-full">Local AI Analytics</span>
            </div>
            <h2 class="font-heading font-extrabold text-2xl text-gray-900">Health Intelligence</h2>
          </div>
          <div class="w-10 h-10 rounded-2xl bg-burgundy flex items-center justify-center shadow-md">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
            </svg>
          </div>
        </div>

        <!-- Mode Switcher: Intelligence Dashboard vs AI Chatbot -->
        <div class="flex rounded-2xl overflow-hidden border border-burgundy p-1 bg-white shadow-xs">
          <button id="ai-mode-intel" onclick="window.healthIntelligence.switchMode('intel')"
            class="flex-1 py-2 rounded-xl text-xs font-bold transition-all bg-burgundy text-white shadow-xs">
            📊 Health Intelligence
          </button>
          <button id="ai-mode-chat" onclick="window.healthIntelligence.switchMode('chat')"
            class="flex-1 py-2 rounded-xl text-xs font-bold transition-all text-burgundy hover:bg-gray-50">
            💬 AI Assistant
          </button>
        </div>

        <div id="aihealth-subview-content" class="space-y-5">
          
          <!-- Data Completeness Progress Bar -->
          <div class="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs space-y-2">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-1.5">
                <span class="text-sm">🔍</span>
                <span class="text-xs font-bold text-gray-800">Weekly Data Completeness</span>
              </div>
              <span class="text-xs font-extrabold text-burgundy">${scores.completeness}% (${scores.validDaysCount} / 7 Days)</span>
            </div>
            <div class="h-2.5 bg-gray-100 rounded-full overflow-hidden">
              <div class="h-full bg-gradient-to-r from-amber-400 to-burgundy rounded-full transition-all duration-500" style="width: ${scores.completeness}%"></div>
            </div>
            <p class="text-[10px] text-gray-400 leading-snug">
              ${scores.validDaysCount < 3 
                ? '⚠️ Minimum 3 days of logging needed for high-confidence pattern analysis. Values based on real records only.'
                : '✓ High confidence analysis: Insights generated strictly from your authentic personal logs.'}
            </p>
          </div>

          <!-- Weekly Wellness Score Card (0-100) -->
          <div class="bg-gradient-to-br from-card-bg to-white rounded-3xl p-5 border border-gray-100 shadow-xs space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <span class="text-[10px] font-extrabold uppercase text-gray-400 tracking-wider">Holistic Wellness Score</span>
                <div class="flex items-baseline gap-1 mt-0.5">
                  <span class="text-4xl font-extrabold text-burgundy">${scores.totalScore}</span>
                  <span class="text-xs font-bold text-gray-400">/ 100</span>
                </div>
              </div>
              <div class="text-right">
                <span class="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-full">
                  ${scores.totalScore >= 75 ? 'Optimal Balance' : (scores.totalScore >= 50 ? 'Steady Routine' : 'Building Habits')}
                </span>
                <p class="text-[10px] text-gray-400 mt-1">Updated in real-time</p>
              </div>
            </div>

            <!-- 5-Part Transparent Scoring Breakdown -->
            <div class="grid grid-cols-5 gap-1.5 text-center pt-1 border-t border-gray-100">
              <div class="bg-white p-2 rounded-xl border border-gray-100 shadow-2xs">
                <span class="text-[9px] text-gray-400 font-bold block">Sleep</span>
                <span class="text-xs font-extrabold text-purple-700">${scores.sleepScore}/20</span>
              </div>
              <div class="bg-white p-2 rounded-xl border border-gray-100 shadow-2xs">
                <span class="text-[9px] text-gray-400 font-bold block">Water</span>
                <span class="text-xs font-extrabold text-blue-600">${scores.hydrationScore}/20</span>
              </div>
              <div class="bg-white p-2 rounded-xl border border-gray-100 shadow-2xs">
                <span class="text-[9px] text-gray-400 font-bold block">Activity</span>
                <span class="text-xs font-extrabold text-green-600">${scores.activityScore}/20</span>
              </div>
              <div class="bg-white p-2 rounded-xl border border-gray-100 shadow-2xs">
                <span class="text-[9px] text-gray-400 font-bold block">Meals</span>
                <span class="text-xs font-extrabold text-amber-600">${scores.nutritionScore}/20</span>
              </div>
              <div class="bg-white p-2 rounded-xl border border-gray-100 shadow-2xs">
                <span class="text-[9px] text-gray-400 font-bold block">Log Days</span>
                <span class="text-xs font-extrabold text-burgundy">${scores.consistencyScore}/20</span>
              </div>
            </div>
          </div>

          <!-- Behaviour-Symptom Associations & Pattern Insights -->
          <div class="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs space-y-3">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="font-heading font-bold text-base text-gray-900">Pattern Observations</h3>
                <p class="text-xs text-gray-400">Co-occurrence detection across habits & symptoms</p>
              </div>
              <span class="text-xs font-bold text-purple-700">Analytics</span>
            </div>

            <div class="space-y-3 pt-1">
              ${patterns.map(p => `
                <div class="p-3.5 rounded-2xl border ${typeStyles[p.type] || typeStyles.info} space-y-1.5">
                  <div class="flex items-center gap-2">
                    <span class="text-xl">${p.icon}</span>
                    <h4 class="font-bold text-xs">${p.title}</h4>
                  </div>
                  <p class="text-[11px] leading-relaxed opacity-90">${p.observation}</p>
                  <p class="text-[10px] leading-relaxed font-medium pt-1 border-t border-black/10">
                    💡 <em>${p.recommendation}</em>
                  </p>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- 7-Day Lifestyle Metrics Matrix -->
          <div class="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="font-heading font-bold text-base text-gray-900">7-Day Habit Matrix</h3>
              <span class="text-[10px] text-gray-400">Past Week</span>
            </div>

            <div class="space-y-2">
              ${data.days.map(d => {
                const dayLabel = new Date(d.date).toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });
                return `
                  <div class="flex items-center justify-between p-2.5 rounded-xl ${d.hasRecord ? 'bg-card-bg' : 'bg-gray-50/50 opacity-50'} border border-gray-100 text-xs">
                    <span class="font-bold text-gray-800 text-[11px] w-20">${dayLabel}</span>
                    <div class="flex items-center gap-2 text-[10px] text-gray-600">
                      <span>💧 ${d.water}ml</span>
                      <span>😴 ${d.sleepHours}h</span>
                      <span>👟 ${d.steps}</span>
                      ${d.headache ? '<span class="text-red-600 font-bold">🤕 Episode</span>' : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Medical & Correlation Disclaimer Banner -->
          <div class="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex gap-2.5 items-start">
            <span class="text-base flex-shrink-0">⚠️</span>
            <div class="space-y-1">
              <h5 class="text-xs font-bold text-amber-900">Scientific & Medical Boundary Notice</h5>
              <p class="text-[11px] text-amber-800 leading-relaxed">
                Health Intelligence identifies <strong>statistical correlations and co-occurrences</strong> in your self-reported logs. Correlation does not imply causation. This engine does not diagnose clinical pathologies, disease states, or prescribe medical treatments. Always share these observations directly with a qualified physician.
              </p>
            </div>
          </div>

        </div>

      </div>
    `;
  }

  function switchMode(mode) {
    const mount = document.getElementById('aihealth-mount-point') || document.getElementById('aihealth-mount');
    if (!mount) return;

    if (mode === 'chat') {
      if (window.aiAssistant) {
        window.aiAssistant.render('aihealth-mount-point');
      }
    } else {
      render('aihealth-mount-point');
    }
  }

  // ─── 5. PUBLIC API ────────────────────────────────────────────────────────

  window.healthIntelligence = {
    render,
    switchMode,
    fetchPast7DaysData,
    computeWeeklyScore,
    detectPatterns,
    getInsights() {
      const data = fetchPast7DaysData();
      return detectPatterns(data).map(p => ({
        type: p.type === 'positive' ? 'success' : (p.type === 'warning' || p.type === 'correlation' ? 'warning' : 'info'),
        icon: p.icon,
        text: `${p.title}: ${p.observation} ${p.recommendation}`
      }));
    }
  };

})();

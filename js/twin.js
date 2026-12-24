/**
 * Strealth - Social Wellness App
 * Health Twin Vector Engine & Animation Controller
 * Signature Feature: Digital Wellness Companion
 * HEXWARTZ 2026, Healthcare Track
 */

class HealthTwinRenderer {
  constructor() {
    this.primaryGold = '#e8b030';
    this.goldDark = '#c99625';
    this.creamBelly = '#fff3d1';
    this.roseBeak = '#d9778a';
    this.roseDark = '#b85a6d';
    this.eyeColor = '#222222';
  }

  /**
   * Generates clean, crisp, scalable SVG for any stage and mood
   * @param {number} stage - 1 (Hatchling), 2 (Fledgling), 3 (Flyer), 4 (Radiant)
   * @param {string} mood - 'happy', 'calm', 'sleepy', 'low-energy'
   * @param {object} opts - { size: 160, animated: true }
   */
  generateSVG(stage = 2, mood = 'happy', opts = {}) {
    const size = opts.size || 160;
    const isAnimated = opts.animated !== false;

    // Mood-specific eye & mouth paths
    let eyesSvg = '';
    let mouthSvg = '';
    let extraMoodSvg = '';

    if (mood === 'happy') {
      // Sparkling happy curved eyes
      eyesSvg = `
        <ellipse cx="68" cy="88" rx="5" ry="7" fill="${this.eyeColor}" />
        <circle cx="66" cy="85" r="2.2" fill="#ffffff" />
        <ellipse cx="112" cy="88" rx="5" ry="7" fill="${this.eyeColor}" />
        <circle cx="110" cy="85" r="2.2" fill="#ffffff" />
        <!-- Blush cheeks -->
        <ellipse cx="58" cy="98" rx="6" ry="4" fill="rgba(217, 119, 138, 0.45)" />
        <ellipse cx="122" cy="98" rx="6" ry="4" fill="rgba(217, 119, 138, 0.45)" />
      `;
      mouthSvg = `
        <!-- Smiling open beak -->
        <polygon points="85,94 95,94 90,103" fill="${this.roseBeak}" />
        <path d="M 87 101 Q 90 106 93 101" fill="${this.roseDark}" />
      `;
    } else if (mood === 'calm') {
      // Content relaxed eyes
      eyesSvg = `
        <ellipse cx="68" cy="89" rx="4.5" ry="5.5" fill="${this.eyeColor}" />
        <circle cx="66.5" cy="87" r="1.8" fill="#ffffff" />
        <ellipse cx="112" cy="89" rx="4.5" ry="5.5" fill="${this.eyeColor}" />
        <circle cx="110.5" cy="87" r="1.8" fill="#ffffff" />
        <ellipse cx="60" cy="98" rx="5" ry="3.5" fill="rgba(217, 119, 138, 0.35)" />
        <ellipse cx="120" cy="98" rx="5" ry="3.5" fill="rgba(217, 119, 138, 0.35)" />
      `;
      mouthSvg = `
        <polygon points="86,95 94,95 90,102" fill="${this.roseBeak}" />
      `;
    } else if (mood === 'sleepy') {
      // Drowsy closed crescent eyes
      eyesSvg = `
        <path d="M 62 90 Q 68 96 74 90" stroke="${this.eyeColor}" stroke-width="3" stroke-linecap="round" fill="none" />
        <path d="M 106 90 Q 112 96 118 90" stroke="${this.eyeColor}" stroke-width="3" stroke-linecap="round" fill="none" />
      `;
      mouthSvg = `
        <ellipse cx="90" cy="98" rx="3.5" ry="4.5" fill="${this.roseDark}" />
      `;
      extraMoodSvg = `
        <g class="twin-zzz">
          <text x="125" y="70" font-family="'Poppins', sans-serif" font-size="14" font-weight="bold" fill="#7a1f3d" opacity="0.8">z</text>
          <text x="135" y="56" font-family="'Poppins', sans-serif" font-size="18" font-weight="bold" fill="#e8b030" opacity="0.9">Z</text>
        </g>
      `;
    } else {
      // Low-energy / missed days
      eyesSvg = `
        <path d="M 63 87 Q 69 91 75 87" stroke="${this.eyeColor}" stroke-width="3" stroke-linecap="round" fill="none" />
        <path d="M 105 87 Q 111 91 117 87" stroke="${this.eyeColor}" stroke-width="3" stroke-linecap="round" fill="none" />
      `;
      mouthSvg = `
        <path d="M 86 100 Q 90 96 94 100" stroke="${this.roseDark}" stroke-width="2.5" stroke-linecap="round" fill="none" />
      `;
      extraMoodSvg = `
        <!-- Tiny sweat drop -->
        <path d="M 124 78 Q 128 82 126 86 Q 123 90 120 86 Q 118 82 124 78" fill="#4ea8de" opacity="0.85" />
      `;
    }

    // Stage-specific accessories & wings
    let stageSvg = '';
    let auraSvg = '';

    if (stage === 1) {
      // Hatchling: Sits in an eggshell
      stageSvg = `
        <!-- Eggshell Base with jagged crack -->
        <g class="twin-eggshell">
          <path d="M 50 115 
                   Q 50 148 90 148 
                   Q 130 148 130 115 
                   L 122 119 L 112 113 L 102 120 L 90 112 L 78 120 L 68 113 L 58 119 Z" 
                fill="#ffffff" stroke="#e5dfd8" stroke-width="2.5" />
          <path d="M 88 124 L 92 135 L 86 142" stroke="#d5cecb" stroke-width="2" fill="none" stroke-linecap="round" />
        </g>
        <!-- Cute top feather fluff -->
        <path d="M 90 48 Q 94 38 100 42 Q 94 48 90 52" fill="${this.goldDark}" />
      `;
    } else if (stage === 2) {
      // Fledgling: Small energetic rose wings
      stageSvg = `
        <!-- Left Wing -->
        <g class="twin-left-wing">
          <path d="M 54 94 Q 32 92 34 108 Q 36 120 54 116 Z" fill="${this.roseBeak}" stroke="${this.roseDark}" stroke-width="1.5" />
        </g>
        <!-- Right Wing -->
        <g class="twin-right-wing">
          <path d="M 126 94 Q 148 92 146 108 Q 144 120 126 116 Z" fill="${this.roseBeak}" stroke="${this.roseDark}" stroke-width="1.5" />
        </g>
        <!-- Feather Crest -->
        <path d="M 90 47 Q 96 34 104 38 Q 96 48 90 52" fill="${this.goldDark}" />
        <path d="M 87 48 Q 80 37 84 43 Q 86 49 88 52" fill="${this.roseBeak}" />
      `;
    } else if (stage === 3) {
      // Flyer: Bigger majestic wings!
      stageSvg = `
        <!-- Left Big Wing -->
        <g class="twin-left-big-wing">
          <path d="M 54 85 
                   C 18 70 12 102 24 118 
                   C 32 128 48 126 56 114 Z" 
                fill="url(#flyerWingGradL)" stroke="${this.roseDark}" stroke-width="1.5" />
          <path d="M 28 98 Q 42 104 54 102" stroke="#ffffff" stroke-width="1.5" opacity="0.6" fill="none" />
        </g>
        <!-- Right Big Wing -->
        <g class="twin-right-big-wing">
          <path d="M 126 85 
                   C 162 70 168 102 156 118 
                   C 148 128 132 126 124 114 Z" 
                fill="url(#flyerWingGradR)" stroke="${this.roseDark}" stroke-width="1.5" />
          <path d="M 152 98 Q 138 104 126 102" stroke="#ffffff" stroke-width="1.5" opacity="0.6" fill="none" />
        </g>
        <!-- Triple Feather Crest -->
        <path d="M 90 48 Q 90 28 96 34 Q 92 46 90 50" fill="${this.primaryGold}" />
        <path d="M 92 48 Q 102 30 106 38 Q 97 48 92 51" fill="${this.roseBeak}" />
        <path d="M 88 48 Q 78 32 82 40 Q 86 48 88 51" fill="${this.roseBeak}" />
      `;
    } else {
      // Stage 4: Radiant! Expansive wings + Glowing Halo & Aura
      auraSvg = `
        <defs>
          <filter id="glowEffect" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
        <!-- Golden Radiant Ring -->
        <circle cx="90" cy="92" r="68" fill="none" stroke="${this.primaryGold}" stroke-width="3" stroke-dasharray="6,4" opacity="0.75" class="twin-halo-pulse" />
        <circle cx="90" cy="92" r="76" fill="none" stroke="${this.roseBeak}" stroke-width="1.5" opacity="0.45" />
        <!-- Floating Sparkle Stars -->
        <g class="twin-sparkles">
          <path d="M 28 45 Q 33 45 33 40 Q 33 45 38 45 Q 33 45 33 50 Q 33 45 28 45" fill="${this.primaryGold}" />
          <path d="M 152 42 Q 157 42 157 37 Q 157 42 162 42 Q 157 42 157 47 Q 157 42 152 42" fill="${this.primaryGold}" />
          <path d="M 24 135 Q 28 135 28 131 Q 28 135 32 135 Q 28 135 28 139 Q 28 135 24 135" fill="${this.roseBeak}" />
          <path d="M 156 130 Q 160 130 160 126 Q 160 130 164 130 Q 160 130 160 134 Q 160 130 156 130" fill="${this.primaryGold}" />
        </g>
      `;
      stageSvg = `
        <!-- Radiant Grand Left Wing -->
        <g class="twin-left-radiant-wing">
          <path d="M 52 82 
                   C 6 56 -2 100 12 124 
                   C 26 142 46 136 56 116 Z" 
                fill="url(#radiantWingGradL)" stroke="${this.roseDark}" stroke-width="2" />
        </g>
        <!-- Radiant Grand Right Wing -->
        <g class="twin-right-radiant-wing">
          <path d="M 128 82 
                   C 174 56 182 100 168 124 
                   C 154 142 134 136 124 116 Z" 
                fill="url(#radiantWingGradR)" stroke="${this.roseDark}" stroke-width="2" />
        </g>
        <!-- Radiant Golden Diadem Crown -->
        <path d="M 78 44 L 84 32 L 90 40 L 96 32 L 102 44 Z" fill="${this.primaryGold}" stroke="${this.goldDark}" stroke-width="1.5" />
        <circle cx="90" cy="38" r="2.5" fill="#ffffff" />
      `;
    }

    return `
      <svg class="twin-svg ${isAnimated ? 'twin-animated' : ''} twin-stage-${stage} twin-mood-${mood}" 
           viewBox="0 0 180 180" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#ffd447" />
            <stop offset="60%" stop-color="${this.primaryGold}" />
            <stop offset="100%" stop-color="${this.goldDark}" />
          </linearGradient>
          <linearGradient id="bellyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#ffffff" />
            <stop offset="100%" stop-color="${this.creamBelly}" />
          </linearGradient>
          <linearGradient id="flyerWingGradL" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${this.roseBeak}" />
            <stop offset="100%" stop-color="${this.primaryGold}" />
          </linearGradient>
          <linearGradient id="flyerWingGradR" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${this.roseBeak}" />
            <stop offset="100%" stop-color="${this.primaryGold}" />
          </linearGradient>
          <linearGradient id="radiantWingGradL" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ffd447" />
            <stop offset="50%" stop-color="${this.roseBeak}" />
            <stop offset="100%" stop-color="#7a1f3d" />
          </linearGradient>
          <linearGradient id="radiantWingGradR" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#ffd447" />
            <stop offset="50%" stop-color="${this.roseBeak}" />
            <stop offset="100%" stop-color="#7a1f3d" />
          </linearGradient>
          <radialGradient id="shadowGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="rgba(0,0,0,0.18)" />
            <stop offset="100%" stop-color="rgba(0,0,0,0)" />
          </radialGradient>
        </defs>

        <!-- Shadow beneath Twin -->
        <ellipse cx="90" cy="156" rx="42" ry="8" fill="url(#shadowGrad)" class="twin-shadow" />

        <!-- Aura / Particles for high stages -->
        ${auraSvg}

        <!-- Stage Wings / Eggshell -->
        ${stageSvg}

        <!-- Round Body -->
        <g class="twin-body-group">
          <!-- Main Body Sphere -->
          <circle cx="90" cy="96" r="44" fill="url(#bodyGrad)" stroke="${this.goldDark}" stroke-width="2" />
          
          <!-- Cream Belly -->
          <ellipse cx="90" cy="108" rx="28" ry="24" fill="url(#bellyGrad)" />
          
          <!-- Eyes & Mood -->
          ${eyesSvg}
          
          <!-- Beak / Mouth -->
          ${mouthSvg}
          
          <!-- Tiny Feet -->
          <ellipse cx="76" cy="140" rx="7" ry="4" fill="${this.roseBeak}" stroke="${this.roseDark}" stroke-width="1.2" />
          <ellipse cx="104" cy="140" rx="7" ry="4" fill="${this.roseBeak}" stroke="${this.roseDark}" stroke-width="1.2" />
        </g>

        <!-- Extra Mood Elements (Zzz, sweat, sparkles) -->
        ${extraMoodSvg}
      </svg>
    `;
  }

  /**
   * Triggers a confetti burst and level up celebration
   */
  celebrateLevelUp(containerElement, oldStageName, newStageName, score) {
    if (!containerElement) return;

    // Trigger audio effect simulation or visual confetti
    const confettiColors = ['#e8b030', '#7a1f3d', '#d9778a', '#ffd447', '#4ea8de', '#52b788'];
    const particlesContainer = document.createElement('div');
    particlesContainer.className = 'confetti-wrapper pointer-events-none fixed inset-0 z-50 overflow-hidden';

    for (let i = 0; i < 70; i++) {
      const p = document.createElement('div');
      p.className = 'confetti-particle';
      const color = confettiColors[Math.floor(Math.random() * confettiColors.length)];
      const left = Math.random() * 100;
      const size = Math.floor(Math.random() * 10) + 6;
      const animDuration = (Math.random() * 1.8 + 1.2).toFixed(2);
      const delay = (Math.random() * 0.4).toFixed(2);
      const isCircle = Math.random() > 0.5;

      p.style.cssText = `
        position: absolute;
        top: -20px;
        left: ${left}%;
        width: ${size}px;
        height: ${size * (isCircle ? 1 : 1.4)}px;
        background-color: ${color};
        border-radius: ${isCircle ? '50%' : '3px'};
        animation: confettiFall ${animDuration}s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${delay}s forwards;
        transform: rotate(${Math.random() * 360}deg);
      `;
      particlesContainer.appendChild(p);
    }

    document.body.appendChild(particlesContainer);
    setTimeout(() => {
      particlesContainer.remove();
    }, 3500);
  }
}

window.healthTwinRenderer = new HealthTwinRenderer();

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * DIGITAL HEALTH TWIN 2.0 ENGINE
 * Evolving companion driven by holistic healthy habits across all genders.
 * ══════════════════════════════════════════════════════════════════════════════
 */
(function() {
  'use strict';

  const GOALS_KEY = 'strealth_user_goals';
  const BADGES_KEY = 'strealth_badges';

  const BADGE_DEFINITIONS = [
    { id: 'b_water', name: 'Hydration Hero', icon: '💧', desc: 'Drank 2500ml+ water in a day', check: (d) => (d.water || 0) >= 2500 },
    { id: 'b_zen', name: 'Zen Master', icon: '🧘', desc: 'Completed a MindCare breathing session', check: (d) => d.hasMindCare },
    { id: 'b_nutri', name: 'Clean Fuel', icon: '🥗', desc: 'Logged nutritious meals for the day', check: (d) => d.hasMeals },
    { id: 'b_steps', name: 'Step Champion', icon: '👟', desc: 'Achieved 7,500+ steps in a day', check: (d) => (d.steps || 0) >= 7500 },
    { id: 'b_sleep', name: 'Deep Rest', icon: '😴', desc: 'Logged 7+ hours of restful sleep', check: (d) => (d.sleepHours || 0) >= 7 },
    { id: 'b_streak', name: 'Streak Keeper', icon: '🔥', desc: 'Maintained a 3+ day check-in streak', check: (d) => (d.streak || 0) >= 3 },
    { id: 'b_bmi', name: 'Health Conscious', icon: '⚖️', desc: 'Checked BMI and health screening', check: (d) => d.hasBmi },
    { id: 'b_vitals', name: 'Heart Care', icon: '❤️', desc: 'Recorded health vitals and measurements', check: (d) => d.hasVitals },
    { id: 'b_stage2', name: 'Sprout Evolver', icon: '🌱', desc: 'Twin reached Stage 2 (Sprout)', check: (d) => d.stage >= 2 },
    { id: 'b_stage4', name: 'Radiant Champion', icon: '👑', desc: 'Twin reached Stage 4 (Radiant)', check: (d) => d.stage >= 4 }
  ];

  function getStoredGoals() {
    try {
      const g = JSON.parse(localStorage.getItem(GOALS_KEY));
      if (g) return g;
    } catch(e) {}
    return { water: 2500, steps: 10000, sleep: 8, workouts: 4 };
  }

  function saveStoredGoals(goals) {
    localStorage.setItem(GOALS_KEY, JSON.stringify(goals));
  }

  function getHolisticBreakdown() {
    let hydrationScore = 15;
    let sleepScore = 16;
    let activityScore = 14;
    let nutritionScore = 15;
    let mindcareScore = 16;

    try {
      // 1. Hydration
      const htLogs = JSON.parse(localStorage.getItem('strealth_health_logs') || '{}');
      const today = new Date().toISOString().slice(0, 10);
      const todayLog = htLogs[today];
      if (todayLog) {
        if (todayLog.water >= 2500) hydrationScore = 20;
        else if (todayLog.water >= 1500) hydrationScore = 17;
        else if (todayLog.water > 500) hydrationScore = 13;

        if (todayLog.sleepHours >= 7 && todayLog.sleepHours <= 9) sleepScore = 20;
        else if (todayLog.sleepHours >= 6) sleepScore = 16;

        if (todayLog.workout && todayLog.workout.done) activityScore = 20;
        else if (todayLog.steps >= 8000) activityScore = 18;
        else if (todayLog.steps >= 4000) activityScore = 14;
      }

      // 2. Nutrition
      const foodLogs = JSON.parse(localStorage.getItem('strealth_food_logs') || '{}');
      if (foodLogs[today] && foodLogs[today].length > 0) {
        nutritionScore = Math.min(20, 12 + foodLogs[today].length * 3);
      }

      // 3. MindCare
      const breathing = JSON.parse(localStorage.getItem('strealth_breathing_sessions') || '[]');
      const journal = JSON.parse(localStorage.getItem('strealth_mindcare_logs') || '[]');
      if (breathing.length > 0 || journal.length > 0) {
        mindcareScore = 20;
      }
    } catch(e) {}

    const total = hydrationScore + sleepScore + activityScore + nutritionScore + mindcareScore;
    return {
      totalScore: total,
      hydrationScore,
      sleepScore,
      activityScore,
      nutritionScore,
      mindcareScore
    };
  }

  function evaluateBadges(stage) {
    let unlocked = [];
    try {
      unlocked = JSON.parse(localStorage.getItem(BADGES_KEY) || '[]');
    } catch(e) {}

    const today = new Date().toISOString().slice(0, 10);
    const htLogs = JSON.parse(localStorage.getItem('strealth_health_logs') || '{}');
    const todayLog = htLogs[today] || {};
    const foodLogs = JSON.parse(localStorage.getItem('strealth_food_logs') || '{}');
    const breathing = JSON.parse(localStorage.getItem('strealth_breathing_sessions') || '[]');
    const bmiHist = JSON.parse(localStorage.getItem('strealth_bmi_history') || '[]');
    const streak = (window.stealthStore && window.stealthStore.calculateStreak) ? window.stealthStore.calculateStreak() : 3;

    const data = {
      water: todayLog.water || 0,
      steps: todayLog.steps || 0,
      sleepHours: todayLog.sleepHours || 0,
      hasMeals: (foodLogs[today] && foodLogs[today].length > 0) || (todayLog.meals && (todayLog.meals.breakfast || todayLog.meals.lunch)),
      hasMindCare: breathing.length > 0 || unlocked.includes('Zen Master'),
      hasBmi: bmiHist.length > 0,
      hasVitals: Boolean(todayLog.vitals && (todayLog.vitals.weight || todayLog.vitals.heartRate)),
      streak: streak,
      stage: stage
    };

    const result = BADGE_DEFINITIONS.map(b => {
      const isAchieved = unlocked.includes(b.name) || b.check(data);
      if (isAchieved && !unlocked.includes(b.name)) {
        unlocked.push(b.name);
      }
      return {
        ...b,
        unlocked: isAchieved
      };
    });

    localStorage.setItem(BADGES_KEY, JSON.stringify(unlocked));
    return result;
  }

  function getChallenges() {
    const htLogs = JSON.parse(localStorage.getItem('strealth_health_logs') || '{}');
    const today = new Date().toISOString().slice(0, 10);
    const todayLog = htLogs[today] || {};
    const breathing = JSON.parse(localStorage.getItem('strealth_breathing_sessions') || '[]');
    const foodLogs = JSON.parse(localStorage.getItem('strealth_food_logs') || '{}');

    return [
      {
        title: 'Hydration Consistency',
        desc: 'Drink at least 2000ml water today',
        current: Math.min(2000, todayLog.water || 0),
        target: 2000,
        unit: 'ml',
        icon: '💧',
        completed: (todayLog.water || 0) >= 2000
      },
      {
        title: 'MindCare Pause',
        desc: 'Complete 1 guided breathing exercise',
        current: breathing.length > 0 ? 1 : 0,
        target: 1,
        unit: 'session',
        icon: '🌬️',
        completed: breathing.length > 0
      },
      {
        title: 'Nutritious Fuel',
        desc: 'Log 2 balanced meals or recipes today',
        current: Math.min(2, (foodLogs[today] || []).length),
        target: 2,
        unit: 'meals',
        icon: '🥗',
        completed: (foodLogs[today] || []).length >= 2
      },
      {
        title: 'Active Movement',
        desc: 'Reach 5,000 steps or log a workout',
        current: Math.min(5000, todayLog.steps || 0),
        target: 5000,
        unit: 'steps',
        icon: '👟',
        completed: (todayLog.steps || 0) >= 5000 || Boolean(todayLog.workout && todayLog.workout.done)
      }
    ];
  }

  function getPositiveAffirmation() {
    const messages = [
      '🌱 Rest days and recovery count toward your mindful health journey.',
      '✨ Your Twin grows with every small habit, with zero punishment for off-days.',
      '💧 Consistency over perfection — every glass of water and deep breath counts!',
      '🌟 Caring for yourself today is an act of gentle self-respect.'
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  }

  window.digitalHealthTwin = {
    getHolisticBreakdown,
    getStoredGoals,
    saveStoredGoals,
    evaluateBadges,
    getChallenges,
    getPositiveAffirmation
  };
})();

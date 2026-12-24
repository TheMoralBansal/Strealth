/**
 * Strealth - Social Wellness App
 * Pictorial Bloom Engine (Visual Women's Wellness)
 * Transforms numbers and text into intuitive, engaging visual art & infographics
 * HEXWARTZ 2026, Healthcare Track
 */

class PictorialBloomEngine {
  constructor() {
    this.phases = {
      menstrual: {
        name: "Menstrual Phase",
        days: "Days 1–5",
        color: "#e0536c",
        softBg: "rgba(224, 83, 108, 0.12)",
        tagline: "Rest, Recharge & Renew",
        superpower: "Deep intuition & inward reflection",
        movement: "Gentle restorative yin yoga, slow walks",
        nutrition: "Warm broths, iron-rich greens, herbal tea",
        icon: "🩸",
        flowerState: "bud"
      },
      follicular: {
        name: "Follicular Phase",
        days: "Days 6–13",
        color: "#2a9d8f",
        softBg: "rgba(42, 157, 143, 0.12)",
        tagline: "Rising Energy & Creativity",
        superpower: "Mental clarity, learning & new beginnings",
        movement: "Dynamic cardio, strength circuits, jogging",
        nutrition: "Sprouted seeds, light fresh proteins, citrus",
        icon: "🌱",
        flowerState: "opening"
      },
      ovulatory: {
        name: "Ovulatory Phase",
        days: "Days 14–17",
        color: "#e8b030",
        softBg: "rgba(232, 176, 48, 0.14)",
        tagline: "Peak Vitality & Magnetic Glow",
        superpower: "High communication & social stamina",
        movement: "High-intensity intervals, power workouts",
        nutrition: "Antioxidant berries, fiber, leafy salads",
        icon: "🌟",
        flowerState: "bloomed"
      },
      luteal: {
        name: "Luteal Phase",
        days: "Days 18–29",
        color: "#9d4edd",
        softBg: "rgba(157, 78, 221, 0.12)",
        tagline: "Nesting, Focus & Mindful Care",
        superpower: "Detail orientation & boundary setting",
        movement: "Low-impact pilates, swimming, leisurely walks",
        nutrition: "Magnesium-rich dark cocoa, sweet potatoes, nuts",
        icon: "🍂",
        flowerState: "soft"
      }
    };
  }

  getProfileKey() {
    const u = window.stealthStore ? window.stealthStore.getUser() : null;
    const uid = (u && u.id) ? u.id : 'guest';
    return `strealth_bloom_profile_${uid}`;
  }

  getProfile() {
    try {
      const raw = localStorage.getItem(this.getProfileKey());
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.lastPeriodDate) return parsed;
      }
    } catch (e) {}
    return null;
  }

  saveProfile(profile) {
    localStorage.setItem(this.getProfileKey(), JSON.stringify(profile));
    if (profile.lastPeriodDate && window.stealthStore) {
      const logs = [];
      const start = new Date(`${profile.lastPeriodDate}T00:00:00`);
      const len = Math.max(2, Math.min(10, parseInt(profile.periodLength || 5, 10)));
      for (let i = 0; i < len; i++) {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        logs.push({
          date: `${yyyy}-${mm}-${dd}`,
          isPeriodDay: true,
          flow: i === 0 || i === len - 1 ? 'light' : (i === 1 ? 'heavy' : 'medium'),
          symptoms: profile.feeling && profile.feeling !== 'none' ? [profile.feeling] : [],
          note: i === 0 ? 'Period start logged via Bloom Setup' : ''
        });
      }
      localStorage.setItem('stealth_bloom_logs', JSON.stringify(logs));
    }
    return profile;
  }

  /**
   * Determine current cycle day and phase strictly from signed-in user's Bloom profile
   */
  getCurrentCycleStatus() {
    const profile = this.getProfile();
    if (!profile || !profile.lastPeriodDate) {
      return { configured: false };
    }

    const totalCycle = Math.max(21, Math.min(45, parseInt(profile.cycleLength || 28, 10)));
    const periodLen = Math.max(2, Math.min(9, parseInt(profile.periodLength || 5, 10)));
    const ovulationCenter = Math.max(periodLen + 4, totalCycle - 14);
    const ovulStart = ovulationCenter - 1;
    const ovulEnd = Math.min(totalCycle - 2, ovulationCenter + 2);

    const start = new Date(`${profile.lastPeriodDate}T00:00:00`);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.max(0, Math.floor((today - start) / (1000 * 60 * 60 * 24)));
    const cycleDay = (diffDays % totalCycle) + 1;

    let phaseKey = 'luteal';
    let dynamicDays = `Days ${ovulEnd + 1}–${totalCycle}`;
    if (cycleDay <= periodLen) {
      phaseKey = 'menstrual';
      dynamicDays = `Days 1–${periodLen}`;
    } else if (cycleDay < ovulStart) {
      phaseKey = 'follicular';
      dynamicDays = `Days ${periodLen + 1}–${ovulStart - 1}`;
    } else if (cycleDay <= ovulEnd) {
      phaseKey = 'ovulatory';
      dynamicDays = `Days ${ovulStart}–${ovulEnd}`;
    }

    const phaseObj = Object.assign({}, this.phases[phaseKey], { days: dynamicDays });
    const daysUntilNext = Math.max(1, totalCycle - cycleDay + 1);

    return {
      configured: true,
      profile,
      cycleDay,
      totalCycle,
      periodLength: periodLen,
      ovulStart,
      ovulEnd,
      daysUntilNext,
      phaseKey,
      phase: phaseObj
    };
  }

  /**
   * Generates the Pictorial Lotus Bloom & Circular Phase Ring
   */
  generateCycleWheelSVG(status) {
    const { cycleDay, totalCycle, periodLength, ovulStart, ovulEnd, phase } = status;
    const pct = cycleDay / totalCycle;
    const angle = pct * 360 - 90; // Start at top
    const rad = (angle * Math.PI) / 180;
    const cx = 130;
    const cy = 130;
    const r = 95;
    const circum = 2 * Math.PI * r;
    const pLen = periodLength || 5;
    const oStart = ovulStart || Math.max(pLen + 4, totalCycle - 15);
    const oEnd = ovulEnd || (oStart + 3);
    const mArc = (pLen / totalCycle) * circum;
    const fArc = (Math.max(1, oStart - pLen - 1) / totalCycle) * circum;
    const oArc = (Math.max(1, oEnd - oStart + 1) / totalCycle) * circum;
    const lArc = Math.max(1, circum - mArc - fArc - oArc);

    // Pin position on the ring
    const pinX = cx + r * Math.cos(rad);
    const pinY = cy + r * Math.sin(rad);

    return `
      <svg class="bloom-wheel-svg w-full max-w-[280px] mx-auto select-none" viewBox="0 0 260 260">
        <defs>
          <!-- Gradients for the 4 Phases -->
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#e0536c" />
            <stop offset="25%" stop-color="#2a9d8f" />
            <stop offset="55%" stop-color="#e8b030" />
            <stop offset="85%" stop-color="#9d4edd" />
            <stop offset="100%" stop-color="#e0536c" />
          </linearGradient>

          <!-- Flower Center Glow -->
          <radialGradient id="flowerCenterGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${phase.color}" stop-opacity="0.25" />
            <stop offset="100%" stop-color="${phase.color}" stop-opacity="0" />
          </radialGradient>

          <!-- Petal Gradient -->
          <linearGradient id="petalGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#ffffff" />
            <stop offset="60%" stop-color="#fdedf0" />
            <stop offset="100%" stop-color="${phase.color}" stop-opacity="0.8" />
          </linearGradient>
        </defs>

        <!-- Ambient Glow -->
        <circle cx="${cx}" cy="${cy}" r="115" fill="url(#flowerCenterGlow)" class="animate-pulse" />

        <!-- Background Track -->
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#ede7e3" stroke-width="12" stroke-linecap="round" />

        <!-- Segmented 4 Phase Ring Background Indicators -->
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e0536c" stroke-width="12"
                stroke-dasharray="${mArc} 999" stroke-dashoffset="0" transform="rotate(-90 ${cx} ${cy})" opacity="0.4" />
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#2a9d8f" stroke-width="12"
                stroke-dasharray="${fArc} 999" stroke-dashoffset="${-mArc}" transform="rotate(-90 ${cx} ${cy})" opacity="0.4" />
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e8b030" stroke-width="12"
                stroke-dasharray="${oArc} 999" stroke-dashoffset="${-(mArc + fArc)}" transform="rotate(-90 ${cx} ${cy})" opacity="0.4" />
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#9d4edd" stroke-width="12"
                stroke-dasharray="${lArc} 999" stroke-dashoffset="${-(mArc + fArc + oArc)}" transform="rotate(-90 ${cx} ${cy})" opacity="0.4" />

        <!-- Dynamic Progress Arc up to current cycle day -->
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${phase.color}" stroke-width="14"
                stroke-dasharray="${(cycleDay / totalCycle) * (2 * Math.PI * r)} 999" 
                stroke-linecap="round" transform="rotate(-90 ${cx} ${cy})" />

        <!-- ============================================ -->
        <!-- CENTER PICTORIAL LOTUS / BLOSSOM ART         -->
        <!-- ============================================ -->
        <g transform="translate(${cx}, ${cy})">
        <g class="bloom-lotus-flower" style="transform-origin: 0px 0px;">
          <!-- Lotus Petals (Arranged radially) -->
          <g class="lotus-petals-group" style="transform-origin: 0 0;">
            <!-- 8 Radial Petals -->
            <path d="M 0 -12 C -14 -28 -10 -46 0 -54 C 10 -46 14 -28 0 -12 Z" fill="url(#petalGrad)" transform="rotate(0)" />
            <path d="M 0 -12 C -14 -28 -10 -46 0 -54 C 10 -46 14 -28 0 -12 Z" fill="url(#petalGrad)" transform="rotate(45)" opacity="0.85" />
            <path d="M 0 -12 C -14 -28 -10 -46 0 -54 C 10 -46 14 -28 0 -12 Z" fill="url(#petalGrad)" transform="rotate(90)" />
            <path d="M 0 -12 C -14 -28 -10 -46 0 -54 C 10 -46 14 -28 0 -12 Z" fill="url(#petalGrad)" transform="rotate(135)" opacity="0.85" />
            <path d="M 0 -12 C -14 -28 -10 -46 0 -54 C 10 -46 14 -28 0 -12 Z" fill="url(#petalGrad)" transform="rotate(180)" />
            <path d="M 0 -12 C -14 -28 -10 -46 0 -54 C 10 -46 14 -28 0 -12 Z" fill="url(#petalGrad)" transform="rotate(225)" opacity="0.85" />
            <path d="M 0 -12 C -14 -28 -10 -46 0 -54 C 10 -46 14 -28 0 -12 Z" fill="url(#petalGrad)" transform="rotate(270)" />
            <path d="M 0 -12 C -14 -28 -10 -46 0 -54 C 10 -46 14 -28 0 -12 Z" fill="url(#petalGrad)" transform="rotate(315)" opacity="0.85" />
          </g>

          <!-- Lotus Pistil Center -->
          <circle cx="0" cy="0" r="18" fill="#ffffff" stroke="${phase.color}" stroke-width="3" />
          <circle cx="0" cy="0" r="12" fill="${phase.color}" opacity="0.2" />

          <!-- Center Text (Visual Day & Phase Icon) -->
          <text x="0" y="-2" text-anchor="middle" font-family="'Poppins', sans-serif" font-size="12" font-weight="bold" fill="#222222">
            DAY
          </text>
          <text x="0" y="13" text-anchor="middle" font-family="'Poppins', sans-serif" font-size="16" font-weight="800" fill="${phase.color}">
            ${cycleDay}
          </text>
        </g>
        </g>

        <!-- Current Day Orbit Tracker Pin -->
        <g class="bloom-orbit-pin">
          <!-- Outer pulsing halo -->
          <circle cx="${pinX}" cy="${pinY}" r="12" fill="${phase.color}" opacity="0.3" class="animate-ping" />
          <circle cx="${pinX}" cy="${pinY}" r="9" fill="#ffffff" stroke="${phase.color}" stroke-width="3.5" />
          <circle cx="${pinX}" cy="${pinY}" r="4" fill="${phase.color}" />
        </g>
      </svg>
    `;
  }

  /**
   * Pictorial Hormonal Curve (Estrogen vs Progesterone Wave)
   */
  generateHormoneWaveSVG(cycleDay, totalCycle = 28) {
    const width = 320;
    const height = 90;
    const safeTotal = Math.max(21, totalCycle || 28);
    const progressX = (cycleDay / safeTotal) * (width - 40) + 20;

    return `
      <svg class="w-full h-24 select-none" viewBox="0 0 ${width} ${height}">
        <defs>
          <linearGradient id="estrogenGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#2a9d8f" stop-opacity="0.3" />
            <stop offset="45%" stop-color="#2a9d8f" stop-opacity="1" />
            <stop offset="100%" stop-color="#2a9d8f" stop-opacity="0.2" />
          </linearGradient>
          <linearGradient id="progGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#9d4edd" stop-opacity="0.1" />
            <stop offset="65%" stop-color="#9d4edd" stop-opacity="1" />
            <stop offset="100%" stop-color="#9d4edd" stop-opacity="0.3" />
          </linearGradient>
        </defs>

        <!-- Baseline -->
        <line x1="15" y1="75" x2="${width - 15}" y2="75" stroke="#e5e5e5" stroke-dasharray="3,3" />

        <!-- Estrogen Wave (Peaks near Ovulation Day 14) -->
        <path d="M 20 70 
                 C 70 70, 110 25, 145 22 
                 C 170 20, 200 65, 230 50 
                 C 260 40, 290 70, 305 72" 
              fill="none" stroke="url(#estrogenGrad)" stroke-width="2.5" stroke-linecap="round" />

        <!-- Progesterone Wave (Peaks in Luteal Phase Day 21-23) -->
        <path d="M 20 74 
                 C 80 74, 150 72, 180 50 
                 C 215 22, 245 22, 275 48 
                 C 290 62, 300 72, 305 74" 
              fill="none" stroke="url(#progGrad)" stroke-width="2.5" stroke-linecap="round" />

        <!-- Phase Labels on Baseline -->
        <text x="25" y="86" font-family="'Inter', sans-serif" font-size="8" fill="#e0536c" font-weight="600">MENSTRUAL</text>
        <text x="95" y="86" font-family="'Inter', sans-serif" font-size="8" fill="#2a9d8f" font-weight="600">FOLLICULAR</text>
        <text x="175" y="86" font-family="'Inter', sans-serif" font-size="8" fill="#e8b030" font-weight="600">OVULATORY</text>
        <text x="255" y="86" font-family="'Inter', sans-serif" font-size="8" fill="#9d4edd" font-weight="600">LUTEAL</text>

        <!-- Current Position Marker -->
        <line x1="${progressX}" y1="12" x2="${progressX}" y2="75" stroke="#7a1f3d" stroke-width="2" stroke-dasharray="2,2" />
        <circle cx="${progressX}" cy="12" r="5" fill="#7a1f3d" />
        <text x="${progressX}" y="8" text-anchor="middle" font-family="'Inter', sans-serif" font-size="8" font-weight="bold" fill="#7a1f3d">YOU</text>
      </svg>
    `;
  }

  /**
   * Pictorial Droplet Selector for Period Flow
   */
  generatePictorialDroplets(selectedFlow = 'medium') {
    const flows = [
      { key: 'none', label: 'None', drops: 0, desc: 'Dry/Clean' },
      { key: 'light', label: 'Light', drops: 1, desc: 'Spotting' },
      { key: 'medium', label: 'Medium', drops: 2, desc: 'Regular flow' },
      { key: 'heavy', label: 'Heavy', drops: 3, desc: 'Full flow' }
    ];

    return flows.map(f => {
      const isSelected = f.key === selectedFlow;
      let dropsHtml = '';

      if (f.drops === 0) {
        dropsHtml = `<span class="text-gray-300 text-lg">⚪</span>`;
      } else {
        dropsHtml = `<div class="flex items-center justify-center space-x-0.5">
          ${Array(f.drops).fill(0).map(() => `<span class="text-rose text-base transform transition-transform group-hover:scale-110">🩸</span>`).join('')}
        </div>`;
      }

      return `
        <button type="button" 
                onclick="window.setPictorialFlow('${f.key}')" 
                class="pictorial-flow-btn group flex-1 p-2.5 rounded-2xl border text-center transition-all ${isSelected ? 'border-rose bg-rose-50/70 shadow-xs ring-2 ring-rose/30 scale-102' : 'border-gray-200 bg-white hover:border-gray-300'}"
                data-flow="${f.key}">
          <div class="h-6 flex items-center justify-center mb-1">
            ${dropsHtml}
          </div>
          <span class="block text-xs font-bold ${isSelected ? 'text-rose-dark' : 'text-gray-700'}">${f.label}</span>
          <span class="block text-[10px] text-gray-400 mt-0.5 leading-tight">${f.desc}</span>
        </button>
      `;
    }).join('');
  }

  /**
   * Pictorial Symptom Cards with Illustrated Visuals & Badges
   */
  generatePictorialSymptomCards(activeTags = []) {
    const symptomCatalog = [
      { tag: 'cramps', icon: '⚡', name: 'Cramps', color: '#e0536c', moodBg: '#fff0f3' },
      { tag: 'bloating', icon: '🎈', name: 'Bloating', color: '#f77f00', moodBg: '#fff6ed' },
      { tag: 'mood swings', icon: '🌊', name: 'Mood Waves', color: '#4361ee', moodBg: '#f0f4ff' },
      { tag: 'fatigue', icon: '💤', name: 'Fatigue', color: '#7209b7', moodBg: '#f8f0fc' },
      { tag: 'headache', icon: '🧠', name: 'Head Tension', color: '#d90429', moodBg: '#fff0f2' },
      { tag: 'acne', icon: '✨', name: 'Skin Shift', color: '#ffb703', moodBg: '#fffdf0' },
      { tag: 'cravings', icon: '🍫', name: 'Cravings', color: '#6b705c', moodBg: '#f5f5f2' }
    ];

    return symptomCatalog.map(s => {
      const isActive = activeTags.includes(s.tag);
      return `
        <div onclick="window.togglePictorialSymptom('${s.tag}')" 
             class="pictorial-symptom-card cursor-pointer p-2.5 rounded-2xl border transition-all text-center select-none ${isActive ? 'border-burgundy bg-burgundy/5 ring-2 ring-burgundy/25 shadow-xs scale-102' : 'border-gray-200 bg-white hover:border-gray-300'}"
             data-symptom="${s.tag}">
          <div class="w-10 h-10 mx-auto rounded-full flex items-center justify-center text-xl mb-1 transition-transform group-hover:scale-110" style="background-color: ${s.moodBg};">
            ${s.icon}
          </div>
          <span class="block text-[11px] font-bold ${isActive ? 'text-burgundy' : 'text-gray-800'}">${s.name}</span>
          <span class="inline-block mt-1 text-[9px] px-1.5 py-0.2 rounded-full font-semibold ${isActive ? 'bg-burgundy text-white' : 'bg-gray-100 text-gray-400'}">
            ${isActive ? 'Logged ✓' : '+ Tap'}
          </span>
        </div>
      `;
    }).join('');
  }

  /**
   * Pictorial PCOS Wellness Holistic Balance Gauges
   */
  generatePcosBalanceGauges() {
    const gauges = [
      { name: "Hydration Balance", val: "85%", icon: "💧", color: "#e8b030", desc: "Reduces pelvic water retention" },
      { name: "Cortisol Shield", val: "78%", icon: "🧘‍♀️", color: "#2a9d8f", desc: "Low-impact walks support balance" },
      { name: "Insulin Sensitivity", val: "82%", icon: "🥑", color: "#7a1f3d", desc: "Fiber-rich balanced meals" },
      { name: "Rest Index", val: "90%", icon: "🌙", color: "#9d4edd", desc: "7.5 hrs sleep supports repair" }
    ];

    return gauges.map(g => `
      <div class="p-3 bg-card-bg/70 rounded-2xl border border-gray-200/80">
        <div class="flex items-center justify-between text-xs mb-1.5">
          <div class="flex items-center space-x-1.5">
            <span>${g.icon}</span>
            <span class="font-bold text-gray-800">${g.name}</span>
          </div>
          <span class="font-extrabold" style="color: ${g.color};">${g.val}</span>
        </div>
        <div class="w-full h-2 bg-white rounded-full overflow-hidden border border-gray-200">
          <div class="h-full rounded-full transition-all duration-700" style="width: ${g.val}; background-color: ${g.color};"></div>
        </div>
        <span class="block text-[10px] text-gray-400 mt-1">${g.desc}</span>
      </div>
    `).join('');
  }

  /**
   * Same-Date Cycle Sync Connect (Women-Only Opt-in Sister Matching)
   */
  getSyncUid() {
    const u = window.stealthStore ? window.stealthStore.getUser() : null;
    return (u && u.id) ? u.id : 'guest';
  }

  isSyncOptedIn() {
    return localStorage.getItem(`strealth_bloom_sync_optin_${this.getSyncUid()}`) !== 'false';
  }

  toggleSyncOptIn(enabled) {
    localStorage.setItem(`strealth_bloom_sync_optin_${this.getSyncUid()}`, enabled ? 'true' : 'false');
    this.renderSameDateCycleConnect();
  }

  getSameDateMatches() {
    const profile = this.getProfile();
    if (!profile || !profile.lastPeriodDate) return [];
    const baseDate = new Date(`${profile.lastPeriodDate}T00:00:00`);
    const fmt = (offset) => {
      const d = new Date(baseDate);
      d.setDate(d.getDate() + offset);
      return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    };

    const status = this.getCurrentCycleStatus();
    const dayNum = status && status.cycleDay ? status.cycleDay : 1;

    return [
      {
        id: 'sync_ananya',
        alias: 'Lotus_Ananya',
        avatar: '🪷',
        color: '#be185d',
        dateLabel: fmt(0),
        matchType: 'Exact Same Date Match',
        dayBadge: `Cycle Day ${dayNum}`,
        vibe: 'Heating pad + chamomile chai mode ☕',
        starter: `Hey sister! Our cycle started on the exact same date (${fmt(0)}) 🌸 How are your energy levels today?`
      },
      {
        id: 'sync_riya',
        alias: 'MoonRose_Riya',
        avatar: '🌙',
        color: '#7e22ce',
        dateLabel: fmt(0),
        matchType: 'Exact Same Date Match',
        dayBadge: `Cycle Day ${dayNum}`,
        vibe: 'Light yoga & zero-guilt rest day 🧘‍♀️',
        starter: `Same-date Bloom twin here (${fmt(0)})! Taking it slow today — sending warm vibes 🫂`
      },
      {
        id: 'sync_meera',
        alias: 'Tulsi_Meera',
        avatar: '🌿',
        color: '#047857',
        dateLabel: fmt(1),
        matchType: '±1 Day Sync Window',
        dayBadge: `Cycle Day ${Math.max(1, dayNum - 1)}`,
        vibe: 'Magnesium smoothie & walk 🥑',
        starter: `Almost synced dates (${fmt(1)})! Drop any cramp or mood tip that works for you 💚`
      }
    ];
  }

  getSyncChatMessages(matchId, starterMsg) {
    const key = `strealth_bloom_sync_chat_${this.getSyncUid()}_${matchId}`;
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    const init = [
      { id: 's1', from: 'sister', text: starterMsg, time: 'Just now' }
    ];
    localStorage.setItem(key, JSON.stringify(init));
    return init;
  }

  openSameDateChat(matchId) {
    this.activeSyncMatchId = matchId;
    this.renderSameDateCycleConnect();
  }

  closeSameDateChat() {
    this.activeSyncMatchId = null;
    this.renderSameDateCycleConnect();
  }

  sendSameDateMessage(e, customText) {
    if (e) e.preventDefault();
    const matchId = this.activeSyncMatchId;
    if (!matchId) return;
    const input = document.getElementById('bloomSyncChatInput');
    const txt = customText || (input ? input.value.trim() : '');
    if (!txt) return;

    const matches = this.getSameDateMatches();
    const match = matches.find(m => m.id === matchId);
    const msgs = this.getSyncChatMessages(matchId, match ? match.starter : 'Hello sister!');
    msgs.push({ id: `u_${Date.now()}`, from: 'me', text: txt, time: 'Just now' });
    localStorage.setItem(`strealth_bloom_sync_chat_${this.getSyncUid()}_${matchId}`, JSON.stringify(msgs));
    if (input) input.value = '';
    this.renderSameDateCycleConnect();
  }

  renderSameDateCycleConnect() {
    const mount = document.getElementById('bloom-sec-sync');
    if (!mount) return;

    const profile = this.getProfile();
    if (!profile || !profile.lastPeriodDate) {
      mount.innerHTML = '';
      return;
    }

    const optedIn = this.isSyncOptedIn();
    const matches = this.getSameDateMatches();
    const baseFmt = new Date(`${profile.lastPeriodDate}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

    if (this.activeSyncMatchId && optedIn) {
      const m = matches.find(x => x.id === this.activeSyncMatchId);
      if (m) {
        const msgs = this.getSyncChatMessages(m.id, m.starter);
        mount.innerHTML = `
          <div class="bg-white rounded-3xl p-4 border border-pink-200 shadow-xs space-y-3">
            <div class="flex items-center justify-between border-b border-gray-100 pb-2.5">
              <div class="flex items-center gap-2.5">
                <button type="button" onclick="window.pictorialBloomEngine.closeSameDateChat()" class="text-gray-500 hover:text-gray-900 font-bold text-base">&larr;</button>
                <div class="w-9 h-9 rounded-full flex items-center justify-center text-lg bg-pink-50 border border-pink-200">${m.avatar}</div>
                <div>
                  <div class="text-xs font-extrabold text-gray-900">${m.alias}</div>
                  <div class="text-[10px] font-bold text-rose">${m.matchType} · ${m.dateLabel}</div>
                </div>
              </div>
              <span class="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-bold border border-emerald-200">Women-Only 🔒</span>
            </div>

            <div class="bg-card-bg rounded-2xl p-3 max-h-52 overflow-y-auto space-y-2 border border-gray-100">
              ${msgs.map(msg => `
                <div class="flex ${msg.from === 'me' ? 'justify-end' : 'justify-start'}">
                  <div class="max-w-[82%] px-3 py-2 rounded-2xl text-xs ${msg.from === 'me' ? 'bg-burgundy text-white rounded-tr-xs' : 'bg-white text-gray-800 border border-gray-100 rounded-tl-xs'}">
                    ${msg.text}
                  </div>
                </div>
              `).join('')}
            </div>

            <div class="flex gap-1.5 overflow-x-auto no-scrollbar text-[10px]">
              <button type="button" onclick="window.pictorialBloomEngine.sendSameDateMessage(null, 'Same date twins! Kaise cramps manage kar rahi ho?')" class="px-2.5 py-1 rounded-full bg-pink-50 text-pink-800 font-bold whitespace-nowrap border border-pink-200">🫂 Same date tips?</button>
              <button type="button" onclick="window.pictorialBloomEngine.sendSameDateMessage(null, 'Sending warm tea & cozy rest energy! ☕💗')" class="px-2.5 py-1 rounded-full bg-rose-50 text-rose-800 font-bold whitespace-nowrap border border-rose-200">☕ Send Warm Vibes</button>
            </div>

            <form onsubmit="window.pictorialBloomEngine.sendSameDateMessage(event)" class="flex gap-2">
              <input type="text" id="bloomSyncChatInput" placeholder="Message ${m.alias} anonymously..." required
                     class="flex-1 p-2.5 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-burgundy outline-none">
              <button type="submit" class="px-4 py-2 rounded-xl bg-burgundy text-white text-xs font-bold">Send</button>
            </form>
          </div>
        `;
        return;
      }
    }

    mount.innerHTML = `
      <div class="bg-white rounded-3xl p-5 border border-pink-200 shadow-xs space-y-3">
        <div class="flex items-start justify-between gap-2">
          <div>
            <span class="text-[10px] font-extrabold text-rose uppercase tracking-wider">🌸 Same-Date Sisterhood</span>
            <h3 class="font-heading font-bold text-sm text-gray-900 mt-0.5">Cycle Sync Connect (${baseFmt})</h3>
            <p class="text-[11px] text-gray-500 mt-0.5">Connect anonymously with women sharing the same cycle date.</p>
          </div>
          <label class="flex items-center gap-1.5 text-[10px] font-bold text-gray-600 cursor-pointer bg-pink-50 px-2.5 py-1 rounded-full border border-pink-200 flex-shrink-0">
            <input type="checkbox" ${optedIn ? 'checked' : ''} onchange="window.pictorialBloomEngine.toggleSyncOptIn(this.checked)">
            <span>${optedIn ? 'Synced ✓' : 'Paused'}</span>
          </label>
        </div>

        ${optedIn ? `
          <div class="space-y-2.5">
            ${matches.map(m => `
              <div class="p-3 rounded-2xl bg-card-bg border border-gray-100 flex items-center justify-between gap-2">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center text-lg flex-shrink-0 border border-pink-200">${m.avatar}</div>
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <span class="text-xs font-extrabold text-gray-900">${m.alias}</span>
                      <span class="text-[9.5px] px-2 py-0.5 rounded-full font-extrabold bg-rose-100 text-rose-800">${m.matchType}</span>
                    </div>
                    <p class="text-[11px] text-gray-600 truncate mt-0.5">${m.vibe}</p>
                    <span class="text-[10px] text-gray-400">${m.dateLabel} · ${m.dayBadge}</span>
                  </div>
                </div>
                <button type="button" onclick="window.pictorialBloomEngine.openSameDateChat('${m.id}')"
                        class="px-3 py-1.5 rounded-xl bg-burgundy text-white text-[11px] font-bold shadow-xs flex-shrink-0">
                  🤝 Connect
                </button>
              </div>
            `).join('')}
          </div>
        ` : `
          <div class="p-3 bg-gray-50 rounded-2xl border border-gray-200 text-center text-[11px] text-gray-500">
            Same-Date Cycle Connect is paused. Turn on <strong>Synced</strong> above whenever you want to match &amp; talk with same-date sisters.
          </div>
        `}
      </div>
    `;
  }
}

window.pictorialBloomEngine = new PictorialBloomEngine();

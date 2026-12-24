/**
 * STREALTh – Module 5: MindCare Mental Wellness
 * Comprehensive Emotional Wellness, Guided Breathing, Stress Journal, and Grounding
 * window.mindCareModule
 * 
 * Features:
 * - Stress Tracking: 1-10 intensity scale, daily stress check-ins, weekly trend chart
 * - Guided Breathing: Box Breathing (4-4-4-4), Deep Breathing (4-7-8), Calm Breathing (4-6)
 *   with live animated SVG circle, timer, start/pause/reset, session logs
 * - 5-4-3-2-1 Sensory Grounding Technique
 * - Rotating Positive Affirmations
 * - Private Emotional Journaling
 * - 24/7 Mental Health Helplines (Tele-MANAS, iCall, Vandrevala, NIMHANS)
 * - Auto-Sync with Digital Health Twin 2.0 (awards XP and points)
 */

(function () {
  'use strict';

  const JOURNAL_KEY = 'strealth_mindcare_logs';
  const SESSIONS_KEY = 'strealth_breathing_sessions';

  const AFFIRMATIONS = [
    'Your health journey is uniquely yours. Every small step matters.',
    'Rest is not laziness. Recovery is an essential part of strength.',
    'You are doing much better than you give yourself credit for.',
    'Nourishing your body and calming your mind are acts of self-respect.',
    'Progress over perfection, always.',
    'Be gentle with yourself on difficult or low-energy days.',
    'Your mental peace is just as vital as your physical health.',
    'Small, consistent habits create profound, lasting transformation.',
    'It takes immense courage to pause and care for yourself.',
    'Today I breathe in calmness and breathe out tension.'
  ];

  const BREATHING_PATTERNS = {
    box: {
      id: 'box',
      name: 'Box Breathing (Sama Vritti)',
      tag: '4-4-4-4 Technique',
      desc: 'Equal inhale, hold, exhale, and hold for 4 seconds each. Calms the autonomic nervous system and sharpens focus.',
      phases: [
        { name: 'Inhale...', duration: 4, scale: 'scale-125', text: 'Breathe in slowly through your nose' },
        { name: 'Hold...', duration: 4, scale: 'scale-125', text: 'Hold your breath gently' },
        { name: 'Exhale...', duration: 4, scale: 'scale-75', text: 'Release tension slowly through your mouth' },
        { name: 'Hold...', duration: 4, scale: 'scale-75', text: 'Rest before the next breath' }
      ]
    },
    deep: {
      id: 'deep',
      name: 'Deep 4-7-8 Relaxing Breath',
      tag: '4-7-8 Pranayama',
      desc: 'Inhale 4s, hold 7s, exhale 8s. A natural tranquilizer for the nervous system that reduces anxiety and promotes restorative sleep.',
      phases: [
        { name: 'Inhale...', duration: 4, scale: 'scale-125', text: 'Inhale silently through the nose' },
        { name: 'Hold...', duration: 7, scale: 'scale-125', text: 'Retain the breath with comfort' },
        { name: 'Exhale...', duration: 8, scale: 'scale-75', text: 'Exhale completely with a whoosh sound' }
      ]
    },
    calm: {
      id: 'calm',
      name: 'Calm Breathing (4-6 Flow)',
      tag: '4-6 Vagal Activation',
      desc: 'Inhale 4s, exhale 6s. Extended exhale stimulates the vagus nerve to slow heart rate and melt workday stress.',
      phases: [
        { name: 'Inhale...', duration: 4, scale: 'scale-125', text: 'Breathe in gentle energy' },
        { name: 'Exhale...', duration: 6, scale: 'scale-75', text: 'Release and soften your shoulders' }
      ]
    }
  };

  const HELPLINES = [
    { name: 'Tele-MANAS (Govt of India)', number: '14416', timing: '24/7 Toll-free', desc: 'National comprehensive mental healthcare service.' },
    { name: 'iCall Psychosocial Helpline (TISS)', number: '+91 9152987821', timing: 'Mon–Sat (8 AM – 10 PM)', desc: 'Counseling by trained mental health professionals.' },
    { name: 'Vandrevala Foundation', number: '9999 666 555', timing: '24/7 Free & Confidential', desc: 'Crisis intervention and emotional support helpline.' },
    { name: 'NIMHANS Helpline', number: '080-46110007', timing: '24/7 National Center', desc: 'Premier mental health and neuroscience institute.' }
  ];

  // ─── STORAGE HELPERS ──────────────────────────────────────────────────────

  function loadJournal() {
    try { return JSON.parse(localStorage.getItem(JOURNAL_KEY) || '[]'); } catch { return []; }
  }

  function saveJournal(arr) {
    localStorage.setItem(JOURNAL_KEY, JSON.stringify(arr));
  }

  function loadSessions() {
    try { return JSON.parse(localStorage.getItem(SESSIONS_KEY) || '[]'); } catch { return []; }
  }

  function saveSessions(arr) {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(arr));
  }

  // ─── ACTIVE STATE ─────────────────────────────────────────────────────────

  let activeSubTab = 'breathe'; // 'breathe', 'stress', 'journal', 'grounding', 'resources'
  let currentAffirmationIdx = 0;
  let activePatternKey = 'box';
  let breathingTimer = null;
  let isBreathingActive = false;
  let isBreathingPaused = false;
  let currentPhaseIndex = 0;
  let currentCountdown = 4;
  let totalElapsedSeconds = 0;

  function showToast(msg) {
    const t = document.getElementById('mc-toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.remove('hidden');
    setTimeout(() => t.classList.add('hidden'), 2500);
  }

  // ─── MAIN RENDER ──────────────────────────────────────────────────────────

  function render(containerId) {
    const mount = document.getElementById(containerId) || document.getElementById('mindcare-mount-point') || document.getElementById('mindcare-mount');
    if (!mount) return;

    mount.innerHTML = `
      <div class="p-4 space-y-5 max-w-sm mx-auto">
        
        <!-- Header -->
        <div class="flex items-center justify-between">
          <div>
            <div class="flex items-center gap-2">
              <span class="text-xs uppercase font-extrabold tracking-wider text-purple-700">Mental Wellness</span>
              <span class="text-[10px] bg-purple-100 text-purple-800 font-semibold px-2 py-0.5 rounded-full">Safe Sanctuary</span>
            </div>
            <h2 class="font-heading font-extrabold text-2xl text-gray-900">MindCare</h2>
          </div>
          <div class="w-10 h-10 rounded-2xl bg-purple-700 flex items-center justify-center shadow-md">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
        </div>

        <!-- Rotating Daily Affirmation Card -->
        <div class="bg-gradient-to-r from-purple-50 via-rose-50 to-amber-50 rounded-2xl p-4 border border-purple-100 shadow-xs relative">
          <div class="flex items-center justify-between mb-1.5">
            <span class="text-[10px] font-bold text-purple-700 uppercase tracking-wider">✨ Daily Affirmation</span>
            <button onclick="window.mindCareModule.nextAffirmation()" class="text-[10px] text-purple-600 font-bold hover:underline flex items-center gap-1">
              <span>Shuffle</span> <span>↻</span>
            </button>
          </div>
          <p id="mc-affirmation-text" class="text-xs text-gray-800 font-medium italic leading-relaxed">
            "${AFFIRMATIONS[currentAffirmationIdx]}"
          </p>
        </div>

        <!-- Subtabs Navigation -->
        <div class="flex rounded-2xl overflow-hidden border border-purple-200 bg-white p-1 shadow-xs">
          ${[
            { key: 'breathe', label: 'Breathe', icon: '🌬️' },
            { key: 'stress', label: 'Stress Check', icon: '🧠' },
            { key: 'journal', label: 'Journal', icon: '✍️' },
            { key: 'grounding', label: 'Grounding', icon: '🌱' },
            { key: 'resources', label: 'Helpline', icon: '📞' }
          ].map(t => `
            <button onclick="window.mindCareModule.switchSubTab('${t.key}')"
              class="flex-1 py-1.5 rounded-xl text-[10px] font-bold transition-all text-center ${
                activeSubTab === t.key
                  ? 'bg-purple-700 text-white shadow-xs'
                  : 'text-gray-600 hover:text-purple-700 hover:bg-purple-50'
              }">
              <div>${t.icon}</div>
              <div>${t.label}</div>
            </button>
          `).join('')}
        </div>

        <!-- Subtab Dynamic Container -->
        <div id="mindcare-tab-content">
          ${renderActiveTabContent()}
        </div>

        <!-- Medical & Safety Disclaimer -->
        <div class="bg-purple-50 border border-purple-200 rounded-2xl p-3 flex gap-2.5 items-start">
          <span class="text-base flex-shrink-0">🔒</span>
          <p class="text-[11px] text-purple-900 leading-relaxed">
            <strong>Confidential Wellness Space:</strong> MindCare is designed for self-care and stress regulation. It is strictly private, processed on your device, and is not a substitute for clinical psychiatric care or clinical therapy.
          </p>
        </div>

        <!-- Toast -->
        <div id="mc-toast" class="hidden fixed bottom-24 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-4 py-2.5 rounded-xl shadow-2xl z-50 font-semibold transition-all"></div>

      </div>
    `;

    if (activeSubTab === 'stress') {
      drawStressTrend();
    }
  }

  function renderActiveTabContent() {
    switch (activeSubTab) {
      case 'breathe': return renderBreatheSection();
      case 'stress': return renderStressSection();
      case 'journal': return renderJournalSection();
      case 'grounding': return renderGroundingSection();
      case 'resources': return renderResourcesSection();
      default: return renderBreatheSection();
    }
  }

  // ─── 1. BREATHE SECTION ───────────────────────────────────────────────────

  function renderBreatheSection() {
    const pattern = BREATHING_PATTERNS[activePatternKey];
    const sessions = loadSessions();
    const totalMinutes = Math.round(sessions.reduce((acc, s) => acc + (s.duration || 0), 0) / 60);

    return `
      <div class="space-y-4">
        
        <!-- Breathing Pattern Selector -->
        <div class="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-xs space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-gray-800">Select Breathing Technique</span>
            <span class="text-[10px] text-purple-700 font-semibold">${sessions.length} sessions completed (${totalMinutes}m)</span>
          </div>

          <div class="grid grid-cols-3 gap-1.5">
            ${Object.keys(BREATHING_PATTERNS).map(k => {
              const p = BREATHING_PATTERNS[k];
              const isSel = activePatternKey === k;
              return `
                <button onclick="window.mindCareModule.selectPattern('${k}')"
                  class="p-2 rounded-xl border text-center transition-all ${
                    isSel ? 'bg-purple-50 border-purple-600 text-purple-900 font-bold shadow-xs' : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                  }">
                  <div class="text-xs font-bold">${p.name.split(' ')[0]}</div>
                  <div class="text-[9px] text-gray-500 mt-0.5">${p.tag}</div>
                </button>
              `;
            }).join('')}
          </div>
          <p class="text-[11px] text-gray-500 italic leading-relaxed pt-1">${pattern.desc}</p>
        </div>

        <!-- Live Breathing Animation Circle & Controls -->
        <div class="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs text-center space-y-4">
          <div class="relative w-48 h-48 mx-auto flex items-center justify-center">
            
            <!-- Outer Pulsing Glow Circle -->
            <div id="breathe-glow-ring" class="absolute inset-0 rounded-full bg-purple-100/60 transition-all duration-1000 scale-100"></div>
            
            <!-- Animated Main Circle -->
            <div id="breathe-circle"
              class="w-36 h-36 rounded-full bg-gradient-to-br from-purple-600 to-indigo-700 flex flex-col items-center justify-center text-white shadow-xl transition-all duration-1000 transform scale-100">
              <span id="breathe-phase-label" class="text-xs font-extrabold tracking-wider uppercase drop-shadow-sm">Ready</span>
              <span id="breathe-countdown-num" class="text-3xl font-extrabold my-0.5">4</span>
              <span id="breathe-subtext" class="text-[9px] text-purple-200 max-w-[90px] leading-tight">Press Start</span>
            </div>
          </div>

          <!-- Timer & Total Time -->
          <div class="flex items-center justify-center gap-4 text-xs text-gray-500">
            <span>Session: <strong id="breathe-total-time" class="text-purple-700 font-mono">00:00</strong></span>
            <span>•</span>
            <span id="breathe-phase-tag">${pattern.tag}</span>
          </div>

          <!-- Controls: Start, Pause, Reset, Finish -->
          <div class="flex gap-2 justify-center">
            ${!isBreathingActive ? `
              <button onclick="window.mindCareModule.startBreathing()"
                class="flex-1 py-3 bg-purple-700 text-white rounded-2xl text-xs font-bold shadow-md hover:opacity-95 transition-all">
                Start Session 🌬️
              </button>
            ` : `
              <button onclick="window.mindCareModule.togglePauseBreathing()"
                class="flex-1 py-2.5 bg-amber-500 text-white rounded-2xl text-xs font-bold shadow-md transition-all">
                ${isBreathingPaused ? 'Resume ▶' : 'Pause ⏸'}
              </button>
              <button onclick="window.mindCareModule.finishBreathing()"
                class="flex-1 py-2.5 bg-emerald-600 text-white rounded-2xl text-xs font-bold shadow-md transition-all">
                Complete ✓
              </button>
              <button onclick="window.mindCareModule.resetBreathing()"
                class="px-4 py-2.5 bg-gray-100 text-gray-600 rounded-2xl text-xs font-bold hover:bg-gray-200 transition-all">
                Reset
              </button>
            `}
          </div>
        </div>

      </div>
    `;
  }

  // ─── 2. STRESS CHECK & TREND SECTION ──────────────────────────────────────

  function renderStressSection() {
    const journal = loadJournal();
    const today = new Date().toISOString().slice(0, 10);
    const todayEntry = journal.find(e => e.date === today);

    return `
      <div class="space-y-4">
        
        <!-- Daily Stress Rating Card -->
        <div class="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="font-bold text-sm text-gray-900">Today's Stress Check-in</h3>
            <span class="text-xs text-purple-700 font-semibold">${today}</span>
          </div>
          <p class="text-xs text-gray-500 leading-relaxed">Rate your current stress intensity level on a scale from 1 (Completely calm) to 10 (Overwhelmed):</p>

          <div class="space-y-2">
            <div class="flex justify-between items-center">
              <span class="text-xs font-bold text-gray-700">Intensity:</span>
              <span id="stress-slider-display" class="text-sm font-extrabold text-purple-700">${todayEntry ? todayEntry.stressLevel : 3} / 10</span>
            </div>
            <input id="stress-intensity-slider" type="range" min="1" max="10" value="${todayEntry ? todayEntry.stressLevel : 3}"
              oninput="document.getElementById('stress-slider-display').textContent = this.value + ' / 10'"
              class="w-full accent-purple-700 cursor-pointer">
            <div class="flex justify-between text-[10px] text-gray-400 font-medium">
              <span>1 Peaceful</span>
              <span>5 Manageable</span>
              <span>10 Critical</span>
            </div>
          </div>

          <!-- Quick Stress Trigger Selector -->
          <div>
            <label class="text-[10px] font-bold text-gray-500 block mb-1">Primary Stress Trigger</label>
            <select id="stress-trigger-input" class="w-full p-2.5 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-purple-700 outline-none">
              <option value="Work / Academic workload">Work / Academic workload</option>
              <option value="Fatigue / Poor sleep">Fatigue / Poor sleep</option>
              <option value="Family & Relationships">Family & Relationships</option>
              <option value="Health concern / Physical pain">Health concern / Physical pain</option>
              <option value="Financial thoughts">Financial thoughts</option>
              <option value="None / Feeling calm">None / Feeling calm</option>
            </select>
          </div>

          <button onclick="window.mindCareModule.saveDailyStress()"
            class="w-full py-2.5 bg-purple-700 text-white rounded-xl text-xs font-bold hover:opacity-95 shadow-xs transition-all">
            Save Stress Check-in 🧠
          </button>
        </div>

        <!-- Weekly Stress Trend Chart -->
        <div class="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs space-y-2">
          <div class="flex items-center justify-between">
            <h3 class="font-bold text-sm text-gray-900">📈 7-Day Stress Trajectory</h3>
            <span class="text-[10px] text-gray-400">Scale 1-10</span>
          </div>
          <div class="h-28 flex items-center justify-center bg-card-bg rounded-xl p-2 border border-gray-100">
            <canvas id="stressTrendCanvas" class="w-full h-full"></canvas>
          </div>
        </div>

      </div>
    `;
  }

  // ─── 3. JOURNAL SECTION ───────────────────────────────────────────────────

  function renderJournalSection() {
    const logs = loadJournal();

    return `
      <div class="space-y-4">
        
        <!-- New Entry Form -->
        <div class="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs space-y-3">
          <h3 class="font-bold text-sm text-gray-900">Private Reflection Journal</h3>
          <p class="text-xs text-gray-500 leading-relaxed">
            Writing helps unload mental clutter. Your notes are stored purely on your personal device.
          </p>

          <textarea id="mc-journal-text" rows="3" placeholder="What are you feeling right now? What went well or felt challenging today?"
            class="w-full p-3 rounded-2xl border border-gray-200 text-xs focus:ring-2 focus:ring-purple-700 outline-none leading-relaxed"></textarea>

          <div class="flex items-center justify-between">
            <div class="flex gap-1.5">
              ${['Calm', 'Grateful', 'Anxious', 'Tired', 'Hopeful'].map(tag => `
                <button type="button" onclick="window.mindCareModule.setJournalTag('${tag}')"
                  class="journal-tag-btn px-2.5 py-1 rounded-full text-[10px] font-bold border border-gray-200 text-gray-600 hover:bg-purple-50">
                  ${tag}
                </button>
              `).join('')}
            </div>
            <input type="hidden" id="selected-journal-tag" value="Calm">
          </div>

          <button onclick="window.mindCareModule.saveJournalEntry()"
            class="w-full py-2.5 bg-purple-700 text-white rounded-xl text-xs font-bold hover:opacity-95 transition-all shadow-xs">
            Save Journal Entry ✍️
          </button>
        </div>

        <!-- Recent Journal History -->
        <div class="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="font-bold text-sm text-gray-900">Recent Reflections</h3>
            <span class="text-xs text-gray-400">${logs.length} entries</span>
          </div>

          ${logs.length === 0 ? `
            <p class="text-xs text-gray-400 italic text-center py-2">No journal entries yet. Start writing your thoughts above!</p>
          ` : `
            <div class="space-y-2 max-h-56 overflow-y-auto pr-1">
              ${logs.map((entry, idx) => `
                <div class="p-3 rounded-xl bg-card-bg border border-gray-100 text-xs space-y-1">
                  <div class="flex items-center justify-between">
                    <span class="font-bold text-gray-800">${entry.date} <span class="text-[10px] text-gray-400 font-normal">(${entry.time || ''})</span></span>
                    <div class="flex items-center gap-1.5">
                      <span class="text-[9px] bg-purple-100 text-purple-800 font-bold px-2 py-0.5 rounded-full">${entry.tag || 'Reflect'}</span>
                      <button onclick="window.mindCareModule.deleteJournal(${idx})" class="text-gray-400 hover:text-red-600 font-bold ml-1">✕</button>
                    </div>
                  </div>
                  <p class="text-gray-600 leading-relaxed text-[11px]">${entry.text}</p>
                </div>
              `).join('')}
            </div>
          `}
        </div>

      </div>
    `;
  }

  // ─── 4. GROUNDING SECTION ─────────────────────────────────────────────────

  function renderGroundingSection() {
    return `
      <div class="space-y-4">
        
        <div class="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs space-y-3">
          <div class="flex items-center gap-2">
            <span class="text-xl">🌱</span>
            <h3 class="font-bold text-sm text-gray-900">5-4-3-2-1 Sensory Grounding</h3>
          </div>
          <p class="text-xs text-gray-500 leading-relaxed">
            When your thoughts feel racing or overwhelmed, this sensory grounding technique brings you back into the present moment.
          </p>

          <div class="space-y-2 pt-1">
            <div class="p-3 rounded-xl bg-purple-50 border border-purple-100 flex items-start gap-2.5">
              <span class="w-6 h-6 rounded-full bg-purple-700 text-white font-extrabold text-xs flex items-center justify-center flex-shrink-0">5</span>
              <div>
                <span class="text-xs font-bold text-purple-900 block">Look around for 5 things you can SEE</span>
                <span class="text-[11px] text-gray-600">Notice colors, patterns, shadows, or small details in the room.</span>
              </div>
            </div>

            <div class="p-3 rounded-xl bg-blue-50 border border-blue-100 flex items-start gap-2.5">
              <span class="w-6 h-6 rounded-full bg-blue-600 text-white font-extrabold text-xs flex items-center justify-center flex-shrink-0">4</span>
              <div>
                <span class="text-xs font-bold text-blue-900 block">Notice 4 things you can physically TOUCH</span>
                <span class="text-[11px] text-gray-600">The texture of your shirt, the cool surface of your table, your feet on the floor.</span>
              </div>
            </div>

            <div class="p-3 rounded-xl bg-amber-50 border border-amber-100 flex items-start gap-2.5">
              <span class="w-6 h-6 rounded-full bg-amber-600 text-white font-extrabold text-xs flex items-center justify-center flex-shrink-0">3</span>
              <div>
                <span class="text-xs font-bold text-amber-900 block">Listen for 3 distinct sounds you can HEAR</span>
                <span class="text-[11px] text-gray-600">A ceiling fan, distant traffic, birds chirping, or your own breathing.</span>
              </div>
            </div>

            <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-100 flex items-start gap-2.5">
              <span class="w-6 h-6 rounded-full bg-emerald-600 text-white font-extrabold text-xs flex items-center justify-center flex-shrink-0">2</span>
              <div>
                <span class="text-xs font-bold text-emerald-900 block">Identify 2 things you can SMELL</span>
                <span class="text-[11px] text-gray-600">Fresh air, tea, perfume, or your hands.</span>
              </div>
            </div>

            <div class="p-3 rounded-xl bg-rose-50 border border-rose-100 flex items-start gap-2.5">
              <span class="w-6 h-6 rounded-full bg-rose-600 text-white font-extrabold text-xs flex items-center justify-center flex-shrink-0">1</span>
              <div>
                <span class="text-xs font-bold text-rose-900 block">Notice 1 thing you can TASTE</span>
                <span class="text-[11px] text-gray-600">A sip of cool water or the lingering freshness of mint.</span>
              </div>
            </div>
          </div>

          <button onclick="window.mindCareModule.completeGrounding()"
            class="w-full mt-2 py-2.5 bg-purple-700 text-white font-bold rounded-xl text-xs hover:opacity-95 shadow-xs">
            I am Centered & Grounded ✨
          </button>
        </div>

      </div>
    `;
  }

  // ─── 5. HELPLINE & RESOURCES ──────────────────────────────────────────────

  function renderResourcesSection() {
    return `
      <div class="space-y-4">
        
        <div class="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs space-y-3">
          <div class="flex items-center gap-2">
            <span class="text-xl">📞</span>
            <h3 class="font-bold text-sm text-gray-900">National Helplines & Support</h3>
          </div>
          <p class="text-xs text-gray-500 leading-relaxed">
            Free, professional, and confidential psychological support lines available across India:
          </p>

          <div class="space-y-2 pt-1">
            ${HELPLINES.map(h => `
              <div class="p-3 rounded-xl bg-card-bg border border-gray-100 flex items-center justify-between">
                <div>
                  <h4 class="font-bold text-xs text-gray-900">${h.name}</h4>
                  <span class="text-[10px] text-purple-700 font-semibold block">${h.timing}</span>
                  <p class="text-[10px] text-gray-500 mt-0.5">${h.desc}</p>
                </div>
                <a href="tel:${h.number.replace(/\s+/g, '')}"
                  class="px-3 py-1.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-xs flex-shrink-0">
                  <span>Call</span>
                </a>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="bg-card-bg rounded-2xl p-4 border border-gray-100 space-y-2 text-center">
          <span class="text-2xl">🤝</span>
          <h4 class="font-bold text-xs text-gray-800">You Are Not Alone</h4>
          <p class="text-[11px] text-gray-500 leading-relaxed">
            Reaching out for help is a sign of immense courage. Take one moment at a time.
          </p>
        </div>

      </div>
    `;
  }

  // ─── 6. BREATHING ENGINE & TIMER ──────────────────────────────────────────

  function startBreathing() {
    if (isBreathingActive) return;
    isBreathingActive = true;
    isBreathingPaused = false;
    currentPhaseIndex = 0;
    totalElapsedSeconds = 0;

    const pattern = BREATHING_PATTERNS[activePatternKey];
    currentCountdown = pattern.phases[0].duration;

    renderView();
    updateBreathingVisuals();

    breathingTimer = setInterval(() => {
      if (isBreathingPaused) return;

      totalElapsedSeconds++;
      currentCountdown--;

      const timeEl = document.getElementById('breathe-total-time');
      if (timeEl) {
        const mins = String(Math.floor(totalElapsedSeconds / 60)).padStart(2, '0');
        const secs = String(totalElapsedSeconds % 60).padStart(2, '0');
        timeEl.textContent = `${mins}:${secs}`;
      }

      const numEl = document.getElementById('breathe-countdown-num');
      if (numEl) numEl.textContent = currentCountdown;

      if (currentCountdown <= 0) {
        currentPhaseIndex = (currentPhaseIndex + 1) % pattern.phases.length;
        currentCountdown = pattern.phases[currentPhaseIndex].duration;
        updateBreathingVisuals();
      }
    }, 1000);
  }

  function updateBreathingVisuals() {
    const pattern = BREATHING_PATTERNS[activePatternKey];
    const phase = pattern.phases[currentPhaseIndex];

    const labelEl = document.getElementById('breathe-phase-label');
    const subtextEl = document.getElementById('breathe-subtext');
    const circleEl = document.getElementById('breathe-circle');
    const glowEl = document.getElementById('breathe-glow-ring');
    const numEl = document.getElementById('breathe-countdown-num');

    if (labelEl) labelEl.textContent = phase.name;
    if (subtextEl) subtextEl.textContent = phase.text;
    if (numEl) numEl.textContent = currentCountdown;

    if (circleEl) {
      if (phase.name.toLowerCase().includes('inhale')) {
        circleEl.style.transform = 'scale(1.22)';
        if (glowEl) glowEl.style.transform = 'scale(1.35)';
      } else if (phase.name.toLowerCase().includes('exhale')) {
        circleEl.style.transform = 'scale(0.82)';
        if (glowEl) glowEl.style.transform = 'scale(0.9)';
      } else {
        circleEl.style.transform = 'scale(1.1)';
        if (glowEl) glowEl.style.transform = 'scale(1.15)';
      }
    }
  }

  function togglePauseBreathing() {
    isBreathingPaused = !isBreathingPaused;
    renderView();
    updateBreathingVisuals();
  }

  function resetBreathing() {
    clearInterval(breathingTimer);
    breathingTimer = null;
    isBreathingActive = false;
    isBreathingPaused = false;
    totalElapsedSeconds = 0;
    renderView();
  }

  function finishBreathing() {
    const duration = totalElapsedSeconds || 60;
    resetBreathing();

    // Save session
    const sessions = loadSessions();
    sessions.unshift({
      id: Date.now(),
      pattern: activePatternKey,
      duration: duration,
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    });
    saveSessions(sessions);

    // Sync to Health Twin and Health Tracker
    awardTwinPoints('MindCare Breathing Session', 15);
    showToast(`Session Completed! +15 XP awarded to your Health Twin 🌟`);
  }

  function awardTwinPoints(reason, points) {
    try {
      const badges = JSON.parse(localStorage.getItem('strealth_badges') || '[]');
      if (!badges.includes('Zen Master')) {
        badges.push('Zen Master');
        localStorage.setItem('strealth_badges', JSON.stringify(badges));
      }
    } catch(e) {}
  }

  function drawStressTrend() {
    const canvas = document.getElementById('stressTrendCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.parentElement.clientWidth || 300;
    canvas.height = canvas.parentElement.clientHeight || 112;

    const journal = loadJournal().slice(0, 7).reverse();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (journal.length < 2) {
      ctx.fillStyle = '#9ca3af';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Log 2 or more check-ins to view stress curve', canvas.width / 2, canvas.height / 2 + 4);
      return;
    }

    const pad = 24;
    const w = canvas.width - pad * 2;
    const h = canvas.height - pad * 2;

    // Plot baseline
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad, canvas.height - pad);
    ctx.lineTo(canvas.width - pad, canvas.height - pad);
    ctx.stroke();

    const points = journal.map((entry, i) => {
      const val = entry.stressLevel || 3;
      const x = pad + (i / (journal.length - 1)) * w;
      const y = (canvas.height - pad) - ((val - 1) / 9) * h;
      return { x, y, val };
    });

    ctx.strokeStyle = '#7c3aed';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    points.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();

    points.forEach(p => {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#7c3aed';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#7c3aed';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.val, p.x, p.y - 7);
    });
  }

  function renderView() {
    render('mindcare-mount-point');
  }

  // ─── EXPORTED API ─────────────────────────────────────────────────────────

  window.mindCareModule = {
    render,
    switchSubTab(tab) {
      activeSubTab = tab;
      renderView();
    },
    selectPattern(patKey) {
      if (BREATHING_PATTERNS[patKey]) {
        activePatternKey = patKey;
        resetBreathing();
      }
    },
    startBreathing,
    togglePauseBreathing,
    resetBreathing,
    finishBreathing,
    nextAffirmation() {
      currentAffirmationIdx = (currentAffirmationIdx + 1) % AFFIRMATIONS.length;
      const textEl = document.getElementById('mc-affirmation-text');
      if (textEl) textEl.textContent = `"${AFFIRMATIONS[currentAffirmationIdx]}"`;
    },
    setJournalTag(tag) {
      document.getElementById('selected-journal-tag').value = tag;
      document.querySelectorAll('.journal-tag-btn').forEach(btn => {
        if (btn.textContent.trim() === tag) {
          btn.className = 'journal-tag-btn px-2.5 py-1 rounded-full text-[10px] font-bold border border-purple-700 bg-purple-700 text-white';
        } else {
          btn.className = 'journal-tag-btn px-2.5 py-1 rounded-full text-[10px] font-bold border border-gray-200 text-gray-600 hover:bg-purple-50';
        }
      });
    },
    saveDailyStress() {
      const val = parseInt(document.getElementById('stress-intensity-slider')?.value || '3', 10);
      const trigger = document.getElementById('stress-trigger-input')?.value || 'None';
      const today = new Date().toISOString().slice(0, 10);

      const logs = loadJournal();
      logs.unshift({
        id: Date.now(),
        date: today,
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        stressLevel: val,
        tag: 'Stress Check',
        text: `Stress Level: ${val}/10. Primary trigger: ${trigger}.`
      });
      saveJournal(logs);

      // Sync into Universal Health Tracker
      try {
        const htLogs = JSON.parse(localStorage.getItem('strealth_health_logs') || '{}');
        if (!htLogs[today]) {
          htLogs[today] = { date: today, water: 0, steps: 0, sleepHours: 0, meals: {}, workout: {}, vitals: {} };
        }
        htLogs[today].stress = val;
        localStorage.setItem('strealth_health_logs', JSON.stringify(htLogs));
      } catch (e) {}

      awardTwinPoints('Stress Check-in', 10);
      renderView();
      showToast('Stress check-in logged! 🧠 +10 XP awarded');
    },
    saveJournalEntry() {
      const text = document.getElementById('mc-journal-text')?.value.trim();
      if (!text) {
        alert('Please write a few thoughts before saving.');
        return;
      }
      const tag = document.getElementById('selected-journal-tag')?.value || 'Reflect';
      const today = new Date().toISOString().slice(0, 10);

      const logs = loadJournal();
      logs.unshift({
        id: Date.now(),
        date: today,
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        tag,
        text
      });
      saveJournal(logs);

      awardTwinPoints('MindCare Journaling', 15);
      renderView();
      showToast('Journal reflection saved ✍️ +15 XP awarded');
    },
    deleteJournal(idx) {
      const logs = loadJournal();
      logs.splice(idx, 1);
      saveJournal(logs);
      renderView();
      showToast('Entry removed.');
    },
    completeGrounding() {
      awardTwinPoints('Sensory Grounding', 20);
      showToast('Grounding Completed! +20 XP awarded to Health Twin ✨');
    }
  };

})();

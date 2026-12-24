/**
 * STREALTh – BMI Checker Module
 * Pure JS module for adult body mass index calculation, categorization, history, and trend visualization.
 * Uses localStorage key: 'strealth_bmi_history'
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'strealth_bmi_history';
  const MAX_HISTORY = 10;

  const CATEGORIES = [
    { max: 18.5, label: 'Underweight', color: 'bg-blue-100 text-blue-700', border: 'border-blue-300', bar: '#3b82f6', pct: 15, advice: 'Consider consulting a healthcare provider or nutritionist for healthy weight gain strategies.' },
    { max: 24.9, label: 'Normal range', color: 'bg-emerald-100 text-emerald-700', border: 'border-emerald-300', bar: '#10b981', pct: 40, advice: 'Great job! Your BMI is within the healthy range. Continue with balanced nutrition and regular physical activity.' },
    { max: 29.9, label: 'Overweight', color: 'bg-amber-100 text-amber-700', border: 'border-amber-300', bar: '#f59e0b', pct: 65, advice: 'Adopting consistent physical activity and mindful eating can help move toward a healthy weight.' },
    { max: Infinity, label: 'Obesity', color: 'bg-red-100 text-red-700', border: 'border-red-300', bar: '#ef4444', pct: 90, advice: 'We recommend speaking with a doctor or registered dietitian for personalized health guidance.' }
  ];

  function loadHistory() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function saveHistory(arr) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
  }

  function addRecord(record) {
    const hist = loadHistory();
    hist.unshift(record);
    saveHistory(hist.slice(0, MAX_HISTORY));
  }

  function deleteRecord(index) {
    const hist = loadHistory();
    hist.splice(index, 1);
    saveHistory(hist);
  }

  let currentUnit = 'metric'; // 'metric' or 'imperial'

  function calculate(weightVal, heightCmVal) {
    const h = heightCmVal / 100;
    const bmi = weightVal / (h * h);
    const rounded = Math.round(bmi * 10) / 10;
    const cat = CATEGORIES.find(c => rounded <= c.max) || CATEGORIES[CATEGORIES.length - 1];
    
    // Scale marker placement: min 10 -> 0%, 40 -> 100%
    const scalePct = Math.max(0, Math.min(100, Math.round(((rounded - 10) / 30) * 100)));

    return {
      bmi: rounded,
      category: cat.label,
      colorClass: cat.color,
      borderClass: cat.border,
      barColor: cat.bar,
      scalePct: scalePct,
      advice: cat.advice
    };
  }

  function render(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
      <div class="p-4 space-y-5 max-w-sm mx-auto">
        <!-- Header -->
        <div class="flex items-center justify-between">
          <div>
            <div class="flex items-center gap-2">
              <span class="text-xs uppercase font-extrabold tracking-wider text-burgundy">Screening Tool</span>
              <span class="text-[10px] bg-blue-100 text-blue-800 font-semibold px-2 py-0.5 rounded-full">Adults 18+</span>
            </div>
            <h2 class="font-heading font-extrabold text-2xl text-gray-900">BMI Checker</h2>
          </div>
          <div class="w-10 h-10 rounded-2xl bg-burgundy flex items-center justify-center shadow-md">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"/>
            </svg>
          </div>
        </div>

        <!-- Unit Toggle with Auto-Conversion -->
        <div class="flex rounded-2xl overflow-hidden border border-burgundy p-1 bg-white shadow-xs">
          <button id="bmi-unit-metric"
            class="flex-1 py-2 rounded-xl text-xs font-bold transition-all ${currentUnit === 'metric' ? 'bg-burgundy text-white shadow-sm' : 'text-burgundy hover:bg-gray-50'}"
            onclick="window._bmiUI.switchUnit('metric')">
            Metric (kg / cm)
          </button>
          <button id="bmi-unit-imperial"
            class="flex-1 py-2 rounded-xl text-xs font-bold transition-all ${currentUnit === 'imperial' ? 'bg-burgundy text-white shadow-sm' : 'text-burgundy hover:bg-gray-50'}"
            onclick="window._bmiUI.switchUnit('imperial')">
            Imperial (lbs / ft-in)
          </button>
        </div>

        <!-- Inputs Card -->
        <div class="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs space-y-3">
          <!-- Weight Input -->
          <div>
            <label class="block text-xs font-bold text-gray-700 mb-1">
              Weight <span id="bmi-weight-unit" class="text-gray-400 font-normal">(${currentUnit === 'metric' ? 'kg' : 'lbs'})</span>
            </label>
            <input id="bmi-weight" type="number" min="1" step="0.1" placeholder="${currentUnit === 'metric' ? 'e.g. 68.5' : 'e.g. 150'}"
              class="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs focus:ring-2 focus:ring-burgundy outline-none">
          </div>

          <!-- Height Metric -->
          <div id="bmi-height-metric-container" class="${currentUnit === 'metric' ? '' : 'hidden'}">
            <label class="block text-xs font-bold text-gray-700 mb-1">
              Height <span class="text-gray-400 font-normal">(cm)</span>
            </label>
            <input id="bmi-height-cm" type="number" min="50" max="260" step="0.5" placeholder="e.g. 170"
              class="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs focus:ring-2 focus:ring-burgundy outline-none">
          </div>

          <!-- Height Imperial -->
          <div id="bmi-height-imperial-container" class="${currentUnit === 'imperial' ? '' : 'hidden'}">
            <label class="block text-xs font-bold text-gray-700 mb-1">
              Height <span class="text-gray-400 font-normal">(Feet & Inches)</span>
            </label>
            <div class="flex gap-2">
              <div class="flex-1">
                <input id="bmi-height-ft" type="number" min="2" max="8" step="1" placeholder="Feet (e.g. 5)"
                  class="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs focus:ring-2 focus:ring-burgundy outline-none">
              </div>
              <div class="flex-1">
                <input id="bmi-height-in" type="number" min="0" max="11.9" step="0.5" placeholder="Inches (e.g. 7)"
                  class="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs focus:ring-2 focus:ring-burgundy outline-none">
              </div>
            </div>
          </div>

          <!-- Error Alert -->
          <div id="bmi-error" class="hidden text-xs text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200 font-semibold"></div>

          <!-- Calculate CTA -->
          <button onclick="window._bmiUI.doCalculate()"
            class="w-full py-3 rounded-xl text-white font-bold text-xs shadow-md transition-all active:scale-98 bg-gradient-to-r from-burgundy to-rose hover:opacity-95">
            Calculate BMI & Classify
          </button>
        </div>

        <!-- Result Box -->
        <div id="bmi-result-card" class="hidden bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
          <div class="text-center">
            <span class="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Your Body Mass Index</span>
            <div id="bmi-value-display" class="text-5xl font-extrabold text-burgundy my-1">--</div>
            <div id="bmi-badge-display" class="inline-block px-3.5 py-1 rounded-full text-xs font-bold mt-1"></div>
            <p id="bmi-advice-display" class="text-xs text-gray-600 mt-2 leading-relaxed px-2"></p>
          </div>

          <!-- WHO Visual Scale Bar -->
          <div>
            <div class="flex justify-between text-[10px] font-bold text-gray-500 mb-1.5 uppercase">
              <span>Underweight</span>
              <span>Normal</span>
              <span>Overweight</span>
              <span>Obese</span>
            </div>
            <div class="relative h-4 rounded-full overflow-hidden bg-gradient-to-r from-blue-400 via-emerald-400 via-amber-400 to-red-500 p-0.5">
              <div id="bmi-indicator-needle"
                class="absolute top-0 w-3.5 h-4 bg-white border-2 border-gray-900 rounded-full shadow-lg transition-all duration-500 -ml-1.5"
                style="left: 0%;"></div>
            </div>
            <div class="flex justify-between text-[9px] text-gray-400 mt-1 font-mono">
              <span>&lt;18.5</span>
              <span>18.5–24.9</span>
              <span>25–29.9</span>
              <span>≥30.0</span>
            </div>
          </div>

          <!-- Educational Disclaimer Banner -->
          <div class="bg-amber-50 border border-amber-200 rounded-xl p-3 flex gap-2.5 items-start">
            <span class="text-base flex-shrink-0">⚠️</span>
            <p class="text-[11px] text-amber-800 leading-relaxed">
              <strong>Medical Disclaimer:</strong> BMI is an educational screening measure, not a medical diagnosis. 
              These categories apply to <strong>adults (18+) only</strong> and must not be applied to children or adolescents. 
              BMI does not directly measure body fat or muscle mass.
            </p>
          </div>
        </div>

        <!-- Trend Chart & History -->
        <div class="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="font-bold text-sm text-gray-900">📈 BMI History & Trajectory</h3>
            <button onclick="window._bmiUI.clearAllHistory()" class="text-[10px] text-gray-400 hover:text-red-600 transition-colors">Clear All</button>
          </div>

          <!-- Visual History Trend Canvas -->
          <div id="bmi-chart-wrapper" class="h-28 flex items-center justify-center bg-card-bg rounded-xl p-2 border border-gray-100">
            <canvas id="bmiTrendCanvas" class="w-full h-full"></canvas>
          </div>

          <!-- Records List -->
          <div id="bmi-history-list" class="space-y-2 max-h-48 overflow-y-auto pr-1"></div>
        </div>

      </div>
    `;

    setupUI();
    renderHistory();
    drawTrendChart();
  }

  function setupUI() {
    window._bmiUI = {
      switchUnit(unit) {
        if (currentUnit === unit) return;
        
        // Auto convert inputs
        const weightInput = document.getElementById('bmi-weight');
        const heightCmInput = document.getElementById('bmi-height-cm');
        const heightFtInput = document.getElementById('bmi-height-ft');
        const heightInInput = document.getElementById('bmi-height-in');

        const currentWeight = parseFloat(weightInput?.value);
        if (!isNaN(currentWeight)) {
          if (unit === 'imperial') {
            // kg to lbs
            weightInput.value = (currentWeight * 2.20462).toFixed(1);
          } else {
            // lbs to kg
            weightInput.value = (currentWeight / 2.20462).toFixed(1);
          }
        }

        if (unit === 'imperial') {
          const cm = parseFloat(heightCmInput?.value);
          if (!isNaN(cm)) {
            const totalInches = cm / 2.54;
            const ft = Math.floor(totalInches / 12);
            const inch = Math.round(totalInches % 12);
            if (heightFtInput) heightFtInput.value = ft;
            if (heightInInput) heightInInput.value = inch;
          }
        } else {
          const ft = parseFloat(heightFtInput?.value) || 0;
          const inch = parseFloat(heightInInput?.value) || 0;
          if (ft > 0 || inch > 0) {
            const cm = Math.round((ft * 12 + inch) * 2.54);
            if (heightCmInput) heightCmInput.value = cm;
          }
        }

        currentUnit = unit;
        const mount = document.getElementById('bmi-mount-point') ? 'bmi-mount-point' : 'bmi-mount';
        render(mount);
      },
      doCalculate() {
        const errEl = document.getElementById('bmi-error');
        errEl.classList.add('hidden');
        errEl.textContent = '';

        const weightVal = parseFloat(document.getElementById('bmi-weight')?.value);
        let heightCmVal = 0;

        if (currentUnit === 'metric') {
          heightCmVal = parseFloat(document.getElementById('bmi-height-cm')?.value);
        } else {
          const ft = parseFloat(document.getElementById('bmi-height-ft')?.value) || 0;
          const inch = parseFloat(document.getElementById('bmi-height-in')?.value) || 0;
          if (ft > 0 || inch > 0) {
            heightCmVal = (ft * 12 + inch) * 2.54;
          }
        }

        let weightInKg = weightVal;
        if (currentUnit === 'imperial') {
          weightInKg = weightVal / 2.20462;
        }

        if (isNaN(weightInKg) || weightInKg <= 10 || weightInKg >= 400) {
          errEl.textContent = 'Please enter a valid weight (between 10kg and 400kg / 22lbs and 880lbs).';
          errEl.classList.remove('hidden');
          return;
        }

        if (isNaN(heightCmVal) || heightCmVal <= 50 || heightCmVal >= 260) {
          errEl.textContent = 'Please enter a valid height (between 50cm and 260cm).';
          errEl.classList.remove('hidden');
          return;
        }

        const res = calculate(weightInKg, heightCmVal);

        // Display results
        const resCard = document.getElementById('bmi-result-card');
        resCard.classList.remove('hidden');
        document.getElementById('bmi-value-display').textContent = res.bmi;
        
        const badge = document.getElementById('bmi-badge-display');
        badge.className = `inline-block px-3.5 py-1 rounded-full text-xs font-bold mt-1 ${res.colorClass} border ${res.borderClass}`;
        badge.textContent = res.category;

        document.getElementById('bmi-advice-display').textContent = res.advice;

        const needle = document.getElementById('bmi-indicator-needle');
        if (needle) {
          needle.style.left = `${res.scalePct}%`;
        }

        // Save into record history
        const now = new Date();
        const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        const record = {
          date: dateStr,
          timestamp: Date.now(),
          bmi: res.bmi,
          category: res.category,
          colorClass: res.colorClass,
          weightKg: Math.round(weightInKg * 10) / 10,
          heightCm: Math.round(heightCmVal)
        };

        addRecord(record);
        renderHistory();
        drawTrendChart();

        // Also sync weight into health tracker for today
        try {
          if (window.healthTrackerModule) {
            const todayLog = window.healthTrackerModule.getTodayLog();
            todayLog.vitals = todayLog.vitals || {};
            todayLog.vitals.weight = record.weightKg;
            const allLogs = JSON.parse(localStorage.getItem('strealth_health_logs') || '{}');
            const tKey = new Date().toISOString().slice(0, 10);
            allLogs[tKey] = todayLog;
            localStorage.setItem('strealth_health_logs', JSON.stringify(allLogs));
          }
        } catch(e) {}
      },
      deleteItem(idx) {
        deleteRecord(idx);
        renderHistory();
        drawTrendChart();
      },
      clearAllHistory() {
        if (confirm('Clear all BMI history records?')) {
          localStorage.removeItem(STORAGE_KEY);
          renderHistory();
          drawTrendChart();
        }
      }
    };
  }

  function renderHistory() {
    const listEl = document.getElementById('bmi-history-list');
    if (!listEl) return;

    const hist = loadHistory();
    if (hist.length === 0) {
      listEl.innerHTML = '<p class="text-xs text-gray-400 italic text-center py-2">No previous calculations recorded yet.</p>';
      return;
    }

    listEl.innerHTML = hist.map((rec, i) => `
      <div class="flex items-center justify-between p-2.5 rounded-xl bg-card-bg border border-gray-100 text-xs">
        <div>
          <div class="flex items-center gap-2">
            <span class="font-extrabold text-sm text-gray-900">${rec.bmi}</span>
            <span class="text-[9px] px-2 py-0.5 rounded-full font-bold ${rec.colorClass}">${rec.category}</span>
          </div>
          <div class="text-[10px] text-gray-400 mt-0.5">
            ${rec.date} • ${rec.weightKg}kg / ${rec.heightCm}cm
          </div>
        </div>
        <button onclick="window._bmiUI.deleteItem(${i})" class="w-6 h-6 rounded-lg bg-white border border-gray-200 text-gray-400 hover:text-red-600 flex items-center justify-center text-xs font-bold transition-all">✕</button>
      </div>
    `).join('');
  }

  function drawTrendChart() {
    const canvas = document.getElementById('bmiTrendCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const hist = loadHistory().slice(0, 7).reverse();

    // Resize
    canvas.width = canvas.parentElement.clientWidth || 300;
    canvas.height = canvas.parentElement.clientHeight || 112;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (hist.length < 2) {
      ctx.fillStyle = '#9ca3af';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Calculate at least 2 records to see trend curve', canvas.width / 2, canvas.height / 2 + 4);
      return;
    }

    const pad = 24;
    const w = canvas.width - pad * 2;
    const h = canvas.height - pad * 2;

    const bmis = hist.map(r => r.bmi);
    const minVal = Math.min(...bmis) - 1;
    const maxVal = Math.max(...bmis) + 1;
    const range = (maxVal - minVal) || 1;

    // Draw baseline
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad, canvas.height - pad);
    ctx.lineTo(canvas.width - pad, canvas.height - pad);
    ctx.stroke();

    // Plot points
    const points = hist.map((rec, i) => {
      const x = pad + (i / (hist.length - 1)) * w;
      const y = (canvas.height - pad) - ((rec.bmi - minVal) / range) * h;
      return { x, y, bmi: rec.bmi, date: rec.date };
    });

    // Draw trend line
    ctx.strokeStyle = '#7a1f3d';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    points.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();

    // Draw circles and labels
    points.forEach(p => {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#7a1f3d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#7a1f3d';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.bmi, p.x, p.y - 7);
    });
  }

  window.bmiChecker = {
    render,
    calculate
  };

})();

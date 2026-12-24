/**
 * Strealth - Social Wellness App
 * Core Application Controller & UI View Switcher
 * HEXWARTZ 2026, Healthcare Track
 */

document.addEventListener('DOMContentLoaded', () => {
  initApp();
});

function initApp() {
  setupNavigation();
  setupCheckinForm();
  setupBloomCalendar();
  setupAISummaryTrigger();
  setupSettingsAndReset();
  setupPresentationScriptModal();
  setupDeviceFrameToggle();

  // Initial render of Gather Social Feed (default social interface)
  switchView('social');

  // Enforce login gate on every fresh open
  if (window.strealthAuth && typeof window.strealthAuth.enforceAuthGate === 'function') {
    window.strealthAuth.enforceAuthGate();
  }
}

/**
 * Navigation View Switching
 */
function setupNavigation() {
  const navButtons = document.querySelectorAll('[data-view-target]');
  navButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const targetView = btn.getAttribute('data-view-target');
      switchView(targetView);
    });
  });
}

function switchView(viewName) {
  // Normalize aliases into primary navigation areas while preserving direct access
  let activeTabTarget = viewName;
  let subTabTarget = null;

  if (viewName === 'home' || viewName === 'pulse') {
    activeTabTarget = 'home';
  } else if (viewName === 'social' || viewName === 'gather') {
    activeTabTarget = 'social';
  } else if (viewName === 'whisper') {
    activeTabTarget = 'whisper';
  } else if (viewName === 'aihealth' || viewName === 'twinai') {
    activeTabTarget = 'aihealth';
  } else if (viewName === 'bloom' || viewName === 'myhealth' || viewName === 'health' || viewName === 'nutrition') {
    activeTabTarget = 'bloom';
  } else if (viewName === 'mindcare') {
    activeTabTarget = 'aihealth';
  } else if (viewName === 'twin') {
    activeTabTarget = 'twin';
  } else if (viewName === 'family') {
    activeTabTarget = 'family';
  } else if (viewName === 'brotherhood') {
    activeTabTarget = 'whisper';
  } else if (viewName === 'profile') {
    activeTabTarget = 'profile';
  }

  // Update view containers
  const views = document.querySelectorAll('.app-view');
  views.forEach(v => {
    const isTarget = (activeTabTarget === 'home' && (v.id === 'view-home' || v.id === 'view-pulse')) ||
                     v.id === `view-${activeTabTarget}`;
    if (isTarget) {
      v.classList.remove('hidden');
    } else {
      v.classList.add('hidden');
    }
  });

  // Update nav item active states for Social Media + Health bottom bar
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    const target = item.getAttribute('data-view-target');
    const isActive = (target === activeTabTarget) ||
      (activeTabTarget === 'home' && target === 'home') ||
      (activeTabTarget === 'social' && target === 'social') ||
      (activeTabTarget === 'whisper' && target === 'whisper') ||
      (activeTabTarget === 'aihealth' && target === 'aihealth') ||
      (activeTabTarget === 'bloom' && target === 'bloom') ||
      (activeTabTarget === 'profile' && target === 'profile');

    if (isActive) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  // Render specific view data
  renderCurrentView(activeTabTarget, subTabTarget);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderCurrentView(viewName, subTabTarget) {
  updateHeaderStats();

  // If navigating away from Whisper, turn off the webcam
  if (viewName !== 'whisper' && window.whisperCameraEngine) {
    window.whisperCameraEngine.stopCamera();
  }

  if (viewName === 'home' || viewName === 'pulse') {
    renderPulseHome();
  } else if (viewName === 'bloom') {
    renderBloomView();
  } else if (viewName === 'twin') {
    renderTwinDetailView();
  } else if (viewName === 'social') {
    renderSocialFeed();
    if (window.whisperCameraEngine && typeof window.whisperCameraEngine.syncUnreadCounters === 'function') {
      window.whisperCameraEngine.syncUnreadCounters();
    }
  } else if (viewName === 'profile') {
    if (window.profileViewEngine) {
      window.profileViewEngine.render('profileViewMountPoint');
    }
  } else if (viewName === 'whisper') {
    if (window.whisperCameraEngine) {
      window.whisperCameraEngine.showCameraView();
    }
  } else if (viewName === 'privacy') {
    renderPrivacyView();
  } else if (viewName === 'myhealth' || viewName === 'nutrition' || viewName === 'bmi') {
    renderBloomView();
  } else if (viewName === 'family') {
    const mount = document.getElementById('family-mount-point') ? 'family-mount-point' : 'family-mount';
    if (window.familyCircle) window.familyCircle.render(mount);
  } else if (viewName === 'aihealth') {
    const mount = document.getElementById('aihealth-mount-point') ? 'aihealth-mount-point' : 'aihealth-mount';
    if (window.aiAssistant) {
      window.aiAssistant.render(mount);
    } else if (window.healthIntelligence) {
      window.healthIntelligence.render(mount);
    }
  } else if (viewName === 'brotherhood') {
    if (window.brotherhoodAnonChat) window.brotherhoodAnonChat.render('brotherhoodAnonMountPoint');
  } else if (viewName === 'community') {
    const mount = document.getElementById('community-mount-point') ? 'community-mount-point' : 'community-mount';
    if (window.communityModule) {
      window.communityModule.render(mount, subTabTarget || 'twin');
    }
  }
}

/**
 * Top Header Status (Avatar, Name, Streak)
 */
function updateHeaderStats() {
  const user = window.stealthStore.getUser();
  const breakdown = window.stealthStore.calculateScoreBreakdown();
  const totalDays = window.stealthStore.getTotalDaysLogged();
  const stage = window.stealthStore.getTwinStage(breakdown.totalScore, totalDays);

  const userGreetingEl = document.getElementById('userGreetingName');
  if (userGreetingEl) {
    userGreetingEl.textContent = `Welcome, ${user.displayName || 'Member'}`;
  }

  const avatarEl = document.getElementById('headerUserAvatar');
  if (avatarEl) {
    avatarEl.textContent = (user.displayName || 'M').charAt(0).toUpperCase();
  }

  const chipEl = document.getElementById('headerAccountChipText');
  if (chipEl) {
    chipEl.textContent = user.displayName && user.displayName !== 'Member' ? user.displayName.split(' ')[0] : 'Login';
  }

  const stageBadgeEl = document.getElementById('headerStageBadge');
  if (stageBadgeEl) {
    stageBadgeEl.textContent = stage.name;
  }

  if (typeof window.updateGenderNavigation === 'function') {
    window.updateGenderNavigation(user);
  }
}

window.updateGenderNavigation = function(userObj) {
  const u = userObj || (window.stealthStore ? window.stealthStore.getUser() : {});
  const isMale = ((u && u.gender) || localStorage.getItem('strealth_user_gender') || '').toLowerCase() === 'male';

  const navBloomBtn = document.getElementById('navBloomBtn');
  const moreBloomBtn = document.getElementById('moreMenuBloomBtn');

  if (navBloomBtn) navBloomBtn.style.display = isMale ? 'none' : '';
  if (moreBloomBtn) moreBloomBtn.style.display = isMale ? 'none' : '';
};

/**
 * Render Pulse Home & Dashboard (Screen 1 & 5.2/5.3)
 */
function renderPulseHome() {
  const user = window.stealthStore.getUser();
  const today = window.stealthStore.getTodayCheckin();
  const breakdown = window.stealthStore.calculateScoreBreakdown();
  const totalDays = window.stealthStore.getTotalDaysLogged();
  const stage = window.stealthStore.getTwinStage(breakdown.totalScore, totalDays);
  const mood = window.stealthStore.getTwinMood();
  const speechLine = window.stealthStore.getTwinSpeechLine(mood, stage.name);

  // Render Twin in Home Hero
  const twinContainer = document.getElementById('homeTwinHero');
  if (twinContainer) {
    twinContainer.innerHTML = window.healthTwinRenderer.generateSVG(stage.stage, mood, { size: 170, animated: true });
  }

  const speechEl = document.getElementById('homeTwinSpeech');
  if (speechEl) {
    speechEl.textContent = speechLine;
  }

  const stageNameEl = document.getElementById('homeTwinStageName');
  if (stageNameEl) {
    stageNameEl.textContent = `Stage ${stage.stage} · ${stage.name}`;
  }

  // Today's summary card values
  const todayMoodEl = document.getElementById('homeTodayMood');
  const todaySleepEl = document.getElementById('homeTodaySleep');
  const todayWaterEl = document.getElementById('homeTodayWater');
  const todayWaterProgress = document.getElementById('homeTodayWaterProgress');
  const todayActivityEl = document.getElementById('homeTodayActivity');
  const checkinCtaBtn = document.getElementById('homeDailyCheckinBtn');

  const moodEmojis = ['', '😞 Low', '🙁 Meh', '😐 Okay', '🙂 Good', '😄 Great'];

  if (today && today.completed) {
    if (todayMoodEl) todayMoodEl.textContent = moodEmojis[today.mood] || 'Logged';
    if (todaySleepEl) todaySleepEl.textContent = `${today.sleepHours} hrs`;
    if (todayWaterEl) todayWaterEl.textContent = `Water ${today.waterGlasses} / ${today.waterTarget || 8} glasses`;
    if (todayWaterProgress) {
      const pct = Math.min(100, Math.round((today.waterGlasses / (today.waterTarget || 8)) * 100));
      todayWaterProgress.style.width = `${pct}%`;
    }
    if (todayActivityEl) todayActivityEl.textContent = `${today.activityMinutes}m (${today.activityType})`;
    if (checkinCtaBtn) {
      checkinCtaBtn.textContent = 'Edit Today\'s Check-in';
      checkinCtaBtn.classList.remove('btn-gold');
      checkinCtaBtn.classList.add('bg-white', 'border', 'border-gray-200', 'text-burgundy');
    }
  } else {
    if (todayMoodEl) todayMoodEl.textContent = 'Not logged yet';
    if (todaySleepEl) todaySleepEl.textContent = 'Tap check-in';
    if (todayWaterEl) todayWaterEl.textContent = `Water 5 / ${user.waterTarget || 8} glasses`;
    if (todayWaterProgress) todayWaterProgress.style.width = `62%`;
    if (todayActivityEl) todayActivityEl.textContent = 'Tap check-in';
    if (checkinCtaBtn) {
      checkinCtaBtn.textContent = 'Daily check-in';
      checkinCtaBtn.classList.remove('bg-white', 'border', 'border-gray-200', 'text-burgundy');
      checkinCtaBtn.classList.add('btn-gold');
    }
  }

  // Score badge
  const scoreValueEl = document.getElementById('homeWellnessScore');
  if (scoreValueEl) {
    scoreValueEl.textContent = breakdown.totalScore;
  }

  // Render 7-day trend charts
  setTimeout(() => {
    window.stealthChartsManager.renderAllCharts();
  }, 50);

  // Render recent 7-day history list
  renderCheckinHistoryList();
}

/**
 * Render Check-in History List
 */
function renderCheckinHistoryList() {
  const historyContainer = document.getElementById('pulseHistoryList');
  if (!historyContainer) return;

  const checkins = window.stealthStore.getCheckins().filter(c => c.completed);
  const sorted = [...checkins].sort((a, b) => new Date(b.date) - new Date(a.date));

  const moodEmojis = ['', '😞', '🙁', '😐', '🙂', '😄'];

  if (sorted.length === 0) {
    historyContainer.innerHTML = '<p class="text-sm text-gray-500 py-3 text-center">No logs recorded yet.</p>';
    return;
  }

  historyContainer.innerHTML = sorted.slice(0, 7).map(c => {
    const d = new Date(c.date);
    const dateFormatted = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const isToday = c.date === window.stealthStore.getTodayDateStr();

    const symptomsBadges = (c.symptoms || []).map(s => 
      `<span class="px-2 py-0.5 bg-rose-50 text-rose-700 text-xs rounded-full font-medium border border-rose-100">${s.tag}</span>`
    ).join(' ');

    return `
      <div class="bg-white p-3.5 rounded-xl border border-gray-100 flex items-center justify-between shadow-xs hover:border-gray-200 transition-all">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 rounded-full bg-card-bg flex items-center justify-center text-xl">
            ${moodEmojis[c.mood] || '🌱'}
          </div>
          <div>
            <div class="flex items-center space-x-2">
              <span class="font-semibold text-sm text-gray-800">${dateFormatted}</span>
              ${isToday ? '<span class="text-xs bg-burgundy/10 text-burgundy font-medium px-2 py-0.5 rounded-full">Today</span>' : ''}
            </div>
            <div class="text-xs text-gray-500 mt-0.5 flex items-center space-x-3">
              <span>🛏️ ${c.sleepHours}h sleep</span>
              <span>💧 ${c.waterGlasses} glasses</span>
              <span>⚡ ${c.activityMinutes}m ${c.activityType}</span>
            </div>
            ${c.moodNote ? `<p class="text-xs text-gray-600 mt-1 italic font-light">"${c.moodNote}"</p>` : ''}
            ${symptomsBadges ? `<div class="mt-1.5 flex flex-wrap gap-1">${symptomsBadges}</div>` : ''}
          </div>
        </div>
        <div class="text-right">
          <span class="text-xs font-semibold text-gray-400">Day ${d.getDate()}</span>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Check-in Form Handling (Daily Habit Loop)
 */
function setupCheckinForm() {
  const modal = document.getElementById('checkinModal');
  const openBtn = document.getElementById('homeDailyCheckinBtn');
  const closeBtn = document.getElementById('closeCheckinModalBtn');
  const form = document.getElementById('dailyCheckinForm');

  if (openBtn) {
    openBtn.addEventListener('click', () => {
      populateCheckinForm();
      modal.classList.remove('hidden');
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      modal.classList.add('hidden');
    });
  }

  // Mood buttons
  const moodBtns = document.querySelectorAll('.mood-select-btn');
  moodBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      moodBtns.forEach(b => b.classList.remove('active', 'ring-2', 'ring-burgundy'));
      btn.classList.add('active', 'ring-2', 'ring-burgundy');
      document.getElementById('inputMoodVal').value = btn.getAttribute('data-mood');
    });
  });

  // Sleep slider
  const sleepSlider = document.getElementById('inputSleep');
  const sleepDisplay = document.getElementById('displaySleepVal');
  if (sleepSlider && sleepDisplay) {
    sleepSlider.addEventListener('input', () => {
      sleepDisplay.textContent = `${parseFloat(sleepSlider.value).toFixed(1)} h`;
    });
  }

  // Water stepper
  const waterMinusBtn = document.getElementById('waterMinusBtn');
  const waterPlusBtn = document.getElementById('waterPlusBtn');
  const waterInput = document.getElementById('inputWater');
  const waterDisplay = document.getElementById('displayWaterVal');

  if (waterMinusBtn && waterPlusBtn && waterInput && waterDisplay) {
    waterMinusBtn.addEventListener('click', () => {
      let val = parseInt(waterInput.value, 10) || 0;
      if (val > 0) val--;
      waterInput.value = val;
      waterDisplay.textContent = val;
    });

    waterPlusBtn.addEventListener('click', () => {
      let val = parseInt(waterInput.value, 10) || 0;
      if (val < 20) val++;
      waterInput.value = val;
      waterDisplay.textContent = val;
    });
  }

  // Activity type chips
  const actChips = document.querySelectorAll('.activity-type-chip');
  actChips.forEach(chip => {
    chip.addEventListener('click', () => {
      actChips.forEach(c => c.classList.remove('bg-burgundy', 'text-white'));
      chip.classList.add('bg-burgundy', 'text-white');
      document.getElementById('inputActivityType').value = chip.getAttribute('data-type');
    });
  });

  // Symptom chips
  const symChips = document.querySelectorAll('.symptom-tag-chip');
  symChips.forEach(chip => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('bg-rose-100');
      chip.classList.toggle('text-rose-800');
      chip.classList.toggle('border-rose-300');
    });
  });

  // Submit checkin form
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const moodVal = document.getElementById('inputMoodVal').value || '4';
      const moodNote = document.getElementById('inputMoodNote').value;
      const sleepHours = document.getElementById('inputSleep').value;
      const waterGlasses = document.getElementById('inputWater').value;
      const activityMinutes = document.getElementById('inputActivityMinutes').value;
      const activityType = document.getElementById('inputActivityType').value;

      // Collect selected symptoms
      const selectedSymptoms = [];
      document.querySelectorAll('.symptom-tag-chip.bg-rose-100').forEach(c => {
        selectedSymptoms.push({ tag: c.getAttribute('data-symptom'), severity: 1 });
      });

      const result = window.stealthStore.saveCheckin({
        mood: moodVal,
        moodNote,
        sleepHours,
        waterGlasses,
        activityMinutes,
        activityType,
        symptoms: selectedSymptoms
      });

      modal.classList.add('hidden');
      renderPulseHome();
      updateHeaderStats();

      // Twin Speech Synthesis Friendly Confirmation
      if (window.voiceCheckinEngine) {
        window.voiceCheckinEngine.speakConfirmation(moodVal, result.breakdown ? result.breakdown.totalScore : 80);
      }

      // Check for Level up moment!
      if (result.didLevelUp) {
        showLevelUpModal(result.oldStage, result.newStage, result.breakdown.totalScore);
      }
    });
  }
}

function populateCheckinForm() {
  const existing = window.stealthStore.getTodayCheckin();
  const defaultMood = existing ? existing.mood : 4;
  const defaultSleep = existing ? existing.sleepHours : 7.5;
  const defaultWater = existing ? existing.waterGlasses : 6;
  const defaultActivity = existing ? existing.activityMinutes : 30;
  const defaultActType = existing ? existing.activityType : 'walk';

  document.getElementById('inputMoodVal').value = defaultMood;
  const moodBtns = document.querySelectorAll('.mood-select-btn');
  moodBtns.forEach(b => {
    if (b.getAttribute('data-mood') == defaultMood) {
      b.classList.add('active', 'ring-2', 'ring-burgundy');
    } else {
      b.classList.remove('active', 'ring-2', 'ring-burgundy');
    }
  });

  const sleepSlider = document.getElementById('inputSleep');
  const sleepDisplay = document.getElementById('displaySleepVal');
  sleepSlider.value = defaultSleep;
  sleepDisplay.textContent = `${parseFloat(defaultSleep).toFixed(1)} h`;

  const waterInput = document.getElementById('inputWater');
  const waterDisplay = document.getElementById('displayWaterVal');
  waterInput.value = defaultWater;
  waterDisplay.textContent = defaultWater;

  document.getElementById('inputActivityMinutes').value = defaultActivity;

  const actChips = document.querySelectorAll('.activity-type-chip');
  actChips.forEach(c => {
    if (c.getAttribute('data-type') === defaultActType) {
      c.classList.add('bg-burgundy', 'text-white');
    } else {
      c.classList.remove('bg-burgundy', 'text-white');
    }
  });

  // Reset voice check-in preview
  const voiceInput = document.getElementById('voiceTranscriptInput');
  if (voiceInput) voiceInput.value = '';
  const chipsContainer = document.getElementById('voiceDetectedChips');
  if (chipsContainer) {
    chipsContainer.innerHTML = '<span class="text-gray-400 italic">Speak or click a sample to see detected health parameters</span>';
  }
}

/**
 * Screen 2: Level Up Celebration Modal
 */
function showLevelUpModal(oldStage, newStage, score) {
  const modal = document.getElementById('levelUpModal');
  if (!modal) return;

  const twinSlot = document.getElementById('levelUpTwinSlot');
  const stageNameEl = document.getElementById('levelUpStageName');
  const scoreLineEl = document.getElementById('levelUpScoreLine');

  if (twinSlot) {
    twinSlot.innerHTML = window.healthTwinRenderer.generateSVG(newStage.stage, 'happy', { size: 190, animated: true });
  }

  if (stageNameEl) stageNameEl.textContent = newStage.name;
  if (scoreLineEl) scoreLineEl.textContent = `Score ${score} · 7 days logged`;

  // Confetti explosion
  window.healthTwinRenderer.celebrateLevelUp(modal, oldStage.name, newStage.name, score);

  modal.classList.remove('hidden');

  const shareBtn = document.getElementById('levelUpShareBtn');
  if (shareBtn) {
    shareBtn.onclick = () => {
      modal.classList.add('hidden');
      openShareModal({
        badgeTitle: '7-Day Check-in Streak 🔥',
        twinStageName: newStage.name,
        twinStage: newStage.stage,
        description: `Reached ${newStage.name} stage with a 7-day consistency score of ${score}!`
      });
    };
  }

  const dismissBtn = document.getElementById('closeLevelUpModalBtn');
  if (dismissBtn) {
    dismissBtn.onclick = () => {
      modal.classList.add('hidden');
    };
  }
}

/**
 * Screen 4: Selective Sharing Modal
 */
function openShareModal(achievementData) {
  const modal = document.getElementById('shareModal');
  if (!modal) return;

  const cardTitle = document.getElementById('shareCardTitle');
  const cardStage = document.getElementById('shareCardStage');
  const twinPreview = document.getElementById('shareCardTwinPreview');

  if (cardTitle) cardTitle.textContent = achievementData.badgeTitle;
  if (cardStage) cardStage.textContent = `Stage ${achievementData.twinStage} · ${achievementData.twinStageName}`;
  if (twinPreview) {
    twinPreview.innerHTML = window.healthTwinRenderer.generateSVG(achievementData.twinStage, 'happy', { size: 85, animated: false });
  }

  modal.classList.remove('hidden');

  const publishBtn = document.getElementById('publishShareBtn');
  if (publishBtn) {
    publishBtn.onclick = () => {
      const audienceInput = document.querySelector('input[name="shareAudience"]:checked');
      const audience = audienceInput ? audienceInput.value : 'Close friends';

      window.stealthStore.addAchievementPost({
        ...achievementData,
        audience
      });

      modal.classList.add('hidden');
      // Navigate to achievements feed so judges see it immediately!
      switchView('social');
    };
  }

  const closeBtn = document.getElementById('closeShareModalBtn');
  if (closeBtn) {
    closeBtn.onclick = () => modal.classList.add('hidden');
  }
}

/**
 * Screen 3: AI Weekly Wellness Summary Trigger & Display
 */
function setupAISummaryTrigger() {
  const triggerBtn = document.getElementById('generateAISummaryBtn');
  const modal = document.getElementById('aiSummaryModal');
  const closeBtn = document.getElementById('closeAISummaryModalBtn');

  if (triggerBtn) {
    triggerBtn.addEventListener('click', async () => {
      modal.classList.remove('hidden');
      renderAISummaryLoading();

      const summary = await window.stealthAISummaryEngine.generateSummary((stepText, pct) => {
        const stepEl = document.getElementById('aiLoadingStepText');
        const barEl = document.getElementById('aiLoadingProgressBar');
        if (stepEl) stepEl.textContent = stepText;
        if (barEl) barEl.style.width = `${pct}%`;
      });

      renderAISummaryResult(summary);
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      modal.classList.add('hidden');
    });
  }
}

function renderAISummaryLoading() {
  document.getElementById('aiSummaryLoadingState').classList.remove('hidden');
  document.getElementById('aiSummaryContentState').classList.add('hidden');
}

function renderAISummaryResult(summary) {
  document.getElementById('aiSummaryLoadingState').classList.add('hidden');
  const contentState = document.getElementById('aiSummaryContentState');
  contentState.classList.remove('hidden');

  document.getElementById('aiHeadlineText').textContent = `"${summary.headline}"`;

  const highlightsContainer = document.getElementById('aiHighlightsList');
  highlightsContainer.innerHTML = summary.highlights.map(h => `
    <li class="flex items-start space-x-2">
      <span class="text-gold font-bold text-base leading-tight">✦</span>
      <span class="text-gray-700 text-sm">${h}</span>
    </li>
  `).join('');

  const patternsContainer = document.getElementById('aiPatternsList');
  patternsContainer.innerHTML = summary.patterns.map(p => `
    <li class="flex items-start space-x-2">
      <span class="text-burgundy font-bold text-base leading-tight">•</span>
      <span class="text-gray-700 text-sm">${p}</span>
    </li>
  `).join('');

  document.getElementById('aiGentleTipText').textContent = summary.gentle_suggestion;
  document.getElementById('aiDisclaimerText').textContent = summary.disclaimer;
}

/**
 * Health Twin Detail View (Section 5.5)
 */
function renderTwinDetailView() {
  const breakdown = window.stealthStore.calculateScoreBreakdown();
  const totalDays = window.stealthStore.getTotalDaysLogged();
  const currentStage = window.stealthStore.getTwinStage(breakdown.totalScore, totalDays);
  const mood = window.stealthStore.getTwinMood();

  const previewEl = document.getElementById('twinDetailPreview');
  if (previewEl) {
    previewEl.innerHTML = window.healthTwinRenderer.generateSVG(currentStage.stage, mood, { size: 190, animated: true });
  }

  document.getElementById('twinDetailName').textContent = currentStage.name;
  document.getElementById('twinDetailScoreTotal').textContent = breakdown.totalScore;
  document.getElementById('twinDetailDaysLogged').textContent = totalDays;

  // Breakdown 4 parts
  document.getElementById('scoreConsistency').textContent = `${breakdown.consistencyScore} / 25`;
  document.getElementById('scoreSleep').textContent = `${breakdown.sleepScore} / 25`;
  document.getElementById('scoreHydration').textContent = `${breakdown.hydrationScore} / 25`;
  document.getElementById('scoreActivity').textContent = `${breakdown.activityScore} / 25`;

  // Render evolution progress ladder
  const stagesLadder = document.getElementById('twinStagesLadder');
  if (stagesLadder) {
    stagesLadder.innerHTML = STAGE_CONFIG.map(st => {
      const isCurrent = st.stage === currentStage.stage;
      const isUnlocked = currentStage.stage >= st.stage;
      return `
        <div class="p-3.5 rounded-xl border ${isCurrent ? 'border-gold bg-gold/5 ring-1 ring-gold' : 'border-gray-100 bg-white'} flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${isUnlocked ? 'bg-burgundy text-white' : 'bg-gray-100 text-gray-400'}">
              ${st.stage}
            </div>
            <div>
              <div class="flex items-center space-x-2">
                <span class="font-semibold text-sm ${isCurrent ? 'text-burgundy' : 'text-gray-800'}">${st.name}</span>
                ${isCurrent ? '<span class="text-xs bg-gold/20 text-yellow-800 font-semibold px-2 py-0.5 rounded-full">Current</span>' : ''}
              </div>
              <p class="text-xs text-gray-500 mt-0.5">${st.desc}</p>
            </div>
          </div>
          <div class="text-right text-xs">
            <span class="font-medium text-gray-700">Score ${st.minScore}+</span>
            <div class="text-gray-400 font-light">${st.minDays}+ days</div>
          </div>
        </div>
      `;
    }).join('');
  }

  // Render Digital Health Twin 2.0 (Badges, Challenges, Goals)
  const twin2Container = document.getElementById('twin2EnhancedContainer');
  if (twin2Container && window.digitalHealthTwin) {
    const badges = window.digitalHealthTwin.evaluateBadges(currentStage.stage);
    const challenges = window.digitalHealthTwin.getChallenges();
    const goals = window.digitalHealthTwin.getStoredGoals();
    const affirmation = window.digitalHealthTwin.getPositiveAffirmation();
    const unlockedCount = badges.filter(b => b.unlocked).length;

    twin2Container.innerHTML = `
      <!-- Positive Reinforcement Banner -->
      <div class="bg-gradient-to-r from-emerald-50 via-teal-50 to-blue-50 rounded-2xl p-3.5 border border-emerald-100 flex items-center gap-3">
        <span class="text-2xl flex-shrink-0">🌱</span>
        <p class="text-xs text-emerald-900 leading-relaxed font-medium">
          ${affirmation}
        </p>
      </div>

      <!-- Achievement Badges (10 Badges) -->
      <div class="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs space-y-3">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="font-heading font-bold text-base text-gray-900">Achievement Badges</h3>
            <p class="text-xs text-gray-400">Unlock by practicing daily wellness habits</p>
          </div>
          <span class="text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-full">
            🏆 ${unlockedCount} / ${badges.length} Unlocked
          </span>
        </div>

        <div class="grid grid-cols-2 gap-2.5 pt-1">
          ${badges.map(b => `
            <div class="p-3 rounded-2xl border transition-all ${
              b.unlocked
                ? 'bg-gradient-to-br from-amber-50/70 to-white border-amber-200 shadow-2xs'
                : 'bg-gray-50/60 border-gray-100 opacity-60'
            }">
              <div class="flex items-center gap-2">
                <span class="text-2xl">${b.icon}</span>
                <div>
                  <h4 class="font-bold text-xs ${b.unlocked ? 'text-gray-900' : 'text-gray-500'}">${b.name}</h4>
                  <span class="text-[9px] ${b.unlocked ? 'text-emerald-700 font-bold' : 'text-gray-400'}">
                    ${b.unlocked ? '✓ Unlocked' : '🔒 In progress'}
                  </span>
                </div>
              </div>
              <p class="text-[10px] text-gray-500 mt-1.5 leading-snug">${b.desc}</p>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Weekly Habit Challenges -->
      <div class="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs space-y-3">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="font-heading font-bold text-base text-gray-900">Weekly Habit Challenges</h3>
            <p class="text-xs text-gray-400">Holistic goals across water, mind, nutrition & steps</p>
          </div>
          <span class="text-xs text-burgundy font-bold">This Week</span>
        </div>

        <div class="space-y-2.5 pt-1">
          ${challenges.map(ch => {
            const pct = Math.min(100, Math.round((ch.current / ch.target) * 100));
            return `
              <div class="p-3 rounded-2xl bg-card-bg border border-gray-100 space-y-1.5">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <span class="text-lg">${ch.icon}</span>
                    <div>
                      <h4 class="font-bold text-xs text-gray-900">${ch.title}</h4>
                      <p class="text-[10px] text-gray-500">${ch.desc}</p>
                    </div>
                  </div>
                  <span class="text-xs font-bold ${ch.completed ? 'text-emerald-600' : 'text-burgundy'}">
                    ${ch.completed ? 'Completed ✓' : `${ch.current} / ${ch.target} ${ch.unit}`}
                  </span>
                </div>
                <div class="h-2 bg-gray-200/80 rounded-full overflow-hidden">
                  <div class="h-full ${ch.completed ? 'bg-emerald-500' : 'bg-burgundy'} rounded-full transition-all duration-300" style="width: ${pct}%"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Personalised Wellness Goals -->
      <div class="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs space-y-3">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="font-heading font-bold text-base text-gray-900">Personalised Targets</h3>
            <p class="text-xs text-gray-400">Customized to your personal wellness routine</p>
          </div>
          <button onclick="window.strealthOpenGoalsModal()"
            class="text-xs font-bold text-burgundy hover:underline">
            Edit Targets ✏️
          </button>
        </div>

        <div class="grid grid-cols-2 gap-2 text-center pt-1">
          <div class="p-2.5 rounded-2xl bg-card-bg border border-gray-100">
            <span class="text-[10px] text-gray-400 font-bold block">Water Goal</span>
            <span class="text-sm font-extrabold text-blue-600">${goals.water || 2500} ml</span>
          </div>
          <div class="p-2.5 rounded-2xl bg-card-bg border border-gray-100">
            <span class="text-[10px] text-gray-400 font-bold block">Daily Steps</span>
            <span class="text-sm font-extrabold text-green-600">${(goals.steps || 10000).toLocaleString()}</span>
          </div>
          <div class="p-2.5 rounded-2xl bg-card-bg border border-gray-100">
            <span class="text-[10px] text-gray-400 font-bold block">Sleep Target</span>
            <span class="text-sm font-extrabold text-purple-600">${goals.sleep || 8} Hours</span>
          </div>
          <div class="p-2.5 rounded-2xl bg-card-bg border border-gray-100">
            <span class="text-[10px] text-gray-400 font-bold block">Weekly Workouts</span>
            <span class="text-sm font-extrabold text-amber-600">${goals.workouts || 4} Days / Wk</span>
          </div>
        </div>
      </div>

      <div id="goalsModalMount"></div>
    `;
  }
}

window.strealthOpenGoalsModal = function() {
  const mount = document.getElementById('goalsModalMount');
  if (!mount || !window.digitalHealthTwin) return;
  const g = window.digitalHealthTwin.getStoredGoals();

  mount.innerHTML = `
    <div class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-3">
      <div class="bg-white rounded-3xl w-full max-w-sm p-5 shadow-2xl space-y-4 animate-in slide-in-from-bottom-4">
        <div class="flex items-center justify-between pb-2 border-b border-gray-100">
          <h3 class="font-heading font-extrabold text-base text-gray-900">Custom Wellness Goals</h3>
          <button onclick="document.getElementById('goalsModalMount').innerHTML=''" class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-bold">✕</button>
        </div>

        <div class="space-y-3">
          <div>
            <label class="text-xs font-bold text-gray-700 block mb-1">Daily Water Goal (ml)</label>
            <input id="goal-input-water" type="number" step="100" value="${g.water || 2500}" class="w-full p-2.5 rounded-xl border border-gray-200 text-xs outline-none focus:ring-2 focus:ring-burgundy">
          </div>
          <div>
            <label class="text-xs font-bold text-gray-700 block mb-1">Daily Steps Goal</label>
            <input id="goal-input-steps" type="number" step="500" value="${g.steps || 10000}" class="w-full p-2.5 rounded-xl border border-gray-200 text-xs outline-none focus:ring-2 focus:ring-burgundy">
          </div>
          <div>
            <label class="text-xs font-bold text-gray-700 block mb-1">Sleep Target (Hours)</label>
            <input id="goal-input-sleep" type="number" step="0.5" value="${g.sleep || 8}" class="w-full p-2.5 rounded-xl border border-gray-200 text-xs outline-none focus:ring-2 focus:ring-burgundy">
          </div>
          <div>
            <label class="text-xs font-bold text-gray-700 block mb-1">Weekly Workout Frequency (Days)</label>
            <input id="goal-input-workouts" type="number" min="1" max="7" value="${g.workouts || 4}" class="w-full p-2.5 rounded-xl border border-gray-200 text-xs outline-none focus:ring-2 focus:ring-burgundy">
          </div>
        </div>

        <button onclick="window.strealthSaveGoals()" class="w-full py-3 bg-burgundy text-white rounded-2xl text-xs font-bold hover:opacity-95 shadow-md">
          Save Personal Goals ✨
        </button>
      </div>
    </div>
  `;
};

window.strealthSaveGoals = function() {
  const water = parseInt(document.getElementById('goal-input-water')?.value || '2500', 10);
  const steps = parseInt(document.getElementById('goal-input-steps')?.value || '10000', 10);
  const sleep = parseFloat(document.getElementById('goal-input-sleep')?.value || '8');
  const workouts = parseInt(document.getElementById('goal-input-workouts')?.value || '4', 10);

  if (window.digitalHealthTwin) {
    window.digitalHealthTwin.saveStoredGoals({ water, steps, sleep, workouts });
  }

  document.getElementById('goalsModalMount').innerHTML = '';
  renderTwinDetailView();
};

/**
 * Bloom Women's Wellness View (Section 5.4) - Pictorial Edition
 */
let activePictorialFlow = 'medium';
let activePictorialSymptoms = ['fatigue'];
let activeBloomTab = 'wheel'; // 'wheel' or 'calendar'

window.setPictorialFlow = function(flowKey) {
  activePictorialFlow = flowKey;
  const container = document.getElementById('bloomPictorialDropletsContainer');
  if (container && window.pictorialBloomEngine) {
    container.innerHTML = window.pictorialBloomEngine.generatePictorialDroplets(activePictorialFlow);
  }
};

window.togglePictorialSymptom = function(tag) {
  if (activePictorialSymptoms.includes(tag)) {
    activePictorialSymptoms = activePictorialSymptoms.filter(t => t !== tag);
  } else {
    activePictorialSymptoms.push(tag);
  }
  const container = document.getElementById('bloomPictorialSymptomsContainer');
  if (container && window.pictorialBloomEngine) {
    container.innerHTML = window.pictorialBloomEngine.generatePictorialSymptomCards(activePictorialSymptoms);
  }
};

window.switchBloomTab = function(tabName, allowAnonBeforeSetup = false) {
  const user = window.stealthStore ? window.stealthStore.getUser() : {};
  const isMale = ((user && user.gender) || '').toLowerCase() === 'male';
  if (isMale) {
    renderBloomView();
    return;
  }

  const profile = window.pictorialBloomEngine ? window.pictorialBloomEngine.getProfile() : null;
  const mainDash = document.getElementById('bloomMainDashboard');
  const onboardCard = document.getElementById('bloomOnboardingCard');

  if (!profile && !allowAnonBeforeSetup && tabName !== 'anon') {
    if (mainDash) mainDash.style.display = 'none';
    if (onboardCard) onboardCard.style.display = 'block';
    return;
  }

  if (allowAnonBeforeSetup && mainDash && onboardCard) {
    onboardCard.style.display = 'none';
    mainDash.style.display = 'block';
  }

  activeBloomTab = tabName;
  const wheelView = document.getElementById('bloomWheelTabContent');
  const calView = document.getElementById('bloomCalendarTabContent');
  const anonView = document.getElementById('bloomAnonTabContent');
  const awarenessSec = document.getElementById('bloom-sec-wellness');
  const btnWheel = document.getElementById('tabBtnBloomWheel');
  const btnCal = document.getElementById('tabBtnBloomCal');
  const btnAnon = document.getElementById('tabBtnBloomAnon');

  [wheelView, calView, anonView].forEach(v => { if (v) v.classList.add('hidden'); });
  [btnWheel, btnCal, btnAnon].forEach(b => {
    if (b) {
      b.classList.remove('bg-white', 'text-burgundy', 'shadow-xs', 'font-bold');
      b.classList.add('text-gray-500');
    }
  });

  if (tabName === 'wheel') {
    if (wheelView) wheelView.classList.remove('hidden');
    if (awarenessSec) awarenessSec.classList.remove('hidden');
    if (btnWheel) {
      btnWheel.classList.add('bg-white', 'text-burgundy', 'shadow-xs', 'font-bold');
      btnWheel.classList.remove('text-gray-500');
    }
  } else if (tabName === 'anon') {
    if (anonView) anonView.classList.remove('hidden');
    if (awarenessSec) awarenessSec.classList.add('hidden');
    if (btnAnon) {
      btnAnon.classList.add('bg-white', 'text-burgundy', 'shadow-xs', 'font-bold');
      btnAnon.classList.remove('text-gray-500');
    }
    if (window.bloomAnonChat) {
      window.bloomAnonChat.render('bloomAnonMountPoint');
    }
  } else {
    if (calView) calView.classList.remove('hidden');
    if (awarenessSec) awarenessSec.classList.remove('hidden');
    if (btnCal) {
      btnCal.classList.add('bg-white', 'text-burgundy', 'shadow-xs', 'font-bold');
      btnCal.classList.remove('text-gray-500');
    }
    renderBloomCalendarGrid();
  }
};

function setupBloomCalendar() {
  const savePeriodBtn = document.getElementById('bloomSavePeriodBtn');
  if (savePeriodBtn) {
    savePeriodBtn.addEventListener('click', () => {
      const flow = activePictorialFlow;
      const symptoms = activePictorialSymptoms;
      const note = document.getElementById('bloomLogNote') ? document.getElementById('bloomLogNote').value : '';

      window.stealthStore.saveBloomLog({
        date: window.stealthStore.getTodayDateStr(),
        isPeriodDay: flow !== 'none',
        flow,
        symptoms,
        note
      });

      renderBloomView();
      alert('🌸 Pictorial Bloom log saved securely in your private vault! 🔒');
    });
  }

  // PCOS note submit
  const addPcosBtn = document.getElementById('savePcosNoteBtn');
  if (addPcosBtn) {
    addPcosBtn.addEventListener('click', () => {
      const noteInput = document.getElementById('inputPcosNote');
      const noteText = noteInput ? noteInput.value : '';
      if (!noteText.trim()) return;

      const selectedTags = Array.from(document.querySelectorAll('.pcos-tag-btn.active')).map(b => b.getAttribute('data-tag'));

      window.stealthStore.addPcosNote({
        note: noteText,
        tags: selectedTags
      });

      if (noteInput) noteInput.value = '';
      renderBloomView();
    });
  }

  document.querySelectorAll('.pcos-tag-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
      btn.classList.toggle('bg-gray-800');
      btn.classList.toggle('text-white');
    });
  });
}

window.setBloomOnboardDaysAgo = function(daysAgo) {
  const el = document.getElementById('bloomObLastDate');
  if (!el) return;
  const d = new Date();
  d.setDate(d.getDate() - parseInt(daysAgo || 0, 10));
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  el.value = `${yyyy}-${mm}-${dd}`;
};

window.openBloomOnboardingEdit = function() {
  const onboardCard = document.getElementById('bloomOnboardingCard');
  const mainDash = document.getElementById('bloomMainDashboard');
  const editBtn = document.getElementById('bloomEditCycleBtn');
  if (!onboardCard || !mainDash) return;

  const profile = window.pictorialBloomEngine ? window.pictorialBloomEngine.getProfile() : null;
  const lastDateEl = document.getElementById('bloomObLastDate');
  const periodLenEl = document.getElementById('bloomObPeriodLen');
  const cycleLenEl = document.getElementById('bloomObCycleLen');
  const focusEl = document.getElementById('bloomObFocus');
  const feelingEl = document.getElementById('bloomObFeeling');

  if (lastDateEl) {
    lastDateEl.max = window.stealthStore.getTodayDateStr();
    if (profile && profile.lastPeriodDate) lastDateEl.value = profile.lastPeriodDate;
  }
  if (periodLenEl && profile) periodLenEl.value = String(profile.periodLength || 5);
  if (cycleLenEl && profile) cycleLenEl.value = String(profile.cycleLength || 28);
  if (focusEl && profile) focusEl.value = profile.focusMode || 'regular';
  if (feelingEl && profile) feelingEl.value = profile.feeling || 'none';

  mainDash.style.display = 'none';
  onboardCard.style.display = 'block';
  if (editBtn) editBtn.style.display = 'none';
};

window.saveBloomOnboardingProfile = function(e) {
  if (e) e.preventDefault();
  const lastDate = document.getElementById('bloomObLastDate')?.value;
  if (!lastDate) {
    alert('Please select when your last period started.');
    return;
  }
  const periodLength = parseInt(document.getElementById('bloomObPeriodLen')?.value || '5', 10);
  const cycleLength = parseInt(document.getElementById('bloomObCycleLen')?.value || '28', 10);
  const focusMode = document.getElementById('bloomObFocus')?.value || 'regular';
  const feeling = document.getElementById('bloomObFeeling')?.value || 'none';

  if (feeling !== 'none' && !activePictorialSymptoms.includes(feeling)) {
    activePictorialSymptoms = [feeling];
  } else if (feeling === 'none') {
    activePictorialSymptoms = [];
  }

  if (window.pictorialBloomEngine) {
    window.pictorialBloomEngine.saveProfile({
      lastPeriodDate: lastDate,
      periodLength,
      cycleLength,
      focusMode,
      feeling,
      updatedAt: new Date().toISOString()
    });
  }

  activeBloomTab = 'wheel';
  renderBloomView();
  window.switchBloomTab('wheel');
};

function renderBloomView() {
  const user = window.stealthStore ? window.stealthStore.getUser() : {};
  const gender = ((user && user.gender) || localStorage.getItem('strealth_user_gender') || '').toLowerCase();
  const maleGuard = document.getElementById('bloomMaleGuard');
  const onboardCard = document.getElementById('bloomOnboardingCard');
  const mainDash = document.getElementById('bloomMainDashboard');
  const editBtn = document.getElementById('bloomEditCycleBtn');

  if (typeof window.updateGenderNavigation === 'function') {
    window.updateGenderNavigation(user);
  }

  // 1. Strict privacy gate for Male accounts — never show cycle or sisterhood data
  if (gender === 'male') {
    if (maleGuard) maleGuard.style.display = 'block';
    if (onboardCard) onboardCard.style.display = 'none';
    if (mainDash) mainDash.style.display = 'none';
    if (editBtn) editBtn.style.display = 'none';
    return;
  }

  if (maleGuard) maleGuard.style.display = 'none';

  // 2. Female / Non-Binary user MUST submit cycle info before seeing personalized cycle wheel/predictions
  const status = window.pictorialBloomEngine ? window.pictorialBloomEngine.getCurrentCycleStatus() : { configured: false };
  if (!status.configured) {
    if (mainDash) mainDash.style.display = 'none';
    if (onboardCard) onboardCard.style.display = 'block';
    if (editBtn) editBtn.style.display = 'none';
    const lastDateEl = document.getElementById('bloomObLastDate');
    if (lastDateEl) lastDateEl.max = window.stealthStore.getTodayDateStr();
    return;
  }

  if (onboardCard) onboardCard.style.display = 'none';
  if (mainDash) mainDash.style.display = 'block';
  if (editBtn) editBtn.style.display = 'inline-flex';

  if (window.pictorialBloomEngine) {
    // 1. Render Circular Lotus Cycle Dial
    const wheelContainer = document.getElementById('bloomPictorialWheelContainer');
    if (wheelContainer) {
      wheelContainer.innerHTML = window.pictorialBloomEngine.generateCycleWheelSVG(status);
    }

    // Phase Banner Info
    const phaseNameEl = document.getElementById('bloomPhaseTitle');
    const phaseDaysEl = document.getElementById('bloomPhaseDays');
    const phaseTaglineEl = document.getElementById('bloomPhaseTagline');
    const phaseCountdownEl = document.getElementById('bloomPhaseCountdown');
    const estLenEl = document.getElementById('bloomEstLength');

    if (phaseNameEl) phaseNameEl.textContent = status.phase.name;
    if (phaseDaysEl) phaseDaysEl.textContent = `${status.phase.icon} ${status.phase.days}`;
    if (phaseTaglineEl) phaseTaglineEl.textContent = status.phase.tagline;
    if (estLenEl) estLenEl.textContent = `${status.totalCycle} Days`;
    if (phaseCountdownEl) {
      phaseCountdownEl.innerHTML = `Next period in <strong>~${status.daysUntilNext} days</strong> 🌸`;
    }

    // Phase Superpower & Movement
    const superpowerEl = document.getElementById('bloomPhaseSuperpower');
    const movementEl = document.getElementById('bloomPhaseMovement');
    const nutritionEl = document.getElementById('bloomPhaseNutrition');

    if (superpowerEl) superpowerEl.textContent = status.phase.superpower;
    if (movementEl) movementEl.textContent = status.phase.movement;
    if (nutritionEl) nutritionEl.textContent = status.phase.nutrition;

    // 2. Render Hormonal Wave Curve
    const waveContainer = document.getElementById('bloomHormoneWaveContainer');
    if (waveContainer) {
      waveContainer.innerHTML = window.pictorialBloomEngine.generateHormoneWaveSVG(status.cycleDay, status.totalCycle);
    }

    // 3. Render Pictorial Flow Droplets
    const dropletsContainer = document.getElementById('bloomPictorialDropletsContainer');
    if (dropletsContainer) {
      dropletsContainer.innerHTML = window.pictorialBloomEngine.generatePictorialDroplets(activePictorialFlow);
    }

    // 4. Render Pictorial Symptom Cards
    const symptomsContainer = document.getElementById('bloomPictorialSymptomsContainer');
    if (symptomsContainer) {
      symptomsContainer.innerHTML = window.pictorialBloomEngine.generatePictorialSymptomCards(activePictorialSymptoms);
    }

    // 5. Render PCOS Holistic Balance Gauges
    const pcosGaugesContainer = document.getElementById('bloomPcosGaugesContainer');
    if (pcosGaugesContainer) {
      pcosGaugesContainer.innerHTML = window.pictorialBloomEngine.generatePcosBalanceGauges();
    }

    // 6. Render Same-Date Cycle Sync Connect
    if (typeof window.pictorialBloomEngine.renderSameDateCycleConnect === 'function') {
      window.pictorialBloomEngine.renderSameDateCycleConnect();
    }
  }

  renderBloomCalendarGrid();
  renderPcosNotesList();
  renderBloomAwarenessCards();
}

function renderBloomCalendarGrid() {
  const gridContainer = document.getElementById('bloomCalendarGrid');
  if (!gridContainer) return;

  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth(); // Current month

  const monthLabelEl = document.getElementById('bloomCalendarMonthYear');
  if (monthLabelEl) {
    monthLabelEl.textContent = today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  const profile = window.pictorialBloomEngine ? window.pictorialBloomEngine.getProfile() : null;
  const cycleLen = profile ? Math.max(21, parseInt(profile.cycleLength || 28, 10)) : 28;
  const periodLen = profile ? Math.max(2, parseInt(profile.periodLength || 5, 10)) : 5;

  // First day of month
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const logs = window.stealthStore.getBloomLogs();
  const periodDaysSet = new Set(logs.filter(l => l.isPeriodDay).map(l => l.date));

  let predictedDatesSet = new Set();
  if (profile && profile.lastPeriodDate) {
    const startAnchor = new Date(`${profile.lastPeriodDate}T00:00:00`);
    const predictedStart = new Date(startAnchor);
    while (predictedStart <= today) {
      predictedStart.setDate(predictedStart.getDate() + cycleLen);
    }
    for (let i = 0; i < periodLen; i++) {
      const pd = new Date(predictedStart);
      pd.setDate(predictedStart.getDate() + i);
      const yyyy = pd.getFullYear();
      const mm = String(pd.getMonth() + 1).padStart(2, '0');
      const dd = String(pd.getDate()).padStart(2, '0');
      predictedDatesSet.add(`${yyyy}-${mm}-${dd}`);
    }
  }

  let html = '';
  for (let i = 0; i < firstDay; i++) {
    html += `<div class="aspect-square"></div>`;
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isPeriod = periodDaysSet.has(dStr);
    const isPredicted = predictedDatesSet.has(dStr);
    const isToday = dStr === window.stealthStore.getTodayDateStr();

    let classes = 'calendar-day-cell text-sm font-medium transition-all ';
    if (isPeriod) {
      classes += 'is-period shadow-xs';
    } else if (isPredicted) {
      classes += 'is-predicted';
    } else if (isToday) {
      classes += 'is-today bg-burgundy/10 text-burgundy font-bold';
    } else {
      classes += 'text-gray-700 hover:bg-card-bg';
    }

    html += `
      <div class="${classes}" title="${isPeriod ? 'Logged Period' : isPredicted ? 'Predicted Period (Estimate)' : ''}">
        ${day}
      </div>
    `;
  }

  gridContainer.innerHTML = html;

  const obsEl = document.getElementById('bloomObservationText');
  if (obsEl) {
    const focusMap = {
      regular: 'Regular cycle monitoring',
      pcos: 'PCOS / hormonal irregularity care',
      cramps: 'Cramp & PMS comfort balance',
      energy: 'Cycle phase movement & energy syncing'
    };
    const focusLabel = profile ? (focusMap[profile.focusMode] || 'Personalized cycle tracking') : 'Personalized cycle tracking';
    const lastDateText = profile && profile.lastPeriodDate ? profile.lastPeriodDate : 'Not set';
    obsEl.innerHTML = `
      <p class="text-xs text-gray-700 mb-1">✦ <strong>Your Cycle Profile:</strong> ${cycleLen}-day cycle · ${periodLen}-day flow (last start: ${lastDateText}).</p>
      <p class="text-xs text-gray-700">✦ <strong>Active Focus:</strong> ${focusLabel}.</p>
    `;
  }
}

function renderPcosNotesList() {
  const container = document.getElementById('bloomPcosNotesList');
  if (!container) return;

  const notes = window.stealthStore.getPcosNotes();
  if (notes.length === 0) {
    container.innerHTML = '<p class="text-xs text-gray-400 py-2">No private journal entries yet.</p>';
    return;
  }

  container.innerHTML = notes.map(n => `
    <div class="p-3 bg-white border border-gray-100 rounded-xl mb-2 shadow-xs">
      <div class="flex items-center justify-between text-xs text-gray-400 mb-1">
        <span>${n.date}</span>
        <span class="text-burgundy font-medium">Private 🔒</span>
      </div>
      <p class="text-xs text-gray-800">${n.note}</p>
      <div class="mt-2 flex flex-wrap gap-1">
        ${(n.tags || []).map(t => `<span class="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">${t}</span>`).join('')}
      </div>
    </div>
  `).join('');
}

function renderBloomAwarenessCards() {
  const container = document.getElementById('bloomAwarenessCardsList');
  if (!container) return;

  container.innerHTML = BLOOM_AWARENESS_CARDS.map(card => `
    <div class="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs hover:border-rose/40 transition-all">
      <div class="flex items-center justify-between mb-1.5">
        <span class="text-xs uppercase tracking-wider font-semibold text-rose">${card.category}</span>
        <span class="text-xs text-gray-400">${card.readTime}</span>
      </div>
      <h4 class="font-bold text-sm text-gray-900 mb-1">${card.title}</h4>
      <p class="text-xs text-gray-600 mb-2 leading-relaxed">${card.summary}</p>
      <ul class="text-xs text-gray-500 space-y-1 list-disc list-inside">
        ${card.bullets.map(b => `<li>${b}</li>`).join('')}
      </ul>
    </div>
  `).join('');
}

/**
 * Social / Gather Wellness Network (Full Working Social Layer)
 */
function renderSocialFeed() {
  if (window.gatherSocialEngine) {
    window.gatherSocialEngine.renderStoriesBar();
    window.gatherSocialEngine.renderFeed(window.gatherSocialEngine.currentTopicFilter || 'all');
  }
}

window.handleLikePost = function(postId) {
  if (window.gatherSocialEngine) {
    window.gatherSocialEngine.toggleLike(postId);
  }
};

window.handleCarePost = function(postId) {
  if (window.gatherSocialEngine) {
    window.gatherSocialEngine.toggleCare(postId);
  }
};

window.filterGatherFeed = function(topic) {
  document.querySelectorAll('.gather-filter-chip').forEach(chip => {
    if (chip.getAttribute('data-topic') === topic) {
      chip.classList.add('bg-burgundy', 'text-white', 'shadow-xs');
      chip.classList.remove('bg-gray-100', 'text-gray-700');
    } else {
      chip.classList.remove('bg-burgundy', 'text-white', 'shadow-xs');
      chip.classList.add('bg-gray-100', 'text-gray-700');
    }
  });

  if (window.gatherSocialEngine) {
    window.gatherSocialEngine.renderFeed(topic);
  }
};

/**
 * Settings & Privacy View (Section 5.8)
 */
function setupSettingsAndReset() {
  const toggleBloomAI = document.getElementById('settingToggleBloomAI');
  if (toggleBloomAI) {
    const user = window.stealthStore.getUser();
    toggleBloomAI.checked = user.aiIncludeBloom || false;
    toggleBloomAI.addEventListener('change', () => {
      user.aiIncludeBloom = toggleBloomAI.checked;
      window.stealthStore.saveUser(user);
    });
  }
  window.syncThemeButtonsUI();
}

window.getStrealthTheme = function(userId) {
  const uid = userId || (window.stealthStore ? window.stealthStore.getUser().id : '') || 'guest';
  return localStorage.getItem(`strealth_theme_${uid}`) === 'dark' ? 'dark' : 'light';
};

window.applyStrealthTheme = function(themeName) {
  const isDark = themeName === 'dark';
  if (document.body) {
    document.body.classList.toggle('strealth-dark', isDark);
  }
  window.syncThemeButtonsUI(isDark ? 'dark' : 'light');
};

window.setStrealthTheme = function(themeName) {
  const mode = themeName === 'dark' ? 'dark' : 'light';
  const uid = (window.stealthStore ? window.stealthStore.getUser().id : '') || 'guest';
  localStorage.setItem(`strealth_theme_${uid}`, mode);
  window.applyStrealthTheme(mode);
};

window.syncThemeButtonsUI = function(explicitMode) {
  const mode = explicitMode || (document.body && document.body.classList.contains('strealth-dark') ? 'dark' : 'light');
  const isDark = mode === 'dark';
  const btnLight = document.getElementById('btnThemeLight');
  const btnDark = document.getElementById('btnThemeDark');
  const badge = document.getElementById('themeActiveBadge');

  if (badge) {
    badge.textContent = isDark ? '🌙 Dark Luxe' : '☀️ Light';
    badge.style.background = isDark ? '#2a1f36' : '#fdf2f5';
    badge.style.color = isDark ? '#f48fb1' : '#7a1f3d';
    badge.style.borderColor = isDark ? '#543b69' : '#f0cfd9';
  }
  if (btnLight) {
    btnLight.style.border = !isDark ? '2px solid #7a1f3d' : '1.5px solid #393147';
    btnLight.style.background = !isDark ? '#fdf2f5' : '#241f30';
    btnLight.style.color = !isDark ? '#7a1f3d' : '#cbc2cc';
    btnLight.style.fontWeight = !isDark ? '800' : '700';
  }
  if (btnDark) {
    btnDark.style.border = isDark ? '2px solid #f48fb1' : '1.5px solid #e5e7eb';
    btnDark.style.background = isDark ? '#2c1e3b' : '#f9fafb';
    btnDark.style.color = isDark ? '#ffffff' : '#374151';
    btnDark.style.fontWeight = isDark ? '800' : '700';
  }
};

function renderPrivacyView() {
  // Update UI toggles
  const user = window.stealthStore.getUser();
  const toggleBloomAI = document.getElementById('settingToggleBloomAI');
  if (toggleBloomAI) {
    toggleBloomAI.checked = user.aiIncludeBloom || false;
  }
  window.syncThemeButtonsUI();
}

/**
 * 3-Minute Pitch Script Drawer / Modal
 */
function setupPresentationScriptModal() {
  const openBtn = document.getElementById('openPitchScriptBtn');
  const modal = document.getElementById('pitchScriptModal');
  const closeBtn = document.getElementById('closePitchScriptModalBtn');

  if (openBtn && modal) {
    openBtn.addEventListener('click', () => modal.classList.remove('hidden'));
  }
  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
  }
}

/**
 * Desktop Device Frame Switcher (Mobile simulator vs Responsive edge-to-edge)
 */
function setupDeviceFrameToggle() {
  const toggleBtn = document.getElementById('toggleDeviceFrameBtn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      document.body.classList.toggle('fullscreen-mode');
      const isFull = document.body.classList.contains('fullscreen-mode');
      toggleBtn.innerHTML = isFull ? '📱 Mobile Frame' : '🖥️ Expanded View';
    });
  }
}

/**
 * Data Export & Portability (DPDP Act 2023)
 */
window.strealthExportAllData = function() {
  const exportPayload = {
    exportedAt: new Date().toISOString(),
    application: 'STREALTh',
    version: '2.0.0',
    dataProtectionStandard: 'DPDPA 2023 / ABDM Fast Healthcare Interoperability',
    user: (window.stealthStore && window.stealthStore.getUser) ? window.stealthStore.getUser() : { name: 'Member' },
    storage: {}
  };

  const keys = [
    'strealth_health_logs',
    'strealth_food_logs',
    'strealth_bmi_history',
    'strealth_mindcare_logs',
    'strealth_breathing_sessions',
    'strealth_family_circle',
    'strealth_family_reminders',
    'strealth_ai_conversations',
    'strealth_user_goals',
    'strealth_badges',
    'stealth_user',
    'stealth_checkins',
    'stealth_bloom_logs',
    'stealth_pcos_notes',
    'stealth_feed_posts',
    'stealth_settings'
  ];

  keys.forEach(k => {
    try {
      const val = localStorage.getItem(k);
      if (val) exportPayload.storage[k] = JSON.parse(val);
    } catch {
      exportPayload.storage[k] = localStorage.getItem(k);
    }
  });

  const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `strealth_health_export_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  alert('All personal health data successfully exported as JSON.');
};

/**
 * Complete Data Purge & Reset (Right to Erasure)
 */
window.strealthPurgeAllData = function() {
  if (confirm('Are you sure you want to permanently erase all on-device health records? This action complies with DPDPA 2023 right to erasure and cannot be undone.')) {
    const keys = [
      'strealth_health_logs',
      'strealth_food_logs',
      'strealth_bmi_history',
      'strealth_mindcare_logs',
      'strealth_breathing_sessions',
      'strealth_family_circle',
      'strealth_family_reminders',
      'strealth_ai_conversations',
      'strealth_user_goals',
      'strealth_badges',
      'stealth_checkins',
      'stealth_bloom_logs',
      'stealth_pcos_notes'
    ];
    keys.forEach(k => localStorage.removeItem(k));
    alert('All records permanently erased. Reloading application...');
    window.location.reload();
  }
};

/**
 * Bloom Sub-Section Smooth Scroller
 */
window.scrollToBloomSection = function(sec) {
  const el = document.getElementById(`bloom-sec-${sec}`);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    el.classList.add('ring-2', 'ring-burgundy');
    setTimeout(() => el.classList.remove('ring-2', 'ring-burgundy'), 1500);
  }
};

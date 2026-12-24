/**
 * Strealth - Social Wellness App
 * Whisper Camera & Advanced Snapchat-Grade Streaks Engine
 * Live WebRTC Camera + AR Lenses + Multi-Friend Snap Send + Snap Score + Hourglass + Streak Freeze + Replay + Screenshot Alert
 * HEXWARTZ 2026, Healthcare Track
 */

class WhisperCameraEngine {
  constructor() {
    this.stream = null;
    this.capturedImage = null;
    this.currentFacingMode = 'user';
    this.currentFilter = 'normal';
    this.currentLens = 'none';
    this.activePresetIdx = 0;
    this.slidePresets = [
      { id: 'normal',  icon: '<svg width="18" height="18" fill="none" stroke="#fff" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" stroke-width="2"/><path stroke-width="2" d="M3 9a2 2 0 012-2h2l1.5-2h7L17 7h2a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/></svg>', label: 'Normal',  filter: 'normal',  lens: 'none',    bg: 'linear-gradient(135deg,#374151,#111827)' },
      { id: 'streak',  icon: '<svg width="18" height="18" fill="none" stroke="#fff" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.1" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"/></svg>', label: 'Streak',  filter: 'warm',    lens: 'streak',  bg: 'linear-gradient(135deg,#f97316,#ea580c)' },
      { id: 'aqua',    icon: '<svg width="18" height="18" fill="none" stroke="#fff" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.1" d="M12 3s6 6.5 6 11a6 6 0 11-12 0c0-4.5 6-11 6-11z"/></svg>', label: 'Aqua',    filter: 'cool',    lens: 'water',   bg: 'linear-gradient(135deg,#06b6d4,#0284c7)' },
      { id: 'golden',  icon: '<svg width="18" height="18" fill="none" stroke="#fff" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" stroke-width="2"/><path stroke-linecap="round" stroke-width="2" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"/></svg>', label: 'Golden',  filter: 'warm',    lens: 'golden',  bg: 'linear-gradient(135deg,#fbbf24,#d97706)' },
      { id: 'bloom',   icon: '<svg width="18" height="18" fill="none" stroke="#fff" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>', label: 'Bloom',   filter: 'glow',    lens: 'bloom',   bg: 'linear-gradient(135deg,#f472b6,#db2777)' },
      { id: 'vintage', icon: '<svg width="18" height="18" fill="none" stroke="#fff" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" stroke-width="2"/><path stroke-width="2" d="M7 5v14M17 5v14M3 10h4M3 14h4M17 10h4M17 14h4"/></svg>', label: 'Retro',   filter: 'vintage', lens: 'vintage', bg: 'linear-gradient(135deg,#a16207,#451a03)' },
      { id: 'aura',    icon: '<svg width="18" height="18" fill="none" stroke="#fff" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"/></svg>', label: 'Aura',    filter: 'glow',    lens: 'glow',    bg: 'linear-gradient(135deg,#a855f7,#7e22ce)' }
    ];
    this.swipeBound = false;
    this.currentSticker = 'twin';
    this.disappearTimerDuration = 6; // seconds (1 = 1-View)
    this.activeFriendChat = 'maya_sharma';
    this.activeViewingTimer = null;
    this.selectedRecipients = new Set(['maya_sharma']);
    this.lastViewedFriendSnap = {}; // tracks 1x daily replay per friend

    this.initStorage();
  }

  getActiveUserName() {
    try {
      if (window.stealthStore && typeof window.stealthStore.getUser === 'function') {
        const u = window.stealthStore.getUser();
        if (u && u.displayName) return u.displayName;
      }
      const raw = localStorage.getItem('stealth_user');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.displayName) return parsed.displayName;
      }
    } catch (e) {}
    return 'You';
  }

  getSnapScore() {
    const val = parseInt(localStorage.getItem('whisper_snap_score') || '1420', 10);
    return isNaN(val) ? 1420 : val;
  }

  addSnapScore(points) {
    const next = this.getSnapScore() + points;
    localStorage.setItem('whisper_snap_score', String(next));
    const badge = document.getElementById('whisperSnapScoreBadge');
    if (badge) badge.textContent = next.toLocaleString();
    return next;
  }

  getFreezesLeft() {
    const raw = localStorage.getItem('whisper_freezes_left');
    if (raw === null) {
      localStorage.setItem('whisper_freezes_left', '1');
      return 1;
    }
    return Math.max(0, parseInt(raw, 10) || 0);
  }

  initStorage() {
    let threads = null;
    try {
      threads = JSON.parse(localStorage.getItem('whisper_threads'));
    } catch (e) {
      threads = null;
    }

    const activeUser = this.getActiveUserName();

    if (!threads || !threads.maya_sharma || threads.maya_sharma.streak === undefined) {
      const initialThreads = {
        "maya_sharma": {
          id: "maya_sharma",
          name: "Maya Sharma",
          handle: "@maya_sharma",
          avatar: "M",
          statusColor: "#d9778a",
          hasUnviewedSnap: true,
          streak: 6,
          hoursLeft: 14,
          frozen: false,
          streakStatus: "active",
          lastSnapDate: new Date().toISOString().slice(0, 10),
          snap: {
            id: "snap_maya_1",
            author: "Maya Sharma",
            timeAgo: "12m ago",
            duration: 6,
            caption: "Morning walk & sunshine check-in! ☀️💧",
            sticker: "💧 Hydration",
            filter: "warm",
            imagePlaceholder: "hydration"
          },
          messages: [
            { id: "m1", sender: "maya", text: `Hey ${activeUser}! Don't break our 6-day streak today 🔥`, time: "15m ago", isDisappearing: false },
            { id: "m2", sender: activeUser, text: "Sent snap (6s) · 🔥 Streak synced!", time: "14m ago", isSnap: true, snapState: "opened", isDisappearing: true }
          ]
        },
        "priya_p": {
          id: "priya_p",
          name: "Priya Patel",
          handle: "@priya_p",
          avatar: "P",
          statusColor: "#7a1f3d",
          hasUnviewedSnap: true,
          streak: 7,
          hoursLeft: 21,
          frozen: false,
          streakStatus: "active",
          lastSnapDate: new Date().toISOString().slice(0, 10),
          snap: {
            id: "snap_priya_1",
            author: "Priya Patel",
            timeAgo: "35m ago",
            duration: 7,
            caption: "Post-lecture deep breath reset 🧘‍♀️✨",
            sticker: "🧘‍♀️ Calm Zen",
            filter: "vintage",
            imagePlaceholder: "yoga"
          },
          messages: [
            { id: "p1", sender: "priya", text: "7-day bestie streak unlocked! ❤️ Keep going!", time: "40m ago", isDisappearing: false }
          ]
        },
        "rohan_v": {
          id: "rohan_v",
          name: "Rohan Verma",
          handle: "@rohan_v",
          avatar: "R",
          statusColor: "#e8b030",
          hasUnviewedSnap: false,
          streak: 4,
          hoursLeft: 3, // Triggers Snapchat-style Hourglass warning ⌛
          frozen: false,
          streakStatus: "expiring_soon",
          lastSnapDate: new Date().toISOString().slice(0, 10),
          snap: null,
          messages: [
            { id: "r1", sender: "rohan", text: "Morning run done! Snap back fast before our hourglass runs out ⌛", time: "2h ago", isDisappearing: true, opened: true }
          ]
        }
      };
      localStorage.setItem('whisper_threads', JSON.stringify(initialThreads));
    }
  }

  getThreads() {
    return JSON.parse(localStorage.getItem('whisper_threads')) || {};
  }

  saveThreads(threads) {
    localStorage.setItem('whisper_threads', JSON.stringify(threads));
    this.syncUnreadCounters();
  }

  getFriendTierEmoji(streak) {
    if (streak >= 10) return { emoji: '👑', label: 'BFF Streak' };
    if (streak >= 6) return { emoji: '❤️', label: 'Besties' };
    if (streak >= 3) return { emoji: '💛', label: 'Super Pals' };
    return { emoji: '✨', label: 'New Streak' };
  }

  /**
   * Syncs unviewed Whisper snap counts & active tab highlights inside Whisper
   */
  syncUnreadCounters() {
    const threads = this.getThreads();
    const unreadCount = Object.values(threads).filter(t => t && t.hasUnviewedSnap).length;

    const camSnapsLabel = document.getElementById('whisperCamSnapsLabel');
    if (camSnapsLabel) {
      camSnapsLabel.textContent = unreadCount > 0 ? `Snaps (${unreadCount})` : 'Streaks';
    }
    const camSnapsDot = document.getElementById('whisperCamSnapsDot');
    if (camSnapsDot) camSnapsDot.classList.toggle('hidden', unreadCount === 0);

    const gatherUnreadBadge = document.getElementById('gatherInboxUnreadBadge');
    if (gatherUnreadBadge) gatherUnreadBadge.classList.add('hidden');

    const scoreEl = document.getElementById('whisperSnapScoreBadge');
    if (scoreEl) scoreEl.textContent = this.getSnapScore().toLocaleString();
  }

  updateTopTabs(activeTab) {
    const camBtn = document.getElementById('whisperTabCameraBtn');
    const anonBtn = document.getElementById('whisperTabAnonBtn');
    if (!camBtn || !anonBtn) return;

    if (activeTab === 'camera') {
      camBtn.className = 'px-2.5 py-1 rounded-xl font-bold bg-white text-burgundy shadow-xs transition-all whitespace-nowrap';
      anonBtn.className = 'px-2.5 py-1 rounded-xl font-semibold text-gray-600 hover:text-gray-900 transition-all flex items-center space-x-1 whitespace-nowrap';
    } else {
      camBtn.className = 'px-2.5 py-1 rounded-xl font-semibold text-gray-600 hover:text-gray-900 transition-all whitespace-nowrap';
      anonBtn.className = 'px-2.5 py-1 rounded-xl font-bold bg-white text-burgundy shadow-xs transition-all flex items-center space-x-1 whitespace-nowrap';
    }
  }

  /**
   * Start Live Camera Stream
   */
  async startCamera() {
    const video = document.getElementById('whisperVideoElement');
    const fallback = document.getElementById('whisperCameraFallback');
    const liveBadge = document.getElementById('whisperLiveStatusBadge');
    if (!video) return;

    this.syncUnreadCounters();
    this.renderSlideLensCarousel();
    this.bindViewfinderSwipe();
    this.renderCameraLensOverlay();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.enableFallbackMode(video, fallback, liveBadge, 'Camera API unavailable on this browser context');
      return;
    }

    try {
      if (this.stream) this.stopCamera();

      if (liveBadge) {
        liveBadge.innerHTML = '<span class="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span><span>Starting Camera...</span>';
      }

      try {
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: this.currentFacingMode },
          audio: false
        });
      } catch (constraintErr) {
        this.stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }

      video.srcObject = this.stream;
      video.classList.remove('hidden');
      video.style.transform = this.currentFacingMode === 'user' ? 'scaleX(-1)' : 'none';
      this.applyVideoFilterClass(video);

      await video.play().catch(() => {});
      if (fallback) fallback.classList.add('hidden');

      if (liveBadge) {
        liveBadge.innerHTML = '<span class="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span><span>LIVE CAM · Ephemeral</span>';
      }
    } catch (err) {
      console.warn('Camera permission denied or unavailable:', err);
      this.enableFallbackMode(video, fallback, liveBadge, 'Allow camera or upload a photo below');
    }
  }

  enableFallbackMode(video, fallback, liveBadge, reasonText) {
    if (video) video.classList.add('hidden');
    if (fallback) fallback.classList.remove('hidden');
    if (liveBadge) liveBadge.innerHTML = '<span>🔒</span><span>Ephemeral Viewfinder</span>';
    this.renderFallbackSimulatedView(reasonText);
  }

  stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    const video = document.getElementById('whisperVideoElement');
    if (video) video.srcObject = null;
  }

  flipCamera() {
    this.currentFacingMode = this.currentFacingMode === 'user' ? 'environment' : 'user';
    this.startCamera();
  }

  renderSlideLensCarousel() {
    const track = document.getElementById('whisperSlideLensTrack');
    if (!track) return;

    track.innerHTML = this.slidePresets.map((p, idx) => {
      const isActive = idx === this.activePresetIdx;
      return `
        <button type="button" data-preset-idx="${idx}" onclick="window.whisperCameraEngine.selectSlidePreset(${idx})"
          style="scroll-snap-align:center;flex-shrink:0;display:flex;flex-direction:column;align-items:center;gap:3px;background:none;border:none;cursor:pointer;padding:2px;transition:transform 0.2s ease;transform:${isActive ? 'scale(1.12)' : 'scale(0.9)'};opacity:${isActive ? '1' : '0.78'}">
          <div style="width:${isActive ? '46px' : '38px'};height:${isActive ? '46px' : '38px'};border-radius:50%;background:${p.bg};display:flex;align-items:center;justify-content:center;font-size:${isActive ? '20px' : '16px'};border:${isActive ? '3px solid #FFD447' : '2px solid rgba(255,255,255,0.65)'};box-shadow:${isActive ? '0 0 16px rgba(255,212,71,0.75)' : '0 2px 8px rgba(0,0,0,0.45)'}">
            ${p.icon}
          </div>
          <span style="font-size:9px;font-weight:${isActive ? '800' : '600'};color:${isActive ? '#FFD447' : '#ffffff'};text-shadow:0 1px 4px rgba(0,0,0,0.9)">${p.label}</span>
        </button>
      `;
    }).join('');

    const activeBtn = track.querySelector(`[data-preset-idx="${this.activePresetIdx}"]`);
    if (activeBtn && activeBtn.scrollIntoView) {
      activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }

  selectSlidePreset(idx, showHud = true) {
    if (idx < 0) idx = this.slidePresets.length - 1;
    if (idx >= this.slidePresets.length) idx = 0;
    this.activePresetIdx = idx;
    const p = this.slidePresets[idx];
    this.currentFilter = p.filter;
    this.currentLens = p.lens;

    const video = document.getElementById('whisperVideoElement');
    if (video) this.applyVideoFilterClass(video);
    this.renderCameraLensOverlay();
    this.renderSlideLensCarousel();

    if (showHud) {
      const hud = document.getElementById('whisperFilterHud');
      const hudText = document.getElementById('whisperFilterHudText');
      if (hud && hudText) {
        hudText.textContent = `${p.icon} ${p.label}`;
        hud.classList.remove('hidden');
        clearTimeout(this._hudTimer);
        this._hudTimer = setTimeout(() => hud.classList.add('hidden'), 1100);
      }
    }
  }

  slideLens(delta) {
    this.selectSlidePreset(this.activePresetIdx + delta, true);
  }

  bindViewfinderSwipe() {
    if (this.swipeBound) return;
    const frame = document.getElementById('whisperViewfinderFrame');
    if (!frame) return;
    this.swipeBound = true;

    let startX = null;
    frame.addEventListener('touchstart', (e) => {
      if (e.target.closest('button')) return;
      startX = e.touches[0].clientX;
    }, { passive: true });
    frame.addEventListener('touchend', (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) this.slideLens(dx < 0 ? 1 : -1);
    }, { passive: true });

    frame.addEventListener('mousedown', (e) => {
      if (e.target.closest('button')) return;
      startX = e.clientX;
    });
    frame.addEventListener('mouseup', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 45) this.slideLens(dx < 0 ? 1 : -1);
    });
  }

  setFilter(filterName) {
    this.currentFilter = filterName;
    const video = document.getElementById('whisperVideoElement');
    if (video) this.applyVideoFilterClass(video);
  }

  setLens(lensName) {
    this.currentLens = lensName;
    this.renderCameraLensOverlay();
  }

  renderCameraLensOverlay() {
    const el = document.getElementById('whisperCameraLensOverlay');
    if (!el) return;
    if (this.currentLens === 'streak') {
      el.innerHTML = `
        <div style="width:100%;height:100%;border:4px solid rgba(251,146,60,0.75);border-radius:22px;display:flex;flex-direction:column;justify-content:space-between;padding:16px;pointer-events:none">
          <div style="margin-top:38px;align-self:center;background:linear-gradient(90deg,#f97316,#f59e0b);color:#fff;padding:4px 14px;border-radius:999px;font-size:11px;font-weight:900;box-shadow:0 4px 12px rgba(0,0,0,0.35)">
            🔥 STREAK CHECK-IN
          </div>
        </div>
      `;
    } else if (this.currentLens === 'water') {
      el.innerHTML = `
        <div style="width:100%;height:100%;border:4px solid rgba(34,211,238,0.65);border-radius:22px;display:flex;flex-direction:column;justify-content:space-between;padding:16px;pointer-events:none">
          <div style="margin-top:38px;align-self:center;background:rgba(6,182,212,0.88);color:#fff;padding:4px 14px;border-radius:999px;font-size:11px;font-weight:900;box-shadow:0 4px 12px rgba(0,0,0,0.35)">
            💧 HYDRATION SNAP
          </div>
        </div>
      `;
    } else if (this.currentLens === 'golden') {
      el.innerHTML = `
        <div style="width:100%;height:100%;background:radial-gradient(circle at top right,rgba(251,191,36,0.22),transparent 60%);border-radius:22px;display:flex;flex-direction:column;padding:16px;pointer-events:none">
          <div style="margin-top:38px;align-self:center;background:rgba(245,158,11,0.88);color:#fff;padding:4px 14px;border-radius:999px;font-size:11px;font-weight:900">
            ☀️ GOLDEN HOUR
          </div>
        </div>
      `;
    } else if (this.currentLens === 'bloom') {
      el.innerHTML = `
        <div style="width:100%;height:100%;background:radial-gradient(circle at bottom left,rgba(244,114,182,0.24),transparent 65%);border:3px solid rgba(244,114,182,0.55);border-radius:22px;display:flex;flex-direction:column;padding:16px;pointer-events:none">
          <div style="margin-top:38px;align-self:center;background:rgba(219,39,119,0.85);color:#fff;padding:4px 14px;border-radius:999px;font-size:11px;font-weight:900">
            🌸 BLOOM SELF-CARE
          </div>
        </div>
      `;
    } else if (this.currentLens === 'vintage') {
      el.innerHTML = `
        <div style="width:100%;height:100%;box-shadow:inset 0 0 70px rgba(0,0,0,0.65);border-radius:22px;display:flex;flex-direction:column;padding:16px;pointer-events:none">
          <div style="margin-top:38px;align-self:center;background:rgba(28,25,23,0.78);color:#fcd34d;padding:4px 14px;border-radius:999px;font-size:11px;font-weight:800;border:1px solid rgba(252,211,77,0.4)">
            🎞️ RETRO FILM
          </div>
        </div>
      `;
    } else if (this.currentLens === 'glow') {
      el.innerHTML = `
        <div style="width:100%;height:100%;background:linear-gradient(135deg,rgba(244,63,94,0.16),transparent,rgba(251,191,36,0.2));border-radius:22px;display:flex;flex-direction:column;padding:16px;pointer-events:none">
          <div style="margin-top:38px;align-self:center;background:rgba(255,255,255,0.25);backdrop-filter:blur(6px);color:#fff;padding:4px 14px;border-radius:999px;font-size:11px;font-weight:900">
            ✨ GOOD VIBES ONLY
          </div>
        </div>
      `;
    } else {
      el.innerHTML = '';
    }
  }

  applyVideoFilterClass(el) {
    if (!el) return;
    el.classList.remove('filter-warm', 'filter-cool', 'filter-vintage', 'filter-glow');
    if (this.currentFilter && this.currentFilter !== 'normal') {
      el.classList.add(`filter-${this.currentFilter}`);
    }
  }

  triggerFilePhotoCapture() {
    const fileInput = document.getElementById('whisperPhotoUploadInput');
    if (fileInput) {
      fileInput.value = '';
      fileInput.click();
    }
  }

  handleFilePhotoSelected(event) {
    const file = event && event.target && event.target.files ? event.target.files[0] : null;
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      this.capturedImage = e.target.result;
      this.openSnapEditor();
    };
    reader.readAsDataURL(file);
  }

  renderFallbackSimulatedView(reasonText) {
    const container = document.getElementById('whisperSimulatedView');
    if (!container) return;

    container.innerHTML = `
      <div class="w-full h-full relative overflow-hidden flex flex-col justify-center items-center p-6 bg-gradient-to-b from-[#2b2d42] via-[#1d3557] to-[#0f172a] text-white text-center">
        <div class="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(232,176,48,0.22),transparent_60%)] animate-pulse pointer-events-none"></div>

        <div class="relative z-10 space-y-3 max-w-[260px] mb-12">
          <div class="w-16 h-16 mx-auto rounded-full bg-white/10 backdrop-blur-md border border-white/25 flex items-center justify-center text-3xl shadow-xl">
            📸
          </div>
          <h3 class="font-heading font-extrabold text-base text-white">Camera Preview Off</h3>
          <p class="text-[11px] text-white/75 leading-relaxed">
            ${reasonText || 'Grant camera access to take a live snap, or upload a real photo.'}
          </p>

          <div class="flex flex-col gap-2 pt-1">
            <button type="button" onclick="window.whisperCameraEngine.startCamera()"
              class="w-full py-2 px-3 rounded-xl bg-white text-gray-900 font-bold text-xs shadow-md hover:bg-gray-100 transition-all flex items-center justify-center gap-1.5">
              <span>🎥</span>
              <span>Enable Live Camera</span>
            </button>
            <button type="button" onclick="window.whisperCameraEngine.triggerFilePhotoCapture()"
              class="w-full py-2 px-3 rounded-xl bg-burgundy text-white font-bold text-xs border border-white/20 shadow-md hover:opacity-95 transition-all flex items-center justify-center gap-1.5">
              <span>🖼️</span>
              <span>Take / Upload Real Photo</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  capturePhoto() {
    const video = document.getElementById('whisperVideoElement');
    const canvas = document.getElementById('whisperCaptureCanvas');
    const shutterFlash = document.getElementById('whisperShutterFlash');

    if (shutterFlash) {
      shutterFlash.classList.remove('opacity-0');
      shutterFlash.classList.add('opacity-100');
      setTimeout(() => {
        shutterFlash.classList.remove('opacity-100');
        shutterFlash.classList.add('opacity-0');
      }, 150);
    }

    if (this.stream && video && canvas && video.videoWidth > 0) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.save();
      if (this.currentFacingMode === 'user') {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      ctx.restore();
      this.capturedImage = canvas.toDataURL('image/jpeg', 0.85);
    } else {
      this.capturedImage = "SIMULATED_SNAP";
    }

    this.openSnapEditor();
  }

  openSnapEditor() {
    this.stopCamera();
    const camView = document.getElementById('whisperCameraView');
    const anonView = document.getElementById('whisperAnonView');
    const editorView = document.getElementById('whisperEditorView');
    if (camView) camView.classList.add('hidden');
    if (anonView) anonView.classList.add('hidden');
    if (editorView) editorView.classList.remove('hidden');
    this.updateTopTabs('camera');

    const captionInput = document.getElementById('whisperCaptionInput');
    if (captionInput) captionInput.value = '';

    const timerText = this.disappearTimerDuration === 1 ? '👁️ 1-View' : `⏱️ ${this.disappearTimerDuration}s Disappear`;
    const previewContainer = document.getElementById('whisperPreviewCanvasContainer');
    const lensTag = this.currentLens !== 'none'
      ? `<span class="bg-amber-400 text-gray-950 text-[10px] font-black px-2 py-0.5 rounded-full">⚡ ${this.currentLens.toUpperCase()} LENS</span>`
      : '';

    if (previewContainer) {
      if (this.capturedImage === "SIMULATED_SNAP") {
        previewContainer.innerHTML = `
          <div class="w-full h-full relative flex flex-col justify-between p-5 bg-gradient-to-tr from-[#3a0ca3] via-[#7209b7] to-[#f72585] text-white rounded-3xl overflow-hidden shadow-inner filter-${this.currentFilter}">
            <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,214,71,0.3),transparent_70%)]"></div>
            
            <div class="relative z-10 flex justify-between items-center text-xs gap-1">
              <div class="flex items-center gap-1.5">
                <span class="bg-black/30 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20 font-bold">
                  ⚡ Ephemeral Snap
                </span>
                ${lensTag}
              </div>
              <span id="editorTimerBadge" class="bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] font-bold">
                ${timerText}
              </span>
            </div>

            <div class="relative z-10 text-center my-auto space-y-3">
              <div id="editorTwinStickerSlot" class="mx-auto flex justify-center"></div>
              <div id="editorCaptionOverlay" class="bg-black/50 backdrop-blur-sm px-4 py-2 rounded-2xl inline-block max-w-[280px] text-xs font-semibold shadow-md">
                Healthy vibes with Strealth ✨
              </div>
            </div>

            <div class="relative z-10 flex items-center justify-between text-[11px] text-white/80">
              <span>🔒 Disappears after viewing</span>
              <span>Strealth Whisper</span>
            </div>
          </div>
        `;
      } else {
        previewContainer.innerHTML = `
          <div class="w-full h-full relative rounded-3xl overflow-hidden shadow-inner flex flex-col justify-between p-5 text-white">
            <img src="${this.capturedImage}" class="absolute inset-0 w-full h-full object-cover filter-${this.currentFilter}">
            <div class="absolute inset-0 bg-black/20"></div>

            <div class="relative z-10 flex justify-between items-center text-xs gap-1">
              <div class="flex items-center gap-1.5">
                <span class="bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20 font-bold">
                  ⚡ Ephemeral Snap
                </span>
                ${lensTag}
              </div>
              <span id="editorTimerBadge" class="bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] font-bold">
                ${timerText}
              </span>
            </div>

            <div class="relative z-10 text-center my-auto space-y-2">
              <div id="editorTwinStickerSlot" class="mx-auto flex justify-center"></div>
              <div id="editorCaptionOverlay" class="bg-black/60 backdrop-blur-sm px-4 py-2 rounded-2xl inline-block max-w-[280px] text-xs font-semibold shadow-md">
                Healthy vibes with Strealth ✨
              </div>
            </div>

            <div class="relative z-10 flex items-center justify-between text-[11px] text-white/80">
              <span>🔒 Disappears after viewing</span>
              <span>Strealth Whisper</span>
            </div>
          </div>
        `;
      }

      this.updateEditorSticker();
      this.syncEditorButtonsUI();
      this.renderMultiRecipientSelector();
    }
  }

  syncEditorButtonsUI() {
    document.querySelectorAll('.whisper-sticker-btn').forEach(btn => {
      const active = btn.getAttribute('data-sticker') === this.currentSticker;
      btn.className = active
        ? 'whisper-sticker-btn px-3 py-1.5 rounded-xl border border-burgundy bg-burgundy/10 text-burgundy text-xs font-bold transition-all'
        : 'whisper-sticker-btn px-3 py-1.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-bold text-gray-800 hover:border-burgundy transition-all';
    });

    document.querySelectorAll('.whisper-timer-btn').forEach(btn => {
      const active = parseInt(btn.getAttribute('data-sec'), 10) === this.disappearTimerDuration;
      btn.className = active
        ? 'whisper-timer-btn flex-1 py-1.5 rounded-xl border border-burgundy bg-burgundy/5 text-burgundy font-bold transition-all'
        : 'whisper-timer-btn flex-1 py-1.5 rounded-xl border border-gray-200 text-gray-700 hover:border-gray-400 transition-all';
    });
  }

  updateEditorSticker() {
    const slot = document.getElementById('editorTwinStickerSlot');
    if (!slot) return;

    if (this.currentSticker === 'twin' && window.healthTwinRenderer) {
      slot.innerHTML = window.healthTwinRenderer.generateSVG(3, 'happy', { size: 100, animated: true });
    } else if (this.currentSticker === 'water') {
      slot.innerHTML = `
        <div class="px-4 py-2 rounded-2xl bg-cyan-600/85 backdrop-blur-sm text-white font-heading font-extrabold text-xs shadow-lg border-2 border-white flex items-center space-x-1.5">
          <span>💧</span>
          <span>HYDRATION GOAL</span>
        </div>
      `;
    } else if (this.currentSticker === 'streak') {
      slot.innerHTML = `
        <div class="px-4 py-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-heading font-extrabold text-sm shadow-xl border-2 border-white flex items-center space-x-1.5">
          <span>🔥</span>
          <span>STREAK ON FIRE</span>
        </div>
      `;
    } else {
      slot.innerHTML = `
        <div class="w-18 h-18 rounded-full bg-purple-500/80 backdrop-blur-sm flex items-center justify-center text-4xl shadow-lg border-2 border-white">
          🧘‍♀️
        </div>
      `;
    }
  }

  setSticker(type) {
    this.currentSticker = type;
    this.updateEditorSticker();
    this.syncEditorButtonsUI();
  }

  /**
   * Snapchat-style Multi-Friend "Send To..." Checkboxes
   */
  renderMultiRecipientSelector() {
    const container = document.getElementById('whisperRecipientMultiList');
    if (!container) return;

    const threads = this.getThreads();
    const keys = Object.keys(threads);

    // Ensure at least 1 valid recipient is selected
    const validSelected = [...this.selectedRecipients].filter(id => threads[id]);
    if (validSelected.length === 0 && keys.length > 0) {
      this.selectedRecipients = new Set([keys[0]]);
    } else {
      this.selectedRecipients = new Set(validSelected);
    }

    container.innerHTML = keys.map(k => {
      const t = threads[k];
      const checked = this.selectedRecipients.has(t.id);
      const isUrgent = (t.hoursLeft || 16) <= 5;
      const tier = this.getFriendTierEmoji(t.streak || 1);

      return `
        <button type="button" onclick="window.whisperCameraEngine.toggleRecipient('${t.id}')"
          class="w-full p-2.5 rounded-2xl border flex items-center justify-between transition-all text-left ${
            checked ? 'bg-burgundy/5 border-burgundy shadow-2xs' : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
          }">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-8 h-8 rounded-full text-white font-extrabold text-xs flex items-center justify-center flex-shrink-0" style="background:${t.statusColor}">
              ${t.avatar}
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-1">
                <span class="text-xs font-bold text-gray-900 truncate">${t.name}</span>
                <span class="text-xs">${tier.emoji}</span>
                ${isUrgent ? '<span class="text-[9px] bg-red-100 text-red-700 font-black px-1.5 py-0.5 rounded-full animate-pulse">⌛ Urgent</span>' : ''}
              </div>
              <span class="text-[10px] text-orange-600 font-bold">🔥 ${t.streak || 1} day streak · ⏳ ${t.hoursLeft || 16}h left</span>
            </div>
          </div>
          <div class="w-5 h-5 rounded-full flex items-center justify-center text-xs font-black border ${
            checked ? 'bg-burgundy text-white border-burgundy' : 'bg-white text-transparent border-gray-300'
          }">
            ✓
          </div>
        </button>
      `;
    }).join('');
  }

  toggleRecipient(friendId) {
    if (this.selectedRecipients.has(friendId)) {
      if (this.selectedRecipients.size > 1) {
        this.selectedRecipients.delete(friendId);
      }
    } else {
      this.selectedRecipients.add(friendId);
    }
    this.renderMultiRecipientSelector();
  }

  selectAllRecipients() {
    const threads = this.getThreads();
    this.selectedRecipients = new Set(Object.keys(threads));
    this.renderMultiRecipientSelector();
  }

  startSnapWith(friendId) {
    this.selectedRecipients = new Set([friendId]);
    this.showCameraView();
  }

  setDisappearTimer(sec) {
    this.disappearTimerDuration = sec;
    const badge = document.getElementById('editorTimerBadge');
    if (badge) {
      badge.textContent = sec === 1 ? '👁️ 1-View' : `⏱️ ${sec}s Disappear`;
    }
    this.syncEditorButtonsUI();
  }

  updateCaption(text) {
    const overlay = document.getElementById('editorCaptionOverlay');
    if (overlay) overlay.textContent = text || "Healthy vibes with Strealth ✨";
  }

  /**
   * Send Snap to ALL Selected Friends Simultaneously (+5 Snap Score each, boosts Streaks!)
   */
  sendSnap() {
    const captionInput = document.getElementById('whisperCaptionInput');
    const caption = captionInput && captionInput.value.trim() ? captionInput.value.trim() : "Healthy vibes with Strealth ✨";
    const activeUser = this.getActiveUserName();

    const threads = this.getThreads();
    const targetIds = [...this.selectedRecipients].filter(id => threads[id]);
    if (targetIds.length === 0 && Object.keys(threads).length > 0) {
      targetIds.push(Object.keys(threads)[0]);
    }

    const boostedFriends = [];
    const timerLabel = this.disappearTimerDuration === 1 ? '1-View' : `${this.disappearTimerDuration}s`;
    const savedImg = (this.capturedImage && this.capturedImage !== 'SIMULATED_SNAP') ? this.capturedImage : null;

    targetIds.forEach(fid => {
      const recipient = threads[fid];
      if (!recipient) return;
      recipient.hasUnviewedSnap = false;
      recipient.frozen = false;
      const prevStreak = recipient.streak || 0;
      recipient.streak = prevStreak + 1;
      recipient.hoursLeft = 24;
      recipient.streakStatus = 'active';
      recipient.lastSnapDate = new Date().toISOString().slice(0, 10);

      recipient.messages.push({
        id: `snap_sent_${Date.now()}_${fid}`,
        sender: activeUser,
        text: `🔺 Sent Snap (${timerLabel}) · "${caption}" · 🔥 Streak ${recipient.streak}!`,
        isSnap: true,
        snapState: 'delivered',
        snapImage: savedImg,
        duration: this.disappearTimerDuration,
        caption: caption,
        time: "Just now",
        isDisappearing: true
      });
      boostedFriends.push({ name: recipient.name, newStreak: recipient.streak });
    });

    this.saveThreads(threads);
    const pointsAdded = targetIds.length * 5;
    const newScore = this.addSnapScore(pointsAdded);

    if (boostedFriends.length > 0) {
      this.triggerStreakCelebration(boostedFriends, pointsAdded, newScore);
    } else {
      this.showWhisperToast("Ephemeral snap delivered on Whisper! 💨");
    }

    this.showCameraView();
    if (window.gatherSocialEngine && typeof window.gatherSocialEngine.renderInboxPanel === 'function') {
      window.gatherSocialEngine.renderInboxPanel();
    }
  }

  /**
   * Snapchat-style Streak Level-Up Celebration Modal (Supports Multi-Friend Boost!)
   */
  triggerStreakCelebration(boostedFriends, pointsAdded, newScore) {
    const existing = document.getElementById('snapStreakModal');
    if (existing) existing.remove();

    const main = boostedFriends[0];
    const extraCount = boostedFriends.length - 1;
    const labelText = extraCount > 0
      ? `<strong>${main.name}</strong> + ${extraCount} other friend${extraCount > 1 ? 's' : ''}`
      : `<strong>${main.name}</strong>`;

    const modal = document.createElement('div');
    modal.id = 'snapStreakModal';
    modal.className = 'fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200';
    modal.innerHTML = `
      <div class="bg-gradient-to-b from-[#1c1917] via-[#292524] to-[#0c0a09] text-white p-6 rounded-3xl max-w-xs w-full text-center border-2 border-orange-500/50 shadow-2xl relative overflow-hidden">
        <div class="relative z-10 space-y-3">
          <div class="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-tr from-amber-500 to-orange-500 text-5xl shadow-lg border-4 border-amber-300 animate-bounce mx-auto">
            🔥
          </div>

          <div>
            <span class="inline-block px-3 py-1 bg-orange-500/20 text-amber-300 text-[11px] font-black uppercase tracking-wider rounded-full border border-orange-500/40">
              ⚡ SNAP STREAK BOOSTED!
            </span>
            <h3 class="font-heading font-black text-2xl text-white mt-1.5 flex items-center justify-center gap-1.5">
              <span>🔥</span>
              <span class="text-amber-400 font-extrabold text-3xl">${main.newStreak}</span>
              <span>DAYS</span>
            </h3>
            <p class="text-xs text-orange-200/90 font-medium mt-1">
              You & ${labelText} leveled up!
            </p>
          </div>

          <div class="bg-white/10 backdrop-blur-sm rounded-2xl p-3 text-left space-y-1.5 border border-white/10 text-xs">
            <div class="flex items-center justify-between text-amber-200 font-bold">
              <span>👻 Snap Score Boost:</span>
              <span class="text-emerald-400 font-black">+${pointsAdded} (${newScore.toLocaleString()})</span>
            </div>
            <div class="flex items-center justify-between text-gray-300 text-[11px]">
              <span>⏳ Streak Timer Reset:</span>
              <span class="text-white font-bold">24h 00m</span>
            </div>
          </div>

          <button onclick="document.getElementById('snapStreakModal').remove()" 
                  class="w-full py-3 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:from-orange-600 hover:to-amber-600 text-white font-heading font-extrabold text-sm shadow-xl transition-all transform active:scale-95">
            Keep Snapping! 🔥
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    setTimeout(() => {
      const m = document.getElementById('snapStreakModal');
      if (m) m.remove();
    }, 5500);
  }

  /**
   * Freeze Streak Shield (protects expiring hourglass friend for 24h)
   */
  freezeStreak(friendId) {
    const freezes = this.getFreezesLeft();
    if (freezes <= 0) {
      this.showWhisperToast('No Streak Freezes left this week! Send a Snap to save it 🔥');
      return;
    }
    const threads = this.getThreads();
    const f = threads[friendId];
    if (!f) return;

    f.frozen = true;
    f.hoursLeft = 24;
    f.streakStatus = 'frozen';
    f.messages.push({
      id: `freeze_${Date.now()}`,
      sender: 'system',
      text: `❄️ Streak Freeze activated for ${f.name}! Protected for 24h.`,
      time: 'Just now',
      isDisappearing: false
    });
    this.saveThreads(threads);
    localStorage.setItem('whisper_freezes_left', String(freezes - 1));
    this.showWhisperToast(`❄️ Protected ${f.name}'s ${f.streak}-day streak!`);
    this.renderInboxThreads();
  }

  /**
   * Add a New Friend to Build a Streak With
   */
  promptAddFriend() {
    const name = prompt('Enter friend name to start a new Snap Streak (e.g. Kabir Singh):');
    if (!name || !name.trim()) return;
    const clean = name.trim();
    const id = 'fr_' + clean.toLowerCase().replace(/[^a-z0-9]/g, '_') + '_' + Date.now().toString().slice(-3);
    const colors = ['#0d9488', '#7c3aed', '#e11d48', '#d97706', '#2563eb'];

    const threads = this.getThreads();
    threads[id] = {
      id,
      name: clean,
      handle: '@' + clean.toLowerCase().replace(/\s+/g, '_'),
      avatar: clean.charAt(0).toUpperCase(),
      statusColor: colors[Object.keys(threads).length % colors.length],
      hasUnviewedSnap: false,
      streak: 1,
      hoursLeft: 24,
      frozen: false,
      streakStatus: 'active',
      lastSnapDate: new Date().toISOString().slice(0, 10),
      snap: null,
      messages: [
        { id: `sys_${Date.now()}`, sender: 'system', text: `You & ${clean} are now connected on Whisper! Snap daily to build 🔥`, time: 'Just now', isDisappearing: false }
      ]
    };
    this.saveThreads(threads);
    this.showWhisperToast(`🎉 Added ${clean}! Send a snap to ignite your streak 🔥`);
    this.renderInboxThreads();
  }

  /**
   * Switch between Camera+Streaks and Anon Chat inside Whisper
   */
  showCameraView() {
    const ed = document.getElementById('whisperEditorView');
    const anon = document.getElementById('whisperAnonView');
    const cam = document.getElementById('whisperCameraView');
    if (ed) ed.classList.add('hidden');
    if (anon) anon.classList.add('hidden');
    if (cam) cam.classList.remove('hidden');
    this.updateTopTabs('camera');
    this.syncUnreadCounters();
    this.renderWhisperStreaksCard();
    this.startCamera();
  }

  scrollToStreaks() {
    const el = document.getElementById('whisperStreaksCardContainer');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      el.classList.add('ring-2', 'ring-orange-400', 'rounded-3xl');
      setTimeout(() => el.classList.remove('ring-2', 'ring-orange-400', 'rounded-3xl'), 1400);
    }
  }

  showAnonChat() {
    this.stopCamera();
    const cam = document.getElementById('whisperCameraView');
    const ed = document.getElementById('whisperEditorView');
    const anon = document.getElementById('whisperAnonView');
    if (cam) cam.classList.add('hidden');
    if (ed) ed.classList.add('hidden');
    if (anon) anon.classList.remove('hidden');
    this.updateTopTabs('anon');

    let user = {};
    try { user = JSON.parse(localStorage.getItem('stealth_user') || '{}'); } catch (e) {}
    const gender = ((user && user.gender) || localStorage.getItem('strealth_user_gender') || '').toLowerCase();
    if (gender === 'female') {
      if (window.bloomAnonChat) window.bloomAnonChat.render('whisperAnonMountPoint');
    } else {
      if (window.brotherhoodAnonChat) window.brotherhoodAnonChat.render('whisperAnonMountPoint');
    }
  }

  showWhisperInbox() {
    if (typeof window.switchView === 'function') window.switchView('social');
    if (window.gatherSocialEngine && typeof window.gatherSocialEngine.openInbox === 'function') {
      window.gatherSocialEngine.openInbox();
    }
  }

  renderInboxThreads() {
    this.renderWhisperStreaksCard();
    if (window.gatherSocialEngine && typeof window.gatherSocialEngine.renderInboxPanel === 'function') {
      window.gatherSocialEngine.renderInboxPanel();
    }
  }

  renderWhisperStreaksCard() {
    const container = document.getElementById('whisperStreaksCardContainer');
    if (!container) return;

    const threads = this.getThreads();
    const threadKeys = Object.keys(threads);
    const snapScore = this.getSnapScore();
    const freezesLeft = this.getFreezesLeft();

    const incomingSnaps = threadKeys.filter(k => {
      const t = threads[k];
      return t && (t.hasUnviewedSnap || (this.lastViewedFriendSnap && this.lastViewedFriendSnap[t.id]));
    });

    const receivedSnapsHtml = incomingSnaps.length ? `
      <div class="bg-white rounded-3xl p-3.5 border border-rose-200/80 shadow-xs space-y-2.5">
        <div class="flex items-center justify-between px-1">
          <div class="flex items-center gap-1.5">
            <span>🟥</span>
            <span class="text-xs font-black text-gray-900 uppercase tracking-wide">Received Snaps (Whisper Only)</span>
          </div>
          <span class="text-[10px] text-rose font-bold">Vanishes after viewing</span>
        </div>
        <div class="space-y-2">
          ${incomingSnaps.map(k => {
            const t = threads[k];
            const canReplay = !t.hasUnviewedSnap && this.lastViewedFriendSnap && this.lastViewedFriendSnap[t.id];
            return `
              <div class="p-2.5 rounded-2xl bg-card-bg border border-gray-100 flex items-center justify-between gap-2">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="relative flex-shrink-0">
                    <div class="w-10 h-10 rounded-full text-white font-bold text-xs flex items-center justify-center" style="background:${t.statusColor}">${t.avatar}</div>
                    ${t.hasUnviewedSnap ? '<span class="absolute -top-0.5 -right-0.5 w-3 h-3 bg-rose rounded-full border-2 border-white"></span>' : ''}
                  </div>
                  <div class="min-w-0">
                    <div class="text-xs font-extrabold text-gray-900 truncate">${t.name}</div>
                    <div class="text-[11px] font-bold ${t.hasUnviewedSnap ? 'text-rose' : 'text-gray-500'} truncate">
                      ${t.hasUnviewedSnap ? 'New Disappearing Snap · Tap Open' : 'Snap viewed · 1x Replay available'}
                    </div>
                  </div>
                </div>
                ${t.hasUnviewedSnap ? `
                  <button type="button" onclick="window.whisperCameraEngine.viewReceivedSnap('${t.id}')"
                          class="px-3 py-1.5 rounded-full bg-rose text-white text-xs font-bold shadow-xs flex-shrink-0">
                    🟥 Open Snap
                  </button>
                ` : canReplay ? `
                  <button type="button" onclick="window.whisperCameraEngine.replayLastSnap('${t.id}')"
                          class="px-3 py-1.5 rounded-full bg-purple-50 text-purple-800 border border-purple-200 text-xs font-bold flex-shrink-0">
                    🔄 Replay
                  </button>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    ` : '';

    container.innerHTML = receivedSnapsHtml + `
      <div class="bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 border border-orange-200/80 rounded-3xl p-3.5 shadow-xs space-y-2.5">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-1.5">
            <span class="text-base">👻</span>
            <div>
              <span class="text-xs font-black text-amber-950 tracking-wide uppercase block leading-none">Snap Streaks (Whisper Only)</span>
              <span class="text-[10px] font-bold text-orange-700">Score: ${snapScore.toLocaleString()} · ❄️ Freezes: ${freezesLeft}</span>
            </div>
          </div>
          <button type="button" onclick="window.whisperCameraEngine.promptAddFriend()"
            class="text-[10px] px-2.5 py-1 rounded-full bg-white text-burgundy border border-burgundy/20 font-extrabold hover:bg-burgundy hover:text-white transition-all shadow-2xs">
            ➕ Add Friend
          </button>
        </div>

        <div class="grid grid-cols-3 gap-2">
          ${threadKeys.map(k => {
            const t = threads[k];
            const isUrgent = (t.hoursLeft || 16) <= 5 && !t.frozen;
            const tier = this.getFriendTierEmoji(t.streak || 1);
            return `
              <div class="bg-white/95 border ${isUrgent ? 'border-red-400 bg-red-50/40' : t.frozen ? 'border-cyan-400 bg-cyan-50/40' : 'border-amber-200'} rounded-2xl p-2 text-center relative shadow-2xs">
                <span class="absolute top-1.5 right-1.5 text-[11px]" title="${tier.label}">${tier.emoji}</span>
                <div onclick="window.whisperCameraEngine.startSnapWith('${t.id}')" class="cursor-pointer">
                  <div class="w-9 h-9 rounded-full text-white font-black text-xs flex items-center justify-center mx-auto mb-1 shadow-xs" style="background:${t.statusColor}">
                    ${t.avatar}
                  </div>
                  <div class="text-[11px] font-bold text-gray-900 truncate">${t.name.split(' ')[0]}</div>
                  <div class="inline-flex items-center space-x-0.5 text-xs font-black text-orange-600 bg-orange-100/80 px-1.5 py-0.5 rounded-full mt-0.5">
                    <span>${t.frozen ? '❄️' : isUrgent ? '⌛' : '🔥'}</span>
                    <span>${t.streak || 1}</span>
                  </div>
                </div>
                <div class="mt-1">
                  ${isUrgent ? `
                    <button type="button" onclick="window.whisperCameraEngine.freezeStreak('${t.id}')"
                      class="w-full text-[9px] py-0.5 px-1 rounded-md bg-cyan-600 hover:bg-cyan-700 text-white font-extrabold transition-all">
                      ❄️ Freeze (${t.hoursLeft}h!)
                    </button>
                  ` : `
                    <span class="text-[9px] ${t.frozen ? 'text-cyan-700 font-bold' : 'text-gray-400'}">${t.frozen ? '🛡️ Protected' : `⏳ ${t.hoursLeft || 16}h`}</span>
                  `}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  /**
   * View Received Disappearing Snap
   */
  viewReceivedSnap(friendId, customSnapObj) {
    const threads = this.getThreads();
    const friend = threads[friendId];
    const snap = customSnapObj || (friend ? friend.snap : null);
    if (!friend || !snap) return;

    this.lastViewedFriendSnap[friendId] = snap;

    const modal = document.getElementById('whisperSnapViewerModal');
    if (!modal) return;

    const snapContent = document.getElementById('snapViewerContent');
    if (snapContent) {
      if (snap.snapImage) {
        snapContent.innerHTML = `
          <div class="w-full h-full relative bg-black text-white flex flex-col justify-end p-6 text-center">
            <img src="${snap.snapImage}" class="w-full h-full object-cover absolute inset-0">
            <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/40"></div>
            <div class="relative z-10 space-y-2 mb-16">
              <div class="text-xs font-bold bg-black/45 px-3 py-1 rounded-full inline-block">${snap.author} · ${snap.timeAgo}</div>
              <p class="text-sm text-white bg-black/55 px-4 py-2 rounded-xl backdrop-blur-sm">${snap.caption || ''}</p>
            </div>
          </div>
        `;
      } else {
        let bgGradient, emoji, title, subtitle;
        if (snap.imagePlaceholder === 'hydration') {
          bgGradient = 'from-[#0077b6] via-[#0096c7] to-[#48cae4]';
          emoji = '💧'; title = 'Hydration Goal Met!';
          subtitle = snap.caption || 'Feeling refreshed today!';
        } else if (snap.imagePlaceholder === 'yoga') {
          bgGradient = 'from-[#7209b7] via-[#560bad] to-[#3a0ca3]';
          emoji = '🧘‍♀️'; title = 'Calm Breathing Break';
          subtitle = snap.caption || 'Deep breathing and calm reset.';
        } else {
          bgGradient = 'from-[#2b2d42] via-[#1d3557] to-[#0f172a]';
          emoji = '✨'; title = snap.author;
          subtitle = snap.caption || 'A wellness moment 💫';
        }
        snapContent.innerHTML = `
          <div class="w-full h-full bg-gradient-to-tr ${bgGradient} flex flex-col justify-center items-center text-white p-6 text-center">
            <div class="text-xs font-bold bg-black/30 px-3 py-1 rounded-full mb-4 opacity-80">${snap.author} · ${snap.timeAgo}</div>
            <div class="w-24 h-24 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-5xl mb-4 border-2 border-white animate-pulse shadow-xl">
              ${emoji}
            </div>
            <h3 class="font-heading font-extrabold text-xl text-white drop-shadow-md">${title}</h3>
            <p class="text-sm text-white/90 mt-2 max-w-[240px] leading-relaxed bg-black/30 px-4 py-2 rounded-xl backdrop-blur-sm">${subtitle}</p>
            ${snap.sticker ? `<span class="mt-3 text-xs bg-white/20 px-3 py-1 rounded-full font-semibold">${snap.sticker}</span>` : ''}
          </div>
        `;
      }
    }

    const captionEl = document.getElementById('snapViewerCaption');
    if (captionEl) {
      captionEl.textContent = '';
      captionEl.classList.add('hidden');
    }

    modal.classList.remove('hidden');

    const closeBtn = document.getElementById('snapViewerCloseBtn');
    if (closeBtn) closeBtn.onclick = () => this.destroyCurrentSnap(friendId);

    const replyBtn = document.getElementById('snapViewerReplyBtn');
    if (replyBtn) {
      replyBtn.onclick = () => {
        this.destroyCurrentSnap(friendId);
        this.startSnapWith(friendId);
      };
    }

    let remaining = snap.duration || 6;
    const countdownEl = document.getElementById('snapViewerCountdown');
    if (countdownEl) countdownEl.textContent = `${remaining}s`;

    const progressEl = document.getElementById('snapViewerProgressBar');
    if (progressEl) {
      progressEl.style.transition = 'none';
      progressEl.style.width = '100%';
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          progressEl.style.transition = `width ${remaining}s linear`;
          progressEl.style.width = '0%';
        });
      });
    }

    if (this.activeViewingTimer) clearInterval(this.activeViewingTimer);

    this.activeViewingTimer = setInterval(() => {
      remaining--;
      if (countdownEl) countdownEl.textContent = `${remaining}s`;
      if (remaining <= 0) {
        clearInterval(this.activeViewingTimer);
        this.destroyCurrentSnap(friendId);
      }
    }, 1000);
  }

  replayLastSnap(friendId) {
    const snap = this.lastViewedFriendSnap[friendId];
    if (!snap) return;
    delete this.lastViewedFriendSnap[friendId]; // 1x replay only!
    this.showWhisperToast('🔄 Replaying Snap (1x daily limit)');
    this.viewReceivedSnap(friendId, snap);
  }

  destroyCurrentSnap(friendId) {
    if (this.activeViewingTimer) clearInterval(this.activeViewingTimer);

    const modal = document.getElementById('whisperSnapViewerModal');
    if (modal) modal.classList.add('hidden');

    const threads = this.getThreads();
    if (threads[friendId]) {
      threads[friendId].hasUnviewedSnap = false;
      threads[friendId].snap = null;
      threads[friendId].messages.push({
        id: `destroyed_${Date.now()}`,
        sender: "system",
        text: "🟪 Snap opened · Vanished forever 💨",
        time: "Just now",
        isDisappearing: false
      });
      this.saveThreads(threads);
      this.addSnapScore(3);
    }

    this.showWhisperToast("Snap vanished! 💨 (+3 Snap Score)");
    this.renderInboxThreads();
  }

  /**
   * Open One-on-One Disappearing Chat
   */
  openChatWith(friendId) {
    this.activeFriendChat = friendId;
    if (typeof window.switchView === 'function') window.switchView('social');
    if (window.gatherSocialEngine && typeof window.gatherSocialEngine.openInboxChat === 'function') {
      window.gatherSocialEngine.openInboxChat(friendId);
    }
  }

  triggerScreenshotNotice() {
    const threads = this.getThreads();
    const friend = threads[this.activeFriendChat];
    if (!friend) return;
    const activeUser = this.getActiveUserName();
    friend.messages.push({
      id: `ss_${Date.now()}`,
      sender: 'system',
      text: `⚠️ ${activeUser} took a screenshot of chat!`,
      time: 'Just now',
      isDisappearing: false
    });
    this.saveThreads(threads);
    this.renderChatMessages();
    this.showWhisperToast('📸 Screenshot alert sent to chat (Snapchat privacy)');
  }

  renderChatMessages() {
    const container = document.getElementById('whisperChatMessagesContainer');
    if (!container) return;

    const threads = this.getThreads();
    const friend = threads[this.activeFriendChat];
    if (!friend) return;

    const activeUser = this.getActiveUserName();

    container.innerHTML = friend.messages.map(m => {
      const isMe = m.sender === activeUser || m.sender === 'Archi';
      const isSystem = m.sender === 'system';

      if (isSystem) {
        return `
          <div class="text-center my-2">
            <span class="text-[10px] ${m.text.includes('screenshot') ? 'bg-amber-100 text-amber-900 border border-amber-300 font-bold' : 'bg-gray-100 text-gray-500 italic'} px-3 py-1 rounded-full">
              ${m.text}
            </span>
          </div>
        `;
      }

      return `
        <div class="flex ${isMe ? 'justify-end' : 'justify-start'} mb-2">
          <div class="max-w-[78%] rounded-2xl px-3.5 py-2 text-xs shadow-xs ${isMe ? 'bg-burgundy text-white rounded-tr-xs' : 'bg-white border border-gray-100 text-gray-900 rounded-tl-xs'}">
            ${m.snapImage ? `<img src="${m.snapImage}" class="w-full max-h-36 object-cover rounded-xl mb-1.5 border border-white/20">` : ''}
            <p>${m.text}</p>
            <div class="flex items-center justify-end space-x-1 mt-1 text-[9px] ${isMe ? 'text-white/70' : 'text-gray-400'}">
              <span>${m.time}</span>
              ${m.isDisappearing ? '<span>⏱️</span>' : ''}
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.scrollTop = container.scrollHeight;
  }

  sendChatMessage(e) {
    e.preventDefault();
    const input = document.getElementById('whisperChatInput');
    if (!input || !input.value.trim()) return;

    const text = input.value.trim();
    const threads = this.getThreads();
    const friend = threads[this.activeFriendChat];
    const activeUser = this.getActiveUserName();

    if (friend) {
      friend.messages.push({
        id: `msg_${Date.now()}`,
        sender: activeUser,
        text: text,
        time: "Just now",
        isDisappearing: true
      });
      this.saveThreads(threads);
      this.addSnapScore(1);
      input.value = '';
      this.renderChatMessages();
      this.showWhisperToast("Disappearing message delivered! 🔒");
    }
  }

  showWhisperToast(msg) {
    const existing = document.getElementById('whisperToastEl');
    if (existing) existing.remove();

    const t = document.createElement('div');
    t.id = 'whisperToastEl';
    t.className = 'fixed top-14 left-1/2 transform -translate-x-1/2 z-50 bg-gray-900 text-white px-4 py-2 rounded-2xl text-xs font-semibold shadow-xl flex items-center space-x-2 animate-in fade-in duration-200';
    t.innerHTML = `<span>⚡</span><span>${msg}</span>`;
    document.body.appendChild(t);

    setTimeout(() => { t.remove(); }, 2600);
  }
}

window.whisperCameraEngine = new WhisperCameraEngine();

/**
 * STREALTh - Community & Care Hub (Primary Area 6)
 * Integrates:
 * 1. Digital Health Twin 2.0 (Evolution, Badges, Challenges, Scoring)
 * 2. Family Health Circle (Consent-driven sharing, Elderly care support)
 * 3. MindCare (Guided breathing timers, stress tracker, grounding)
 * 4. Gather (Anonymous safe peer feed, cheer reactions)
 * 5. Haven (Safe support circles, Whisper camera)
 */
(function () {
  'use strict';

  let currentSubTab = 'twin'; // 'twin' | 'whisper' | 'family' | 'gather' | 'haven'

  function render(containerId, initialTab) {
    const container = document.getElementById(containerId);
    if (!container) return;
    if (initialTab) currentSubTab = initialTab;

    injectStyles();
    container.innerHTML = buildHTML();
    attachEvents(container);
    renderActiveSubTab();
  }

  function injectStyles() {
    if (document.getElementById('cc-styles')) return;
    const style = document.createElement('style');
    style.id = 'cc-styles';
    style.textContent = `
      .cc-wrap { font-family: 'Inter', -apple-system, sans-serif; max-width: 760px; margin: 0 auto; color: #2d1a26; }
      .cc-nav-bar {
        display: flex; gap: 6px; padding: 6px; background: #fff; border: 1.5px solid #f0e0e5; border-radius: 14px;
        margin-bottom: 16px; overflow-x: auto; box-shadow: 0 2px 8px rgba(122,31,61,0.04);
      }
      .cc-nav-btn {
        flex: 1; min-width: 110px; display: flex; align-items: center; justify-content: center; gap: 6px;
        padding: 9px 12px; border-radius: 10px; font-size: 12px; font-weight: 700; color: #6b5b65;
        border: none; background: transparent; cursor: pointer; transition: all .15s; white-space: nowrap;
      }
      .cc-nav-btn:hover { background: #fdf2f4; color: #7a1f3d; }
      .cc-nav-btn.active { background: #7a1f3d; color: #fff; box-shadow: 0 2px 6px rgba(122,31,61,0.25); }
    `;
    document.head.appendChild(style);
  }

  function buildHTML() {
    return `
      <div class="cc-wrap">
        <!-- Sub-Navigation Bar -->
        <div class="cc-nav-bar" id="cc-subnav-bar">
          <button class="cc-nav-btn ${currentSubTab === 'twin' ? 'active' : ''}" data-subtab="twin">
            🌱 Health Twin 2.0
          </button>
          <button class="cc-nav-btn ${currentSubTab === 'whisper' ? 'active' : ''}" data-subtab="whisper">
            📸 Whisper Snaps 🔥
          </button>
          <button class="cc-nav-btn ${currentSubTab === 'family' ? 'active' : ''}" data-subtab="family">
            👨‍👩‍👧‍👦 Family Circle
          </button>
          <button class="cc-nav-btn ${currentSubTab === 'gather' ? 'active' : ''}" data-subtab="gather">
            🤝 Gather Feed
          </button>
          <button class="cc-nav-btn ${currentSubTab === 'haven' ? 'active' : ''}" data-subtab="haven">
            🛡️ Haven Safe Space
          </button>
        </div>

        <!-- Dynamic Content Mount Point -->
        <div id="cc-content-mount"></div>
      </div>
    `;
  }

  function renderActiveSubTab() {
    const mount = document.getElementById('cc-content-mount');
    if (!mount) return;

    if (currentSubTab === 'twin') {
      // Health Twin 2.0
      mount.innerHTML = `<div id="cc-twin-mount"></div>`;
      if (window.twinEngine && window.twinEngine.renderDetailView) {
        window.twinEngine.renderDetailView('cc-twin-mount');
      } else if (window.renderTwinDetailView) {
        window.renderTwinDetailView();
        const originalTwinView = document.getElementById('view-twin');
        if (originalTwinView) {
          mount.innerHTML = originalTwinView.innerHTML;
        }
      }
    } else if (currentSubTab === 'whisper') {
      mount.innerHTML = `
        <div style="background:#fff;border-radius:20px;padding:22px;border:1.5px solid #fecdd3;box-shadow:0 4px 16px rgba(225,29,72,0.06)">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;flex-wrap:wrap;gap:12px">
            <div style="display:flex;align-items:center;gap:12px">
              <div style="width:48px;height:48px;border-radius:14px;background:#ffe4e6;display:flex;align-items:center;justify-content:center;font-size:26px">
                📸
              </div>
              <div>
                <div style="display:flex;align-items:center;gap:8px">
                  <h2 style="font-size:18px;font-weight:800;color:#9f1239;margin:0">Whisper Camera & Ephemeral Snaps</h2>
                  <span style="background:#ffedd5;color:#c2410c;font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;border:1px solid #fed7aa">🔥 Snap Streaks</span>
                </div>
                <p style="font-size:12px;color:#6b5b65;margin:3px 0 0">Real WebRTC camera, disappearing wellness snaps & daily friend streaks like Snapchat.</p>
              </div>
            </div>
            <button onclick="window.switchView('whisper')" style="padding:10px 18px;background:linear-gradient(135deg,#e11d48,#be123c);color:#fff;border:none;border-radius:14px;font-size:12px;font-weight:800;cursor:pointer;box-shadow:0 3px 10px rgba(225,29,72,0.3);display:flex;align-items:center;gap:6px">
              <span>Launch Full Camera</span>
              <span>📸 &rarr;</span>
            </button>
          </div>

          <!-- Quick Streaks Preview inside Community & Care -->
          <div style="background:#fff7ed;border:1.5px solid #ffedd5;border-radius:16px;padding:14px;margin-bottom:16px">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
              <span style="font-size:12px;font-weight:800;color:#9a3412">🔥 Your Active Snap Streaks</span>
              <span style="font-size:11px;color:#c2410c;font-weight:700">Send snaps daily to keep burning!</span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(180px, 1fr));gap:10px">
              <div onclick="window.switchView('whisper')" style="background:#fff;border:1px solid #fed7aa;border-radius:12px;padding:10px;display:flex;align-items:center;justify-content:space-between;cursor:pointer">
                <div>
                  <div style="font-size:12px;font-weight:800;color:#1c1917">Maya Sharma</div>
                  <div style="font-size:10px;color:#78716c">Hydration partner</div>
                </div>
                <div style="text-align:right">
                  <span style="font-size:12px;font-weight:900;color:#ea580c;background:#ffedd5;padding:2px 8px;border-radius:999px">🔥 6</span>
                  <div style="font-size:9px;color:#a8a29e;margin-top:2px">⏳ 14h left</div>
                </div>
              </div>

              <div onclick="window.switchView('whisper')" style="background:#fff;border:1px solid #fed7aa;border-radius:12px;padding:10px;display:flex;align-items:center;justify-content:space-between;cursor:pointer">
                <div>
                  <div style="font-size:12px;font-weight:800;color:#1c1917">Priya Patel</div>
                  <div style="font-size:10px;color:#78716c">Yoga partner</div>
                </div>
                <div style="text-align:right">
                  <span style="font-size:12px;font-weight:900;color:#ea580c;background:#ffedd5;padding:2px 8px;border-radius:999px">🔥 7</span>
                  <div style="font-size:9px;color:#a8a29e;margin-top:2px">⏳ 21h left</div>
                </div>
              </div>

              <div onclick="window.switchView('whisper')" style="background:#fff;border:1px solid #fed7aa;border-radius:12px;padding:10px;display:flex;align-items:center;justify-content:space-between;cursor:pointer">
                <div>
                  <div style="font-size:12px;font-weight:800;color:#1c1917">Rohan Verma</div>
                  <div style="font-size:10px;color:#78716c">Running partner</div>
                </div>
                <div style="text-align:right">
                  <span style="font-size:12px;font-weight:900;color:#ea580c;background:#ffedd5;padding:2px 8px;border-radius:999px">🔥 4</span>
                  <div style="font-size:9px;color:#ef4444;margin-top:2px;font-weight:700">⏳ 9h left!</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Feature Highlights -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:12px;margin-bottom:16px">
            <div style="background:#fff1f2;border:1px solid #fecdd3;border-radius:14px;padding:12px">
              <div style="font-size:12px;font-weight:800;color:#be123c">⚡ Ephemeral Disappearing</div>
              <p style="font-size:11px;color:#6b5b65;margin:4px 0 0">Snaps vanish forever after 6s-10s countdown. Zero cloud storage, 100% privacy.</p>
            </div>
            <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:14px;padding:12px">
              <div style="font-size:12px;font-weight:800;color:#c2410c">🔥 Daily Snap Streaks</div>
              <p style="font-size:11px;color:#6b5b65;margin:4px 0 0">Build fire streaks with close friends just like Snapchat by snapping habits daily.</p>
            </div>
          </div>

          <div style="display:flex;gap:10px">
            <button onclick="window.switchView('whisper')" style="flex:1;padding:12px;background:#7a1f3d;color:#fff;border:none;border-radius:12px;font-size:12px;font-weight:800;cursor:pointer;text-align:center">
              Open Camera & Snap a Friend 🔥
            </button>
            <button onclick="window.switchView('whisper'); setTimeout(() => window.whisperCameraEngine.showWhisperInbox(), 50)" style="flex:1;padding:12px;background:#f3f4f6;color:#374151;border:none;border-radius:12px;font-size:12px;font-weight:800;cursor:pointer;text-align:center">
              Check Received Snaps 📬
            </button>
          </div>
        </div>
      `;
    } else if (currentSubTab === 'family') {
      mount.innerHTML = `<div id="cc-family-mount"></div>`;
      if (window.familyCircle) {
        window.familyCircle.render('cc-family-mount');
      }
    } else if (currentSubTab === 'gather') {
      mount.innerHTML = `<div id="cc-gather-mount"></div>`;
      if (window.renderSocialFeed) {
        window.renderSocialFeed();
        const originalSocial = document.getElementById('view-social');
        if (originalSocial) {
          mount.innerHTML = originalSocial.innerHTML;
        }
      }
    } else if (currentSubTab === 'haven') {
      mount.innerHTML = `
        <div style="background:#fff;border-radius:16px;padding:20px;border:1.5px solid #e8dada">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">
            <span style="font-size:32px">🛡️</span>
            <div>
              <h2 style="font-size:18px;font-weight:800;color:#7a1f3d;margin:0">Haven & Whisper Support Circles</h2>
              <p style="font-size:12px;color:#6b5b65;margin:2px 0 0">Safe peer support rooms with zero-knowledge anonymity.</p>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:12px;margin-bottom:16px">
            <div style="background:#fdf2f4;border:1px solid #d9778a;border-radius:12px;padding:14px">
              <div style="font-size:14px;font-weight:800;color:#7a1f3d">🌸 Hormonal Balance Circle</div>
              <div style="font-size:11px;color:#6b5b65;margin-top:4px">Safe peer conversations on PCOS lifestyle adjustments & cycles.</div>
              <button onclick="window.switchView('social')" style="margin-top:10px;padding:6px 12px;background:#7a1f3d;color:#fff;border:none;border-radius:8px;font-size:11px;font-weight:700;cursor:pointer">Join Circle</button>
            </div>

            <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:14px">
              <div style="font-size:14px;font-weight:800;color:#1e40af">💬 Twin AI Support Chat</div>
              <div style="font-size:11px;color:#6b5b65;margin-top:4px">Talk openly with your Living Health Twin companion anytime.</div>
              <button onclick="window.switchView('aihealth')" style="margin-top:10px;padding:6px 12px;background:#1e40af;color:#fff;border:none;border-radius:8px;font-size:11px;font-weight:700;cursor:pointer">Open Twin AI</button>
            </div>
          </div>

          <div style="background:#f4f1ee;border-radius:12px;padding:14px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">
            <div>
              <div style="font-size:13px;font-weight:700;color:#2d1a26">📷 Whisper Camera Verification</div>
              <div style="font-size:11px;color:#6b5b65">Privately capture meal or workout snapshots with AI sticker stamps.</div>
            </div>
            <button onclick="window.switchView('whisper')" style="padding:8px 14px;background:#e8b030;color:#451a03;border:none;border-radius:8px;font-size:12px;font-weight:800;cursor:pointer">Launch Camera &rarr;</button>
          </div>
        </div>
      `;
    }
  }

  function attachEvents(container) {
    const bar = container.querySelector('#cc-subnav-bar');
    if (!bar) return;

    bar.addEventListener('click', (e) => {
      const btn = e.target.closest('.cc-nav-btn');
      if (!btn) return;
      bar.querySelectorAll('.cc-nav-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentSubTab = btn.dataset.subtab;
      renderActiveSubTab();
    });
  }

  function setSubTab(tabName) {
    currentSubTab = tabName;
    const bar = document.getElementById('cc-subnav-bar');
    if (bar) {
      bar.querySelectorAll('.cc-nav-btn').forEach((b) => {
        if (b.dataset.subtab === tabName) b.classList.add('active');
        else b.classList.remove('active');
      });
    }
    renderActiveSubTab();
  }

  window.communityModule = {
    render,
    setSubTab,
  };
})();

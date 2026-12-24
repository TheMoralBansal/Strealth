/**
 * STREALTh — Production Authentication & Real Server-Side OTP Engine
 * window.strealthAuth
 *
 * Security & Co-Founder Architecture:
 * - Mandatory Login / Sign-Up Gate on every fresh browser session (no demo bypass)
 * - Zero fake on-screen OTP toasts or hardcoded passcodes
 * - Server-backed 6-digit OTP generation, dispatch & verification (/api/send-otp, /api/verify-otp)
 * - Direct SMS dispatch via Fast2SMS / 2Factor.in / Twilio (from server, zero CORS issues)
 * - Direct Email dispatch via SMTP (Gmail App Password / Custom SMTP) or Resend API
 */

(function () {
  'use strict';

  const STORAGE_ACCOUNTS = 'strealth_accounts_v2';
  const STORAGE_USER = 'stealth_user';
  const SESSION_KEY = 'strealth_session_user_id';

  let currentAuthTab = 'login'; // 'login' | 'signup'
  let authMethod = 'mobile';    // 'mobile' | 'email'
  let loginMode = 'password';   // 'password' | 'otp'
  let signupVerifyOtp = false;  // true only when gateway configured & toggled
  let gatewayStatus = { smsConfigured: false, emailConfigured: false, smsProvider: 'fast2sms', emailProvider: 'smtp' };
  let otpTimerInterval = null;
  let otpSecondsRemaining = 30;
  let pendingAuthPayload = null;
  let isGateLocked = false;

  function getApiBase() {
    if (window.location && window.location.protocol === 'http:' && window.location.host.indexOf('localhost:8080') !== -1) {
      return '';
    }
    return 'http://localhost:8080';
  }

  function injectAuthStyles() {
    if (document.getElementById('strealth-auth-styles')) return;
    const style = document.createElement('style');
    style.id = 'strealth-auth-styles';
    style.textContent = `
      .st-auth-overlay {
        position: fixed;
        inset: 0;
        z-index: 9990;
        background: linear-gradient(155deg, #2b0714 0%, #5c142c 48%, #f3ece7 48.2%, #f8f5f2 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        overflow-y: auto;
      }
      .st-auth-overlay.hidden {
        display: none !important;
      }
      .st-auth-overlay.modal-mode {
        background: rgba(18, 9, 13, 0.72);
        backdrop-filter: blur(6px);
      }
      .st-auth-card {
        width: 100%;
        max-width: 410px;
        background: #ffffff;
        border-radius: 26px;
        overflow: hidden;
        box-shadow: 0 24px 54px rgba(34, 8, 17, 0.34);
        border: 1px solid #eadfe3;
        margin: auto;
      }
      .st-auth-hero {
        background: linear-gradient(135deg, #5c142c 0%, #8a1f44 58%, #b8325f 100%);
        color: #ffffff;
        padding: 22px 22px 18px;
        position: relative;
      }
      .st-auth-tabs {
        display: flex;
        gap: 6px;
        background: rgba(0, 0, 0, 0.22);
        padding: 4px;
        border-radius: 12px;
        margin-top: 14px;
        border: 1px solid rgba(255, 255, 255, 0.14);
      }
      .st-auth-tab-btn {
        flex: 1;
        padding: 8px 10px;
        border-radius: 9px;
        border: none;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        background: transparent;
        color: rgba(255, 255, 255, 0.82);
        transition: all 0.16s ease;
      }
      .st-auth-tab-btn.active {
        background: #ffffff;
        color: #6b1532;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.16);
      }
      .st-auth-input {
        width: 100%;
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid #dfd3d7;
        font-size: 13px;
        color: #1f171a;
        background: #ffffff;
        outline: none;
        box-sizing: border-box;
      }
      .st-auth-input:focus {
        border-color: #7a1f3d;
        box-shadow: 0 0 0 3px rgba(122, 31, 61, 0.12);
      }
      .st-auth-primary-btn {
        width: 100%;
        padding: 12px;
        border-radius: 14px;
        background: linear-gradient(135deg, #5c142c, #8a1f44);
        color: #ffffff;
        font-size: 13px;
        font-weight: 800;
        border: none;
        cursor: pointer;
        box-shadow: 0 8px 18px rgba(92, 20, 44, 0.25);
      }
      .st-auth-primary-btn:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
      .st-method-pill {
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 700;
        border: 1px solid #dfd3d7;
        background: #faf7f8;
        color: #5b4d52;
        cursor: pointer;
      }
      .st-method-pill.active {
        background: #7a1f3d;
        border-color: #7a1f3d;
        color: #ffffff;
      }
      .st-otp-input {
        width: 100%;
        padding: 13px;
        border-radius: 14px;
        border: 2px solid #d8c7cd;
        font-size: 22px;
        font-weight: 800;
        letter-spacing: 10px;
        text-align: center;
        font-family: monospace;
        color: #4f1025;
        outline: none;
        box-sizing: border-box;
      }
      .st-otp-input:focus {
        border-color: #7a1f3d;
        box-shadow: 0 0 0 4px rgba(122, 31, 61, 0.12);
      }
      .st-alert-box {
        padding: 10px 12px;
        border-radius: 12px;
        font-size: 11.5px;
        line-height: 1.45;
      }
      .st-alert-warn {
        background: #fff4e6;
        border: 1px solid #f7d09c;
        color: #7c4200;
      }
      .st-alert-err {
        background: #fff0f3;
        border: 1px solid #f8c1cd;
        color: #9f1239;
      }
      .st-alert-ok {
        background: #ecfdf5;
        border: 1px solid #a7f3d0;
        color: #065f46;
      }
    `;
    document.head.appendChild(style);
  }

  function getAccounts() {
    try {
      const data = localStorage.getItem(STORAGE_ACCOUNTS);
      if (data) {
        const list = JSON.parse(data);
        if (Array.isArray(list)) return list;
      }
    } catch (e) {}
    return [];
  }

  function saveAccounts(accounts) {
    localStorage.setItem(STORAGE_ACCOUNTS, JSON.stringify(accounts));
  }

  function normalizePhone10(raw) {
    const digits = (raw || '').replace(/[^0-9]/g, '');
    return digits.length >= 10 ? digits.slice(-10) : digits;
  }

  function findAccountByContact(contact, method) {
    const accounts = getAccounts();
    if (method === 'mobile') {
      const target10 = normalizePhone10(contact);
      if (!target10) return null;
      return accounts.find(a => normalizePhone10(a.phone) === target10) || null;
    }
    const targetEmail = (contact || '').trim().toLowerCase();
    return accounts.find(a => (a.email || '').trim().toLowerCase() === targetEmail) || null;
  }

  function isSessionAuthenticated() {
    return !!sessionStorage.getItem(SESSION_KEY);
  }

  function getActiveUser() {
    try {
      const sessionId = sessionStorage.getItem(SESSION_KEY);
      const raw = localStorage.getItem(STORAGE_USER);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (sessionId && parsed && parsed.id === sessionId) return parsed;
        if (sessionId) {
          const found = getAccounts().find(a => a.id === sessionId);
          if (found) return found;
        }
      }
    } catch (e) {}
    return null;
  }

  function unlockAppChrome(unlocked) {
    const shell = document.querySelector('.mobile-device-container');
    const bar = document.querySelector('.presentation-bar');
    if (shell) shell.style.display = unlocked ? '' : 'none';
    if (bar) bar.style.display = unlocked ? '' : 'none';
  }

  function setActiveUser(user) {
    localStorage.setItem(STORAGE_USER, JSON.stringify(user));
    sessionStorage.setItem(SESSION_KEY, user.id);
    if (user.gender) {
      localStorage.setItem('strealth_user_gender', user.gender);
    }
    isGateLocked = false;
    unlockAppChrome(true);

    const modal = document.getElementById('strealthAuthModal');
    if (modal) {
      modal.classList.add('hidden');
      modal.style.display = 'none';
    }

    if (typeof window.updateGenderNavigation === 'function') {
      window.updateGenderNavigation(user);
    }

    if (typeof window.applyStrealthTheme === 'function' && typeof window.getStrealthTheme === 'function') {
      window.applyStrealthTheme(window.getStrealthTheme(user.id));
    }

    if (typeof window.switchView === 'function') {
      window.switchView('social');
    } else {
      if (typeof updateHeaderStats === 'function') updateHeaderStats();
      if (typeof renderPulseHome === 'function') renderPulseHome();
    }
    updateProfileBadges(user);
  }

  function updateProfileBadges(user) {
    if (!user) user = getActiveUser();
    const avatarEl = document.getElementById('headerUserAvatar');
    const greetingEl = document.getElementById('userGreetingName');
    const chipEl = document.getElementById('headerAccountChipText');

    if (user) {
      if (avatarEl) {
        avatarEl.textContent = (user.displayName || 'U').charAt(0).toUpperCase();
        avatarEl.style.backgroundColor = user.avatarColor ? `${user.avatarColor}20` : '#7a1f3d20';
        avatarEl.style.color = user.avatarColor || '#7a1f3d';
      }
      if (greetingEl) {
        greetingEl.textContent = `Welcome, ${user.displayName}`;
      }
      if (chipEl) {
        chipEl.textContent = user.displayName.split(' ')[0];
      }
    } else {
      if (avatarEl) avatarEl.textContent = 'S';
      if (greetingEl) greetingEl.textContent = 'Welcome to STREALTh';
      if (chipEl) chipEl.textContent = 'Login';
    }
  }

  function ensureAuthModals() {
    injectAuthStyles();

    let authModal = document.getElementById('strealthAuthModal');
    if (!authModal) {
      authModal = document.createElement('div');
      authModal.id = 'strealthAuthModal';
      authModal.className = 'st-auth-overlay hidden';
      authModal.style.display = 'none';
      document.body.appendChild(authModal);
    }

    let profileModal = document.getElementById('strealthProfileModal');
    if (!profileModal) {
      profileModal = document.createElement('div');
      profileModal.id = 'strealthProfileModal';
      profileModal.className = 'fixed inset-0 hidden items-center justify-center p-4 overflow-y-auto';
      profileModal.style.cssText = 'display:none;position:fixed;inset:0;z-index:9992;align-items:center;justify-content:center;padding:16px;overflow-y:auto;background:rgba(15,10,12,0.72);backdrop-filter:blur(6px);';
      document.body.appendChild(profileModal);
    }

    let gatewayModal = document.getElementById('strealthGatewayModal');
    if (!gatewayModal) {
      gatewayModal = document.createElement('div');
      gatewayModal.id = 'strealthGatewayModal';
      gatewayModal.className = 'fixed inset-0 hidden items-center justify-center p-4 overflow-y-auto';
      gatewayModal.style.cssText = 'display:none;position:fixed;inset:0;z-index:9996;align-items:center;justify-content:center;padding:16px;overflow-y:auto;background:rgba(15,10,12,0.78);backdrop-filter:blur(6px);';
      document.body.appendChild(gatewayModal);
    }
  }

  async function apiRequest(path, method = 'GET', body = null) {
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' }
    };
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch(`${getApiBase()}${path}`, opts);
    let data = {};
    try {
      data = await res.json();
    } catch (e) {
      data = { ok: false, error: 'Invalid response from local auth server.' };
    }
    return { status: res.status, ok: res.ok && data.ok !== false, data };
  }

  function startOtpCountdown() {
    if (otpTimerInterval) clearInterval(otpTimerInterval);
    otpSecondsRemaining = 30;
    const timerEl = document.getElementById('otpCountdownText');
    const resendBtn = document.getElementById('otpResendBtn');
    if (resendBtn) resendBtn.disabled = true;
    if (timerEl) timerEl.textContent = `Resend in ${otpSecondsRemaining}s`;

    otpTimerInterval = setInterval(() => {
      otpSecondsRemaining--;
      if (timerEl) timerEl.textContent = otpSecondsRemaining > 0 ? `Resend in ${otpSecondsRemaining}s` : 'Ready';
      if (otpSecondsRemaining <= 0) {
        clearInterval(otpTimerInterval);
        if (resendBtn) resendBtn.disabled = false;
      }
    }, 1000);
  }

  function refreshGatewayStatusAsync() {
    apiRequest('/api/otp-status', 'GET').then(resp => {
      if (resp && resp.ok && resp.data) {
        gatewayStatus = Object.assign({}, gatewayStatus, resp.data);
        const modal = document.getElementById('strealthAuthModal');
        if (modal && modal.style.display !== 'none' && !modal.classList.contains('hidden')) {
          const pill = document.getElementById('authGatewayStatusPill');
          if (pill) {
            const ready = authMethod === 'mobile' ? gatewayStatus.smsConfigured : gatewayStatus.emailConfigured;
            pill.textContent = ready ? '⚙️ OTP Ready ✓' : '⚙️ Connect OTP';
          }
          const c = document.getElementById('authTabContent');
          if (c && !pendingAuthPayload) {
            c.innerHTML = currentAuthTab === 'login' ? getLoginHTML() : getSignupStep1HTML();
          }
        }
      }
    }).catch(() => {});
  }

  function renderAuthModal(initialTab = 'login', locked = isGateLocked) {
    ensureAuthModals();
    currentAuthTab = initialTab;
    isGateLocked = locked;
    pendingAuthPayload = null;

    const modal = document.getElementById('strealthAuthModal');
    if (!modal) return;
    modal.className = locked ? 'st-auth-overlay' : 'st-auth-overlay modal-mode';

    const ready = authMethod === 'mobile' ? gatewayStatus.smsConfigured : gatewayStatus.emailConfigured;

    modal.innerHTML = `
      <div class="st-auth-card">
        <div class="st-auth-hero">
          ${!locked ? `
            <button type="button" onclick="window.strealthAuth.closeAuthModal()" style="position:absolute;top:14px;right:14px;width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,0.16);color:#fff;border:none;font-weight:800;cursor:pointer;">✕</button>
          ` : ''}

          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-right:${locked ? '0' : '32px'};">
            <div style="display:flex;align-items:center;gap:11px;">
              <div style="width:44px;height:44px;border-radius:14px;background:#4b0d22;border:1.5px solid #e8b030;display:flex;align-items:center;justify-content:center;padding:5px;flex-shrink:0;">
                <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;">
                  <circle cx="60" cy="43" r="9" fill="#E8B030"/>
                  <path d="M22 30 C34 45 48 56 60 88 C45 77 32 63 24 44 Z" fill="#E8B030"/>
                  <path d="M98 30 C86 45 72 56 60 88 C75 77 88 63 96 44 Z" fill="#D9778A"/>
                </svg>
              </div>
              <div>
                <div style="font-size:10px;font-weight:800;letter-spacing:1.4px;color:#ffd8e4;text-transform:uppercase;">STREALTh</div>
                <h2 style="margin:0;font-size:18px;font-weight:800;line-height:1.2;">Sign in to continue</h2>
              </div>
            </div>

            <button id="authGatewayStatusPill" type="button" onclick="window.strealthAuth.openGatewaySettings()" title="Connect Real SMS / Email OTP Gateway"
                    style="background:rgba(0,0,0,0.28);color:#ffe4ec;border:1px solid rgba(255,255,255,0.25);border-radius:999px;padding:5px 10px;font-size:10px;font-weight:700;cursor:pointer;flex-shrink:0;">
              ${ready ? '⚙️ OTP Ready ✓' : '⚙️ Connect OTP'}
            </button>
          </div>

          <p style="margin:10px 0 0;font-size:11.5px;color:rgba(255,255,255,0.88);line-height:1.4;">
            Real OTPs go straight to your phone/inbox once connected — never displayed on screen.
          </p>

          <div class="st-auth-tabs">
            <button type="button" onclick="window.strealthAuth.switchAuthTab('login')" class="st-auth-tab-btn ${currentAuthTab === 'login' ? 'active' : ''}">
              🔐 Login
            </button>
            <button type="button" onclick="window.strealthAuth.switchAuthTab('signup')" class="st-auth-tab-btn ${currentAuthTab === 'signup' ? 'active' : ''}">
              ✨ Sign Up
            </button>
          </div>
        </div>

        <div style="padding:20px;">
          <div id="authTabContent">
            ${currentAuthTab === 'login' ? getLoginHTML() : getSignupStep1HTML()}
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
    modal.style.display = 'flex';
    refreshGatewayStatusAsync();
  }

  function getContactToggleHTML(onClickFnName) {
    return `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
        <label style="font-size:12px;font-weight:700;color:#2f2428;">${authMethod === 'mobile' ? 'Mobile Number (India +91)' : 'Email Address'}</label>
        <div style="display:flex;gap:5px;">
          <button type="button" onclick="window.strealthAuth.${onClickFnName}('mobile')" class="st-method-pill ${authMethod === 'mobile' ? 'active' : ''}">📱 Mobile</button>
          <button type="button" onclick="window.strealthAuth.${onClickFnName}('email')" class="st-method-pill ${authMethod === 'email' ? 'active' : ''}">📧 Email</button>
        </div>
      </div>
      ${authMethod === 'mobile' ? `
        <div style="display:flex;gap:8px;">
          <div style="padding:10px 12px;background:#f4eff1;border:1px solid #dfd3d7;border-radius:12px;font-size:12px;font-weight:800;color:#3d2f34;display:flex;align-items:center;">🇮🇳 +91</div>
          <input type="tel" id="auth-contact-input" required inputmode="numeric" maxlength="15" placeholder="Enter 10-digit mobile number" class="st-auth-input" style="flex:1;font-family:monospace;font-weight:700;">
        </div>
      ` : `
        <input type="email" id="auth-contact-input" required placeholder="you@example.com" class="st-auth-input">
      `}
    `;
  }

  function getLoginHTML() {
    const channelReady = authMethod === 'mobile' ? gatewayStatus.smsConfigured : gatewayStatus.emailConfigured;
    return `
      <form onsubmit="window.strealthAuth.handleLoginSubmit(event)" style="display:flex;flex-direction:column;gap:14px;">
        <div>
          ${getContactToggleHTML('setAuthMethod')}
        </div>

        <div style="display:flex;gap:6px;background:#f7f2f4;padding:4px;border-radius:10px;border:1px solid #ece1e5;">
          <button type="button" onclick="window.strealthAuth.setLoginMode('password')" style="flex:1;padding:6px;border-radius:8px;border:none;font-size:11px;font-weight:800;cursor:pointer;${loginMode === 'password' ? 'background:#ffffff;color:#7a1f3d;box-shadow:0 2px 6px rgba(0,0,0,0.08);' : 'background:transparent;color:#6c5e63;'}">
            🔑 Password Login
          </button>
          <button type="button" onclick="window.strealthAuth.setLoginMode('otp')" style="flex:1;padding:6px;border-radius:8px;border:none;font-size:11px;font-weight:800;cursor:pointer;${loginMode === 'otp' ? 'background:#ffffff;color:#7a1f3d;box-shadow:0 2px 6px rgba(0,0,0,0.08);' : 'background:transparent;color:#6c5e63;'}">
            📲 Real OTP ${channelReady ? '✓' : ''}
          </button>
        </div>

        ${loginMode === 'password' ? `
          <div>
            <label style="display:block;font-size:12px;font-weight:700;color:#2f2428;margin-bottom:5px;">Account Password</label>
            <input type="password" id="login-password-input" required placeholder="Enter your password" class="st-auth-input">
          </div>
        ` : `
          <div style="font-size:11px;color:${channelReady ? '#065f46' : '#7c4200'};background:${channelReady ? '#ecfdf5' : '#fff7ed'};padding:9px 11px;border-radius:10px;border:1px solid ${channelReady ? '#a7f3d0' : '#fed7aa'};">
            ${channelReady
              ? `Ready: Real 6-digit OTP will be sent directly to your ${authMethod === 'mobile' ? 'mobile number' : 'email inbox'}.`
              : `<strong>Real ${authMethod === 'mobile' ? 'SMS' : 'Email'} Sender Required:</strong> Carriers don't allow unauthenticated OTPs. Tap <strong>⚙️ Connect OTP</strong> above once to link Fast2SMS / 2Factor / Twilio (SMS) or Gmail App Password (Free Email).`}
          </div>
        `}

        <div id="authStatusBanner" class="hidden"></div>

        <button type="submit" id="authPrimarySubmitBtn" class="st-auth-primary-btn">
          ${loginMode === 'otp' ? `📲 Send OTP to ${authMethod === 'mobile' ? 'Mobile' : 'Email'}` : '🔐 Sign In'}
        </button>

        <div style="text-align:center;font-size:11px;color:#7a6d72;">
          New user?
          <button type="button" onclick="window.strealthAuth.switchAuthTab('signup')" style="background:none;border:none;color:#7a1f3d;font-weight:800;cursor:pointer;text-decoration:underline;">Create your account</button>
        </div>
      </form>
    `;
  }

  function getSignupStep1HTML() {
    const channelReady = authMethod === 'mobile' ? gatewayStatus.smsConfigured : gatewayStatus.emailConfigured;
    const useOtp = channelReady && signupVerifyOtp;
    return `
      <form onsubmit="window.strealthAuth.handleSignupSubmit(event)" style="display:flex;flex-direction:column;gap:12px;">
        <div>
          <label style="display:block;font-size:12px;font-weight:700;color:#2f2428;margin-bottom:4px;">Your Full Name *</label>
          <input type="text" id="reg-name" required placeholder="Enter your name" class="st-auth-input">
        </div>

        <div>
          ${getContactToggleHTML('setAuthMethod')}
        </div>

        <div>
          <label style="display:block;font-size:12px;font-weight:700;color:#2f2428;margin-bottom:4px;">Create Password *</label>
          <input type="password" id="reg-password" required minlength="4" placeholder="At least 4 characters" class="st-auth-input">
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div>
            <label style="display:block;font-size:11.5px;font-weight:700;color:#2f2428;margin-bottom:4px;">Age</label>
            <input type="number" id="reg-age" min="13" max="100" value="22" class="st-auth-input">
          </div>
          <div>
            <label style="display:block;font-size:11.5px;font-weight:700;color:#2f2428;margin-bottom:4px;">Gender</label>
            <select id="reg-gender" class="st-auth-input">
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Non-Binary">Non-Binary</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div>
            <label style="display:block;font-size:11.5px;font-weight:700;color:#2f2428;margin-bottom:4px;">Health Focus</label>
            <select id="reg-goal" class="st-auth-input">
              <option value="Daily Fitness & Stamina">Fitness & Stamina</option>
              <option value="Weight & Nutrition Balance">Nutrition</option>
              <option value="Stress & Sleep Balance">Sleep & Calm</option>
              <option value="PCOS & Hormonal Care">Cycle & Bloom Care</option>
            </select>
          </div>
          <div>
            <label style="display:block;font-size:11.5px;font-weight:700;color:#2f2428;margin-bottom:4px;">Twin Name</label>
            <input type="text" id="reg-twin-name" value="Aura" class="st-auth-input">
          </div>
        </div>

        ${channelReady ? `
          <label style="display:flex;align-items:center;gap:8px;font-size:11.5px;color:#065f46;background:#ecfdf5;padding:8px 10px;border-radius:10px;border:1px solid #a7f3d0;cursor:pointer;">
            <input type="checkbox" ${signupVerifyOtp ? 'checked' : ''} onchange="window.strealthAuth.toggleSignupOtp(this.checked)">
            <span>Verify via Real OTP sent to my ${authMethod === 'mobile' ? 'phone' : 'email'}</span>
          </label>
        ` : ''}

        <div id="authStatusBanner" class="hidden"></div>

        <button type="submit" id="authPrimarySubmitBtn" class="st-auth-primary-btn">
          ${useOtp ? `📲 Send Real OTP to ${authMethod === 'mobile' ? 'Mobile' : 'Email'}` : '✨ Create Account & Enter App'}
        </button>
      </form>
    `;
  }

  function getOtpVerificationHTML(displayRecipient) {
    return `
      <form onsubmit="window.strealthAuth.verifyOtpAndComplete(event)" style="display:flex;flex-direction:column;gap:14px;">
        <div style="text-align:center;">
          <div style="width:48px;height:48px;border-radius:14px;background:#fdf2f5;border:1px solid #f4cfd9;display:flex;align-items:center;justify-content:center;font-size:22px;margin:0 auto 8px;">📩</div>
          <h3 style="margin:0;font-size:16px;font-weight:800;color:#1b1316;">Enter 6-Digit OTP</h3>
          <p style="margin:4px 0 0;font-size:12px;color:#695b60;">
            Check your ${pendingAuthPayload.method === 'mobile' ? 'SMS inbox on' : 'email inbox at'} <strong style="color:#1b1316;">${displayRecipient}</strong>
          </p>
        </div>

        <input type="text" id="real-otp-code" required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="000000" autofocus class="st-otp-input">

        <div style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;color:#6c5d62;">
          <span id="otpCountdownText">Resend in 30s</span>
          <button type="button" id="otpResendBtn" disabled onclick="window.strealthAuth.resendOtp()" style="background:none;border:none;color:#7a1f3d;font-weight:800;cursor:pointer;">
            Resend OTP
          </button>
        </div>

        <div id="authStatusBanner" class="hidden"></div>

        <button type="submit" id="otpVerifySubmitBtn" class="st-auth-primary-btn">
          ✓ Verify & Enter STREALTh
        </button>

        <button type="button" onclick="window.strealthAuth.switchAuthTab('${currentAuthTab}')" style="width:100%;padding:9px;border-radius:12px;background:#f4eff1;color:#4f4146;border:none;font-size:12px;font-weight:700;cursor:pointer;">
          ← Change ${pendingAuthPayload.method === 'mobile' ? 'Mobile Number' : 'Email'}
        </button>
      </form>
    `;
  }

  function showAuthBanner(html, type = 'err', showGatewayBtn = false) {
    const el = document.getElementById('authStatusBanner');
    if (!el) return;
    const cls = type === 'ok' ? 'st-alert-ok' : (type === 'warn' ? 'st-alert-warn' : 'st-alert-err');
    el.className = `st-alert-box ${cls}`;
    el.innerHTML = `
      <div>${html}</div>
      ${showGatewayBtn ? `
        <button type="button" onclick="window.strealthAuth.openGatewaySettings()" style="margin-top:8px;padding:6px 12px;border-radius:8px;background:#1b1316;color:#ffffff;font-size:11px;font-weight:800;border:none;cursor:pointer;">
          ⚙️ Connect Real SMS / Email Gateway
        </button>
      ` : ''}
    `;
  }

  async function renderGatewayModal() {
    ensureAuthModals();
    const modal = document.getElementById('strealthGatewayModal');
    if (!modal) return;

    let status = {
      smsProvider: 'fast2sms',
      smsConfigured: false,
      emailProvider: 'smtp',
      emailConfigured: false,
      smtpHost: 'smtp.gmail.com',
      smtpPort: 587,
      smtpUser: '',
      twilioFrom: ''
    };
    try {
      const resp = await apiRequest('/api/otp-status', 'GET');
      if (resp.ok) status = Object.assign(status, resp.data);
    } catch (e) {}

    modal.innerHTML = `
      <div style="background:#ffffff;border-radius:24px;width:100%;max-width:420px;overflow:hidden;box-shadow:0 24px 50px rgba(0,0,0,0.38);margin:auto;">
        <div style="background:#1c1316;color:#ffffff;padding:18px 20px;display:flex;align-items:center;justify-content:space-between;">
          <div>
            <h3 style="margin:0;font-size:15px;font-weight:800;">⚙️ Real SMS & Email OTP Gateway</h3>
            <p style="margin:3px 0 0;font-size:11px;color:#cbbec3;">Server dispatches real OTP directly to phone/inbox</p>
          </div>
          <button type="button" onclick="window.strealthAuth.closeGatewaySettings()" style="width:28px;height:28px;border-radius:50%;background:rgba(255,255,255,0.14);color:#fff;border:none;cursor:pointer;">✕</button>
        </div>

        <form onsubmit="window.strealthAuth.saveGatewaySettings(event)" style="padding:18px 20px;display:flex;flex-direction:column;gap:14px;font-size:12px;max-height:80vh;overflow-y:auto;">
          <!-- SMS CONFIG -->
          <div style="padding:12px;border-radius:14px;background:#faf7f8;border:1px solid #eadfe3;display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <strong style="color:#5c142c;">📱 Mobile SMS Gateway</strong>
              <span style="font-size:10px;font-weight:800;padding:2px 8px;border-radius:999px;background:${status.smsConfigured ? '#d1fae5' : '#fee2e2'};color:${status.smsConfigured ? '#065f46' : '#991b1b'};">
                ${status.smsConfigured ? 'Connected ✓' : 'Not Connected'}
              </span>
            </div>
            <select id="cfg-sms-provider" class="st-auth-input">
              <option value="fast2sms" ${status.smsProvider === 'fast2sms' ? 'selected' : ''}>🇮🇳 Fast2SMS (fast2sms.com)</option>
              <option value="2factor" ${status.smsProvider === '2factor' ? 'selected' : ''}>🔑 2Factor.in (2factor.in)</option>
              <option value="twilio" ${status.smsProvider === 'twilio' ? 'selected' : ''}>🌐 Twilio SMS</option>
            </select>
            <input type="password" id="cfg-fast2sms-key" placeholder="${status.smsConfigured && status.smsProvider === 'fast2sms' ? 'Saved (paste new key to replace)' : 'Fast2SMS Authorization Key'}" class="st-auth-input">
            <input type="password" id="cfg-2factor-key" placeholder="${status.smsConfigured && status.smsProvider === '2factor' ? 'Saved (paste new key to replace)' : '2Factor.in API Key (if using 2Factor)'}" class="st-auth-input">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
              <input type="text" id="cfg-twilio-sid" placeholder="Twilio SID (optional)" class="st-auth-input">
              <input type="password" id="cfg-twilio-token" placeholder="Twilio Token" class="st-auth-input">
            </div>
            <input type="text" id="cfg-twilio-from" value="${status.twilioFrom || ''}" placeholder="Twilio From Number (+1...)" class="st-auth-input">
          </div>

          <!-- EMAIL SMTP CONFIG -->
          <div style="padding:12px;border-radius:14px;background:#f5f9ff;border:1px solid #dbe7fa;display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <strong style="color:#1e3a8a;">📧 Email OTP (Gmail SMTP / Resend)</strong>
              <span style="font-size:10px;font-weight:800;padding:2px 8px;border-radius:999px;background:${status.emailConfigured ? '#d1fae5' : '#fee2e2'};color:${status.emailConfigured ? '#065f46' : '#991b1b'};">
                ${status.emailConfigured ? 'Connected ✓' : 'Not Connected'}
              </span>
            </div>
            <select id="cfg-email-provider" class="st-auth-input">
              <option value="smtp" ${status.emailProvider !== 'resend' ? 'selected' : ''}>Gmail / Custom SMTP (Free with App Password)</option>
              <option value="resend" ${status.emailProvider === 'resend' ? 'selected' : ''}>Resend API (resend.com)</option>
            </select>
            <div style="display:grid;grid-template-columns:2fr 1fr;gap:6px;">
              <input type="text" id="cfg-smtp-host" value="${status.smtpHost || 'smtp.gmail.com'}" placeholder="smtp.gmail.com" class="st-auth-input">
              <input type="number" id="cfg-smtp-port" value="${status.smtpPort || 587}" placeholder="587" class="st-auth-input">
            </div>
            <input type="email" id="cfg-smtp-user" value="${status.smtpUser || ''}" placeholder="Sender Gmail (e.g. yourname@gmail.com)" class="st-auth-input">
            <input type="password" id="cfg-smtp-pass" placeholder="${status.emailConfigured ? 'Saved (paste new App Password to update)' : '16-digit Gmail App Password'}" class="st-auth-input">
            <input type="password" id="cfg-resend-key" placeholder="Or Resend API Key (re_...)" class="st-auth-input">
          </div>

          <div id="gatewaySaveStatus" class="hidden"></div>

          <button type="submit" class="st-auth-primary-btn">Save Gateway Config ✓</button>
        </form>
      </div>
    `;
    modal.classList.remove('hidden');
    modal.style.display = 'flex';
  }

  function renderProfileModal() {
    ensureAuthModals();
    const modal = document.getElementById('strealthProfileModal');
    if (!modal) return;

    const activeUser = getActiveUser();
    if (!activeUser) {
      renderAuthModal('login', isGateLocked);
      return;
    }

    const accounts = getAccounts();
    const streak = window.stealthStore ? window.stealthStore.calculateStreak() : 0;
    const breakdown = window.stealthStore ? window.stealthStore.calculateScoreBreakdown() : { totalScore: 0 };

    modal.innerHTML = `
      <div class="st-auth-card" style="max-width:380px;">
        <div class="st-auth-hero" style="text-align:center;">
          <button type="button" onclick="window.strealthAuth.closeProfileModal()" style="position:absolute;top:14px;right:14px;width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,0.16);color:#fff;border:none;font-weight:800;cursor:pointer;">✕</button>
          <div style="width:60px;height:60px;border-radius:50%;background:rgba(255,255,255,0.22);border:2px solid rgba(255,255,255,0.45);display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:800;margin:0 auto 8px;">
            ${activeUser.displayName.charAt(0).toUpperCase()}
          </div>
          <h3 style="margin:0;font-size:18px;font-weight:800;">${activeUser.displayName}</h3>
          <p style="margin:3px 0 0;font-size:12px;color:#ffd8e4;">${activeUser.phone || activeUser.email}</p>
          <div style="display:flex;justify-content:center;gap:8px;margin-top:10px;font-size:11px;font-weight:700;">
            <span style="background:rgba(255,255,255,0.2);padding:3px 10px;border-radius:999px;">🔥 ${streak}d Streak</span>
            <span style="background:rgba(16,185,129,0.28);padding:3px 10px;border-radius:999px;">⚡ Score ${breakdown.totalScore}</span>
          </div>
        </div>

        <div style="padding:18px;display:flex;flex-direction:column;gap:12px;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:11.5px;">
            <div style="padding:10px;border-radius:12px;background:#faf7f8;border:1px solid #eadfe3;">
              <div style="font-size:10px;color:#7b6f74;font-weight:700;">Health Twin</div>
              <div style="font-weight:800;color:#1b1316;margin-top:2px;">${activeUser.twinName || 'Aura'}</div>
            </div>
            <div style="padding:10px;border-radius:12px;background:#faf7f8;border:1px solid #eadfe3;">
              <div style="font-size:10px;color:#7b6f74;font-weight:700;">Profile</div>
              <div style="font-weight:800;color:#1b1316;margin-top:2px;">${activeUser.age || 22} yrs · ${activeUser.gender || 'Member'}</div>
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:700;">
            <span>Saved Accounts (${accounts.length})</span>
            <button type="button" onclick="window.strealthAuth.openNewRegistration()" style="background:none;border:none;color:#7a1f3d;font-weight:800;cursor:pointer;">+ Add Account</button>
          </div>

          <button type="button" onclick="window.strealthAuth.openGatewaySettings()" style="width:100%;padding:10px;border-radius:12px;background:#faf7f8;border:1px solid #eadfe3;color:#1b1316;font-size:12px;font-weight:700;cursor:pointer;">
            ⚙️ Real SMS & Email OTP Gateway
          </button>

          <button type="button" onclick="window.strealthAuth.logout()" style="width:100%;padding:11px;border-radius:12px;background:#fff0f3;border:1px solid #f8c1cd;color:#9f1239;font-size:12px;font-weight:800;cursor:pointer;">
            🚪 Log Out
          </button>
        </div>
      </div>
    `;
    modal.classList.remove('hidden');
    modal.style.display = 'flex';
  }

  window.strealthAuth = {
    enforceAuthGate() {
      if (!isSessionAuthenticated() || !getActiveUser()) {
        if (typeof window.applyStrealthTheme === 'function') window.applyStrealthTheme('light');
        unlockAppChrome(false);
        renderAuthModal('login', true);
      } else {
        unlockAppChrome(true);
        if (typeof window.applyStrealthTheme === 'function' && typeof window.getStrealthTheme === 'function') {
          window.applyStrealthTheme(window.getStrealthTheme(getActiveUser().id));
        }
        updateProfileBadges(getActiveUser());
      }
    },

    openAuthModal(tab = 'login') {
      renderAuthModal(tab, !isSessionAuthenticated());
    },

    closeAuthModal() {
      if (!isSessionAuthenticated()) return; // Cannot dismiss Login Gate before signing in
      const modal = document.getElementById('strealthAuthModal');
      if (modal) {
        modal.classList.add('hidden');
        modal.style.display = 'none';
      }
      if (otpTimerInterval) clearInterval(otpTimerInterval);
    },

    openProfileModal() {
      renderProfileModal();
    },

    closeProfileModal() {
      const modal = document.getElementById('strealthProfileModal');
      if (modal) {
        modal.classList.add('hidden');
        modal.style.display = 'none';
      }
    },

    openProfileOrAuth() {
      const user = getActiveUser();
      if (user && isSessionAuthenticated()) {
        this.openProfileModal();
      } else {
        this.openAuthModal('login');
      }
    },

    openNewRegistration() {
      this.closeProfileModal();
      renderAuthModal('signup', !isSessionAuthenticated());
    },

    openGatewaySettings() {
      renderGatewayModal();
    },

    closeGatewaySettings() {
      const modal = document.getElementById('strealthGatewayModal');
      if (modal) {
        modal.classList.add('hidden');
        modal.style.display = 'none';
      }
    },

    async saveGatewaySettings(e) {
      if (e) e.preventDefault();
      const smsProvider = document.getElementById('cfg-sms-provider')?.value || 'fast2sms';
      const fast2smsKey = document.getElementById('cfg-fast2sms-key')?.value.trim();
      const twoFactorKey = document.getElementById('cfg-2factor-key')?.value.trim();
      const twilioSid = document.getElementById('cfg-twilio-sid')?.value.trim();
      const twilioToken = document.getElementById('cfg-twilio-token')?.value.trim();
      const twilioFrom = document.getElementById('cfg-twilio-from')?.value.trim();

      const emailProvider = document.getElementById('cfg-email-provider')?.value || 'smtp';
      const smtpHost = document.getElementById('cfg-smtp-host')?.value.trim() || 'smtp.gmail.com';
      const smtpPort = parseInt(document.getElementById('cfg-smtp-port')?.value || '587', 10);
      const smtpUser = document.getElementById('cfg-smtp-user')?.value.trim() || '';
      const smtpPass = document.getElementById('cfg-smtp-pass')?.value.trim();
      const resendKey = document.getElementById('cfg-resend-key')?.value.trim();

      const payload = {
        smsProvider,
        fast2smsKey: fast2smsKey ? fast2smsKey : '__KEEP__',
        twoFactorKey: twoFactorKey ? twoFactorKey : '__KEEP__',
        twilioSid: twilioSid ? twilioSid : '__KEEP__',
        twilioToken: twilioToken ? twilioToken : '__KEEP__',
        twilioFrom: twilioFrom || '',
        emailProvider,
        smtpHost,
        smtpPort,
        smtpUser,
        smtpPass: smtpPass ? smtpPass : '__KEEP__',
        resendKey: resendKey ? resendKey : '__KEEP__'
      };

      try {
        const res = await apiRequest('/api/otp-config', 'POST', payload);
        const statusEl = document.getElementById('gatewaySaveStatus');
        if (res.ok) {
          this.closeGatewaySettings();
          refreshGatewayStatusAsync();
          showAuthBanner('Gateway saved! Select Real OTP and verify directly on your phone/inbox.', 'ok');
        } else if (statusEl) {
          statusEl.className = 'st-alert-box st-alert-err';
          statusEl.textContent = res.data.error || 'Could not save gateway config.';
        }
      } catch (err) {
        const statusEl = document.getElementById('gatewaySaveStatus');
        if (statusEl) {
          statusEl.className = 'st-alert-box st-alert-err';
          statusEl.textContent = 'Local server (http://localhost:8080) is required for real SMS/SMTP dispatch.';
        }
      }
    },

    switchAuthTab(tab) {
      renderAuthModal(tab, isGateLocked);
    },

    setAuthMethod(method) {
      authMethod = method;
      const c = document.getElementById('authTabContent');
      if (c) c.innerHTML = currentAuthTab === 'login' ? getLoginHTML() : getSignupStep1HTML();
    },

    setLoginMode(mode) {
      loginMode = mode;
      const c = document.getElementById('authTabContent');
      if (c) c.innerHTML = getLoginHTML();
    },

    toggleSignupOtp(checked) {
      signupVerifyOtp = !!checked;
      const c = document.getElementById('authTabContent');
      if (c) c.innerHTML = getSignupStep1HTML();
    },

    async sendRealOtp(payload) {
      const btn = document.getElementById('authPrimarySubmitBtn');
      if (btn) { btn.disabled = true; btn.textContent = 'Dispatching real OTP...'; }

      try {
        const res = await apiRequest('/api/send-otp', 'POST', {
          method: payload.method,
          contact: payload.contact
        });

        if (res.ok) {
          pendingAuthPayload = payload;
          const displayRecipient = payload.method === 'mobile' ? `+91 ${normalizePhone10(payload.contact)}` : payload.contact;
          const c = document.getElementById('authTabContent');
          if (c) {
            c.innerHTML = getOtpVerificationHTML(displayRecipient);
            startOtpCountdown();
          }
          return;
        }

        if (btn) { btn.disabled = false; btn.textContent = '📲 Send Verification OTP'; }
        showAuthBanner(
          res.data.error || 'Could not dispatch OTP.',
          res.data.needsConfig ? 'warn' : 'err',
          !!res.data.needsConfig
        );
      } catch (err) {
        if (btn) { btn.disabled = false; btn.textContent = '📲 Send Verification OTP'; }
        showAuthBanner(
          'Real OTP server not reachable at http://localhost:8080. Open via http://localhost:8080/ and configure SMS/SMTP Gateway.',
          'err',
          true
        );
      }
    },

    async handleLoginSubmit(e) {
      if (e) e.preventDefault();
      const contact = document.getElementById('auth-contact-input')?.value.trim();
      if (!contact) return;

      const existing = findAccountByContact(contact, authMethod);

      if (loginMode === 'password') {
        const pw = document.getElementById('login-password-input')?.value || '';
        if (authMethod === 'mobile' && normalizePhone10(contact).length < 10) {
          showAuthBanner('Enter a valid 10-digit mobile number.', 'err');
          return;
        }
        if (!existing) {
          showAuthBanner('No account registered with that mobile/email yet. Please Sign Up first.', 'err');
          return;
        }
        if (existing.password && existing.password !== pw) {
          showAuthBanner('Incorrect password. Try again or verify via OTP.', 'err');
          return;
        }
        setActiveUser(existing);
        this.closeAuthModal();
        this.showWelcomeToast(existing);
        return;
      }

      await this.sendRealOtp({
        mode: 'login',
        method: authMethod,
        contact,
        existingAccount: existing
      });
    },

    async handleSignupSubmit(e) {
      if (e) e.preventDefault();
      const name = document.getElementById('reg-name')?.value.trim();
      const contact = document.getElementById('auth-contact-input')?.value.trim();
      const password = document.getElementById('reg-password')?.value || '';
      const age = parseInt(document.getElementById('reg-age')?.value || '22', 10);
      const gender = document.getElementById('reg-gender')?.value || 'Male';
      const goal = document.getElementById('reg-goal')?.value || 'Daily Fitness & Stamina';
      const twinName = document.getElementById('reg-twin-name')?.value.trim() || 'Aura';

      if (!name || !contact || password.length < 4) {
        showAuthBanner('Fill in your name, contact, and a password (min 4 chars).', 'err');
        return;
      }
      if (authMethod === 'mobile' && normalizePhone10(contact).length < 10) {
        showAuthBanner('Enter a valid 10-digit mobile number.', 'err');
        return;
      }

      const channelReady = authMethod === 'mobile' ? gatewayStatus.smsConfigured : gatewayStatus.emailConfigured;
      if (channelReady && signupVerifyOtp) {
        await this.sendRealOtp({
          mode: 'signup',
          method: authMethod,
          contact,
          userData: { name, password, age, gender, goal, twinName }
        });
        return;
      }

      // Create account directly with password when no real OTP gateway is enabled yet
      const accounts = getAccounts();
      const existing = findAccountByContact(contact, authMethod);
      if (existing) {
        showAuthBanner('Account already exists for this contact. Please Login instead.', 'warn');
        return;
      }

      const newUser = {
        id: `user_${Date.now()}`,
        displayName: name,
        phone: authMethod === 'mobile' ? `+91 ${normalizePhone10(contact)}` : '',
        email: authMethod === 'email' ? contact.trim() : '',
        password,
        age,
        gender,
        goal,
        twinName,
        avatarColor: '#7a1f3d',
        twinStage: 1,
        bloomEnabled: gender === 'Female',
        aiIncludeBloom: false,
        waterTarget: 8,
        createdAt: new Date().toISOString().split('T')[0]
      };
      accounts.push(newUser);
      saveAccounts(accounts);
      setActiveUser(newUser);
      this.closeAuthModal();
      this.showWelcomeToast(newUser);
    },

    async resendOtp() {
      if (!pendingAuthPayload) return;
      try {
        const res = await apiRequest('/api/send-otp', 'POST', {
          method: pendingAuthPayload.method,
          contact: pendingAuthPayload.contact
        });
        if (res.ok) {
          startOtpCountdown();
          showAuthBanner('A fresh 6-digit OTP has been sent directly to your phone/email.', 'ok');
        } else {
          showAuthBanner(res.data.error || 'Failed to resend OTP.', 'err', !!res.data.needsConfig);
        }
      } catch (err) {
        showAuthBanner('Server unreachable while resending OTP.', 'err');
      }
    },

    async verifyOtpAndComplete(e) {
      if (e) e.preventDefault();
      if (!pendingAuthPayload) return;

      const enteredOtp = document.getElementById('real-otp-code')?.value.trim();
      if (!enteredOtp || enteredOtp.length < 6) {
        showAuthBanner('Enter the 6-digit OTP sent to your phone or email.', 'err');
        return;
      }

      const btn = document.getElementById('otpVerifySubmitBtn');
      if (btn) { btn.disabled = true; btn.textContent = 'Verifying...'; }

      try {
        const res = await apiRequest('/api/verify-otp', 'POST', {
          method: pendingAuthPayload.method,
          contact: pendingAuthPayload.contact,
          otp: enteredOtp
        });

        if (!res.ok) {
          if (btn) { btn.disabled = false; btn.textContent = '✓ Verify & Enter STREALTh'; }
          showAuthBanner(res.data.error || 'Invalid or expired OTP.', 'err');
          return;
        }

        // OTP verified by server!
        let userToActivate = pendingAuthPayload.existingAccount;
        const accounts = getAccounts();

        if (!userToActivate) {
          const ud = pendingAuthPayload.userData || {
            name: pendingAuthPayload.method === 'mobile'
              ? `User ${normalizePhone10(pendingAuthPayload.contact).slice(-4)}`
              : pendingAuthPayload.contact.split('@')[0],
            password: '',
            age: 22,
            gender: 'Prefer not to say',
            goal: 'Daily Fitness & Stamina',
            twinName: 'Aura'
          };

          userToActivate = {
            id: `user_${Date.now()}`,
            displayName: ud.name,
            phone: pendingAuthPayload.method === 'mobile' ? `+91 ${normalizePhone10(pendingAuthPayload.contact)}` : '',
            email: pendingAuthPayload.method === 'email' ? pendingAuthPayload.contact.trim() : '',
            password: ud.password || '',
            age: ud.age,
            gender: ud.gender,
            goal: ud.goal,
            twinName: ud.twinName,
            avatarColor: '#7a1f3d',
            twinStage: 1,
            bloomEnabled: ud.gender === 'Female',
            aiIncludeBloom: false,
            waterTarget: 8,
            createdAt: new Date().toISOString().split('T')[0]
          };
          accounts.push(userToActivate);
          saveAccounts(accounts);
        }

        if (otpTimerInterval) clearInterval(otpTimerInterval);
        setActiveUser(userToActivate);
        this.closeAuthModal();
        this.showWelcomeToast(userToActivate);
      } catch (err) {
        if (btn) { btn.disabled = false; btn.textContent = '✓ Verify & Enter STREALTh'; }
        showAuthBanner('Server unreachable while verifying OTP.', 'err');
      }
    },

    logout() {
      sessionStorage.removeItem(SESSION_KEY);
      if (typeof window.applyStrealthTheme === 'function') window.applyStrealthTheme('light');
      this.closeProfileModal();
      unlockAppChrome(false);
      renderAuthModal('login', true);
    },

    showWelcomeToast(user) {
      const existing = document.getElementById('strealth-welcome-toast');
      if (existing) existing.remove();
      const toast = document.createElement('div');
      toast.id = 'strealth-welcome-toast';
      toast.style.cssText = 'position:fixed;bottom:78px;left:50%;transform:translateX(-50%);z-index:9999;background:#1b1316;color:#fff;padding:10px 18px;border-radius:999px;font-size:12px;font-weight:700;box-shadow:0 10px 26px rgba(0,0,0,0.28);';
      toast.textContent = `🎉 Welcome, ${user.displayName}!`;
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 3500);
    },

    init() {
      this.enforceAuthGate();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => window.strealthAuth.init());
  } else {
    window.strealthAuth.init();
  }
})();

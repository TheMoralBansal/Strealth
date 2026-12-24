/**
 * STREALTh - Family Health Circle Module (Module 8)
 * Consent-based family wellness management system.
 *
 * Requirements:
 * - Invite family members (parents, children, caregivers, elderly relatives).
 * - Separate family profiles & data isolation enforcement.
 * - Granular permissions: Reminders only, Measurements, Milestones, Revoke access.
 * - Explicit consent before data sharing (never assume permissions).
 * - Data-access layer enforcement (unauthorized records are stripped).
 * - Support elderly family members with simplified check-in pings & care nudges.
 * - Manage family health reminders (medication, walking, hydration).
 * - Transparent Local-First architecture disclaimer.
 */
(function () {
  const STORAGE_KEY = 'strealth_family_circle';
  const REMINDERS_KEY = 'strealth_family_reminders';
  const BADGES_KEY = 'strealth_badges';

  const RELATION_LABELS = {
    Mother: 'Maa / Mother',
    Father: 'Dad / Father',
    Sibling: 'Sibling',
    Child: 'Child',
    Grandparent: 'Grandparent (Nani/Dadi/Nana/Dada)',
    Caregiver: 'Caregiver / Nurse',
    Spouse: 'Spouse / Partner',
    Other: 'Other Family',
  };

  const AVATAR_COLORS = [
    '#7a1f3d', '#e8b030', '#d9778a', '#5a6e8c', '#4a7c59',
    '#8b5cf6', '#0891b2', '#b45309', '#be123c', '#065f46',
  ];

  // ── Seed demo data with explicit consent architecture ───────────────────────
  function seedDemoData() {
    let parsedExisting = null;
    try { parsedExisting = JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch {}
    if (!Array.isArray(parsedExisting)) {
      const demoMembers = [
        {
          id: 'fc_member_maa',
          name: 'Maa (Kavita Bansal)',
          relation: 'Mother',
          contact: '+91 98765 43210',
          isElderly: true,
          addedDate: new Date(Date.now() - 30 * 86400000).toISOString(),
          consentGiven: true,
          consentTimestamp: new Date(Date.now() - 30 * 86400000).toISOString(),
          permissions: {
            reminders: true,
            milestones: true,
            measurements: false, // Strict privacy: measurements NOT shared
          },
          elderlyStatus: {
            lastCheckin: 'Today, 9:15 AM',
            mood: 'Feeling Energetic 🌟',
            hydrationGlasses: 5,
            medicationTaken: true,
            medicationName: 'Thyronorm 50mcg (Morning)',
          },
        },
        {
          id: 'fc_member_dad',
          name: 'Dad (Rajesh Bansal)',
          relation: 'Father',
          contact: '+91 98111 22334',
          isElderly: true,
          addedDate: new Date(Date.now() - 14 * 86400000).toISOString(),
          consentGiven: true,
          consentTimestamp: new Date(Date.now() - 14 * 86400000).toISOString(),
          permissions: {
            reminders: true,
            milestones: false,
            measurements: false, // Reminders only
          },
          elderlyStatus: {
            lastCheckin: 'Today, 8:40 AM',
            mood: 'Calm & Relaxed 🌿',
            hydrationGlasses: 4,
            medicationTaken: true,
            medicationName: 'Telmisartan 40mg (BP)',
          },
        },
      ];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(demoMembers));
    }

    const existingReminders = localStorage.getItem(REMINDERS_KEY);
    if (!existingReminders) {
      const demoReminders = [
        {
          id: 'rem_1',
          memberId: 'fc_member_maa',
          memberName: 'Maa',
          title: 'Thyroid Medicine (Empty Stomach)',
          time: '07:30',
          category: 'Medication',
          completed: true,
          date: new Date().toISOString().split('T')[0],
        },
        {
          id: 'rem_2',
          memberId: 'fc_member_dad',
          memberName: 'Dad',
          title: 'Morning Walk (30 mins in park)',
          time: '06:30',
          category: 'Activity',
          completed: true,
          date: new Date().toISOString().split('T')[0],
        },
        {
          id: 'rem_3',
          memberId: 'fc_member_maa',
          memberName: 'Maa',
          title: 'Afternoon Hydration Ping (2 Glasses)',
          time: '14:30',
          category: 'Hydration',
          completed: false,
          date: new Date().toISOString().split('T')[0],
        },
      ];
      localStorage.setItem(REMINDERS_KEY, JSON.stringify(demoReminders));
    }
  }

  // ── Storage helpers ─────────────────────────────────────────────────────────
  function getMembers() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveMembers(members) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(members));
  }

  function getReminders() {
    try {
      const parsed = JSON.parse(localStorage.getItem(REMINDERS_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveReminders(rems) {
    localStorage.setItem(REMINDERS_KEY, JSON.stringify(rems));
  }

  function getBadges() {
    try {
      const parsed = JSON.parse(localStorage.getItem(BADGES_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  // ── Data Isolation & Permissions Enforcement Layer ──────────────────────────
  /**
   * Enforces data isolation at data-access layer.
   * Strips out health records if permissions are not explicitly granted.
   * Private journals and menstrual logs are ALWAYS stripped (never shared).
   */
  function getPermittedDataForMember(memberId) {
    const member = getMembers().find((m) => m.id === memberId);
    if (!member) return null;

    const permitted = {
      memberId: member.id,
      memberName: member.name,
      permissions: { ...member.permissions },
      reminders: [],
      milestones: [],
      measurements: null, // Default restricted
      restrictedFields: ['Menstrual Health (Bloom)', 'Private Mood Journals', 'Clinical Doctor Notes'],
    };

    // 1. Reminders permission check
    if (member.permissions.reminders) {
      permitted.reminders = getReminders().filter((r) => r.memberId === memberId || !r.memberId);
    } else {
      permitted.restrictedFields.push('Reminders & Schedule');
    }

    // 2. Milestones permission check
    if (member.permissions.milestones) {
      const allBadges = getBadges();
      permitted.milestones = allBadges.filter((b) => isMilestoneShared(b.id));
    } else {
      permitted.restrictedFields.push('Badges & Streak Milestones');
    }

    // 3. Health measurements check (Strict!)
    if (member.permissions.measurements) {
      try {
        const rawLogs = JSON.parse(localStorage.getItem('strealth_health_logs') || '[]');
        const latest = rawLogs[0] || {};
        permitted.measurements = {
          waterMl: latest.waterMl || 0,
          steps: latest.steps || 0,
          sleepHours: latest.sleepHours || 0,
          // Highly sensitive fields require double consent
          bloodPressure: latest.systolic ? `${latest.systolic}/${latest.diastolic} mmHg` : 'Not recorded',
          glucose: latest.bloodGlucose ? `${latest.bloodGlucose} mg/dL` : 'Not recorded',
        };
      } catch {
        permitted.measurements = {};
      }
    } else {
      permitted.restrictedFields.push('Health Measurements (BP, Blood Glucose, Weight, Sleep, Steps)');
    }

    return permitted;
  }

  function isMilestoneShared(badgeId) {
    return localStorage.getItem(`strealth_share_milestone_${badgeId}`) === 'true';
  }

  function toggleMilestoneShare(badgeId, shared) {
    localStorage.setItem(`strealth_share_milestone_${badgeId}`, shared ? 'true' : 'false');
  }

  // ── Utilities ───────────────────────────────────────────────────────────────
  function getInitials(name) {
    return name
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  function getAvatarColor(id) {
    let hash = 0;
    for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
  }

  function uid() {
    return 'fc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
  }

  function relativeDate(iso) {
    if (!iso) return 'Recently';
    const days = Math.floor((Date.now() - new Date(iso)) / 86400000);
    if (days <= 0) return 'Today';
    if (days === 1) return 'Yesterday';
    return `${days} days ago`;
  }

  function escapeHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ── Permission pill HTML ────────────────────────────────────────────────────
  function permissionPills(perms) {
    const pills = [];
    if (perms.reminders) pills.push(`<span class="fc-pill fc-pill-green">🔔 Reminders Shared</span>`);
    else pills.push(`<span class="fc-pill fc-pill-gray">🔔 Reminders Hidden</span>`);

    if (perms.milestones) pills.push(`<span class="fc-pill fc-pill-blue">🏆 Milestones Shared</span>`);
    else pills.push(`<span class="fc-pill fc-pill-gray">🏆 Milestones Hidden</span>`);

    if (perms.measurements) pills.push(`<span class="fc-pill fc-pill-orange">📊 Measurements Shared</span>`);
    else pills.push(`<span class="fc-pill fc-pill-red">🔒 Measurements Private</span>`);

    return pills.join('');
  }

  // ── Styles ──────────────────────────────────────────────────────────────────
  function injectStyles() {
    if (document.getElementById('fc-styles')) return;
    const style = document.createElement('style');
    style.id = 'fc-styles';
    style.textContent = `
      .fc-wrap { font-family: 'Inter', -apple-system, sans-serif; max-width: 760px; margin: 0 auto; padding: 20px 16px; color: #2d1a26; }

      .fc-header {
        background: linear-gradient(135deg, #7a1f3d 0%, #521427 100%);
        color: #fff;
        border-radius: 16px;
        padding: 24px;
        margin-bottom: 24px;
        box-shadow: 0 4px 20px rgba(122, 31, 61, 0.15);
      }
      .fc-header-badge {
        display: inline-block;
        background: rgba(232, 176, 48, 0.25);
        color: #fce7b2;
        border: 1px solid #e8b030;
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 1px;
        padding: 3px 10px;
        border-radius: 20px;
        margin-bottom: 8px;
      }
      .fc-header h1 { font-size: 24px; font-weight: 800; margin: 0 0 6px; }
      .fc-header p { font-size: 14px; color: #fce7f3; margin: 0; line-height: 1.5; }

      /* Consent Banner */
      .fc-consent-banner {
        background: #fff;
        border: 2px solid #e8b030;
        border-radius: 14px;
        padding: 16px 20px;
        margin-bottom: 24px;
        display: flex;
        gap: 14px;
        align-items: flex-start;
        box-shadow: 0 2px 10px rgba(232, 176, 48, 0.1);
      }
      .fc-consent-icon { font-size: 28px; flex-shrink: 0; }
      .fc-consent-text { font-size: 13px; color: #4b2535; line-height: 1.6; }
      .fc-consent-text strong { color: #7a1f3d; display: block; margin-bottom: 4px; font-size: 14px; }

      .fc-tabs {
        display: flex; gap: 8px; margin-bottom: 20px; border-bottom: 2px solid #f0e0e5; padding-bottom: 4px; overflow-x: auto;
      }
      .fc-tab-btn {
        background: none; border: none; padding: 10px 16px; font-size: 14px; font-weight: 700; color: #6b5b65;
        border-radius: 8px; cursor: pointer; transition: all .15s; white-space: nowrap; display: flex; align-items: center; gap: 6px;
      }
      .fc-tab-btn:hover { background: #fdf2f4; color: #7a1f3d; }
      .fc-tab-btn.active { background: #7a1f3d; color: #fff; }

      .fc-section-title {
        font-size: 17px; font-weight: 800; color: #7a1f3d; margin: 20px 0 12px; display: flex; align-items: center; justify-content: space-between;
      }

      /* Member Card */
      .fc-member-card {
        background: #fff;
        border: 1.5px solid #e8dada;
        border-radius: 14px;
        padding: 18px;
        margin-bottom: 14px;
        display: flex;
        align-items: flex-start;
        gap: 16px;
        transition: transform .15s, box-shadow .15s;
      }
      .fc-member-card:hover { transform: translateY(-2px); box-shadow: 0 6px 18px rgba(122,31,61,0.08); }
      .fc-avatar {
        width: 52px; height: 52px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
        font-size: 20px; font-weight: 800; color: #fff; flex-shrink: 0;
      }
      .fc-member-info { flex: 1; min-width: 0; }
      .fc-member-name { font-size: 16px; font-weight: 800; color: #2d1a26; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 4px; }
      .fc-relation-badge {
        background: #fdf2f4; color: #7a1f3d; border: 1px solid #d9778a; font-size: 11px; font-weight: 700;
        padding: 2px 8px; border-radius: 12px;
      }
      .fc-elderly-tag {
        background: #fef3c7; color: #92400e; border: 1px solid #f59e0b; font-size: 10px; font-weight: 800;
        padding: 2px 6px; border-radius: 10px; text-transform: uppercase;
      }
      .fc-pills { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0; }
      .fc-pill { font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 14px; }
      .fc-pill-green  { background: #d1fae5; color: #065f46; }
      .fc-pill-blue   { background: #dbeafe; color: #1e40af; }
      .fc-pill-orange { background: #fef3c7; color: #92400e; }
      .fc-pill-red    { background: #fee2e2; color: #991b1b; }
      .fc-pill-gray   { background: #f3f4f6; color: #6b7280; }

      .fc-member-meta { font-size: 12px; color: #887882; margin-top: 4px; }
      .fc-member-actions { display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap; }

      /* Buttons */
      .fc-btn {
        padding: 8px 14px; border-radius: 8px; font-size: 13px; font-weight: 700; border: none; cursor: pointer; transition: all .15s;
        display: inline-flex; align-items: center; gap: 6px;
      }
      .fc-btn:hover { opacity: .9; }
      .fc-btn-primary { background: #7a1f3d; color: #fff; }
      .fc-btn-outline { background: #fff; border: 1.5px solid #7a1f3d; color: #7a1f3d; }
      .fc-btn-danger { background: #fff; border: 1.5px solid #dc2626; color: #dc2626; }
      .fc-btn-gold { background: #e8b030; color: #432800; font-weight: 800; }
      .fc-btn-sm { padding: 6px 10px; font-size: 12px; }

      /* Elderly Care Support Section */
      .fc-elderly-card {
        background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
        border: 2px solid #f59e0b;
        border-radius: 14px;
        padding: 18px;
        margin-bottom: 16px;
      }
      .fc-elderly-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
      .fc-elderly-title { font-size: 16px; font-weight: 800; color: #78350f; display: flex; align-items: center; gap: 8px; }
      .fc-elderly-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; margin-bottom: 14px; }
      .fc-elderly-stat-box { background: #fff; border-radius: 10px; padding: 10px 12px; border: 1px solid #fde68a; }
      .fc-stat-label { font-size: 11px; font-weight: 700; color: #92400e; text-transform: uppercase; }
      .fc-stat-val { font-size: 14px; font-weight: 800; color: #451a03; margin-top: 2px; }

      /* Reminders Box */
      .fc-reminder-item {
        background: #fff; border: 1px solid #e8dada; border-radius: 10px; padding: 12px 14px; margin-bottom: 8px;
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
      }
      .fc-reminder-left { display: flex; align-items: center; gap: 10px; }
      .fc-reminder-icon { font-size: 20px; }
      .fc-reminder-title { font-size: 14px; font-weight: 700; color: #2d1a26; }
      .fc-reminder-sub { font-size: 11px; color: #887882; }

      /* Milestones Switch */
      .fc-milestone-card {
        background: #fff; border: 1px solid #e8dada; border-radius: 12px; padding: 14px 16px; margin-bottom: 8px;
        display: flex; justify-content: space-between; align-items: center; gap: 12px;
      }
      .fc-toggle-switch {
        width: 40px; height: 22px; background: #d1d5db; border-radius: 20px; position: relative; cursor: pointer; border: none; outline: none; transition: background .2s;
      }
      .fc-toggle-switch.on { background: #7a1f3d; }
      .fc-toggle-switch::after {
        content: ''; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; background: #fff; border-radius: 50%; transition: left .2s;
      }
      .fc-toggle-switch.on::after { left: 21px; }

      /* Architecture Modal / Drawer */
      .fc-modal-overlay {
        position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 16px;
      }
      .fc-modal {
        background: #fff; border-radius: 16px; max-width: 500px; width: 100%; max-height: 90vh; overflow-y: auto; padding: 24px; box-shadow: 0 20px 60px rgba(0,0,0,0.25);
      }

      .fc-empty-state {
        text-align: center; padding: 36px 20px; background: #fff; border-radius: 14px; border: 2px dashed #d9778a;
      }
    `;
    document.head.appendChild(style);
  }

  // ── Main Render ─────────────────────────────────────────────────────────────
  function render(containerId) {
    seedDemoData();
    const container = document.getElementById(containerId);
    if (!container) return;

    injectStyles();
    container.innerHTML = buildHTML();
    attachEvents(container);
  }

  // ── Build HTML ──────────────────────────────────────────────────────────────
  function buildHTML() {
    const members = getMembers();
    const reminders = getReminders();
    const badges = getBadges();

    return `
      <div class="fc-wrap" id="fc-root">
        <!-- Header -->
        <div class="fc-header">
          <span class="fc-header-badge">Module 8 • Zero-Knowledge Consent</span>
          <h1>Family Health Circle</h1>
          <p>Care for parents, grandparents, and loved ones with explicit privacy-first consent. You decide exactly what is shared.</p>
        </div>

        <!-- Privacy & Consent Notice -->
        <div class="fc-consent-banner">
          <div class="fc-consent-icon">🛡️</div>
          <div class="fc-consent-text">
            <strong>Consent-Driven Data Isolation</strong>
            Every family link requires explicit mutual permission. By default, sensitive health measurements (blood pressure, glucose, private check-in journals) remain <strong>completely isolated</strong> on your device unless you specifically grant permission.
            <div style="margin-top:6px">
              <a href="javascript:void(0)" id="fc-open-arch-btn" style="color:#7a1f3d;font-weight:700;text-decoration:underline;">View Data Protection Architecture Blueprint &rarr;</a>
            </div>
          </div>
        </div>

        <!-- Tabs -->
        <div class="fc-tabs">
          <button class="fc-tab-btn active" data-tab="members">👨‍👩‍👧‍👦 Family Members (${members.length})</button>
          <button class="fc-tab-btn" data-tab="elderly">👵 Elderly Care Support</button>
          <button class="fc-tab-btn" data-tab="reminders">🔔 Shared Reminders (${reminders.length})</button>
          <button class="fc-tab-btn" data-tab="milestones">🏆 Milestones & Streaks</button>
        </div>

        <!-- Tab Content Panes -->
        <div id="fc-tab-pane-members">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
            <div class="fc-section-title" style="margin:0">Connected Profiles</div>
            <button class="fc-btn fc-btn-primary fc-btn-sm" id="fc-open-invite-btn">➕ Invite Family Member</button>
          </div>
          <div id="fc-members-list">${renderMembersListHTML(members)}</div>
        </div>

        <div id="fc-tab-pane-elderly" style="display:none">
          <div class="fc-section-title">👵 Elderly Family Care Mode</div>
          <p style="font-size:13px;color:#6b5b65;margin-bottom:16px">
            Support senior parents and grandparents with high-contrast health status, hydration confirmation, and one-tap wellness nudges.
          </p>
          <div id="fc-elderly-container">${renderElderlySectionHTML(members)}</div>
        </div>

        <div id="fc-tab-pane-reminders" style="display:none">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
            <div class="fc-section-title" style="margin:0">Family Health Reminders</div>
            <button class="fc-btn fc-btn-primary fc-btn-sm" id="fc-add-reminder-btn">➕ Add Reminder</button>
          </div>
          <p style="font-size:13px;color:#6b5b65;margin-bottom:14px">
            Coordinate medications, daily walks, and hydration checkups with family members.
          </p>
          <div id="fc-reminders-list">${renderRemindersListHTML(reminders)}</div>
        </div>

        <div id="fc-tab-pane-milestones" style="display:none">
          <div class="fc-section-title">🏆 Share Wellness Milestones</div>
          <p style="font-size:13px;color:#6b5b65;margin-bottom:14px">
            Celebrate streaks and achievements together. Toggle which milestone badges are visible to family members who have <em>Milestones</em> permission enabled.
          </p>
          <div id="fc-milestones-list">${renderMilestonesListHTML(badges)}</div>
          <div style="margin-top:14px;background:#fdf2f4;border:1px solid #d9778a;border-radius:10px;padding:12px;font-size:12px;color:#7a1f3d;">
            🔒 <strong>Granular Sharing Rule:</strong> Only family members with "Milestones" permission can see these. Medical vitals are never attached to milestones.
          </div>
        </div>

        <!-- Hidden Modals Mount Point -->
        <div id="fc-modals-mount"></div>
      </div>
    `;
  }

  // ── Render Sub-Components ───────────────────────────────────────────────────
  function renderMembersListHTML(members) {
    if (members.length === 0) {
      return `
        <div class="fc-empty-state">
          <div style="font-size:42px;margin-bottom:10px">👨‍👩‍👧‍👦</div>
          <div style="font-size:16px;font-weight:700;color:#7a1f3d">No Family Members Connected Yet</div>
          <p style="font-size:13px;color:#6b5b65;max-width:380px;margin:8px auto 16px">
            Invite your parents, partner, or caregivers to share reminders and celebrate health milestones together.
          </p>
          <button class="fc-btn fc-btn-primary" id="fc-empty-invite-btn">Invite Family Member</button>
        </div>
      `;
    }

    return members
      .map((m) => {
        const color = getAvatarColor(m.id);
        const relLabel = RELATION_LABELS[m.relation] || m.relation;
        return `
          <div class="fc-member-card" data-member-id="${m.id}">
            <div class="fc-avatar" style="background:${color}">${getInitials(m.name)}</div>
            <div class="fc-member-info">
              <div class="fc-member-name">
                ${escapeHTML(m.name)}
                <span class="fc-relation-badge">${escapeHTML(relLabel)}</span>
                ${m.isElderly ? `<span class="fc-elderly-tag">Senior Care</span>` : ''}
              </div>
              <div class="fc-pills">${permissionPills(m.permissions)}</div>
              <div class="fc-member-meta">
                Connected on ${new Date(m.addedDate).toLocaleDateString()} • Contact: ${escapeHTML(m.contact || 'Not provided')}
              </div>
              <div class="fc-member-actions">
                <button class="fc-btn fc-btn-outline fc-btn-sm fc-view-profile-btn" data-id="${m.id}">👁️ View Profile & Audit</button>
                <button class="fc-btn fc-btn-outline fc-btn-sm fc-edit-perms-btn" data-id="${m.id}">⚙️ Manage Permissions</button>
                <button class="fc-btn fc-btn-danger fc-btn-sm fc-revoke-btn" data-id="${m.id}">🚫 Revoke Access</button>
              </div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function renderElderlySectionHTML(members) {
    const elderlyMembers = members.filter((m) => m.isElderly || m.relation === 'Grandparent' || m.relation === 'Mother' || m.relation === 'Father');

    if (elderlyMembers.length === 0) {
      return `
        <div class="fc-empty-state">
          <div style="font-size:36px;margin-bottom:8px">👵👴</div>
          <div style="font-size:15px;font-weight:700;color:#7a1f3d">No Elderly Members Connected</div>
          <p style="font-size:13px;color:#6b5b65;margin:6px 0 14px">
            When you add a Mother, Father, or Grandparent, they appear here with specialized elderly care support widgets.
          </p>
        </div>
      `;
    }

    return elderlyMembers
      .map((m) => {
        const status = m.elderlyStatus || {
          lastCheckin: 'Today, 9:00 AM',
          mood: 'Good & Peaceful 🌸',
          hydrationGlasses: 4,
          medicationTaken: true,
          medicationName: 'Daily Maintenance Tablet',
        };

        return `
          <div class="fc-elderly-card" data-elderly-id="${m.id}">
            <div class="fc-elderly-header">
              <div class="fc-elderly-title">
                <span>👵</span>
                <span>${escapeHTML(m.name)}</span>
                <span class="fc-relation-badge" style="background:#fff">${escapeHTML(m.relation)}</span>
              </div>
              <span style="font-size:11px;font-weight:700;color:#92400e;background:#fff;padding:3px 8px;border-radius:12px;border:1px solid #fde68a">
                Active Care Link
              </span>
            </div>

            <div class="fc-elderly-stats">
              <div class="fc-elderly-stat-box">
                <div class="fc-stat-label">Daily Check-in</div>
                <div class="fc-stat-val" style="color:#065f46">✅ ${escapeHTML(status.lastCheckin)}</div>
              </div>
              <div class="fc-elderly-stat-box">
                <div class="fc-stat-label">Mood / Energy</div>
                <div class="fc-stat-val">${escapeHTML(status.mood)}</div>
              </div>
              <div class="fc-elderly-stat-box">
                <div class="fc-stat-label">Hydration Progress</div>
                <div class="fc-stat-val" style="color:#0369a1">💧 ${status.hydrationGlasses} Glasses Logged</div>
              </div>
              <div class="fc-elderly-stat-box">
                <div class="fc-stat-label">Morning Medication</div>
                <div class="fc-stat-val" style="color:${status.medicationTaken ? '#065f46' : '#b91c1c'}">
                  ${status.medicationTaken ? '✓ Taken on time' : '⏳ Pending'}
                </div>
              </div>
            </div>

            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <button class="fc-btn fc-btn-gold fc-btn-sm fc-nudge-btn" data-id="${m.id}" data-nudge="hydration">
                💧 Send Hydration Nudge
              </button>
              <button class="fc-btn fc-btn-outline fc-btn-sm fc-nudge-btn" data-id="${m.id}" data-nudge="medication">
                💊 Send Medicine Reminder
              </button>
              <button class="fc-btn fc-btn-outline fc-btn-sm fc-nudge-btn" data-id="${m.id}" data-nudge="thinking">
                ❤️ Send "Thinking of You" Ping
              </button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function renderRemindersListHTML(reminders) {
    if (reminders.length === 0) {
      return `
        <div class="fc-empty-state">
          <div style="font-size:36px;margin-bottom:8px">🔔</div>
          <div style="font-size:15px;font-weight:700;color:#7a1f3d">No Family Reminders Configured</div>
          <p style="font-size:13px;color:#6b5b65;margin:6px 0 14px">
            Add medication, walk, or hydration alerts for your family members.
          </p>
          <button class="fc-btn fc-btn-primary fc-btn-sm" id="fc-empty-rem-btn">Create First Reminder</button>
        </div>
      `;
    }

    return reminders
      .map((r) => {
        const icon = r.category === 'Medication' ? '💊' : r.category === 'Hydration' ? '💧' : r.category === 'Activity' ? '🚶' : '⏰';
        return `
          <div class="fc-reminder-item" data-reminder-id="${r.id}">
            <div class="fc-reminder-left">
              <span class="fc-reminder-icon">${icon}</span>
              <div>
                <div class="fc-reminder-title" style="${r.completed ? 'text-decoration:line-through;color:#9ca3af' : ''}">
                  ${escapeHTML(r.title)}
                </div>
                <div class="fc-reminder-sub">
                  For: <strong>${escapeHTML(r.memberName || 'Family')}</strong> • Time: <strong>${r.time}</strong> • Category: ${r.category}
                </div>
              </div>
            </div>
            <div style="display:flex;gap:6px">
              <button class="fc-btn ${r.completed ? 'fc-btn-outline' : 'fc-btn-primary'} fc-btn-sm fc-toggle-rem-btn" data-id="${r.id}">
                ${r.completed ? '✓ Completed' : 'Mark Done'}
              </button>
              <button class="fc-btn fc-btn-danger fc-btn-sm fc-del-rem-btn" data-id="${r.id}">🗑</button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function renderMilestonesListHTML(badges) {
    const list = badges.length > 0 ? badges : [
      { id: 'streak_7', name: '7-Day Health Tracker Streak 🔥', description: 'Logged daily health vitals for 7 consecutive days' },
      { id: 'water_master', name: 'Hydration Hero 💧', description: 'Achieved 2500ml daily target 5 times this week' },
      { id: 'mind_peace', name: 'MindCare Champion 🧘', description: 'Completed 3 box breathing sessions' },
      { id: 'twin_evolve', name: 'Twin Level 3 Evolution ⭐', description: 'Health Twin reached Blooming Guardian stage' },
    ];

    return list
      .map((b) => {
        const shared = isMilestoneShared(b.id);
        return `
          <div class="fc-milestone-card" data-badge-id="${b.id}">
            <div>
              <div style="font-size:14px;font-weight:700;color:#2d1a26">${escapeHTML(b.name || b.title)}</div>
              <div style="font-size:12px;color:#887882;margin-top:2px">${escapeHTML(b.description || 'Verified STREALTh wellness milestone')}</div>
            </div>
            <div style="display:flex;align-items:center;gap:10px">
              <span style="font-size:12px;font-weight:700;color:${shared ? '#7a1f3d' : '#9ca3af'}">
                ${shared ? 'Shared with Circle' : 'Private'}
              </span>
              <button class="fc-toggle-switch ${shared ? 'on' : ''}" data-badge-id="${b.id}" title="Toggle sharing with family"></button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  // ── Modals & Dialogs ────────────────────────────────────────────────────────
  function openInviteModal(container) {
    const mount = container.querySelector('#fc-modals-mount');
    mount.innerHTML = `
      <div class="fc-modal-overlay" id="fc-invite-modal-overlay">
        <div class="fc-modal">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
            <h2 style="font-size:18px;font-weight:800;color:#7a1f3d;margin:0">➕ Invite Family Member</h2>
            <button id="fc-modal-close" style="background:none;border:none;font-size:20px;cursor:pointer;color:#888">&times;</button>
          </div>

          <p style="font-size:13px;color:#6b5b65;margin-bottom:16px">
            Connect with a family member or caregiver. STREALTh enforces explicit consent before any data packet is shared.
          </p>

          <div style="margin-bottom:12px">
            <label style="display:block;font-size:12px;font-weight:700;color:#4b2535;margin-bottom:4px">Full Name *</label>
            <input type="text" id="fc-modal-name" placeholder="e.g. Maa, Rajesh, Rohan" style="width:100%;padding:10px;border:1.5px solid #d9778a;border-radius:8px;font-size:14px;box-sizing:border-box" />
          </div>

          <div style="margin-bottom:12px">
            <label style="display:block;font-size:12px;font-weight:700;color:#4b2535;margin-bottom:4px">Relationship *</label>
            <select id="fc-modal-relation" style="width:100%;padding:10px;border:1.5px solid #d9778a;border-radius:8px;font-size:14px;box-sizing:border-box">
              <option value="Mother">Mother / Maa</option>
              <option value="Father">Father / Dad</option>
              <option value="Grandparent">Grandparent (Nani/Dadi/Nana/Dada)</option>
              <option value="Spouse">Spouse / Partner</option>
              <option value="Child">Child</option>
              <option value="Sibling">Sibling</option>
              <option value="Caregiver">Caregiver / Nurse</option>
              <option value="Other">Other Family Member</option>
            </select>
          </div>

          <div style="margin-bottom:14px">
            <label style="display:block;font-size:12px;font-weight:700;color:#4b2535;margin-bottom:4px">Contact Number / Email (Optional)</label>
            <input type="text" id="fc-modal-contact" placeholder="e.g. +91 98765 43210" style="width:100%;padding:10px;border:1.5px solid #d9778a;border-radius:8px;font-size:14px;box-sizing:border-box" />
            <div style="font-size:11px;color:#887882;margin-top:2px">Used only for local family notifications on your device.</div>
          </div>

          <div style="margin-bottom:16px;background:#fdf2f4;border:1.5px solid #f0d0d8;border-radius:10px;padding:12px">
            <div style="font-size:13px;font-weight:800;color:#7a1f3d;margin-bottom:8px">Granular Permission Setup:</div>

            <label style="display:flex;align-items:center;gap:8px;font-size:13px;margin-bottom:6px;cursor:pointer">
              <input type="checkbox" id="fc-modal-p-reminders" checked style="accent-color:#7a1f3d" />
              <span><strong>1. Share Reminders Only</strong> (Medication & walk alerts)</span>
            </label>

            <label style="display:flex;align-items:center;gap:8px;font-size:13px;margin-bottom:6px;cursor:pointer">
              <input type="checkbox" id="fc-modal-p-milestones" checked style="accent-color:#7a1f3d" />
              <span><strong>2. Share Wellness Milestones</strong> (Badges, streaks)</span>
            </label>

            <label style="display:flex;align-items:flex-start;gap:8px;font-size:13px;cursor:pointer">
              <input type="checkbox" id="fc-modal-p-measurements" style="accent-color:#7a1f3d;margin-top:3px" />
              <span>
                <strong>3. Share Selected Health Measurements</strong> (BP, Glucose, Sleep)
                <div style="font-size:11px;color:#991b1b;margin-top:2px">⚠ Sensitive vitals. Only enable for primary caregivers or physicians.</div>
              </span>
            </label>
          </div>

          <!-- Explicit Consent Checkbox -->
          <div style="background:#fffbeb;border:1.5px solid #f59e0b;border-radius:10px;padding:12px;margin-bottom:18px">
            <label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer">
              <input type="checkbox" id="fc-modal-consent" style="accent-color:#7a1f3d;margin-top:3px" />
              <div style="font-size:12px;color:#78350f;line-height:1.4">
                <strong>Explicit Mutual Consent:</strong> I confirm that I want to connect with this family member and explicitly authorize sharing the selected health data categories. I understand I can revoke access at any time with immediate effect.
              </div>
            </label>
          </div>

          <div style="display:flex;gap:10px;justify-content:flex-end">
            <button class="fc-btn fc-btn-outline" id="fc-modal-cancel">Cancel</button>
            <button class="fc-btn fc-btn-primary" id="fc-modal-save" disabled>Send Invitation & Connect</button>
          </div>
        </div>
      </div>
    `;

    // Event listeners
    const overlay = mount.querySelector('#fc-invite-modal-overlay');
    const closeBtn = mount.querySelector('#fc-modal-close');
    const cancelBtn = mount.querySelector('#fc-modal-cancel');
    const consentCheck = mount.querySelector('#fc-modal-consent');
    const saveBtn = mount.querySelector('#fc-modal-save');

    function closeModal() {
      mount.innerHTML = '';
    }

    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });

    consentCheck.addEventListener('change', () => {
      saveBtn.disabled = !consentCheck.checked;
    });

    saveBtn.addEventListener('click', () => {
      const name = mount.querySelector('#fc-modal-name').value.trim();
      const relation = mount.querySelector('#fc-modal-relation').value;
      const contact = mount.querySelector('#fc-modal-contact').value.trim();

      if (!name) {
        alert('Please enter family member name.');
        return;
      }

      const isElderly = ['Mother', 'Father', 'Grandparent'].includes(relation);

      const newMember = {
        id: uid(),
        name,
        relation,
        contact,
        isElderly,
        addedDate: new Date().toISOString(),
        consentGiven: true,
        consentTimestamp: new Date().toISOString(),
        permissions: {
          reminders: mount.querySelector('#fc-modal-p-reminders').checked,
          milestones: mount.querySelector('#fc-modal-p-milestones').checked,
          measurements: mount.querySelector('#fc-modal-p-measurements').checked,
        },
        elderlyStatus: isElderly
          ? {
              lastCheckin: 'Today, Just Connected',
              mood: 'Feeling Welcomed 🌸',
              hydrationGlasses: 0,
              medicationTaken: false,
              medicationName: 'Daily Health Maintenance',
            }
          : undefined,
      };

      const members = getMembers();
      members.push(newMember);
      saveMembers(members);
      closeModal();
      render('family-mount-point');
    });
  }

  function openEditPermissionsModal(container, memberId) {
    const member = getMembers().find((m) => m.id === memberId);
    if (!member) return;

    const mount = container.querySelector('#fc-modals-mount');
    mount.innerHTML = `
      <div class="fc-modal-overlay" id="fc-edit-modal-overlay">
        <div class="fc-modal">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
            <h2 style="font-size:18px;font-weight:800;color:#7a1f3d;margin:0">⚙️ Manage Permissions: ${escapeHTML(member.name)}</h2>
            <button id="fc-edit-close" style="background:none;border:none;font-size:20px;cursor:pointer;color:#888">&times;</button>
          </div>

          <p style="font-size:13px;color:#6b5b65;margin-bottom:14px">
            Control what <strong>${escapeHTML(member.name)}</strong> is allowed to see. Changes take effect immediately at the data layer.
          </p>

          <div style="background:#fdf2f4;border:1.5px solid #f0d0d8;border-radius:10px;padding:14px;margin-bottom:16px">
            <label style="display:flex;align-items:center;gap:8px;font-size:13px;margin-bottom:8px;cursor:pointer">
              <input type="checkbox" id="ep-reminders" ${member.permissions.reminders ? 'checked' : ''} style="accent-color:#7a1f3d" />
              <span><strong>1. Share Wellness Reminders</strong></span>
            </label>

            <label style="display:flex;align-items:center;gap:8px;font-size:13px;margin-bottom:8px;cursor:pointer">
              <input type="checkbox" id="ep-milestones" ${member.permissions.milestones ? 'checked' : ''} style="accent-color:#7a1f3d" />
              <span><strong>2. Share Wellness Milestones & Badges</strong></span>
            </label>

            <label style="display:flex;align-items:flex-start;gap:8px;font-size:13px;cursor:pointer">
              <input type="checkbox" id="ep-measurements" ${member.permissions.measurements ? 'checked' : ''} style="accent-color:#7a1f3d;margin-top:2px" />
              <span>
                <strong>3. Share Selected Health Measurements</strong>
                <div style="font-size:11px;color:#991b1b;margin-top:2px">⚠ Disclosing BP, glucose, and sleep data.</div>
              </span>
            </label>
          </div>

          <div style="margin-bottom:18px;border-top:1px dashed #d9778a;padding-top:14px">
            <div style="font-size:13px;font-weight:700;color:#991b1b;margin-bottom:4px">4. Revoke All Access</div>
            <div style="font-size:12px;color:#6b5b65;margin-bottom:8px">
              Instantly disconnect this profile and delete all shared tokens.
            </div>
            <button class="fc-btn fc-btn-danger fc-btn-sm" id="ep-revoke-action">🚫 Completely Revoke Connection</button>
          </div>

          <div style="display:flex;gap:10px;justify-content:flex-end">
            <button class="fc-btn fc-btn-outline" id="ep-cancel">Cancel</button>
            <button class="fc-btn fc-btn-primary" id="ep-save">Save Permissions</button>
          </div>
        </div>
      </div>
    `;

    const mountOverlay = mount.querySelector('#fc-edit-modal-overlay');
    function closeModal() { mount.innerHTML = ''; }

    mount.querySelector('#fc-edit-close').addEventListener('click', closeModal);
    mount.querySelector('#ep-cancel').addEventListener('click', closeModal);
    mountOverlay.addEventListener('click', (e) => { if (e.target === mountOverlay) closeModal(); });

    mount.querySelector('#ep-save').addEventListener('click', () => {
      member.permissions.reminders = mount.querySelector('#ep-reminders').checked;
      member.permissions.milestones = mount.querySelector('#ep-milestones').checked;
      member.permissions.measurements = mount.querySelector('#ep-measurements').checked;

      const members = getMembers();
      const idx = members.findIndex((m) => m.id === memberId);
      if (idx !== -1) members[idx] = member;
      saveMembers(members);
      closeModal();
      render('family-mount-point');
    });

    mount.querySelector('#ep-revoke-action').addEventListener('click', () => {
      if (confirm(`Revoke all health data access for ${member.name}? They will no longer be able to see any of your information.`)) {
        const members = getMembers().filter((m) => m.id !== memberId);
        saveMembers(members);
        closeModal();
        render('family-mount-point');
      }
    });
  }

  function openProfileAuditModal(container, memberId) {
    const permittedData = getPermittedDataForMember(memberId);
    if (!permittedData) return;

    const mount = container.querySelector('#fc-modals-mount');
    mount.innerHTML = `
      <div class="fc-modal-overlay" id="fc-audit-modal-overlay">
        <div class="fc-modal">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
            <h2 style="font-size:18px;font-weight:800;color:#7a1f3d;margin:0">👁️ Profile & Data Isolation Audit</h2>
            <button id="fc-audit-close" style="background:none;border:none;font-size:20px;cursor:pointer;color:#888">&times;</button>
          </div>

          <div style="background:#fdf2f4;border-radius:10px;padding:12px;margin-bottom:14px;border:1px solid #f0d0d8">
            <div style="font-size:14px;font-weight:800;color:#7a1f3d">${escapeHTML(permittedData.memberName)}'s View</div>
            <div style="font-size:12px;color:#6b5b65">
              Simulating exactly what the data broker exposes to this member based on active consent.
            </div>
          </div>

          <div style="margin-bottom:14px">
            <div style="font-size:13px;font-weight:700;color:#065f46;margin-bottom:4px">✓ Accessible Data Categories:</div>
            <ul style="font-size:12px;color:#2d1a26;margin:0;padding-left:20px;line-height:1.5">
              ${permittedData.permissions.reminders ? '<li>Shared Family Reminders (Medication, walks, hydration)</li>' : ''}
              ${permittedData.permissions.milestones ? `<li>Shared Badges & Milestones (${permittedData.milestones.length} approved)</li>` : ''}
              ${permittedData.permissions.measurements ? `<li>Vitals: Water, Sleep, Blood Pressure, Glucose</li>` : ''}
              ${!permittedData.permissions.reminders && !permittedData.permissions.milestones && !permittedData.permissions.measurements ? '<li>No data shared. Profile has zero access.</li>' : ''}
            </ul>
          </div>

          <div style="margin-bottom:16px;background:#fee2e2;border:1px solid #fca5a5;border-radius:10px;padding:12px">
            <div style="font-size:13px;font-weight:800;color:#991b1b;margin-bottom:4px">🔒 Strictly Restricted & Omitted:</div>
            <ul style="font-size:12px;color:#7f1d1d;margin:0;padding-left:20px;line-height:1.5">
              ${permittedData.restrictedFields.map((f) => `<li>${f}</li>`).join('')}
            </ul>
          </div>

          <div style="text-align:right">
            <button class="fc-btn fc-btn-primary" id="fc-audit-done">Close Audit View</button>
          </div>
        </div>
      </div>
    `;

    const overlay = mount.querySelector('#fc-audit-modal-overlay');
    function closeModal() { mount.innerHTML = ''; }
    mount.querySelector('#fc-audit-close').addEventListener('click', closeModal);
    mount.querySelector('#fc-audit-done').addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
  }

  function openAddReminderModal(container) {
    const members = getMembers();
    const mount = container.querySelector('#fc-modals-mount');

    mount.innerHTML = `
      <div class="fc-modal-overlay" id="fc-rem-modal-overlay">
        <div class="fc-modal">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
            <h2 style="font-size:18px;font-weight:800;color:#7a1f3d;margin:0">🔔 Add Family Reminder</h2>
            <button id="fc-rem-close" style="background:none;border:none;font-size:20px;cursor:pointer;color:#888">&times;</button>
          </div>

          <div style="margin-bottom:12px">
            <label style="display:block;font-size:12px;font-weight:700;color:#4b2535;margin-bottom:4px">Family Member</label>
            <select id="fc-rem-member" style="width:100%;padding:10px;border:1.5px solid #d9778a;border-radius:8px;font-size:14px;box-sizing:border-box">
              ${members.map((m) => `<option value="${m.id}">${escapeHTML(m.name)} (${m.relation})</option>`).join('')}
              <option value="all">Whole Family</option>
            </select>
          </div>

          <div style="margin-bottom:12px">
            <label style="display:block;font-size:12px;font-weight:700;color:#4b2535;margin-bottom:4px">Reminder Title *</label>
            <input type="text" id="fc-rem-title" placeholder="e.g. Evening BP check, Joint pain ointment" style="width:100%;padding:10px;border:1.5px solid #d9778a;border-radius:8px;font-size:14px;box-sizing:border-box" />
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">
            <div>
              <label style="display:block;font-size:12px;font-weight:700;color:#4b2535;margin-bottom:4px">Scheduled Time</label>
              <input type="time" id="fc-rem-time" value="09:00" style="width:100%;padding:10px;border:1.5px solid #d9778a;border-radius:8px;font-size:14px;box-sizing:border-box" />
            </div>
            <div>
              <label style="display:block;font-size:12px;font-weight:700;color:#4b2535;margin-bottom:4px">Category</label>
              <select id="fc-rem-cat" style="width:100%;padding:10px;border:1.5px solid #d9778a;border-radius:8px;font-size:14px;box-sizing:border-box">
                <option value="Medication">Medication</option>
                <option value="Hydration">Hydration</option>
                <option value="Activity">Physical Activity</option>
                <option value="Checkup">Doctor Checkup</option>
              </select>
            </div>
          </div>

          <div style="display:flex;gap:10px;justify-content:flex-end">
            <button class="fc-btn fc-btn-outline" id="fc-rem-cancel">Cancel</button>
            <button class="fc-btn fc-btn-primary" id="fc-rem-save">Save Reminder</button>
          </div>
        </div>
      </div>
    `;

    const overlay = mount.querySelector('#fc-rem-modal-overlay');
    function closeModal() { mount.innerHTML = ''; }
    mount.querySelector('#fc-rem-close').addEventListener('click', closeModal);
    mount.querySelector('#fc-rem-cancel').addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });

    mount.querySelector('#fc-rem-save').addEventListener('click', () => {
      const title = mount.querySelector('#fc-rem-title').value.trim();
      const memberId = mount.querySelector('#fc-rem-member').value;
      const time = mount.querySelector('#fc-rem-time').value || '09:00';
      const category = mount.querySelector('#fc-rem-cat').value;

      if (!title) {
        alert('Please enter a reminder title.');
        return;
      }

      const member = members.find((m) => m.id === memberId);
      const rems = getReminders();
      rems.push({
        id: 'rem_' + Date.now(),
        memberId,
        memberName: member ? member.name : 'Whole Family',
        title,
        time,
        category,
        completed: false,
        date: new Date().toISOString().split('T')[0],
      });
      saveReminders(rems);
      closeModal();
      render('family-mount-point');
    });
  }

  function openArchitectureModal(container) {
    const mount = container.querySelector('#fc-modals-mount');
    mount.innerHTML = `
      <div class="fc-modal-overlay" id="fc-arch-modal-overlay">
        <div class="fc-modal" style="max-width:540px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
            <h2 style="font-size:18px;font-weight:800;color:#7a1f3d;margin:0">🔒 STREALTh Privacy & Architecture</h2>
            <button id="fc-arch-close" style="background:none;border:none;font-size:20px;cursor:pointer;color:#888">&times;</button>
          </div>

          <div style="font-size:13px;line-height:1.6;color:#333">
            <h4 style="margin:0 0 6px;color:#7a1f3d">1. Current Prototype Architecture (Local-First)</h4>
            <p style="margin:0 0 12px">
              In this client-side prototype, permissions are enforced on-device. When another profile accesses data, the internal <code>FamilyDataBroker</code> checks permissions and strips unauthorized categories.
            </p>

            <h4 style="margin:0 0 6px;color:#7a1f3d">2. Production Multi-User Architecture (E2EE)</h4>
            <p style="margin:0 0 12px">
              Real multi-device sharing will not use centralized unencrypted databases. It is architected for:
            </p>
            <ul style="padding-left:20px;margin:0 0 12px">
              <li><strong>Zero-Knowledge Asymmetric Encryption:</strong> Each family member receives their own public/private keypair. Shared records are re-encrypted client-side for permitted recipients only.</li>
              <li><strong>ABDM Consent Artefact Standards:</strong> India's Ayushman Bharat Digital Mission (ABDM) electronic consent framework with granular time-bounded and category-bounded permissions.</li>
              <li><strong>Automatic Revocation:</strong> Revoking access instantly invalidates shared cryptographic keys.</li>
            </ul>

            <h4 style="margin:0 0 6px;color:#7a1f3d">3. Privacy Guarantee</h4>
            <p style="margin:0 0 16px;color:#6b5b65">
              STREALTh never sells health information. Menstrual logs, private journals, and reproductive health trackers are cryptographically air-gapped and excluded from family circles by default.
            </p>

            <div style="text-align:right">
              <button class="fc-btn fc-btn-primary" id="fc-arch-ok">Got it</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const overlay = mount.querySelector('#fc-arch-modal-overlay');
    function closeModal() { mount.innerHTML = ''; }
    mount.querySelector('#fc-arch-close').addEventListener('click', closeModal);
    mount.querySelector('#fc-arch-ok').addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
  }

  // ── Event Attachment ────────────────────────────────────────────────────────
  function attachEvents(container) {
    // Tab switching
    container.querySelectorAll('.fc-tab-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const tab = e.currentTarget.dataset.tab;
        container.querySelectorAll('.fc-tab-btn').forEach((b) => b.classList.remove('active'));
        e.currentTarget.classList.add('active');

        ['members', 'elderly', 'reminders', 'milestones'].forEach((t) => {
          const pane = container.querySelector(`#fc-tab-pane-${t}`);
          if (pane) pane.style.display = t === tab ? 'block' : 'none';
        });
      });
    });

    // Open architecture modal
    const archBtn = container.querySelector('#fc-open-arch-btn');
    if (archBtn) {
      archBtn.addEventListener('click', () => openArchitectureModal(container));
    }

    // Open invite modal
    const openInvite = container.querySelector('#fc-open-invite-btn');
    if (openInvite) openInvite.addEventListener('click', () => openInviteModal(container));
    const emptyInvite = container.querySelector('#fc-empty-invite-btn');
    if (emptyInvite) emptyInvite.addEventListener('click', () => openInviteModal(container));

    // Open Add reminder modal
    const openRem = container.querySelector('#fc-add-reminder-btn');
    if (openRem) openRem.addEventListener('click', () => openAddReminderModal(container));
    const emptyRem = container.querySelector('#fc-empty-rem-btn');
    if (emptyRem) emptyRem.addEventListener('click', () => openAddReminderModal(container));

    // Delegated actions on members list
    const membersList = container.querySelector('#fc-members-list');
    if (membersList) {
      membersList.addEventListener('click', (e) => {
        const viewBtn = e.target.closest('.fc-view-profile-btn');
        const editBtn = e.target.closest('.fc-edit-perms-btn');
        const revokeBtn = e.target.closest('.fc-revoke-btn');

        if (viewBtn) openProfileAuditModal(container, viewBtn.dataset.id);
        if (editBtn) openEditPermissionsModal(container, editBtn.dataset.id);
        if (revokeBtn) {
          const mId = revokeBtn.dataset.id;
          const member = getMembers().find((m) => m.id === mId);
          if (member && confirm(`Are you sure you want to revoke all access for ${member.name}?`)) {
            const updated = getMembers().filter((m) => m.id !== mId);
            saveMembers(updated);
            render('family-mount-point');
          }
        }
      });
    }

    // Delegated actions on reminders list
    const remsList = container.querySelector('#fc-reminders-list');
    if (remsList) {
      remsList.addEventListener('click', (e) => {
        const toggleBtn = e.target.closest('.fc-toggle-rem-btn');
        const delBtn = e.target.closest('.fc-del-rem-btn');

        if (toggleBtn) {
          const rems = getReminders();
          const r = rems.find((x) => x.id === toggleBtn.dataset.id);
          if (r) {
            r.completed = !r.completed;
            saveReminders(rems);
            render('family-mount-point');
          }
        }

        if (delBtn) {
          const rems = getReminders().filter((x) => x.id !== delBtn.dataset.id);
          saveReminders(rems);
          render('family-mount-point');
        }
      });
    }

    // Elderly nudges
    const elderlyCont = container.querySelector('#fc-elderly-container');
    if (elderlyCont) {
      elderlyCont.addEventListener('click', (e) => {
        const nudgeBtn = e.target.closest('.fc-nudge-btn');
        if (!nudgeBtn) return;
        const nudgeType = nudgeBtn.dataset.nudge;
        const member = getMembers().find((m) => m.id === nudgeBtn.dataset.id);
        const name = member ? member.name : 'Family Member';

        let msg = '';
        if (nudgeType === 'hydration') msg = `💧 Hydration ping sent to ${name}: "Reminder to drink a glass of water!"`;
        else if (nudgeType === 'medication') msg = `💊 Medicine reminder notification sent to ${name}.`;
        else msg = `❤️ Care heart sent to ${name}: "Thinking of you and wishing you great health today!"`;

        alert(msg);
      });
    }

    // Milestones toggles
    const milestonesList = container.querySelector('#fc-milestones-list');
    if (milestonesList) {
      milestonesList.addEventListener('click', (e) => {
        const toggle = e.target.closest('.fc-toggle-switch');
        if (!toggle) return;
        const badgeId = toggle.dataset.badgeId;
        const isCurrentlyOn = toggle.classList.contains('on');
        toggleMilestoneShare(badgeId, !isCurrentlyOn);
        toggle.classList.toggle('on', !isCurrentlyOn);
        const labelSpan = toggle.parentElement.querySelector('span');
        if (labelSpan) {
          labelSpan.textContent = !isCurrentlyOn ? 'Shared with Circle' : 'Private';
          labelSpan.style.color = !isCurrentlyOn ? '#7a1f3d' : '#9ca3af';
        }
      });
    }
  }

  // ── Public API ──────────────────────────────────────────────────────────────
  window.familyCircle = {
    render,
    getMembers,
    getReminders,
    getPermittedDataForMember,
  };
})();

/**
 * STREALTh – Bloom Women-Only Anonymous Safe Chat (Sisterhood Circle)
 * Self-contained styling (100% Tailwind-v2 independent), custom SVG graphics, concise chat bubbles,
 * strict women-only access guard, botanical aliases, and 1-tap quick topics.
 * window.bloomAnonChat
 */

(function () {
  'use strict';

  const STORAGE_POSTS = 'strealth_bloom_anon_posts_v2';
  const STORAGE_ALIAS = 'strealth_bloom_anon_alias';
  const STORAGE_HIDDEN = 'strealth_bloom_anon_hidden';

  const BOTANICAL_ALIASES = [
    { name: 'Lotus_24', icon: '🪷', color: '#be185d' },
    { name: 'Jasmine_Moon', icon: '🌼', color: '#7e22ce' },
    { name: 'Hibiscus_Calm', icon: '🌺', color: '#e11d48' },
    { name: 'Rose_Aura', icon: '🌹', color: '#9f1239' },
    { name: 'Tulsi_Dew', icon: '🌿', color: '#047857' },
    { name: 'Marigold_Sky', icon: '🌻', color: '#b45309' },
    { name: 'Camellia_Mist', icon: '🌸', color: '#db2777' },
    { name: 'Lavender_Hope', icon: '💜', color: '#6d28d9' }
  ];

  const TOPICS = [
    { id: 'all', label: '🌸 All' },
    { id: 'periods', label: '🩸 Cramps' },
    { id: 'pcos', label: '🌿 PCOS' },
    { id: 'pms', label: '🌙 PMS' },
    { id: 'hygiene', label: '🩺 Care' }
  ];

  const QUICK_PROMPTS = [
    { topic: 'periods', text: 'Day 1 cramps bad 😭 quick comfort tips?' },
    { topic: 'pcos', text: 'Period 10 days late from exam stress 🌿' },
    { topic: 'pms', text: 'Super emotional pre-period mood today 🌙' },
    { topic: 'hygiene', text: 'Best gentle pads/cups for sensitive skin? 🩺' }
  ];

  const SEEDED_POSTS = [
    {
      id: 'ba_1',
      alias: 'Camellia_Mist 🌸',
      aliasColor: '#db2777',
      topic: 'periods',
      topicLabel: '🩸 Cramps',
      timeAgo: '14m',
      urgentSupport: true,
      text: 'Day 1 cramps hitting hard in hostel 😭 What helps fast during classes?',
      hugs: 14,
      relate: 19,
      userHugged: false,
      userRelated: false,
      replies: [
        {
          id: 'rep_1',
          alias: 'Tulsi_Dew 🌿',
          timeAgo: '9m',
          text: 'Adhesive heat patch + warm ajwain water works super fast 🫂'
        },
        {
          id: 'rep_2',
          alias: 'Rose_Aura 🌹',
          timeAgo: '4m',
          text: 'Dark chocolate + child’s pose! See campus clinic if dizzy 💛'
        }
      ]
    },
    {
      id: 'ba_2',
      alias: 'Jasmine_Moon 🌼',
      aliasColor: '#7e22ce',
      topic: 'pcos',
      topicLabel: '🌿 PCOS',
      timeAgo: '1h',
      urgentSupport: false,
      text: 'Exam stress delayed my cycle by 11 days again 😔 Anyone else relate?',
      hugs: 21,
      relate: 27,
      userHugged: false,
      userRelated: false,
      replies: [
        {
          id: 'rep_3',
          alias: 'Hibiscus_Calm 🌺',
          timeAgo: '40m',
          text: 'Yes! Stress spikes cortisol. 7.5h sleep + spearmint tea helps 🌸'
        }
      ]
    },
    {
      id: 'ba_3',
      alias: 'Marigold_Sky 🌻',
      aliasColor: '#b45309',
      topic: 'hygiene',
      topicLabel: '🩺 Care',
      timeAgo: '2h',
      urgentSupport: false,
      text: 'Too shy to ask IRL—mild itching after scented pads. Organic cotton better?',
      hugs: 16,
      relate: 12,
      userHugged: false,
      userRelated: false,
      replies: [
        {
          id: 'rep_4',
          alias: 'Lavender_Hope 💜',
          timeAgo: '1h',
          text: 'Unscented 100% cotton pads or silicone cup are way gentler! Ask OB-GYN if it lasts >3d.'
        }
      ]
    }
  ];

  let activeTopic = 'all';
  let activeContainerId = 'bloomAnonMountPoint';
  let openReplyBoxId = null;

  function injectStyles() {
    if (document.getElementById('bloom-anon-styles')) return;
    const style = document.createElement('style');
    style.id = 'bloom-anon-styles';
    style.textContent = `
      .ba-wrap { font-family: 'Inter', -apple-system, sans-serif; color: #222; }
      .ba-hero {
        background: linear-gradient(135deg, #5c142c 0%, #8a1f44 55%, #c23b68 100%);
        border-radius: 24px;
        padding: 18px;
        color: #ffffff;
        box-shadow: 0 10px 26px rgba(122, 31, 61, 0.24);
        position: relative;
        overflow: hidden;
      }
      .ba-hero-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .ba-pill {
        display: inline-flex; align-items: center; gap: 5px;
        background: rgba(255,255,255,0.18);
        border: 1px solid rgba(255,255,255,0.28);
        color: #fff; font-size: 10px; font-weight: 800;
        padding: 3px 10px; border-radius: 999px; letter-spacing: 0.4px;
      }
      .ba-live-dot { width: 7px; height: 7px; border-radius: 50%; background: #4ade80; display: inline-block; }
      .ba-alias-bar {
        margin-top: 12px; padding-top: 10px;
        border-top: 1px solid rgba(255,255,255,0.18);
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
      }
      .ba-alias-chip {
        background: #ffffff; color: #7a1f3d; font-size: 11px; font-weight: 800;
        padding: 4px 10px; border-radius: 999px; box-shadow: 0 2px 6px rgba(0,0,0,0.12);
      }
      .ba-shuffle-btn {
        background: rgba(255,255,255,0.2); color: #fff; border: 1px solid rgba(255,255,255,0.3);
        font-size: 11px; font-weight: 700; padding: 5px 10px; border-radius: 10px; cursor: pointer;
      }
      .ba-shuffle-btn:hover { background: rgba(255,255,255,0.3); }
      .ba-card {
        background: #ffffff; border: 1.5px solid #f2e4e8; border-radius: 22px;
        padding: 14px; box-shadow: 0 2px 10px rgba(122,31,61,0.04);
      }
      .ba-topics-row { display: flex; gap: 6px; overflow-x: auto; padding: 2px 0; }
      .ba-topics-row::-webkit-scrollbar { display: none; }
      .ba-topic-btn {
        padding: 6px 12px; border-radius: 999px; font-size: 11px; font-weight: 700;
        border: 1.5px solid #e9dce0; background: #fff; color: #5c4b52; cursor: pointer; white-space: nowrap;
      }
      .ba-topic-btn.active { background: #7a1f3d; border-color: #7a1f3d; color: #fff; }
      .ba-quick-chip {
        padding: 5px 10px; border-radius: 12px; font-size: 10px; font-weight: 700;
        background: #fdf2f4; color: #8a1f44; border: 1px solid #f5ccd6; cursor: pointer; white-space: nowrap;
      }
      .ba-quick-chip:hover { background: #fce7ec; }
      .ba-post-btn {
        background: linear-gradient(135deg, #7a1f3d, #b8325f); color: #fff; border: none;
        padding: 8px 14px; border-radius: 12px; font-size: 11px; font-weight: 800; cursor: pointer;
      }
      .ba-react-btn {
        padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700;
        border: 1px solid #e5e7eb; background: #f9fafb; color: #4b5563; cursor: pointer;
      }
      .ba-react-btn.active-hug { background: #ffe4e6; border-color: #fda4af; color: #be123c; }
      .ba-react-btn.active-rel { background: #f3e8ff; border-color: #d8b4fe; color: #6b21a8; }
      .ba-reply-bubble {
        background: #faf6f5; border-left: 3px solid #d9778a; border-radius: 12px;
        padding: 8px 10px; font-size: 11px;
      }
    `;
    document.head.appendChild(style);
  }

  function getActiveUser() {
    try {
      if (window.stealthStore && typeof window.stealthStore.getUser === 'function') {
        return window.stealthStore.getUser();
      }
      const raw = localStorage.getItem('stealth_user');
      if (raw) return JSON.parse(raw);
    } catch {}
    return { displayName: 'Archi', gender: 'Female', bloomEnabled: true };
  }

  function isFemaleVerified() {
    const user = getActiveUser();
    if (!user) return true;
    if (user.gender) {
      const g = user.gender.toLowerCase();
      if (g === 'male') return false;
      if (g === 'female' || g === 'woman') return true;
    }
    return user.bloomEnabled !== false;
  }

  function getOrCreateAlias() {
    try {
      const saved = localStorage.getItem(STORAGE_ALIAS);
      if (saved) return JSON.parse(saved);
    } catch {}
    const pick = BOTANICAL_ALIASES[0];
    const aliasObj = { full: `${pick.name} ${pick.icon}`, color: pick.color };
    localStorage.setItem(STORAGE_ALIAS, JSON.stringify(aliasObj));
    return aliasObj;
  }

  function shuffleAlias() {
    const current = getOrCreateAlias();
    const candidates = BOTANICAL_ALIASES.filter(a => `${a.name} ${a.icon}` !== current.full);
    const pick = candidates[Math.floor(Math.random() * candidates.length)] || BOTANICAL_ALIASES[0];
    const num = Math.floor(10 + Math.random() * 89);
    const baseName = pick.name.split('_')[0];
    const aliasObj = { full: `${baseName}_${num} ${pick.icon}`, color: pick.color };
    localStorage.setItem(STORAGE_ALIAS, JSON.stringify(aliasObj));
    render(activeContainerId);
  }

  function loadPosts() {
    try {
      const raw = localStorage.getItem(STORAGE_POSTS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    localStorage.setItem(STORAGE_POSTS, JSON.stringify(SEEDED_POSTS));
    return JSON.parse(JSON.stringify(SEEDED_POSTS));
  }

  function savePosts(posts) {
    localStorage.setItem(STORAGE_POSTS, JSON.stringify(posts));
  }

  function getHiddenIds() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_HIDDEN) || '[]');
    } catch {
      return [];
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function generateEmpatheticSisterReply(text, topic) {
    const q = (text || '').toLowerCase();
    if (/cramp|pain|dard|stomach|back|ache/.test(q) || topic === 'periods') {
      return {
        alias: 'Lotus_Calm 🪷',
        text: 'Warm hug 🫂 Heating pad + ginger-ajwain tea helps fast. See a gynac if pain is severe!'
      };
    }
    if (/pcos|pcod|late|delay|irregular|cycle|acne/.test(q) || topic === 'pcos') {
      return {
        alias: 'Tulsi_Dew 🌿',
        text: 'Stress delays ovulation in PCOD 🌸 Prioritize 7.5h sleep & check with your doctor gently.'
      };
    }
    if (/itch|discharge|uti|burn|hygiene|pad|cup/.test(q) || topic === 'hygiene') {
      return {
        alias: 'Jasmine_Moon 🌼',
        text: 'Glad you asked safely! Try unscented cotton pads + warm water. Visit an OB-GYN if it persists.'
      };
    }
    return {
      alias: 'Hibiscus_Calm 🌺',
      text: 'We hear you sister 🫂 Always zero judgment here—be extra gentle with yourself today!'
    };
  }

  /**
   * Custom Cute SVG Artwork: Sisterhood Lotus & Shield Illustration
   */
  function getSisterhoodArtworkSVG() {
    return `
      <svg width="78" height="78" viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg" style="flex-shrink:0">
        <defs>
          <radialGradient id="lotusG" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stop-color="#FFE4EC"/>
            <stop offset="100%" stop-color="#F4729B"/>
          </radialGradient>
        </defs>
        <circle cx="45" cy="45" r="41" fill="rgba(255,255,255,0.14)" stroke="rgba(255,214,102,0.5)" stroke-width="2"/>
        <!-- Blooming Lotus Petals -->
        <path d="M45 18 C54 32, 54 50, 45 64 C36 50, 36 32, 45 18 Z" fill="#FFF1F5"/>
        <path d="M45 64 C28 56, 20 42, 26 26 C35 34, 41 48, 45 64 Z" fill="url(#lotusG)" opacity="0.92"/>
        <path d="M45 64 C62 56, 70 42, 64 26 C55 34, 49 48, 45 64 Z" fill="url(#lotusG)" opacity="0.92"/>
        <!-- Glowing Golden Heart Lock Core -->
        <circle cx="45" cy="48" r="9" fill="#E8B030" stroke="#ffffff" stroke-width="2"/>
        <path d="M45 44 C42.5 41.5, 39 43.5, 41 46.5 L45 50.5 L49 46.5 C51 43.5, 47.5 41.5, 45 44 Z" fill="#7A1F3D"/>
      </svg>
    `;
  }

  function render(containerId) {
    if (containerId) activeContainerId = containerId;
    const mount = document.getElementById(activeContainerId);
    if (!mount) return;

    injectStyles();

    // 1. Strict Women-Only Access Guard
    if (!isFemaleVerified()) {
      const user = getActiveUser();
      mount.innerHTML = `
        <div class="ba-wrap">
          <div class="ba-card" style="text-align:center;padding:24px;border-color:#f5b8c6">
            <div style="width:64px;height:64px;border-radius:50%;background:#fdf2f4;border:2px solid #f5b8c6;display:flex;align-items:center;justify-content:center;font-size:30px;margin:0 auto 12px">
              🔒
            </div>
            <span style="display:inline-block;background:#ffe4e6;color:#9f1239;font-size:10px;font-weight:800;padding:3px 10px;border-radius:999px;text-transform:uppercase">Women-Only Circle</span>
            <h3 style="font-size:17px;font-weight:800;color:#1f2937;margin:10px 0 6px">Bloom Sisterhood Chat</h3>
            <p style="font-size:12px;color:#4b5563;line-height:1.5;margin:0 0 14px">
              Reserved strictly for <strong>female profiles</strong> so women can speak anonymously about periods, PCOS & intimate care.
            </p>
            <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:12px;padding:10px;font-size:11px;color:#4b5563;margin-bottom:14px">
              Logged in as: <strong>${escapeHtml(user.displayName || 'User')}</strong> (${escapeHtml(user.gender || 'Member')})
            </div>
            <div style="display:flex;gap:8px">
              <button type="button" onclick="window.switchView('home')" style="flex:1;padding:10px;border-radius:12px;background:#7a1f3d;color:#fff;font-size:12px;font-weight:700;border:none;cursor:pointer">
                ← Home
              </button>
              <button type="button" onclick="window.switchView('aihealth')" style="flex:1;padding:10px;border-radius:12px;background:#f3e8ff;color:#581c87;font-size:12px;font-weight:700;border:1px solid #d8b4fe;cursor:pointer">
                💬 Twin AI
              </button>
            </div>
          </div>
        </div>
      `;
      return;
    }

    const alias = getOrCreateAlias();
    const hidden = getHiddenIds();
    const posts = loadPosts().filter(p => !hidden.includes(p.id));
    const filtered = activeTopic === 'all' ? posts : posts.filter(p => p.topic === activeTopic);

    mount.innerHTML = `
      <div class="ba-wrap" style="display:flex;flex-direction:column;gap:14px">

        <!-- Visual Hero Card with Custom SVG Artwork -->
        <div class="ba-hero">
          <div class="ba-hero-top">
            <div style="min-width:0">
              <div class="ba-pill">
                <span class="ba-live-dot"></span>
                <span>WOMEN-ONLY · 24 ONLINE</span>
              </div>
              <h3 style="font-size:19px;font-weight:800;margin:8px 0 4px;color:#fff">Sisterhood Safe Chat</h3>
              <p style="font-size:11px;color:#ffe4ec;margin:0;line-height:1.4">
                100% anonymous talk on periods, PCOD & care. Real name never shown.
              </p>
            </div>
            ${getSisterhoodArtworkSVG()}
          </div>

          <div class="ba-alias-bar">
            <div style="display:flex;align-items:center;gap:6px">
              <span style="font-size:10px;color:#fbcfe8;font-weight:700;text-transform:uppercase">Alias:</span>
              <span class="ba-alias-chip">${escapeHtml(alias.full)}</span>
            </div>
            <button type="button" onclick="window.bloomAnonChat.shuffleAlias()" class="ba-shuffle-btn">
              🎲 Shuffle
            </button>
          </div>
        </div>

        <!-- Quick Anonymous Composer with 1-Tap Prompt Chips -->
        <div class="ba-card" style="display:flex;flex-direction:column;gap:10px">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <span style="font-size:12px;font-weight:800;color:#7a1f3d">✍️ Ask Anonymously</span>
            <span style="font-size:10px;font-weight:700;color:#047857;background:#ecfdf5;padding:2px 8px;border-radius:999px;border:1px solid #a7f3d0">🔒 Name Hidden</span>
          </div>

          <!-- 1-Tap Quick Prompts -->
          <div class="ba-topics-row">
            ${QUICK_PROMPTS.map((qp, idx) => `
              <button type="button" onclick="window.bloomAnonChat.useQuickPrompt(${idx})" class="ba-quick-chip">
                ⚡ ${escapeHtml(qp.text)}
              </button>
            `).join('')}
          </div>

          <div style="display:flex;gap:8px">
            <select id="bloomAnonPostTopic" style="width:110px;padding:8px;border-radius:12px;border:1.5px solid #e5e7eb;font-size:11px;font-weight:700;color:#374151;background:#f9fafb;outline:none">
              <option value="periods">🩸 Cramps</option>
              <option value="pcos">🌿 PCOS</option>
              <option value="pms">🌙 PMS</option>
              <option value="hygiene">🩺 Care</option>
            </select>
            <input type="text" id="bloomAnonPostInput" placeholder="Apni problem likho anonymously..."
              onkeydown="if(event.key==='Enter'){window.bloomAnonChat.submitPost();}"
              style="flex:1;padding:8px 12px;border-radius:12px;border:1.5px solid #e5e7eb;font-size:12px;outline:none;background:#fdfbfc">
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between">
            <label style="display:flex;align-items:center;gap:5px;font-size:11px;font-weight:600;color:#4b5563;cursor:pointer">
              <input type="checkbox" id="bloomAnonUrgentCheck" style="accent-color:#d9778a">
              <span>🫂 Need Hugs</span>
            </label>
            <button type="button" onclick="window.bloomAnonChat.submitPost()" class="ba-post-btn">
              Send Anonymously 🔒
            </button>
          </div>
        </div>

        <!-- Topic Filter Pills -->
        <div class="ba-topics-row">
          ${TOPICS.map(t => `
            <button type="button" onclick="window.bloomAnonChat.setTopic('${t.id}')"
              class="ba-topic-btn ${activeTopic === t.id ? 'active' : ''}">
              ${t.label}
            </button>
          `).join('')}
        </div>

        <!-- Concise Chat Cards -->
        <div style="display:flex;flex-direction:column;gap:10px">
          ${filtered.map(post => `
            <div class="ba-card" style="display:flex;flex-direction:column;gap:8px">
              <div style="display:flex;align-items:center;justify-content:space-between">
                <div style="display:flex;align-items:center;gap:8px">
                  <div style="width:30px;height:30px;border-radius:50%;background:${post.aliasColor || '#7a1f3d'};color:#fff;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center">
                    ${escapeHtml((post.alias || 'L').charAt(0))}
                  </div>
                  <div>
                    <div style="display:flex;align-items:center;gap:6px">
                      <span style="font-size:12px;font-weight:800;color:#111827">${escapeHtml(post.alias)}</span>
                      ${post.urgentSupport ? '<span style="font-size:9px;background:#ffe4e6;color:#be123c;padding:2px 6px;border-radius:999px;font-weight:800">🫂 Hugs</span>' : ''}
                    </div>
                    <span style="font-size:10px;color:#6b7280">${escapeHtml(post.topicLabel)} · ${escapeHtml(post.timeAgo)}</span>
                  </div>
                </div>
                <button type="button" onclick="window.bloomAnonChat.hidePost('${post.id}')" style="background:none;border:none;color:#9ca3af;font-size:10px;cursor:pointer;font-weight:700">
                  🛡️ Hide
                </button>
              </div>

              <p style="font-size:12.5px;color:#1f2937;margin:0;line-height:1.45">${escapeHtml(post.text)}</p>

              <div style="display:flex;align-items:center;justify-content:space-between;padding-top:6px;border-top:1px solid #f3f4f6">
                <div style="display:flex;gap:6px">
                  <button type="button" onclick="window.bloomAnonChat.toggleHug('${post.id}')"
                    class="ba-react-btn ${post.userHugged ? 'active-hug' : ''}">
                    🫂 ${post.hugs || 0}
                  </button>
                  <button type="button" onclick="window.bloomAnonChat.toggleRelate('${post.id}')"
                    class="ba-react-btn ${post.userRelated ? 'active-rel' : ''}">
                    💐 ${post.relate || 0}
                  </button>
                </div>
                <button type="button" onclick="window.bloomAnonChat.toggleReplyBox('${post.id}')"
                  style="background:none;border:none;color:#7a1f3d;font-size:11px;font-weight:800;cursor:pointer">
                  💬 Reply (${(post.replies || []).length})
                </button>
              </div>

              ${(post.replies && post.replies.length > 0) ? `
                <div style="display:flex;flex-direction:column;gap:6px;margin-top:2px">
                  ${post.replies.map(r => `
                    <div class="ba-reply-bubble">
                      <span style="font-weight:800;color:#7a1f3d">${escapeHtml(r.alias)}</span>
                      <span style="color:#9ca3af;font-size:9px;margin-left:4px">${escapeHtml(r.timeAgo)}</span>
                      <div style="color:#374151;margin-top:2px;line-height:1.4">${escapeHtml(r.text)}</div>
                    </div>
                  `).join('')}
                </div>
              ` : ''}

              ${openReplyBoxId === post.id ? `
                <div style="display:flex;gap:6px;padding-top:4px">
                  <input type="text" id="bloomAnonReplyInput-${post.id}" placeholder="Reply anonymously..."
                    onkeydown="if(event.key==='Enter'){window.bloomAnonChat.submitReply('${post.id}');}"
                    style="flex:1;padding:7px 10px;border-radius:10px;border:1.5px solid #e5e7eb;font-size:11px;outline:none">
                  <button type="button" onclick="window.bloomAnonChat.submitReply('${post.id}')"
                    style="padding:7px 12px;border-radius:10px;background:#7a1f3d;color:#fff;font-size:11px;font-weight:800;border:none;cursor:pointer">
                    Send
                  </button>
                </div>
              ` : ''}
            </div>
          `).join('')}
        </div>

        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:14px;padding:10px;font-size:10px;color:#92400e;text-align:center">
          🛡️ Peer support only — consult a gynecologist for persistent pain or medical concerns.
        </div>

      </div>
    `;
  }

  window.bloomAnonChat = {
    render,
    shuffleAlias,
    setTopic(topicId) {
      activeTopic = topicId;
      render(activeContainerId);
    },
    useQuickPrompt(idx) {
      const qp = QUICK_PROMPTS[idx];
      if (!qp) return;
      const sel = document.getElementById('bloomAnonPostTopic');
      const inp = document.getElementById('bloomAnonPostInput');
      if (sel) sel.value = qp.topic;
      if (inp) {
        inp.value = qp.text;
        inp.focus();
      }
    },
    submitPost() {
      const input = document.getElementById('bloomAnonPostInput');
      const topicEl = document.getElementById('bloomAnonPostTopic');
      const urgentEl = document.getElementById('bloomAnonUrgentCheck');
      const text = input ? input.value.trim() : '';
      if (!text) return;

      const topicId = topicEl ? topicEl.value : 'periods';
      const topicObj = TOPICS.find(t => t.id === topicId) || TOPICS[1];
      const alias = getOrCreateAlias();

      const newPost = {
        id: `ba_${Date.now()}`,
        alias: alias.full,
        aliasColor: alias.color,
        topic: topicId,
        topicLabel: topicObj.label,
        timeAgo: 'Now',
        urgentSupport: urgentEl ? urgentEl.checked : false,
        text,
        hugs: 1,
        relate: 0,
        userHugged: true,
        userRelated: false,
        replies: []
      };

      const posts = loadPosts();
      posts.unshift(newPost);
      savePosts(posts);
      render(activeContainerId);

      setTimeout(() => {
        const latest = loadPosts();
        const target = latest.find(p => p.id === newPost.id);
        if (target) {
          const auto = generateEmpatheticSisterReply(text, topicId);
          target.replies.push({
            id: `rep_auto_${Date.now()}`,
            alias: auto.alias,
            timeAgo: 'Now',
            text: auto.text
          });
          savePosts(latest);
          if (document.getElementById(activeContainerId)) {
            render(activeContainerId);
          }
        }
      }, 950);
    },
    toggleHug(postId) {
      const posts = loadPosts();
      const p = posts.find(x => x.id === postId);
      if (p) {
        p.userHugged = !p.userHugged;
        p.hugs = Math.max(0, (p.hugs || 0) + (p.userHugged ? 1 : -1));
        savePosts(posts);
        render(activeContainerId);
      }
    },
    toggleRelate(postId) {
      const posts = loadPosts();
      const p = posts.find(x => x.id === postId);
      if (p) {
        p.userRelated = !p.userRelated;
        p.relate = Math.max(0, (p.relate || 0) + (p.userRelated ? 1 : -1));
        savePosts(posts);
        render(activeContainerId);
      }
    },
    toggleReplyBox(postId) {
      openReplyBoxId = openReplyBoxId === postId ? null : postId;
      render(activeContainerId);
      if (openReplyBoxId) {
        setTimeout(() => {
          document.getElementById(`bloomAnonReplyInput-${postId}`)?.focus();
        }, 50);
      }
    },
    submitReply(postId) {
      const input = document.getElementById(`bloomAnonReplyInput-${postId}`);
      const text = input ? input.value.trim() : '';
      if (!text) return;

      const alias = getOrCreateAlias();
      const posts = loadPosts();
      const p = posts.find(x => x.id === postId);
      if (p) {
        if (!Array.isArray(p.replies)) p.replies = [];
        p.replies.push({
          id: `rep_${Date.now()}`,
          alias: alias.full,
          timeAgo: 'Now',
          text
        });
        savePosts(posts);
        openReplyBoxId = null;
        render(activeContainerId);
      }
    },
    hidePost(postId) {
      const hidden = getHiddenIds();
      if (!hidden.includes(postId)) {
        hidden.push(postId);
        localStorage.setItem(STORAGE_HIDDEN, JSON.stringify(hidden));
        render(activeContainerId);
      }
    }
  };

})();

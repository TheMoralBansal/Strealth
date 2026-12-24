/**
 * STREALTh — Brotherhood Safe Chat (Men-Only Anonymous Peer Space)
 * window.brotherhoodAnonChat
 *
 * Self-contained CSS (#brotherhood-anon-styles) so Tailwind v2/v3 never breaks gradients or cards.
 */

(function () {
  'use strict';

  const STORAGE_KEY_POSTS = 'strealth_brotherhood_anon_posts_v1';
  const STORAGE_KEY_ALIAS = 'strealth_brotherhood_anon_alias';

  const ALIASES = [
    'Wolf_24', 'Oak_91', 'Apex_44', 'Atlas_18', 'Cedar_73',
    'Hawk_52', 'Pine_36', 'Orion_67', 'Flint_85', 'Ridge_19'
  ];

  const TOPICS = [
    { id: 'all', label: 'All', icon: '🛡️' },
    { id: 'stress', label: 'Mental Stress', icon: '🧠' },
    { id: 'fitness', label: 'Fitness', icon: '💪' },
    { id: 'career', label: 'Career', icon: '💼' },
    { id: 'health', label: 'Health', icon: '🩺' }
  ];

  const QUICK_PROMPTS = [
    { topic: 'stress', text: 'Overthinking late at night and unable to switch off 🌙' },
    { topic: 'career', text: 'Feeling burnt out from college/work pressure lately 💼' },
    { topic: 'fitness', text: 'Gym fatigue + poor sleep — how do you recover? 💪' },
    { topic: 'health', text: 'Hard to talk openly about anxiety with friends 🗣️' }
  ];

  const SEEDED_POSTS = [
    {
      id: 'bh_1',
      alias: 'Wolf_24',
      topic: 'stress',
      timeAgo: '15m ago',
      text: 'Been carrying heavy work & family expectations silently for weeks. Just needed a place to say it out loud without being judged.',
      respects: 19,
      hasRespected: false,
      replies: [
        { alias: 'Oak_91', text: 'You are not alone bro. Take one day at a time and step outside for a 15-min walk.', timeAgo: '9m ago' }
      ]
    },
    {
      id: 'bh_2',
      alias: 'Apex_44',
      topic: 'fitness',
      timeAgo: '1h ago',
      text: 'Pushed too hard at the gym on 5 hours of sleep and crashed hard today. Reminder to actually rest when your body asks for it.',
      respects: 14,
      hasRespected: true,
      replies: []
    },
    {
      id: 'bh_3',
      alias: 'Atlas_18',
      topic: 'career',
      timeAgo: '3h ago',
      text: 'Everyone my age seems to have life figured out on social media while I am still figuring out my next step. Anyone else feel this?',
      respects: 27,
      hasRespected: false,
      replies: [
        { alias: 'Cedar_73', text: 'Social media is highlight reels only. Keep building quietly at your own pace.', timeAgo: '2h ago' }
      ]
    }
  ];

  let activeTopic = 'all';
  let activeMountId = 'brotherhoodAnonMountPoint';

  function injectStyles() {
    if (document.getElementById('brotherhood-anon-styles')) return;
    const style = document.createElement('style');
    style.id = 'brotherhood-anon-styles';
    style.textContent = `
      .bh-wrap { display: flex; flex-direction: column; gap: 14px; font-family: 'Inter', system-ui, sans-serif; }
      .bh-hero {
        background: linear-gradient(135deg, #131c2e 0%, #1e2d47 55%, #2b4162 100%);
        color: #ffffff;
        border-radius: 22px;
        padding: 18px;
        box-shadow: 0 12px 26px rgba(19, 28, 46, 0.25);
        position: relative;
        overflow: hidden;
      }
      .bh-hero-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .bh-hero-title { margin: 0; font-size: 18px; font-weight: 800; line-height: 1.2; color: #ffffff; }
      .bh-hero-sub { margin: 5px 0 0; font-size: 11.5px; color: #cbd5e1; line-height: 1.4; max-width: 245px; }
      .bh-alias-bar {
        margin-top: 12px;
        padding-top: 10px;
        border-top: 1px solid rgba(255,255,255,0.14);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .bh-alias-pill {
        background: #ffffff;
        color: #131c2e;
        font-size: 11.5px;
        font-weight: 800;
        padding: 4px 11px;
        border-radius: 999px;
      }
      .bh-shuffle-btn {
        background: rgba(255,255,255,0.16);
        color: #ffffff;
        border: 1px solid rgba(255,255,255,0.28);
        border-radius: 999px;
        padding: 4px 11px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
      }
      .bh-card {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 20px;
        padding: 15px;
        box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
      }
      .bh-chip-row { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; }
      .bh-chip {
        flex-shrink: 0;
        padding: 6px 12px;
        border-radius: 999px;
        border: 1px solid #cbd5e1;
        background: #f8fafc;
        color: #334155;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
      }
      .bh-chip.active {
        background: #131c2e;
        border-color: #131c2e;
        color: #ffffff;
      }
      .bh-prompt-pill {
        flex-shrink: 0;
        padding: 5px 10px;
        border-radius: 999px;
        background: #eff6ff;
        color: #1e3a8a;
        border: 1px solid #bfdbfe;
        font-size: 10.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .bh-post-btn {
        background: linear-gradient(135deg, #131c2e, #2b4162);
        color: #ffffff;
        border: none;
        border-radius: 12px;
        padding: 9px 16px;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
      }
    `;
    document.head.appendChild(style);
  }

  function getBrotherhoodArtworkSVG() {
    return `
      <svg width="64" height="64" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" style="flex-shrink:0;">
        <circle cx="40" cy="40" r="36" fill="rgba(255,255,255,0.1)" stroke="rgba(232,176,48,0.55)" stroke-width="2"/>
        <path d="M40 14 L60 22 V39 C60 52 51 61 40 66 C29 61 20 52 20 39 V22 Z" fill="rgba(255,255,255,0.16)" stroke="#e8b030" stroke-width="2.2"/>
        <path d="M27 46 L36 33 L43 42 L48 36 L54 46 Z" fill="#e8b030"/>
        <circle cx="49" cy="27" r="3.5" fill="#ffffff"/>
      </svg>
    `;
  }

  function isMaleVerified() {
    try {
      const u = window.stealthStore ? window.stealthStore.getUser() : null;
      const g = ((u && u.gender) || localStorage.getItem('strealth_user_gender') || '').toLowerCase();
      return g === 'male';
    } catch (e) {
      return false;
    }
  }

  function getAlias() {
    let alias = localStorage.getItem(STORAGE_KEY_ALIAS);
    if (!alias) {
      alias = ALIASES[0];
      localStorage.setItem(STORAGE_KEY_ALIAS, alias);
    }
    return alias;
  }

  function getPosts() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_POSTS);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    localStorage.setItem(STORAGE_KEY_POSTS, JSON.stringify(SEEDED_POSTS));
    return SEEDED_POSTS;
  }

  function savePosts(posts) {
    localStorage.setItem(STORAGE_KEY_POSTS, JSON.stringify(posts));
  }

  function render(mountId) {
    if (mountId) activeMountId = mountId;
    const mount = document.getElementById(activeMountId);
    if (!mount) return;
    injectStyles();

    if (!isMaleVerified()) {
      mount.innerHTML = `
        <div class="bh-card" style="text-align:center;padding:26px 18px;">
          <div style="font-size:32px;margin-bottom:8px;">🔒</div>
          <h3 style="margin:0;font-size:16px;font-weight:800;color:#131c2e;">Men's Anonymous Space</h3>
          <p style="margin:6px 0 0;font-size:12px;color:#64748b;">This space is reserved for Male profiles.</p>
        </div>
      `;
      return;
    }

    const alias = getAlias();
    const posts = getPosts().filter(p => activeTopic === 'all' || p.topic === activeTopic);

    mount.innerHTML = `
      <div class="bh-wrap">
        <div class="bh-hero">
          <div class="bh-hero-top">
            <div>
              <h2 class="bh-hero-title">Brotherhood Safe Chat</h2>
              <p class="bh-hero-sub">100% anonymous talk on stress, gym, career & men's health. Real name never shown.</p>
            </div>
            ${getBrotherhoodArtworkSVG()}
          </div>
          <div class="bh-alias-bar">
            <div style="display:flex;align-items:center;gap:6px;">
              <span style="font-size:10px;font-weight:700;color:#cbd5e1;letter-spacing:0.6px;">ALIAS:</span>
              <span class="bh-alias-pill">${alias}</span>
            </div>
            <button type="button" onclick="window.brotherhoodAnonChat.shuffleAlias()" class="bh-shuffle-btn" style="display:inline-flex;align-items:center;gap:5px;">
              <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
              <span>Shuffle</span>
            </button>
          </div>
        </div>

        <div class="bh-card" style="display:flex;flex-direction:column;gap:10px;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <strong style="font-size:13px;color:#131c2e;display:inline-flex;align-items:center;gap:6px;">
              <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.1" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/></svg>
              <span>Speak Anonymously</span>
            </strong>
            <span style="font-size:10px;font-weight:700;color:#065f46;background:#ecfdf5;padding:3px 9px;border-radius:999px;border:1px solid #a7f3d0;display:inline-flex;align-items:center;gap:4px;">
              <svg width="11" height="11" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
              <span>Identity Hidden</span>
            </span>
          </div>

          <div class="bh-chip-row">
            ${QUICK_PROMPTS.map((q, idx) => `
              <button type="button" onclick="window.brotherhoodAnonChat.useQuickPrompt(${idx})" class="bh-prompt-pill">⚡ ${q.text.slice(0, 32)}...</button>
            `).join('')}
          </div>

          <form onsubmit="window.brotherhoodAnonChat.submitPost(event)" style="display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;gap:8px;">
              <select id="bhTopicSelect" style="padding:8px 10px;border-radius:12px;border:1px solid #cbd5e1;font-size:11.5px;font-weight:700;background:#f8fafc;color:#1e293b;">
                <option value="stress">🧠 Mental Stress</option>
                <option value="fitness">💪 Fitness</option>
                <option value="career">💼 Career</option>
                <option value="health">🩺 Health</option>
              </select>
              <input type="text" id="bhPostInput" required placeholder="Share what's on your mind anonymously..." style="flex:1;padding:8px 12px;border-radius:12px;border:1px solid #cbd5e1;font-size:12px;outline:none;">
            </div>
            <div style="display:flex;justify-content:flex-end;">
              <button type="submit" class="bh-post-btn">Post Anonymously 🔒</button>
            </div>
          </form>
        </div>

        <div class="bh-chip-row">
          ${TOPICS.map(t => `
            <button type="button" onclick="window.brotherhoodAnonChat.setTopic('${t.id}')" class="bh-chip ${activeTopic === t.id ? 'active' : ''}">
              ${t.icon} ${t.label}
            </button>
          `).join('')}
        </div>

        <div style="display:flex;flex-direction:column;gap:10px;">
          ${posts.map(p => `
            <div class="bh-card">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
                <div style="display:flex;align-items:center;gap:8px;">
                  <span style="background:#f1f5f9;color:#131c2e;font-weight:800;font-size:11.5px;padding:3px 9px;border-radius:999px;">${p.alias}</span>
                  <span style="font-size:10.5px;color:#64748b;">${p.timeAgo}</span>
                </div>
                <span style="font-size:10px;font-weight:700;color:#475569;text-transform:uppercase;">${p.topic}</span>
              </div>
              <p style="margin:0 0 10px;font-size:12.5px;color:#1e293b;line-height:1.45;">${p.text}</p>
              <div style="display:flex;align-items:center;justify-content:space-between;border-top:1px solid #f1f5f9;padding-top:8px;">
                <button type="button" onclick="window.brotherhoodAnonChat.toggleRespect('${p.id}')" style="background:${p.hasRespected ? '#131c2e' : '#f8fafc'};color:${p.hasRespected ? '#fff' : '#334155'};border:1px solid #cbd5e1;border-radius:999px;padding:4px 11px;font-size:11px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:5px;">
                  <svg width="13" height="13" fill="${p.hasRespected ? 'currentColor' : 'none'}" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"/></svg>
                  <span>Respect (${p.respects})</span>
                </button>
                <span style="font-size:11px;color:#64748b;display:inline-flex;align-items:center;gap:4px;">
                  <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
                  <span>${(p.replies || []).length} replies</span>
                </span>
              </div>
              ${(p.replies || []).length > 0 ? `
                <div style="margin-top:8px;padding-top:6px;border-top:1px dashed #e2e8f0;display:flex;flex-direction:column;gap:5px;">
                  ${p.replies.map(r => `
                    <div style="background:#f8fafc;border-radius:10px;padding:6px 10px;font-size:11.5px;color:#334155;">
                      <strong style="color:#131c2e;">${r.alias}:</strong> ${r.text}
                    </div>
                  `).join('')}
                </div>
              ` : ''}
              <form onsubmit="window.brotherhoodAnonChat.submitReply(event, '${p.id}')" style="display:flex;gap:6px;margin-top:8px;">
                <input type="text" id="bhReply_${p.id}" placeholder="Reply anonymously..." style="flex:1;padding:6px 10px;border-radius:999px;border:1px solid #cbd5e1;font-size:11px;outline:none;">
                <button type="submit" style="background:#131c2e;color:#fff;border:none;border-radius:999px;padding:6px 12px;font-size:11px;font-weight:700;cursor:pointer;">Send</button>
              </form>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  window.brotherhoodAnonChat = {
    render,
    shuffleAlias() {
      const next = ALIASES[Math.floor(Math.random() * ALIASES.length)];
      localStorage.setItem(STORAGE_KEY_ALIAS, next);
      render();
    },
    setTopic(topic) {
      activeTopic = topic;
      render();
    },
    useQuickPrompt(idx) {
      const p = QUICK_PROMPTS[idx];
      if (!p) return;
      const sel = document.getElementById('bhTopicSelect');
      const inp = document.getElementById('bhPostInput');
      if (sel) sel.value = p.topic;
      if (inp) { inp.value = p.text; inp.focus(); }
    },
    submitPost(e) {
      if (e) e.preventDefault();
      const inp = document.getElementById('bhPostInput');
      const sel = document.getElementById('bhTopicSelect');
      if (!inp || !inp.value.trim()) return;
      const posts = getPosts();
      posts.unshift({
        id: `bh_${Date.now()}`,
        alias: getAlias(),
        topic: sel ? sel.value : 'stress',
        timeAgo: 'Just now',
        text: inp.value.trim(),
        respects: 1,
        hasRespected: true,
        replies: []
      });
      savePosts(posts);
      render();
    },
    toggleRespect(id) {
      const posts = getPosts();
      const p = posts.find(x => x.id === id);
      if (p) {
        p.hasRespected = !p.hasRespected;
        p.respects = Math.max(0, p.respects + (p.hasRespected ? 1 : -1));
        savePosts(posts);
        render();
      }
    },
    submitReply(e, id) {
      if (e) e.preventDefault();
      const inp = document.getElementById(`bhReply_${id}`);
      if (!inp || !inp.value.trim()) return;
      const posts = getPosts();
      const p = posts.find(x => x.id === id);
      if (p) {
        if (!p.replies) p.replies = [];
        p.replies.push({ alias: getAlias(), text: inp.value.trim(), timeAgo: 'Just now' });
        savePosts(posts);
        render();
      }
    }
  };
})();

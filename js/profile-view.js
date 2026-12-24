/**
 * STREALTh — Instagram-Style User Profile & Followers/Following Module
 * window.profileViewEngine
 *
 * Features:
 * - Instagram-style profile header (Avatar, Posts, Followers, Following counts)
 * - Live interactive Followers / Following & Discover lists (Follow / Unfollow / Remove)
 * - Editable Bio & Profile quick controls (Theme/Settings + Account Switcher)
 * - 3-Column Photo Grid of User's Gather Posts
 */
(function () {
  'use strict';

  const DEFAULT_PEOPLE = [
    { id: 'maya_sharma', name: 'Maya Sharma', handle: '@maya_sharma', bio: 'Pilates & Matcha Lover ✨', color: '#0d9488', avatar: 'M', isFollower: true, isFollowing: true },
    { id: 'priya_p', name: 'Priya Patel', handle: '@priya_p', bio: 'Rooftop Yoga & Clean Eating 🌿', color: '#7c3aed', avatar: 'P', isFollower: true, isFollowing: true },
    { id: 'rohan_v', name: 'Rohan Verma', handle: '@rohan_v', bio: '5AM Runner & Code Builder ☕', color: '#ea580c', avatar: 'R', isFollower: true, isFollowing: false },
    { id: 'aarav_m', name: 'Aarav Mehta', handle: '@aarav_m', bio: 'Strength & Meal Prep 🥗', color: '#16a34a', avatar: 'A', isFollower: true, isFollowing: true },
    { id: 'kabir_s', name: 'Kabir Singh', handle: '@kabir_s', bio: 'Music, Lifting & Night Walks 🎧', color: '#2563eb', avatar: 'K', isFollower: false, isFollowing: true },
    { id: 'ananya_r', name: 'Ananya Rao', handle: '@ananya_rao', bio: 'Design + Calm Mornings 🎨', color: '#db2777', avatar: 'A', isFollower: true, isFollowing: false }
  ];

  let activeMountId = 'profileViewMountPoint';
  let activeTab = 'posts'; // 'posts' | 'followers' | 'following' | 'discover'
  let editingBio = false;

  function getActiveUser() {
    try {
      return (window.stealthStore && window.stealthStore.getUser()) ||
             JSON.parse(localStorage.getItem('stealth_user') || '{}');
    } catch (e) {
      return {};
    }
  }

  function getGraphKey() {
    const u = getActiveUser();
    const uid = (u && u.id) ? u.id : 'guest';
    return `strealth_social_graph_${uid}`;
  }

  function getBioKey() {
    const u = getActiveUser();
    const uid = (u && u.id) ? u.id : 'guest';
    return `strealth_profile_bio_${uid}`;
  }

  function getSocialGraph() {
    try {
      const raw = localStorage.getItem(getGraphKey());
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.people)) return parsed;
      }
    } catch (e) {}

    const seeded = {
      baseFollowersOffset: 124,
      baseFollowingOffset: 82,
      people: JSON.parse(JSON.stringify(DEFAULT_PEOPLE))
    };
    localStorage.setItem(getGraphKey(), JSON.stringify(seeded));
    return seeded;
  }

  function saveSocialGraph(graph) {
    localStorage.setItem(getGraphKey(), JSON.stringify(graph));
  }

  function getBioText(user) {
    const saved = localStorage.getItem(getBioKey());
    if (saved !== null) return saved;
    const goal = (user && user.goal) ? user.goal : 'Wellness & Real Connections';
    return `Living mindfully · ${goal} ✨`;
  }

  function getUserPosts(user) {
    try {
      const posts = JSON.parse(localStorage.getItem('gather_posts_v2') || '[]');
      if (!Array.isArray(posts)) return [];
      const uName = (user && user.displayName) ? user.displayName.toLowerCase() : '';
      return posts.filter(p => p && (p.isUserPost || p.authorId === 'me' || (uName && (p.authorName || '').toLowerCase() === uName)));
    } catch (e) {
      return [];
    }
  }

  function escapeHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function render(mountId) {
    if (mountId) activeMountId = mountId;
    const mount = document.getElementById(activeMountId);
    if (!mount) return;

    const user = getActiveUser();
    const name = user.displayName || 'Member';
    const handle = '@' + name.toLowerCase().replace(/[^a-z0-9]/g, '_').replace(/_+/g, '_');
    const initial = name.charAt(0).toUpperCase();
    const graph = getSocialGraph();
    const userPosts = getUserPosts(user);
    const bio = getBioText(user);

    const followersList = graph.people.filter(p => p.isFollower);
    const followingList = graph.people.filter(p => p.isFollowing);
    const totalFollowers = (graph.baseFollowersOffset || 0) + followersList.length;
    const totalFollowing = (graph.baseFollowingOffset || 0) + followingList.length;

    let stageLabel = 'Stage 2 · Fledgling';
    try {
      if (window.stealthStore) {
        const bd = window.stealthStore.calculateScoreBreakdown();
        const td = window.stealthStore.getTotalDaysLogged();
        const st = window.stealthStore.getTwinStage(bd.totalScore, td);
        stageLabel = `Stage ${st.stage} · ${st.name}`;
      }
    } catch (e) {}

    const avatarHtml = user.avatarUrl
      ? `<img src="${user.avatarUrl}" alt="${escapeHTML(name)}" style="width:100%;height:100%;object-fit:cover;border-radius:9999px;display:block;">`
      : `<span>${escapeHTML(initial)}</span>`;

    mount.innerHTML = `
      <div class="space-y-4">
        <!-- Instagram-Style Top Profile Header -->
        <div class="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs space-y-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-1.5">
              <span class="font-heading font-extrabold text-base text-gray-900">${escapeHTML(handle)}</span>
              <span class="bg-burgundy/10 text-burgundy text-[10px] font-bold px-2 py-0.5 rounded-full">✓ Verified</span>
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" onclick="window.switchView('privacy')" class="px-2.5 py-1 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-[11px] font-bold">
                ⚙️ Settings
              </button>
              <button type="button" onclick="window.strealthAuth && window.strealthAuth.openProfileModal()" class="px-2.5 py-1 rounded-xl bg-burgundy/10 text-burgundy text-[11px] font-bold">
                Account
              </button>
            </div>
          </div>

          <!-- Avatar + 3-Col Instagram Stats (Posts / Followers / Following) -->
          <div class="flex items-center gap-4">
            <div style="width:78px;height:78px;border-radius:9999px;padding:3px;background:linear-gradient(135deg,#7a1f3d,#d9778a,#e8b030);flex-shrink:0;box-shadow:0 6px 16px rgba(122,31,61,0.18);">
              <div style="width:100%;height:100%;border-radius:9999px;background:#fdf2f5;color:#7a1f3d;border:2.5px solid #ffffff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:26px;overflow:hidden;">
                ${avatarHtml}
              </div>
            </div>

            <div class="flex-1 grid grid-cols-3 text-center gap-1">
              <button type="button" onclick="window.profileViewEngine.setTab('posts')" class="p-1.5 rounded-2xl hover:bg-gray-50 transition-all">
                <div class="font-heading font-extrabold text-lg text-gray-900 leading-tight">${userPosts.length}</div>
                <div class="text-[11px] font-semibold text-gray-500">Posts</div>
              </button>
              <button type="button" onclick="window.profileViewEngine.setTab('followers')" class="p-1.5 rounded-2xl hover:bg-gray-50 transition-all ${activeTab === 'followers' ? 'bg-burgundy/10' : ''}">
                <div class="font-heading font-extrabold text-lg text-gray-900 leading-tight">${totalFollowers}</div>
                <div class="text-[11px] font-semibold text-gray-500">Followers</div>
              </button>
              <button type="button" onclick="window.profileViewEngine.setTab('following')" class="p-1.5 rounded-2xl hover:bg-gray-50 transition-all ${activeTab === 'following' ? 'bg-burgundy/10' : ''}">
                <div class="font-heading font-extrabold text-lg text-gray-900 leading-tight">${totalFollowing}</div>
                <div class="text-[11px] font-semibold text-gray-500">Following</div>
              </button>
            </div>
          </div>

          <!-- Name, Stage & Bio -->
          <div class="space-y-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <h2 class="font-heading font-extrabold text-sm text-gray-900">${escapeHTML(name)}</h2>
              <span class="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">🐣 ${escapeHTML(stageLabel)}</span>
            </div>

            ${editingBio ? `
              <form onsubmit="window.profileViewEngine.saveBio(event)" class="flex gap-1.5 pt-1">
                <input type="text" id="profileBioInput" value="${escapeHTML(bio)}" maxlength="120"
                       class="flex-1 p-2 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-burgundy outline-none">
                <button type="submit" class="px-3 py-1.5 rounded-xl bg-burgundy text-white text-xs font-bold">Save</button>
              </form>
            ` : `
              <p class="text-xs text-gray-600 leading-relaxed">${escapeHTML(bio)}</p>
            `}
          </div>

          <!-- Action Buttons Row -->
          <div class="grid grid-cols-2 gap-2 pt-1">
            <button type="button" onclick="window.profileViewEngine.toggleBioEdit()"
                    class="py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition-all">
              ${editingBio ? 'Cancel Edit' : '✏️ Edit Bio'}
            </button>
            <button type="button" onclick="window.gatherSocialEngine && window.gatherSocialEngine.openCreatePostModal()"
                    class="py-2 rounded-xl bg-burgundy hover:opacity-95 text-white text-xs font-bold shadow-xs transition-all">
              ➕ New Gather Post
            </button>
          </div>
        </div>

        <!-- Instagram-Style Section Tabs -->
        <div class="bg-card-bg p-1 rounded-2xl border border-gray-200 grid grid-cols-4 gap-1 text-[11px]">
          <button type="button" onclick="window.profileViewEngine.setTab('posts')"
                  class="py-2 rounded-xl font-bold transition-all ${activeTab === 'posts' ? 'bg-white text-burgundy shadow-xs' : 'text-gray-500'}">
            📸 Posts
          </button>
          <button type="button" onclick="window.profileViewEngine.setTab('followers')"
                  class="py-2 rounded-xl font-bold transition-all ${activeTab === 'followers' ? 'bg-white text-burgundy shadow-xs' : 'text-gray-500'}">
            Followers
          </button>
          <button type="button" onclick="window.profileViewEngine.setTab('following')"
                  class="py-2 rounded-xl font-bold transition-all ${activeTab === 'following' ? 'bg-white text-burgundy shadow-xs' : 'text-gray-500'}">
            Following
          </button>
          <button type="button" onclick="window.profileViewEngine.setTab('discover')"
                  class="py-2 rounded-xl font-bold transition-all ${activeTab === 'discover' ? 'bg-white text-burgundy shadow-xs' : 'text-gray-500'}">
            + Find
          </button>
        </div>

        <!-- Tab Body -->
        <div id="profileTabBodyContainer">
          ${renderTabBody(activeTab, graph, userPosts)}
        </div>
      </div>
    `;
  }

  function renderPersonRow(person, mode) {
    return `
      <div class="bg-white p-3 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between gap-2">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-10 h-10 rounded-full text-white font-bold text-sm flex items-center justify-center flex-shrink-0" style="background:${person.color};">
            ${escapeHTML(person.avatar)}
          </div>
          <div class="min-w-0">
            <div class="text-xs font-extrabold text-gray-900 truncate">${escapeHTML(person.name)}</div>
            <div class="text-[10.5px] text-gray-500 truncate">${escapeHTML(person.handle)} · ${escapeHTML(person.bio)}</div>
          </div>
        </div>
        <div class="flex items-center gap-1.5 flex-shrink-0">
          ${mode === 'followers' ? `
            <button type="button" onclick="window.profileViewEngine.toggleFollow('${person.id}')"
                    class="px-2.5 py-1 rounded-xl text-[11px] font-bold ${person.isFollowing ? 'bg-gray-100 text-gray-700' : 'bg-burgundy text-white'}">
              ${person.isFollowing ? 'Following' : 'Follow Back'}
            </button>
            <button type="button" onclick="window.profileViewEngine.removeFollower('${person.id}')"
                    class="px-2 py-1 rounded-xl bg-rose-50 text-rose-700 text-[10px] font-bold">
              Remove
            </button>
          ` : `
            <button type="button" onclick="window.profileViewEngine.toggleFollow('${person.id}')"
                    class="px-3 py-1 rounded-xl text-[11px] font-bold transition-all ${person.isFollowing ? 'bg-gray-100 text-gray-700 border border-gray-200' : 'bg-burgundy text-white shadow-xs'}">
              ${person.isFollowing ? 'Following ✓' : '+ Follow'}
            </button>
          `}
        </div>
      </div>
    `;
  }

  function renderTabBody(tab, graph, userPosts) {
    if (tab === 'followers') {
      const list = graph.people.filter(p => p.isFollower);
      if (!list.length) {
        return `<div class="bg-white rounded-3xl p-6 text-center text-xs text-gray-500 border border-gray-100">No recent followers in your active circle yet.</div>`;
      }
      return `<div class="space-y-2.5">${list.map(p => renderPersonRow(p, 'followers')).join('')}</div>`;
    }

    if (tab === 'following') {
      const list = graph.people.filter(p => p.isFollowing);
      if (!list.length) {
        return `<div class="bg-white rounded-3xl p-6 text-center text-xs text-gray-500 border border-gray-100">Not following anyone yet. Tap <strong>+ Find</strong> to connect!</div>`;
      }
      return `<div class="space-y-2.5">${list.map(p => renderPersonRow(p, 'following')).join('')}</div>`;
    }

    if (tab === 'discover') {
      return `<div class="space-y-2.5">${graph.people.map(p => renderPersonRow(p, 'discover')).join('')}</div>`;
    }

    // Default: Instagram 3-col Photo Grid of Posts
    if (!userPosts.length) {
      return `
        <div class="bg-white rounded-3xl p-6 text-center border border-gray-100 shadow-xs space-y-3">
          <div class="text-3xl">📸</div>
          <div>
            <h4 class="font-heading font-bold text-sm text-gray-900">Share Your First Gather Moment</h4>
            <p class="text-[11px] text-gray-500 mt-0.5">Posts you share on Gather Feed show up here on your Instagram grid.</p>
          </div>
          <button type="button" onclick="window.gatherSocialEngine && window.gatherSocialEngine.openCreatePostModal()"
                  class="px-4 py-2 rounded-xl bg-burgundy text-white text-xs font-bold shadow-xs">
            + Share First Post
          </button>
        </div>
      `;
    }

    return `
      <div class="grid grid-cols-3 gap-1.5">
        ${userPosts.map(p => `
          <div onclick="window.switchView('social')" class="aspect-square rounded-2xl overflow-hidden bg-gray-100 border border-gray-200 cursor-pointer relative group">
            ${p.imageUrl ? `<img src="${p.imageUrl}" alt="Post" class="w-full h-full object-cover">` : `<div class="w-full h-full flex items-center justify-center p-2 text-[10px] font-bold text-burgundy text-center bg-rose-50">${escapeHTML((p.caption || '').slice(0, 35))}</div>`}
          </div>
        `).join('')}
      </div>
    `;
  }

  window.profileViewEngine = {
    render,
    setTab(tab) {
      activeTab = tab;
      render();
    },
    toggleBioEdit() {
      editingBio = !editingBio;
      render();
    },
    saveBio(e) {
      if (e) e.preventDefault();
      const val = (document.getElementById('profileBioInput')?.value || '').trim();
      localStorage.setItem(getBioKey(), val || 'Living mindfully ✨');
      editingBio = false;
      render();
    },
    toggleFollow(personId) {
      const graph = getSocialGraph();
      const target = graph.people.find(p => p.id === personId);
      if (target) {
        target.isFollowing = !target.isFollowing;
        saveSocialGraph(graph);
        render();
      }
    },
    removeFollower(personId) {
      const graph = getSocialGraph();
      const target = graph.people.find(p => p.id === personId);
      if (target) {
        target.isFollower = false;
        saveSocialGraph(graph);
        render();
      }
    }
  };
})();

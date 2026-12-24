/**
 * STREALTh - Social Wellness App
 * Gather Social Engine (Instagram-Style Photo Feed + 24h Stories)
 * Stories, Photo Posts with Captions & Filters, Double-Tap Likes, Comments & Friend Profiles
 */

const GATHER_POSTS_STORAGE_KEY = 'gather_posts_v2';

const SEEDED_STORIES = [
  {
    id: "story_user",
    authorName: "Your Story",
    handle: "@you",
    avatar: "Y",
    isUser: true,
    hasStory: false,
    previewColor: "#7a1f3d"
  },
  {
    id: "story_maya",
    authorName: "Maya Sharma",
    handle: "@maya_sharma",
    avatar: "M",
    twinStage: 2,
    timeAgo: "2h ago",
    badge: "💧 Hydration Check",
    text: "8 glasses down! Hydration goal crushed today 💧✨",
    quote: "Small daily habits compound into lifelong vitality.",
    bgColor: "linear-gradient(135deg, #2a9d8f 0%, #1e6f66 100%)",
    emojis: ["💧", "🙌", "✨"],
    hasViewed: false
  },
  {
    id: "story_rohan",
    authorName: "Rohan Verma",
    handle: "@rohan_v",
    avatar: "R",
    twinStage: 1,
    timeAgo: "4h ago",
    badge: "🏃 Morning Run",
    text: "Morning 5K campus jog! Feeling super energized for the whole day ☀️",
    quote: "Showed up even when it was chilly.",
    bgColor: "linear-gradient(135deg, #e76f51 0%, #d94e34 100%)",
    emojis: ["🏃‍♂️", "🔥", "☀️"],
    hasViewed: false
  },
  {
    id: "story_priya",
    authorName: "Priya Patel",
    handle: "@priya_p",
    avatar: "P",
    twinStage: 3,
    timeAgo: "6h ago",
    badge: "🧘‍♀️ Sunset Yin Yoga",
    text: "Evening wind-down yoga session. Nervous system reset before tomorrow's lab 🌿",
    quote: "Rest is not laziness; it's restorative repair.",
    bgColor: "linear-gradient(135deg, #7a1f3d 0%, #5c142c 100%)",
    emojis: ["🧘‍♀️", "🌙", "💜"],
    hasViewed: false
  },
  {
    id: "story_aarav",
    authorName: "Aarav Mehta",
    handle: "@aarav_m",
    avatar: "A",
    twinStage: 2,
    timeAgo: "8h ago",
    badge: "🥗 Clean Bowl",
    text: "Fueling the body with color! Fresh homemade meal prep for the week 🥑",
    quote: "Eating well is a form of self-respect.",
    bgColor: "linear-gradient(135deg, #38b000 0%, #208b3a 100%)",
    emojis: ["🥑", "🌱", "🥗"],
    hasViewed: false
  }
];

const SEEDED_FRIENDS = {
  "maya_sharma": {
    id: "maya_sharma",
    name: "Maya Sharma",
    handle: "@maya_sharma",
    bio: "College sophomore · Matcha & Pilates · Making wellness social ✨",
    avatar: "M",
    twinStage: 2,
    twinStageName: "Fledgling",
    streak: 8,
    isCloseFriend: true,
    recentMilestones: ["Morning Berry Matcha Bowls", "Sunset Pilates Club", "Joined Campus Movement Circle"]
  },
  "rohan_v": {
    id: "rohan_v",
    name: "Rohan Verma",
    handle: "@rohan_v",
    bio: "CS Major · 5AM trail runner · Coffee before code ☕",
    avatar: "R",
    twinStage: 1,
    twinStageName: "Hatchling",
    streak: 4,
    isCloseFriend: false,
    recentMilestones: ["5K Trail Sunrise", "Morning Run Club"]
  },
  "priya_p": {
    id: "priya_p",
    name: "Priya Patel",
    handle: "@priya_p",
    bio: "Biotech junior · Rooftop yoga & slow mornings 🌅",
    avatar: "P",
    twinStage: 3,
    twinStageName: "Flyer",
    streak: 12,
    isCloseFriend: true,
    recentMilestones: ["Golden Hour Rooftop Flow", "10-Day Meditation Habit", "7.5h Sleep Rhythm"]
  }
};

function buildSeededPhotoDataUri(sceneType) {
  let svg = '';
  if (sceneType === 'rooftop_yoga') {
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ff9a76"/>
          <stop offset="48%" stop-color="#e85d75"/>
          <stop offset="100%" stop-color="#4e1633"/>
        </linearGradient>
        <radialGradient id="sun" cx="68%" cy="30%" r="42%">
          <stop offset="0%" stop-color="#fff4b8" stop-opacity="0.95"/>
          <stop offset="45%" stop-color="#ffb86b" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#ff758c" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="800" height="800" fill="url(#sky)"/>
      <circle cx="545" cy="240" r="260" fill="url(#sun)"/>
      <circle cx="545" cy="240" r="68" fill="#ffe89c"/>
      <path d="M0 590 Q240 535 480 570 T800 545 L800 800 L0 800 Z" fill="#3a0f25" opacity="0.72"/>
      <rect x="65" y="615" width="670" height="18" rx="9" fill="#f7c89c" opacity="0.28"/>
      <g transform="translate(400,505)" fill="#220815">
        <circle cx="0" cy="-98" r="24"/>
        <path d="M-12 -72 C-24 -30,-32 10,-28 45 L28 45 C32 10,24 -30,12 -72 Z"/>
        <path d="M-26 38 L-88 76 Q-98 86,-80 94 L-10 72 Z"/>
        <path d="M26 38 L88 76 Q98 86,80 94 L10 72 Z"/>
        <path d="M-18 -56 Q-75 -90,-65 -148" stroke="#220815" stroke-width="14" stroke-linecap="round" fill="none"/>
        <path d="M18 -56 Q75 -90,65 -148" stroke="#220815" stroke-width="14" stroke-linecap="round" fill="none"/>
      </g>
      <g fill="#fff5eb" opacity="0.85" font-family="Arial,sans-serif" font-weight="700">
        <rect x="38" y="38" width="210" height="38" rx="19" fill="rgba(0,0,0,0.34)"/>
        <text x="143" y="63" font-size="16" text-anchor="middle">GOLDEN HOUR FLOW</text>
      </g>
    </svg>`;
  } else if (sceneType === 'matcha_bowl') {
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
      <defs>
        <linearGradient id="table" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f7efe8"/>
          <stop offset="100%" stop-color="#e5d4c5"/>
        </linearGradient>
        <radialGradient id="smoothie" cx="45%" cy="40%" r="55%">
          <stop offset="0%" stop-color="#b4e197"/>
          <stop offset="55%" stop-color="#68b984"/>
          <stop offset="100%" stop-color="#3d8361"/>
        </radialGradient>
      </defs>
      <rect width="800" height="800" fill="url(#table)"/>
      <polygon points="0,0 520,0 240,800 0,800" fill="#ffffff" opacity="0.32"/>
      <circle cx="422" cy="422" r="245" fill="rgba(90,60,40,0.12)"/>
      <circle cx="400" cy="400" r="236" fill="#fffdf9" stroke="#e4d6c8" stroke-width="10"/>
      <circle cx="400" cy="400" r="196" fill="url(#smoothie)"/>
      <circle cx="310" cy="315" r="26" fill="#d63447"/>
      <circle cx="352" cy="290" r="22" fill="#e84a5f"/>
      <circle cx="290" cy="355" r="20" fill="#b8293d"/>
      <circle cx="490" cy="340" r="16" fill="#3a2f5e"/>
      <circle cx="518" cy="372" r="14" fill="#4b3f72"/>
      <circle cx="472" cy="382" r="15" fill="#2e254d"/>
      <ellipse cx="385" cy="485" rx="52" ry="18" transform="rotate(-18 385 485)" fill="#fff5d6"/>
      <ellipse cx="430" cy="470" rx="48" ry="16" transform="rotate(14 430 470)" fill="#ffe9a7"/>
      <path d="M405 255 Q435 220 455 258 Q425 282 405 255 Z" fill="#2a7b4f"/>
      <circle cx="675" cy="145" r="78" fill="#ffffff" stroke="#e6d7c9" stroke-width="8"/>
      <circle cx="675" cy="145" r="56" fill="#77b255"/>
      <circle cx="675" cy="145" r="34" fill="#d9f0c7" opacity="0.6"/>
      <rect x="38" y="38" width="215" height="38" rx="19" fill="rgba(45,35,30,0.65)"/>
      <text x="145" y="63" fill="#ffffff" font-family="Arial,sans-serif" font-weight="700" font-size="16" text-anchor="middle">MORNING MATCHA</text>
    </svg>`;
  } else {
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
      <defs>
        <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#193446"/>
          <stop offset="52%" stop-color="#487d7d"/>
          <stop offset="100%" stop-color="#f3b07c"/>
        </linearGradient>
      </defs>
      <rect width="800" height="800" fill="url(#dawn)"/>
      <circle cx="400" cy="390" r="115" fill="#ffe1a8" opacity="0.9"/>
      <path d="M0 490 Q180 410 380 475 T800 440 L800 800 L0 800 Z" fill="#1b4332"/>
      <path d="M0 575 Q260 515 520 565 T800 540 L800 800 L0 800 Z" fill="#122c21"/>
      <path d="M350 800 Q415 680 435 580 Q445 540 420 520 L452 520 Q475 565 462 630 Q445 710 490 800 Z" fill="#e9c496" opacity="0.88"/>
      <rect x="38" y="38" width="195" height="38" rx="19" fill="rgba(0,0,0,0.42)"/>
      <text x="135" y="63" fill="#ffffff" font-family="Arial,sans-serif" font-weight="700" font-size="16" text-anchor="middle">5:30 AM TRAIL RUN</text>
    </svg>`;
  }
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

class GatherSocialEngine {
  constructor() {
    this.currentTopicFilter = 'all';
    this.currentStoryIndex = 0;
    this.storyTimer = null;
    this.storyPhotoData = null;
    this.storyCameraStream = null;
    this.selectedStoryGradient = 'linear-gradient(135deg, #7a1f3d 0%, #d94e34 100%)';
    this.selectedStoryBadge = '💧 Hydration Streak';

    this.postPhotoData = null;
    this.postFilterCss = 'none';
    this.postCameraStream = null;

    this.injectStyles();
    this.initStorage();
  }

  injectStyles() {
    if (document.getElementById('gather-ig-styles')) return;
    const style = document.createElement('style');
    style.id = 'gather-ig-styles';
    style.textContent = `
      .ig-post-card {
        background: #ffffff;
        border: 1px solid #ece4e7;
        border-radius: 22px;
        overflow: hidden;
        box-shadow: 0 6px 20px rgba(45, 22, 32, 0.05);
      }
      .ig-post-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 14px;
      }
      .ig-avatar-ring {
        width: 38px;
        height: 38px;
        border-radius: 50%;
        padding: 2px;
        background: linear-gradient(135deg, #7a1f3d, #e85d75, #f2b749);
        flex-shrink: 0;
      }
      .ig-avatar-inner {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        background: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 800;
        font-size: 13px;
        color: #7a1f3d;
        border: 1.5px solid #ffffff;
      }
      .ig-media-wrap {
        position: relative;
        width: 100%;
        height: 310px;
        background: #171214;
        overflow: hidden;
        cursor: pointer;
        user-select: none;
      }
      .ig-media-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .ig-topic-pill {
        position: absolute;
        bottom: 10px;
        left: 10px;
        background: rgba(15, 10, 12, 0.62);
        backdrop-filter: blur(6px);
        color: #ffffff;
        font-size: 10px;
        font-weight: 700;
        padding: 4px 10px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.22);
      }
      .ig-heart-burst {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) scale(0);
        font-size: 68px;
        pointer-events: none;
        opacity: 0;
        transition: transform 0.28s cubic-bezier(0.2, 1.3, 0.4, 1), opacity 0.28s ease;
        filter: drop-shadow(0 8px 20px rgba(0, 0, 0, 0.4));
      }
      .ig-heart-burst.pop {
        transform: translate(-50%, -50%) scale(1.1);
        opacity: 1;
      }
      .ig-body {
        padding: 11px 14px 14px;
      }
      .ig-actions-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
      }
      .ig-action-btn {
        background: transparent;
        border: none;
        padding: 4px 6px 4px 0;
        font-size: 19px;
        cursor: pointer;
        line-height: 1;
        transition: transform 0.14s ease;
      }
      .ig-action-btn:active {
        transform: scale(1.22);
      }
      .ig-likes-line {
        font-size: 12px;
        font-weight: 800;
        color: #1f171a;
        margin-bottom: 5px;
      }
      .ig-caption-line {
        font-size: 12.5px;
        color: #2f262a;
        line-height: 1.45;
      }
      .ig-caption-handle {
        font-weight: 800;
        color: #1a1215;
        margin-right: 5px;
      }
      .ig-filter-chip {
        flex-shrink: 0;
        padding: 5px 11px;
        border-radius: 999px;
        border: 1px solid #e6dade;
        background: #faf7f8;
        color: #5b4d52;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
      }
      .ig-filter-chip.active {
        background: #7a1f3d;
        border-color: #7a1f3d;
        color: #ffffff;
      }
    `;
    document.head.appendChild(style);
  }

  initStorage() {
    try {
      const savedUserStory = JSON.parse(localStorage.getItem('gather_user_story'));
      if (savedUserStory && savedUserStory.hasStory) {
        SEEDED_STORIES[0] = savedUserStory;
      }
    } catch (e) {}

    if (!localStorage.getItem(GATHER_POSTS_STORAGE_KEY)) {
      const initialPosts = [
        {
          id: "post_priya_ig_1",
          authorName: "Priya Patel",
          handle: "priya_p",
          avatar: "P",
          location: "Rishikesh Rooftop",
          timeAgo: "2 hours ago",
          topic: "lifestyle",
          audience: "Close friends",
          imageUrl: buildSeededPhotoDataUri('rooftop_yoga'),
          filterCss: "none",
          caption: "Golden hour rooftop flow + calm breathwork before clinic rounds 🌅🧘‍♀️ #MorningGlow #SlowLiving",
          likesCount: 42,
          hasLiked: true,
          isBookmarked: false,
          comments: [
            { id: "c1", author: "Maya Sharma", avatar: "M", text: "Unreal sunset view Priya!! 😍✨", timeAgo: "1h ago" },
            { id: "c2", author: "Aarav Mehta", avatar: "A", text: "Need to join your next evening flow 🌅", timeAgo: "40m ago" }
          ]
        },
        {
          id: "post_maya_ig_2",
          authorName: "Maya Sharma",
          handle: "maya_sharma",
          avatar: "M",
          location: "Home Kitchen",
          timeAgo: "5 hours ago",
          topic: "nutrition",
          audience: "Close friends",
          imageUrl: buildSeededPhotoDataUri('matcha_bowl'),
          filterCss: "none",
          caption: "Whipped up a chilled berry matcha smoothie bowl with extra chia seeds 🍓🍵 #CleanFuel #SelfCare",
          likesCount: 31,
          hasLiked: false,
          isBookmarked: true,
          comments: [
            { id: "c3", author: "Rohan Verma", avatar: "R", text: "Drop the recipe! Looks cafe level 🔥", timeAgo: "3h ago" }
          ]
        },
        {
          id: "post_rohan_ig_3",
          authorName: "Rohan Verma",
          handle: "rohan_v",
          avatar: "R",
          location: "Pine Ridge Trail",
          timeAgo: "Yesterday",
          topic: "fitness",
          audience: "All friends",
          imageUrl: buildSeededPhotoDataUri('trail_run'),
          filterCss: "none",
          caption: "5:30 AM misty trail run hit different today. Best reset before coding all day 🌲🏃‍♂️ #DailyMove",
          likesCount: 24,
          hasLiked: false,
          isBookmarked: false,
          comments: [
            { id: "c4", author: "Priya Patel", avatar: "P", text: "Early bird energy! Respect 💪✨", timeAgo: "18h ago" }
          ]
        }
      ];
      localStorage.setItem(GATHER_POSTS_STORAGE_KEY, JSON.stringify(initialPosts));
    }
  }

  getPosts() {
    try {
      return JSON.parse(localStorage.getItem(GATHER_POSTS_STORAGE_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  savePosts(posts) {
    localStorage.setItem(GATHER_POSTS_STORAGE_KEY, JSON.stringify(posts));
  }

  /**
   * Render horizontal stories bar at top of Gather (Preserved)
   */
  renderStoriesBar() {
    const container = document.getElementById('gatherStoriesBar');
    if (!container) return;

    container.innerHTML = SEEDED_STORIES.map((s, idx) => {
      if (s.isUser) {
        if (s.hasStory) {
          return `
            <div onclick="window.gatherSocialEngine.openStoryViewer(0)" class="flex flex-col items-center space-y-1.5 cursor-pointer flex-shrink-0 group" title="View your 24h Story">
              <div class="relative w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-burgundy via-rose to-gold flex items-center justify-center group-hover:scale-105 transition-transform shadow-xs">
                <div class="w-full h-full rounded-full bg-white flex items-center justify-center font-bold text-burgundy text-base border-2 border-white">
                  A
                </div>
                <span class="absolute bottom-0 right-0 w-5 h-5 bg-emerald-500 text-white rounded-full flex items-center justify-center text-[10px] font-black border-2 border-white shadow-xs">✓</span>
              </div>
              <span class="text-[11px] font-bold text-burgundy max-w-[64px] truncate text-center">Your Story</span>
            </div>
          `;
        }
        return `
          <div onclick="window.gatherSocialEngine.openStoryCreatorModal()" class="flex flex-col items-center space-y-1.5 cursor-pointer flex-shrink-0 group" title="Post to Your 24h Story">
            <div class="relative w-16 h-16 rounded-full p-0.5 border-2 border-dashed border-burgundy flex items-center justify-center bg-burgundy/5 group-hover:scale-105 transition-transform">
              <div class="w-full h-full rounded-full bg-burgundy/10 flex items-center justify-center font-bold text-burgundy text-base">
                A
              </div>
              <span class="absolute bottom-0 right-0 w-5 h-5 bg-burgundy text-white rounded-full flex items-center justify-center text-xs font-extrabold border-2 border-white shadow-xs">+</span>
            </div>
            <span class="text-[11px] font-semibold text-gray-700 max-w-[64px] truncate text-center">Your Story</span>
          </div>
        `;
      }

      const ringBorder = s.hasViewed ? 'border-gray-200' : 'border-rose ring-2 ring-rose/30';
      return `
        <div onclick="window.gatherSocialEngine.openStoryViewer(${idx})" class="flex flex-col items-center space-y-1.5 cursor-pointer flex-shrink-0 group">
          <div class="w-16 h-16 rounded-full p-0.5 border-2 ${ringBorder} flex items-center justify-center bg-white group-hover:scale-105 transition-transform shadow-xs">
            <div class="w-full h-full rounded-full bg-gradient-to-tr from-burgundy/15 to-gold/20 flex items-center justify-center font-bold text-gray-800 text-sm">
              ${s.avatar}
            </div>
          </div>
          <span class="text-[11px] font-semibold text-gray-700 max-w-[64px] truncate text-center">${s.authorName.split(' ')[0]}</span>
        </div>
      `;
    }).join('');
  }

  formatTopicTag(topic) {
    if (topic === 'nutrition') return '🥗 Meals & Glow';
    if (topic === 'fitness') return '🧘 Movement';
    return '✨ Lifestyle';
  }

  /**
   * Render Instagram-Style Photo Feed
   */
  renderFeed(topicFilter = 'all') {
    this.currentTopicFilter = topicFilter;
    const container = document.getElementById('gatherFeedContainer');
    if (!container) return;

    let posts = this.getPosts();
    if (topicFilter !== 'all') {
      posts = posts.filter(p => p.topic === topicFilter);
    }

    if (posts.length === 0) {
      container.innerHTML = `
        <div class="bg-white rounded-2xl p-6 text-center border border-gray-100 shadow-xs">
          <span style="font-size:32px;display:block;margin-bottom:6px;">📸</span>
          <h4 class="font-bold text-sm text-gray-800">No photos in this feed yet</h4>
          <p class="text-xs text-gray-500 mt-1">Share your first photo & caption with your circle.</p>
          <button onclick="window.gatherSocialEngine.openCreatePostModal()" style="margin-top:12px;padding:8px 16px;background:#7a1f3d;color:#fff;border-radius:12px;font-size:12px;font-weight:700;border:none;cursor:pointer;">
            + Share Photo
          </button>
        </div>
      `;
      return;
    }

    container.innerHTML = posts.map(post => {
      const comments = post.comments || [];
      const commentsCount = comments.length;
      const cleanHandle = (post.handle || post.authorName.toLowerCase().replace(/\s+/g, '_')).replace(/^@/, '');

      const commentsHtml = comments.map(c => `
        <div style="display:flex;align-items:flex-start;gap:8px;padding:6px 0;border-top:1px solid #f7f3f4;">
          <div style="width:24px;height:24px;border-radius:50%;background:#f7e8ed;color:#7a1f3d;font-weight:800;font-size:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            ${c.avatar}
          </div>
          <div style="flex:1;font-size:11.5px;line-height:1.35;">
            <span style="font-weight:800;color:#1b1416;margin-right:4px;">${c.author}</span>
            <span style="color:#382e32;">${c.text}</span>
            <span style="display:block;font-size:10px;color:#9b8e93;margin-top:2px;">${c.timeAgo}</span>
          </div>
        </div>
      `).join('');

      const filterStyle = post.filterCss && post.filterCss !== 'none' ? `filter:${post.filterCss};` : '';

      return `
        <article class="ig-post-card" data-post-id="${post.id}">
          <!-- Instagram Post Header -->
          <div class="ig-post-header">
            <div style="display:flex;align-items:center;gap:10px;cursor:pointer;" onclick="window.gatherSocialEngine.openProfileByAuthor('${post.authorName}')">
              <div class="ig-avatar-ring">
                <div class="ig-avatar-inner">${post.avatar || post.authorName.charAt(0)}</div>
              </div>
              <div>
                <div style="display:flex;align-items:center;gap:5px;">
                  <h4 style="font-size:12.5px;font-weight:800;color:#1b1316;margin:0;">${post.authorName}</h4>
                  <span style="font-size:10px;color:#8e8085;">@${cleanHandle}</span>
                </div>
                <div style="font-size:10.5px;color:#7d6f74;margin-top:1px;">
                  ${post.location ? `📍 ${post.location} · ` : ''}${post.timeAgo} · ${post.audience || 'Circle'}
                </div>
              </div>
            </div>

            <div style="display:flex;align-items:center;gap:4px;">
              <button type="button" onclick="window.gatherSocialEngine.deletePost('${post.id}')" style="background:transparent;border:none;padding:5px;cursor:pointer;font-size:13px;color:#9a8b90;" title="Delete post">🗑️</button>
            </div>
          </div>

          <!-- Instagram Full-Width Photo Frame -->
          <div class="ig-media-wrap" ondblclick="window.gatherSocialEngine.handleMediaDoubleTap('${post.id}', this)">
            <img src="${post.imageUrl}" alt="Gather post by ${post.authorName}" class="ig-media-img" style="${filterStyle}">
            <span class="ig-topic-pill">${this.formatTopicTag(post.topic)}</span>
            <span class="ig-heart-burst">❤️</span>
          </div>

          <!-- Action Bar, Likes, Caption & Comments -->
          <div class="ig-body">
            <div class="ig-actions-row">
              <div style="display:flex;align-items:center;gap:14px;">
                <button type="button" class="ig-action-btn" onclick="window.gatherSocialEngine.toggleLike('${post.id}')" title="Like" style="color:${post.hasLiked ? '#e11d48' : '#1f171a'};display:flex;align-items:center;">
                  <svg width="22" height="22" fill="${post.hasLiked ? 'currentColor' : 'none'}" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
                </button>
                <button type="button" class="ig-action-btn" onclick="window.gatherSocialEngine.focusComment('${post.id}')" title="Comment" style="color:#1f171a;display:flex;align-items:center;">
                  <svg width="21" height="21" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
                </button>
                <button type="button" class="ig-action-btn" onclick="window.gatherSocialEngine.sharePostToast('${post.authorName}')" title="Share" style="color:#1f171a;display:flex;align-items:center;">
                  <svg width="21" height="21" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/></svg>
                </button>
              </div>
              <button type="button" class="ig-action-btn" onclick="window.gatherSocialEngine.toggleBookmark('${post.id}')" title="Save post" style="color:${post.isBookmarked ? '#7a1f3d' : '#1f171a'};display:flex;align-items:center;">
                <svg width="21" height="21" fill="${post.isBookmarked ? 'currentColor' : 'none'}" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/></svg>
              </button>
            </div>

            <div class="ig-likes-line">${post.likesCount} ${post.likesCount === 1 ? 'like' : 'likes'}</div>

            <div class="ig-caption-line">
              <span class="ig-caption-handle">@${cleanHandle}</span>${post.caption || ''}
            </div>

            ${commentsCount > 0 ? `
              <button type="button" onclick="window.gatherSocialEngine.toggleCommentsView('${post.id}')" style="background:transparent;border:none;padding:0;margin-top:6px;font-size:11px;font-weight:700;color:#85767c;cursor:pointer;">
                View ${commentsCount} ${commentsCount === 1 ? 'comment' : 'comments'}
              </button>
            ` : ''}

            <div id="comments_box_${post.id}" style="margin-top:8px;">
              <div id="comments_list_${post.id}">
                ${commentsHtml}
              </div>

              <form onsubmit="window.gatherSocialEngine.submitComment(event, '${post.id}')" style="display:flex;align-items:center;gap:6px;margin-top:8px;">
                <input type="text" id="comment_input_${post.id}" placeholder="Add a comment..." 
                       style="flex:1;background:#faf7f8;border:1px solid #eadfe3;border-radius:999px;padding:7px 12px;font-size:11.5px;outline:none;">
                <button type="submit" style="background:#7a1f3d;color:#ffffff;border:none;border-radius:999px;padding:7px 13px;font-size:11px;font-weight:800;cursor:pointer;">
                  Post
                </button>
              </form>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  handleMediaDoubleTap(postId, containerEl) {
    const heart = containerEl && containerEl.querySelector('.ig-heart-burst');
    if (heart) {
      heart.classList.add('pop');
      setTimeout(() => heart.classList.remove('pop'), 650);
    }
    const posts = this.getPosts();
    const p = posts.find(item => item.id === postId);
    if (p && !p.hasLiked) {
      p.hasLiked = true;
      p.likesCount++;
      this.savePosts(posts);
      setTimeout(() => this.renderFeed(this.currentTopicFilter), 420);
    }
  }

  focusComment(postId) {
    const box = document.getElementById(`comments_box_${postId}`);
    if (box) box.classList.remove('hidden');
    const inp = document.getElementById(`comment_input_${postId}`);
    if (inp) inp.focus();
  }

  sharePostToast(authorName) {
    this.showToast(`Shared ${authorName}'s post link to circle! ✈️`);
  }

  toggleLike(postId) {
    const posts = this.getPosts();
    const p = posts.find(item => item.id === postId);
    if (p) {
      if (p.hasLiked) {
        p.likesCount = Math.max(0, p.likesCount - 1);
        p.hasLiked = false;
      } else {
        p.likesCount++;
        p.hasLiked = true;
      }
      this.savePosts(posts);
      this.renderFeed(this.currentTopicFilter);
    }
  }

  toggleCare(postId) {
    this.toggleLike(postId);
  }

  toggleBookmark(postId) {
    const posts = this.getPosts();
    const p = posts.find(item => item.id === postId);
    if (p) {
      p.isBookmarked = !p.isBookmarked;
      this.savePosts(posts);
      this.renderFeed(this.currentTopicFilter);
      this.showToast(p.isBookmarked ? "Post saved 🔖" : "Removed from saved");
    }
  }

  toggleCommentsView(postId) {
    const box = document.getElementById(`comments_box_${postId}`);
    if (box) box.classList.toggle('hidden');
  }

  submitComment(e, postId) {
    e.preventDefault();
    const input = document.getElementById(`comment_input_${postId}`);
    if (!input || !input.value.trim()) return;

    const posts = this.getPosts();
    const p = posts.find(item => item.id === postId);
    if (p) {
      if (!p.comments) p.comments = [];
      const userName = window.stealthStore ? window.stealthStore.getUser().displayName : 'You';
      p.comments.push({
        id: `c_${Date.now()}`,
        author: userName,
        avatar: userName.charAt(0).toUpperCase(),
        text: input.value.trim(),
        timeAgo: "Just now"
      });
      this.savePosts(posts);
      input.value = '';
      this.renderFeed(this.currentTopicFilter);
      this.showToast("Comment posted! 💬");
    }
  }

  /**
   * Create Instagram Photo Post Flow
   */
  openCreatePostModal() {
    this.clearPostMedia();
    this.postFilterCss = 'none';
    const cap = document.getElementById('inputGatherCaption');
    const loc = document.getElementById('inputGatherLocation');
    if (cap) cap.value = '';
    if (loc) loc.value = '';
    document.querySelectorAll('#gatherPostFilterChips .ig-filter-chip').forEach((btn, idx) => {
      btn.classList.toggle('active', idx === 0);
    });
    const modal = document.getElementById('gatherCreatePostModal');
    if (modal) modal.classList.remove('hidden');
  }

  closeCreatePostModal() {
    this.stopPostCamera();
    const modal = document.getElementById('gatherCreatePostModal');
    if (modal) modal.classList.add('hidden');
  }

  clearPostMedia() {
    this.postPhotoData = null;
    this.stopPostCamera();
    const img = document.getElementById('gatherPostImgPreview');
    const empty = document.getElementById('gatherPostEmptyStage');
    const clearBtn = document.getElementById('gatherPostClearMediaBtn');
    const fileInput = document.getElementById('gatherPostFileInput');
    if (img) {
      img.src = '';
      img.style.filter = 'none';
      img.classList.add('hidden');
    }
    if (empty) empty.classList.remove('hidden');
    if (clearBtn) clearBtn.classList.add('hidden');
    if (fileInput) fileInput.value = '';
  }

  handlePostFileSelected(event) {
    const file = event.target && event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const rawData = e.target.result;
      const tempImg = new Image();
      tempImg.onload = () => {
        const maxDim = 900;
        let w = tempImg.width || 720;
        let h = tempImg.height || 720;
        if (w > maxDim || h > maxDim) {
          if (w >= h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(tempImg, 0, 0, w, h);
        this.applyLoadedPostImage(canvas.toDataURL('image/jpeg', 0.84));
      };
      tempImg.onerror = () => this.applyLoadedPostImage(rawData);
      tempImg.src = rawData;
    };
    reader.readAsDataURL(file);
  }

  applyLoadedPostImage(dataUrl) {
    this.stopPostCamera();
    this.postPhotoData = dataUrl;
    const img = document.getElementById('gatherPostImgPreview');
    const empty = document.getElementById('gatherPostEmptyStage');
    const clearBtn = document.getElementById('gatherPostClearMediaBtn');
    if (img) {
      img.src = dataUrl;
      img.style.filter = this.postFilterCss || 'none';
      img.classList.remove('hidden');
    }
    if (empty) empty.classList.add('hidden');
    if (clearBtn) clearBtn.classList.remove('hidden');
    this.showToast('Photo ready! Now add your caption ✨');
  }

  async startPostCamera() {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera unavailable');
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      this.postCameraStream = stream;
      const video = document.getElementById('gatherPostVideoElement');
      const img = document.getElementById('gatherPostImgPreview');
      const empty = document.getElementById('gatherPostEmptyStage');
      const captureBtn = document.getElementById('gatherPostCaptureBtn');
      const clearBtn = document.getElementById('gatherPostClearMediaBtn');
      if (video) {
        video.srcObject = stream;
        video.classList.remove('hidden');
      }
      if (img) img.classList.add('hidden');
      if (empty) empty.classList.add('hidden');
      if (clearBtn) clearBtn.classList.add('hidden');
      if (captureBtn) captureBtn.classList.remove('hidden');
    } catch (err) {
      this.applyLoadedPostImage(buildSeededPhotoDataUri('rooftop_yoga'));
      this.showToast('Sample photo loaded! Or pick any image from Gallery 📸');
    }
  }

  capturePostCameraPhoto() {
    const video = document.getElementById('gatherPostVideoElement');
    if (video && this.postCameraStream) {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 720;
      canvas.height = video.videoHeight || 720;
      canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
      this.applyLoadedPostImage(canvas.toDataURL('image/jpeg', 0.85));
    }
  }

  stopPostCamera() {
    if (this.postCameraStream) {
      this.postCameraStream.getTracks().forEach(t => t.stop());
      this.postCameraStream = null;
    }
    const video = document.getElementById('gatherPostVideoElement');
    const captureBtn = document.getElementById('gatherPostCaptureBtn');
    if (video) {
      video.srcObject = null;
      video.classList.add('hidden');
    }
    if (captureBtn) captureBtn.classList.add('hidden');
  }

  setPostFilter(filterCss, btnEl) {
    this.postFilterCss = filterCss || 'none';
    const img = document.getElementById('gatherPostImgPreview');
    if (img) img.style.filter = this.postFilterCss;
    document.querySelectorAll('#gatherPostFilterChips .ig-filter-chip').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
  }

  appendPostTag(tag) {
    const cap = document.getElementById('inputGatherCaption');
    if (!cap) return;
    cap.value = cap.value ? `${cap.value.trim()} ${tag}` : tag;
    cap.focus();
  }

  submitNewPost(e) {
    e.preventDefault();
    if (!this.postPhotoData) {
      this.showToast('Please upload or capture a photo first 📸');
      const box = document.getElementById('gatherPostPreviewBox');
      if (box) {
        box.style.borderColor = '#e11d48';
        setTimeout(() => { box.style.borderColor = '#e2d4d9'; }, 1400);
      }
      return;
    }

    const captionEl = document.getElementById('inputGatherCaption');
    const locationEl = document.getElementById('inputGatherLocation');
    const topicEl = document.getElementById('selectGatherTopic');

    const caption = captionEl ? captionEl.value.trim() : '';
    const location = locationEl ? locationEl.value.trim() : '';
    const topic = topicEl ? topicEl.value : 'lifestyle';
    const audience = document.querySelector('input[name="gatherAudience"]:checked')?.value || 'Close friends';

    const user = window.stealthStore ? window.stealthStore.getUser() : { displayName: 'Member' };
    const cleanName = user.displayName || 'Member';
    const handle = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '_');

    const newPost = {
      id: `post_user_${Date.now()}`,
      authorName: cleanName,
      handle: handle,
      avatar: cleanName.charAt(0).toUpperCase(),
      location: location,
      timeAgo: "Just now",
      topic: topic,
      audience: audience,
      imageUrl: this.postPhotoData,
      filterCss: this.postFilterCss || 'none',
      caption: caption,
      likesCount: 1,
      hasLiked: true,
      isBookmarked: false,
      comments: []
    };

    const posts = this.getPosts();
    posts.unshift(newPost);
    try {
      this.savePosts(posts);
    } catch (quotaErr) {
      this.showToast('Image too large — try a smaller photo!');
      return;
    }

    this.closeCreatePostModal();
    this.renderFeed('all');
    document.querySelectorAll('.gather-filter-chip').forEach(chip => {
      const isAll = chip.getAttribute('data-topic') === 'all';
      chip.classList.toggle('bg-burgundy', isAll);
      chip.classList.toggle('text-white', isAll);
      chip.classList.toggle('bg-gray-100', !isAll);
      chip.classList.toggle('text-gray-700', !isAll);
    });
    this.showToast("Photo posted to Gather! 📸✨");
  }

  deletePost(postId) {
    let posts = this.getPosts();
    posts = posts.filter(p => p.id !== postId);
    this.savePosts(posts);
    this.renderFeed(this.currentTopicFilter || 'all');
    this.showToast('Post deleted 🗑️');
  }

  /**
   * Stories Viewer Modal (Preserved)
   */
  openStoryViewer(idx) {
    this.currentStoryIndex = idx;
    const story = SEEDED_STORIES[idx];
    if (!story) return;

    if (story.isUser && !story.hasStory) {
      this.openStoryCreatorModal();
      return;
    }

    story.hasViewed = true;
    this.renderStoriesBar();

    const modal = document.getElementById('storyViewerModal');
    if (!modal) return;

    document.getElementById('storyViewerAvatar').textContent = story.avatar;
    document.getElementById('storyViewerAuthor').textContent = story.authorName;
    document.getElementById('storyViewerTime').textContent = story.timeAgo || 'Just now';
    document.getElementById('storyViewerBadge').textContent = story.badge;
    document.getElementById('storyViewerText').textContent = story.text;
    document.getElementById('storyViewerQuote').textContent = story.quote ? `"${story.quote}"` : '';

    const card = document.getElementById('storyViewerCard');
    if (card) {
      if (story.photoUrl) {
        card.style.background = `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.7)), url(${story.photoUrl}) center/cover no-repeat`;
      } else {
        card.style.background = story.bgColor || 'linear-gradient(135deg, #7a1f3d 0%, #5c142c 100%)';
      }
    }

    modal.classList.remove('hidden');

    const bar = document.getElementById('storyProgressBar');
    if (bar) {
      bar.style.width = '0%';
      setTimeout(() => { bar.style.width = '100%'; }, 50);
    }

    if (this.storyTimer) clearTimeout(this.storyTimer);
    this.storyTimer = setTimeout(() => {
      this.nextStory();
    }, 5500);
  }

  nextStory() {
    if (this.currentStoryIndex < SEEDED_STORIES.length - 1) {
      this.openStoryViewer(this.currentStoryIndex + 1);
    } else {
      this.closeStoryViewer();
    }
  }

  prevStory() {
    if (this.currentStoryIndex > 1) {
      this.openStoryViewer(this.currentStoryIndex - 1);
    }
  }

  closeStoryViewer() {
    if (this.storyTimer) clearTimeout(this.storyTimer);
    const modal = document.getElementById('storyViewerModal');
    if (modal) modal.classList.add('hidden');
  }

  reactToStory(emoji) {
    this.showToast(`Reacted ${emoji} to story!`);
  }

  openAddStoryModal() {
    this.openStoryCreatorModal();
  }

  openStoryCreatorModal() {
    this.storyPhotoData = null;
    this.selectedStoryGradient = 'linear-gradient(135deg, #7a1f3d 0%, #d94e34 100%)';
    this.selectedStoryBadge = '💧 Hydration Streak';

    const modal = document.getElementById('gatherStoryCreatorModal');
    if (!modal) return;

    const img = document.getElementById('gatherStoryImgPreview');
    const bg = document.getElementById('gatherStoryGradientBg');
    const video = document.getElementById('gatherStoryVideoElement');
    const captureBtn = document.getElementById('gatherStoryCaptureBtn');
    const captionInput = document.getElementById('gatherStoryCaptionInput');
    const captionOverlay = document.getElementById('gatherStoryCaptionOverlay');
    const badgeEl = document.getElementById('gatherStoryStickerBadge');

    if (img) { img.src = ''; img.classList.add('hidden'); }
    if (video) { video.srcObject = null; video.classList.add('hidden'); }
    if (captureBtn) captureBtn.classList.add('hidden');
    if (bg) {
      bg.classList.remove('hidden');
      bg.style.background = this.selectedStoryGradient;
    }
    if (captionInput) captionInput.value = '';
    if (captionOverlay) captionOverlay.textContent = 'Your wellness story caption appears here...';
    if (badgeEl) badgeEl.textContent = this.selectedStoryBadge;

    modal.classList.remove('hidden');
  }

  closeStoryCreatorModal() {
    this.stopStoryCamera();
    const modal = document.getElementById('gatherStoryCreatorModal');
    if (modal) modal.classList.add('hidden');
  }

  handleStoryFileSelected(event) {
    const file = event.target && event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      this.storyPhotoData = e.target.result;
      this.stopStoryCamera();
      const img = document.getElementById('gatherStoryImgPreview');
      const bg = document.getElementById('gatherStoryGradientBg');
      if (img) {
        img.src = this.storyPhotoData;
        img.classList.remove('hidden');
      }
      if (bg) bg.classList.add('hidden');
      this.showToast('Photo loaded from gallery! 📸');
    };
    reader.readAsDataURL(file);
  }

  async startStoryCamera() {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        this.storyCameraStream = stream;
        const video = document.getElementById('gatherStoryVideoElement');
        const img = document.getElementById('gatherStoryImgPreview');
        const bg = document.getElementById('gatherStoryGradientBg');
        const captureBtn = document.getElementById('gatherStoryCaptureBtn');

        if (video) {
          video.srcObject = stream;
          video.classList.remove('hidden');
        }
        if (img) img.classList.add('hidden');
        if (bg) bg.classList.add('hidden');
        if (captureBtn) captureBtn.classList.remove('hidden');
        this.showToast('Camera active! Tap capture below 📸');
      } else {
        throw new Error('getUserMedia not available');
      }
    } catch (err) {
      this.storyPhotoData = this.generateSimulatedStoryPhoto();
      const img = document.getElementById('gatherStoryImgPreview');
      const bg = document.getElementById('gatherStoryGradientBg');
      if (img) {
        img.src = this.storyPhotoData;
        img.classList.remove('hidden');
      }
      if (bg) bg.classList.add('hidden');
      this.showToast('Camera snapshot captured! 📸✨');
    }
  }

  captureStoryCameraPhoto() {
    const video = document.getElementById('gatherStoryVideoElement');
    if (!video || !this.storyCameraStream) {
      this.storyPhotoData = this.generateSimulatedStoryPhoto();
    } else {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 960;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      this.storyPhotoData = canvas.toDataURL('image/jpeg', 0.85);
    }

    this.stopStoryCamera();
    const img = document.getElementById('gatherStoryImgPreview');
    const bg = document.getElementById('gatherStoryGradientBg');
    if (img) {
      img.src = this.storyPhotoData;
      img.classList.remove('hidden');
    }
    if (bg) bg.classList.add('hidden');
    this.showToast('Photo captured! ✨');
  }

  stopStoryCamera() {
    if (this.storyCameraStream) {
      this.storyCameraStream.getTracks().forEach(t => t.stop());
      this.storyCameraStream = null;
    }
    const video = document.getElementById('gatherStoryVideoElement');
    const captureBtn = document.getElementById('gatherStoryCaptureBtn');
    if (video) video.classList.add('hidden');
    if (captureBtn) captureBtn.classList.add('hidden');
  }

  selectStoryGradient(gradient) {
    this.storyPhotoData = null;
    this.stopStoryCamera();
    this.selectedStoryGradient = gradient;
    const img = document.getElementById('gatherStoryImgPreview');
    const bg = document.getElementById('gatherStoryGradientBg');
    if (img) img.classList.add('hidden');
    if (bg) {
      bg.classList.remove('hidden');
      bg.style.background = gradient;
    }
  }

  selectStoryBadge(badge) {
    this.selectedStoryBadge = badge;
    const badgeEl = document.getElementById('gatherStoryStickerBadge');
    if (badgeEl) badgeEl.textContent = badge;
    document.querySelectorAll('.story-sticker-chip').forEach(chip => {
      if (chip.getAttribute('data-badge') === badge) {
        chip.classList.add('bg-burgundy', 'text-white', 'border-burgundy');
        chip.classList.remove('bg-white', 'text-gray-700');
      } else {
        chip.classList.remove('bg-burgundy', 'text-white', 'border-burgundy');
        chip.classList.add('bg-white', 'text-gray-700');
      }
    });
  }

  updateStoryCaption(text) {
    const overlay = document.getElementById('gatherStoryCaptionOverlay');
    if (overlay) {
      overlay.textContent = text ? text : 'Your wellness story caption appears here...';
    }
  }

  publishStory() {
    const input = document.getElementById('gatherStoryCaptionInput');
    const caption = (input && input.value.trim()) ? input.value.trim() : 'Crushed my morning hydration & wellness goal! 💧✨';
    const badge = this.selectedStoryBadge || '✨ Daily Moment';
    const photo = this.storyPhotoData || null;
    const bg = this.selectedStoryGradient || 'linear-gradient(135deg, #7a1f3d 0%, #d94e34 100%)';

    const activeUser = window.stealthStore ? window.stealthStore.getUser() : { displayName: 'You' };
    const cleanName = activeUser.displayName || 'You';
    SEEDED_STORIES[0] = {
      id: "story_user",
      authorName: `${cleanName} (You)`,
      handle: `@${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
      avatar: cleanName.charAt(0).toUpperCase(),
      isUser: true,
      hasStory: true,
      timeAgo: "Just now",
      badge: badge,
      text: caption,
      quote: "Small daily habits compound into lifelong vitality.",
      photoUrl: photo,
      bgColor: bg,
      hasViewed: false
    };

    try {
      localStorage.setItem('gather_user_story', JSON.stringify(SEEDED_STORIES[0]));
    } catch (e) {}

    this.stopStoryCamera();
    this.closeStoryCreatorModal();
    this.renderStoriesBar();
    this.showToast('Your 24h Story is live! 📸✨');

    if (window.stealthStore && window.stealthStore.addXP) {
      window.stealthStore.addXP(10);
    }
  }

  generateSimulatedStoryPhoto() {
    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 1280;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 720, 1280);
    grad.addColorStop(0, '#ff758c');
    grad.addColorStop(0.5, '#ff7eb3');
    grad.addColorStop(1, '#7a1f3d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 720, 1280);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath();
    ctx.arc(360, 600, 260, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 54px Poppins, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌿 STREALTh STORY', 360, 560);

    ctx.font = '32px Inter, sans-serif';
    ctx.fillText('Wellness Moment Captured', 360, 640);

    return canvas.toDataURL('image/jpeg', 0.9);
  }

  openProfileByAuthor(authorName) {
    let friendId = 'maya_sharma';
    if (authorName.includes('Rohan')) friendId = 'rohan_v';
    else if (authorName.includes('Priya')) friendId = 'priya_p';
    else if (authorName === (window.stealthStore ? window.stealthStore.getUser().displayName : '')) {
      this.showToast("That's your profile! Manage details in Settings ✨");
      return;
    }
    this.openFriendProfile(friendId);
  }

  openFriendProfile(friendId) {
    const friend = SEEDED_FRIENDS[friendId];
    if (!friend) return;

    const modal = document.getElementById('friendProfileModal');
    if (!modal) return;

    document.getElementById('friendProfileName').textContent = friend.name;
    document.getElementById('friendProfileHandle').textContent = friend.handle;
    document.getElementById('friendProfileBio').textContent = friend.bio;
    document.getElementById('friendProfileStreak').textContent = friend.isCloseFriend ? '✨ Close Pal' : '🌿 Circle Pal';
    document.getElementById('friendProfileStage').textContent = `Stage ${friend.twinStage} · ${friend.twinStageName}`;

    const twinSlot = document.getElementById('friendProfileTwinSlot');
    if (twinSlot && window.healthTwinRenderer) {
      twinSlot.innerHTML = window.healthTwinRenderer.generateSVG(friend.twinStage, 'happy', { size: 90, animated: false });
    }

    const milestonesList = document.getElementById('friendProfileMilestones');
    if (milestonesList) {
      milestonesList.innerHTML = friend.recentMilestones.map(m => `
        <li class="flex items-center space-x-2 text-xs text-gray-700 py-1 border-b border-gray-50">
          <span class="text-gold font-bold">✦</span>
          <span>${m}</span>
        </li>
      `).join('');
    }

    modal.classList.remove('hidden');

    const nudgeWaterBtn = document.getElementById('btnNudgeWater');
    const nudgeStreakBtn = document.getElementById('btnNudgeStreak');
    if (nudgeWaterBtn) {
      nudgeWaterBtn.onclick = () => this.sendNudge(friend.name, "💧 Hydration Nudge sent!");
    }
    if (nudgeStreakBtn) {
      nudgeStreakBtn.onclick = () => this.sendNudge(friend.name, "✋ High-Five cheer sent!");
    }
  }

  closeFriendProfile() {
    const modal = document.getElementById('friendProfileModal');
    if (modal) modal.classList.add('hidden');
  }

  sendNudge(friendName, text) {
    this.showToast(`${text} to ${friendName}! ✨`);
  }

  // ─── GATHER INBOX & DIRECT MESSAGES (Moved out of Whisper) ───────────────

  toggleInbox() {
    const panel = document.getElementById('gatherInboxPanel');
    if (!panel) return;
    if (panel.classList.contains('hidden')) this.openInbox();
    else this.closeInbox();
  }

  openInbox() {
    this.activeInboxFriendId = null;
    const feed = document.getElementById('gatherMainFeedWrapper');
    const panel = document.getElementById('gatherInboxPanel');
    const btn = document.getElementById('gatherInboxToggleBtn');
    if (feed) feed.classList.add('hidden');
    if (panel) panel.classList.remove('hidden');
    if (btn) {
      btn.style.background = '#7a1f3d';
      btn.style.color = '#ffffff';
      btn.style.borderColor = '#7a1f3d';
    }
    this.renderInboxPanel();
  }

  closeInbox() {
    this.activeInboxFriendId = null;
    const feed = document.getElementById('gatherMainFeedWrapper');
    const panel = document.getElementById('gatherInboxPanel');
    const btn = document.getElementById('gatherInboxToggleBtn');
    if (panel) panel.classList.add('hidden');
    if (feed) feed.classList.remove('hidden');
    if (btn) {
      btn.style.background = '#faf5f7';
      btn.style.color = '#7a1f3d';
      btn.style.borderColor = '#e4c6d1';
    }
  }

  openInboxChat(friendId) {
    this.openInbox();
    this.activeInboxFriendId = friendId;
    if (window.whisperCameraEngine) window.whisperCameraEngine.activeFriendChat = friendId;
    this.renderInboxPanel();
  }

  renderInboxPanel() {
    const panel = document.getElementById('gatherInboxPanel');
    if (!panel) return;
    const wc = window.whisperCameraEngine;
    if (!wc) {
      panel.innerHTML = '<div class="bg-white rounded-3xl p-5 text-center text-xs text-gray-500">Inbox initializing...</div>';
      return;
    }

    wc.syncUnreadCounters();
    const threads = wc.getThreads();
    const threadKeys = Object.keys(threads);
    const activeUser = wc.getActiveUserName();

    const getChatOnlyMessages = (msgs) => (msgs || []).filter(m =>
      !m.isSnap && !m.snapImage && !/Snap vanished|Sent Snap|Opened Snap/i.test(m.text || '')
    );

    if (this.activeInboxFriendId && threads[this.activeInboxFriendId]) {
      const f = threads[this.activeInboxFriendId];
      const chatMsgs = getChatOnlyMessages(f.messages);
      const msgsHtml = chatMsgs.length
        ? chatMsgs.map(m => {
            const isMe = m.sender === activeUser || m.sender === 'Archi';
            if (m.sender === 'system') {
              return `<div class="text-center my-2"><span class="text-[10px] bg-gray-100 text-gray-500 italic px-3 py-1 rounded-full">${m.text}</span></div>`;
            }
            return `
              <div class="flex ${isMe ? 'justify-end' : 'justify-start'} mb-2">
                <div class="max-w-[78%] rounded-2xl px-3.5 py-2 text-xs shadow-xs ${isMe ? 'bg-burgundy text-white rounded-tr-xs' : 'bg-white border border-gray-100 text-gray-900 rounded-tl-xs'}">
                  <p>${m.text}</p>
                  <div class="flex items-center justify-end space-x-1 mt-1 text-[9px] ${isMe ? 'text-white/70' : 'text-gray-400'}">
                    <span>${m.time}</span>
                  </div>
                </div>
              </div>
            `;
          }).join('')
        : `<div class="text-center text-xs text-gray-400 py-10">Say hi to ${f.name.split(' ')[0]} 👋</div>`;

      panel.innerHTML = `
        <div class="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between">
          <div class="flex items-center space-x-2.5">
            <button type="button" onclick="window.gatherSocialEngine.openInbox()" class="text-gray-500 hover:text-gray-900 text-base font-bold pr-1">&larr;</button>
            <div class="w-9 h-9 rounded-full flex items-center justify-center font-bold text-white text-xs" style="background:${f.statusColor}">${f.avatar}</div>
            <div>
              <h4 class="font-bold text-xs text-gray-900">${f.name}</h4>
              <span class="text-[10px] text-gray-400">${f.handle} · Direct Chat</span>
            </div>
          </div>
          <span class="text-[10px] bg-purple-50 text-purple-800 px-2.5 py-1 rounded-full font-bold">💬 DM</span>
        </div>

        <div id="gatherInboxChatScroll" class="bg-card-bg/60 rounded-3xl p-4 border border-[#ece8e3] h-72 overflow-y-auto space-y-2">
          ${msgsHtml}
        </div>

        <form onsubmit="window.gatherSocialEngine.sendInboxChatMessage(event)" class="flex space-x-2">
          <input type="text" id="gatherInboxChatInput" placeholder="Message ${f.name.split(' ')[0]}..." required
                 class="flex-1 bg-white border border-gray-200 rounded-2xl px-3.5 py-2.5 text-xs focus:ring-2 focus:ring-burgundy outline-none shadow-xs">
          <button type="submit" class="px-4 py-2.5 bg-burgundy text-white rounded-2xl text-xs font-bold shadow-xs">Send</button>
        </form>
      `;
      const sc = document.getElementById('gatherInboxChatScroll');
      if (sc) sc.scrollTop = sc.scrollHeight;
      return;
    }

    const listHtml = threadKeys.map(k => {
      const t = threads[k];
      const chatMsgs = getChatOnlyMessages(t.messages);
      const lastMsg = chatMsgs[chatMsgs.length - 1];
      return `
        <div onclick="window.gatherSocialEngine.openInboxChat('${t.id}')" class="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between hover:border-gray-200 transition-all cursor-pointer">
          <div class="flex items-center space-x-3 flex-1 min-w-0">
            <div class="w-11 h-11 rounded-full flex items-center justify-center font-bold text-white text-sm shadow-xs flex-shrink-0" style="background-color:${t.statusColor};">${t.avatar}</div>
            <div class="min-w-0">
              <h4 class="font-bold text-sm text-gray-900 truncate">${t.name}</h4>
              <p class="text-xs text-gray-500 mt-0.5 truncate max-w-[190px]">
                ${lastMsg ? lastMsg.text.replace(/·?\s*🔥\s*Streak[^!]*!?/gi, '') : 'Tap to start a conversation'}
              </p>
            </div>
          </div>
          <span class="px-3 py-1.5 rounded-xl bg-gray-100 text-gray-800 text-xs font-bold flex-shrink-0">Chat &rarr;</span>
        </div>
      `;
    }).join('');

    panel.innerHTML = `
      <div class="flex items-center justify-between px-1">
        <div>
          <h3 class="font-heading font-extrabold text-sm text-gray-900">Gather Inbox Chats</h3>
          <p class="text-[11px] text-gray-500">Direct messages with your circle (Snaps stay in Whisper)</p>
        </div>
        <button type="button" onclick="window.gatherSocialEngine.closeInbox()" class="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200">&larr; Back to Feed</button>
      </div>
      <div class="space-y-2.5">${listHtml}</div>
    `;
  }

  sendInboxChatMessage(e) {
    e.preventDefault();
    const input = document.getElementById('gatherInboxChatInput');
    const wc = window.whisperCameraEngine;
    if (!input || !input.value.trim() || !wc || !this.activeInboxFriendId) return;
    const threads = wc.getThreads();
    const friend = threads[this.activeInboxFriendId];
    const activeUser = wc.getActiveUserName();
    if (!friend) return;

    friend.messages.push({
      id: `msg_${Date.now()}`,
      sender: activeUser,
      text: input.value.trim(),
      time: 'Just now',
      isDisappearing: true
    });
    wc.saveThreads(threads);
    input.value = '';
    this.renderInboxPanel();
    this.showToast('Message delivered! 🔒');
  }

  showToast(message) {
    const existing = document.getElementById('gatherSocialToast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'gatherSocialToast';
    toast.style.cssText = 'position:fixed;top:56px;left:50%;transform:translateX(-50%);z-index:90;background:#1d1417;color:#ffffff;padding:8px 16px;border-radius:999px;font-size:12px;font-weight:700;box-shadow:0 10px 25px rgba(0,0,0,0.28);display:flex;align-items:center;gap:6px;';
    toast.innerHTML = `<span>✨</span><span>${message}</span>`;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s ease';
      setTimeout(() => toast.remove(), 320);
    }, 2600);
  }
}

window.gatherSocialEngine = new GatherSocialEngine();

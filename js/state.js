/**
 * Strealth - Social Wellness App
 * State Store & Calculation Engine
 * HEXWARTZ 2026, Healthcare Track
 */

const STORAGE_KEYS = {
  USER: 'stealth_user',
  CHECKINS: 'stealth_checkins',
  BLOOM_LOGS: 'stealth_bloom_logs',
  PCOS_NOTES: 'stealth_pcos_notes',
  FEED_POSTS: 'stealth_feed_posts',
  SETTINGS: 'stealth_settings'
};

const STAGE_CONFIG = [
  { stage: 1, name: 'Hatchling', minScore: 0, minDays: 0, desc: 'A curious newborn companion starting its wellness journey.' },
  { stage: 2, name: 'Fledgling', minScore: 40, minDays: 3, desc: 'Growing strong with small energetic rose wings.' },
  { stage: 3, name: 'Flyer', minScore: 65, minDays: 7, desc: 'Confident and soaring with expansive majestic wings!' },
  { stage: 4, name: 'Radiant', minScore: 85, minDays: 14, desc: 'The ultimate form: glowing radiant aura and limitless vitality.' }
];

class StealthStore {
  constructor() {
    this.init();
  }

  init() {
    if (!localStorage.getItem(STORAGE_KEYS.USER)) {
      this.resetDemo();
    }
  }

  resetDemo() {
    const user = { ...SEEDED_USER };
    const checkins = generateInitialCheckins();
    const bloomLogs = [];
    const pcosNotes = [...INITIAL_PCOS_NOTES];
    const feedPosts = JSON.parse(JSON.stringify(INITIAL_FEED_POSTS));

    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    localStorage.setItem(STORAGE_KEYS.CHECKINS, JSON.stringify(checkins));
    localStorage.setItem(STORAGE_KEYS.BLOOM_LOGS, JSON.stringify(bloomLogs));
    localStorage.setItem(STORAGE_KEYS.PCOS_NOTES, JSON.stringify(pcosNotes));
    localStorage.setItem(STORAGE_KEYS.FEED_POSTS, JSON.stringify(feedPosts));

    return { user, checkins, bloomLogs, pcosNotes, feedPosts };
  }

  getUser() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.USER)) || SEEDED_USER;
  }

  saveUser(user) {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  }

  getCheckins() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.CHECKINS)) || [];
  }

  saveCheckins(checkins) {
    localStorage.setItem(STORAGE_KEYS.CHECKINS, JSON.stringify(checkins));
  }

  getTodayDateStr() {
    return new Date().toISOString().split('T')[0];
  }

  getTodayCheckin() {
    const todayStr = this.getTodayDateStr();
    const checkins = this.getCheckins();
    return checkins.find(c => c.date === todayStr) || null;
  }

  // Returns last 7 days including today
  getLast7DaysCheckins() {
    const checkins = this.getCheckins();
    const today = new Date();
    const last7Dates = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      last7Dates.push(d.toISOString().split('T')[0]);
    }

    return last7Dates.map(dateStr => {
      const existing = checkins.find(c => c.date === dateStr);
      return existing || {
        date: dateStr,
        completed: false,
        mood: 0,
        sleepHours: 0,
        waterGlasses: 0,
        waterTarget: 8,
        activityMinutes: 0
      };
    });
  }

  /**
   * Calculates the Weekly Wellness Score (0 to 100) exactly per Section 5.5:
   * 1. Check-in consistency (25 pts): Days checked in out of 7 (~3.57 pts/day)
   * 2. Sleep (25 pts): Share of logged days with 7+ hours
   * 3. Hydration (25 pts): Average water as share of target (default 8)
   * 4. Activity (25 pts): Share of logged days with 20+ active minutes
   */
  calculateScoreBreakdown() {
    const last7 = this.getLast7DaysCheckins();
    const loggedDays = last7.filter(d => d.completed && d.mood > 0);
    const countLogged = loggedDays.length;

    // 1. Consistency (max 25)
    const consistencyScore = Math.min(25, Math.round((countLogged / 7) * 25));

    // 2. Sleep (max 25)
    let sleepScore = 0;
    if (countLogged > 0) {
      const days7PlusSleep = loggedDays.filter(d => d.sleepHours >= 7).length;
      sleepScore = Math.min(25, Math.round((days7PlusSleep / countLogged) * 25));
    }

    // 3. Hydration (max 25)
    let hydrationScore = 0;
    if (countLogged > 0) {
      const totalWater = loggedDays.reduce((sum, d) => sum + (d.waterGlasses || 0), 0);
      const avgWater = totalWater / countLogged;
      const targetWater = this.getUser().waterTarget || 8;
      hydrationScore = Math.min(25, Math.round((avgWater / targetWater) * 25));
    }

    // 4. Activity (max 25)
    let activityScore = 0;
    if (countLogged > 0) {
      const days20PlusActivity = loggedDays.filter(d => (d.activityMinutes || 0) >= 20).length;
      activityScore = Math.min(25, Math.round((days20PlusActivity / countLogged) * 25));
    }

    const totalScore = consistencyScore + sleepScore + hydrationScore + activityScore;

    return {
      totalScore,
      consistencyScore,
      sleepScore,
      hydrationScore,
      activityScore,
      daysCheckedIn: countLogged
    };
  }

  getTotalDaysLogged() {
    const checkins = this.getCheckins();
    return checkins.filter(c => c.completed && c.mood > 0).length;
  }

  /**
   * Determine Evolution Stage based on score and total days logged:
   * Stage 1: Hatchling (default)
   * Stage 2: Fledgling (score >= 40 AND totalDays >= 3)
   * Stage 3: Flyer (score >= 65 AND totalDays >= 7)
   * Stage 4: Radiant (score >= 85 AND totalDays >= 14)
   */
  getTwinStage(score, totalDays) {
    if (score >= 85 && totalDays >= 14) return STAGE_CONFIG[3]; // Radiant
    if (score >= 65 && totalDays >= 7) return STAGE_CONFIG[2];  // Flyer
    if (score >= 40 && totalDays >= 3) return STAGE_CONFIG[1];  // Fledgling
    return STAGE_CONFIG[0]; // Hatchling
  }

  getTwinMood() {
    const today = this.getTodayCheckin();
    if (today && today.completed) {
      if (today.mood >= 4) return 'happy';
      if (today.mood === 3) return 'calm';
      return 'calm';
    }

    // Check if missed days
    const checkins = this.getCheckins();
    const sorted = [...checkins].filter(c => c.completed).sort((a, b) => new Date(b.date) - new Date(a.date));
    if (sorted.length > 0) {
      const lastDate = new Date(sorted[0].date);
      const now = new Date();
      const diffDays = Math.floor((now - lastDate) / (1000 * 60 * 60 * 24));
      if (diffDays >= 2) return 'low-energy';
    }
    return 'sleepy';
  }

  getTwinSpeechLine(mood, stageName) {
    const today = this.getTodayCheckin();
    if (today && today.completed) {
      if (today.sleepHours >= 7.5 && today.waterGlasses >= 6) {
        return "I feel great today! You're taking such good care of us ✨";
      }
      if (today.mood >= 4) {
        return "I feel great today! High energy and good vibes ☀️";
      }
      return "Calm and steady today. Remember to stay hydrated! 💧";
    }

    if (mood === 'sleepy') {
      const name = this.getUser().displayName || 'friend';
      return `Yawn... Good morning, ${name}! Tap Daily check-in to start our day 🌿`;
    }
    if (mood === 'low-energy') {
      return "Missed you yesterday. Want to log today and boost our energy? 💛";
    }
    return "I'm always by your side! Let's conquer the day.";
  }

  calculateStreak() {
    const checkins = this.getCheckins().filter(c => c.completed);
    if (checkins.length === 0) return 0;

    const dateSet = new Set(checkins.map(c => c.date));
    const today = new Date();
    const todayStr = this.getTodayDateStr();

    let streak = 0;
    let checkDate = new Date(today);

    // If today is not logged, start checking from yesterday
    if (!dateSet.has(todayStr)) {
      checkDate.setDate(checkDate.getDate() - 1);
    }

    while (true) {
      const dStr = checkDate.toISOString().split('T')[0];
      if (dateSet.has(dStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  }

  /**
   * Save or update today's checkin and detect level up!
   */
  saveCheckin(checkinData) {
    const todayStr = this.getTodayDateStr();
    const checkins = this.getCheckins();

    // Check pre-save stage
    const preBreakdown = this.calculateScoreBreakdown();
    const preTotalDays = this.getTotalDaysLogged();
    const preStage = this.getTwinStage(preBreakdown.totalScore, preTotalDays);

    const existingIndex = checkins.findIndex(c => c.date === todayStr);
    const newEntry = {
      id: existingIndex >= 0 ? checkins[existingIndex].id : `chk_${todayStr}`,
      userId: this.getUser().id,
      date: todayStr,
      mood: parseInt(checkinData.mood, 10),
      moodNote: checkinData.moodNote || '',
      sleepHours: parseFloat(checkinData.sleepHours),
      waterGlasses: parseInt(checkinData.waterGlasses, 10),
      waterTarget: 8,
      activityMinutes: parseInt(checkinData.activityMinutes, 10),
      activityType: checkinData.activityType || 'walk',
      symptoms: checkinData.symptoms || [],
      completed: true,
      updatedAt: new Date().toISOString()
    };

    if (existingIndex >= 0) {
      checkins[existingIndex] = newEntry;
    } else {
      checkins.push(newEntry);
    }

    this.saveCheckins(checkins);

    // Post-save state
    const postBreakdown = this.calculateScoreBreakdown();
    const postTotalDays = this.getTotalDaysLogged();
    const postStage = this.getTwinStage(postBreakdown.totalScore, postTotalDays);

    const didLevelUp = postStage.stage > preStage.stage;

    return {
      entry: newEntry,
      didLevelUp,
      oldStage: preStage,
      newStage: postStage,
      breakdown: postBreakdown,
      streak: this.calculateStreak()
    };
  }

  // Bloom methods
  getBloomLogs() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.BLOOM_LOGS)) || [];
  }

  saveBloomLog(entry) {
    const logs = this.getBloomLogs();
    const existingIdx = logs.findIndex(l => l.date === entry.date);
    if (existingIdx >= 0) {
      logs[existingIdx] = { ...logs[existingIdx], ...entry };
    } else {
      logs.push(entry);
    }
    localStorage.setItem(STORAGE_KEYS.BLOOM_LOGS, JSON.stringify(logs));
    return logs;
  }

  getPcosNotes() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.PCOS_NOTES)) || [];
  }

  addPcosNote(noteData) {
    const notes = this.getPcosNotes();
    const newNote = {
      id: `pcos_${Date.now()}`,
      date: this.getTodayDateStr(),
      tags: noteData.tags || [],
      note: noteData.note || '',
      createdAt: new Date().toISOString()
    };
    notes.unshift(newNote);
    localStorage.setItem(STORAGE_KEYS.PCOS_NOTES, JSON.stringify(notes));
    return newNote;
  }

  getFeedPosts() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.FEED_POSTS)) || [];
  }

  addAchievementPost(postData) {
    const posts = this.getFeedPosts();
    const user = this.getUser();
    const newPost = {
      id: `post_user_${Date.now()}`,
      authorName: user.displayName,
      avatar: user.avatar,
      timeAgo: 'Just now',
      badgeTitle: postData.badgeTitle,
      twinStageName: postData.twinStageName,
      twinStage: postData.twinStage,
      audience: postData.audience || 'Close friends',
      description: postData.description || 'Celebrating a healthy milestone on Stealth! ✨',
      likesCount: 1,
      hasLiked: true,
      careCount: 0,
      hasCared: false
    };
    posts.unshift(newPost);
    localStorage.setItem(STORAGE_KEYS.FEED_POSTS, JSON.stringify(posts));
    return newPost;
  }

  toggleLikePost(postId) {
    const posts = this.getFeedPosts();
    const post = posts.find(p => p.id === postId);
    if (post) {
      if (post.hasLiked) {
        post.likesCount = Math.max(0, post.likesCount - 1);
        post.hasLiked = false;
      } else {
        post.likesCount++;
        post.hasLiked = true;
      }
      localStorage.setItem(STORAGE_KEYS.FEED_POSTS, JSON.stringify(posts));
    }
    return post;
  }

  toggleCarePost(postId) {
    const posts = this.getFeedPosts();
    const post = posts.find(p => p.id === postId);
    if (post) {
      if (post.hasCared) {
        post.careCount = Math.max(0, post.careCount - 1);
        post.hasCared = false;
      } else {
        post.careCount++;
        post.hasCared = true;
      }
      localStorage.setItem(STORAGE_KEYS.FEED_POSTS, JSON.stringify(posts));
    }
    return post;
  }
}

// Global store instance
window.stealthStore = new StealthStore();

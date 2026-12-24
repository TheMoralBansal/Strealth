/**
 * Strealth - Social Wellness App
 * Seeded Demo Data for Archi & Mockup Collections
 * HEXWARTZ 2026, Healthcare Track
 */

const SEEDED_USER = {
  id: "user_guest_01",
  displayName: "Member",
  email: "",
  avatar: "avatar_1",
  bloomEnabled: true,
  aiIncludeBloom: false,
  waterTarget: 8,
  createdAt: new Date().toISOString().split('T')[0]
};

// 14 days of history. Day 14 is TODAY (pending check-in for the live demo)
// This puts Archi at 6 days logged in the current 7-day window, Score ~62, Stage 2 (Fledgling).
// Completing today's check-in triggers Stage 3 (Flyer, Score ~68, 7 days logged).
function generateInitialCheckins() {
  const checkins = [];
  const today = new Date();
  
  // Past 13 days
  const pastData = [
    { mood: 4, sleep: 7.5, water: 8, activity: 30, type: "yoga", note: "Morning stretch felt amazing", symptoms: [] },
    { mood: 3, sleep: 6.5, water: 6, activity: 20, type: "walk", note: "Busy study session", symptoms: ["fatigue"] },
    { mood: 5, sleep: 8.0, water: 8, activity: 45, type: "gym", note: "High energy day!", symptoms: [] },
    { mood: 4, sleep: 7.0, water: 7, activity: 25, type: "walk", note: "Campus stroll", symptoms: [] },
    { mood: 4, sleep: 7.5, water: 8, activity: 30, type: "sport", note: "Badminton with Maya", symptoms: [] },
    { mood: 3, sleep: 6.0, water: 5, activity: 15, type: "other", note: "Late night lab work", symptoms: ["headache"] },
    { mood: 4, sleep: 7.0, water: 7, activity: 25, type: "walk", note: "Refreshed after tea", symptoms: [] },
    // Current 7-day window (Days 8 to 13)
    { mood: 4, sleep: 7.0, water: 7, activity: 25, type: "walk", note: "Campus walk with Priya", symptoms: [] },
    { mood: 3, sleep: 6.5, water: 6, activity: 20, type: "yoga", note: "Assignment deadline", symptoms: ["stress"] },
    { mood: 5, sleep: 8.0, water: 8, activity: 35, type: "gym", note: "Slept like a baby!", symptoms: [] },
    { mood: 4, sleep: 7.0, water: 7, activity: 20, type: "walk", note: "Good hydration pace", symptoms: [] },
    { mood: 3, sleep: 6.5, water: 5, activity: 15, type: "walk", note: "Slightly tired in afternoon", symptoms: ["fatigue"] },
    { mood: 4, sleep: 7.0, water: 6, activity: 25, type: "yoga", note: "Consistent week so far", symptoms: [] }
  ];

  for (let i = 13; i >= 1; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dataIdx = 13 - i;
    const entry = pastData[dataIdx];
    
    checkins.push({
      id: `chk_${dateStr}`,
      userId: SEEDED_USER.id,
      date: dateStr,
      mood: entry.mood,
      moodNote: entry.note,
      sleepHours: entry.sleep,
      waterGlasses: entry.water,
      waterTarget: 8,
      activityMinutes: entry.activity,
      activityType: entry.type,
      symptoms: entry.symptoms.map(s => ({ tag: s, severity: 1 })),
      completed: true
    });
  }

  // Today's entry is deliberately uncompleted or ready to check in
  // We leave it null or with empty checkin
  return checkins;
}

// Seeded Bloom Cycle data
function generateInitialBloomLogs() {
  const today = new Date();
  const logs = [];

  // Cycle 1 (28 days ago to 24 days ago)
  for (let i = 28; i >= 24; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const flowMap = { 28: "medium", 27: "heavy", 26: "heavy", 25: "medium", 24: "light" };
    logs.push({
      date: dateStr,
      isPeriodDay: true,
      flow: flowMap[i],
      symptoms: i === 28 || i === 27 ? ["cramps", "fatigue", "bloating"] : ["fatigue"],
      note: i === 28 ? "Cycle started on schedule" : ""
    });
  }

  // Cycle 2 (57 days ago to 53 days ago)
  for (let i = 57; i >= 53; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const flowMap = { 57: "medium", 56: "heavy", 55: "medium", 54: "light", 53: "light" };
    logs.push({
      date: dateStr,
      isPeriodDay: true,
      flow: flowMap[i],
      symptoms: ["cramps", "headache"],
      note: ""
    });
  }

  return logs;
}

const INITIAL_PCOS_NOTES = [
  {
    id: "pcos_01",
    date: "2026-11-04",
    tags: ["irregular cycle", "hair or skin changes"],
    note: "Mild breakouts on jawline after exams. Keeping hydration above 7 glasses helped reduce puffiness."
  },
  {
    id: "pcos_02",
    date: "2026-10-21",
    tags: ["fatigue", "weight changes"],
    note: "Noticed afternoon energy dips during pre-ovulatory phase. Adding 20 min morning walk improved focus."
  }
];

const BLOOM_AWARENESS_CARDS = [
  {
    id: "card_1",
    title: "Understanding Your Menstrual Cycle",
    category: "Basics",
    readTime: "2 min read",
    summary: "Your cycle isn't just your period. It comprises follicular, ovulatory, and luteal phases, each driven by estrogen and progesterone shifts.",
    bullets: [
      "Follicular phase: Rising estrogen brings higher energy and optimism.",
      "Luteal phase: Progesterone dominates; sleep and gentle yoga are restorative.",
      "Average cycle ranges from 24 to 35 days — variation is normal."
    ]
  },
  {
    id: "card_2",
    title: "Hydration & Hormonal Equilibrium",
    category: "Nutrition",
    readTime: "2 min read",
    summary: "Adequate hydration reduces water retention and supports endocrine liver clearance of excess estrogen.",
    bullets: [
      "Aim for 7-9 glasses (2 to 2.5 Liters) daily.",
      "Add electrolytes (pinch of rock salt or lemon) during the luteal phase to curb headaches.",
      "Avoid excess caffeine 2 days before predicted menstruation."
    ]
  },
  {
    id: "card_3",
    title: "Sleep Architecture & Cycle Fluctuations",
    category: "Rest",
    readTime: "3 min read",
    summary: "Progesterone raises basal body temperature in the second half of your cycle, which can make deep REM sleep lighter.",
    bullets: [
      "Keep bedroom temperature 1-2°C cooler during luteal days.",
      "Consistent sleep timings anchor your circadian rhythm and cortisol levels.",
      "Aim for 7 to 8 hours for optimum hormonal repair."
    ]
  },
  {
    id: "card_4",
    title: "Navigating PCOS & Insulin Sensitivity",
    category: "PCOS/PCOD",
    readTime: "3 min read",
    summary: "PCOS affects up to 1 in 10 women of reproductive age. Blood sugar stabilization is the gentlest foundation for balance.",
    bullets: [
      "Pair carbohydrates with proteins or healthy fats to prevent glucose spikes.",
      "15-minute walks post meals enhance cellular insulin sensitivity.",
      "Track cycle regularity without stress; consistency in daily micro-habits matters most."
    ]
  },
  {
    id: "card_5",
    title: "Holistic Movement For Each Phase",
    category: "Movement",
    readTime: "2 min read",
    summary: "Match your workout intensity to your body's hormonal state for sustainable fitness without burnout.",
    bullets: [
      "Days 1-5 (Menstruation): Gentle walking, yin yoga, stretching.",
      "Days 6-14 (Follicular): Strength training, HIIT, higher endurance.",
      "Days 15-28 (Luteal): Moderate pilates, steady-state cardio, swimming."
    ]
  },
  {
    id: "card_6",
    title: "When to Consult a Gynecologist",
    category: "Medical Guidance",
    readTime: "2 min read",
    summary: "Strealth provides wellness awareness. Knowing red flags helps you advocate for your health with healthcare providers.",
    bullets: [
      "Cycles consistently shorter than 21 days or longer than 38 days.",
      "Severe pelvic pain that interferes with everyday college or work activities.",
      "Sudden unexplained cycle absence for over 90 days."
    ]
  }
];

// Friends Achievements Feed
const INITIAL_FEED_POSTS = [
  {
    id: "post_maya_1",
    authorName: "Maya Sharma",
    avatar: "avatar_2",
    timeAgo: "2 hours ago",
    badgeTitle: "Hydration Champion 💧",
    twinStageName: "Fledgling",
    twinStage: 2,
    audience: "Close friends",
    description: "Hit my 8-glass water goal 5 days in a row! My Health Twin is feeling super energized.",
    likesCount: 14,
    hasLiked: false,
    careCount: 5,
    hasCared: true
  },
  {
    id: "post_rohan_1",
    authorName: "Rohan Verma",
    avatar: "avatar_3",
    timeAgo: "5 hours ago",
    badgeTitle: "Twin Hatched! 🐣",
    twinStageName: "Hatchling",
    twinStage: 1,
    audience: "All friends",
    description: "Started my wellness tracking journey today. Meet my Hatchling!",
    likesCount: 9,
    hasLiked: false,
    careCount: 2,
    hasCared: false
  },
  {
    id: "post_priya_1",
    authorName: "Priya Patel",
    avatar: "avatar_4",
    timeAgo: "Yesterday",
    badgeTitle: "10-Day Check-in Streak 🔥",
    twinStageName: "Flyer",
    twinStage: 3,
    audience: "Close friends",
    description: "Consistency unlocked! My Twin sprouted full Flyer wings today. Keeping the momentum going.",
    likesCount: 28,
    hasLiked: true,
    careCount: 9,
    hasCared: false
  }
];

// Fallback / Pre-generated AI Weekly Summaries
const FALLBACK_AI_SUMMARY = {
  headline: "You felt best on days you slept 7+ hours.",
  highlights: [
    "Consistent hydration with an average of 6.8 glasses daily supported sustained afternoon energy.",
    "Active movement was logged 5 out of 7 days, maintaining a strong wellness rhythm.",
    "Mood ratings peaked at 5/5 on weekends following 8 hours of restorative rest."
  ],
  patterns: [
    "Your mood scores averaged 4.2 on days with 7+ hours of sleep, compared to 3.0 on shorter nights.",
    "Higher water intake consistently correlated with zero reported tension headaches."
  ],
  gentle_suggestion: "Tip: Add a short 10-minute walk after lunch to sustain afternoon hydration momentum.",
  disclaimer: "Strealth offers wellness observations, not medical diagnoses. Talk to a doctor for medical concerns."
};

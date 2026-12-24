# STREALTh Master Specification
## Inclusive AI-Powered Personal Wellness & Healthcare Ecosystem

**Version:** 1.0 | **Date:** 2026-11-12 | **Status:** Foundation Document — Single Source of Truth

---

## 1. PRODUCT IDENTITY

| Attribute | Value |
|-----------|-------|
| Product Name | STREALTh |
| Spelling | S-T-R-E-A-L-T-H |
| Tagline | Connect. Share. Care. |
| Vision | One Human. One Health Journey. |
| Demo User | Archi |

---

## 2. PRODUCT POSITIONING

**From:** Primarily women-s wellness app  
**To:** Inclusive health platform for ALL genders

Target users: women, men, college students, professionals, fitness enthusiasts, diabetes/hypertension patients, elderly, families, caregivers.

CRITICAL: Cycle tracking = optional module only. App never assumes menstruation. All gender identities supported.

---

## 3. EXISTING MODULES TO PRESERVE (ALL MANDATORY)

1. Daily Check-in (mood, sleep, water, activity, symptoms) -> stealth_checkins
2. Bloom (cycle calendar, predictions, PCOS notes) -> stealth_bloom_logs, stealth_pcos_notes
3. Health Twin (4 stages, SVG avatar, score 0-100) -> calculated from checkins
4. Pulse (home dashboard, 7-day charts, AI summary banner)
5. AI Weekly Summary (modal, generated from real data)
6. Gather (social feed, stories, reactions) -> stealth_feed_posts
7. Whisper (WebRTC camera, ephemeral snaps, disappearing chat) -> whisper_threads
8. Privacy/Settings view
9. Vision/Roadmap view
10. Navigation (top header, bottom nav, presentation bar)

---

## 4. NEW MODULES

### MODULE 1: UNIVERSAL HEALTH TRACKER
Daily fields: waterMl, steps, weightKg, bpSystolic/Diastolic, glucoseMgdl, heartRate, headache(bool), energyLevel(1-5)
Dashboard: today overview, weekly stats cards, measurement history table, symptom log
Storage: strealth_health_logs

### MODULE 2: BMI CHECKER
Metric + Imperial inputs, WHO categories, visual scale bar
Formula: weight(kg) / height(m)^2
Categories: Under18.5=Underweight, 18.5-24.9=Normal, 25-29.9=Overweight, >=30=Obese
Disclaimer: not a diagnosis, adults only
Storage: strealth_bmi_history

### MODULE 3: NUTRITION & RECIPE KITCHEN
12 built-in Indian healthy recipes (Dal Palak, Oats Upma, Paneer Tikka, Moong Dal Chilla, Veg Khichdi, Ragi Dosa, Palak Paneer, Sprouts Salad, Curd Rice, Besan Cheela, Methi Thepla, Rajma Chawal)
Recipe fields: name, emoji, calories, protein, carbs, fat, fiber, cookTime, ingredients[], steps[], allergens[], tags[]
Smart ingredient finder, filter chips, recipe detail modal
Disclaimer: approximate nutritional values, not medical advice
Storage: strealth_food_logs, strealth_saved_recipes

### MODULE 4: DIGITAL HEALTH TWIN 2.0
Extends existing twin. Adds: badges (10 definitions), weekly challenges, personalised goals
Transparent scoring, never punitive, wellness companion NOT medical assessment
Storage: strealth_badges, strealth_user_goals

### MODULE 5: FAMILY HEALTH CIRCLE
Invite members, granular permissions (reminders/milestones/measurements)
Explicit consent required at every step
Never auto-share health data, full revocation available
Coming soon: elderly care mode, caregiver mode
Storage: strealth_family_circle

### MODULE 6: MINDCARE
Stress tracking (1-10 scale), mood journal
Breathing exercises: Box (4-4-4-4), Deep (4-7-8), Calm (4-6)
Animated breathing circle, session tracking
Affirmations (10 rotating), grounding technique
India helplines: iCall 9152987821, Vandrevala 1860-2662-345, NIMHANS 080-46110007
Disclaimer: wellness support only, not mental health treatment
Storage: strealth_mindcare_logs, strealth_breathing_sessions

### MODULE 7: AI HEALTH ASSISTANT
Reads ACTUAL user localStorage data to personalise responses
DEMO MODE (no live API) - clearly labelled with orange badge
Safety rules: never diagnose, never prescribe, always recommend professional consultation
Quicklinks: Summarize my week, Suggest breakfast, How much water, Sleep tips, What is BMI
Storage: strealth_ai_conversations

### MODULE 8: HEALTH INTELLIGENCE ENGINE
Analyses last 7 days across all modules
Generates: weekly score, sleep/hydration/activity/mood/stress insights, pattern observations, suggestions
Minimum 3 days data required - never fabricates
Score = sleep(20) + hydration(20) + activity(20) + mood(20) + consistency(20)
All insights traceable to actual logged data
Storage: strealth_intelligence_reports

---

## 5. HEALTHCARE CONNECT

Always-available emergency access: 112 (National), 108 (Ambulance), 1800-599-0019 (NIMHANS)
Facility discovery: Coming Soon (requires Google Maps API key)
Sample placeholder cards clearly labelled as NOT REAL DATA
API integration architecture prepared

---

## 6. NAVIGATION

5-tab bottom nav: Health | Nutrition | Bloom | AI Health | More(menu)
More menu: MindCare, Family, Healthcare, Gather, Whisper, Vision

---

## 7. TECHNICAL STACK

Vanilla HTML/CSS/JS + Tailwind CSS CDN + Chart.js CDN + localStorage
Colors: burgundy=#7a1f3d, gold=#e8b030, rose=#d9778a

New JS load order (after existing files, before app.js):
strealth-data-models.js, health-tracker.js, bmi-checker.js, nutrition.js,
mindcare.js, ai-assistant.js, health-intelligence.js, family-circle.js, healthcare-connect.js

---

## 8. SAFETY & PRIVACY

BMI: not a diagnosis, adults only disclaimer
Bloom: predictions are estimates, not contraception
AI: never diagnose/prescribe, always recommend professional care
MindCare: wellness only, not mental health treatment
Emergency: 112 always accessible
Never fabricate data. Never display simulated data as live. Demo mode always clearly labelled.

---

## 9. FUTURE ROADMAP (Not Implemented - Architecture Ready)

Wearables, Apple Health, Health Connect, Google Maps healthcare discovery,
Doctor appointment booking, Teleconsultation, Pharmacy delivery, ABDM/ABHA,
Advanced family care, Preventive analytics, Pregnancy/Postpartum/Menopause tracking

---

*STREALTh -- Connect. Share. Care. | One Human. One Health Journey.*
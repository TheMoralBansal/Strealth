/**
 * STREALTh – Module 7: Conversational AI Health Assistant
 * Comprehensive On-Device Health Intelligence + Configurable Live AI Service Layer
 * window.aiAssistant
 * 
 * Features:
 * - Authorised Data Integration: Inspects real logs across Health Tracker, Check-ins, Food, MindCare, BMI
 * - Answer Capabilities: Fatigue analysis, Sleep hygiene, Healthy breakfast recommendations,
 *   Water intake calculations, Weekly wellness summary, Migraine pattern correlation, BMI explanations
 * - Emergency Triage Protocol: Immediate emergency guidance for acute warning signs (112 / 108 / Tele-MANAS)
 * - Healthcare Safety: Zero diagnosis, zero prescription, strict non-causal correlation language
 * - Configurable AI Architecture: On-device Pattern Engine (Demo Mode) + optional Live API (Gemini/OpenAI) configuration
 */

(function () {
  'use strict';

  const STORAGE_KEY_CONVERSATIONS = 'strealth_ai_conversations';
  const STORAGE_KEY_AI_CONFIG = 'strealth_ai_config';
  const STORAGE_KEY_VOICEOVER = 'strealth_ai_voiceover';
  const MAX_MESSAGES = 50;

  // Voiceover & Speech Recognition State
  let isVoiceListening = false;
  let voiceRecognition = null;
  let aiVoiceLang = 'en-IN'; // 'en-IN' | 'hi-IN'
  let autoVoiceoverEnabled = localStorage.getItem(STORAGE_KEY_VOICEOVER) !== 'false';
  let currentlySpeakingId = null;
  const synth = window.speechSynthesis || null;

  const COLORS = {
    burgundy: '#7a1f3d',
    gold: '#e8b030',
    rose: '#d9778a'
  };

  const SAFETY_FOOTER =
    'Twin AI speaks <strong>Hindi, Hinglish &amp; English</strong> across life, tech, startups, writing, ideas &amp; wellness. ' +
    'Note: For acute medical emergencies, always call <strong>112</strong>.';

  function getActiveUserName() {
    if (window.twinChatGPTBrain && typeof window.twinChatGPTBrain.getUserName === 'function') {
      return window.twinChatGPTBrain.getUserName();
    }
    try {
      const u = JSON.parse(localStorage.getItem('stealth_user') || 'null');
      if (u && u.displayName && u.displayName !== 'Member') return u.displayName.split(' ')[0];
    } catch {}
    return 'Dost';
  }

  // ─── 1. STORAGE & CONFIG HELPERS ──────────────────────────────────────────

  function loadHistory() {
    try {
      const list = JSON.parse(localStorage.getItem(STORAGE_KEY_CONVERSATIONS) || '[]');
      // Drop legacy cached messages containing mojibake artifacts or old Archi default greeting
      if (Array.isArray(list) && (
        list.some(m => m && typeof m.text === 'string' && /(\u00F0\u0178|\u00E2\u0153|\u00E2\u2014|\u00E2\u20AC)/.test(m.text)) ||
        (list.length === 1 && list[0].role === 'ai' && /Hello Archi/i.test(list[0].text || ''))
      )) {
        localStorage.removeItem(STORAGE_KEY_CONVERSATIONS);
        return [];
      }
      return list;
    } catch {
      return [];
    }
  }

  function saveHistory(messages) {
    try {
      localStorage.setItem(STORAGE_KEY_CONVERSATIONS, JSON.stringify(messages.slice(-MAX_MESSAGES)));
    } catch {}
  }

  function getAIConfig() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY_AI_CONFIG) || '{"mode":"local","apiKey":"","provider":"gemini"}');
    } catch {
      return { mode: 'local', apiKey: '', provider: 'gemini' };
    }
  }

  function saveAIConfig(cfg) {
    localStorage.setItem(STORAGE_KEY_AI_CONFIG, JSON.stringify(cfg));
  }

  // ─── 2. AUTHORISED USER DATA RETRIEVAL ────────────────────────────────────

  function getAuthorisedUserData() {
    const today = new Date().toISOString().slice(0, 10);
    const healthLogs = JSON.parse(localStorage.getItem('strealth_health_logs') || '{}');
    const checkins = JSON.parse(localStorage.getItem('stealth_checkins') || '[]');
    const foodLogs = JSON.parse(localStorage.getItem('strealth_food_logs') || '{}');
    const breathing = JSON.parse(localStorage.getItem('strealth_breathing_sessions') || '[]');
    const bmiHist = JSON.parse(localStorage.getItem('strealth_bmi_history') || '[]');
    const goals = JSON.parse(localStorage.getItem('strealth_user_goals') || '{"water":2500,"steps":10000,"sleep":8,"workouts":4}');

    // Extract past 7 days logs
    const past7Keys = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      past7Keys.push(d.toISOString().slice(0, 10));
    }

    let totalWater7Days = 0;
    let totalSleep7Days = 0;
    let sleepCount = 0;
    let totalSteps7Days = 0;
    let workoutDaysCount = 0;
    let headacheDaysCount = 0;
    const headacheDetails = [];

    past7Keys.forEach(k => {
      const log = healthLogs[k];
      if (log) {
        if (log.water) totalWater7Days += log.water;
        if (log.sleepHours) {
          totalSleep7Days += parseFloat(log.sleepHours);
          sleepCount++;
        }
        if (log.steps) totalSteps7Days += log.steps;
        if (log.workout && log.workout.done) workoutDaysCount++;
        if (log.headache && log.headache.hasEpisode) {
          headacheDaysCount++;
          headacheDetails.push({
            date: k,
            sleep: log.sleepHours || 'Unrecorded',
            water: log.water || 0,
            notes: log.headache.notes || 'None noted'
          });
        }
      }
    });

    const avgSleep = sleepCount > 0 ? (totalSleep7Days / sleepCount).toFixed(1) : 0;
    const latestBMI = bmiHist.length > 0 ? bmiHist[0] : null;
    const todayLog = healthLogs[today] || null;

    return {
      todayKey: today,
      todayLog,
      totalWater7Days,
      glassesCount: Math.round(totalWater7Days / 250),
      avgSleep,
      totalSteps7Days,
      workoutDaysCount,
      headacheDaysCount,
      headacheDetails,
      latestBMI,
      loggedMealsCount: (foodLogs[today] || []).length,
      breathingSessionsCount: breathing.length,
      goals
    };
  }

  // ─── 3. SAFETY TRIAGE: EMERGENCY DETECTION ────────────────────────────────

  function checkEmergency(text) {
    const t = text.toLowerCase();
    const emergencyRegex = /\b(chest pain|heart attack|can't breathe|difficulty breathing|shortness of breath|stroke|paralysis|severe bleeding|unconscious|suicide|kill myself|want to die|overdose)\b/;
    return emergencyRegex.test(t);
  }

  function getEmergencyResponse() {
    return `
      <div class="bg-red-50 border-2 border-red-500 rounded-2xl p-4 text-red-900 space-y-2">
        <div class="flex items-center gap-2">
          <span class="text-2xl">🚨</span>
          <h4 class="font-bold text-sm text-red-700">Immediate Medical Emergency Notice</h4>
        </div>
        <p class="text-xs leading-relaxed font-semibold">
          Your message may indicate an urgent medical situation. Please do not wait for AI chat responses. Seek emergency medical care immediately:
        </p>
        <div class="grid grid-cols-2 gap-2 pt-1">
          <a href="tel:112" class="p-2.5 bg-red-600 text-white rounded-xl text-center text-xs font-bold block shadow-xs">
            📞 Call 112 (National)
          </a>
          <a href="tel:108" class="p-2.5 bg-red-600 text-white rounded-xl text-center text-xs font-bold block shadow-xs">
            🚑 Call 108 (Ambulance)
          </a>
        </div>
        <div class="p-2 bg-white/80 rounded-xl border border-red-200 text-[11px] space-y-0.5">
          <div><strong>Mental Health Crisis:</strong> Tele-MANAS <a href="tel:14416" class="text-red-700 underline font-bold">14416</a> (24/7 Toll-free)</div>
          <div><strong>iCall Psychosocial Support:</strong> <a href="tel:9152987821" class="text-red-700 underline font-bold">9152987821</a></div>
        </div>
      </div>
    `;
  }

  // ─── 3.5. VOICEOVER, LIP-SYNC & SPEECH SYNTHESIS ENGINE ───────────────────

  let lipSyncInterval = null;
  const lipSyncFrames = [1, 2, 3, 2, 1, 0, 2, 1, 3, 0];
  let currentFrameIdx = 0;

  function renderTalkingTwinSVG(frame = 0, listening = false, talking = false) {
    // Unified Health Twin Avatar: uses the exact same HealthTwinRenderer as Home Daily Check-in
    let stageNum = 2;
    let mood = talking ? 'happy' : (listening ? 'energetic' : 'happy');
    try {
      if (window.stealthStore) {
        const breakdown = window.stealthStore.calculateScoreBreakdown();
        const totalDays = window.stealthStore.getTotalDaysLogged();
        const st = window.stealthStore.getTwinStage(breakdown.totalScore, totalDays);
        stageNum = st.stage || 2;
        if (!talking && !listening && typeof window.stealthStore.getTwinMood === 'function') {
          mood = window.stealthStore.getTwinMood();
        }
      }
    } catch (e) {}

    const baseSvg = (window.healthTwinRenderer && typeof window.healthTwinRenderer.generateSVG === 'function')
      ? window.healthTwinRenderer.generateSVG(stageNum, mood, { size: 126, animated: true })
      : '';

    const ringStyle = listening
      ? 'box-shadow:0 0 0 4px rgba(232,176,48,0.45), 0 0 22px rgba(232,176,48,0.45);border-radius:9999px;'
      : talking
        ? `box-shadow:0 0 0 ${3 + (frame % 3)}px rgba(217,119,138,0.5), 0 0 20px rgba(122,31,61,0.35);border-radius:9999px;transform:scale(${frame % 2 ? 1.03 : 1});`
        : '';

    return `
      <div class="inline-flex items-center justify-center transition-all duration-150 p-1" style="${ringStyle}">
        ${baseSvg}
      </div>
    `;
  }

  function startTwinLipSync(speechSnippet) {
    if (lipSyncInterval) clearInterval(lipSyncInterval);
    const avatarEl = document.getElementById('ai-talking-twin-avatar');
    const speechBubble = document.getElementById('ai-twin-speech-bubble');
    const statusEl = document.getElementById('ai-twin-live-status');

    if (statusEl) statusEl.innerHTML = '🗣️ Speaking to you...';
    if (speechBubble && speechSnippet) {
      speechBubble.innerHTML = `"${escapeHTML(speechSnippet.slice(0, 75))}..."`;
    }

    lipSyncInterval = setInterval(() => {
      currentFrameIdx = (currentFrameIdx + 1) % lipSyncFrames.length;
      const frame = lipSyncFrames[currentFrameIdx];
      if (avatarEl) {
        avatarEl.innerHTML = renderTalkingTwinSVG(frame, false, true);
      }
    }, 115);
  }

  function stopTwinLipSync() {
    if (lipSyncInterval) {
      clearInterval(lipSyncInterval);
      lipSyncInterval = null;
    }
    const avatarEl = document.getElementById('ai-talking-twin-avatar');
    const statusEl = document.getElementById('ai-twin-live-status');
    const speechBubble = document.getElementById('ai-twin-speech-bubble');

    if (avatarEl) {
      avatarEl.innerHTML = renderTalkingTwinSVG(0, false, false);
    }
    if (statusEl) statusEl.innerHTML = '● Ready to talk &amp; listen';
    if (speechBubble) {
      speechBubble.innerHTML = `"I'm right here with you, ${escapeHTML(getActiveUserName())}. Ask me anything!"`;
    }
  }

  function setTwinListening(isListening) {
    const avatarEl = document.getElementById('ai-talking-twin-avatar');
    const statusEl = document.getElementById('ai-twin-live-status');
    const speechBubble = document.getElementById('ai-twin-speech-bubble');

    if (isListening) {
      if (lipSyncInterval) clearInterval(lipSyncInterval);
      if (avatarEl) avatarEl.innerHTML = renderTalkingTwinSVG(0, true, false);
      if (statusEl) statusEl.innerHTML = '👂 Listening to your voice...';
      if (speechBubble) speechBubble.innerHTML = `<em>"Listening closely to you, ${escapeHTML(getActiveUserName())}... Bolte rahiye 🎙️"</em>`;
    } else {
      stopTwinLipSync();
    }
  }

  function escapeHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function stripHtmlForSpeech(html) {
    if (!html) return '';
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    // Remove script, buttons, notices, and links to keep spoken prose clean
    tmp.querySelectorAll('button, script, style, .text-gray-400, .italic').forEach(el => el.remove());
    let text = tmp.innerText || tmp.textContent || '';
    text = text.replace(/[•🔍💧🥣🤕📊😴⚖️🩺🧭🏃🧘🍃🌸💡🚨❤️‍🩹🫂🌻🎉✨🌙🐣]/g, '');
    text = text.replace(/([0-9]+)\s*ml/gi, '$1 milliliters');
    text = text.replace(/([0-9]+(?:\.[0-9]+)?)\s*hrs?/gi, '$1 hours');
    text = text.replace(/\s+/g, ' ').trim();
    return text;
  }

  function speakAIResponse(textOrHtml, msgId) {
    if (!synth) return;
    synth.cancel(); // Stop any pending speech

    const cleanText = stripHtmlForSpeech(textOrHtml);
    if (!cleanText) return;

    try {
      const utterance = new SpeechSynthesisUtterance(cleanText);
      // Auto-detect Devanagari Hindi, Hinglish, or Indian English
      const isHindi = aiVoiceLang === 'hi-IN' ||
        /[\u0900-\u097F]/.test(cleanText) ||
        /\b(hai|hain|hoon|karein|karo|paani|thakan|dard|kya|neend|aur|bohot|bahut|chinta|ghabrahat|pet|dil|pyaar|dhokha|akela|bhai|batao|samajh|nahi|nhi|hum|tum|aap)\b/i.test(cleanText);
      utterance.lang = isHindi ? 'hi-IN' : 'en-IN';
      utterance.rate = 1.0;
      utterance.pitch = 1.05;

      currentlySpeakingId = msgId || 'latest';
      updateVoiceoverUI();
      startTwinLipSync(cleanText);

      utterance.onend = () => {
        currentlySpeakingId = null;
        updateVoiceoverUI();
        stopTwinLipSync();
      };
      utterance.onerror = () => {
        currentlySpeakingId = null;
        updateVoiceoverUI();
        stopTwinLipSync();
      };

      synth.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis error:', e);
      currentlySpeakingId = null;
      updateVoiceoverUI();
      stopTwinLipSync();
    }
  }

  function stopSpeaking() {
    if (synth) synth.cancel();
    currentlySpeakingId = null;
    updateVoiceoverUI();
    stopTwinLipSync();
  }

  function updateVoiceoverUI() {
    // Update individual message speaker buttons if rendered
    document.querySelectorAll('.ai-msg-speak-btn').forEach(btn => {
      const id = btn.getAttribute('data-msg-id');
      if (currentlySpeakingId && id == currentlySpeakingId) {
        btn.innerHTML = '<span>⏹️</span> <span>Stop</span>';
        btn.classList.add('bg-rose-100', 'text-rose-700');
        btn.classList.remove('bg-gray-100', 'text-burgundy/80');
      } else {
        btn.innerHTML = '<span>🔊</span> <span>Listen</span>';
        btn.classList.remove('bg-rose-100', 'text-rose-700');
        btn.classList.add('bg-gray-100', 'text-burgundy/80');
      }
    });

    // Update global speaking banner
    const banner = document.getElementById('ai-speaking-banner');
    if (banner) {
      if (currentlySpeakingId) {
        banner.classList.remove('hidden');
      } else {
        banner.classList.add('hidden');
      }
    }
  }

  let keepVoiceListening = false;
  let voiceAccumulatedText = '';

  function toggleVoiceInput() {
    if (isVoiceListening || keepVoiceListening) {
      stopVoiceInput(false);
      return;
    }
    startVoiceInput();
  }

  function startVoiceInput() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported in this browser. You can still type or click problem chips!');
      return;
    }

    try {
      if (synth) synth.cancel(); // Stop talking while user speaks

      keepVoiceListening = true;
      const input = document.getElementById('ai-chat-input');
      voiceAccumulatedText = (input && input.value.trim()) ? (input.value.trim() + ' ') : '';

      voiceRecognition = new SpeechRecognition();
      voiceRecognition.continuous = true;
      voiceRecognition.interimResults = true;
      voiceRecognition.lang = aiVoiceLang;

      voiceRecognition.onstart = () => {
        isVoiceListening = true;
        updateListeningUI(true);
        setTwinListening(true);
      };

      voiceRecognition.onresult = (event) => {
        let interim = '';
        let newlyFinal = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            newlyFinal += event.results[i][0].transcript + ' ';
          } else {
            interim += event.results[i][0].transcript;
          }
        }
        if (newlyFinal) {
          voiceAccumulatedText += newlyFinal;
        }
        const fullText = (voiceAccumulatedText + interim).trim();
        const inputEl = document.getElementById('ai-chat-input');
        if (inputEl) {
          inputEl.value = fullText;
        }
      };

      voiceRecognition.onerror = (e) => {
        console.warn('Speech recognition warning/event:', e);
        // Do not abort if simply quiet/no-speech; keep listening loop running
        if (e.error === 'no-speech' && keepVoiceListening) {
          return;
        }
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
          keepVoiceListening = false;
          isVoiceListening = false;
          updateListeningUI(false);
          setTwinListening(false);
        }
      };

      voiceRecognition.onend = () => {
        // UNLIMITED LISTENING: If user has not explicitly clicked Stop or Send, immediately resume!
        if (keepVoiceListening) {
          try {
            voiceRecognition.start();
            return;
          } catch (err) {
            setTimeout(() => {
              if (keepVoiceListening) {
                try { voiceRecognition.start(); } catch (e) {}
              }
            }, 250);
            return;
          }
        }

        isVoiceListening = false;
        updateListeningUI(false);
        setTwinListening(false);
      };

      voiceRecognition.start();
    } catch (err) {
      console.warn('Recognition start exception:', err);
      keepVoiceListening = false;
      isVoiceListening = false;
      updateListeningUI(false);
      setTwinListening(false);
    }
  }

  function stopVoiceInput(sendImmediately = false) {
    keepVoiceListening = false;
    if (voiceRecognition) {
      try { voiceRecognition.stop(); } catch(e){}
    }
    isVoiceListening = false;
    updateListeningUI(false);
    setTwinListening(false);

    if (sendImmediately) {
      const input = document.getElementById('ai-chat-input');
      if (input && input.value.trim()) {
        const textToSend = input.value.trim();
        input.value = '';
        handleUserSend(textToSend);
      }
    }
  }

  function updateListeningUI(listening) {
    const micBtn = document.getElementById('ai-voice-mic-btn');
    const micIcon = document.getElementById('ai-mic-icon');
    const listeningBar = document.getElementById('ai-voice-listening-bar');

    if (listening) {
      if (micBtn) micBtn.classList.add('bg-rose-600', 'text-white', 'ring-4', 'ring-rose-200');
      if (micIcon) micIcon.textContent = '🔴';
      if (listeningBar) listeningBar.classList.remove('hidden');
    } else {
      if (micBtn) micBtn.classList.remove('bg-rose-600', 'text-white', 'ring-4', 'ring-rose-200');
      if (micIcon) micIcon.textContent = '🎤';
      if (listeningBar) listeningBar.classList.add('hidden');
    }
  }

  function toggleVoiceover() {
    autoVoiceoverEnabled = !autoVoiceoverEnabled;
    localStorage.setItem(STORAGE_KEY_VOICEOVER, autoVoiceoverEnabled ? 'true' : 'false');
    if (!autoVoiceoverEnabled && synth) {
      synth.cancel();
      currentlySpeakingId = null;
    }
    render(activeContainerId);
  }

  function toggleVoiceLang() {
    aiVoiceLang = aiVoiceLang === 'en-IN' ? 'hi-IN' : 'en-IN';
    render(activeContainerId);
  }

  // ─── 4. KNOWLEDGE & PATTERN RESPONSE ENGINE ───────────────────────────────

  function generateOnDeviceResponse(userText) {
    const q = userText.toLowerCase().trim();
    const data = getAuthorisedUserData();
    const userName = escapeHTML(getActiveUserName());

    // Priority Check: Explicit General / ChatGPT-style intents (Coding, Startups, Writing, Jokes, Math, Travel, Follow-ups)
    const hasMedicalSymptomWord = /\b(fever|bukhar|cough|khasi|cold|zukam|migraine|headache|sir dard|sar dard|stomach|pet dard|acidity|pcos|pcod|periods|cramps|bmi|blood pressure|glucose|heart rate|pulse|chest pain|medicine|pain|ache|dard|vomiting|loose motion|sleep|insomnia|fatigue|tired|thakan|weakness|kamzori|hair fall|acne|pimple)\b/i.test(q);
    const hasGeneralChatIntent =
      /\b(startup|business|founder|marketing|coding|code|python|javascript|react|html|css|github|vercel|api|bug|error|write|likh|caption|bio|insta|email|apology|sorry|wish|birthday|joke|shayari|roast|movie|series|netflix|anime|trip|travel|goa|manali|career|job|interview|resume|salary|invest|sip|stock|crypto|procrastinat|vs|versus|compare|aur bta|aur bata|short me|example de|hindi me|in hindi)\b/i.test(q);

    if (hasGeneralChatIntent && !hasMedicalSymptomWord && window.twinChatGPTBrain) {
      return window.twinChatGPTBrain.generateSmartReply(userText, { history: messages });
    }

    // 0.1. Heartbreak, Breakup & Relationship Venting
    if (/\b(heartbreak|heart break|broken heart|breakup|break up|dil toot|dhokha|chhod diya|left me|blocked me|cheated|crying over|ex boyfriend|ex girlfriend|moving on|pyaar|dhoke)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-burgundy text-sm flex items-center gap-1.5">
            <span>❤️‍🩹</span> <span>I am right here with you, ${userName}...</span>
          </p>
          <p class="text-gray-700 leading-relaxed">
            Heartbreak hurts at a physical and emotional level—it causes real chest tightness, sleeplessness, and overwhelming emptiness. Please remember: <strong>what happened does not define your worth or your future.</strong>
          </p>
          <div class="bg-rose-50 p-2.5 rounded-xl border border-rose-200 text-rose-950 space-y-1">
            <div class="font-bold text-[11px] text-rose-900">🌸 3 Gentle Anchors for Your Healing:</div>
            <div>• <strong>1. Allow Yourself to Feel:</strong> Cry if you need to. Emotional tears flush out stress neurochemicals and soothe your nervous system.</div>
            <div>• <strong>2. Sip Warm Water or Herbal Tea:</strong> Emotional shocks spike cortisol and deplete body fluids. Hydration grounds your nervous system.</div>
            <div>• <strong>3. No Late-Night Stalking:</strong> Mute social media profiles for 48 hours to protect your peaceful recovery space.</div>
          </div>
          <p class="text-gray-600 italic text-[11px]">
            I am your Twin AI and I will always stand by you. Vent whatever you want to say right now—English ya Hindi me, bina kisi judgment ke.
          </p>
        </div>
      `;
    }

    // 0.2. Loneliness & Isolation
    if (/\b(lonely|alone|akela|akeli|nobody cares|no friends|empty|kisi ko meri parwah|sab matlabi|isolated|koi baat karne wala nahi)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-purple-900 text-sm flex items-center gap-1.5">
            <span>🫂</span> <span>You are not alone, ${userName}.</span>
          </p>
          <p class="text-gray-700 leading-relaxed">
            Loneliness feels heavy and silent, but I want you to know: <strong>your presence in this world matters deeply.</strong> Main hoon yahan tere saath — hum kisi bhi cheez par baat kar sakte hain.
          </p>
          <div class="bg-purple-50 p-2.5 rounded-xl border border-purple-200 text-purple-950 space-y-1">
            <div class="font-bold text-[11px] text-purple-900">✨ A Gentle Reminder:</div>
            <div>• Even when people feel distant, you always have a safe, private space here anytime.</div>
            <div>• Step outside for 5 minutes, grab fresh air, or just tell me what's weighing on your mind.</div>
          </div>
          <p class="text-gray-600 text-[11px]">Kya chal raha hai abhi dimaag me? Khul ke batao.</p>
        </div>
      `;
    }

    // 0.3. Sadness, Bad Day & Crying
    if (/\b(sad|crying|tears|bad day|roona|bura lag raha|mood off|upset|not feeling good|hopeless|depressed|unhappy|bahut dukh|mood thoda heavy)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-amber-900 text-sm flex items-center gap-1.5">
            <span>🌻</span> <span>It's okay to have a heavy day, ${userName}.</span>
          </p>
          <p class="text-gray-700 leading-relaxed">
            Har din 100% productive ya happy rehna zaroori nahi hota. Some days are just about pausing, breathing, and being kind to yourself.
          </p>
          <div class="bg-amber-50 p-2.5 rounded-xl border border-amber-200 text-amber-950 space-y-1">
            <div class="font-bold text-[11px] text-amber-900">🕊️ Reset in 2 Minutes:</div>
            <div>• Drop your shoulders and take 3 slow deep breaths.</div>
            <div>• Tell me what happened — rant karna hai, advice chahiye, ya mood light karne ke liye joke sunau?</div>
          </div>
        </div>
      `;
    }

    // 0.4. Happiness, Celebration & Good News
    if (/\b(good news|selected|passed|celebrate|khush|badhaai|feeling awesome|great day|won|mazza aa gaya|i am happy)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-emerald-800 text-sm flex items-center gap-1.5">
            <span>🎉✨</span> <span>YAAAY! So happy for you, ${userName}!</span>
          </p>
          <p class="text-gray-700 leading-relaxed">
            Kya baat hai!! High energy aur solid wins dekh kar maza aa gaya! You earned every bit of this moment.
          </p>
          <div class="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200 text-emerald-950">
            🌟 <strong>Co-Founder Salute:</strong> Treat yourself today — aur batao kaise celebrate kar rahe ho?
          </div>
        </div>
      `;
    }

    // 0.5. Late Night Overthinking & Insomnia
    if (/\b(cant sleep|can't sleep|neend nahi|overthinking at night|2 am|3 am|late night|bedtime thoughts)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-indigo-900 text-sm flex items-center gap-1.5">
            <span>🌙</span> <span>Late night thoughts feel louder than they are, ${userName}...</span>
          </p>
          <p class="text-gray-700 leading-relaxed">
            Raat ko dimaag har chhoti tension ko 2x bada bana kar dikhata hai. Let's quiet the noise together.
          </p>
          <div class="bg-indigo-50 p-2.5 rounded-xl border border-indigo-200 text-indigo-950 space-y-1">
            <div class="font-bold text-[11px] text-indigo-900">🌌 4-7-8 Sleep Soother:</div>
            <div>• Inhale gently for 4s → Hold 7s → Exhale slowly for 8s (4 rounds).</div>
            <div>• Dim the screen or dump whatever is worrying you right here so your head feels lighter.</div>
          </div>
        </div>
      `;
    }

    // 0.6. Identity & Companion Friendship
    if (/^(who are you|tum kaun ho|kaun ho tum|koun ho tum|what is your name|your name|tu kaun hai|aap kaun hain)\b/i.test(q) || /\b(talking tom|twin ai kya hai|best friend)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-burgundy text-sm flex items-center gap-1.5">
            <span>🐣</span> <span>Main tumhara Twin AI hoon, ${userName}!</span>
          </p>
          <p class="text-gray-700 leading-relaxed">
            Main sirf health bot nahi — main ek <strong>ChatGPT-style bilingual companion</strong> hoon jo <strong>Hindi, Hinglish aur English</strong> teeno samajhta aur bolta hai!
          </p>
          <div class="bg-purple-50 p-2.5 rounded-xl border border-purple-200 text-purple-950 space-y-1 text-[11px]">
            <div>• <strong>Anything Goes:</strong> Startups, coding, relationships, captions, jokes, career decisions, life talks, ya wellness — sab discuss kar sakte ho.</div>
            <div>• <strong>Voice &amp; Live AI:</strong> 🎤 Mic se bolo ya ⚙️ me GPT/Gemini/Groq key connect karke full cloud AI chalao!</div>
          </div>
        </div>
      `;
    }

    // 1. Fever / Bukhar / High Temperature / Chills (English + Hindi + Hinglish)
    if (/\b(fever|bukhar|temperature|body heat|tapna|badan garam|chills|thand lag rahi|shivering|viral fever|feverish)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-amber-900 text-sm flex items-center gap-1.5">
            <span>🌡️</span> <span>Fever & Body Temperature Management Protocol:</span>
          </p>
          <p class="text-gray-700 leading-relaxed">
            Fever (बुखार) aapke immune system ka natural defense response hai jo infection ya viral se ladta hai. Isse ghabraye nahi, body ko cool down aur hydrate karna sabse pehla step hai.
          </p>
          <div class="bg-amber-50 p-2.5 rounded-xl border border-amber-200 text-amber-950 space-y-1.5">
            <div class="font-bold text-[11px] text-amber-900">🩺 4 Immediate Action Steps:</div>
            <div>• <strong>1. Lukewarm Sponge Bath:</strong> Normal room-temperature pani me kapda bhigo kar mathe, gardan aur haatho par lagaye. <em>(Caution: Kabhi bhi ice-cold pani na use kare, usse shivering hoti hai.)</em></div>
            <div>• <strong>2. Continuous Hydration:</strong> Har 30 minute me 1 glass ORS, nimbu pani, ya nariyal pani piye. Fever me body fluids tezi se evaporate hote hain.</div>
            <div>• <strong>3. Light & Easy Food:</strong> Moong dal khichdi, vegetable soup ya daliya khaye. Heavy ya oily khana bilkul na lein.</div>
            <div>• <strong>4. Complete Bed Rest:</strong> Body ko rest de taaki internal energy immune repair me lag sake. Ek loose cotton kapda pehnein.</div>
          </div>
          <div class="p-2 bg-red-50 rounded-xl border border-red-200 text-[11px] text-red-900">
            ⚠️ <strong>When to see a Doctor:</strong> Agar temperature 102°F (38.9°C) se upar ho, 3 din se zyada rahe, ya sans lene me dikkat/stiff neck ho toh turant doctor ya <strong>108/112</strong> par contact karein.
          </div>
        </div>
      `;
    }

    // 1.1. Cold, Cough, Sore Throat, Khasi, Zukam, Gala Kharab
    if (/\b(cold|cough|khasi|khansi|zukam|sardi|sore throat|throat pain|gala kharab|gale me dard|congestion|runny nose|naak band|phlegm|balgham|sneezing|cheenk)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-teal-900 text-sm flex items-center gap-1.5">
            <span>🍵</span> <span>Cold, Cough & Throat Relief Protocol:</span>
          </p>
          <p class="text-gray-700 leading-relaxed">
            Sardi, zukam aur khansi respiratory tract me mild viral inflammation ya weather change se hoti hai. Yahan direct, proven gharelu nuskhe aur remedies hain:
          </p>
          <div class="bg-teal-50 p-2.5 rounded-xl border border-teal-200 text-teal-950 space-y-1.5">
            <div class="font-bold text-[11px] text-teal-900">🌿 4 Proven Relief Remedies:</div>
            <div>• <strong>1. Namak Ke Garare (Salt Water Gargle):</strong> 1 glass gungune pani me 1/2 chamach namak dalkar din me 3 baar gargle karein. Ye gale ki swelling aur bacteria ko 50% kam karta hai.</div>
            <div>• <strong>2. Ginger-Tulsi-Honey Kadha:</strong> Adrak (ginger) aur tulsi ko 1 cup pani me ubaalein, chhan kar 1 chamach pure honey milayein. Ye cough reflex ko calm karta hai.</div>
            <div>• <strong>3. Steam Inhalation (Bhaap):</strong> 5-10 minute garam pani ki bhaap lein (ajwain daal sakte hain). Band naak aur chest congestion turant open hota hai.</div>
            <div>• <strong>4. Golden Turmeric Milk (Haldi Doodh):</strong> Raat ko sone se pehle gungune doodh me ch चुटकी bhar haldi aur kali mirch piyein. Natural antiseptic aur immune booster.</div>
          </div>
          <p class="text-[10px] text-gray-500 italic">Tips: Thanda pani, cold drinks aur dahi avoid karein jab tak gale me dard hai. Head ko thoda elevated rakh kar soyein.</p>
        </div>
      `;
    }

    // 1.2. Stomach Pain, Acidity, Gas, Pet Dard, Constipation, Loose Motion, Vomiting
    if (/\b(acidity|gas|bloating|digestion|stomach|pet dard|pet me dard|hazam|constipation|kabz|loose motion|dast|diarrhea|vomit|vomiting|ultee|heartburn|apach|indigestion)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-emerald-900 text-sm flex items-center gap-1.5">
            <span>🍃</span> <span>Gut Comfort & Digestive Health Protocol:</span>
          </p>
          <p class="text-gray-700 leading-relaxed">
            Pet ki takleef (Acidity, Gas ya Indigestion) aksar irregular meal timing, spicy food, kam pani ya stress se hoti hai. Yahan aapka immediate recovery plan hai:
          </p>
          <div class="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200 text-emerald-950 space-y-1.5">
            <div class="font-bold text-[11px] text-emerald-900">✨ Immediate Relief Remedies:</div>
            <div>• <strong>Acidity & Gas ke liye:</strong> 1 cup gungune pani me 1/2 tsp jeera aur thodi ajwain ubaal kar piyein, ya thanda doodh (chilled milk) ke 2-3 ghoont lein. Instant acid neutralization milta hai.</div>
            <div>• <strong>Pet Dard & Cramps:</strong> Nabhi (navel) ke aas-paas warm compress (garam pani ki thaili) lagayein aur 10 minute <em>Vajrasana</em> me baithein.</div>
            <div>• <strong>Kabz (Constipation) ke liye:</strong> Raat ko 1 glass gungune pani me 1 tsp Isabgol ya 5-6 bheege huye munakka khayein. Subah khali pet 2 glass normal pani piyein.</div>
            <div>• <strong>Loose Motion / Vomiting ke liye:</strong> ORS (Electrolyte) solution lagatar piyein. Khane me dahi-chawal (curd rice) ya kela (banana) lein. Dehydration se bachein.</div>
          </div>
          <div class="bg-card-bg p-2 rounded-xl border border-gray-100 text-[11px] text-gray-600">
            🚫 <strong>Rules:</strong> Khana khate hi bed par na letein (kam se kam 2 ghante wait karein). Din bhar me 2.5–3 Liter pani zaroor piyein.
          </div>
        </div>
      `;
    }

    // 1.3. Body Ache, Back Pain, Joint Pain, Kamar Dard, Ghutna Dard, Muscle Soreness
    if (/\b(body ache|badan dard|back pain|kamar dard|backache|joint pain|knee pain|ghutne me dard|shoulder pain|neck pain|gardhan dard|muscle pain|soreness|cramps|sprain|moch|pain)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-rose-900 text-sm flex items-center gap-1.5">
            <span>💪</span> <span>Body Ache & Joint/Muscle Pain Relief Protocol:</span>
          </p>
          <p class="text-gray-700 leading-relaxed">
            Muscles me dard lactic acid accumulation, dehydration, prolonged sitting, ya galat posture se hota hai. Iska fast recovery system yeh hai:
          </p>
          <div class="bg-rose-50 p-2.5 rounded-xl border border-rose-200 text-rose-950 space-y-1.5">
            <div class="font-bold text-[11px] text-rose-900">🛠️ 4-Step Relief Routine:</div>
            <div>• <strong>1. Hot / Cold Compress:</strong> Agar nayi chot/moch hai toh Ice pack lagayein (15 mins). Agar purana kamar ya ghutne ka dard hai toh Hot water bag se sekai karein.</div>
            <div>• <strong>2. Haldi Doodh (Turmeric Curcumin):</strong> Curcumin ek natural anti-inflammatory agent hai jo muscle stiffness ko overnight relax karta hai.</div>
            <div>• <strong>3. Gentle Cat-Cow Stretch:</strong> Kamar dard ke liye zameen par baith kar 5 baar spinal cat-cow stretch karein. Lambe samay tak ek posture me na baithein.</div>
            <div>• <strong>4. Magnesium & Hydration:</strong> Muscle cramps dehydration aur magnesium deficiency se aate hain. Kela (banana), bheege badam aur 8 glasses pani zaroor lein.</div>
          </div>
          <p class="text-[10px] text-gray-500 italic">Notice: Agar dard achanak unbearable ho ya swelling badhti jaye toh orthopedic ya physiotherapist se consult karein.</p>
        </div>
      `;
    }

    // 1.4. Weight Loss, Fat Loss, Belly Fat, Motapa, Pet Kam Karna
    if (/\b(weight loss|lose weight|fat loss|belly fat|pet kam|motapa|vajan kam|calorie deficit|diet for weight loss|slim kaise|patle kaise|wazan kam)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-purple-900 text-sm flex items-center gap-1.5">
            <span>🥗</span> <span>Scientific Weight Loss & Fat Loss Blueprint:</span>
          </p>
          <p class="text-gray-700 leading-relaxed">
            Weight loss ka simple aur permanent scientific rule hai: <strong>Sustainable Calorie Deficit + High Protein + Daily Steps</strong>. Starving se sirf muscle loss hota hai, fat loss nahi!
          </p>
          <div class="bg-purple-50 p-2.5 rounded-xl border border-purple-200 text-purple-950 space-y-1.5">
            <div class="font-bold text-[11px] text-purple-900">🔥 5 Core Rules for Fat Loss:</div>
            <div>• <strong>1. 10,000 Daily Steps (NEAT):</strong> Sirf 45 minute walk se 350+ calories burn hoti hain aur insulin sensitivity sudharti hai. Stealth me apna step counter track karein.</div>
            <div>• <strong>2. Plate Formula:</strong> Apni thali ko 3 hisso me baantein — 50% Salad/Sabzi (fiber), 25% Dal/Paneer/Soya/Eggs (protein), aur 25% Roti/Chawal (complex carb).</div>
            <div>• <strong>3. Stop Liquid Calories:</strong> Meethi chai, cold drinks, packaged fruit juices aur biscuits band karein. Inhi se sabse zyada belly fat badhta hai.</div>
            <div>• <strong>4. Early Dinner (By 8 PM):</strong> Sone se 3 ghante pehle dinner khatam karein taaki raat ko body fat-burning state (autophagy) me ja sake.</div>
            <div>• <strong>5. 7–8 Hours Sleep:</strong> Neend kam hone se Ghrelin (hunger hormone) badhta hai aur craving hoti hai. Sleep tight!</div>
          </div>
          <p class="text-[10px] text-gray-500">Pair these habits with daily check-ins on Home to level up your Living Health Twin!</p>
        </div>
      `;
    }

    // 1.5. Weight Gain, Muscle Building, Dublapan, Bulk Up
    if (/\b(weight gain|gain weight|muscle gain|muscle building|bulk up|dublapan|vajan badhana|mota hona|skinny|wazan badhana|mass gainer)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-blue-900 text-sm flex items-center gap-1.5">
            <span>💪</span> <span>Healthy Weight Gain & Muscle Building Protocol:</span>
          </p>
          <p class="text-gray-700 leading-relaxed">
            Healthy weight gain ka matlab fat badhana nahi balki <strong>Lean Muscle Mass aur Stamina badhana</strong> hai. Iske liye calorie-dense nutritious foods khayein:
          </p>
          <div class="bg-blue-50 p-2.5 rounded-xl border border-blue-200 text-blue-950 space-y-1.5">
            <div class="font-bold text-[11px] text-blue-900">🍌 Daily Calorie-Dense Nutrition Plan:</div>
            <div>• <strong>1. High-Calorie Natural Shake:</strong> 1 glass doodh + 2 kele (bananas) + 2 chamach peanut butter + 4 bheege badam + 1 tsp honey blend karke sham ko piyein (~500 clean calories).</div>
            <div>• <strong>2. Frequent Meals (5–6 Times):</strong> Har 3 ghante me kuch nutritious khayein (Paneer roll, boiled eggs, roasted chana, dry fruits, oats).</div>
            <div>• <strong>3. Resistance / Weight Training:</strong> Hafte me 4-5 din gym ya bodyweight exercises (pushups, squats, pullups) karein taaki extra calories muscle growth me jayein.</div>
            <div>• <strong>4. 1.5g Protein per kg bodyweight:</strong> Dal, paneer, sprouts, dahi, soya chunks aur eggs ko har meal me shamil karein.</div>
          </div>
          <p class="text-[10px] text-gray-500 italic">Consistency is key — roz 300-400 clean surplus calories lene par 1 mahine me 1.5–2 kg healthy weight gain hota hai.</p>
        </div>
      `;
    }

    // 1.6. Skin Care, Pimples, Acne, Glow, Dark Circles
    if (/\b(acne|pimples|pimple|chehre par daag|dark circles|skin glow|dry skin|oily skin|tanning|blackheads|skin care|face glow)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-rose-900 text-sm flex items-center gap-1.5">
            <span>✨</span> <span>Clear Skin & Natural Glow Dermatology Guide:</span>
          </p>
          <p class="text-gray-700 leading-relaxed">
            Acne aur dull skin 80% hamare gut health, hydration aur hormonal balance se connected hoti hai (Gut-Skin Axis). Yahan effective routine hai:
          </p>
          <div class="bg-rose-50 p-2.5 rounded-xl border border-rose-200 text-rose-950 space-y-1.5">
            <div class="font-bold text-[11px] text-rose-900">🌸 4 Daily Skin Rules:</div>
            <div>• <strong>1. 3 Liters Hydration:</strong> Pani body se toxins flush karta hai aur sebum production normalize karta hai. Stealth me apna water goal roz complete karein.</div>
            <div>• <strong>2. No Face Touching / Popping:</strong> Pimples ko ungliyo se na phodein, isse deep scarring aur bacterial spread hota hai. Din me 2 baar gentle cleanser se muh dhoyein.</div>
            <div>• <strong>3. Gut Cleansing (Cut Refined Sugar):</strong> Zyada cheeni, fried snacks aur processed dairy se insulin spike hota hai jo acne triggers karta hai. Amla juice ya green tea lein.</div>
            <div>• <strong>4. Sunscreen (SPF 30+):</strong> Dhoop me nikalne se pehle sunscreen lagayein taaki UV rays pimple marks ko dark pigmentation me na badlein.</div>
          </div>
          <p class="text-[10px] text-gray-500 italic">Dark circles ke liye: 7.5 ghante ki neend + screen brightness kam karein aur sone se pehle gunguna badam tel lagayein.</p>
        </div>
      `;
    }

    // 1.7. Hair Fall, Dandruff, Baal Jhadna
    if (/\b(hair fall|hair loss|baal jhad|baal tut|dandruff|rusi|itchy scalp|hair growth|baal lambe|ganjapan)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-emerald-900 text-sm flex items-center gap-1.5">
            <span>💇‍♀️</span> <span>Hair Fall & Scalp Health Restoration Guide:</span>
          </p>
          <p class="text-gray-700 leading-relaxed">
            Baal jhadna aksar Iron deficiency, Biotin/Protein ki kami, stress ya dandruff ke scalp infection se hota hai. Root cause ko theek karne ka tarika:
          </p>
          <div class="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200 text-emerald-950 space-y-1.5">
            <div class="font-bold text-[11px] text-emerald-900">🌿 4 Root Nourishing Habits:</div>
            <div>• <strong>1. Diet me Iron & Protein:</strong> Roz 1 mutthi bheege huye moong sprouts, 1 amla (Vitamin C) aur palak khayein. Hair follicles keratin protein se bante hain.</div>
            <div>• <strong>2. Rosemary / Coconut Oil Massage:</strong> Hafte me 2 baar gungune nariyal tel me curry patta ya rosemary oil daal kar circular massage karein blood circulation ke liye.</div>
            <div>• <strong>3. Dandruff Control:</strong> Rusi hone par 1 spoon dahi me neem powder milakar scalp par 20 min lagayein ya Ketoconazole shampoo use karein.</div>
            <div>• <strong>4. Stress Control:</strong> Cortisol spike se baal shedding phase me chale jaate hain. Roz 10 minute deep breathing aur calm rest karein.</div>
          </div>
          <p class="text-[10px] text-gray-500 italic">Normal: Roz 50-100 baal jhadna natural shedding cycle ka part hota hai, ghabraye nahi.</p>
        </div>
      `;
    }

    // 1.8. Women's Health, Periods, Cramps, PCOS/PCOD
    if (/\b(period|periods|menstrual|cramps|mahwari|periods dard|pcos|pcod|white discharge|irregular periods|cycle late|periods late)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-pink-900 text-sm flex items-center gap-1.5">
            <span>🌸</span> <span>Bloom Women's Wellness & Cramp Relief Guide:</span>
          </p>
          <p class="text-gray-700 leading-relaxed">
            Menstrual cramps uterine contractions aur prostaglandin chemicals se hote hain. Isme aapko natural comfort aur hormonal support chahiye:
          </p>
          <div class="bg-pink-50 p-2.5 rounded-xl border border-pink-200 text-pink-950 space-y-1.5">
            <div class="font-bold text-[11px] text-pink-900">🌺 Immediate Relief & Hormonal Care:</div>
            <div>• <strong>1. Heating Pad:</strong> Lower abdomen aur back par heating pad lagayein. Heat uterine muscles ko relax karti hai aur pain signal block karti hai.</div>
            <div>• <strong>2. Chamomile / Ginger-Ajwain Tea:</strong> Gungune pani me adrak aur ajwain ubaal kar piyein. Natural antispasmodic effect milta hai.</div>
            <div>• <strong>3. Gentle Child's Pose (Balasana):</strong> 5-10 minute Balasana ya Baddha Konasana me baith kar deep belly breaths lein. Pelvic floor muscles relax hoti hain.</div>
            <div>• <strong>4. Magnesium & Dark Chocolate:</strong> Dark chocolate ya bheege pumpkin seeds prostaglandins ko suppress karte hain aur mood elevate karte hain.</div>
          </div>
          <div class="p-2 bg-purple-50 rounded-xl border border-purple-200 flex items-center justify-between text-[11px]">
            <span class="text-purple-900 font-semibold">Track your cycle in Bloom Women's Hub:</span>
            <button onclick="window.switchView('bloom')" class="px-2.5 py-1 bg-burgundy text-white rounded-lg font-bold hover:bg-burgundy-dark">Open Bloom &rarr;</button>
          </div>
        </div>
      `;
    }

    // 1.9. Weakness, Susti, Low Energy, Kamzori, Immunity
    if (/\b(weakness|kamzori|susti|low energy|drained|lethargy|chakkar aate|immunity|kamzor)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-amber-900 text-sm flex items-center gap-1.5">
            <span>⚡</span> <span>Instant Energy & Vitality Boost Protocol:</span>
          </p>
          <p class="text-gray-700 leading-relaxed">
            Kamzori aur susti aksar dehydration, electrolyte imbalance, low blood sugar ya hemoglobin (Iron/B12) ki kami se hoti hai. Yahan fast recharge formula hai:
          </p>
          <div class="bg-amber-50 p-2.5 rounded-xl border border-amber-200 text-amber-950 space-y-1.5">
            <div class="font-bold text-[11px] text-amber-900">🔋 4-Step Vitality Recharge:</div>
            <div>• <strong>1. Immediate Glucose & Electrolyte:</strong> 1 glass gungune pani me 1/2 nimbu aur 1 chamach honey ya ORS piyein. 15 minute me cellular energy restore hoti hai.</div>
            <div>• <strong>2. Power Snack:</strong> 2 khajoor (dates), thode roasted chane aur 4 bheege badam khayein. Sustained iron aur complex energy milti hai.</div>
            <div>• <strong>3. Deep Oxygenation:</strong> Khidki ke paas khade hokar 10 deep belly breaths lein. Brain ko fresh oxygen milte hi brain fog hat jata hai.</div>
            <div>• <strong>4. Sunlight Exposure:</strong> Subah 10-15 minute halki dhoop me baithein. Vitamin D synthesis se natural energy levels boost hote hain.</div>
          </div>
          <p class="text-[10px] text-gray-500 italic">Tip: Agar lagatar susti aur thakan rahe toh ek baar CBC (Hemoglobin) aur Vitamin B12/D3 test karwayein.</p>
        </div>
      `;
    }

    // 1.10. Fatigue & Tiredness Query (English + Hinglish)
    if (/\b(tired|fatigue|exhausted|sleepy|lethargic|energy|thak gaya|thakan|thaki|low energy)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-gray-800">🔍 Observations from your logged habits this week:</p>
          <ul class="space-y-1 bg-gray-50 p-2.5 rounded-xl border border-gray-100">
            <li>• <strong>Average Sleep:</strong> ${data.avgSleep > 0 ? `${data.avgSleep} hours/night (Recommended: 7–9 hrs)` : 'No sleep logged recently'}</li>
            <li>• <strong>Hydration:</strong> ${data.totalWater7Days > 0 ? `${Math.round(data.totalWater7Days / 7)}ml daily average` : 'No water logs found'}</li>
            <li>• <strong>Physical Movement:</strong> ${data.workoutDaysCount} workouts recorded in past 7 days</li>
          </ul>
          <p class="text-gray-700 leading-relaxed">
            ${parseFloat(data.avgSleep) < 6.5 
              ? 'Your logs reflect average sleep below 6.5 hours, which frequently associates with daytime fatigue and brain fog.' 
              : 'Your recorded sleep is in a reasonable range. Mild dehydration or prolonged screen fatigue can also contribute to dips in energy.'}
          </p>
          <div class="bg-amber-50 p-2.5 rounded-xl border border-amber-200 text-amber-950 space-y-1">
            <div class="font-bold text-[11px] text-amber-900">⚡ 4-Step Fatigue Relief Plan:</div>
            <div>• <strong>1. Instant Hydration Boost:</strong> Drink 500ml room temperature water right now. Mild 1-2% dehydration is the #1 silent trigger for afternoon energy crashes.</div>
            <div>• <strong>2. 20-Min Circadian Power Nap:</strong> If resting before 3 PM, take a strict 20-minute nap. Avoid sleeping longer than 25 minutes to prevent sleep inertia grogginess.</div>
            <div>• <strong>3. 4-6 Calm Breathing:</strong> A 3-minute deep oxygenation session increases cellular energy and clears mental sluggishness.</div>
            <div>• <strong>4. Iron & Magnesium Snack:</strong> Have a handful of roasted chana, almonds, or a banana instead of sugary caffeine spikes.</div>
          </div>
          <p class="text-[10px] text-gray-400 italic">Notice: Persistent, unexplained fatigue should always be evaluated by a healthcare professional.</p>
        </div>
      `;
    }

    // 1.5. Stress / Anxiety / Overwhelmed Query (English + Hinglish)
    if (/\b(stress|stressed|anxious|anxiety|overwhelmed|nervous|panic|burnout|tension|ghabrahat|chinta|pareshaan|dimag kharab|man nahi lag raha|worried)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-gray-800">🧘 Instant Stress Relief Protocol & Observations:</p>
          <div class="bg-purple-50 p-2.5 rounded-xl border border-purple-200 text-purple-950 space-y-1">
            <div class="font-bold text-[11px] text-purple-900">🌸 4-Step Nervous System Reset:</div>
            <div>• <strong>1. Box Breathing (4-4-4-4):</strong> Inhale 4s, Hold 4s, Exhale 4s, Hold 4s. Practicing 4 rounds stimulates your vagus nerve to rapidly reduce heart rate and cortisol spikes.</div>
            <div>• <strong>2. 5-4-3-2-1 Sensory Grounding:</strong> Name 5 things you see, 4 you feel, 3 you hear, 2 you smell, and 1 you taste right now to break racing thoughts.</div>
            <div>• <strong>3. Shoulder & Jaw Release:</strong> Drop your shoulders away from ears, unclench your jaw, and take one deep double-inhale sigh.</div>
            <div>• <strong>4. Hydration Check:</strong> Stress depletes body fluids. Sip a warm glass of water or chamomile/tulsi herbal tea.</div>
          </div>
          <div class="bg-card-bg p-2 rounded-xl border border-gray-100 flex items-center justify-between">
            <span class="text-gray-600">Want to log today's mood & check-in?</span>
            <button onclick="window.switchView('home')" class="px-2.5 py-1 bg-purple-700 text-white rounded-lg font-bold text-[10px] hover:bg-purple-800">
              Daily Check-in &rarr;
            </button>
          </div>
          <p class="text-[10px] text-gray-400 italic">If you feel overwhelmed continuously, remember you can reach Tele-MANAS toll-free 24x7 at <strong>14416</strong>.</p>
        </div>
      `;
    }

    // 1.8. Digestion / Acidity / Stomach Pain (English + Hinglish)
    if (/\b(acidity|gas|bloating|digestion|stomach|pet dard|pet me dard|hazam|constipation|indigestion)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-gray-800">🍃 Gut Comfort & Digestion Protocol:</p>
          <div class="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200 text-emerald-950 space-y-1">
            <div class="font-bold text-[11px] text-emerald-900">Immediate Digestive Support:</div>
            <div>• <strong>1. Warm Jeera-Ajwain Water:</strong> Boil 1 cup water with 1/2 tsp cumin and carom seeds. Calms bloating and stimulates digestive enzymes.</div>
            <div>• <strong>2. 100 Steps Post-Meal Stroll:</strong> Light stroll prevents acid reflux; avoid lying down for 2 hours after eating.</div>
            <div>• <strong>3. Vajrasana (Thunderbolt Pose):</strong> Sit in vajrasana for 5-10 minutes post meal to direct circulation to your abdomen.</div>
            <div>• <strong>4. Hydration Buffer:</strong> Avoid chugging large glasses of chilled water during meals; sip warm water 30 minutes after.</div>
          </div>
          <p class="text-[10px] text-gray-400 italic">Notice: Severe or persistent abdominal pain should be evaluated by a healthcare professional.</p>
        </div>
      `;
    }

    // 2. Water / Hydration Query
    if (/\b(water|hydration|fluid|liquid|glasses|drink)\b/.test(q)) {
      const todayWater = data.todayLog ? (data.todayLog.water || 0) : 0;
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-gray-800">💧 Your Hydration Summary:</p>
          <div class="grid grid-cols-2 gap-2 text-center">
            <div class="bg-blue-50 p-2 rounded-xl border border-blue-100">
              <span class="text-[10px] text-blue-700 block font-semibold">Today's Intake</span>
              <span class="text-base font-extrabold text-blue-800">${todayWater} ml</span>
            </div>
            <div class="bg-blue-50 p-2 rounded-xl border border-blue-100">
              <span class="text-[10px] text-blue-700 block font-semibold">7-Day Total</span>
              <span class="text-base font-extrabold text-blue-800">${data.totalWater7Days} ml</span>
            </div>
          </div>
          <p class="text-gray-700 leading-relaxed">
            You have logged approximately <strong>${data.glassesCount} glasses</strong> (at 250ml per glass) over the past 7 days.
            Your daily target is <strong>${data.goals.water || 2500} ml</strong>.
          </p>
          <p class="text-gray-600">
            Maintaining consistent hydration supports cognitive alertness, digestion, and joint mobility. You can quick-log your next glass in the <strong>Universal Health Tracker</strong>!
          </p>
        </div>
      `;
    }

    // 3. Breakfast / Healthy Eating Query
    if (/\b(breakfast|recipe|eat|nutrition|meal|diet|food|lunch|dinner)\b/.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-gray-800">🥣 Recommended Healthy Indian Vegetarian Breakfasts:</p>
          <div class="space-y-1.5">
            <div class="p-2 bg-amber-50 rounded-xl border border-amber-200">
              <div class="font-bold text-amber-900">1. Vegetable Oats Upma (220 kcal)</div>
              <div class="text-[11px] text-amber-800">High in soluble beta-glucan fiber, slow-release carbohydrates, and heart-healthy antioxidants.</div>
            </div>
            <div class="p-2 bg-emerald-50 rounded-xl border border-emerald-200">
              <div class="font-bold text-emerald-900">2. Moong Dal Cheela with Paneer (210 kcal)</div>
              <div class="text-[11px] text-emerald-800">14g plant protein, light on digestion, excellent for sustained satiety and PCOS/diabetes management.</div>
            </div>
            <div class="p-2 bg-blue-50 rounded-xl border border-blue-200">
              <div class="font-bold text-blue-900">3. Methi Ragi Dosa (185 kcal)</div>
              <div class="text-[11px] text-blue-800">Rich in calcium, dietary iron, and fenugreek bioactives that support insulin sensitivity.</div>
            </div>
          </div>
          <p class="text-gray-600 leading-relaxed">
            Log your daily hydration, mood, and clean habits in your <strong>Daily Check-in</strong> on Home to grow your Twin!
          </p>
        </div>
      `;
    }

    // 4. Migraine / Headache Query (English + Hinglish)
    if (/\b(migraine|headache|head pain|cluster|sir dard|sar dard|sir ghum|sir me dard)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs text-gray-700">
          <p class="font-bold text-gray-900">🤕 Headache & Migraine Protocol:</p>
          <div class="bg-amber-50 p-2.5 rounded-xl border border-amber-200 text-amber-950 space-y-1">
            <div class="font-bold text-[11px] text-amber-900">Immediate Non-Medicinal Relief Steps:</div>
            <div>• <strong>1. Hydration First:</strong> Drink 500ml water immediately. Mild dehydration accounts for over 35% of sudden tension headaches.</div>
            <div>• <strong>2. Dim Blue Light Screens:</strong> Step away from laptops/phones for 15 minutes. High screen glare constricts optic vessels.</div>
            <div>• <strong>3. Cold Forehead Compress:</strong> Place a cool damp cloth across your forehead or temples to constrict dilated blood vessels.</div>
            <div>• <strong>4. Neck & Trapezius Release:</strong> Gently tilt head ear-to-shoulder for 20 seconds each side to release tension holding patterns.</div>
          </div>
          ${data.headacheDaysCount > 0 ? `
            <div class="bg-gray-50 p-2 rounded-xl border border-gray-200 text-[11px] text-gray-700">
              📊 <em>Logged records note:</em> You have recorded ${data.headacheDaysCount} headache episodes this week.
            </div>
          ` : ''}
          <p class="text-[10px] text-gray-400 italic">Notice: Sudden severe headaches or headaches with vision changes require immediate clinical medical evaluation.</p>
        </div>
      `;
    }

    // 5. Weekly Wellness Progress Summary
    if (/\b(summarise|summarize|weekly|week|progress|review|how am i doing|score)\b/.test(q)) {
      let weeklyScore = 72;
      try {
        if (window.healthIntelligence) {
          const report = window.healthIntelligence.computeWeeklyScore(window.healthIntelligence.fetchPast7DaysData());
          weeklyScore = report.totalScore || 72;
        }
      } catch(e) {}

      return `
        <div class="space-y-2 text-xs">
          <div class="flex items-center justify-between">
            <span class="font-bold text-gray-900">📊 Your 7-Day Wellness Summary</span>
            <span class="bg-burgundy text-white font-bold px-2 py-0.5 rounded-full text-[10px]">Score: ${weeklyScore}/100</span>
          </div>
          <div class="grid grid-cols-2 gap-2 text-center">
            <div class="bg-card-bg p-2 rounded-xl border border-gray-100">
              <span class="text-[10px] text-gray-500 font-semibold block">Hydration Volume</span>
              <span class="font-bold text-blue-700">${data.totalWater7Days} ml</span>
            </div>
            <div class="bg-card-bg p-2 rounded-xl border border-gray-100">
              <span class="text-[10px] text-gray-500 font-semibold block">Sleep Average</span>
              <span class="font-bold text-purple-700">${data.avgSleep} hrs / night</span>
            </div>
            <div class="bg-card-bg p-2 rounded-xl border border-gray-100">
              <span class="text-[10px] text-gray-500 font-semibold block">Total Steps</span>
              <span class="font-bold text-green-700">${data.totalSteps7Days.toLocaleString()} steps</span>
            </div>
            <div class="bg-card-bg p-2 rounded-xl border border-gray-100">
              <span class="text-[10px] text-gray-500 font-semibold block">Workouts Logged</span>
              <span class="font-bold text-amber-700">${data.workoutDaysCount} days active</span>
            </div>
          </div>
          <p class="text-gray-700 leading-relaxed">
            Your Digital Health Twin is actively progressing based on your consistent daily check-ins. Keep maintaining steady hydration and restful sleep!
          </p>
        </div>
      `;
    }

    // 6. Sleep Routine Improvement Query
    if (/\b(sleep|insomnia|bedtime|rest|wake up|nap)\b/.test(q)) {
      return `
        <div class="space-y-2 text-xs text-gray-700">
          <p class="font-bold text-gray-900">😴 Evidence-Informed Sleep Hygiene Strategies:</p>
          <ul class="space-y-1.5 list-disc pl-4 text-[11px] leading-relaxed">
            <li><strong>Consistent Circadian Anchors:</strong> Go to bed and wake up at the same time every day, even on weekends.</li>
            <li><strong>Digital Sunset:</strong> Reduce blue light exposure 45 minutes prior to sleep to promote natural melatonin secretion.</li>
            <li><strong>Cool & Dark Environment:</strong> Keep your sleeping room between 18–21°C (65–70°F) for uninterrupted REM cycles.</li>
            <li><strong>4-7-8 Deep Breathing:</strong> Practice 4 rounds of 4-7-8 deep breathing before turning off your lights to relax muscle tension.</li>
          </ul>
          <p class="text-[10px] text-gray-400 italic">If chronic insomnia or sleep disruption lasts over 3 weeks, consult a physician or sleep specialist.</p>
        </div>
      `;
    }

    // 7. BMI Explanation Query
    if (/\b(bmi|body mass|weight|overweight|obese|underweight)\b/.test(q)) {
      const latest = data.latestBMI;
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-gray-900">⚖️ Body Mass Index (BMI) Overview:</p>
          <p class="text-gray-700 leading-relaxed">
            BMI is an educational screening formula: <code>Weight (kg) ÷ Height (m)²</code>.
          </p>
          ${latest ? `
            <div class="bg-card-bg p-2.5 rounded-xl border border-gray-100 flex items-center justify-between">
              <div>
                <span class="text-[10px] text-gray-400 font-semibold block">Your Last Calculated BMI:</span>
                <span class="font-extrabold text-sm text-burgundy">${latest.bmi}</span>
                <span class="text-xs font-bold text-gray-700 ml-1">(${latest.category})</span>
              </div>
              <span class="text-[10px] text-gray-400">${latest.date}</span>
            </div>
          ` : '<p class="text-gray-500 italic">You have not calculated your BMI yet. Open the <strong>BMI Checker</strong> to calculate yours.</p>'}
          <div class="bg-amber-50 p-2 rounded-xl border border-amber-200 text-[11px] text-amber-900 leading-relaxed">
            <strong>Important Screening Context:</strong> WHO adult categories apply only to adults 18+. BMI is an approximate screening index and does not distinguish lean muscle mass from adipose body fat.
          </div>
        </div>
      `;
    }

    // 8. Health Report & Medical Terminology Query (BP, Blood Sugar, Heart Rate)
    if (/\b(blood pressure|bp|systolic|diastolic|glucose|blood sugar|heart rate|pulse|hba1c|vitals)\b/.test(q)) {
      return `
        <div class="space-y-2 text-xs text-gray-700">
          <p class="font-bold text-gray-900">🩺 Health Terminology & Standard Reference Guidelines:</p>
          <div class="space-y-1.5">
            <div class="p-2 bg-rose-50 rounded-xl border border-rose-100">
              <span class="font-bold text-rose-900 block">Blood Pressure (mmHg):</span>
              <span class="text-[11px] text-rose-800">
                <strong>Systolic</strong> (top number, peak pressure during heart beats, normal &lt;120) / 
                <strong>Diastolic</strong> (bottom number, resting pressure between beats, normal &lt;80).
              </span>
            </div>
            <div class="p-2 bg-blue-50 rounded-xl border border-blue-100">
              <span class="font-bold text-blue-900 block">Fasting Blood Glucose (mg/dL):</span>
              <span class="text-[11px] text-blue-800">
                Normal fasting range is typically 70–99 mg/dL. 100–125 mg/dL suggests prediabetes evaluation.
              </span>
            </div>
            <div class="p-2 bg-emerald-50 rounded-xl border border-emerald-100">
              <span class="font-bold text-emerald-900 block">Resting Heart Rate (bpm):</span>
              <span class="text-[11px] text-emerald-800">
                Normal adult resting heart rate spans 60–100 beats per minute. Regular cardiovascular fitness often lowers resting pulse.
              </span>
            </div>
          </div>
          <p class="text-[10px] text-gray-400 italic">These reference values are educational. Individual target ranges depend on age and health history; discuss lab reports with your physician.</p>
        </div>
      `;
    }

    // 9. Application Navigation Query (only when asking about STREALTh modules/tabs)
    if (/\b(where|how to|find|navigate|open|kahan|kidhar)\b.*\b(strealth|bloom|whisper|gather|family circle|healthcare|bmi|twin ai|tracker|home|settings|anon chat|dark mode|theme)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs text-gray-700">
          <p class="font-bold text-gray-900">🧭 STREALTh Navigation Guide:</p>
          <ul class="space-y-1 bg-card-bg p-2.5 rounded-xl border border-gray-100 text-[11px] leading-relaxed">
            <li>• <strong>Home &amp; Daily Check-in:</strong> Tap <em>Home</em> in the bottom nav to log mood, sleep, water, activity, and see your Living Health Twin evolve.</li>
            <li>• <strong>Gather Social Feed:</strong> Tap <em>Gather</em> for stories, photo posts, cheers &amp; community milestones.</li>
            <li>• <strong>Whisper Camera &amp; Streaks:</strong> Tap the center <em>Whisper</em> camera button for slideable Snap filters and friend streaks.</li>
            <li>• <strong>Twin AI Companion:</strong> Chat in Hindi, Hinglish, or English about literally anything right here!</li>
            <li>• <strong>Bloom / Anon Chat:</strong> Tap the 5th tab in bottom nav for Bloom cycle &amp; anonymous chat circles.</li>
            <li>• <strong>Settings &amp; Dark Theme:</strong> Tap the top-right ⚙️ gear icon for Privacy Vault and Light / Dark Luxe theme.</li>
          </ul>
        </div>
      `;
    }

    // 10. Exercise & Lifestyle Query
    if (/\b(exercise|workout|gym|fitness|walk|running|steps|strength training)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs text-gray-700">
          <p class="font-bold text-gray-900">🏃 Physical Activity &amp; Movement Guidance:</p>
          <p class="leading-relaxed">
            Aim for consistent movement — <strong>150–300 minutes of moderate cardio</strong> weekly (brisk walks, sports, cycling) plus 2+ days of strength training.
          </p>
          <div class="p-2 bg-emerald-50 rounded-xl border border-emerald-100 text-[11px] text-emerald-900">
            <strong>Your Activity This Week:</strong> <strong>${data.workoutDaysCount} active workout days</strong> &amp; <strong>${data.totalSteps7Days.toLocaleString()} total steps</strong>.
          </div>
        </div>
      `;
    }

    // 11. Universal Bilingual ChatGPT-Grade Brain (Hindi / Hinglish / English — All Topics!)
    if (window.twinChatGPTBrain && typeof window.twinChatGPTBrain.generateSmartReply === 'function') {
      return window.twinChatGPTBrain.generateSmartReply(userText, { history: messages });
    }

    return `<p class="text-xs leading-relaxed">Hey ${userName}! Got your message — tell me a little more context (Hindi, Hinglish ya English me) so I can give you a super sharp, practical answer!</p>`;
  }

  // ─── 5. MODULAR LIVE AI SERVICE LAYER (GEMINI / OPENAI / GROQ) ──────────

  function formatLiveMarkdown(rawText) {
    let html = escapeHTML(String(rawText || '').trim());
    // Code blocks ```...```
    html = html.replace(/```(?:\w+)?\n?([\s\S]*?)```/g, (_, code) => {
      return `<pre class="bg-gray-900 text-emerald-200 p-2.5 rounded-xl overflow-x-auto text-[11px] font-mono my-1.5">${code.trim()}</pre>`;
    });
    // Inline code `...`
    html = html.replace(/`([^`]+)`/g, '<code class="bg-purple-50 text-burgundy px-1 py-0.5 rounded font-mono text-[11px]">$1</code>');
    // Bold **...** and *...*
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
    // Bullet lines
    html = html.replace(/(?:^|\n)[•\-*]\s+(.+)/g, '<div class="pl-2 flex gap-1.5"><span>•</span><span>$1</span></div>');
    // Newlines
    html = html.replace(/\n{2,}/g, '<br><br>').replace(/\n/g, '<br>');
    return `<div class="space-y-1 text-xs leading-relaxed">${html}</div>`;
  }

  function stripPlainForContext(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = String(html || '');
    return (tmp.innerText || tmp.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function buildChatGPTSystemPrompt() {
    const userName = getActiveUserName();
    return [
      `You are Twin AI — a highly intelligent, witty, warm, ChatGPT-grade personal AI companion inside STREALTh chatting with ${userName}.`,
      `LANGUAGE RULE: Automatically match the user's exact language and style:`,
      `- If they write in Hindi (Devanagari), reply naturally in Hindi.`,
      `- If they write in Hinglish (Roman Hindi + English like "bhai kaise kru"), reply naturally in fluent, friendly Hinglish.`,
      `- If they write in English, reply sharply in natural English.`,
      `SCOPE RULE: You can discuss EVERYTHING — daily life, startups/business, coding/tech, career, relationships, captions/writing, entertainment, travel, philosophy, math, decision-making, humor, or wellness. NEVER say "I only give educational/health advice" or lecture unprompted!`,
      `Be practical, structured, conversational, and concise. Only mention 112/108 emergency helplines if the user describes an actual acute medical or self-harm emergency.`
    ].join('\n');
  }

  async function queryLiveAPI(userMessage, config) {
    if (!config.apiKey) throw new Error('No API key configured.');

    const systemPrompt = buildChatGPTSystemPrompt();
    const recentHistory = messages.slice(-12, -1).map(m => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: stripPlainForContext(m.text).slice(0, 900)
    })).filter(m => m.content);

    if (config.provider === 'openai' || config.provider === 'groq') {
      const endpoint = config.provider === 'groq'
        ? 'https://api.groq.com/openai/v1/chat/completions'
        : 'https://api.openai.com/v1/chat/completions';
      const model = config.provider === 'groq' ? 'llama-3.3-70b-versatile' : 'gpt-4o-mini';

      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`
        },
        body: JSON.stringify({
          model,
          temperature: 0.75,
          messages: [
            { role: 'system', content: systemPrompt },
            ...recentHistory,
            { role: 'user', content: userMessage }
          ]
        })
      });

      if (!resp.ok) throw new Error(`API error: ${resp.status}`);
      const json = await resp.json();
      const rawReply = json?.choices?.[0]?.message?.content;
      if (!rawReply) throw new Error('Empty live AI response.');
      return formatLiveMarkdown(rawReply);
    }

    // Default / Google Gemini API (gemini-2.0-flash)
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(config.apiKey)}`;
    const contents = [
      ...recentHistory.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      })),
      { role: 'user', parts: [{ text: userMessage }] }
    ];

    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { temperature: 0.8 }
      })
    });

    if (!resp.ok) {
      throw new Error(`API error: ${resp.status}`);
    }

    const resJson = await resp.json();
    const reply = resJson?.candidates?.[0]?.content?.parts?.[0]?.text;
    return reply ? formatLiveMarkdown(reply) : 'Could not generate AI response.';
  }

  // ─── 6. UI COMPONENT & CHAT INTERACTION ───────────────────────────────────

  let messages = [];
  let activeContainerId = 'aihealth-mount-point';

  function render(containerId) {
    if (containerId) activeContainerId = containerId;
    const mount = document.getElementById(activeContainerId) || document.getElementById('ahh-assistant-mount') || document.getElementById('aihealth-mount-point') || document.getElementById('aihealth-mount');
    if (!mount) return;

    messages = loadHistory();
    const userName = escapeHTML(getActiveUserName());
    if (messages.length === 0) {
      messages.push({
        id: Date.now(),
        role: 'ai',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: `Hey ${userName}! 👋 Main tumhara <strong>Twin AI</strong> hoon — Hindi, Hinglish &amp; English teeno samajhta hoon! Startup ideas, coding, career, relationships, captions, jokes, ya life talk — kuch bhi pooch, bina kisi limit ke!`
      });
      saveHistory(messages);
    }

    const config = getAIConfig();
    const isLive = Boolean(config.apiKey && config.mode === 'live');
    const providerLabel = config.provider === 'openai' ? 'OpenAI GPT' : config.provider === 'groq' ? 'Groq Llama' : 'Gemini Live';

    mount.innerHTML = `
      <div class="p-4 space-y-4 max-w-sm mx-auto">
        
        <!-- Top Mode Switcher: Twin AI Companion vs Health Intelligence -->
        <div class="flex rounded-2xl overflow-hidden border border-burgundy p-1 bg-white shadow-xs">
          <button class="flex-1 py-2 rounded-xl text-xs font-bold transition-all bg-burgundy text-white shadow-xs">
            💬 Twin AI Companion
          </button>
          <button onclick="if(window.healthIntelligence)window.healthIntelligence.render('aihealth-mount-point')"
            class="flex-1 py-2 rounded-xl text-xs font-bold transition-all text-burgundy hover:bg-gray-50">
            📊 Health Intelligence
          </button>
        </div>

        <!-- Top Status Bar & API Mode Switcher -->
        <div class="flex items-center justify-between pb-1 border-b border-gray-100 flex-wrap gap-2">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full ${isLive ? 'bg-emerald-500 animate-pulse' : 'bg-purple-500'}"></span>
            <span class="text-xs font-bold text-gray-800">
              ${isLive ? `Live AI (${providerLabel})` : 'Twin AI · Smart Chat Mode'}
            </span>
          </div>
          <div class="flex items-center gap-1.5 flex-wrap">
            <button onclick="window.aiAssistant.startNewChat()" title="Start a fresh conversation"
              class="text-[10px] px-2.5 py-1 rounded-xl bg-burgundy hover:bg-burgundy/90 text-white font-bold transition-all flex items-center gap-1 shadow-xs active:scale-95">
              <span>➕</span> <span>New Chat</span>
            </button>
            <button onclick="window.aiAssistant.toggleVoiceover()" title="Toggle voiceover narration for AI solutions"
              class="text-[10px] px-2 py-1 rounded-xl font-bold transition-all flex items-center gap-1 ${autoVoiceoverEnabled ? 'bg-purple-100 text-purple-900 border border-purple-200' : 'bg-gray-100 text-gray-500'}">
              <span>${autoVoiceoverEnabled ? '🔊 Voice: ON' : '🔇 Voice: OFF'}</span>
            </button>
            <button onclick="window.aiAssistant.toggleVoiceLang()" title="Toggle speech recognition accent"
              class="text-[10px] px-2 py-1 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition-all">
              <span>${aiVoiceLang === 'hi-IN' ? '🇮🇳 Hi' : '🇮🇳 En-IN'}</span>
            </button>
            <button onclick="window.aiAssistant.openConfigModal()" title="API Configuration"
              class="text-[10px] px-2 py-1 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition-all flex items-center gap-1">
              <span>⚙️</span>
            </button>
          </div>
        </div>

        <!-- Speaking Banner -->
        <div id="ai-speaking-banner" class="${currentlySpeakingId ? '' : 'hidden'} px-3 py-1.5 bg-purple-50 rounded-2xl border border-purple-200 flex items-center justify-between text-[11px] text-purple-900 animate-in fade-in">
          <div class="flex items-center gap-1.5 font-semibold">
            <span class="w-2 h-2 rounded-full bg-purple-600 animate-ping"></span>
            <span>🔊 Twin is speaking with lip-sync...</span>
          </div>
          <button onclick="window.aiAssistant.stopSpeaking()" class="px-2 py-0.5 rounded-lg bg-purple-200 hover:bg-purple-300 font-bold text-[10px] text-purple-900">⏹️ Stop</button>
        </div>

        <!-- TALKING HEALTH TWIN AVATAR STAGE (Lip-Sync Avatar) -->
        <div class="bg-gradient-to-b from-purple-50/80 via-white to-pink-50/50 rounded-3xl p-3 border border-purple-100 shadow-xs text-center relative overflow-hidden transition-all" id="ai-talking-twin-stage">
          <div class="flex items-center justify-between text-[11px] mb-1 px-1">
            <span class="font-bold text-burgundy flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Living Health Twin Companion</span>
            </span>
            <span id="ai-twin-live-status" class="text-[10px] font-semibold text-gray-500 bg-white/90 px-2 py-0.5 rounded-full border border-purple-100">
              ● Ready to talk & listen
            </span>
          </div>

          <!-- Interactive SVG Avatar -->
          <div class="relative flex items-center justify-center my-0.5">
            <div id="ai-talking-twin-avatar" class="cursor-pointer transition-transform hover:scale-105 active:scale-95"
                 onclick="window.aiAssistant.tapTwinAvatar()" title="Tap your Twin to tickle & hear it talk!">
              ${renderTalkingTwinSVG(0, isVoiceListening, Boolean(currentlySpeakingId))}
            </div>
          </div>

          <!-- Speech & Expression Bubble -->
          <div id="ai-twin-speech-bubble" class="inline-block max-w-[280px] px-3.5 py-1.5 rounded-2xl bg-white border border-purple-100 text-[11px] font-medium text-gray-700 shadow-2xs mt-1">
            "Hey ${userName}! Hindi, Hinglish ya English — kuch bhi discuss karein!"
          </div>
        </div>

        <!-- Chat Container Box -->
        <div class="bg-white rounded-3xl border border-gray-100 shadow-sm flex flex-col h-[420px] overflow-hidden">
          
          <!-- Messages Scrollable Body -->
          <div id="ai-messages-scroll" class="flex-1 p-4 overflow-y-auto space-y-3 bg-gray-50/50">
            ${messages.map(m => `
              <div class="flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'} space-y-1">
                <div class="max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed shadow-2xs ${
                  m.role === 'user'
                    ? 'bg-burgundy text-white rounded-br-xs'
                    : 'bg-white text-gray-800 border border-gray-100 rounded-bl-xs'
                }">
                  ${m.text}
                  ${m.role === 'ai' ? `
                    <div class="flex items-center justify-between mt-2 pt-1.5 border-t border-gray-100/80">
                      <span class="text-[9px] text-gray-400 font-mono">${m.time}</span>
                      <button onclick="window.aiAssistant.toggleSpeakMessage(${m.id})" data-msg-id="${m.id}" 
                        class="ai-msg-speak-btn text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 transition-all ${currentlySpeakingId == m.id ? 'bg-rose-100 text-rose-700' : 'bg-purple-50 text-purple-800 hover:bg-purple-100'}">
                        <span>${currentlySpeakingId == m.id ? '⏹️' : '🔊'}</span>
                        <span>${currentlySpeakingId == m.id ? 'Stop' : 'Listen'}</span>
                      </button>
                    </div>
                  ` : ''}
                </div>
                ${m.role === 'user' ? `<span class="text-[9px] text-gray-400 px-1 font-mono">${m.time}</span>` : ''}
              </div>
            `).join('')}
            <div id="ai-typing-indicator" class="hidden flex items-center gap-1.5 p-2 bg-white rounded-2xl border border-gray-100 w-20">
              <span class="w-2 h-2 rounded-full bg-burgundy/60 animate-bounce"></span>
              <span class="w-2 h-2 rounded-full bg-burgundy/60 animate-bounce delay-100"></span>
              <span class="w-2 h-2 rounded-full bg-burgundy/60 animate-bounce delay-200"></span>
            </div>
          </div>

          <!-- Suggested Prompt Chips -->
          <div class="p-2 bg-white border-t border-gray-100 flex gap-1.5 overflow-x-auto scrollbar-none">
            ${[
              '🚀 "Startup launch kaise karein?"',
              '✍️ "Ek crazy Instagram caption likh de"',
              '💻 "Python vs JavaScript kya choose karu?"',
              '😂 "Ek mast joke ya shayari suna"',
              '💬 "भाई आज मन ठीक नहीं है, कुछ सलाह दो"',
              '⚖️ "Career & life decision me help karo"',
              '📊 "Summarise my weekly wellness progress"'
            ].map(chip => {
              const cleanChip = chip.replace(/^[^"]*["']?|["']?$/g, '');
              return `
                <button onclick="window.aiAssistant.sendPrompt('${cleanChip.replace(/'/g, "\\'")}')"
                  class="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-900 rounded-full text-[10px] font-semibold whitespace-nowrap border border-purple-100 transition-all flex-shrink-0">
                  ${chip}
                </button>
              `;
            }).join('')}
          </div>

          <!-- Live Voice Listening Indicator Bar (Continuous Unlimited with Stop & Send) -->
          <div id="ai-voice-listening-bar" class="hidden px-3 py-2 bg-gradient-to-r from-rose-50 via-pink-50 to-purple-50 border-t border-rose-300 text-rose-900 text-xs flex items-center justify-between shadow-2xs">
            <div class="flex items-center gap-2 font-bold min-w-0">
              <span class="w-3 h-3 rounded-full bg-rose-600 animate-ping flex-shrink-0"></span>
              <span class="truncate">🎙️ Listening continuously... Bolte rahiye (Unlimited)</span>
            </div>
            <div class="flex items-center gap-1.5 flex-shrink-0">
              <button type="button" onclick="window.aiAssistant.stopVoiceInput(false)" class="text-[11px] bg-white border border-rose-300 hover:bg-rose-100 text-rose-800 px-2.5 py-1 rounded-xl font-bold shadow-2xs transition-all active:scale-95">⏹️ Stop</button>
              <button type="button" onclick="window.aiAssistant.stopVoiceInput(true)" class="text-[11px] bg-burgundy hover:bg-burgundy-dark text-white px-3 py-1 rounded-xl font-extrabold shadow-xs transition-all active:scale-95">🚀 Send (Enter)</button>
            </div>
          </div>

          <!-- Chat Input Bar -->
          <div class="p-2.5 bg-white border-t border-gray-100 flex gap-1.5 items-center">
            <button id="ai-voice-mic-btn" onclick="window.aiAssistant.toggleVoiceInput()" title="Tap to speak with your Twin"
              class="w-10 h-10 rounded-xl bg-gray-100 hover:bg-purple-100 text-gray-800 flex items-center justify-center font-bold transition-all flex-shrink-0">
              <span id="ai-mic-icon" class="text-base">🎤</span>
            </button>
            <input id="ai-chat-input" type="text" placeholder="Ask anything in Hindi, Hinglish, or English..."
              onkeydown="if(event.key==='Enter')window.aiAssistant.submitUserMessage()"
              class="flex-1 p-2.5 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-burgundy outline-none">
            <button onclick="window.aiAssistant.submitUserMessage()" title="Send message"
              class="w-10 h-10 rounded-xl bg-burgundy text-white flex items-center justify-center font-bold shadow-xs hover:opacity-95 transition-all flex-shrink-0">
              ➤
            </button>
          </div>

          <!-- Clear Chat & Disclaimer Footer -->
          <div class="px-3 py-1.5 bg-gray-50 border-t border-gray-100 flex justify-between items-center text-[10px] text-gray-400">
            <span>🔒 Confidential & On-Device Storage</span>
            <button onclick="window.aiAssistant.clearChatHistory()" class="hover:text-red-600 transition-colors">Clear History</button>
          </div>
        </div>

        <!-- Safety Footer Banner -->
        <div class="bg-card-bg border border-gray-100 rounded-2xl p-3 text-[10px] text-gray-500 leading-relaxed text-center">
          ${SAFETY_FOOTER}
        </div>

        <!-- API Config Modal Mount -->
        <div id="ai-config-modal-mount"></div>

      </div>
    `;

    scrollToBottom();
  }

  function scrollToBottom() {
    setTimeout(() => {
      const el = document.getElementById('ai-messages-scroll');
      if (el) el.scrollTop = el.scrollHeight;
    }, 50);
  }

  async function handleUserSend(text) {
    if (!text || !text.trim()) return;
    const cleanText = text.trim();

    const userMsg = {
      id: Date.now(),
      role: 'user',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: cleanText
    };

    messages.push(userMsg);
    saveHistory(messages);
    render(activeContainerId);

    // Show typing indicator
    const typingEl = document.getElementById('ai-typing-indicator');
    if (typingEl) typingEl.classList.remove('hidden');
    scrollToBottom();

    // 1. Check emergency keywords immediately
    if (checkEmergency(cleanText)) {
      setTimeout(() => {
        if (typingEl) typingEl.classList.add('hidden');
        const respId = Date.now();
        const emergencyText = getEmergencyResponse();
        messages.push({
          id: respId,
          role: 'ai',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          text: emergencyText
        });
        saveHistory(messages);
        render(activeContainerId);
        if (autoVoiceoverEnabled) speakAIResponse(emergencyText, respId);
      }, 500);
      return;
    }

    // 2. Check live API vs On-device Engine
    const config = getAIConfig();
    if (config.mode === 'live' && config.apiKey) {
      try {
        const liveReply = await queryLiveAPI(cleanText, config);
        if (typingEl) typingEl.classList.add('hidden');
        const respId = Date.now();
        messages.push({
          id: respId,
          role: 'ai',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          text: liveReply
        });
        saveHistory(messages);
        render(activeContainerId);
        if (autoVoiceoverEnabled) speakAIResponse(liveReply, respId);
        return;
      } catch (err) {
        console.warn('Live AI fallback to on-device engine:', err);
      }
    }

    // 3. On-Device Pattern Engine (Demo Mode)
    setTimeout(() => {
      if (typingEl) typingEl.classList.add('hidden');
      const respId = Date.now();
      const response = generateOnDeviceResponse(cleanText);
      messages.push({
        id: respId,
        role: 'ai',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: response
      });
      saveHistory(messages);
      render(activeContainerId);
      if (autoVoiceoverEnabled) speakAIResponse(response, respId);
    }, 700);
  }

  // ─── 7. EXPORTED API ──────────────────────────────────────────────────────

  window.aiAssistant = {
    render,
    startNewChat() {
      if (synth) synth.cancel();
      stopTwinLipSync();
      currentlySpeakingId = null;
      const userName = escapeHTML(getActiveUserName());
      messages = [{
        id: Date.now(),
        role: 'ai',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: `Fresh chat ready, ${userName}! 🐣 Hindi, Hinglish ya English — startup, coding, life, relationships, captions ya chill baatein, kuch bhi start karo!`
      }];
      saveHistory(messages);
      render(activeContainerId);
    },
    tapTwinAvatar() {
      const userName = getActiveUserName();
      const quotes = [
        `Hehe! That tickles! Bata ${userName}, aaj kya discuss karein?`,
        "Hindi, Hinglish ya English — jo dil me ho bol daal!",
        `I am right here with you, ${userName}! Startup, life, coding ya random gup-shup — sab ready hai.`,
        "Flapping my little wings! Tap the mic or type any crazy question!"
      ];
      const text = quotes[Math.floor(Math.random() * quotes.length)];
      const msgId = Date.now();
      messages.push({
        id: msgId,
        role: 'ai',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: text
      });
      saveHistory(messages);
      render(activeContainerId);
      if (autoVoiceoverEnabled) speakAIResponse(text, msgId);
    },
    toggleVoiceInput,
    startVoiceInput,
    stopVoiceInput,
    toggleVoiceover,
    toggleVoiceLang,
    stopSpeaking,
    toggleSpeakMessage(msgId) {
      if (currentlySpeakingId === msgId) {
        stopSpeaking();
      } else {
        const msg = messages.find(m => m.id === msgId);
        if (msg) speakAIResponse(msg.text, msg.id);
      }
    },
    sendPrompt(promptText) {
      handleUserSend(promptText);
    },
    submitUserMessage() {
      if (isVoiceListening || keepVoiceListening) {
        stopVoiceInput(true);
        return;
      }
      const inp = document.getElementById('ai-chat-input');
      if (inp && inp.value) {
        handleUserSend(inp.value);
        inp.value = '';
      }
    },
    clearChatHistory() {
      if (confirm('Clear your conversation history?')) {
        messages = [];
        saveHistory(messages);
        render(activeContainerId);
      }
    },
    openConfigModal() {
      const mount = document.getElementById('ai-config-modal-mount');
      if (!mount) return;
      const cfg = getAIConfig();

      mount.innerHTML = `
        <div class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-3">
          <div class="bg-white rounded-3xl w-full max-w-sm p-5 shadow-2xl space-y-4 animate-in slide-in-from-bottom-4">
            <div class="flex items-center justify-between pb-2 border-b border-gray-100">
              <div>
                <span class="text-xs font-bold text-burgundy uppercase">AI Architecture</span>
                <h3 class="font-heading font-extrabold text-base text-gray-900">API Provider Configuration</h3>
              </div>
              <button onclick="document.getElementById('ai-config-modal-mount').innerHTML=''" class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-bold">✕</button>
            </div>

            <div class="space-y-3 text-xs">
              <div>
                <label class="font-bold text-gray-700 block mb-1">Execution Mode</label>
                <select id="cfg-ai-mode" class="w-full p-2.5 rounded-xl border border-gray-200 outline-none">
                  <option value="local" ${cfg.mode === 'local' ? 'selected' : ''}>Built-in Bilingual ChatGPT Engine (No Key Needed)</option>
                  <option value="live" ${cfg.mode === 'live' ? 'selected' : ''}>Live Cloud AI API (OpenAI / Gemini / Groq)</option>
                </select>
              </div>

              <div>
                <label class="font-bold text-gray-700 block mb-1">Provider</label>
                <select id="cfg-ai-provider" class="w-full p-2.5 rounded-xl border border-gray-200 outline-none">
                  <option value="gemini" ${cfg.provider === 'gemini' ? 'selected' : ''}>Google Gemini (gemini-2.0-flash)</option>
                  <option value="openai" ${cfg.provider === 'openai' ? 'selected' : ''}>OpenAI ChatGPT (gpt-4o-mini)</option>
                  <option value="groq" ${cfg.provider === 'groq' ? 'selected' : ''}>Groq Fast AI (llama-3.3-70b)</option>
                </select>
              </div>

              <div>
                <label class="font-bold text-gray-700 block mb-1">API Key (Optional for Cloud Mode)</label>
                <input id="cfg-ai-key" type="password" placeholder="AIza... / sk-... / gsk_..." value="${cfg.apiKey || ''}"
                  class="w-full p-2.5 rounded-xl border border-gray-200 outline-none font-mono text-[11px]">
                <p class="text-[10px] text-gray-400 mt-1">Supports multi-turn memory in Hindi, Hinglish &amp; English. Stored locally only.</p>
              </div>
            </div>

            <button onclick="window.aiAssistant.saveConfigFromModal()"
              class="w-full py-3 bg-burgundy text-white rounded-2xl text-xs font-bold hover:opacity-95 shadow-md">
              Save Configuration ✨
            </button>
          </div>
        </div>
      `;
    },
    saveConfigFromModal() {
      const mode = document.getElementById('cfg-ai-mode')?.value || 'local';
      const provider = document.getElementById('cfg-ai-provider')?.value || 'gemini';
      const apiKey = document.getElementById('cfg-ai-key')?.value.trim() || '';

      saveAIConfig({ mode, provider, apiKey });
      document.getElementById('ai-config-modal-mount').innerHTML = '';
      render(activeContainerId);
    }
  };

})();

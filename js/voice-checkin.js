/**
 * STREALTh - Social Wellness & Health Intelligence Platform
 * Voice Check-in Engine (Web Speech API + Hinglish Parsing + Speech Synthesis)
 * HEXWARTZ 2026, Healthcare Track
 */

class VoiceCheckinEngine {
  constructor() {
    this.recognition = null;
    this.isListening = false;
    this.currentLang = 'en-IN'; // 'en-IN' | 'hi-IN'
    this.isMuted = localStorage.getItem('voice_checkin_muted') === 'true';
    this.synth = window.speechSynthesis || null;
    this.isSupported = ('webkitSpeechRecognition' in window) || ('SpeechRecognition' in window);
    this.lastDetected = null;

    this.init();
  }

  init() {
    this.shouldKeepListening = false;
    this.accumulatedTranscript = '';

    if (this.isSupported) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = this.currentLang;

      this.recognition.onstart = () => {
        this.isListening = true;
        this.updateMicUI(true);
      };

      this.recognition.onresult = (event) => {
        let interimTranscript = '';
        let newlyFinal = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            newlyFinal += event.results[i][0].transcript + ' ';
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        if (newlyFinal) {
          this.accumulatedTranscript += newlyFinal;
        }

        const transcript = (this.accumulatedTranscript + interimTranscript).trim();
        if (transcript) {
          const input = document.getElementById('voiceTranscriptInput');
          if (input) input.value = transcript;
          this.parseAndPreview(transcript);
        }
      };

      this.recognition.onerror = (event) => {
        console.warn('Speech recognition warning:', event.error);
        if (event.error === 'no-speech' && this.shouldKeepListening) {
          return; // Ignore momentary silence in continuous mode
        }
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          this.shouldKeepListening = false;
          this.isListening = false;
          this.updateMicUI(false);
          this.showStatusToast('Microphone access blocked. You can still type or use sample voice pills!');
        }
      };

      this.recognition.onend = () => {
        if (this.shouldKeepListening) {
          try {
            this.recognition.start();
            return;
          } catch (e) {
            setTimeout(() => {
              if (this.shouldKeepListening) {
                try { this.recognition.start(); } catch (err) {}
              }
            }, 250);
            return;
          }
        }

        this.isListening = false;
        this.updateMicUI(false);

        // Auto-check if transcript contains "save" or "done" to submit
        const input = document.getElementById('voiceTranscriptInput');
        if (input && input.value.trim()) {
          const text = input.value.toLowerCase();
          if (/\b(save|done|submit|kardo|ho gaya|save kardo)\b/i.test(text)) {
            this.applyToForm();
            setTimeout(() => {
              const form = document.getElementById('dailyCheckinForm');
              if (form) form.dispatchEvent(new Event('submit', { cancelable: true }));
            }, 300);
          }
        }
      };
    }
  }

  toggleListening() {
    if (!this.isSupported) {
      this.showStatusToast('Web Speech API not supported in this browser. Use sample pills or type!');
      return;
    }

    if (this.isListening || this.shouldKeepListening) {
      this.stopListening();
    } else {
      this.startListening();
    }
  }

  startListening() {
    if (!this.recognition) return;
    try {
      this.shouldKeepListening = true;
      const input = document.getElementById('voiceTranscriptInput');
      this.accumulatedTranscript = (input && input.value.trim()) ? (input.value.trim() + ' ') : '';
      this.recognition.lang = this.currentLang;
      this.recognition.start();
    } catch (e) {
      console.warn('Recognition start error:', e);
      try { this.recognition.stop(); } catch(err){}
      setTimeout(() => {
        try { this.recognition.start(); } catch (err) {}
      }, 200);
    }
  }

  stopListening() {
    this.shouldKeepListening = false;
    if (this.recognition) {
      try { this.recognition.stop(); } catch(e){}
    }
    this.isListening = false;
    this.updateMicUI(false);
  }

  toggleLanguage() {
    this.currentLang = this.currentLang === 'en-IN' ? 'hi-IN' : 'en-IN';
    const btn = document.getElementById('voiceLangToggleBtn');
    if (btn) {
      btn.textContent = this.currentLang === 'en-IN' ? '🇮🇳 en-IN' : '🇮🇳 hi-IN';
    }
    if (this.recognition) {
      this.recognition.lang = this.currentLang;
    }
    this.showStatusToast(`Voice Language set to: ${this.currentLang}`);
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    localStorage.setItem('voice_checkin_muted', this.isMuted ? 'true' : 'false');
    const btn = document.getElementById('voiceMuteToggleBtn');
    if (btn) {
      btn.textContent = this.isMuted ? '🔇' : '🔊';
    }
    this.showStatusToast(this.isMuted ? 'Twin Voice Feedback Muted' : 'Twin Voice Feedback Enabled');
  }

  updateMicUI(listening) {
    const micBtn = document.getElementById('voiceMicMainBtn');
    const micLabel = document.getElementById('voiceMicLabel');
    const micIcon = document.getElementById('voiceMicIcon');
    const listeningBar = document.getElementById('voiceListeningBar');

    if (listening) {
      if (micBtn) micBtn.classList.add('bg-rose-600', 'ring-4', 'ring-rose-200');
      if (micLabel) micLabel.textContent = 'Listening... Speak your check-in!';
      if (micIcon) micIcon.textContent = '🔴';
      if (listeningBar) listeningBar.classList.remove('hidden');
    } else {
      if (micBtn) micBtn.classList.remove('bg-rose-600', 'ring-4', 'ring-rose-200');
      if (micLabel) micLabel.textContent = '🎤 Tap and Speak Check-in';
      if (micIcon) micIcon.textContent = '🎤';
      if (listeningBar) listeningBar.classList.add('hidden');
    }
  }

  /**
   * Parse Spoken English / Hinglish text into checkin data
   */
  parseVoiceCheckinText(rawText) {
    if (!rawText || !rawText.trim()) return null;

    let text = rawText.toLowerCase().trim();

    // Map common words to numbers
    const wordNumbers = {
      'zero': 0, 'shunya': 0,
      'one': 1, 'ek': 1,
      'two': 2, 'do': 2,
      'three': 3, 'teen': 3,
      'four': 4, 'chaar': 4, 'char': 4,
      'five': 5, 'paanch': 5, 'panch': 5,
      'six': 6, 'chhe': 6, 'che': 6,
      'seven': 7, 'saat': 7,
      'eight': 8, 'aath': 8, 'ath': 8,
      'nine': 9, 'nau': 9,
      'ten': 10, 'das': 10,
      'eleven': 11, 'gyarah': 11,
      'twelve': 12, 'barah': 12,
      'fifteen': 15, 'pandrah': 15,
      'twenty': 20, 'bees': 20,
      'thirty': 30, 'tees': 30,
      'forty': 40, 'chalis': 40,
      'forty five': 45, 'paintalis': 45,
      'fifty': 50, 'pachas': 50,
      'sixty': 60, 'saath': 60
    };

    const detected = {
      rawText: rawText,
      mood: null,
      moodName: null,
      sleep: null,
      water: null,
      activityMinutes: null,
      activityType: null,
      symptoms: []
    };

    // 1. Mood Detection
    if (/\b(great|awesome|mast|bahut accha|bohot achha|bohot accha|energized|super|fantastic|badiya|badhiya|very happy|so happy|feeling great|feel great)\b/i.test(text)) {
      detected.mood = 5;
      detected.moodName = 'Great (😄)';
    } else if (/\b(good|fine|accha|achha|thik|theek|pretty good|feeling good|feel good|healthy|well)\b/i.test(text)) {
      detected.mood = 4;
      detected.moodName = 'Good (🙂)';
    } else if (/\b(okay|average|so-so|theek thak|thik thak|normal|thek)\b/i.test(text)) {
      detected.mood = 3;
      detected.moodName = 'Okay (😐)';
    } else if (/\b(meh|down|low energy|not good|thoda low|kuch khas nahi)\b/i.test(text)) {
      detected.mood = 2;
      detected.moodName = 'Meh (🙁)';
    } else if (/\b(low|bad|terrible|sad|upset|bura|bahut bura|exhausted|depressed|sick|awful)\b/i.test(text)) {
      detected.mood = 1;
      detected.moodName = 'Low (😞)';
    }

    // 2. Sleep Hours Detection (Supports English & Hinglish)
    // Examples: "slept 7 and a half hours", "sleep 6 hr", "sadhe saat ghante", "dedh ghanta", "8 hours"
    let sleepVal = null;
    if (/\b(?:dedh|ded)\s*(?:ghante|ghanta|hours?|hrs?)?\b/i.test(text)) {
      sleepVal = 1.5;
    } else if (/\b(?:dhai|dhaai)\s*(?:ghante|ghanta|hours?|hrs?)?\b/i.test(text)) {
      sleepVal = 2.5;
    } else {
      // Check for "sadhe X" or "saade X" (e.g. sadhe saat -> 7.5, sadhe chhe -> 6.5)
      const sadheMatch = text.match(/\b(?:sadhe|saade|sade)\s*([a-z0-9]+)\b/i);
      if (sadheMatch) {
        let base = wordNumbers[sadheMatch[1]] || parseFloat(sadheMatch[1]);
        if (!isNaN(base)) sleepVal = base + 0.5;
      }
    }

    if (sleepVal === null) {
      // "7 and a half", "7 and half", "7.5"
      const halfMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:and\s*(?:a\s*)?half|\.5)\s*(?:hours?|hrs?|ghante|ghanta)?/i);
      if (halfMatch) {
        sleepVal = parseFloat(halfMatch[1]) + 0.5;
      }
    }

    if (sleepVal === null) {
      // "sleep 6 hr", "slept 8 hours", "6 hours sleep", "7 ghante soya"
      const sleepRegexes = [
        /(?:sleep|slept|soya|soye)\s*(?:for\s*)?(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|ghante|ghanta)?/i,
        /(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|ghante|ghanta)\s*(?:of\s*)?(?:sleep|soya|soye)?/i
      ];
      for (const rx of sleepRegexes) {
        const m = text.match(rx);
        if (m) {
          sleepVal = parseFloat(m[1]);
          break;
        }
      }
    }

    // Check word numbers for sleep if no digits found: e.g. "che ghante soya"
    if (sleepVal === null) {
      for (const [w, n] of Object.entries(wordNumbers)) {
        if (new RegExp(`\\b${w}\\s*(?:hours?|hrs?|ghante|ghanta)\\b`, 'i').test(text)) {
          sleepVal = n;
          break;
        }
      }
    }

    if (sleepVal !== null && !isNaN(sleepVal)) {
      detected.sleep = Math.min(12, Math.max(0, sleepVal));
    }

    // 3. Water Glasses Detection
    // Examples: "drank 6 glasses of water", "glasses 4", "paanch glass paani", "water 8"
    let waterVal = null;
    const waterRegexes = [
      /(?:drank|drink|piya|piye|water|paani|pani)\s*(\d+)\s*(?:glasses?|glass)?/i,
      /(\d+)\s*(?:glasses?|glass)\s*(?:of\s*)?(?:water|paani|pani)?/i,
      /(?:glasses?|glass)\s*(\d+)/i
    ];

    for (const rx of waterRegexes) {
      const m = text.match(rx);
      if (m) {
        waterVal = parseInt(m[1], 10);
        break;
      }
    }

    if (waterVal === null) {
      for (const [w, n] of Object.entries(wordNumbers)) {
        if (new RegExp(`\\b${w}\\s*(?:glasses?|glass)\\b`, 'i').test(text) ||
            new RegExp(`\\b(?:glasses?|glass)\\s*${w}\\b`, 'i').test(text)) {
          waterVal = n;
          break;
        }
      }
    }

    if (waterVal !== null && !isNaN(waterVal)) {
      detected.water = Math.min(20, Math.max(0, waterVal));
    }

    // 4. Activity Minutes & Type Detection
    // Examples: "walked 30 minutes", "walk 30 min", "gym 45 minutes", "yoga for 20 minutes"
    let actMins = null;
    let actType = null;

    if (/\b(?:aadha\s*ghanta|half\s*(?:an\s*)?hour)\b/i.test(text)) {
      actMins = 30;
    } else if (/\b(?:ek\s*ghanta|one\s*hour)\b/i.test(text)) {
      actMins = 60;
    } else {
      const minMatch = text.match(/(\d+)\s*(?:minutes?|mins?|min)\b/i);
      if (minMatch) {
        actMins = parseInt(minMatch[1], 10);
      }
    }

    if (/\b(gym|workout|lifting|weights|exercise|kasrat)\b/i.test(text)) {
      actType = 'gym';
    } else if (/\b(yoga|meditation|stretching|asan|pranayam)\b/i.test(text)) {
      actType = 'yoga';
    } else if (/\b(sport|sports|badminton|cricket|football|tennis|game)\b/i.test(text)) {
      actType = 'sport';
    } else if (/\b(walk|walked|walking|tahal|chala|chali|steps|jog|jogging|run|running)\b/i.test(text)) {
      actType = 'walk';
    } else if (/\b(cycling|dance|swimming|other)\b/i.test(text)) {
      actType = 'other';
    }

    if (actMins !== null) detected.activityMinutes = Math.min(180, Math.max(0, actMins));
    if (actType !== null) detected.activityType = actType;

    // 5. Symptoms Detection
    const symptomMap = {
      'headache': /\b(headache|sir\s*dard|sar\s*dard|head\s*ache|migraine)\b/i,
      'fatigue': /\b(fatigue|tired|thakan|thaka|thaki|exhaustion|exhausted|weakness)\b/i,
      'cramps': /\b(cramps|cramp|pet\s*dard|period\s*pain|body\s*pain|ache)\b/i,
      'nausea': /\b(nausea|vomiting|ulti|chakkar|queasy)\b/i,
      'stress': /\b(stress|stressed|tension|anxious|anxiety|ghabrahat)\b/i
    };

    for (const [sym, rx] of Object.entries(symptomMap)) {
      if (rx.test(text)) {
        detected.symptoms.push(sym);
      }
    }

    return detected;
  }

  /**
   * Render real-time preview of detected chips from transcript
   */
  parseAndPreview(text) {
    const detected = this.parseVoiceCheckinText(text);
    this.lastDetected = detected;

    const chipsContainer = document.getElementById('voiceDetectedChips');
    if (!chipsContainer) return;

    if (!detected || (!detected.mood && detected.sleep === null && detected.water === null && !detected.activityMinutes && !detected.activityType && detected.symptoms.length === 0)) {
      chipsContainer.innerHTML = `
        <span class="text-gray-400 italic">No health parameters detected yet. Speak your mood, sleep, water, or activity!</span>
      `;
      return;
    }

    const chips = [];
    if (detected.mood) chips.push(`<span class="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 font-bold">Mood: ${detected.moodName}</span>`);
    if (detected.sleep !== null) chips.push(`<span class="px-2 py-0.5 rounded-md bg-purple-100 text-purple-900 border border-purple-300 font-bold">Sleep: ${detected.sleep}h</span>`);
    if (detected.water !== null) chips.push(`<span class="px-2 py-0.5 rounded-md bg-blue-100 text-blue-900 border border-blue-300 font-bold">Water: ${detected.water} glasses</span>`);
    if (detected.activityMinutes || detected.activityType) {
      chips.push(`<span class="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold">Activity: ${(detected.activityType || 'walk').toUpperCase()} ${detected.activityMinutes || 30}m</span>`);
    }
    if (detected.symptoms && detected.symptoms.length > 0) {
      chips.push(`<span class="px-2 py-0.5 rounded-md bg-rose-100 text-rose-900 border border-rose-300 font-bold">Symptoms: ${detected.symptoms.join(', ')}</span>`);
    }

    chipsContainer.innerHTML = chips.join(' ');
  }

  /**
   * Apply Detected Voice Values DIRECTLY to the Check-in Form Fields
   * (Fixes user issue: "function ko add nhi kr rha h jaise ki sleep 6 hr bol rha glaases 4 toh set nhi kr rha")
   */
  applyToForm() {
    const input = document.getElementById('voiceTranscriptInput');
    const text = input ? input.value : '';
    const detected = this.parseVoiceCheckinText(text) || this.lastDetected;

    if (!detected) {
      this.showStatusToast('No voice input detected. Tap speak or select a sample!');
      return;
    }

    let appliedCount = 0;

    // 1. Apply Mood
    if (detected.mood) {
      const moodValInput = document.getElementById('inputMoodVal');
      if (moodValInput) moodValInput.value = detected.mood;

      const moodBtns = document.querySelectorAll('.mood-select-btn');
      moodBtns.forEach(btn => {
        if (btn.getAttribute('data-mood') == detected.mood) {
          btn.classList.add('active', 'ring-2', 'ring-burgundy');
        } else {
          btn.classList.remove('active', 'ring-2', 'ring-burgundy');
        }
      });
      appliedCount++;
    }

    // 2. Apply Sleep
    if (detected.sleep !== null) {
      const sleepSlider = document.getElementById('inputSleep');
      const sleepDisplay = document.getElementById('displaySleepVal');
      if (sleepSlider) {
        sleepSlider.value = detected.sleep;
        if (sleepDisplay) sleepDisplay.textContent = `${parseFloat(detected.sleep).toFixed(1)} h`;
        appliedCount++;
      }
    }

    // 3. Apply Water
    if (detected.water !== null) {
      const waterInput = document.getElementById('inputWater');
      const waterDisplay = document.getElementById('displayWaterVal');
      if (waterInput) {
        waterInput.value = detected.water;
        if (waterDisplay) waterDisplay.textContent = detected.water;
        appliedCount++;
      }
    }

    // 4. Apply Activity
    if (detected.activityMinutes !== null) {
      const actMinsInput = document.getElementById('inputActivityMinutes');
      if (actMinsInput) {
        actMinsInput.value = detected.activityMinutes;
        appliedCount++;
      }
    }

    if (detected.activityType) {
      const actTypeInput = document.getElementById('inputActivityType');
      if (actTypeInput) actTypeInput.value = detected.activityType;

      const actChips = document.querySelectorAll('.activity-type-chip');
      actChips.forEach(chip => {
        if (chip.getAttribute('data-type') === detected.activityType) {
          chip.classList.add('bg-burgundy', 'text-white');
        } else {
          chip.classList.remove('bg-burgundy', 'text-white');
        }
      });
      appliedCount++;
    }

    // 5. Apply Symptoms
    if (detected.symptoms && detected.symptoms.length > 0) {
      const symChips = document.querySelectorAll('.symptom-tag-chip');
      symChips.forEach(chip => {
        const sym = chip.getAttribute('data-symptom');
        if (detected.symptoms.includes(sym)) {
          chip.classList.add('bg-rose-100', 'text-rose-800', 'border-rose-300');
        }
      });
      appliedCount++;
    }

    this.showStatusToast(`✓ Applied ${appliedCount} voice parameters to your Check-in Form!`);
    this.highlightFormFields();
  }

  highlightFormFields() {
    const form = document.getElementById('dailyCheckinForm');
    if (!form) return;
    form.classList.add('ring-2', 'ring-emerald-400', 'rounded-2xl', 'p-1', 'transition-all');
    setTimeout(() => {
      form.classList.remove('ring-2', 'ring-emerald-400', 'rounded-2xl', 'p-1');
    }, 1200);
  }

  /**
   * Health Twin Speech Synthesis Friendly Confirmation
   */
  speakConfirmation(mood, streak) {
    if (this.isMuted || !this.synth) return;

    try {
      this.synth.cancel(); // Stop any pending speech

      const user = window.stealthStore ? window.stealthStore.getUser() : { displayName: 'Archi' };
      const name = user.displayName || 'Archi';

      let text = `Awesome check-in, ${name}! Your Twin feels energetic and happy. Keep up the healthy habits!`;
      if (mood == 5) {
        text = `Woohoo, ${name}! High energy day! Your Twin is soaring today!`;
      } else if (mood <= 2) {
        text = `Take it easy today, ${name}. Sending you calm and restful energy. Your Twin is right beside you!`;
      }

      if (this.currentLang === 'hi-IN') {
        text = `Shabash ${name}! Aapka daily check-in save ho gaya hai aur aapka Twin bahut khush hai!`;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = this.currentLang === 'hi-IN' ? 'hi-IN' : 'en-IN';
      utterance.rate = 1.0;
      utterance.pitch = 1.1;

      this.synth.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis error:', e);
    }
  }

  showStatusToast(msg) {
    const existing = document.getElementById('voiceStatusToast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'voiceStatusToast';
    toast.className = 'fixed top-16 left-1/2 transform -translate-x-1/2 z-[70] bg-gray-900/90 backdrop-blur-md text-white px-4 py-2 rounded-2xl text-xs font-semibold shadow-2xl flex items-center space-x-2 animate-in fade-in duration-200';
    toast.innerHTML = `<span>🎙️</span><span>${msg}</span>`;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 2800);
  }
}

// Global Singleton Instance
window.voiceCheckinEngine = new VoiceCheckinEngine();

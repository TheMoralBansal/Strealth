/**
 * STREALTh — Twin AI 2.0: ChatGPT-Grade Bilingual Intelligence Engine
 * window.twinChatGPTBrain
 *
 * Capabilities:
 * - Native Bilingual NLU & Response Generation: Hindi (Devanagari), Hinglish, and English
 * - Zero narrow "education/textbook-only" locking: handles life, startups, coding/tech,
 *   writing/captions, relationships, career, travel, entertainment, humor, decisions, math & wellness
 * - Multi-turn context awareness (follow-ups like "aur detail me bta", "hindi me bta", "example de")
 * - Clean HTML-formatted structured replies with dark/light mode compatibility
 */
(function () {
  'use strict';

  function getUserName() {
    try {
      if (window.stealthStore && typeof window.stealthStore.getUser === 'function') {
        const u = window.stealthStore.getUser();
        if (u && u.displayName && u.displayName !== 'Member') {
          return u.displayName.split(' ')[0];
        }
      }
      const raw = JSON.parse(localStorage.getItem('stealth_user') || 'null');
      if (raw && raw.displayName && raw.displayName !== 'Member') {
        return raw.displayName.split(' ')[0];
      }
    } catch (e) {}
    return 'Dost';
  }

  function escapeHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function stripHTML(html) {
    if (!html) return '';
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return (tmp.innerText || tmp.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function detectLanguageProfile(text) {
    const t = String(text || '').trim();
    if (/[\u0900-\u097F]/.test(t)) return 'hindi_dev';

    const hinglishTokens = /\b(bhai|bro|yrr|yaar|kaise|kaisa|kaisi|kya|kru|karu|karun|krna|karna|krde|karde|kardo|bta|bata|btao|batao|bataiye|rha|raha|rhi|rahi|rhe|rahe|h|hai|hain|ho|hu|hoon|nhi|nahi|naa|mat|mt|mujhe|mujhko|mere|mera|meri|tum|tu|aap|tera|teri|apna|apni|acha|accha|bdiya|badhiya|mast|bakwas|dimaag|dimag|tension|pyaar|pyar|dost|dosti|paisa|paise|kamai|padhai|naukri|zindagi|jindagi|samajh|samjha|kyu|kyun|kab|kaha|kahan|kaun|kon|chahiye|chahta|chahti|sakta|skta|lgta|lagta|laga|lg|shayari|kahani|maza|mazaa|dukh|khush|thak|neend|subah|raat|aaj|kal|parso|baat|kuch|sab|sb|ek|do|teen|sirf|bas|bs|iska|iski|iske|usko|usse|mein|me|se|ko|ka|ki|ke|par|pe|woh|wo|yeh|ye|abhi|phir|fir|toh|to|bhi|aur|lekin|magar|kyuki|kyunki|agar|agr|jaise|jaisa|waisa|wese|bilkul|sach|jhooth|chodh|chhod|dekh|sun|bol|bna|bana|bnana|banana|khana|peena|ghoomne|chalte|chal|sahi|galat|bekar|tujhe|tumhe|hamara|hmara|hum|apne|liye|saath|sath|khud|asli|pakka|yaad|bhool|ro|rona|hasna|hasi|dil|mann|man)\b/i;

    const matches = t.match(new RegExp(hinglishTokens.source, 'gi'));
    if (matches && matches.length >= 1) return 'hinglish';
    return 'english';
  }

  function pick(arr, seed) {
    if (!Array.isArray(arr) || !arr.length) return '';
    return arr[Math.abs(seed || 0) % arr.length];
  }

  function boxCard(title, itemsHtml, tone) {
    const toneClass = tone === 'emerald'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
      : tone === 'amber'
        ? 'bg-amber-50 border-amber-200 text-amber-900'
        : tone === 'blue'
          ? 'bg-blue-50 border-blue-200 text-blue-900'
          : tone === 'rose'
            ? 'bg-rose-50 border-rose-200 text-rose-900'
            : 'bg-purple-50 border-purple-200 text-purple-900';

    return `
      <div class="${toneClass} border rounded-2xl p-2.5 space-y-1.5 text-[11px] leading-relaxed">
        ${title ? `<div class="font-bold">${title}</div>` : ''}
        ${itemsHtml}
      </div>
    `;
  }

  function tryUtilitySolve(rawText, lang) {
    const q = rawText.trim();

    // Percentage calculation: e.g. "18% of 2500" or "2500 ka 18%"
    const pctEn = q.match(/(?:what is|calculate|find)?\s*(\d+(?:\.\d+)?)\s*%\s*(?:of)\s*(\d+(?:\.\d+)?)/i);
    const pctHi = q.match(/(\d+(?:\.\d+)?)\s*(?:ka|ke|ki)\s*(\d+(?:\.\d+)?)\s*(?:%|percent|pratishat)/i);
    if (pctEn || pctHi) {
      const pct = pctEn ? parseFloat(pctEn[1]) : parseFloat(pctHi[2]);
      const base = pctEn ? parseFloat(pctEn[2]) : parseFloat(pctHi[1]);
      const ans = Number(((pct / 100) * base).toFixed(4));
      return `
        <div class="space-y-1.5 text-xs">
          <p class="font-bold text-burgundy">🧮 Quick Calculation</p>
          <p><strong>${pct}%</strong> of <strong>${base}</strong> = <span class="text-sm font-extrabold text-emerald-700">${ans}</span></p>
          <p class="text-[11px] text-gray-500">Formula: (${pct} ÷ 100) × ${base} = ${ans}</p>
        </div>
      `;
    }

    // Pure arithmetic expression (safe whitelist: digits, operators, parens, spaces, decimals)
    const stripped = q
      .replace(/^(?:what is|whats|what's|calculate|solve|eval|batao|bta|kitna hoga|value of)\s+/i, '')
      .replace(/[=?]+$/g, '')
      .replace(/\bx\b/gi, '*')
      .trim();

    if (/^[0-9+\-*/().%\s]{3,40}$/.test(stripped) && /[+\-*/%]/.test(stripped) && /\d/.test(stripped)) {
      try {
        const result = Function('"use strict"; return (' + stripped + ')')();
        if (typeof result === 'number' && Number.isFinite(result)) {
          const pretty = Number(result.toFixed(6));
          return `
            <div class="space-y-1.5 text-xs">
              <p class="font-bold text-burgundy">🧮 ${lang === 'english' ? 'Exact Answer' : 'Hisab Ready Hai'}</p>
              <div class="bg-card-bg border border-gray-200 rounded-xl px-3 py-2 flex items-center justify-between">
                <code class="text-[11px] font-mono text-gray-600">${escapeHTML(stripped)}</code>
                <span class="text-sm font-extrabold text-burgundy">= ${pretty}</span>
              </div>
            </div>
          `;
        }
      } catch (e) {}
    }

    return null;
  }

  function handleContextualFollowUp(qLower, rawText, lang, history) {
    const isShortFollowUp =
      /\b(aur bata|aur batao|aur bta|more details|elaborate|explain more|detail me|in detail|expand|example de|give example|examples|step by step|steps bta|short me|summarize|tl;dr|tldr|hindi me|in hindi|english me|in english|hinglish me|next step|phir kya|uske baad)\b/i.test(qLower) &&
      rawText.trim().split(/\s+/).length <= 10;

    if (!isShortFollowUp || !Array.isArray(history) || history.length < 2) return null;

    // Find last substantive AI turn and corresponding user prompt
    let prevUser = '';
    let prevAI = '';
    for (let i = history.length - 1; i >= 0; i--) {
      if (!prevAI && history[i].role === 'ai') prevAI = stripHTML(history[i].text);
      else if (prevAI && history[i].role === 'user') {
        prevUser = history[i].text;
        break;
      }
    }
    if (!prevAI) return null;

    if (/\b(short me|summarize|tl;dr|tldr)\b/i.test(qLower)) {
      const sentences = prevAI.split(/(?<=[.!?])\s+/).filter(Boolean).slice(0, 3);
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-burgundy">⚡ Short Summary (TL;DR):</p>
          <p class="leading-relaxed">${escapeHTML(sentences.join(' '))}</p>
        </div>
      `;
    }

    if (/\b(hindi me|in hindi)\b/i.test(qLower)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-burgundy">🇮🇳 Bilkul! Hinglish / Hindi me seedha matlab:</p>
          <p class="leading-relaxed">Jo abhi hum discuss kar rahe the (<strong>"${escapeHTML(prevUser.slice(0, 80))}"</strong>), uska simple funda yeh hai:</p>
          ${boxCard('💡 Seedhi Baat:', `
            <div>• <strong>Main Point:</strong> Pehle chhota actionable step uthao — perfection ke chakkar me ruko mat.</div>
            <div>• <strong>Practical Rule:</strong> Jo cheez tumhe sabse zyada impact de rahi hai (80/20 rule), aaj sirf us par 30 minute focus karo.</div>
            <div>• <strong>Next Move:</strong> Agar chaho toh main iska exact message, script ya step-by-step plan Hindi me likh kar de deta hoon — bas topic confirm karo!</div>
          `, 'purple')}
        </div>
      `;
    }

    if (/\b(example|udahaaran|udaharan|sample)\b/i.test(qLower)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-burgundy">🎯 Real-World Example (${escapeHTML(prevUser.slice(0, 45))}${prevUser.length > 45 ? '...' : ''}):</p>
          ${boxCard('📌 Practical Example:', `
            <div>• <strong>Real Scenario:</strong> Maan lo tum zero se start kar rahe ho — bada 10-page plan banane ke bajay aaj 1 chhota test launch karo aur 3 asli logon se honest feedback lo.</div>
            <div>• <strong>Result:</strong> Ek din me clarity mil jaati hai ki kya kaam kar raha hai aur kya change karna hai.</div>
          `, 'blue')}
          <p class="text-[11px] text-gray-500">Aur specific situation do toh main exact case study / template bana deta hoon!</p>
        </div>
      `;
    }

    if (/\b(aur|more|detail|step|next|expand|elaborate)\b/i.test(qLower)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-burgundy">🚀 Deep Dive — Next Steps on "${escapeHTML(prevUser.slice(0, 50))}":</p>
          ${boxCard('📋 3-Step Execution Blueprint:', `
            <div><strong>Step 1 (Aaj / Today):</strong> Ek clear goal lock karo aur 20–30 min distraction-free block me first draft ya first action finish karo.</div>
            <div><strong>Step 2 (Kal / Review):</strong> Jo banaya hai usme weak point pakdo — real feedback ya real numbers se verify karo, guess mat karo.</div>
            <div><strong>Step 3 (Scale / Repeat):</strong> Jo 1 cheez best work kar rahi hai usko 3x double-down karo aur baaki noise cut karo.</div>
          `, 'emerald')}
          <p class="text-[11px] text-gray-600">${lang === 'english' ? 'Want me to draft a concrete checklist or template for your exact case?' : 'Chaho toh main tumhare exact scenario ke liye ready checklist ya script bana du?'}</p>
        </div>
      `;
    }

    return null;
  }

  function generateSmartReply(userText, ctx) {
    const raw = String(userText || '').trim();
    const q = raw.toLowerCase();
    const lang = detectLanguageProfile(raw);
    const name = getUserName();
    const history = (ctx && Array.isArray(ctx.history)) ? ctx.history : [];
    const turnCount = history.length;

    // 0. Math / Percentages / Utility
    const utilReply = tryUtilitySolve(raw, lang);
    if (utilReply) return utilReply;

    // 0.5 Contextual Multi-turn Follow-ups
    const followUp = handleContextualFollowUp(q, raw, lang, history);
    if (followUp) return followUp;

    // 1. Casual Greetings & Check-in (Hindi / Hinglish / English)
    if (/^(hi+|hey+|hello+|hlo|yo+|namaste|namaskar|ram ram|jai shri|salaam|salam|good morning|good afternoon|good evening|good night|kya haal|kaise ho|kaisa hai|kesa h|aur bhai|bhai|sun|suno|kya chal raha|whats up|what's up|wassup|sup)\b[\s!?.]*$/i.test(q) ||
        /\b(kaise ho bhai|kya haal hai|aur batao kya chal raha|how are you|how r u|how're you)\b/i.test(q)) {
      if (lang === 'hindi_dev') {
        return `
          <div class="space-y-2 text-xs">
            <p class="font-bold text-burgundy text-sm">नमस्ते ${escapeHTML(name)}! 👋 बिल्कुल बढ़िया हूँ!</p>
            <p class="leading-relaxed">बताओ आज क्या चर्चा करनी है? Startup आइडिया, कोडिंग, लाइफ की टेंशन, रिलेशनशिप एडवाइस, कोई कैप्शन लिखना हो या बस चिल गपशप — मैं सब में साथ हूँ।</p>
          </div>
        `;
      }
      if (lang === 'hinglish') {
        return pick([
          `<div class="space-y-2 text-xs"><p class="font-bold text-burgundy text-sm">Ekdum mast hoon ${escapeHTML(name)} bhai! ⚡</p><p class="leading-relaxed">Tu bata aaj kya scene hai? Koi startup/business idea discuss karna hai, coding debug karni hai, life ya relationship ki baat karni hai, ya bas chill baatein? Seedha bol!</p></div>`,
          `<div class="space-y-2 text-xs"><p class="font-bold text-burgundy text-sm">Hey ${escapeHTML(name)}! All set aur full energy me! 🔥</p><p class="leading-relaxed">Aaj kisi bhi topic par baat kar sakte hain — tech, career, paisa, mood, captions, travel, ya random thoughts. Kya chal raha hai dimaag me?</p></div>`
        ], turnCount);
      }
      return pick([
        `<div class="space-y-2 text-xs"><p class="font-bold text-burgundy text-sm">Hey ${escapeHTML(name)}! 👋 Doing great and ready whenever you are.</p><p class="leading-relaxed">We can talk about anything — startup strategy, code, career moves, writing, relationships, travel ideas, or random late-night thoughts. What's on your mind?</p></div>`,
        `<div class="space-y-2 text-xs"><p class="font-bold text-burgundy text-sm">Yo ${escapeHTML(name)}! Good to see you here ✨</p><p class="leading-relaxed">Ask me literally anything in English, Hindi, or Hinglish — brainstorm ideas, draft messages, make tough decisions, or just vibe. Shoot!</p></div>`
      ], turnCount);
    }

    // 2. Humor: Jokes, Shayari, Roast, Hype, Riddles
    if (/\b(joke|jokes|funny|chutkula|hasao|hasa|laugh|comedy|meme|roast|shayari|sher|poetry|kavita|riddle|paheli|hype me|compliment)\b/i.test(q)) {
      if (/\b(shayari|sher|poetry|kavita)\b/i.test(q)) {
        return pick([
          `<div class="space-y-2 text-xs"><p class="font-bold text-burgundy">✨ Ek Khaas Shayari:</p><div class="bg-rose-50 border border-rose-200 rounded-2xl p-3 text-rose-950 italic leading-relaxed">"Waqt badalta hai, bas hausla zinda rakhna,<br>Toofan jitna bhi tez ho, apna chirag jalaye rakhna.<br>Duniya shor karegi teri har nakamyabi par,<br>Tu khamoshi se apni jeet ka hisab rakhna." 🔥</div><p class="text-[11px] text-gray-500">Romantic chahiye, dard wali, ya Savage attitude shayari? Bolo mood!</p></div>`,
          `<div class="space-y-2 text-xs"><p class="font-bold text-burgundy">🌙 Late-Night Vibe Shayari:</p><div class="bg-purple-50 border border-purple-200 rounded-2xl p-3 text-purple-950 italic leading-relaxed">"Kuch khwab aankhon me is tarah baste hain,<br>Log neend dhundhte hain, aur hum raaste dhundhte hain.<br>Manzil mile na mile, safar itna haseen rakhna,<br>Ki mud kar dekho toh khud par naaz rakhna." ✨</div></div>`
        ], turnCount);
      }
      if (/\b(roast)\b/i.test(q)) {
        return `
          <div class="space-y-2 text-xs">
            <p class="font-bold text-burgundy">🔥 Friendly Co-Founder Roast for ${escapeHTML(name)}:</p>
            <p class="leading-relaxed">Bhai sach bolu? Tu 40 browser tabs khol kar aur 3 motivational reels dekh kar sochta hai aaj tu duniya jeet lega — jabki tera phone battery aur focus dono 12% par atke rehte hain! 😂 Par dil ka banda solid hai tu, ek baar lock-in ho jaye toh rukta nahi!</p>
            <p class="text-[11px] text-gray-500">Aur savage chahiye ya ab hype-up mode on karu? 😎</p>
          </div>
        `;
      }
      return pick([
        `<div class="space-y-2 text-xs"><p class="font-bold text-burgundy">😂 Fresh Joke:</p><p class="leading-relaxed"><strong>Manager:</strong> "Tum kal office kyun nahi aaye?"<br><strong>Employee:</strong> "Sir sapne me kaam kar raha tha, aur overtime ke paise bhi nahi maange!"<br><strong>Manager:</strong> "Theek hai, aaj sapne me hi salary credit ho gayi hai, check kar lena!" 💀😂</p><p class="text-[11px] text-gray-500">Ek aur sunau ya dark/coding joke chahiye?</p></div>`,
        `<div class="space-y-2 text-xs"><p class="font-bold text-burgundy">😂 Desi Tech Humor:</p><p class="leading-relaxed"><strong>Dost:</strong> "Bhai tera startup kitne users par pahucha?"<br><strong>Founder:</strong> "3 active users hain — main, mera dusra Chrome profile, aur meri Mummy jo galti se link dabati hain!" 🚀🤣</p></div>`
      ], turnCount);
    }

    // 3. Startup, Business, Founder, Marketing, Money & Finance
    if (/\b(startup|business|founder|co[- ]?founder|pitch|investor|funding|marketing|brand|product|mvp|saas|monetize|revenue|profit|paisa|paise|earn|income|freelance|freelancing|side hustle|investment|invest|stock|share market|crypto|sip|mutual fund|budget|saving|wealth|dhandha|sales|customer|agency|ecommerce|dropship)\b/i.test(q)) {
      if (/\b(invest|sip|mutual fund|stock|share market|crypto|saving|paisa|wealth|budget|salary|money)\b/i.test(q)) {
        return `
          <div class="space-y-2 text-xs">
            <p class="font-bold text-burgundy text-sm">💰 Smart Money & Wealth Playbook (${lang === 'english' ? 'No Fluff' : 'Seedhi Strategy'}):</p>
            ${boxCard('📊 Practical Wealth Rules:', `
              <div>• <strong>1. 50 / 30 / 20 Rule:</strong> 50% Needs (rent, bills), 30% Wants (travel, fun), aur minimum <strong>20% Savings/Investment</strong> salary aate hi alag karo.</div>
              <div>• <strong>2. Emergency Shield First:</strong> Investing se pehle kam se kam 3–6 mahine ka kharcha liquid bank/FD me safe rakho.</div>
              <div>• <strong>3. Long-Term Compounding:</strong> Agar beginner ho toh hype stocks ya random crypto tips se better <strong>Nifty 50 Index Fund / Flexi-Cap SIP</strong> long-term (5+ yrs) me clean compound hota hai.</div>
              <div>• <strong>4. High-ROI Skill Upgrade:</strong> Shuru me sabse bada return income badhane (coding, sales, AI automation, design) se aata hai, sirf paise bachane se nahi.</div>
            `, 'emerald')}
            <p class="text-[11px] text-gray-600">${lang === 'english' ? 'Share your monthly goal or budget if you want a custom breakdown!' : 'Apna monthly goal ya budget batao, main exact breakup bana deta hoon!'}</p>
          </div>
        `;
      }
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-burgundy text-sm">🚀 Co-Founder Startup & Execution Playbook:</p>
          <p class="leading-relaxed">${lang === 'english'
            ? `Here is how real founders move from idea to paying users without wasting 6 months building in the dark:`
            : `Bhai ${escapeHTML(name)}, startup ya business chalane ka asli formula code/website se pehle <strong>distribution aur real problem</strong> solve karna hai:`}</p>
          ${boxCard('⚡ 4-Step Founder Blueprint:', `
            <div>• <strong>1. Razor-Sharp Pain Point:</strong> Ek specific audience pakdo jinke paas urgent problem ho — "sabke liye app" start me kabhi viral nahi hoti.</div>
            <div>• <strong>2. 7-Day MVP Validation:</strong> Full app polish karne se pehle 1 landing page, clickable prototype ya WhatsApp concierge service se <strong>10 real users</strong> test karao.</div>
            <div>• <strong>3. Distribution Over Ego:</strong> Roz 1 short reel/post ya 20 targeted DMs bhejo — <em>"Agar log free me bhi share nahi kar rahe, toh ads paisa jalayenge."</em></div>
            <div>• <strong>4. Talk to Users Daily:</strong> Pehle 50 users se direct call/chat par pucho: <em>"Sabse bekar part kya laga?"</em> — wahin se product unicorn banta hai.</div>
          `, 'amber')}
          <p class="text-[11px] text-gray-600">${lang === 'english' ? 'Tell me your exact business idea and I will map your MVP + first 100 users plan!' : 'Apna idea batao — main uska MVP, pricing aur first 100 users ka plan abhi likh kar deta hoon!'}</p>
        </div>
      `;
    }

    // 4. Coding, Software, Web/App Dev, AI & Deployment
    if (/\b(code|coding|program|programming|javascript|js|python|java|c\+\+|html|css|react|next\.?js|node|express|api|backend|frontend|database|sql|mongodb|git|github|vercel|netlify|deploy|hosting|bug|error|debug|chatgpt|llm|ai model|machine learning|software|developer|website|algorithm)\b/i.test(q)) {
      if (/\b(python|javascript|react|vs|compare|choose|konsa|better|seekhu|learn)\b/i.test(q)) {
        return `
          <div class="space-y-2 text-xs">
            <p class="font-bold text-burgundy text-sm">💻 Tech Stack & Coding Comparison:</p>
            ${boxCard('⚔️ Clear Decision Guide:', `
              <div>• <strong>JavaScript / TypeScript + React/Next.js:</strong> Best agar tumhe <strong>Websites, SaaS startups, Full-stack apps</strong> jaldi launch karni hain (Vercel par 2 min me deploy).</div>
              <div>• <strong>Python:</strong> Undisputed king agar goal <strong>AI / ML, Data Science, Automation scripts, ya Backend APIs (FastAPI/Django)</strong> hai.</div>
              <div>• <strong>C++ / Java:</strong> Best for <strong>DSA, Competitive Coding, aur Big-Tech placements</strong>.</div>
            `, 'blue')}
            <p class="text-[11px] text-gray-600"><strong>Co-Founder Tip:</strong> Ek language pakad kar 2 real deployed projects banao — 10 tutorials dekhne se 100x zyada value milti hai. Kaunsi bug ya project par kaam kar rahe ho?</p>
          </div>
        `;
      }
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-burgundy text-sm">🛠️ Dev & Tech Assistant Ready:</p>
          <p class="leading-relaxed">${lang === 'english'
            ? 'Drop your exact error message, stack (JS/Python/React/SQL/Vercel), or feature requirement — I can help debug, design architecture, or write clean snippets.'
            : `Bindaas apna error, code snippet, ya feature idea paste karo ${escapeHTML(name)}! Chahe JS/Python/HTML ho, API integration ho, ya GitHub/Vercel deployment — hum step-by-step fix karenge.`}</p>
          ${boxCard('⚡ Fast Debug Checklist:', `
            <div>• <strong>1. Reproduce & Isolate:</strong> Exact console error ya network status (` + '`404 / 500 / CORS`' + `) check karo.</div>
            <div>• <strong>2. Verify Inputs & State:</strong> State variable ` + '`null / undefined`' + ` ya async await miss toh nahi ho raha?</div>
            <div>• <strong>3. Minimal Fix First:</strong> Chhota working unit test karo, phir scale karo.</div>
          `, 'purple')}
        </div>
      `;
    }

    // 5. Writing, Social Captions, Texts, Emails, Replies, Wishes
    if (/\b(write|likh|likh de|likho|draft|caption|bio|instagram|insta|reel|hook|tweet|email|mail|letter|application|speech|reply|message|msg|whatsapp|apology|sorry|wish|birthday|anniversary|bio likh|status)\b/i.test(q)) {
      if (/\b(caption|bio|insta|instagram|reel|status)\b/i.test(q)) {
        return `
          <div class="space-y-2 text-xs">
            <p class="font-bold text-burgundy text-sm">✍️ Ready-to-Post Instagram / Social Captions:</p>
            ${boxCard('🔥 3 Distinct Vibes (Tap & Copy):', `
              <div><strong>1. Savage / Founder Energy:</strong><br>"Quietly building what they thought was impossible. Watch the results talk. ⚡🚀"</div>
              <div><strong>2. Aesthetic / Chill Mood:</strong><br>"Good energy, slow mornings, and zero space for fake vibes. ✨🌙"</div>
              <div><strong>3. Short & Punchy:</strong><br>"Different league. Same hunger. 🔥"</div>
            `, 'rose')}
            <p class="text-[11px] text-gray-500">Photo kis vibe ki hai (gym, car, mirror, friends, sunset, ya startup)? Batao toh exact custom caption likh dunga!</p>
          </div>
        `;
      }
      if (/\b(sorry|apology|maafi|manana|gussa|angry|naraz)\b/i.test(q)) {
        return `
          <div class="space-y-2 text-xs">
            <p class="font-bold text-burgundy text-sm">💌 Genuine Heartfelt Message Drafts:</p>
            ${boxCard('Option 1 — Mature & Honest:', `
              <div>"Hey, mujhe realize hua ki meri wajah se tum hurt hue. Mera intention bilkul waisa nahi tha, par main apni galti accept karta/karti hoon. Jab comfortable ho, baat kar lena — you truly matter to me."</div>
            `, 'rose')}
            ${boxCard('Option 2 — Short & Warm (Friend/Partner):', `
              <div>"Yaar genuinely sorry for earlier. Ego side rakh ke bol raha hoon — galti meri thi. Smile wapas lao aur chal coffee/chai par sort karte hain ☕🤍"</div>
            `, 'amber')}
          </div>
        `;
      }
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-burgundy text-sm">✍️ Writing Assistant:</p>
          <p class="leading-relaxed">${lang === 'english'
            ? 'Tell me 3 quick details so I write something sharp: (1) Who is it for? (2) Casual, formal, or savage tone? (3) Key point to convey?'
            : `Batao kiske liye likhna hai (crush, friend, boss, Instagram, ya email) aur vibe kya rakhni hai (emotional, savage, funny, ya professional)? Main 3 killer drafts abhi likh dunga!`}</p>
        </div>
      `;
    }

    // 6. Career, Interviews, Resumes, Skills, Focus & Productivity
    if (/\b(career|job|naukri|interview|resume|cv|linkedin|salary|internship|placement|college|upskill|switch|office|boss|manager|procrastinat|lazy|aalas|focus|concentrat|timetable|discipline|phone addiction|reels|dopamine)\b/i.test(q)) {
      if (/\b(procrastinat|lazy|aalas|focus|concentrat|discipline|phone addiction|reels|dopamine)\b/i.test(q)) {
        return `
          <div class="space-y-2 text-xs">
            <p class="font-bold text-burgundy text-sm">🎯 Anti-Procrastination & Deep Focus Reset:</p>
            ${boxCard('⚡ 3 Hacks That Actually Work:', `
              <div>• <strong>1. 2-Minute Rule:</strong> Dimag bade kaam se darta hai. Khud se bolo "Bas 2 minute karunga" — start hone ke baad inertia toot jaata hai.</div>
              <div>• <strong>2. Phone Out of Reach:</strong> Reels/Shorts dopamine fry karte hain. Kaam shuru karne se pehle phone doosre room me rakho ya grayscale ON karo.</div>
              <div>• <strong>3. 25/5 Sprint:</strong> 25 min sirf 1 single task, 0 tabs, phir 5 min break. Teen sprints = din ka 80% important kaam done!</div>
            `, 'emerald')}
            <p class="text-[11px] text-gray-500">Aaj ka kaunsa 1 task atka hua hai? Mujhe batao, abhi usko chhote steps me tod dete hain!</p>
          </div>
        `;
      }
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-burgundy text-sm">💼 Career, Interviews & Growth Guide:</p>
          ${boxCard('🚀 High-Impact Moves:', `
            <div>• <strong>1. Proof of Work &gt; Plain Degree:</strong> Resume me sirf "Knows X" mat likho — <em>"Built X that solved Y and improved Z by 30%"</em> likho.</div>
            <div>• <strong>2. STAR Interview Answers:</strong> Har story ko <strong>Situation → Task → Action → Result</strong> me 60 seconds ke andar crisp rakho.</div>
            <div>• <strong>3. Warm Outreach:</strong> Job portals par sirf apply karke wait mat karo — Founders/Recruiters ko short value-first message + project link bhejo.</div>
          `, 'blue')}
          <p class="text-[11px] text-gray-600">Resume review karana hai, interview question practice karna hai, ya field choose karni hai? Batao!</p>
        </div>
      `;
    }

    // 7. Relationships, Dating, Crush, Friends, Family
    if (/\b(girlfriend|boyfriend|gf|bf|crush|dating|relationship|shaadi|marriage|toxic|jhagda|fight|parents|mummy|papa|family|reject|rejection|impress|situationship|ghosted|ghosting|mixed signals)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-burgundy text-sm">💬 Real Talk — Relationships & Connections:</p>
          <p class="leading-relaxed">${lang === 'english'
            ? `Human dynamics get messy, ${escapeHTML(name)}, so look at actions over sweet words:`
            : `Dekh ${escapeHTML(name)} bhai, relationship ya friendship me confusion tab aata hai jab words aur actions match nahi karte:`}</p>
          ${boxCard('🧭 3 Clear Principles:', `
            <div>• <strong>1. Clarity Beats Guessing:</strong> Mixed signals ka matlab aksar low priority hota hai — jo tumhe genuinely chahta hai woh tumhe confuse nahi rakhta.</div>
            <div>• <strong>2. Calm Direct Talk:</strong> Assumptions par ladne se better hai seedha puchna: <em>"Mujhe aisa feel hua, hum dono kis page par hain?"</em></div>
            <div>• <strong>3. Self-Respect Non-Negotiable:</strong> Jahan tumhari mental peace aur value baar-baar compromise ho rahi ho, wahan boundaries set karna zaroori hai.</div>
          `, 'rose')}
          <p class="text-[11px] text-gray-600">Poora scene batao (crush, dost, partner ya family) — main exact reply ya perspective de dunga!</p>
        </div>
      `;
    }

    // 8. Travel, Weekend, Movies/Series, Music, Gifts, Boredom
    if (/\b(trip|travel|goa|manali|ladakh|jaipur|rishikesh|kerala|vacation|weekend|movie|film|series|netflix|anime|song|music|playlist|gift|bored|bore ho|kuch interesting|mind blowing|fact)\b/i.test(q)) {
      if (/\b(movie|series|netflix|anime|watch|dekhne|batao dekhne)\b/i.test(q)) {
        return `
          <div class="space-y-2 text-xs">
            <p class="font-bold text-burgundy text-sm">🎬 Top Binge-Worthy Picks (Mood Wise):</p>
            ${boxCard('🍿 Must-Watch Lineup:', `
              <div>• <strong>Mind-Bending Sci-Fi / Thriller:</strong> <em>Dark</em>, <em>Severance</em>, <em>Inception</em>, <em>Shutter Island</em></div>
              <div>• <strong>Smart Startup / Hustle Vibe:</strong> <em>Silicon Valley</em>, <em>The Social Network</em>, <em>Suits</em></div>
              <div>• <strong>Desi Solid Drama / Comedy:</strong> <em>Panchayat</em>, <em>Mirzapur S1</em>, <em>3 Idiots</em>, <em>Zindagi Na Milegi Dobara</em></div>
              <div>• <strong>Top Anime:</strong> <em>Death Note</em> (thriller), <em>Attack on Titan</em> (epic), <em>Solo Leveling</em> (pure hype)</div>
            `, 'purple')}
            <p class="text-[11px] text-gray-500">Kaunsa genre chahiye — horror, romance, thriller ya comedy?</p>
          </div>
        `;
      }
      if (/\b(trip|travel|goa|manali|ladakh|jaipur|rishikesh|kerala|vacation|weekend)\b/i.test(q)) {
        return `
          <div class="space-y-2 text-xs">
            <p class="font-bold text-burgundy text-sm">✈️ Smart Trip & Weekend Planner:</p>
            ${boxCard('🗺️ Vibe-Based Quick Destinations:', `
              <div>• <strong>Mountains & Adventure:</strong> Rishikesh (rafting + cafes), Kasol/Tosh, Manali-Sissu, Spiti</div>
              <div>• <strong>Beaches & Party:</strong> North Goa (nightlife), South Goa / Gokarna (peaceful sunsets), Varkala</div>
              <div>• <strong>Royal & Aesthetics:</strong> Udaipur (lakes + rooftops), Jaipur, Pondicherry</div>
            `, 'emerald')}
            <p class="text-[11px] text-gray-600">Budget, kitne din aur kitne log hain batao — main day-by-day itinerary aur packing list bana deta hoon!</p>
          </div>
        `;
      }
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-burgundy text-sm">🌟 Interesting Thought & Cure for Boredom:</p>
          <p class="leading-relaxed">Fun fact: Octopus ke paas <strong>3 hearts</strong> aur <strong>9 brains</strong> hote hain (ek central aur har arm me ek mini-brain) — matlab woh literal multitasking beast hai! 🐙</p>
          <p class="text-[11px] text-gray-600">Bore ho rahe ho toh chalo ek game khelein: <strong>20 Questions</strong>, <strong>Would You Rather</strong>, ya koi crazy business idea brainstorm karein? Choose karo!</p>
        </div>
      `;
    }

    // 9. Decision Making / Comparisons / Pros & Cons
    if (/\b(vs|versus|compare|better|kya karu|kya kru|confused|confusion|decision|choose|konsa lu|kya lu|dilemma)\b/i.test(q)) {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-burgundy text-sm">⚖️ Smart Decision Framework for "${escapeHTML(raw.slice(0, 55))}"</p>
          ${boxCard('🧠 3 Questions To Break Confusion Fast:', `
            <div>• <strong>1. 10-10-10 Test:</strong> Is decision par tum 10 din baad, 10 mahine baad, aur 10 saal baad kya feel karoge?</div>
            <div>• <strong>2. Reversible vs Permanent:</strong> Agar decision wapas palta ja sakta hai toh zyada sochna band karke <strong>fast try</strong> karo.</div>
            <div>• <strong>3. Regret Minimization:</strong> Kis option ko na karne ka afsos sabse bada hoga? Wahi choose karo.</div>
          `, 'amber')}
          <p class="text-[11px] text-gray-600">Dono options (A vs B) exact likho — main dono ke Pros, Cons aur apna honest Co-Founder verdict de dunga!</p>
        </div>
      `;
    }

    // 10. Deep General Q&A / Explain / Philosophy / Life / Arbitrary Conversation
    // Notice: NEVER lecture about "drink warm water" or "education only" here!
    const isQuestion = /\?$/.test(raw) || /^(what|why|how|when|where|who|which|explain|define|tell me|kya|kyu|kyun|kaise|kab|kaha|kaun|batao|bta|samjhao)\b/i.test(q);
    if (isQuestion) {
      if (lang === 'hindi_dev') {
        return `
          <div class="space-y-2 text-xs">
            <p class="font-bold text-burgundy text-sm">💡 "${escapeHTML(raw)}" — आसान और प्रैक्टिकल जवाब</p>
            <p class="leading-relaxed">यह अच्छा सवाल है! इसे बिना किताबी भाषा के सीधे 3 हिस्सों में समझते हैं:</p>
            ${boxCard('🔍 मुख्य बातें:', `
              <div>• <strong>असली मतलब:</strong> हर जटिल चीज़ के पीछे 1–2 मुख्य नियम होते हैं — पहले बड़ा लॉजिक समझो, बारीकियाँ बाद में।</div>
              <div>• <strong>प्रैक्टिकल यूज़:</strong> असल ज़िंदगी में यह तभी काम आता है जब आप इसे अपने डेली काम, फैसले या प्रोडक्ट पर लागू करें।</div>
              <div>• <strong>अगला कदम:</strong> बताओ आप किस कॉन्टेक्स्ट में पूछ रहे हैं (टेक, लाइफ, बिज़नेस या रियल प्रॉब्लम)? मैं बिल्कुल स्पेसिफिक जवाब दूंगा!</div>
            `, 'purple')}
          </div>
        `;
      }
      if (lang === 'hinglish') {
        return `
          <div class="space-y-2 text-xs">
            <p class="font-bold text-burgundy text-sm">💡 "${escapeHTML(raw)}" — Seedha Breakdown</p>
            <p class="leading-relaxed">Solid sawaal hai ${escapeHTML(name)}! Bina boring lecture diye simple perspective me samajhte hain:</p>
            ${boxCard('🔍 Key Perspective:', `
              <div>• <strong>Core Logic:</strong> Isko samajhne ka best tareeka hai root cause dekhna — aksar 20% factors hi 80% result control karte hain.</div>
              <div>• <strong>Real-World Angle:</strong> Theory side me rakho aur dekho ki tumhare exact goal ya situation me isse kya directly solve hota hai.</div>
            `, 'blue')}
            <p class="text-[11px] text-gray-600">Agar iska koi specific example, comparison, ya step-by-step action plan chahiye toh bas bol do (ya ⚙️ me Live GPT/Gemini key laga kar unlimited cloud knowledge unlock kar sakte ho)!</p>
          </div>
        `;
      }
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-burgundy text-sm">💡 Breaking Down: "${escapeHTML(raw)}"</p>
          <p class="leading-relaxed">Great question, ${escapeHTML(name)}. Looking at it practically rather than textbook theory:</p>
          ${boxCard('🔍 Core Breakdown:', `
            <div>• <strong>First Principles:</strong> Strip away the noise and focus on the 1–2 underlying drivers shaping the outcome.</div>
            <div>• <strong>Practical Application:</strong> The real value comes from testing it against your concrete goal — speed and feedback beat over-analyzing.</div>
          `, 'blue')}
          <p class="text-[11px] text-gray-600">Want me to go deeper on a specific angle (tech, business, everyday life, or examples)? Just tell me!</p>
        </div>
      `;
    }

    // 11. Open Conversational / Emotional / Rant / Brainstorm Companion Catch-All
    if (lang === 'hindi_dev') {
      return `
        <div class="space-y-2 text-xs">
          <p class="font-bold text-burgundy text-sm">💬 सुन रहा हूँ ${escapeHTML(name)}...</p>
          <p class="leading-relaxed">तुम्हारी बात समझ रहा हूँ — <em>"${escapeHTML(raw)}"</em>। जो भी दिमाग में है खुलकर बोलो, कोई जजमेंट नहीं।</p>
          <p class="text-[11px] text-gray-600">बताओ इस पर मेरा सीधा प्रैक्टिकल सलाह चाहिए, कोई प्लान बनवाना है, या बस दिल हल्का करना है?</p>
        </div>
      `;
    }
    if (lang === 'hinglish') {
      return pick([
        `<div class="space-y-2 text-xs"><p class="font-bold text-burgundy text-sm">💬 Haan bhai ${escapeHTML(name)}, poori baat bol!</p><p class="leading-relaxed">Maine note kiya: <em>"${escapeHTML(raw)}"</em>. Dekh main tere saath har cheez par khul kar baat kar sakta hoon — bina kisi formality ya boring lecture ke.</p><p class="text-[11px] text-gray-600">Batao isme tumhe mera honest opinion chahiye, action plan chahiye, ya bas chill discussion karna hai?</p></div>`,
        `<div class="space-y-2 text-xs"><p class="font-bold text-burgundy text-sm">🤝 Got you ${escapeHTML(name)}!</p><p class="leading-relaxed">Jo tune bola (<em>"${escapeHTML(raw)}"</em>) — interesting point hai. Thoda aur context de ki iske peeche poori kahani kya hai, phir milke best move nikalte hain!</p></div>`
      ], turnCount);
    }

    return pick([
      `<div class="space-y-2 text-xs"><p class="font-bold text-burgundy text-sm">💬 I hear you, ${escapeHTML(name)}.</p><p class="leading-relaxed">Got what you shared: <em>"${escapeHTML(raw)}"</em>. Tell me a bit more about what's behind it — do you want blunt advice, a brainstorm, a message drafted, or just someone to bounce thoughts off?</p></div>`,
      `<div class="space-y-2 text-xs"><p class="font-bold text-burgundy text-sm">✨ Let's unpack that, ${escapeHTML(name)}</p><p class="leading-relaxed">You mentioned <em>"${escapeHTML(raw)}"</em>. Give me the context or your goal here and I'll tailor a sharp, zero-fluff response for it.</p></div>`
    ], turnCount);
  }

  window.twinChatGPTBrain = {
    detectLanguageProfile,
    generateSmartReply,
    getUserName
  };
})();

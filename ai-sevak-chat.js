/**
 * Universal 24/7 AI Sevak Chat Assistant for Sanatana360
 * Handles all user questions (Astrology/Life guidance, Billing/UPI/Pass help, Temples, Kids Gurukula)
 * Zero personal phone exposure; works across homepage and all subpages.
 */
(function () {
  if (window.__aiSevakInitialized) return;
  window.__aiSevakInitialized = true;

  const chatHistory = [];
  let isSending = false;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderMarkdown(md) {
    const safe = escapeHtml(md);
    return safe
      .replace(/^### (.*)$/gm, '<h4 style="color:#fde047;font-weight:800;font-size:13px;margin:4px 0 6px 0;">$1</h4>')
      .replace(/\*\*(.*?)\*\*/g, '<strong style="color:#fde68a;font-weight:700;">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em style="color:#cbd5e1;font-style:italic;">$1</em>')
      .replace(/`([^`]+)`/g, '<code style="background:rgba(255,255,255,0.1);padding:1px 5px;border-radius:4px;font-family:monospace;color:#fbbf24;">$1</code>')
      .replace(/\n/g, '<br>');
  }

  function getClientFallback(rawMsg, seekerName) {
    const m = (rawMsg || '').toLowerCase();
    if (m.includes('refund') || m.includes('cancel')) {
      return '### 🛡️ 7-Day 100% Money-Back Guarantee\n\nNamaste **' + seekerName + '**,\n\nWe provide a **7-day full refund policy**. Simply email **service.weforyou@gmail.com** with your Order ID / UPI reference, and refunds process back to your original UPI/card in **5–7 working days**.';
    }
    if (m.includes('deduct') || m.includes('paid') || m.includes('pending') || m.includes('payment') || m.includes('upi') || m.includes('pass') || m.includes('order') || m.includes('unlock') || m.includes('price')) {
      return '### ⚡ Instant Pass Activation & Plans\n\nNamaste **' + seekerName + '**,\n\n• **🔮 ₹21 Shubh Dakshina:** Personalized 21-Day Vedic Remedy Kit & Soul Blueprint PDF.\n• **⚡ ₹29 7-Day All-Access Pass:** 260+ Sacred Epics, 40+ Live Shrines & Kids Gurukula.\n• **👑 ₹399 Annual VIP Pass:** Full year access (just ₹1.09/day).\n\nIf UPI deducted payment and didn’t unlock immediately, click **"Check Status"** or refresh — or email your Order ID to **service.weforyou@gmail.com**.';
    }
    if (m.includes('temple') || m.includes('darshan') || m.includes('aarti') || m.includes('mandir')) {
      return '### 🛕 24/7 Live Darshana (40+ Holy Shrines)\n\nExperience live feeds from Shirdi Sai Baba, Tirupati Balaji, Kashi Vishwanath, Ujjain Mahakal, Ayodhya Ram Mandir & Somnath in **Divya Darshana** (`divya-darshana.html`). You can also light a free Akhand Diya right on the homepage!';
    }
    if (m.includes('kid') || m.includes('math') || m.includes('story') || m.includes('stories') || m.includes('panchatantra') || m.includes('mudra') || m.includes('sleep')) {
      return '### 🧒 Kids Gurukula, Vedic Math & Sacred Sleep\n\nExplore our 100% ad-free family studios:\n• **Kids Gurukula & Vedic Math** (`vedic-math.html`)\n• **Panchatantra 5-Language Audio** (`panchatantra-audio.html`)\n• **Mudra Studio & 432Hz Nidra** (`mudra-therapy.html`)';
    }
    if (m.includes('job') || m.includes('career') || m.includes('business') || m.includes('marri') || m.includes('love') || m.includes('money') || m.includes('debt') || m.includes('health') || m.includes('stress') || m.includes('anxiety') || m.includes('kundali') || m.includes('wish')) {
      return '### 🕉️ Divine Vedic Insight & Immediate Remedy\n\nNamaste **' + seekerName + '**,\n\nWhen key houses (10th Career, 7th Marriage, or 2nd Wealth) face temporary Saturn/Rahu transit pressure, delays happen to test perseverance.\n\n**Immediate Sacred Beej Mantra:**\nChant **ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः** or **ॐ श्रीं ह्रीं क्लीं महालक्ष्म्यै नमः** 108 times daily.\n\nFor your custom 21-Day Consecrated Remedy Kit + Printable Soul Blueprint, unlock below for just **₹21 Shubh Dakshina**.';
    }
    return '### 🙏 Namaste ' + seekerName + '! Welcome to AI Sevak\n\nI am your **24/7 AI Assistant** for Sanatana360. Ask me anything about:\n• **🔮 Career, Marriage, Money & Kundali Remedies**\n• **⚡ ₹21 Remedy Kit / ₹29 VIP Pass & Payment Help**\n• **🙏 Sri Ram Shalaka Oracle & Free Family Diya**\n• **🛕 40+ Live Temples & Kids Gurukula**';
  }

  function ensureModalExists() {
    let modal = document.getElementById('ai-sevak-chat-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'ai-sevak-chat-modal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:99999;display:none;align-items:center;justify-content:center;padding:12px;background:rgba(0,0,0,0.88);backdrop-filter:blur(12px);';

    modal.innerHTML = `
      <div id="ai-sevak-card" style="width:100%;max-width:520px;max-height:90vh;display:flex;flex-direction:column;background:#0b0e18;border:1.5px solid #d4af37;border-radius:24px;overflow:hidden;box-shadow:0 25px 70px rgba(0,0,0,0.98),0 0 35px rgba(212,175,55,0.22);color:#f8fafc;font-family:system-ui,-apple-system,sans-serif;">
        <!-- Header -->
        <div style="padding:14px 18px;background:linear-gradient(90deg,#19140a,#0e1222);border-bottom:1px solid rgba(212,175,55,0.3);display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="width:40px;height:40px;border-radius:14px;background:linear-gradient(135deg,#fbbf24,#d97706);display:flex;align-items:center;justify-content:center;font-size:20px;color:#000;font-weight:900;flex-shrink:0;">🤖</div>
            <div>
              <div style="display:flex;align-items:center;gap:8px;">
                <span style="font-weight:800;font-size:15px;color:#fef3c7;">AI Sevak Assistant</span>
                <span style="font-size:10px;font-weight:800;background:rgba(16,185,129,0.2);color:#6ee7b7;border:1px solid rgba(16,185,129,0.45);padding:2px 7px;border-radius:999px;">● ONLINE 24/7</span>
              </div>
              <div style="font-size:11px;color:#94a3b8;">Instant AI answers for Spiritual Remedies, Passes &amp; Support</div>
            </div>
          </div>
          <button type="button" id="ai-sevak-close-btn" style="width:34px;height:34px;border-radius:999px;border:1px solid rgba(255,255,255,0.18);background:rgba(255,255,255,0.06);color:#e2e8f0;font-size:20px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;" title="Close AI Chat">&times;</button>
        </div>

        <!-- Quick Topic Pills -->
        <div style="padding:10px 14px;background:#080a12;border-bottom:1px solid rgba(255,255,255,0.08);display:flex;flex-wrap:wrap;gap:6px;">
          <button type="button" class="sevak-quick-pill" data-q="How do I unlock the ₹21 Remedy Kit or ₹29 VIP Pass?">⚡ ₹21 Kit &amp; ₹29 Pass</button>
          <button type="button" class="sevak-quick-pill" data-q="My UPI payment was deducted or pending. How do I activate my pass?">💳 Payment Sync Help</button>
          <button type="button" class="sevak-quick-pill" data-q="I am facing delays in my job, marriage, or money. Suggest a Vedic remedy.">🔮 Career / Marriage Remedy</button>
          <button type="button" class="sevak-quick-pill" data-q="Where can I watch live temple darshan and kids Gurukula?">🛕 Temples &amp; Kids</button>
        </div>

        <!-- Messages Feed -->
        <div id="ai-sevak-messages" style="flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:12px;min-height:240px;background:#070910;"></div>

        <!-- Quick Action Conversion Bar -->
        <div style="padding:8px 14px;background:#0c101d;border-top:1px solid rgba(255,255,255,0.08);display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" id="sevak-action-21" style="padding:5px 10px;border-radius:10px;background:linear-gradient(90deg,#fbbf24,#f59e0b);color:#000;font-weight:800;font-size:11px;border:none;cursor:pointer;">🔮 ₹21 Remedy Kit</button>
            <button type="button" id="sevak-action-29" style="padding:5px 10px;border-radius:10px;background:rgba(212,175,55,0.16);color:#fde68a;font-weight:700;font-size:11px;border:1px solid rgba(212,175,55,0.45);cursor:pointer;">⚡ ₹29 7-Day Pass</button>
          </div>
          <a href="/kundali-remedy.html#ai-pandit-section" style="font-size:11px;color:#c4b5fd;text-decoration:none;font-weight:700;">🕉️ AI Pandit ➔</a>
        </div>

        <!-- Input Bar -->
        <form id="ai-sevak-form" style="padding:12px 14px;background:#0b0e18;border-top:1px solid rgba(212,175,55,0.25);display:flex;gap:8px;align-items:center;">
          <input id="ai-sevak-input" type="text" placeholder="Ask any question (order, mantra, wish, temple, refund)..." autocomplete="off" style="flex:1;background:#131728;border:1px solid rgba(255,255,255,0.2);border-radius:14px;padding:10px 14px;color:#fff;font-size:13px;outline:none;">
          <button type="submit" id="ai-sevak-send-btn" style="padding:10px 16px;border-radius:14px;background:linear-gradient(90deg,#fbbf24,#d97706);color:#000;font-weight:900;font-size:12px;border:none;cursor:pointer;white-space:nowrap;">Send ➔</button>
        </form>
      </div>
    `;

    // Style quick pills cleanly
    const styleTag = document.createElement('style');
    styleTag.textContent = `
      .sevak-quick-pill {
        background: rgba(255,255,255,0.06);
        border: 1px solid rgba(255,255,255,0.14);
        color: #e2e8f0;
        font-size: 11px;
        font-weight: 600;
        padding: 5px 10px;
        border-radius: 999px;
        cursor: pointer;
        transition: all 0.2s ease;
      }
      .sevak-quick-pill:hover {
        background: rgba(245,158,11,0.2);
        border-color: #fbbf24;
        color: #fde68a;
      }
    `;
    document.head.appendChild(styleTag);
    document.body.appendChild(modal);

    // Events
    modal.addEventListener('click', (e) => {
      if (e.target === modal) window.closeAiSevakChat();
    });
    document.getElementById('ai-sevak-close-btn').addEventListener('click', () => window.closeAiSevakChat());

    document.getElementById('sevak-action-21').addEventListener('click', () => {
      window.closeAiSevakChat();
      if (typeof window.openPaymentModal === 'function') {
        window.openPaymentModal('kundali_21');
      } else if (window.appInstance && typeof window.appInstance.openPaymentModal === 'function') {
        window.appInstance.openPaymentModal('kundali_21');
      } else {
        window.location.href = '/kundali-remedy.html';
      }
    });

    document.getElementById('sevak-action-29').addEventListener('click', () => {
      window.closeAiSevakChat();
      if (typeof window.openPaymentModal === 'function') {
        window.openPaymentModal('trial');
      } else if (window.appInstance && typeof window.appInstance.openPaymentModal === 'function') {
        window.appInstance.openPaymentModal('trial');
      } else {
        window.location.href = '/index.html#hero-vip-conversion-banner';
      }
    });

    modal.querySelectorAll('.sevak-quick-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        const q = pill.getAttribute('data-q');
        if (q) sendUserMessage(q);
      });
    });

    document.getElementById('ai-sevak-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('ai-sevak-input');
      const val = (input.value || '').trim();
      if (!val || isSending) return;
      input.value = '';
      sendUserMessage(val);
    });

    // Seed initial greeting once
    appendBotBubble(
      '### 🙏 Namaste! I am AI Sevak (24/7 Live Assistant)\n\nAsk me anything — payment or UPI activation, ₹21 Vedic Remedy Kits, job/marriage/money questions, 40+ live temples, or Kids Gurukula.\n\n*I answer every question instantly right here in chat!*'
    );

    return modal;
  }

  function appendUserBubble(text) {
    const feed = document.getElementById('ai-sevak-messages');
    if (!feed) return;
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;justify-content:flex-end;';
    row.innerHTML = `<div style="max-width:84%;background:linear-gradient(135deg,rgba(245,158,11,0.28),rgba(217,119,6,0.18));border:1px solid rgba(251,191,36,0.45);color:#fff;padding:10px 14px;border-radius:16px 16px 4px 16px;font-size:13px;line-height:1.45;">${escapeHtml(text)}</div>`;
    feed.appendChild(row);
    feed.scrollTop = feed.scrollHeight;
  }

  function appendBotBubble(markdownText) {
    const feed = document.getElementById('ai-sevak-messages');
    if (!feed) return null;
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:flex-start;gap:8px;';
    row.innerHTML = `
      <div style="width:28px;height:28px;border-radius:10px;background:rgba(212,175,55,0.2);border:1px solid rgba(212,175,55,0.4);display:flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0;">🤖</div>
      <div style="max-width:86%;background:#111626;border:1px solid rgba(255,255,255,0.12);color:#e2e8f0;padding:11px 14px;border-radius:4px 16px 16px 16px;font-size:12.5px;line-height:1.55;">${renderMarkdown(markdownText)}</div>
    `;
    feed.appendChild(row);
    feed.scrollTop = feed.scrollHeight;
    return row;
  }

  async function sendUserMessage(text) {
    if (isSending) return;
    isSending = true;

    const sendBtn = document.getElementById('ai-sevak-send-btn');
    if (sendBtn) {
      sendBtn.disabled = true;
      sendBtn.textContent = 'Thinking...';
    }

    appendUserBubble(text);
    chatHistory.push({ role: 'user', text });

    const typingRow = appendBotBubble('⏳ *AI Sevak is preparing your answer...*');
    const seekerName = localStorage.getItem('hs_user_name') || 'Seeker';

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5500);
      const res = await fetch('/api/ai/sevak-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: text,
          history: chatHistory.slice(-6),
          name: seekerName,
          page: document.title || window.location.pathname
        })
      });
      clearTimeout(timer);

      let answerText = '';
      if (res.ok) {
        const data = await res.json();
        if (data && data.answer) answerText = data.answer;
      }
      if (!answerText) answerText = getClientFallback(text, seekerName);

      if (typingRow) typingRow.remove();
      appendBotBubble(answerText);
      chatHistory.push({ role: 'bot', text: answerText });
    } catch (e) {
      const fallback = getClientFallback(text, seekerName);
      if (typingRow) typingRow.remove();
      appendBotBubble(fallback);
      chatHistory.push({ role: 'bot', text: fallback });
    } finally {
      isSending = false;
      if (sendBtn) {
        sendBtn.disabled = false;
        sendBtn.textContent = 'Send ➔';
      }
    }
  }

  window.openAiSevakChat = function (prefillMessage) {
    const modal = ensureModalExists();
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    const input = document.getElementById('ai-sevak-input');
    if (prefillMessage && typeof prefillMessage === 'string' && prefillMessage.trim()) {
      sendUserMessage(prefillMessage.trim());
    } else if (input) {
      setTimeout(() => input.focus(), 120);
    }
  };

  window.closeAiSevakChat = function () {
    const modal = document.getElementById('ai-sevak-chat-modal');
    if (modal) modal.style.display = 'none';
    document.body.style.overflow = '';
  };
})();

// ====================================================================
// 🙏 SANATANA360 — EMOTIONAL SEVA & INSTANT SACRED CARD STUDIO (v168.0)
// Powers 5 zero-manual-work emotional micro-payment services:
// 1. Parents & Child Blessing Card (₹31)
// 2. Pitru Smaran Ancestor Peace Scroll (₹51)
// 3. Urgent Exam / Job / Surgery Raksha Kavach (₹21)
// 4. Birthday / Newborn Vedic Name Blessing (₹51)
// 5. Morning Shop & Vyapar Lakshmi Counter Shield (₹41)
// ====================================================================
(function () {
  const SEVA_CATALOG = {
    parents: {
      plan: 'seva_31',
      amount: 31,
      tabTitle: '🙏 Parents / Child Card (₹31)',
      badge: 'AYUSHYA & VIDYA ASHIRVAD',
      heading: 'Sacred Blessing Dedication Certificate',
      recipientLabel: 'Blessing Dedicated For (e.g. Maa & Papa, Son Aarav)',
      recipientPlaceholder: 'e.g. Maa & Papa (Lakshmi & Ramesh)',
      defaultRecipient: 'Beloved Parents & Family',
      relationOptions: ['Maa & Papa (Long Life & Health)', 'Son / Daughter (Exam & Focus)', 'Spouse (Peace & Harmony)', 'Full Household Protection'],
      notePlaceholder: 'May Shri Rama & Maa Bhavani protect your health, peace, and happiness always.',
      sanskrit: '॥ आयुर्वर्चो यशो विद्यां सौख्यं देहि सदा प्रभो ॥',
      translit: 'Ayur varcho yasho vidyam saukhyam dehi sada prabho',
      palette: { bgTop: '#241409', bgBot: '#090b14', accent: '#f59e0b', sub: '#fde68a', emblem: '🪔' },
      mantraGuide: 'Morning Chant: "Om Trayambakam Yajamahe" 11x lighting a pure ghee/oil diya for your family.'
    },
    pitru: {
      plan: 'seva_51',
      amount: 51,
      tabTitle: '🕯️ Pitru Smaran (₹51)',
      badge: 'SACRED PITRU TARPAN MEMORIAL',
      heading: 'Eternal Ancestor Peace & Gratitude Scroll',
      recipientLabel: 'In Sacred Memory Of (Departed Elder / Ancestor)',
      recipientPlaceholder: 'e.g. Late Shri Vishwanath Sharma',
      defaultRecipient: 'Respected Pitru & Ancestors',
      relationOptions: ['Late Father (Pitaashri)', 'Late Mother (Maatashri)', 'Grandparents (Pitamaaha / Pitamaahi)', 'All Family Ancestors (Sarva Pitru)'],
      notePlaceholder: 'Offering an Akhand Flame in loving gratitude and prayer for eternal Moksha & peace.',
      sanskrit: '॥ ॐ सर्वपितृदेवेभ्यो नमो नमः शान्तिः शान्तिः ॥',
      translit: 'Om Sarva Pitru Devebhyo Namo Namah Shantih Shantih',
      palette: { bgTop: '#161124', bgBot: '#070810', accent: '#d4af37', sub: '#fef3c7', emblem: '🕯️' },
      mantraGuide: 'Twilight Tarpan: Offer clean water facing South while lighting an Akhand Diya in their loving memory.'
    },
    kavach: {
      plan: 'seva_21',
      amount: 21,
      tabTitle: '🛡️ Exam / Job / Surgery Kavach (₹21)',
      badge: 'HANUMAN & SURYA VIJAY KAVACH',
      heading: 'Urgent Sankalpa Victory & Protection Shield',
      recipientLabel: 'Protected Person Name (Student, Applicant, Patient)',
      recipientPlaceholder: 'e.g. Ananya (Board Exams / Job Interview)',
      defaultRecipient: 'Fearless Seeker',
      relationOptions: ['Board / UPSC / Competitive Exam', 'Job Interview / Career Breakthrough', 'Hospital / Surgery Recovery Shield', 'Court / Legal & Marriage Clarity'],
      notePlaceholder: 'Fearless focus, sharp memory, and divine Hanuman Raksha surround every step today.',
      sanskrit: '॥ असाध्यसाधक स्वामिन् असाध्यं तव किं वद ॥',
      translit: 'Asadhyasadhaka swamin asadhyam tava kim vada',
      palette: { bgTop: '#290d11', bgBot: '#090b12', accent: '#fb923c', sub: '#fed7aa', emblem: '🛡️' },
      mantraGuide: 'Emergency Mantra: Close eyes 60s and chant "Om Ham Hanumate Vijayam Dehi" 9 times before stepping out.'
    },
    birthday: {
      plan: 'seva_51',
      amount: 51,
      tabTitle: '🎂 Birthday / Newborn (₹51)',
      badge: 'JANMA NAKSHATRA VEDIC GIFT',
      heading: 'Sacred Vedic Name & Year-Ahead Ashirvad',
      recipientLabel: 'Celebrant or Newborn Baby Name',
      recipientPlaceholder: 'e.g. Baby Vivaan / Priya Birthday',
      defaultRecipient: 'Shining Soul',
      relationOptions: ['Happy Birthday Vedic Blessing', 'Newborn Baby Ashirvad & Name Card', 'Wedding Anniversary Blessing', 'Griha Pravesh / New Home Gift'],
      notePlaceholder: 'May Brihaspati grace this new year with radiant wisdom, abundance, and auspicious joy.',
      sanskrit: '॥ शतायुर्वज्रदेहाय सर्वसम्पत्कराय च ॥',
      translit: 'Shatayur vajradehaya sarvasampatkaraya cha',
      palette: { bgTop: '#1f1024', bgBot: '#090b14', accent: '#fbbf24', sub: '#fde047', emblem: '🪷' },
      mantraGuide: 'Auspicious Gift: Share this card on WhatsApp before sunset with sweet prasad.'
    },
    shop: {
      plan: 'seva_41',
      amount: 41,
      tabTitle: '🪔 Shop / Vyapar Shield (₹41)',
      badge: 'SHREE SUKTAM & KUBERA YANTRA',
      heading: 'Morning Shop, Office & Vyapar Prosperity Shield',
      recipientLabel: 'Business, Shop or Freelance Brand Name',
      recipientPlaceholder: 'e.g. Sri Sai Textiles / Digital Desk',
      defaultRecipient: 'Shubh Vyapar & Lakshmi Griha',
      relationOptions: ['Retail Shop / Showroom Counter', 'Office / Desk / Startup Workspace', 'Freelance / Work-From-Home Blessing', 'Property & Debt Relief Sankalpa'],
      notePlaceholder: 'Shubh Labh, honest growth, loyal customers, and protection from Nazar reside here daily.',
      sanskrit: '॥ ॐ श्रीं ह्रीं क्लीं महालक्ष्म्यै शुभलाभं देहि ॥',
      translit: 'Om Shrim Hrim Klim Mahalakshmyai Shubha Labham Dehi',
      palette: { bgTop: '#0b2219', bgBot: '#070a10', accent: '#34d399', sub: '#a7f3d0', emblem: '🪙' },
      mantraGuide: 'Morning Counter Ritual: Play Sri Suktam 432Hz before opening shutters or starting work.'
    }
  };

  function getSavedState() {
    try {
      return JSON.parse(localStorage.getItem('hs_emotional_seva_state') || '{}');
    } catch (e) {
      return {};
    }
  }

  function saveState(st) {
    try {
      localStorage.setItem('hs_emotional_seva_state', JSON.stringify(st));
    } catch (e) {}
  }

  function wrapLines(ctx, text, maxWidth) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let current = '';
    for (const w of words) {
      const test = current ? current + ' ' + w : w;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function renderSacredCardCanvas(canvasEl, cfg, state, isUnlocked) {
    if (!canvasEl) return;
    const ctx = canvasEl.getContext('2d');
    if (!ctx) return;

    const W = 1200;
    const H = 750;
    if (canvasEl.width !== W) canvasEl.width = W;
    if (canvasEl.height !== H) canvasEl.height = H;

    // 1. Rich Gradient Backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, cfg.palette.bgTop);
    bg.addColorStop(1, cfg.palette.bgBot);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle radial temple aura
    const glow = ctx.createRadialGradient(W / 2, H * 0.38, 20, W / 2, H * 0.38, 460);
    glow.addColorStop(0, 'rgba(245, 158, 11, 0.22)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // 2. Concentric Gold Mandala Watermark behind text
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.14)';
    ctx.lineWidth = 2;
    [180, 240, 300].forEach(r => {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    for (let i = 0; i < 12; i++) {
      ctx.rotate((Math.PI * 2) / 12);
      ctx.beginPath();
      ctx.moveTo(0, -140);
      ctx.lineTo(18, -240);
      ctx.lineTo(0, -305);
      ctx.lineTo(-18, -240);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();

    // 3. Ornate Double Gold Frame
    ctx.strokeStyle = cfg.palette.accent;
    ctx.lineWidth = 6;
    ctx.strokeRect(28, 28, W - 56, H - 56);
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 42, W - 84, H - 84);

    // Corner filigree markers
    const corners = [[52, 52], [W - 52, 52], [52, H - 52], [W - 52, H - 52]];
    ctx.fillStyle = cfg.palette.accent;
    corners.forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();
    });

    // 4. Header Emblem & Brand
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px monospace';
    ctx.fillStyle = cfg.palette.sub;
    ctx.fillText('⚜️  SANATANA360 SACRED SANCTUM  •  ' + cfg.badge + '  ⚜️', W / 2, 92);

    ctx.font = '54px serif';
    ctx.fillText(cfg.palette.emblem, W / 2, 162);

    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(cfg.heading, W / 2, 214);

    // 5. Beloved Recipient Name Box
    const recipient = (state.recipient || '').trim() || cfg.defaultRecipient;
    const relation = state.relation || cfg.relationOptions[0];
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fillRect(140, 244, W - 280, 132);
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(140, 244, W - 280, 132);

    ctx.font = 'bold 18px monospace';
    ctx.fillStyle = cfg.palette.accent;
    ctx.fillText(relation.toUpperCase(), W / 2, 278);

    ctx.font = 'bold 46px Georgia, serif';
    ctx.fillStyle = '#fde68a';
    const displayName = recipient.length > 34 ? recipient.slice(0, 32) + '...' : recipient;
    ctx.fillText(displayName, W / 2, 342);

    // 6. Sacred Sanskrit Mantra & Wish Message
    ctx.font = 'bold 26px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(cfg.sanskrit, W / 2, 434);

    ctx.font = 'italic 18px monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.fillText(cfg.translit, W / 2, 468);

    const wishText = (state.note || '').trim() || cfg.notePlaceholder;
    ctx.font = '23px Georgia, serif';
    ctx.fillStyle = '#f3f4f6';
    const wrapped = wrapLines(ctx, '"' + wishText + '"', W - 220).slice(0, 3);
    wrapped.forEach((line, idx) => {
      ctx.fillText(line, W / 2, 524 + idx * 34);
    });

    // 7. Footer Signature & Panchang Timestamp
    const todayStr = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    const senderName = (state.sender || localStorage.getItem('hs_user_name') || 'A Devoted Well-Wisher').trim();
    ctx.font = 'bold 19px monospace';
    ctx.fillStyle = cfg.palette.sub;
    ctx.fillText(`Dedicated with Love by ${senderName}  •  ${todayStr}  •  sanatana360.com`, W / 2, H - 72);

    // 8. Watermark overlay ONLY if not yet unlocked via paid Cashfree order
    if (!isUnlocked) {
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.rotate(-0.34);
      ctx.font = 'bold 54px monospace';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillText('PREVIEW • PAY ₹' + cfg.amount + ' TO DOWNLOAD HD', 0, 0);
      ctx.fillText('SANATANA360 SACRED SEAL', 0, 95);
      ctx.restore();
    } else {
      ctx.font = 'bold 16px monospace';
      ctx.fillStyle = '#34d399';
      ctx.fillText('✓ VERIFIED CONSECRATED SACRED SEAL #' + (localStorage.getItem('hs_seva_order_id') || 'BLESSED'), W / 2, H - 44);
    }
  }

  function isPlanUnlockedForKey(key) {
    try {
      const unlocked = JSON.parse(localStorage.getItem('hs_seva_unlocked_map') || '{}');
      return Boolean(unlocked[key]) || localStorage.getItem('hs_seva_all_unlocked') === 'true';
    } catch (e) {
      return false;
    }
  }

  function downloadCanvasAsPng(canvasEl, key) {
    if (!canvasEl) return;
    try {
      const link = document.createElement('a');
      link.download = `sanatana360-sacred-${key}-blessing.png`;
      link.href = canvasEl.toDataURL('image/png');
      link.click();
    } catch (e) {
      console.warn('Card download failed:', e);
    }
  }

  function initEmotionalSevaStudio() {
    const root = document.getElementById('emotional-seva-studio');
    if (!root) return;

    const tabsContainer = document.getElementById('seva-studio-tabs');
    const relationSelect = document.getElementById('seva-relation-select');
    const recipientInput = document.getElementById('seva-recipient-input');
    const recipientLabel = document.getElementById('seva-recipient-label');
    const senderInput = document.getElementById('seva-sender-input');
    const noteInput = document.getElementById('seva-note-input');
    const previewBtn = document.getElementById('seva-generate-preview-btn');
    const unlockBtn = document.getElementById('seva-unlock-pay-btn');
    const downloadBtn = document.getElementById('seva-download-hd-btn');
    const whatsappBtn = document.getElementById('seva-whatsapp-share-btn');
    const statusPill = document.getElementById('seva-card-status-pill');
    const mantraHintEl = document.getElementById('seva-mantra-hint');
    const canvasEl = document.getElementById('seva-preview-canvas');

    const saved = getSavedState();
    let activeKey = (saved.activeKey && SEVA_CATALOG[saved.activeKey]) ? saved.activeKey : 'parents';

    const syncUIForKey = () => {
      const cfg = SEVA_CATALOG[activeKey];
      const entry = saved[activeKey] || {};
      const unlocked = isPlanUnlockedForKey(activeKey);

      if (tabsContainer) {
        tabsContainer.querySelectorAll('.seva-tab-btn').forEach(btn => {
          const k = btn.getAttribute('data-seva');
          btn.className = k === activeKey
            ? 'seva-tab-btn active px-3 py-2 rounded-xl bg-gradient-to-r from-gold to-amber-400 text-black font-black text-xs border border-amber-300 shadow-md cursor-pointer whitespace-nowrap transition-all'
            : 'seva-tab-btn px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 font-bold text-xs border border-white/15 cursor-pointer whitespace-nowrap transition-all';
        });
      }

      if (recipientLabel) recipientLabel.textContent = cfg.recipientLabel;
      if (recipientInput) {
        recipientInput.placeholder = cfg.recipientPlaceholder;
        recipientInput.value = entry.recipient || '';
      }
      if (senderInput) {
        senderInput.value = entry.sender || localStorage.getItem('hs_user_name') || '';
      }
      if (relationSelect) {
        relationSelect.innerHTML = cfg.relationOptions.map(opt => `<option value="${opt}" ${entry.relation === opt ? 'selected' : ''}>${opt}</option>`).join('');
      }
      if (noteInput) {
        noteInput.placeholder = cfg.notePlaceholder;
        noteInput.value = entry.note || '';
      }
      if (mantraHintEl) mantraHintEl.textContent = cfg.mantraGuide;

      if (unlockBtn) {
        unlockBtn.textContent = `⚡ Remove Watermark & Download HD (₹${cfg.amount} UPI) ➔`;
        unlockBtn.classList.toggle('hidden', unlocked);
      }
      if (downloadBtn) {
        downloadBtn.classList.toggle('hidden', !unlocked);
      }
      if (statusPill) {
        statusPill.textContent = unlocked ? `✓ UNLOCKED HD SEAL` : `👁️ LIVE PREVIEW • ₹${cfg.amount} TO DOWNLOAD HD`;
        statusPill.className = unlocked
          ? 'text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300'
          : 'text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300';
      }

      renderCanvasNow();
    };

    const collectEntry = () => {
      const cfg = SEVA_CATALOG[activeKey];
      const entry = {
        recipient: recipientInput?.value || cfg.defaultRecipient,
        sender: senderInput?.value || '',
        relation: relationSelect?.value || cfg.relationOptions[0],
        note: noteInput?.value || cfg.notePlaceholder
      };
      saved.activeKey = activeKey;
      saved[activeKey] = entry;
      saveState(saved);
      return entry;
    };

    const renderCanvasNow = () => {
      const cfg = SEVA_CATALOG[activeKey];
      const entry = saved[activeKey] || {};
      const unlocked = isPlanUnlockedForKey(activeKey);
      renderSacredCardCanvas(canvasEl, cfg, entry, unlocked);

      if (whatsappBtn) {
        const who = (entry.recipient || cfg.defaultRecipient).trim();
        const msg = encodeURIComponent(
          `🙏 *Sacred ${cfg.heading} for ${who}* ✨\n\n` +
          `${cfg.sanskrit}\n"${(entry.note || cfg.notePlaceholder).trim()}"\n\n` +
          `Dedicated with love on Sanatana360:\nhttps://www.sanatana360.com/#emotional-seva-studio`
        );
        whatsappBtn.href = `https://api.whatsapp.com/send?text=${msg}`;
      }
    };

    tabsContainer?.querySelectorAll('.seva-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeKey = btn.getAttribute('data-seva') || 'parents';
        saved.activeKey = activeKey;
        saveState(saved);
        syncUIForKey();
      });
    });

    [recipientInput, senderInput, relationSelect, noteInput].forEach(el => {
      if (!el) return;
      el.addEventListener('input', () => {
        collectEntry();
        renderCanvasNow();
      });
      el.addEventListener('change', () => {
        collectEntry();
        renderCanvasNow();
      });
    });

    previewBtn?.addEventListener('click', () => {
      collectEntry();
      renderCanvasNow();
      if (window.appInstance?.showToast) {
        window.appInstance.showToast('✨ Live Sacred Card updated! Tap Unlock HD when ready.');
      }
    });

    unlockBtn?.addEventListener('click', () => {
      collectEntry();
      const cfg = SEVA_CATALOG[activeKey];
      localStorage.setItem('hs_pending_seva_key', activeKey);
      if (typeof window.openPaymentModal === 'function') {
        window.openPaymentModal(cfg.plan);
      } else if (window.appInstance?.openPaymentModal) {
        window.appInstance.openPaymentModal(cfg.plan);
      }
    });

    downloadBtn?.addEventListener('click', () => {
      downloadCanvasAsPng(canvasEl, activeKey);
    });

    // Global unlock hook called by checkPaymentStatus on successful payment return
    window.unlockEmotionalSevaCard = function (orderId, planCode) {
      const pendingKey = localStorage.getItem('hs_pending_seva_key');
      let map = {};
      try { map = JSON.parse(localStorage.getItem('hs_seva_unlocked_map') || '{}'); } catch (e) {}
      const matchingKey = Object.keys(SEVA_CATALOG).find(k => SEVA_CATALOG[k].plan === planCode) || pendingKey || activeKey;
      map[matchingKey] = true;
      localStorage.setItem('hs_seva_unlocked_map', JSON.stringify(map));
      if (orderId) localStorage.setItem('hs_seva_order_id', orderId);
      activeKey = matchingKey;
      syncUIForKey();
      return { key: matchingKey, download: () => downloadCanvasAsPng(canvasEl, matchingKey) };
    };

    window.selectEmotionalSevaTab = function (key) {
      if (SEVA_CATALOG[key]) {
        activeKey = key;
        saved.activeKey = key;
        saveState(saved);
        syncUIForKey();
        root.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    };

    syncUIForKey();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEmotionalSevaStudio);
  } else {
    initEmotionalSevaStudio();
  }
})();

import { AYURVEDA_REMEDIES, GUIDED_PRANAYAMA, MONTHS_LUNAR, TITHIS, NAKSHATRAS, DEITIES, KARNATAKA_TEMPLES } from "./divya-data-prod.js?v=143.0";
import heritageData from "./data.js?v=167.0";
import { TriviaGame, ChronologyGame, MemoryGame } from "./games.js?v=143.0";

// Base URL pointing to the backend. Automatically uses relative path on localhost.
// Replace the Render URL with your live deployed Render backend service URL.
export const API_BASE = '';

// ==========================================
// BACKEND & DATABASE INTEGRATION SERVICE
// ==========================================
export class DatabaseService {
    static normalizeData(raw) {
    if (!raw) raw = heritageData || (typeof window !== "undefined" ? window.COURSES_DATA : null) || {};
    const categories = raw.categories || [
      "Docu-Series",
      "Audiobooks & Legends",
      "God Series",
      "Virtual Tours",
      "Kids Stories",
      "Unknown Knowledge",
      "Wellness & Mudra Shastra"
    ];
    let content = [];
    let docuSeries = [];
    let audioStories = [];

    if (raw.content && Array.isArray(raw.content)) {
      content = raw.content;
    } else {
      docuSeries = raw.docuSeries || [];
      audioStories = raw.audioStories || [];
      content = [...docuSeries, ...audioStories];
    }

    if (!content.length && heritageData && heritageData.content) {
      content = heritageData.content;
    }

    // Comprehensive Course Preservation: Ensure all Masterclass courses from heritageData/window.COURSES_DATA are preserved
    const fallbackDataSource = heritageData || (typeof window !== "undefined" ? window.COURSES_DATA : null);
    if (fallbackDataSource && Array.isArray(fallbackDataSource.content)) {
      const existingIds = new Set(content.map(x => x && String(x.id)));
      fallbackDataSource.content.forEach(fbItem => {
        if (fbItem && !existingIds.has(String(fbItem.id))) {
          content.unshift(fbItem);
          existingIds.add(String(fbItem.id));
        }
      });
    }

    // Dynamic Normalization: Assign fallbacks so all 250+ content items work 100%
    content = content.map(item => {
      if (!item) return null;
      // An item is audio-first ONLY if it has no videoUrl AND is in an audiobook/legend category
      const isAudio = !item.videoUrl && (item.category === "Audiobooks & Legends" || item.category === "Ebook & Audio Series");
      
      // Fallback images
      if (!item.imageUrl) {
        if (item.category === "God Series" || (item.id && (item.id.includes("shiva") || item.id.includes("vishnu") || item.id.includes("ganesha")))) {
          item.imageUrl = "/images/ganesha.jpg";
        } else if (item.category === "Kids Stories" || (item.id && (item.id.includes("birbal") || item.id.includes("tenali")))) {
          item.imageUrl = "/images/birbal.jpg";
        } else {
          item.imageUrl = "/images/hampi.jpg";
        }
      }
      
      if (isAudio) {
        
        if (!item.narrator) {
          item.narrator = "Voice of Wisdom: Acharya";
        }
      } else {
        if (!item.videoUrl) {
          const idL = String(item.id || '').toLowerCase();
          const cat = item.category || '';
          if (idL.includes('shiva') || idL.includes('mahadev') || idL.includes('kedarnath') || idL.includes('kailash')) {
            item.videoUrl = "https://www.youtube.com/embed/59YYd1rkZRQ";
          } else if (idL.includes('vishnu') || idL.includes('krishna') || idL.includes('rama') || idL.includes('vaikuntha')) {
            item.videoUrl = "https://www.youtube.com/embed/EewjQ06HqtE";
          } else if (idL.includes('ganesh') || idL.includes('vinayak')) {
            item.videoUrl = "https://www.youtube.com/embed/p1k1jYqE-bE";
          } else if (idL.includes('devi') || idL.includes('durga') || idL.includes('lakshmi') || idL.includes('kali')) {
            item.videoUrl = "https://www.youtube.com/embed/N-0_C_r7v6o";
          } else if (idL.includes('hanuman')) {
            item.videoUrl = "https://www.youtube.com/embed/AETFv4SOSv4";
          } else if (cat === 'Kids Stories' || idL.includes('birbal') || idL.includes('tenali') || idL.includes('panchatantra')) {
            item.videoUrl = "https://www.youtube.com/embed/0G6L32Gq4yE";
          } else if (cat === 'Unknown Knowledge' || cat === 'Docu-Series') {
            item.videoUrl = "https://www.youtube.com/embed/6i2x1K5d3tM";
          } else {
            item.videoUrl = "https://www.youtube.com/embed/59YYd1rkZRQ";
          }
        }
      }
      
      if (!item.content || !item.content.length) {
        item.content = [
          {
            title: "Chapter I: Historical Prologue",
            text: `${item.description || item.tagline || 'Explore the deep roots and historical significance of this heritage masterpiece.'} Passed down through generations, this chronicle captures the essence of Indian art, science, and consciousness.`,
            visual: isAudio ? "🪕" : "🏛️"
          },
          {
            title: "Chapter II: Astronomical & Philosophical Marvels",
            text: "Detailed archaeological telemetry reveals deep structural and mathematical alignments. The layout and iconography represent a high level of ancient engineering and deep spiritual devotion.",
            visual: "⚜️"
          },
          {
            title: "Chapter III: The Living Legacy",
            text: "Today, this heritage stands as a monument to human creativity and spiritual resilience. By preserving these chronicles, we maintain the eternal connection between past wisdom and future evolution.",
            visual: "✨"
          }
        ];
      }
      
      if (!item.duration) item.duration = "30 Mins";
      if (!item.rating) item.rating = "9.8 ★";
      if (!item.year) item.year = "2026";
      
      return item;
    }).filter(Boolean);

    docuSeries = content.filter(x => x.category === "Video Series" || x.category === "Docu-Series" || !!x.videoUrl);
    audioStories = content.filter(x => x.category === "Audiobooks & Legends" || x.category === "Ebook & Audio Series" || (!x.videoUrl && !!x.audioUrl));

    return {
      categories,
      content,
      docuSeries,
      audioStories
    };
  }

  static async fetchContent() {
    let raw = heritageData || (typeof window !== "undefined" ? window.COURSES_DATA : null);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 600);
      const res = await fetch((API_BASE || '') + '/db.json', { signal: controller.signal });
      clearTimeout(timeoutId);
      if (res.ok) {
        const json = await res.json();
        if (json && (json.content || json.docuSeries)) {
          raw = json;
        }
      }
    } catch (err) {
      // Offline or static server
    }
    return this.normalizeData(raw);
  }

  static getPlanDurationDays(planStr = '') {
    const storedDays = parseInt(localStorage.getItem('hs_sub_duration_days') || '0', 10);
    if (storedDays > 0 && !planStr) return storedDays;
    const p = String(planStr || localStorage.getItem('hs_sub_plan') || '').toLowerCase();
    if (!p && storedDays > 0) return storedDays;
    if (p.includes('annual') || p.includes('399') || p.includes('365') || p.includes('year')) return 365;
    if (p.includes('14') || p.includes('dhruva') || p.includes('58')) return 14;
    if (p.includes('blessing') || p.includes('seva') || p.includes('31') || p.includes('41') || p.includes('51')) return 30;
    if (p.includes('7-day') || p.includes('29') || p.includes('39') || p.includes('21') || p.includes('combo') || p.includes('trial')) return 7;
    return storedDays > 0 ? storedDays : 365;
  }

  static getValidityWindow() {
    const now = Date.now();
    let subTimestamp = parseInt(localStorage.getItem('hs_sub_timestamp') || '0', 10);
    if (!subTimestamp) {
      subTimestamp = now;
      localStorage.setItem('hs_sub_timestamp', String(now));
    }
    const plan = localStorage.getItem('hs_sub_plan') || '';
    const totalDays = DatabaseService.getPlanDurationDays(plan);
    const expiryTime = subTimestamp + (totalDays * 24 * 60 * 60 * 1000);
    const msLeft = expiryTime - now;
    const daysLeft = Math.max(0, Math.ceil(msLeft / (1000 * 60 * 60 * 24)));
    const daysElapsed = Math.min(totalDays, Math.max(0, Math.floor((now - subTimestamp) / (1000 * 60 * 60 * 24))));
    const pct = totalDays > 0 ? Math.round((daysLeft / totalDays) * 100) : 0;
    const fmt = { day: 'numeric', month: 'short', year: 'numeric' };
    return {
      plan,
      totalDays,
      daysLeft,
      daysElapsed,
      pct,
      subTimestamp,
      expiryTime,
      startDateStr: new Date(subTimestamp).toLocaleDateString('en-IN', fmt),
      endDateStr: new Date(expiryTime).toLocaleDateString('en-IN', fmt)
    };
  }

  static getDaysRemaining() {
    if (localStorage.getItem('hs_subscribed') !== 'true') return 0;
    return DatabaseService.getValidityWindow().daysLeft;
  }

  static isSubscribed() {
    if (localStorage.getItem('hs_subscribed') !== 'true') return false;
    const v = DatabaseService.getValidityWindow();
    if (Date.now() >= v.expiryTime) {
      console.warn("⚠️ Subscription has expired. Automatically downgraded to Free Explorer group.");
      localStorage.removeItem('hs_subscribed');
      localStorage.setItem('hs_sub_expired', 'true');
      return false;
    }
    return true;
  }

    static async verifySubscriptionIntegrity() {
    const isSub = localStorage.getItem('hs_subscribed') === 'true';
    const orderId = localStorage.getItem('hs_order_id') || localStorage.getItem('hs_pending_order_id') || '';
    const email = localStorage.getItem('hs_user_email') || '';
    const name = localStorage.getItem('hs_user_name') || '';

    // If user is not marked as subscribed and no user info, skip
    if (!isSub && !orderId && !email && !name) return;

    try {
      const res = await fetch('/api/sync-user-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name, orderId })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.isSubscribed) {
          localStorage.setItem('hs_subscribed', 'true');
          localStorage.setItem('hs_subscription_active', 'true');
          if (data.plan) localStorage.setItem('hs_sub_plan', data.plan);
          if (data.durationDays) localStorage.setItem('hs_sub_duration_days', String(data.durationDays));
          if (data.orderId) localStorage.setItem('hs_order_id', data.orderId);
          // Always sync authoritative server payment start timestamp without resetting to Date.now()
          if (data.subTimestamp) {
            localStorage.setItem('hs_sub_timestamp', String(data.subTimestamp));
            localStorage.setItem('hs_sub_date', new Date(data.subTimestamp).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }));
          }
          localStorage.removeItem('hs_sub_expired');
          if (window.appInstance) {
            window.appInstance.isSubscribed = true;
            if (typeof window.appInstance.renderHeaderProfile === 'function') window.appInstance.renderHeaderProfile();
            if (typeof window.appInstance.setupSubscriptionUI === 'function') window.appInstance.setupSubscriptionUI();
          }
        }
      }
    } catch (e) {
      // Offline fallback: do not purge locally if offline
    }
  }

  static async setSubscribed(status, name = "Anonymous Member", paymentMethod = "Mock Card/UPI") {
    localStorage.setItem('hs_subscribed', String(status));
    if (status && !localStorage.getItem('hs_sub_timestamp')) {
      localStorage.setItem('hs_sub_timestamp', String(Date.now()));
      localStorage.setItem('hs_sub_date', new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }));
    }
    if (status) {
      try {
        await fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, paymentMethod })
        });
      } catch (err) {
        console.error("Failed to post subscription record to backend database", err);
      }
    }
  }

  static getUserScores() {
    try {
      const val = localStorage.getItem('hs_scores');
      return val ? JSON.parse(val) : { trivia: 0, chronology: 0, memory: 0 };
    } catch (err) {
      console.warn("Failed to parse hs_scores, resetting scores", err);
      return { trivia: 0, chronology: 0, memory: 0 };
    }
  }

  static saveUserScore(gameType, score) {
    const scores = this.getUserScores();
    if (score > scores[gameType]) {
      scores[gameType] = score;
      localStorage.setItem('hs_scores', JSON.stringify(scores));
      return true;
    }
    return false;
  }
}

// ==========================================
// PURE WEB AUDIO SYNTHESIZER SOUND ENGINE
// ==========================================
export class SoundEffects {
  static init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (err) {
      console.warn("AudioContext initialization blocked/not supported by browser:", err);
      this.ctx = null;
    }
  }

  static playCoin() {
    try {
      this.init();
      if (!this.ctx || this.ctx.state === 'suspended') return;
      const now = this.ctx.currentTime;
      
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(587.33, now);
      gain1.gain.setValueAtTime(0.08, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc1.connect(gain1);
      gain1.connect(this.ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.35);

      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880, now + 0.08);
      gain2.gain.setValueAtTime(0.08, now + 0.08);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);
      osc2.start(now + 0.08);
      osc2.stop(now + 0.4);
    } catch (err) {
      console.warn("Sound playCoin error:", err);
    }
  }

  static playSuccess() {
    try {
      this.init();
      if (!this.ctx || this.ctx.state === 'suspended') return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.08, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.3);
      });
    } catch (err) {
      console.warn("Sound playSuccess error:", err);
    }
  }

  static playFailure() {
    try {
      this.init();
      if (!this.ctx || this.ctx.state === 'suspended') return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.linearRampToValueAtTime(70, now + 0.35);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.35);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    } catch (err) {
      console.warn("Sound playFailure error:", err);
    }
  }

  static playClick() {
    try {
      this.init();
      if (!this.ctx || this.ctx.state === 'suspended') return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(700, now);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    } catch (err) {
      console.warn("Sound playClick error:", err);
    }
  }

  static playTempleBell() {
    try {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      const now = this.ctx.currentTime;
      // Rich bronze ghanta (temple bell) inharmonic partials
      const partials = [
        { freq: 293.66, amp: 0.16, dur: 2.3 },
        { freq: 587.33, amp: 0.12, dur: 1.9 },
        { freq: 880.0, amp: 0.08, dur: 1.5 },
        { freq: 1265.0, amp: 0.06, dur: 1.1 },
        { freq: 1760.0, amp: 0.04, dur: 0.75 }
      ];
      partials.forEach((p) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(p.freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(p.amp, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + p.dur + 0.05);
      });
    } catch (err) {
      console.warn("Sound playTempleBell error:", err);
    }
  }
}
window.SoundEffects = SoundEffects;

// ── Global Live Payment Synchronizer & Instant Bank Recovery ──
window.syncUserPayment = async function(showToast = true) {
  try {
    const name = localStorage.getItem('hs_user_name') || (window.appInstance ? window.appInstance.currentProfile : '') || '';
    const email = localStorage.getItem('hs_user_email') || '';
    const orderId = localStorage.getItem('hs_order_id') || localStorage.getItem('hs_pending_order_id') || '';

    if (showToast && typeof window.showAuthToast === 'function') {
      window.showAuthToast('Connecting to Bank & Cashfree to verify your payment...', '⚡ Syncing Payment', '🔄');
    }

    const res = await fetch('/api/sync-user-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, orderId })
    });

    if (res.ok) {
      const data = await res.json();
      if (data && data.isSubscribed) {
        const plan = data.plan || '7-Day Pass (₹29)';
        const durationDays = data.durationDays || DatabaseService.getPlanDurationDays(plan);
        const subTimestamp = data.subTimestamp || parseInt(localStorage.getItem('hs_sub_timestamp') || String(Date.now()), 10);
        const days = typeof data.daysLeft === 'number' ? data.daysLeft : Math.max(0, Math.ceil((subTimestamp + durationDays * 86400000 - Date.now()) / 86400000));
        const verifiedOrderId = data.orderId || ('order_' + subTimestamp);

        localStorage.setItem('hs_subscribed', 'true');
        localStorage.setItem('hs_subscription_active', 'true');
        localStorage.setItem('hs_sub_plan', plan);
        localStorage.setItem('hs_sub_duration_days', String(durationDays));
        localStorage.setItem('hs_order_id', verifiedOrderId);
        localStorage.setItem('hs_sub_timestamp', String(subTimestamp));
        localStorage.setItem('hs_sub_date', new Date(subTimestamp).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }));
        localStorage.removeItem('hs_sub_expired');

        if (window.appInstance) {
          window.appInstance.isSubscribed = true;
          if (typeof window.appInstance.renderHeaderProfile === 'function') window.appInstance.renderHeaderProfile();
          if (typeof window.appInstance.renderSpotlight === 'function') window.appInstance.renderSpotlight();
          if (typeof window.appInstance.renderContentRows === 'function') window.appInstance.renderContentRows();
          if (typeof window.appInstance.setupSubscriptionUI === 'function') window.appInstance.setupSubscriptionUI();
          if (typeof window.appInstance.setupProfileSelector === 'function') window.appInstance.setupProfileSelector();
        }

        if (typeof window.updateHeaderAuthState === 'function') {
          window.updateHeaderAuthState();
        }

        if (showToast && typeof window.showAuthToast === 'function') {
          window.showAuthToast(`🎉 Payment Verified! Your ${plan} (${days} Days Left) is fully active!`, 'Pass Activated', '👑');
        }
        return true;
      } else if (showToast && typeof window.showAuthToast === 'function') {
        window.showAuthToast('No completed payment found for this profile yet. Upgrade anytime.', 'Payment Sync', 'ℹ️');
      }
    }
  } catch(e) {
    console.warn('syncUserPayment error:', e);
  }
  return false;
};



// ============================================================================
// 🪕 SACRED 432Hz HARMONIC DRONE SYNTHESIZER (WEB AUDIO API)
// ============================================================================
class VedicAudioDrone {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.oscillators = [];
    this.gainNode = null;
  }

  start() {
    if (this.isPlaying) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }

      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.setValueAtTime(0.001, this.ctx.currentTime);
      this.gainNode.gain.exponentialRampToValueAtTime(0.08, this.ctx.currentTime + 1.5);
      this.gainNode.connect(this.ctx.destination);

      // Sacred 432Hz Tanpura Harmonics (108Hz, 216Hz, 324Hz, 432Hz)
      const freqs = [108, 216, 324, 432];
      this.oscillators = freqs.map((f, i) => {
        const osc = this.ctx.createOscillator();
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, this.ctx.currentTime);
        osc.detune.setValueAtTime((i - 1.5) * 3, this.ctx.currentTime);

        const subGain = this.ctx.createGain();
        subGain.gain.setValueAtTime(0.25 / (i + 1), this.ctx.currentTime);
        osc.connect(subGain);
        subGain.connect(this.gainNode);
        osc.start();
        return osc;
      });

      this.isPlaying = true;
    } catch (e) {
      console.warn('WebAudio drone init error:', e);
    }
  }

  stop() {
    if (!this.isPlaying) return;
    try {
      if (this.gainNode && this.ctx) {
        this.gainNode.gain.setValueAtTime(this.gainNode.gain.value, this.ctx.currentTime);
        this.gainNode.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.8);
      }
      setTimeout(() => {
        this.oscillators.forEach(osc => { try { osc.stop(); osc.disconnect(); } catch(e){} });
        this.oscillators = [];
        if (this.ctx && this.ctx.state !== 'closed') {
          this.ctx.close();
        }
        this.ctx = null;
        this.isPlaying = false;
      }, 800);
    } catch (e) {
      this.isPlaying = false;
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }
}

// ============================================================================
// 🎙️ SACRED VOICE STORYTELLER & CHAPTER NARRATOR (SPEECH SYNTHESIS API)
// ============================================================================
class VedicVoiceNarrator {
  constructor() {
    this.synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
    this.utterance = null;
    this.isPlaying = false;
    this.isPaused = false;
    this.currentChapterIdx = 0;
    this.chapters = [];
    this.onStateChange = null;
    this.rate = 0.95; // Calm, meditative pace
    this.pitch = 0.95;
  }

  loadChapters(chapters) {
    this.stop();
    this.chapters = chapters || [];
    this.currentChapterIdx = 0;
  }

  playChapter(idx = 0) {
    if (!this.synth) return;
    if (idx < 0 || idx >= this.chapters.length) idx = 0;
    this.stop();
    this.currentChapterIdx = idx;

    const ch = this.chapters[idx];
    if (!ch) return;

    const cleanTitle = (ch.title || '').replace(/^Chapters+[0-9IVXLCDM]+:s*/i, '');
    const textToSpeak = `${cleanTitle}. ${ch.text || ''}`;
    this.utterance = new SpeechSynthesisUtterance(textToSpeak);
    this.utterance.rate = this.rate;
    this.utterance.pitch = this.pitch;

    const voices = this.synth.getVoices();
    const preferredVoice = voices.find(v => (v.lang && (v.lang.includes('en-IN') || v.lang.includes('hi-IN')))) ||
                           voices.find(v => (v.name && (v.name.includes('India') || v.name.includes('Rishi')))) ||
                           voices.find(v => (v.lang && (v.lang.includes('en-GB') || v.lang.includes('en-US'))));
    if (preferredVoice) this.utterance.voice = preferredVoice;

    this.utterance.onstart = () => {
      this.isPlaying = true;
      this.isPaused = false;
      if (this.onStateChange) this.onStateChange('playing', this.currentChapterIdx);
    };

    this.utterance.onend = () => {
      this.isPlaying = false;
      this.isPaused = false;
      if (this.onStateChange) this.onStateChange('ended', this.currentChapterIdx);
      if (this.currentChapterIdx + 1 < this.chapters.length) {
        setTimeout(() => this.playChapter(this.currentChapterIdx + 1), 700);
      }
    };

    this.utterance.onerror = (e) => {
      if (e.error !== 'interrupted' && e.error !== 'canceled') {
        console.warn('SpeechSynthesis error:', e);
      }
      this.isPlaying = false;
      this.isPaused = false;
      if (this.onStateChange) this.onStateChange('stopped', this.currentChapterIdx);
    };

    this.synth.speak(this.utterance);
  }

  pause() {
    if (this.synth && this.isPlaying && !this.isPaused) {
      this.synth.pause();
      this.isPaused = true;
      if (this.onStateChange) this.onStateChange('paused', this.currentChapterIdx);
    }
  }

  resume() {
    if (this.synth && this.isPaused) {
      this.synth.resume();
      this.isPaused = false;
      if (this.onStateChange) this.onStateChange('playing', this.currentChapterIdx);
    } else {
      this.playChapter(this.currentChapterIdx);
    }
  }

  togglePlay() {
    if (this.isPlaying && !this.isPaused) {
      this.pause();
    } else if (this.isPaused) {
      this.resume();
    } else {
      this.playChapter(this.currentChapterIdx);
    }
  }

  stop() {
    if (this.synth) {
      try { this.synth.cancel(); } catch(e){}
    }
    this.isPlaying = false;
    this.isPaused = false;
    if (this.onStateChange) this.onStateChange('stopped', this.currentChapterIdx);
  }

  setRate(r) {
    this.rate = Math.max(0.7, Math.min(1.5, r));
    if (this.isPlaying && !this.isPaused) {
      this.playChapter(this.currentChapterIdx);
    }
  }
}

class AppController {
  constructor() {
        window.appInstance = this; // global reference for script tags
    window.openPaymentModal = (plan = 'trial') => this.openPaymentModal(plan);
    window.switchPillarHub = (pillar) => this.switchPillarHub(pillar);
    this.audioDrone = new VedicAudioDrone();
    this.voiceNarrator = new VedicVoiceNarrator();
    window.sanatanaDrone = this.audioDrone;
    window.sanatanaNarrator = this.voiceNarrator;
    window.openQuickPreviewModal = (itemOrId) => this.openQuickPreviewModal(itemOrId);
    window.playContent = (itemOrId, isAudio) => this.playContent(itemOrId, isAudio);
    window.closeQuickPreviewModal = () => this.closeQuickPreviewModal();
    window.closeMediaModal = () => this.closeMediaModal();
    window.closeGranthReader = () => this.closeGranthReader();
    window.openGranthReader = (granth) => this.openGranthReader(granth);
    this.isSubscribed = DatabaseService.isSubscribed();
    DatabaseService.verifySubscriptionIntegrity();
    this.userScores = DatabaseService.getUserScores();
    
    const safeParse = (key, fallback) => {
      try {
        const val = localStorage.getItem(key);
        return val ? JSON.parse(val) : fallback;
      } catch (err) {
        console.warn(`Error parsing localStorage key "${key}":`, err);
        return fallback;
      }
    };

    this.gyanCoins = parseInt(localStorage.getItem('hs_gyan_coins')) || 0;
    this.unlockedRewards = safeParse('hs_unlocked_rewards', []);
    
    // Players
    this.activeAudio = null;
    this.audioProgressInterval = null;
    
    // OTT premium stats
    this.watchlist = safeParse('hs_watchlist', []);
    this.progress = safeParse('hs_progress', {});
    this.currentProfile = localStorage.getItem('hs_profile') || null;
    this.currentProfileAvatar = localStorage.getItem('hs_avatar') || '📜';
    this.audioRateMultiplier = parseFloat(localStorage.getItem('hs_audio_rate') || '1.0');
    this.isStandardRowsRendered = false;
    
    // Synchronously initialize contentData so all sliders, spotlight, and rows render INSTANTLY (0ms latency)
    try {
      this.contentData = DatabaseService.normalizeData(heritageData || (typeof window !== "undefined" ? window.COURSES_DATA : null));
    } catch (e) {
      this.contentData = null;
    }
    this.selectedAyurvedaCategory = 'all';
    this.ayurvedaSearchQuery = '';
    this.pranayamaInterval = null;
    this.pranayamaSeconds = 0;
    
    this.init();
  }

  async init() {
    // Instant First Paint: Ensure contentData is ready immediately from memory (0ms latency)
    if (!this.contentData || !this.contentData.content || !this.contentData.content.length) {
      this.contentData = DatabaseService.normalizeData(heritageData || (typeof window !== "undefined" ? window.COURSES_DATA : null));
    }

    const safeInit = (name, fn) => {
      try {
        if (typeof fn === 'function') {
          fn.call(this);
        } else if (typeof this[name] === 'function') {
          this[name]();
        }
      } catch (e) {
        console.error(`Error during ${name} initialization:`, e);
      }
    };

    // Phase 1: Immediate above-the-fold interactive UI (Zero blocking)
    safeInit("renderHeader", this.renderHeader);
    safeInit("initRamShalakaAndDiya", this.initRamShalakaAndDiya);
    safeInit("renderSpotlight", this.renderSpotlight);
    safeInit("setupSearch", this.setupSearch);
    safeInit("setupPersonaFilters", this.setupPersonaFilters);
    safeInit("initAgeProfileExperience", this.initAgeProfileExperience);
    safeInit("setupProfileSelector", this.setupProfileSelector);
    safeInit("checkPaymentStatus", this.checkPaymentStatus);
    safeInit("setupSubscriptionUI", this.setupSubscriptionUI);
    safeInit("initGuidedSadhanaHub", this.initGuidedSadhanaHub);
    safeInit("initPWA", this.initPWA);

    // Phase 2: Yield frame before rendering heavy below-the-fold carousels & studios
    setTimeout(() => {
      safeInit("renderContentRows", this.renderContentRows);
      safeInit("initDivyaDarshana", this.initDivyaDarshana);
      safeInit("initVirtualDarshana", this.initVirtualDarshana);
      safeInit("initGitaCompass", this.initGitaCompass);
      safeInit("initDoshaAnalyzer", this.initDoshaAnalyzer);
      safeInit("initRagaTherapy", this.initRagaTherapy);
      safeInit("initMudraStudio", this.initMudraStudio);
      safeInit("initDailyGurukulaEngine", this.initDailyGurukulaEngine);
      safeInit("initKidsModeToggle", this.initKidsModeToggle);
    }, 50);

    // Phase 3: Yield again before games, maps, 3D shelves & background sync
    setTimeout(() => {
      safeInit("initMapExplorer", this.initMapExplorer);
      safeInit("initGrandGranthalaya", this.initGrandGranthalaya);
      safeInit("setupGameToggles", this.setupGameToggles);
      safeInit("renderScoresDashboard", this.renderScoresDashboard);
      safeInit("bindRewardsShop", this.bindRewardsShop);
      safeInit("setupAmbientMusic", this.setupAmbientMusic);
      safeInit("initVedicMathCalculator", this.initVedicMathCalculator);
      safeInit("initGurukulaKits", this.initGurukulaKits);
      safeInit("initMysteryVault", this.initMysteryVault);
      safeInit("initAskRishiAI", this.initAskRishiAI);
      safeInit("initArchetypeCertificate", this.initArchetypeCertificate);
      safeInit("initViralReferral", this.initViralReferral);
      safeInit("initDynamicSEO", this.initDynamicSEO);
      if (typeof window.syncUserPayment === 'function') window.syncUserPayment(false);
    }, 180);
    
    // Listen to hash changes for catalog navigation explorer
    try {
      window.addEventListener('hashchange', () => this.handleHashChange());
      // Initial check on load
      this.handleHashChange();
    } catch (e) {
      console.error("Error in hash routing initialization:", e);
    }

    try {
      this.setupEyeMovements();
    } catch (e) {
      console.error("Error in eye movement initialization:", e);
    }

    // ── Mobile hamburger menu & drawer ──
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileNavMenu = document.getElementById('mobile-nav-menu');
    if (mobileMenuBtn && mobileNavMenu) {
      mobileMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = !mobileNavMenu.classList.contains('hidden');
        mobileNavMenu.classList.toggle('hidden', isOpen);
        mobileMenuBtn.classList.toggle('open', !isOpen);
      });
      // Close on any button or link click inside drawer
      mobileNavMenu.querySelectorAll('.mobile-nav-link, button').forEach(el => {
        el.addEventListener('click', () => {
          mobileNavMenu.classList.add('hidden');
          mobileMenuBtn.classList.remove('open');
        });
      });
      // Close when clicking outside
      document.addEventListener('click', (e) => {
        if (!mobileNavMenu.classList.contains('hidden') && !mobileNavMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
          mobileNavMenu.classList.add('hidden');
          mobileMenuBtn.classList.remove('open');
        }
      });
    }

    // ── Floating Back-to-Top Button ──
    const backToTopBtn = document.getElementById('back-to-top-btn');
    if (backToTopBtn) {
      window.addEventListener('scroll', () => {
        if (window.scrollY > 320) {
          backToTopBtn.classList.add('visible');
        } else {
          backToTopBtn.classList.remove('visible');
        }
      }, { passive: true });

      backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // ── Mobile Bottom Quick-Dock Active Route Highlighting ──
    const updateMobileDockActive = () => {
      const currentHash = window.location.hash || '#library';
      const dockBtns = document.querySelectorAll('.mobile-bottom-dock .mobile-dock-btn');
      dockBtns.forEach(btn => {
        const href = btn.getAttribute('href');
        if (href && href === currentHash) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });
    };
    window.addEventListener('hashchange', updateMobileDockActive);
    updateMobileDockActive();

    // Scroll event for header background shift (optimized with rAF and passive listener)
    const header = document.querySelector('header');
    if (header) {
      let scrollTicking = false;
      window.addEventListener('scroll', () => {
        if (!scrollTicking) {
          window.requestAnimationFrame(() => {
            if (window.scrollY > 40) {
              header.style.background = '#07090f';
              header.style.borderBottomColor = 'rgba(212, 175, 55, 0.4)';
              header.style.boxShadow = '0 8px 32px rgba(0,0,0,0.8)';
            } else {
              header.style.background = '#07090f';
              header.style.borderBottomColor = 'rgba(212, 175, 55, 0.25)';
              header.style.boxShadow = 'none';
            }
            scrollTicking = false;
          });
          scrollTicking = true;
        }
      }, { passive: true });
    }
    
    // Bind click sound effects (wrapped safely)
    document.addEventListener('click', (e) => {
      try {
        if (e.target.closest('button, a, .content-card, .map-pin')) {
          SoundEffects.playClick();
        }
      } catch (err) {
        console.warn("Global click sound handler exception:", err);
      }
    });
    
    // Bind subscription buttons
    document.querySelectorAll('.trigger-checkout').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.openPaymentModal('trial');
      });
    });
  }

  // ── 🎬 MASTER HEADER RENDERING & AUTH STATE SYNC ──
  renderHeader() {
    if (typeof this.renderHeaderProfile === 'function') {
      this.renderHeaderProfile();
    } else if (typeof window.updateHeaderAuthState === 'function') {
      window.updateHeaderAuthState();
    }
  }

  // ── 🌟 CINEMATIC HERO SPOTLIGHT BANNER ──
    // ── 🌟 CINEMATIC HERO SPOTLIGHT MULTI-ITEM CAROUSEL SLIDER ──
  renderSpotlight() {
    const spotlight = document.getElementById('hero-spotlight');
    if (!spotlight || !this.contentData) return;

    if (this._spotlightInterval) {
      clearInterval(this._spotlightInterval);
      this._spotlightInterval = null;
    }

    const all = this.contentData.content || [];
    if (!all.length) return;

    const preferredIds = [
      'free_kukke_subrahmanya_naga',
      'free_veerabhadra_birth_shiva',
      'free_krishna_breaks_ego_garuda_sudarshana',
      'free_krishna_kamsa_divine_power',
      'free_abhimanyu_chakravyuha_defeat',
      'free_hanuman_bheema_kadali_vana',
      'free_shiva_sharabha_narasimha',
      'free_hanuman_saturday_blessings',
      'free_krishna_ranchor_war_wisdom',
      'course_mudra_sleep_clarity',
      'hampi'
    ];

    let featuredList = preferredIds.map(id => all.find(x => x.id === id)).filter(Boolean);
    if (featuredList.length < 4) {
      featuredList = all.slice(0, 6);
    }

    this.spotlightIndex = this.spotlightIndex || 0;
    if (this.spotlightIndex >= featuredList.length) this.spotlightIndex = 0;

    spotlight.innerHTML = `
      <div id="spotlight-carousel-wrapper" class="relative w-full flex items-end justify-start overflow-hidden bg-[#07090f] select-none group/slider">
        
        <!-- Slides Track -->
        <div id="spotlight-slides-track" class="absolute inset-0 w-full h-full">
          ${featuredList.map((item, idx) => {
            const isLocked = item.isPremium && !this.isSubscribed;
            const isOnWatchlist = this.watchlist.includes(item.id);
            const isAudio = !item.videoUrl && (item.category === 'Audiobooks & Legends' || item.category === 'Ebook & Audio Series');
            const isActive = idx === this.spotlightIndex;
            const matchScore = 98 - (idx % 4);

            return `
              <div class="spotlight-slide absolute inset-0 w-full h-full transition-all duration-700 ease-out ${isActive ? 'opacity-100 z-10 scale-100' : 'opacity-0 z-0 pointer-events-none scale-[1.03]'}" data-slide-idx="${idx}">
                
                <!-- Cinema Backdrop Image -->
                <img src="${item.imageUrl || '/images/hampi.jpg'}" ${idx === 0 ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"'} class="spotlight-hero-img absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.82] contrast-[1.06]" alt="${item.title}">
                
                <!-- Pro Cinema Edge Vignettes (Ultra-clear legibility on both mobile & desktop) -->
                <div class="absolute inset-0 bg-gradient-to-t from-[#07080c] via-[#07080c]/60 to-transparent pointer-events-none"></div>
                <div class="absolute inset-0 bg-gradient-to-r from-[#07080c]/95 via-[#07080c]/55 to-transparent max-w-4xl pointer-events-none"></div>
                <div class="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/55 to-transparent pointer-events-none"></div>

                <!-- Top-Right Dual-Action Floating Kundali Hook (Desktop XL+) -->
                <div class="hidden xl:flex absolute top-5 right-8 z-30 max-w-xs pointer-events-auto">
                  <a href="kundali-remedy.html" class="p-3 rounded-2xl bg-[#0c0e18]/90 border border-purple-500/50 hover:border-amber-400 shadow-2xl flex items-center gap-3 transition-all hover:scale-105 group">
                    <div class="w-9 h-9 rounded-xl bg-purple-600/20 border border-purple-400 flex items-center justify-center text-lg flex-shrink-0">
                      🔮
                    </div>
                    <div class="min-w-0">
                      <span class="text-[9px] font-mono font-bold text-amber-300 uppercase tracking-widest block">Facing Life Delays?</span>
                      <h4 class="text-xs font-bold text-white group-hover:text-amber-300 transition-colors leading-tight">Janam Kundali &amp; Graha Remedy</h4>
                      <div class="flex items-center gap-1.5 mt-0.5">
                        <span class="text-[9px] font-mono text-emerald-400 font-bold">₹21 Shubh Dakshina</span>
                        <span class="text-[10px] text-amber-400">➔</span>
                      </div>
                    </div>
                  </a>
                </div>

                <!-- Pro Billboard Content Block (Clean mobile margins, zero overlap with arrows) -->
                <div class="absolute bottom-7 sm:bottom-9 left-4 right-4 sm:left-12 sm:right-auto md:left-16 z-20 sm:max-w-2xl space-y-2 sm:space-y-3 font-sans">
                  
                  <!-- Billboard Badges -->
                  <div class="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gradient-to-r from-red-600 to-amber-500 text-white text-[9.5px] sm:text-[10px] font-mono font-black uppercase tracking-wider shadow">
                      🔥 #${idx + 1} FEATURED
                    </span>
                    <span class="text-[11px] sm:text-xs font-bold text-emerald-400 font-mono">${matchScore}% Match</span>
                    <span class="text-[10px] sm:text-[11px] font-mono text-white/80 bg-black/60 px-2 py-0.5 rounded border border-white/20">4K HD</span>
                    <span class="hidden sm:inline text-[11px] font-mono text-amber-200 bg-black/60 px-2 py-0.5 rounded border border-gold/30">${item.duration || '30m'} &bull; ${item.isPremium && !this.isSubscribed ? 'Ep 1 Free' : 'All Ages'}</span>
                    <span class="hidden md:inline text-[11px] font-mono text-white/75 bg-black/60 px-2 py-0.5 rounded border border-white/15">👥 18.4k Watching</span>
                  </div>

                  <!-- Billboard Title -->
                  <h1 class="text-lg xs:text-xl sm:text-3xl md:text-4xl lg:text-5xl font-black font-serif text-white leading-tight drop-shadow-2xl line-clamp-2">
                    ${item.title}
                  </h1>

                  <!-- Synopsis -->
                  <p class="text-[11px] sm:text-sm text-white/80 leading-snug sm:leading-relaxed font-sans line-clamp-2 max-w-xl drop-shadow">
                    ${item.description || item.tagline || 'Experience timeless Indian wisdom, profound sacred chronicles, and transformative spiritual insight.'}
                  </p>

                  <!-- Pro CTA Action Row -->
                  <div class="flex items-center gap-1.5 sm:gap-2.5 pt-1 flex-wrap">
                    <button class="spotlight-slide-play-btn netflix-billboard-btn-play" data-id="${item.id}" title="Stream Now">
                      <span>▶</span>
                      <span>${isLocked ? 'Unlock' : 'Watch'}</span>
                    </button>

                    ${!this.isSubscribed ? `
                      <button class="spotlight-slide-vip-btn px-3 sm:px-4 py-2 sm:py-2.5 rounded-full bg-gradient-to-r from-gold via-amber-400 to-yellow-500 hover:opacity-95 text-black font-black text-[11px] sm:text-xs uppercase tracking-wider flex items-center gap-1 shadow-xl shadow-gold/25 hover:scale-105 active:scale-95 transition-all cursor-pointer" onclick="window.openPaymentModal ? window.openPaymentModal('trial') : (window.appInstance && window.appInstance.openPaymentModal('trial'))" title="Get Sanatana360 7-Day All-Access Pass for ₹29">
                        <span>⚡</span>
                        <span>Pass ₹29</span>
                      </button>
                    ` : ''}

                    <button class="spotlight-slide-preview-btn netflix-billboard-btn-info" data-id="${item.id}" title="Episodes & Synopsis">
                      <span>ℹ</span>
                      <span class="hidden xs:inline">Details</span>
                    </button>

                    <button type="button" onclick="document.getElementById('ram-shalaka-sanctum')?.scrollIntoView({ behavior: 'smooth', block: 'start' })" class="hidden sm:inline-flex px-3.5 py-2.5 rounded-full bg-[#19120a]/90 hover:bg-amber-500/20 border border-amber-400/70 text-amber-200 font-bold text-xs items-center gap-1.5 shadow-lg hover:scale-105 transition-all cursor-pointer" title="Tap a Sacred Letter in Sri Ram Shalaka Prashnavali (Free)">
                      <span>🙏</span>
                      <span>Ram Shalaka</span>
                    </button>

                    <button class="spotlight-slide-watchlist-btn w-8 h-8 sm:w-10 sm:h-10 rounded-full border border-white/40 hover:border-white bg-black/50 text-white flex items-center justify-center text-sm sm:text-lg hover:scale-110 transition-all cursor-pointer" data-id="${item.id}" title="${isOnWatchlist ? 'Remove from My List' : 'Add to My List'}">
                      ${isOnWatchlist ? '✓' : '＋'}
                    </button>
                  </div>

                </div>

                <!-- Bottom-Right Sound & Maturity Rating (Desktop) -->
                <div class="hidden sm:flex absolute right-0 bottom-14 z-30 items-center">
                  <button id="billboard-audio-toggle-btn" class="w-9 h-9 rounded-full border border-white/30 bg-black/55 hover:bg-black/85 text-white flex items-center justify-center text-sm mr-3 transition-all cursor-pointer" title="Toggle 432Hz Ambient Audio">
                    <span id="billboard-audio-icon">🔇</span>
                  </button>
                  <div class="netflix-maturity-tag">
                    U/A 7+
                  </div>
                </div>

              </div>
            `;
          }).join('')}
        </div>

        <!-- Desktop Hover Navigation Arrows (Hidden cleanly on mobile where swipe + bottom pill work cleanly) -->
        <button id="spotlight-prev-btn" class="hidden sm:flex absolute left-3 top-[44%] -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-black/45 hover:bg-gold hover:text-black text-white/90 items-center justify-center text-lg font-bold transition-all border border-white/20 hover:border-gold opacity-75 group-hover/slider:opacity-100 cursor-pointer backdrop-blur-md shadow-xl" title="Previous Slide">
          ❮
        </button>

        <button id="spotlight-next-btn" class="hidden sm:flex absolute right-3 top-[44%] -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-black/45 hover:bg-gold hover:text-black text-white/90 items-center justify-center text-lg font-bold transition-all border border-white/20 hover:border-gold opacity-75 group-hover/slider:opacity-100 cursor-pointer backdrop-blur-md shadow-xl" title="Next Slide">
          ❯
        </button>

        <!-- Pro Bottom-Right Compact Slide Counter + Indicator Pills (Both Mobile & Desktop) -->
        <div class="absolute bottom-2.5 right-3 sm:bottom-4 sm:right-6 z-30 flex items-center gap-2 bg-black/60 border border-white/15 px-2.5 py-1 rounded-full backdrop-blur-md">
          <button type="button" id="spotlight-mob-prev" class="sm:hidden text-white/80 hover:text-gold text-xs font-bold px-1 cursor-pointer" aria-label="Previous Slide">‹</button>
          <div class="flex items-center gap-1">
            ${featuredList.map((_, idx) => `
              <button class="spotlight-indicator-bar h-1.5 transition-all duration-300 rounded-full cursor-pointer ${idx === this.spotlightIndex ? 'w-5 bg-gold' : 'w-1.5 bg-white/35 hover:bg-white/70'}" data-slide-idx="${idx}" title="Slide ${idx + 1}"></button>
            `).join('')}
          </div>
          <span id="spotlight-slide-counter" class="hidden sm:inline text-[9.5px] font-mono font-bold text-gold/90 pl-1">${this.spotlightIndex + 1}/${featuredList.length}</span>
          <button type="button" id="spotlight-mob-next" class="sm:hidden text-white/80 hover:text-gold text-xs font-bold px-1 cursor-pointer" aria-label="Next Slide">›</button>
        </div>

        <!-- Pro Cinema Auto-Advance Progress Line -->
        <div class="absolute bottom-0 inset-x-0 h-[2px] bg-white/10 z-30 pointer-events-none">
          <div id="spotlight-progress-bar" class="spotlight-progress-fill h-full w-full bg-gradient-to-r from-amber-400 via-gold to-orange-500"></div>
        </div>

      </div>
    `;

    const goToSlide = (newIdx) => {
      const slides = spotlight.querySelectorAll('.spotlight-slide');
      const bars = spotlight.querySelectorAll('.spotlight-indicator-bar');
      const counterEl = spotlight.querySelector('#spotlight-slide-counter');
      const progressBar = spotlight.querySelector('#spotlight-progress-bar');
      if (!slides.length) return;

      this.spotlightIndex = (newIdx + featuredList.length) % featuredList.length;

      slides.forEach((s, i) => {
        if (i === this.spotlightIndex) {
          s.classList.remove('opacity-0', 'pointer-events-none', 'scale-[1.03]');
          s.classList.add('opacity-100', 'z-10', 'scale-100');
        } else {
          s.classList.remove('opacity-100', 'z-10', 'scale-100');
          s.classList.add('opacity-0', 'pointer-events-none', 'scale-[1.03]');
        }
      });

      bars.forEach((b, i) => {
        b.className = i === this.spotlightIndex
          ? 'spotlight-indicator-bar h-1.5 transition-all duration-300 rounded-full cursor-pointer w-5 bg-gold'
          : 'spotlight-indicator-bar h-1.5 transition-all duration-300 rounded-full cursor-pointer w-1.5 bg-white/35 hover:bg-white/70';
      });

      if (counterEl) counterEl.textContent = `${this.spotlightIndex + 1}/${featuredList.length}`;
      if (progressBar) {
        progressBar.classList.remove('spotlight-progress-fill');
        void progressBar.offsetWidth;
        progressBar.classList.add('spotlight-progress-fill');
      }
    };

    spotlight.querySelector('#spotlight-prev-btn')?.addEventListener('click', () => {
      goToSlide(this.spotlightIndex - 1);
      resetAutoSlide();
    });
    spotlight.querySelector('#spotlight-next-btn')?.addEventListener('click', () => {
      goToSlide(this.spotlightIndex + 1);
      resetAutoSlide();
    });
    spotlight.querySelector('#spotlight-mob-prev')?.addEventListener('click', () => {
      goToSlide(this.spotlightIndex - 1);
      resetAutoSlide();
    });
    spotlight.querySelector('#spotlight-mob-next')?.addEventListener('click', () => {
      goToSlide(this.spotlightIndex + 1);
      resetAutoSlide();
    });

    // Native Mobile Touch-Swipe Gesture Support on Hero Slider
    const sliderWrap = spotlight.querySelector('#spotlight-carousel-wrapper');
    if (sliderWrap) {
      let touchStartX = 0;
      sliderWrap.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches?.[0]?.screenX || 0;
      }, { passive: true });
      sliderWrap.addEventListener('touchend', (e) => {
        const touchEndX = e.changedTouches?.[0]?.screenX || 0;
        const deltaX = touchEndX - touchStartX;
        if (Math.abs(deltaX) > 45) {
          goToSlide(deltaX < 0 ? this.spotlightIndex + 1 : this.spotlightIndex - 1);
          resetAutoSlide();
        }
      }, { passive: true });
    }

    spotlight.querySelectorAll('.spotlight-indicator-bar').forEach(bar => {
      bar.addEventListener('click', () => {
        const sIdx = parseInt(bar.getAttribute('data-slide-idx') || '0', 10);
        goToSlide(sIdx);
        resetAutoSlide();
      });
    });

    // Billboard Audio Toggle
    const audioBtn = spotlight.querySelector('#billboard-audio-toggle-btn');
    const audioIcon = spotlight.querySelector('#billboard-audio-icon');
    if (audioBtn && this.audioDrone) {
      audioBtn.onclick = () => {
        const isNowOn = this.audioDrone.toggle();
        if (audioIcon) audioIcon.textContent = isNowOn ? '🔊' : '🔇';
      };
    }

    // Play & Preview Event Delegation
    spotlight.querySelectorAll('.spotlight-slide-play-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        const found = all.find(x => String(x.id) === String(id));
        if (found) {
          const isAudio = !found.videoUrl && (found.category === 'Audiobooks & Legends' || found.category === 'Ebook & Audio Series');
          this.playContent(found, isAudio);
        } else {
          this.playContent(id, false);
        }
      };
    });

    spotlight.querySelectorAll('.spotlight-slide-preview-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        this.openQuickPreviewModal(id);
      };
    });

    spotlight.querySelectorAll('.spotlight-slide-watchlist-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        this.toggleWatchlist(id);
        const isNowOn = this.watchlist.includes(id);
        btn.textContent = isNowOn ? '✓' : '＋';
      };
    });

    const resetAutoSlide = () => {
      if (this._spotlightInterval) clearInterval(this._spotlightInterval);
      this._spotlightInterval = setInterval(() => {
        goToSlide(this.spotlightIndex + 1);
      }, 7000);
    };
    resetAutoSlide();
  }

    // ── 📚 MASTER CONTENT ROWS RENDERING (7 CATEGORIES + NETFLIX SLIDERS) ──
  renderContentRows() {
    const standardContainer = document.getElementById('standard-library-rows');
    if (!this.contentData) return;

    // 0. Render Newly Added This Month Row (December 2026 Showcase)
    this.renderNewThisMonthRow();

    // 1. Render Top 10 Row
    this.renderTop10Row();

    // 2. Render Dynamic Rows (Continue Watching & Watchlist)
    this.renderDynamicRows();

    // 3. Render Categorized Horizontal Rows
    if (!standardContainer) return;

    const allContent = this.contentData.content || [];
    if (!allContent.length) return;

    const categories = this.contentData.categories || [
      "Docu-Series",
      "Audiobooks & Legends",
      "God Series",
      "Virtual Tours",
      "Kids Stories",
      "Unknown Knowledge",
      "Wellness & Mudra Shastra"
    ];

    const categoryIcons = {
      "Docu-Series": "🍿",
      "Audiobooks & Legends": "🎧",
      "God Series": "🏹",
      "Virtual Tours": "🛕",
      "Kids Stories": "👶",
      "Unknown Knowledge": "🏛️",
      "Wellness & Mudra Shastra": "🧘"
    };

    const categoryTitles = {
      "Docu-Series": "Trending Sagas & 4K Blockbusters",
      "Audiobooks & Legends": "Screen-Free Audiobooks & Sacred Legends",
      "God Series": "Sacred Epics & Divine Avatars (Shiva, Krishna, Rama)",
      "Virtual Tours": "24/7 Live Shrines & Sacred Bharat Pilgrimage",
      "Kids Stories": "Kids & Family Gurukula (Panchatantra & Math)",
      "Unknown Knowledge": "Ancient Engineering & Lost Civilizations",
      "Wellness & Mudra Shastra": "Mind Healing, Mudras & 432Hz Shanti"
    };

    const categoryIds = {
      "Docu-Series": "docu-parent",
      "Audiobooks & Legends": "audio-parent",
      "God Series": "god-parent",
      "Virtual Tours": "tours-parent",
      "Kids Stories": "kids-parent",
      "Unknown Knowledge": "unknown-parent",
      "Wellness & Mudra Shastra": "wellness-parent"
    };

    const rowsHTML = categories.map((cat, catIdx) => {
      const items = allContent.filter(x => x.category === cat || (cat === 'Docu-Series' && x.category === 'Video Series'));
      if (!items.length) return '';

      const rowId = 'scroll-row-' + catIdx;
      const parentId = categoryIds[cat] || ('row-parent-' + catIdx);
      const icon = categoryIcons[cat] || '✨';
      const displayTitle = categoryTitles[cat] || cat;

      const initialItems = items.slice(0, 10);
      const hasMore = items.length > 10;
      const cardsHTML = initialItems.map(item => this.createContentCardHTML(item, !item.videoUrl && (item.category === 'Audiobooks & Legends' || item.category === 'Ebook & Audio Series'))).join('');
      const expandTileHTML = hasMore ? `
        <button type="button" class="expand-row-btn w-[140px] flex-shrink-0 rounded-lg bg-white/5 hover:bg-gold/15 border border-gold/30 hover:border-gold flex flex-col items-center justify-center gap-2 p-4 text-center cursor-pointer transition-all" data-cat-idx="${catIdx}" data-row="${rowId}">
          <span class="w-10 h-10 rounded-full bg-gold/20 border border-gold/50 text-gold flex items-center justify-center text-lg font-black">➔</span>
          <span class="text-xs font-bold text-gold">View All ${items.length}</span>
          <span class="text-[10px] text-white/60">Tap to load +${items.length - 10} more</span>
        </button>` : '';

      return `
        <div id="${parentId}" class="netflix-row space-y-3 relative group">
          <!-- Row Header with Nav Buttons -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <span class="text-xl">${icon}</span>
              <div>
                <h3 class="text-lg sm:text-xl font-bold font-serif text-white tracking-wide flex items-center gap-2">
                  <span>${displayTitle}</span>
                  <span class="text-[10px] font-mono text-gold bg-gold/15 border border-gold/30 px-2 py-0.5 rounded-full font-bold">${items.length} Sagas</span>
                </h3>
              </div>
            </div>
            
            <div class="flex items-center gap-2">
              <button class="row-prev-btn carousel-nav-btn w-8 h-8 rounded-full bg-white/5 hover:bg-gold hover:text-black border border-white/10 hover:border-gold flex items-center justify-center text-xs font-bold transition-all cursor-pointer" data-row="${rowId}" aria-label="Previous">◀</button>
              <button class="row-next-btn carousel-nav-btn w-8 h-8 rounded-full bg-white/5 hover:bg-gold hover:text-black border border-white/10 hover:border-gold flex items-center justify-center text-xs font-bold transition-all cursor-pointer" data-row="${rowId}" aria-label="Next">▶</button>
            </div>
          </div>

          <!-- Horizontal Sliding Carousel Container with Netflix Handles -->
          <div class="relative">
            <button class="netflix-row-handle left row-prev-btn hidden md:flex" data-row="${rowId}" aria-label="Scroll Left">‹</button>
            <div id="${rowId}" class="flex gap-4 sm:gap-5 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth scroll-snap-x">
              ${cardsHTML}${expandTileHTML}
            </div>
            <button class="netflix-row-handle right row-next-btn hidden md:flex" data-row="${rowId}" aria-label="Scroll Right">›</button>
          </div>
        </div>
      `;
    }).filter(Boolean).join('');

    standardContainer.innerHTML = rowsHTML;

    // Lazy-expand row remaining cards cleanly on demand
    standardContainer.querySelectorAll('.expand-row-btn').forEach(btn => {
      btn.onclick = () => {
        const catIdx = parseInt(btn.getAttribute('data-cat-idx') || '0', 10);
        const rowId = btn.getAttribute('data-row');
        const cat = categories[catIdx];
        const scrollRow = document.getElementById(rowId);
        if (!cat || !scrollRow) return;
        const items = allContent.filter(x => x.category === cat || (cat === 'Docu-Series' && x.category === 'Video Series'));
        const restHTML = items.slice(10).map(item => this.createContentCardHTML(item, !item.videoUrl && (item.category === 'Audiobooks & Legends' || item.category === 'Ebook & Audio Series'))).join('');
        btn.outerHTML = restHTML;
        this.bindCardInteractions(scrollRow);
      };
    });

    // Bind scroll buttons & Netflix handles for horizontal carousels
    document.querySelectorAll('.carousel-nav-btn, .netflix-row-handle').forEach(btn => {
      btn.onclick = () => {
        const targetRowId = btn.getAttribute('data-row');
        const scrollRow = document.getElementById(targetRowId);
        if (scrollRow) {
          const isNext = btn.classList.contains('row-next-btn') || btn.classList.contains('right');
          const scrollAmount = scrollRow.clientWidth * 0.75;
          scrollRow.scrollBy({ left: isNext ? scrollAmount : -scrollAmount, behavior: 'smooth' });
        }
      };
    });

    // Bind interactions across all cards in standard container
    this.bindCardInteractions(standardContainer);
    this.bindCardInteractions(document.getElementById('top10-library-row'));

    // Bind genre ribbon filters
    this.bindGenreRibbon();
    this.isStandardRowsRendered = true;
  }

  // ── 🔄 DYNAMIC ROWS (CONTINUE WATCHING & WATCHLIST) ──
  renderDynamicRows() {
    const dynamicContainer = document.getElementById('dynamic-library-rows');
    if (!dynamicContainer || !this.contentData) return;

    const all = this.contentData.content || [];
    let dynamicHTML = '';

    // 1. My Watchlist Row
    if (this.watchlist && this.watchlist.length > 0) {
      const watchlistItems = all.filter(x => this.watchlist.includes(x.id));
      if (watchlistItems.length > 0) {
        const cards = watchlistItems.map(item => this.createContentCardHTML(item, !item.videoUrl && (item.category === 'Audiobooks & Legends' || item.category === 'Ebook & Audio Series'))).join('');
        dynamicHTML += `
          <div class="netflix-row space-y-3 relative group">
            <div class="flex items-center justify-between">
              <h3 class="text-lg sm:text-xl font-bold font-serif text-white flex items-center gap-2">
                <span>🔖</span> <span>My Sacred Watchlist</span>
                <span class="text-[10px] font-mono text-gold bg-gold/15 border border-gold/30 px-2 py-0.5 rounded-full font-bold">${watchlistItems.length}</span>
              </h3>
            </div>
            <div class="relative">
              <button class="netflix-row-handle left row-prev-btn hidden md:flex" data-row="watchlist-scroll-row" aria-label="Scroll Left">‹</button>
              <div id="watchlist-scroll-row" class="flex gap-4 sm:gap-5 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth">
                ${cards}
              </div>
              <button class="netflix-row-handle right row-next-btn hidden md:flex" data-row="watchlist-scroll-row" aria-label="Scroll Right">›</button>
            </div>
          </div>
        `;
      }
    }

    dynamicContainer.innerHTML = dynamicHTML;
    if (dynamicHTML) {
      this.bindCardInteractions(dynamicContainer);
    }
  }

  // ── 🎴 GENERATE AUTHENTIC NETFLIX CONTENT CARD HTML ──
  createContentCardHTML(item, isAudio = false, customClass = '') {
    if (!item) return '';
    const isLocked = item.isPremium && !this.isSubscribed;
    const isOnWatchlist = this.watchlist.includes(item.id);
    const cardWidth = customClass || 'w-[185px] xs:w-[215px] sm:w-[240px] md:w-[265px]';
    const matchScore = 95 + ((typeof item.id === 'string' ? item.id.length : 3) % 5);

    return `
      <div class="content-card ${cardWidth} flex-shrink-0 rounded-lg overflow-hidden bg-[#181818] border border-white/[0.08] cursor-pointer relative group transition-all duration-300 hover:border-gold/60 hover:scale-105 hover:z-30 hover:shadow-2xl hover:shadow-black" data-id="${item.id}" data-type="${isAudio ? 'audio' : 'video'}">
        
        <!-- Top Badges -->
        <div class="absolute top-2 left-2 right-2 z-20 flex items-center justify-between gap-1.5 pointer-events-none">
          ${item.isNew ? `
            <span class="text-[8px] font-mono font-black uppercase tracking-wider text-white bg-gradient-to-r from-red-600 to-amber-500 border border-amber-300/60 px-1.5 py-0.5 rounded shadow">
              ✨ NEW
            </span>
          ` : '<span></span>'}
          ${item.isPremium ? `
            <span class="text-[8px] font-mono font-black px-1.5 py-0.5 rounded border ${isLocked ? 'bg-amber-950/95 border-amber-400/70 text-amber-200' : 'bg-gold/20 border-gold/50 text-gold'}">
              ${isLocked ? '🎬 EP 1 FREE • ₹29' : '🔑 VIP'}
            </span>
          ` : `
            <span class="text-[8px] font-extrabold text-emerald-300 bg-emerald-950/90 border border-emerald-500/40 px-1.5 py-0.5 rounded font-mono">
              FREE
            </span>
          `}
        </div>

        <!-- 16:9 Thumbnail Image -->
        <div class="aspect-video w-full relative overflow-hidden bg-black/60">
          <img src="${item.imageUrl || '/images/hampi.jpg'}" loading="lazy" decoding="async" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108" alt="${item.title}">
          <div class="absolute inset-0 bg-gradient-to-t from-[#181818] via-transparent to-black/20 z-10 pointer-events-none"></div>
          
          <!-- Netflix Hover Action Tray -->
          <div class="card-hover-actions absolute inset-x-0 bottom-2 px-2.5 flex items-center justify-between z-20">
            <div class="flex items-center gap-1.5">
              <button class="quick-play-btn w-8 h-8 rounded-full bg-white hover:bg-white/90 text-black flex items-center justify-center text-xs font-bold shadow-lg hover:scale-110 transition-all cursor-pointer" data-id="${item.id}" title="${isLocked ? 'Play Free Chapter 1 Preview' : 'Play Now'}">
                ▶
              </button>
              <button class="watchlist-toggle-btn w-8 h-8 rounded-full bg-[#2a2a2a]/80 border border-white/20 hover:border-white text-white flex items-center justify-center text-xs hover:scale-110 transition-all cursor-pointer" data-id="${item.id}" title="${isOnWatchlist ? 'Remove from My List' : 'Add to My List'}">
                ${isOnWatchlist ? '✓' : '＋'}
              </button>
            </div>
            <button class="quick-preview-btn w-8 h-8 rounded-full bg-[#2a2a2a]/80 border border-white/20 hover:border-white text-white flex items-center justify-center text-xs hover:scale-110 transition-all cursor-pointer" data-id="${item.id}" title="Episodes &amp; More Info">
              ∨
            </button>
          </div>
        </div>

        <!-- Card Meta Details -->
        <div class="p-2.5 space-y-1">
          <div class="flex items-center gap-2 text-[10px] font-mono">
            <span class="text-emerald-400 font-bold">${matchScore}% Match</span>
            <span class="text-white/50 border border-white/10 px-1 rounded text-[8px]">U/A 7+</span>
            <span class="text-white/60 ml-auto">${item.duration || '30m'}</span>
          </div>
          <h4 class="font-bold text-xs sm:text-sm font-serif text-white line-clamp-1 group-hover:text-gold transition-colors">${item.title}</h4>
          <div class="flex items-center gap-1.5 text-[9px] text-white/50 font-sans truncate">
            <span>${item.category || 'Vedic Saga'}</span>
            <span>&bull;</span>
            <span class="text-gold/90 font-mono">${item.rating || '9.8 ★'}</span>
            <span>&bull;</span>
            <span>4K HDR</span>
          </div>
        </div>
      </div>
    `;
  }

    // ── 🔗 BIND CARD CLICKS & INTERACTIONS ──
  bindCardInteractions(container) {
    if (!container) return;
    const all = (this.contentData && this.contentData.content) || (typeof heritageData !== 'undefined' ? heritageData.content : []) || (typeof window !== 'undefined' && window.COURSES_DATA ? window.COURSES_DATA.content : []) || [];

    // 1. Play Button Click
    container.querySelectorAll('.quick-play-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        let item = all.find(x => String(x.id) === String(id));
        if (!item) {
          const fallbackList = (heritageData?.content || []).concat(window.COURSES_DATA?.content || []);
          item = fallbackList.find(x => x && String(x.id) === String(id));
        }
        if (item) {
          const isAudio = !item.videoUrl && (item.category === 'Audiobooks & Legends' || item.category === 'Ebook & Audio Series');
          this.playContent(item, isAudio);
        }
      };
    });

    // 2. Watchlist Button Click
    container.querySelectorAll('.watchlist-toggle-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        this.toggleWatchlist(id);
        const isNowOn = this.watchlist.includes(id);
        btn.textContent = isNowOn ? '✓' : '＋';
      };
    });

    // 3. Quick Preview Button Click
    container.querySelectorAll('.quick-preview-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        let item = all.find(x => String(x.id) === String(id));
        if (!item) {
          const fallbackList = (heritageData?.content || []).concat(window.COURSES_DATA?.content || []);
          item = fallbackList.find(x => x && String(x.id) === String(id));
        }
        if (item) this.openQuickPreviewModal(item);
        else if (id) this.openQuickPreviewModal(id);
      };
    });

    // 4. Clicking the entire Card body
    container.querySelectorAll('.content-card').forEach(card => {
      card.onclick = (e) => {
        if (e && e.target && e.target.closest('.quick-play-btn, .watchlist-toggle-btn, .quick-preview-btn')) {
          return;
        }
        const id = card.getAttribute('data-id');
        let item = all.find(x => String(x.id) === String(id));
        if (!item) {
          const fallbackList = (heritageData?.content || []).concat(window.COURSES_DATA?.content || []);
          item = fallbackList.find(x => x && String(x.id) === String(id));
        }
        if (item) {
          this.openQuickPreviewModal(item);
        } else if (id) {
          this.openQuickPreviewModal(id);
        }
      };
    });
  }

    // ── 🎬 MULTI-MODE SACRED MEDIA HUB (4K VIDEO + SACRED VOICE NARRATOR + 432Hz DRONE) ──
  playContent(itemOrId, isAudio = false) {
    if (!itemOrId) return;
    let item = itemOrId;
    if (typeof itemOrId === 'string' || typeof itemOrId === 'number') {
      const all = (this.contentData && this.contentData.content) || [];
      item = all.find(x => String(x.id) === String(itemOrId));
      if (!item) {
        const fallbackList = (heritageData?.content || []).concat(window.COURSES_DATA?.content || []);
        item = fallbackList.find(x => x && String(x.id) === String(itemOrId));
      }
    }
    if (!item) return;

    // Paid Subscriber Check: paid Cashfree subscription unlocks all chapters; free preview unlocks Chapter 1 only
    const isLockedSeries = Boolean(item.isPremium && !this.isSubscribed);

    const modal = document.getElementById('media-modal');
    const modalTitle = document.getElementById('media-modal-title');
    const modalBody = document.getElementById('media-modal-body');
    if (!modal || !modalTitle || !modalBody) return;

    // Stop any ongoing narration or drone before opening
    if (this.voiceNarrator) this.voiceNarrator.stop();
    if (this.audioDrone) this.audioDrone.stop();

    const hasVideo = Boolean(item.videoUrl);
    // If user clicked audio explicitly OR item has no video, default to audio mode
    let activeMode = (!hasVideo || isAudio) ? 'audio' : 'video';

    const chapters = item.content && item.content.length ? item.content : [
      { title: "Chapter 1: Historical Genesis", text: item.description || "Introduction to the divine chronicle.", visual: "🛕" }
    ];

    if (this.voiceNarrator) {
      this.voiceNarrator.loadChapters(isLockedSeries ? [chapters[0]] : chapters);
    }

    const updateHeaderTitle = () => {
      modalTitle.innerHTML = `
        <div class="flex items-center gap-3">
          <span class="bg-gold text-black text-[10px] font-bold px-2 py-0.5 rounded font-mono uppercase tracking-wider">${isLockedSeries ? '👁️ EPISODE 1 PREVIEW' : (activeMode === 'video' ? '🎬 4K STREAM' : '🎙️ SACRED AUDIO')}</span>
          <h2 class="text-sm sm:text-base md:text-lg font-bold font-serif text-white truncate max-w-xs sm:max-w-md">${item.title}</h2>
        </div>
      `;
    };
    updateHeaderTitle();

    const paywallPreviewBanner = isLockedSeries ? `
      <div class="p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/20 via-red-900/25 to-gold/20 border border-gold/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div class="space-y-0.5">
          <span class="text-[10px] font-mono font-black uppercase text-gold block">👁️ Watching Free Chapter 1 Preview (${chapters.length} Total Chapters)</span>
          <p class="text-xs text-white/85 font-sans">Enjoying Chapter 1? Unlock Chapters 2–${chapters.length}, Full Sacred Book &amp; all 260+ Epics in 15 seconds via UPI.</p>
        </div>
        <div class="flex items-center gap-2 flex-shrink-0">
          <button type="button" onclick="window.openPaymentModal ? window.openPaymentModal('trial') : (window.appInstance && window.appInstance.openPaymentModal('trial'))" class="px-4 py-2 rounded-xl bg-gradient-to-r from-gold to-amber-400 text-black font-black text-xs uppercase tracking-wide shadow-lg shadow-gold/25 hover:scale-105 transition-all cursor-pointer whitespace-nowrap">
            ⚡ Unlock All (₹29) ➔
          </button>
          <button type="button" onclick="window.openReferralModal?.()" class="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs cursor-pointer whitespace-nowrap">
            🎁 Share
          </button>
        </div>
      </div>
    ` : '';

    modalBody.innerHTML = `
      <div class="p-4 sm:p-6 space-y-5">
        ${paywallPreviewBanner}
        
        <!-- Mode Switcher Tabs (If item supports both video & voice/book) -->
        <div class="flex items-center justify-center gap-2 p-1 bg-white/5 rounded-2xl border border-white/10 max-w-sm mx-auto">
          ${hasVideo ? `
            <button id="media-tab-video" class="flex-1 py-1.5 px-3 rounded-xl text-xs font-bold font-mono transition-all ${activeMode === 'video' ? 'bg-gold text-black shadow-lg shadow-gold/20' : 'text-white/60 hover:text-white'}">
              🎬 4K Video
            </button>
          ` : ''}
          <button id="media-tab-audio" class="flex-1 py-1.5 px-3 rounded-xl text-xs font-bold font-mono transition-all ${activeMode === 'audio' ? 'bg-gold text-black shadow-lg shadow-gold/20' : 'text-white/60 hover:text-white'}">
            🎙️ Sacred Voice
          </button>
          <button id="media-tab-book" class="flex-1 py-1.5 px-3 rounded-xl text-xs font-bold font-mono transition-all text-white/60 hover:text-white">
            📖 Sacred Book
          </button>
        </div>

        <!-- 🎬 Video Viewport -->
        ${hasVideo ? `
          <div id="media-video-container" class="${activeMode === 'video' ? 'block' : 'hidden'} relative w-full aspect-video rounded-2xl overflow-hidden border border-white/10 bg-black shadow-2xl">
            <iframe id="media-video-iframe" src="${activeMode === 'video' ? item.videoUrl + '?autoplay=1&enablejsapi=1&rel=0' : ''}" class="w-full h-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
          </div>
        ` : ''}

        <!-- 🎙️ Audio Sanctum & Voice Storyteller Viewport -->
        <div id="media-audio-container" class="${activeMode === 'audio' ? 'block' : 'hidden'} bg-gradient-to-br from-[#121522] via-[#090b12] to-black border border-gold/30 rounded-2xl p-5 text-center space-y-4 shadow-2xl relative overflow-hidden">
          <div class="absolute -top-10 -right-10 w-32 h-32 bg-gold/10 rounded-full blur-2xl pointer-events-none"></div>

          <div class="flex items-center justify-center gap-4">
            <div class="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-gold/40 shadow-xl flex-shrink-0">
              <img src="${item.imageUrl || '/images/hampi.jpg'}" class="w-full h-full object-cover" alt="${item.title}">
            </div>
            <div class="text-left space-y-1 max-w-xs">
              <div class="inline-flex items-center gap-1.5 text-[9px] font-mono font-bold text-gold bg-gold/20 border border-gold/40 px-2.5 py-0.5 rounded-full">
                <span id="narrator-pulse-dot" class="w-1.5 h-1.5 rounded-full bg-gold"></span>
                <span>SACRED VOICE NARRATOR</span>
              </div>
              <h3 class="text-sm sm:text-base font-bold font-serif text-white line-clamp-1">${item.title}</h3>
              <p class="text-xs text-white/60 font-sans line-clamp-1">${item.narrator || 'Narrated by Vedic Sage Acharya'}</p>
              <p id="narrator-status-badge" class="text-[10px] text-amber-300 font-mono">Chapter 1 Ready</p>
            </div>
          </div>

          <!-- Audio Visualizer Waves -->
          <div id="audio-visualizer-bars" class="flex items-end justify-center gap-1.5 h-7 py-1 opacity-40 transition-opacity">
            <span class="w-1 bg-gold rounded-full h-2 transition-all duration-300"></span>
            <span class="w-1 bg-gold rounded-full h-4 transition-all duration-300"></span>
            <span class="w-1 bg-gold rounded-full h-6 transition-all duration-300"></span>
            <span class="w-1 bg-gold rounded-full h-3 transition-all duration-300"></span>
            <span class="w-1 bg-gold rounded-full h-7 transition-all duration-300"></span>
            <span class="w-1 bg-gold rounded-full h-4 transition-all duration-300"></span>
            <span class="w-1 bg-gold rounded-full h-5 transition-all duration-300"></span>
            <span class="w-1 bg-gold rounded-full h-2 transition-all duration-300"></span>
          </div>

          <!-- Master Recitation Controls -->
          <div class="flex items-center justify-center gap-3 pt-1">
            <button id="narrator-prev-btn" class="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-sm transition-all cursor-pointer" title="Previous Chapter">⏮</button>
            <button id="narrator-play-toggle-btn" class="px-6 py-2.5 rounded-full bg-gradient-to-r from-gold via-amber-400 to-amber-500 hover:from-gold/90 text-black font-extrabold text-xs uppercase tracking-wider transition-all shadow-lg shadow-gold/30 hover:scale-105 flex items-center gap-2 cursor-pointer">
              <span id="narrator-play-icon">▶</span>
              <span id="narrator-play-label">Listen to Narration</span>
            </button>
            <button id="narrator-next-btn" class="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-sm transition-all cursor-pointer" title="Next Chapter">⏭</button>
          </div>

          <!-- 432Hz Ambient Tanpura Drone & Narration Speed -->
          <div class="flex items-center justify-between border-t border-white/10 pt-3 text-xs text-white/70 flex-wrap gap-2 px-1">
            <button id="drone-toggle-btn" class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:border-gold/40 text-[11px] font-mono transition-all cursor-pointer" title="Toggle Meditative 432Hz Drone">
              <span>🪕</span>
              <span id="drone-toggle-label">432Hz Drone: OFF</span>
            </button>

            <div class="flex items-center gap-1 text-[11px] font-mono">
              <span class="text-white/40">Speed:</span>
              <button class="speed-btn px-2 py-0.5 rounded bg-white/5 hover:bg-white/20 text-white" data-speed="0.85">0.8x</button>
              <button class="speed-btn px-2 py-0.5 rounded bg-gold text-black font-bold" data-speed="1.0">1.0x</button>
              <button class="speed-btn px-2 py-0.5 rounded bg-white/5 hover:bg-white/20 text-white" data-speed="1.15">1.2x</button>
            </div>
          </div>
        </div>

        <!-- Metadata & Synopsis -->
        <div class="space-y-2">
          <div class="flex items-center gap-2.5 text-xs text-white/60 font-mono flex-wrap">
            <span class="text-gold font-bold">${item.category || 'Vedic Chronicle'}</span>
            <span>&bull;</span>
            <span>${item.duration || '45 Mins'}</span>
            <span>&bull;</span>
            <span>${item.rating || '9.9 ★'}</span>
            <span>&bull;</span>
            <span class="text-emerald-400 font-bold">${hasVideo ? '4K HDR' : 'HD AUDIO'}</span>
          </div>

          <p class="text-xs sm:text-sm text-white/80 leading-relaxed font-sans">
            ${item.description || item.tagline || ''}
          </p>
        </div>

        <!-- Chapters / Manuscripts with Live Interactive Narration -->
        <div class="space-y-3 border-t border-white/10 pt-4">
          <div class="flex items-center justify-between">
            <h4 class="text-xs font-bold text-gold uppercase tracking-widest font-mono">Sacred Manuscripts &amp; Chapters (${chapters.length})</h4>
            <button id="modal-inline-open-book-btn" class="text-xs text-gold hover:underline flex items-center gap-1 font-mono cursor-pointer" title="Open in 3D Flipbook Reader">
              <span>📖 Read Complete Granth</span>
            </button>
          </div>

          <div class="space-y-2 max-h-64 overflow-y-auto pr-1">
            ${chapters.map((ch, idx) => {
              const chLocked = isLockedSeries && idx > 0;
              return `
              <div id="chapter-row-${idx}" class="${chLocked ? 'chapter-locked-row p-3 rounded-xl bg-amber-950/20 border border-amber-500/30 hover:border-gold cursor-pointer space-y-1' : `chapter-interactive-row p-3 rounded-xl bg-white/5 border border-white/5 hover:border-gold/30 transition-all space-y-1.5 cursor-pointer ${idx === 0 ? 'border-gold/40 bg-gold/5' : ''}`}" data-ch-idx="${idx}">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2 text-xs font-bold ${chLocked ? 'text-amber-200' : 'text-white'}">
                    <span>${chLocked ? '🔒' : (ch.visual || '📜')}</span>
                    <span class="chapter-row-title">${ch.title}</span>
                  </div>
                  ${chLocked ? `
                    <button type="button" onclick="event.stopPropagation(); window.openPaymentModal ? window.openPaymentModal('trial') : (window.appInstance && window.appInstance.openPaymentModal('trial'))" class="px-2.5 py-1 rounded bg-gold text-black text-[10px] font-mono font-black flex items-center gap-1 cursor-pointer">
                      <span>⚡ Unlock ₹29</span>
                    </button>
                  ` : `
                    <button class="chapter-listen-btn px-2.5 py-1 rounded bg-gold/20 hover:bg-gold hover:text-black text-gold text-[10px] font-mono font-bold flex items-center gap-1 transition-all cursor-pointer" data-ch-idx="${idx}" title="Listen to this chapter">
                      <span>🔊</span>
                      <span>${idx === 0 && isLockedSeries ? 'Free Listen' : 'Listen'}</span>
                    </button>
                  `}
                </div>
                <p class="text-xs ${chLocked ? 'text-white/40 blur-[2px] select-none' : 'text-white/70'} leading-relaxed font-sans pl-6">${ch.text}</p>
              </div>
              `;
            }).join('')}
          </div>
        </div>

      </div>
    `;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    modal.style.display = 'flex';
    modal.style.pointerEvents = 'auto';
    modal.style.visibility = 'visible';
    modal.style.opacity = '1';
    document.body.style.overflow = 'hidden';

    // ── Bind Interactive Actions ──
    const videoContainer = modalBody.querySelector('#media-video-container');
    const audioContainer = modalBody.querySelector('#media-audio-container');
    const videoIframe = modalBody.querySelector('#media-video-iframe');
    const tabVideo = modalBody.querySelector('#media-tab-video');
    const tabAudio = modalBody.querySelector('#media-tab-audio');
    const tabBook = modalBody.querySelector('#media-tab-book');
    const playToggleBtn = modalBody.querySelector('#narrator-play-toggle-btn');
    const playIcon = modalBody.querySelector('#narrator-play-icon');
    const playLabel = modalBody.querySelector('#narrator-play-label');
    const prevBtn = modalBody.querySelector('#narrator-prev-btn');
    const nextBtn = modalBody.querySelector('#narrator-next-btn');
    const statusBadge = modalBody.querySelector('#narrator-status-badge');
    const pulseDot = modalBody.querySelector('#narrator-pulse-dot');
    const visualizerBars = modalBody.querySelector('#audio-visualizer-bars');
    const droneBtn = modalBody.querySelector('#drone-toggle-btn');
    const droneLabel = modalBody.querySelector('#drone-toggle-label');
    const inlineBookBtn = modalBody.querySelector('#modal-inline-open-book-btn');

    const switchToAudioView = () => {
      activeMode = 'audio';
      updateHeaderTitle();
      if (videoContainer) {
        videoContainer.classList.add('hidden');
        videoContainer.classList.remove('block');
        if (videoIframe) videoIframe.src = '';
      }
      if (audioContainer) {
        audioContainer.classList.remove('hidden');
        audioContainer.classList.add('block');
      }
      if (tabVideo) {
        tabVideo.className = 'flex-1 py-1.5 px-3 rounded-xl text-xs font-bold font-mono transition-all text-white/60 hover:text-white';
      }
      if (tabAudio) {
        tabAudio.className = 'flex-1 py-1.5 px-3 rounded-xl text-xs font-bold font-mono transition-all bg-gold text-black shadow-lg shadow-gold/20';
      }
    };

    const switchToVideoView = () => {
      if (!hasVideo) return;
      activeMode = 'video';
      updateHeaderTitle();
      if (this.voiceNarrator) this.voiceNarrator.stop();
      if (audioContainer) {
        audioContainer.classList.add('hidden');
        audioContainer.classList.remove('block');
      }
      if (videoContainer) {
        videoContainer.classList.remove('hidden');
        videoContainer.classList.add('block');
        if (videoIframe) videoIframe.src = item.videoUrl + '?autoplay=1&enablejsapi=1&rel=0';
      }
      if (tabVideo) {
        tabVideo.className = 'flex-1 py-1.5 px-3 rounded-xl text-xs font-bold font-mono transition-all bg-gold text-black shadow-lg shadow-gold/20';
      }
      if (tabAudio) {
        tabAudio.className = 'flex-1 py-1.5 px-3 rounded-xl text-xs font-bold font-mono transition-all text-white/60 hover:text-white';
      }
    };

    if (tabVideo) tabVideo.onclick = () => switchToVideoView();
    if (tabAudio) tabAudio.onclick = () => switchToAudioView();
    if (tabBook) {
      tabBook.onclick = () => {
        this.closeMediaModal();
        if (window.flipBook) {
          window.flipBook.open(item);
        } else if (typeof this.openGranthReader === 'function') {
          this.openGranthReader(item);
        }
      };
    }
    if (inlineBookBtn) {
      inlineBookBtn.onclick = () => {
        this.closeMediaModal();
        if (window.flipBook) {
          window.flipBook.open(item);
        } else if (typeof this.openGranthReader === 'function') {
          this.openGranthReader(item);
        }
      };
    }

    // Narrator state synchronization
    if (this.voiceNarrator) {
      this.voiceNarrator.onStateChange = (state, chIdx) => {
        if (!modalBody) return;
        const currentCh = chapters[chIdx] || chapters[0];
        
        // Highlight active chapter row
        modalBody.querySelectorAll('.chapter-interactive-row').forEach((row, idx) => {
          if (idx === chIdx) {
            row.classList.add('border-gold', 'bg-gold/10');
            row.classList.remove('border-white/5', 'bg-white/5');
            row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          } else {
            row.classList.remove('border-gold', 'bg-gold/10');
            row.classList.add('border-white/5', 'bg-white/5');
          }
        });

        if (state === 'playing') {
          if (playIcon) playIcon.textContent = '⏸';
          if (playLabel) playLabel.textContent = 'Pause Narration';
          if (statusBadge) statusBadge.textContent = `Reciting: ${currentCh.title}`;
          if (pulseDot) pulseDot.classList.add('animate-ping');
          if (visualizerBars) visualizerBars.classList.remove('opacity-40');
        } else if (state === 'paused') {
          if (playIcon) playIcon.textContent = '▶';
          if (playLabel) playLabel.textContent = 'Resume Narration';
          if (statusBadge) statusBadge.textContent = 'Paused';
          if (pulseDot) pulseDot.classList.remove('animate-ping');
          if (visualizerBars) visualizerBars.classList.add('opacity-40');
        } else {
          if (playIcon) playIcon.textContent = '▶';
          if (playLabel) playLabel.textContent = 'Listen to Narration';
          if (statusBadge) statusBadge.textContent = 'Ready';
          if (pulseDot) pulseDot.classList.remove('animate-ping');
          if (visualizerBars) visualizerBars.classList.add('opacity-40');
        }
      };
    }

    if (playToggleBtn) {
      playToggleBtn.onclick = () => {
        switchToAudioView();
        if (this.voiceNarrator) this.voiceNarrator.togglePlay();
      };
    }

    if (prevBtn) {
      prevBtn.onclick = () => {
        switchToAudioView();
        if (this.voiceNarrator) {
          const prevIdx = Math.max(0, this.voiceNarrator.currentChapterIdx - 1);
          this.voiceNarrator.playChapter(prevIdx);
        }
      };
    }

    if (nextBtn) {
      nextBtn.onclick = () => {
        switchToAudioView();
        if (this.voiceNarrator) {
          const nextIdx = Math.min(chapters.length - 1, this.voiceNarrator.currentChapterIdx + 1);
          this.voiceNarrator.playChapter(nextIdx);
        }
      };
    }

    // Locked Chapter Click -> Instant Pass Checkout
    modalBody.querySelectorAll('.chapter-locked-row').forEach(row => {
      row.onclick = () => this.openPaymentModal('trial');
    });

    // Individual Chapter Listen Buttons
    modalBody.querySelectorAll('.chapter-listen-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const chIdx = parseInt(btn.getAttribute('data-ch-idx') || '0', 10);
        switchToAudioView();
        if (this.voiceNarrator) {
          this.voiceNarrator.playChapter(chIdx);
        }
      };
    });

    // Chapter row click to recite
    modalBody.querySelectorAll('.chapter-interactive-row').forEach(row => {
      row.onclick = () => {
        const chIdx = parseInt(row.getAttribute('data-ch-idx') || '0', 10);
        switchToAudioView();
        if (this.voiceNarrator) {
          this.voiceNarrator.playChapter(chIdx);
        }
      };
    });

    // 432Hz Drone toggle
    if (droneBtn) {
      droneBtn.onclick = () => {
        if (this.audioDrone) {
          const isNowOn = this.audioDrone.toggle();
          if (isNowOn) {
            droneBtn.classList.add('border-gold', 'bg-gold/15', 'text-gold');
            droneBtn.classList.remove('border-white/10', 'bg-white/5', 'text-white/70');
            if (droneLabel) droneLabel.textContent = '432Hz Drone: ON 🪕';
          } else {
            droneBtn.classList.remove('border-gold', 'bg-gold/15', 'text-gold');
            droneBtn.classList.add('border-white/10', 'bg-white/5', 'text-white/70');
            if (droneLabel) droneLabel.textContent = '432Hz Drone: OFF';
          }
        }
      };
    }

    // Recitation speed controls
    modalBody.querySelectorAll('.speed-btn').forEach(sBtn => {
      sBtn.onclick = () => {
        const speed = parseFloat(sBtn.getAttribute('data-speed') || '1.0');
        if (this.voiceNarrator) this.voiceNarrator.setRate(speed);
        modalBody.querySelectorAll('.speed-btn').forEach(b => {
          b.className = 'speed-btn px-2 py-0.5 rounded bg-white/5 hover:bg-white/20 text-white';
        });
        sBtn.className = 'speed-btn px-2 py-0.5 rounded bg-gold text-black font-bold';
      };
    });

    // Backdrop dismissal
    modal.onclick = (e) => {
      if (e.target === modal) {
        this.closeMediaModal();
      }
    };
  }

  // Checkout modal implementation (Live Cashfree Gateway for ₹21 Remedy Kit, ₹29 Pass & ₹399 Annual Pass)
  openPaymentModal(defaultPlan = 'trial') {
    const modal = document.getElementById('payment-modal');
    if (!modal) return;

    const PLAN_CONFIG = {
      kundali_21: {
        amount: 21,
        price: '₹21',
        period: ' / Instant Remedy Kit',
        badge: '🔮 21-DAY CONSECRATED REMEDY KIT (₹21)',
        label: '21-Day Remedy Kit (₹21)',
        title: 'Unlock Personalized Remedy Kit',
        subtitle: 'Custom 21-Day Beej Mantra • Rudraksha Guide • Printable Soul Blueprint PDF',
        icon: '🔮',
        cta: 'Pay ₹21 & Unlock Remedy Kit'
      },
      seva_21: {
        amount: 21,
        price: '₹21',
        period: ' / Urgent Vijay Kavach Card',
        badge: '🛡️ URGENT EXAM, JOB & SURGERY KAVACH (₹21)',
        label: 'Urgent Protection Kavach (₹21)',
        title: 'Unlock Sacred Victory Kavach',
        subtitle: 'Unwatermarked HD Phone Wallpaper + Emergency Sankalpa Mantra',
        icon: '🛡️',
        cta: 'Pay ₹21 & Download HD Kavach'
      },
      seva_31: {
        amount: 31,
        price: '₹31',
        period: ' / HD Parent or Child Card',
        badge: '🙏 PARENTS & CHILD SACRED BLESSING CARD (₹31)',
        label: 'Family Sacred Blessing Card (₹31)',
        title: 'Unlock HD Blessing Certificate',
        subtitle: 'Unwatermarked Gold-Border Certificate Ready for WhatsApp Sharing',
        icon: '🙏',
        cta: 'Pay ₹31 & Download HD Card'
      },
      kundali_39: {
        amount: 39,
        price: '₹39',
        period: ' / Report + 7-Day OTT Combo',
        badge: '🌟 2027 KUNDALI + POOJA SANKALPA + OTT COMBO (₹39)',
        label: '2027 Kundali + OTT Combo (₹39)',
        title: 'Unlock 2027 Kundali + VIP Combo',
        subtitle: '12-Month Graha Report • Sankalpa Diya Name • 7-Day Full Heritage OTT Bonus',
        icon: '🌟',
        cta: 'Pay ₹39 & Unlock Complete Combo'
      },
      seva_41: {
        amount: 41,
        price: '₹41',
        period: ' / Shop & Vyapar Shield',
        badge: '🪔 SHOP & VYAPAR LAKSHMI SHIELD (₹41)',
        label: 'Shop & Vyapar Lakshmi Shield (₹41)',
        title: 'Unlock Business Counter Shield',
        subtitle: 'Unwatermarked Sri Suktam & Kubera Yantra HD Printable Shield',
        icon: '🪔',
        cta: 'Pay ₹41 & Download HD Shield'
      },
      seva_51: {
        amount: 51,
        price: '₹51',
        period: ' / HD Memorial or Vedic Gift',
        badge: '🕯️ PITRU SMARAN / VEDIC GIFT CERTIFICATE (₹51)',
        label: 'Sacred Memorial / Gift Scroll (₹51)',
        title: 'Unlock Sacred HD Gold Scroll',
        subtitle: 'High-Resolution Downloadable Pitru Memorial or Vedic Name Blessing',
        icon: '🪷',
        cta: 'Pay ₹51 & Download HD Scroll'
      },
      trial: {
        amount: 29,
        price: '₹29',
        period: ' / 7 Days VIP Access',
        badge: '⚡ 7-DAY ALL-ACCESS PASS (₹29)',
        label: '7-Day Pass (₹29)',
        title: 'Get Sanatana360 Pass',
        subtitle: 'Instant Account Activation &bull; Unlock All 260+ Sagas &bull; 40+ Live Temples',
        icon: '⚡',
        cta: 'Pay ₹29 & Unlock VIP Pass'
      },
      annual: {
        amount: 399,
        price: '₹399',
        period: ' / 365 Days Full VIP Access',
        badge: '👑 ANNUAL VIP ALL-ACCESS PASS (₹399)',
        label: 'Annual VIP Pass (₹399/yr)',
        title: 'Get Sanatana360 Pass',
        subtitle: 'Full-Year Ad-Free Heritage OTT, 40+ Shrines, Kids Gurukula & Audiobooks',
        icon: '👑',
        cta: 'Pay ₹399 & Unlock Annual VIP'
      }
    };

    let selectedPlan = PLAN_CONFIG[defaultPlan] ? defaultPlan : 'trial';

    const renderModalContent = () => {
      const cfg = PLAN_CONFIG[selectedPlan] || PLAN_CONFIG.trial;
      const isKundali = selectedPlan === 'kundali_21';
      const isCombo39 = selectedPlan === 'kundali_39';
      const isTrial = selectedPlan === 'trial';
      const isAnnual = selectedPlan === 'annual';

      // Auto-populate existing logged in user details if available
      const existingName = localStorage.getItem('hs_user_name') || this.currentProfile || '';
      const existingEmail = localStorage.getItem('hs_user_email') || '';
      const cleanName = existingName === 'Guest' ? '' : existingName;

      const body = modal.querySelector('#payment-modal-body');
      body.innerHTML = `
        <div class="text-center p-3 sm:p-5">
          <div class="w-12 h-12 rounded-full bg-gold/15 border border-gold/30 text-gold flex items-center justify-center text-2xl mx-auto mb-2 animate-pulse">${cfg.icon}</div>
          <h3 class="text-xl sm:text-2xl font-extrabold text-white font-serif mb-1">${cfg.title}</h3>
          <p class="text-xs text-white/70 mb-4">${cfg.subtitle}</p>
          
          <!-- 4-Tier Plan Selector Tabs -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5 max-w-md mx-auto mb-4 p-1 rounded-2xl bg-[#141826] border border-white/15">
            <button type="button" id="plan-btn-kundali" class="py-2 px-1.5 rounded-xl whitespace-nowrap text-[10.5px] font-bold transition-all cursor-pointer ${isKundali ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-black shadow-md shadow-gold/20 font-black' : 'text-white/70 hover:text-white'}">
              <div class="leading-tight">🔮 Remedy Kit</div>
              <div class="text-[10px] opacity-80 font-mono">₹21</div>
            </button>
            <button type="button" id="plan-btn-trial" class="py-2 px-1.5 rounded-xl whitespace-nowrap text-[10.5px] font-bold transition-all cursor-pointer ${isTrial ? 'bg-gradient-to-r from-gold to-amber-500 text-black shadow-md shadow-gold/20 font-black' : 'text-white/70 hover:text-white'}">
              <div class="leading-tight">⚡ 7-Day OTT</div>
              <div class="text-[10px] opacity-80 font-mono">₹29</div>
            </button>
            <button type="button" id="plan-btn-combo39" class="py-2 px-1.5 rounded-xl whitespace-nowrap text-[10.5px] font-bold transition-all cursor-pointer ${isCombo39 ? 'bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-400 text-black shadow-md shadow-amber-500/30 font-black' : 'text-amber-300 hover:text-white'}">
              <div class="leading-tight">🌟 2027 Combo</div>
              <div class="text-[10px] opacity-85 font-mono">₹39 (Hot)</div>
            </button>
            <button type="button" id="plan-btn-annual" class="py-2 px-1.5 rounded-xl whitespace-nowrap text-[10.5px] font-bold transition-all cursor-pointer ${isAnnual ? 'bg-gradient-to-r from-gold to-amber-500 text-black shadow-md shadow-gold/20 font-black' : 'text-white/70 hover:text-white'}">
              <div class="leading-tight">👑 Annual VIP</div>
              <div class="text-[10px] opacity-80 font-mono">₹399/yr</div>
            </button>
          </div>

          <!-- Pricing Card Display -->
          <div class="bg-gradient-to-r from-gold/15 via-amber-500/10 to-transparent border border-gold/40 rounded-2xl p-4 mb-4 max-w-sm mx-auto relative overflow-hidden text-left flex items-center justify-between">
            <div>
              <div class="text-[9px] font-extrabold uppercase tracking-wider text-gold mb-0.5">${cfg.badge}</div>
              <div class="flex items-baseline gap-1.5">
                <span class="text-3xl font-black text-gold font-mono">${cfg.price}</span>
                <span class="text-xs text-white/70 font-mono">${cfg.period}</span>
              </div>
              <div class="text-[10px] text-emerald-400 font-bold mt-1">✓ Cashfree Payment Gateway &bull; UPI, Cards, NetBanking</div>
            </div>
            <div class="text-3xl opacity-90">🏛️</div>
          </div>

          <!-- Error Feedback Box -->
          <div id="pay-error-msg" class="hidden text-xs text-red-400 bg-red-500/15 border border-red-500/30 p-3 rounded-xl mb-3 text-left max-w-sm mx-auto"></div>

          <!-- Payment Form (1-Tap Friendly UPI Express Checkout) -->
          <form id="payment-form" class="max-w-sm mx-auto text-left grid gap-2.5 mb-3">
            <div>
              <label class="text-[10px] font-bold text-white/70 uppercase tracking-widest block mb-1">Your Name <span class="text-white/40 font-normal">(Optional)</span></label>
              <input type="text" id="pay-name" value="${cleanName}" placeholder="e.g. Rahul Sharma" class="w-full bg-[#141826] border border-white/20 focus:border-gold rounded-xl px-3.5 py-2 text-white text-xs focus:outline-none transition-colors">
            </div>
            <div>
              <label class="text-[10px] font-bold text-white/70 uppercase tracking-widest block mb-1">Mobile or Email for Instant Pass Receipt</label>
              <input type="text" id="pay-email" value="${existingEmail}" placeholder="10-digit Mobile or Email (GPay / PhonePe receipt)" class="w-full bg-[#141826] border border-white/20 focus:border-gold rounded-xl px-3.5 py-2 text-white text-xs focus:outline-none transition-colors">
            </div>

            <div class="flex items-center justify-center gap-1.5 text-[9.5px] font-mono text-white/65 py-0.5">
              <span class="px-2 py-0.5 rounded bg-white/5 border border-white/10">GPay</span>
              <span class="px-2 py-0.5 rounded bg-white/5 border border-white/10">PhonePe</span>
              <span class="px-2 py-0.5 rounded bg-white/5 border border-white/10">Paytm</span>
              <span class="px-2 py-0.5 rounded bg-white/5 border border-white/10">BHIM UPI</span>
            </div>
            
            <button type="submit" id="pay-submit-btn" class="w-full py-3.5 bg-gradient-to-r from-gold via-amber-400 to-amber-500 hover:from-gold/90 hover:to-amber-600 text-black font-black rounded-xl text-xs uppercase tracking-wider transition-all shadow-lg shadow-gold/25 hover:scale-[1.01] flex items-center justify-center gap-2 cursor-pointer">
              <span>⚡ ${cfg.cta}</span>
              <span class="text-sm">🔒</span>
            </button>
          </form>

          <div class="text-[10px] text-white/50 text-center flex items-center justify-center gap-2 flex-wrap">
            <span>💳 Cashfree Secured</span>
            <span>&bull;</span>
            <span>7-Day Money-Back Guarantee</span>
            <span>&bull;</span>
            <span>Instant Access</span>
          </div>
        </div>
      `;

      // Bind plan switch buttons
      body.querySelector('#plan-btn-kundali')?.addEventListener('click', () => {
        selectedPlan = 'kundali_21';
        renderModalContent();
      });
      body.querySelector('#plan-btn-trial')?.addEventListener('click', () => {
        selectedPlan = 'trial';
        renderModalContent();
      });
      body.querySelector('#plan-btn-combo39')?.addEventListener('click', () => {
        selectedPlan = 'kundali_39';
        renderModalContent();
      });
      body.querySelector('#plan-btn-annual')?.addEventListener('click', () => {
        selectedPlan = 'annual';
        renderModalContent();
      });

      const form = body.querySelector('#payment-form');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = form.querySelector('#pay-submit-btn');
        const errBox = body.querySelector('#pay-error-msg');
        if (errBox) errBox.classList.add('hidden');

        const rawName = document.getElementById('pay-name')?.value || "";
        const rawEmail = document.getElementById('pay-email')?.value || "";
        const name = rawName.trim() || 'Heritage Explorer';
        const email = rawEmail.trim() || (name.toLowerCase().replace(/\s+/g, '') + '@pass.sanatana360.com');
        const phone = rawEmail.replace(/[^0-9]/g, '').length >= 10 ? rawEmail.replace(/[^0-9]/g, '') : "9876543210";

        // Save pending intent in localStorage
        localStorage.setItem('hs_user_name', name);
        localStorage.setItem('hs_user_email', email);
        if (!localStorage.getItem('hs_avatar')) localStorage.setItem('hs_avatar', '📜');
        localStorage.setItem('hs_pending_sub_plan', cfg.label);
        localStorage.setItem('hs_pending_order_time', String(Date.now()));

        // Set Loading UI
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = `<span>🔒 Opening Cashfree Gateway...</span><span class="animate-spin text-sm">⏳</span>`;
        }

        try {
          const res = await fetch('/api/create-cashfree-order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: name,
              email: email,
              phone: phone,
              plan: selectedPlan,
              amount: cfg.amount,
              order_note: isKundali
                ? `Vedic Remedy Kit (${localStorage.getItem('hs_last_prashna_wish') || 'Personal Wish'})`
                : (isCombo39 ? `2027 Kundali + Pooja Sankalpa + OTT Combo (${localStorage.getItem('hs_kundali39_meta') || 'Family Shield'})` :
                  (selectedPlan.startsWith('seva_') ? `Emotional Seva Card (${localStorage.getItem('hs_pending_seva_key') || selectedPlan})` : 'Sanatana360 VIP Pass')),
              frontendOrigin: window.location.origin
            })
          });

          const data = await res.json();
          if (data.order_id) {
            localStorage.setItem('hs_pending_order_id', data.order_id);
          }
          if (!res.ok || !data.payment_session_id) {
            throw new Error(data.error || 'Failed to initialize Cashfree payment gateway');
          }

          // Trigger Cashfree JS SDK v3
          if (typeof Cashfree !== 'undefined') {
            const cashfree = Cashfree({ mode: "production" });
            cashfree.checkout({
              paymentSessionId: data.payment_session_id,
              redirectTarget: "_self"
            });
          } else {
            // Direct payment link fallback
            window.location.href = `https://payments.cashfree.com/order/#${data.payment_session_id}`;
          }
        } catch (err) {
          console.error("Cashfree Order Init Error:", err);
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = `<span>⚡ ${cfg.cta}</span><span class="text-sm">🔒</span>`;
          }
          if (errBox) {
            errBox.textContent = err.message || "Unable to connect to Cashfree payment gateway. Please check your internet or try again.";
            errBox.classList.remove('hidden');
          } else {
            alert(err.message || "Payment gateway connection failed.");
          }
        }
      });
    };

    renderModalContent();
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    const closeBtn = modal.querySelector('.modal-close') || document.getElementById('close-quick-preview-btn');
    if (closeBtn) {
      closeBtn.onclick = (e) => {
        if (e) e.stopPropagation();
        if (typeof window.closePaymentModal === 'function') {
          window.closePaymentModal();
        } else {
          this.closeAllModals();
        }
      };
    }
  }

  checkPaymentStatus() {
    const urlParams = new URLSearchParams(window.location.search);
    const hasPaymentParam = urlParams.has('payment');
    const status = urlParams.get('payment');
    const orderId = urlParams.get('order_id') || localStorage.getItem('hs_pending_order_id') || "";
    
    // Clean query parameters from URL without reloading
    if (hasPaymentParam) {
      const cleanUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
      window.history.replaceState({ path: cleanUrl }, '', cleanUrl);
    }

    const activatePassLocally = (planName, verifiedOrderId, explicitDays = null) => {
      const savedName = localStorage.getItem('hs_user_name') || this.currentProfile || 'Scholar';
      const now = Date.now();
      const durationDays = explicitDays || DatabaseService.getPlanDurationDays(planName);
      this.isSubscribed = true;
      this.isLoggedIn = true;
      this.currentProfile = savedName;
      localStorage.setItem('hs_auth_logged_in', 'true');
      localStorage.setItem('hs_subscribed', 'true');
      localStorage.setItem('hs_subscribed_name', savedName);
      localStorage.setItem('hs_order_id', verifiedOrderId || orderId || ('order_' + now));
      localStorage.setItem('hs_sub_timestamp', String(now));
      localStorage.setItem('hs_sub_duration_days', String(durationDays));
      localStorage.setItem('hs_sub_date', new Date(now).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }));
      localStorage.removeItem('hs_sub_expired');
      localStorage.removeItem('hs_pending_order_id');
      localStorage.setItem('hs_sub_plan', planName || '7-Day Pass (₹29)');

      window.updateHeaderAuthState?.();
      this.renderHeader();
      this.renderSpotlight();
      this.renderContentRows();
      this.setupSubscriptionUI();
    };

    // Auto-Recovery Check: If user switched back from Paytm/UPI app to browser without query param
    const pendingOrderId = localStorage.getItem('hs_pending_order_id');
    const pendingOrderTime = parseInt(localStorage.getItem('hs_pending_order_time') || '0');
    const isRecentPending = pendingOrderId && (Date.now() - pendingOrderTime < 24 * 60 * 60 * 1000);

    if (hasPaymentParam) {
      if (status === 'success') {
        const urlAmount = urlParams.get('amount');
        const urlPlan = urlParams.get('plan') || '';
        let selectedPlanName = '7-Day Pass (₹29)';
        const isKundali21 = urlAmount === '21' && urlPlan !== 'seva_21';
        const isSevaCard = urlPlan.startsWith('seva_') || ['31', '41', '51'].includes(String(urlAmount));
        const isCombo39 = urlPlan === 'kundali_39' || urlAmount === '39';

        if (isKundali21) {
          selectedPlanName = '21-Day Remedy Kit (₹21)';
        } else if (isSevaCard) {
          selectedPlanName = `Sacred Blessing Card (₹${urlAmount || '31'})`;
        } else if (isCombo39) {
          selectedPlanName = '2027 Kundali + OTT Combo (₹39)';
        } else if (urlAmount === '399' || urlPlan === 'annual') {
          selectedPlanName = 'Annual VIP Pass (₹399/yr)';
        } else if (urlAmount === '29' || urlPlan === 'trial') {
          selectedPlanName = '7-Day Pass (₹29)';
        } else {
          selectedPlanName = localStorage.getItem('hs_pending_sub_plan') || '7-Day Pass (₹29)';
        }

        activatePassLocally(selectedPlanName, orderId);

        // Unlock Emotional Seva HD Card automatically whenever any Seva/Combo plan succeeds
        let unlockedSeva = null;
        if ((isSevaCard || isCombo39) && typeof window.unlockEmotionalSevaCard === 'function') {
          unlockedSeva = window.unlockEmotionalSevaCard(orderId, urlPlan || ('seva_' + (urlAmount || '31')));
        }

        // Show Success Dialog
        const modal = document.getElementById('payment-modal');
        if (modal) {
          const body = modal.querySelector('#payment-modal-body');
          const savedMantra = localStorage.getItem('hs_last_prashna_mantra') || 'ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः (Chant 108 times daily for 21 Days)';
          const savedWish = localStorage.getItem('hs_last_prashna_wish') || 'Prosperity, Harmony & Cosmic Clarity';
          body.innerHTML = `
            <div class="text-center p-6 sm:p-8 flex flex-col items-center justify-center min-h-[300px]">
              <div class="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 flex items-center justify-center text-3xl mb-4">✓</div>
              <h4 class="text-2xl font-bold text-white mb-2 font-serif">Payment Verified!</h4>
              <p class="text-sm text-emerald-400/90 font-medium mb-3">Your ${selectedPlanName} is now active.</p>
              <p class="text-xs text-white/50 mb-4">Order ID: <code class="font-mono text-gold bg-white/5 px-2 py-0.5 rounded">${orderId}</code></p>
              ${unlockedSeva ? `
                <div class="w-full max-w-sm p-4 rounded-2xl bg-[#121524] border border-emerald-400/50 text-center space-y-2.5 mb-5">
                  <div class="text-[10px] font-mono uppercase text-emerald-300 font-bold">🎁 Unwatermarked HD Card Unlocked!</div>
                  <p class="text-xs text-white/80">Your consecrated high-resolution PNG card is ready to save &amp; send on WhatsApp to your loved ones.</p>
                  <button type="button" id="seva-modal-download-btn" class="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 text-black font-black text-xs uppercase tracking-wide cursor-pointer">📥 Download HD Blessing Card (PNG)</button>
                </div>
              ` : (isKundali21 ? `
                <div class="w-full max-w-sm p-4 rounded-2xl bg-[#121524] border border-amber-400/40 text-left space-y-2 mb-5">
                  <div class="text-[10px] font-mono uppercase text-amber-300 font-bold">🔓 Consecrated Sankalpa (${savedWish}):</div>
                  <div class="text-sm font-bold text-amber-200">${savedMantra}</div>
                  <p class="text-[11px] text-white/75">Perform this mantra for 21 mornings after lighting a pure diya. Generate your full printable Kundali Blueprint Card now:</p>
                  <a href="kundali-remedy.html?payment=success&order_id=${encodeURIComponent(orderId)}" class="block w-full py-2.5 px-4 mt-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-black font-black text-xs text-center uppercase tracking-wide">Open Full Blueprint &amp; AI Pandit ➔</a>
                </div>
              ` : `
                <p class="text-xs text-white/60 mb-6 max-w-xs">Thank you! Your Premium Pass is fully active. Explore the entire heritage catalog unrestricted.</p>
              `)}
              <button id="payment-continue-btn" class="px-8 py-3 bg-white text-black hover:bg-white/90 font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer">Start Exploring</button>
            </div>
          `;
          
          body.querySelector('#seva-modal-download-btn')?.addEventListener('click', () => {
            if (unlockedSeva && unlockedSeva.download) unlockedSeva.download();
          });
          body.querySelector('#payment-continue-btn')?.addEventListener('click', () => {
            this.closeAllModals();
          });
          modal.classList.remove('hidden');
          modal.classList.add('flex');
        }
      } else if (status === 'pending' || status === 'failed') {
        // Show Pending / Auto-Verification Dialog (Never give up prematurely for UPI payments)
        const modal = document.getElementById('payment-modal');
        if (modal) {
          const body = modal.querySelector('#payment-modal-body');
          body.innerHTML = `
            <div class="text-center p-6 sm:p-8 flex flex-col items-center justify-center min-h-[320px]">
              <div class="w-14 h-14 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-400 flex items-center justify-center text-2xl mb-4 animate-pulse">⏳</div>
              <h4 class="text-xl sm:text-2xl font-bold text-white mb-2 font-serif">Verifying Payment with Bank</h4>
              <p class="text-xs sm:text-sm text-white/80 max-w-xs mb-2">If you completed payment in Paytm, GPay, or PhonePe, your bank is confirming the transaction.</p>
              ${orderId ? `<p class="text-[11px] text-gold/90 font-mono mb-4">Order ID: <code class="bg-white/10 px-2 py-0.5 rounded">${orderId}</code></p>` : ''}
              
              <div id="verify-live-status" class="text-xs text-emerald-400 font-mono mb-6 flex items-center justify-center gap-2">
                <span class="animate-spin text-sm">🔄</span>
                <span>Connecting to Cashfree & Syncing...</span>
              </div>

              <div class="flex flex-col sm:flex-row gap-2 w-full max-w-xs">
                <button type="button" id="payment-recheck-btn" class="flex-1 py-3 bg-gradient-to-r from-gold to-amber-500 hover:from-gold/90 text-black font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md shadow-gold/20">
                  🔄 Check Status Now
                </button>
                <button type="button" id="payment-close-pending-btn" class="py-3 px-4 bg-[#141826] hover:bg-white/10 text-white/70 font-bold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer">
                  Close
                </button>
              </div>
            </div>
          `;

          let checkAttempts = 0;
          const statusLabel = body.querySelector('#verify-live-status');
          const recheckBtn = body.querySelector('#payment-recheck-btn');

          const runStatusCheck = async () => {
            if (!orderId) return;
            checkAttempts++;
            if (statusLabel) statusLabel.innerHTML = `<span class="animate-spin text-sm">🔄</span> <span>Checking Cashfree (Attempt ${checkAttempts})...</span>`;

            try {
              const res = await fetch(`/api/validate-subscription?order_id=${encodeURIComponent(orderId)}&email=${encodeURIComponent(localStorage.getItem('hs_user_email') || '')}`);
              if (res.ok) {
                const data = await res.json();
                if (data.valid) {
                  activatePassLocally(data.plan, orderId);
                  if (body) {
                    body.innerHTML = `
                      <div class="text-center p-8 flex flex-col items-center justify-center min-h-[300px]">
                        <div class="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 flex items-center justify-center text-3xl mb-6">✓</div>
                        <h4 class="text-2xl font-bold text-white mb-2 font-serif">Payment Verified!</h4>
                        <p class="text-sm text-emerald-400/90 font-medium mb-4">Your ${data.plan} is now active.</p>
                        <p class="text-xs text-white/50 mb-3">Order ID: <code class="font-mono text-gold bg-white/5 px-2 py-0.5 rounded">${orderId}</code></p>
                        <p class="text-xs text-white/60 mb-8 max-w-xs">Thank you! Your Premium Pass is fully active. Explore the entire heritage catalog unrestricted.</p>
                        <button id="payment-continue-btn" class="px-8 py-3 bg-white text-black hover:bg-white/90 font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer">Start Exploring</button>
                      </div>
                    `;
                    body.querySelector('#payment-continue-btn')?.addEventListener('click', () => {
                      this.closeAllModals();
                    });
                  }
                  return true;
                }
              }
            } catch (err) {
              console.warn("Auto status check error:", err);
            }

            if (checkAttempts >= 6) {
              if (statusLabel) {
                statusLabel.innerHTML = `<span class="text-amber-300">Bank settlement in progress. If Paytm deducted ₹29, please click "Check Status Now" in a moment.</span>`;
              }
            }
            return false;
          };

          const pollTimer = setInterval(async () => {
            const confirmed = await runStatusCheck();
            if (confirmed || checkAttempts >= 6) {
              clearInterval(pollTimer);
            }
          }, 2000);

          recheckBtn?.addEventListener('click', async () => {
            recheckBtn.disabled = true;
            recheckBtn.innerHTML = `<span class="animate-spin text-sm">🔄</span> Checking...`;
            const confirmed = await runStatusCheck();
            recheckBtn.disabled = false;
            recheckBtn.innerHTML = `🔄 Check Status Now`;
          });

          body.querySelector('#payment-close-pending-btn')?.addEventListener('click', () => {
            clearInterval(pollTimer);
            this.closeAllModals();
          });

          modal.classList.remove('hidden');
          modal.classList.add('flex');
        }
      }
    } else if (!this.isSubscribed && isRecentPending) {
      // Auto-validate pending order in background
      fetch(`/api/validate-subscription?order_id=${encodeURIComponent(pendingOrderId)}&email=${encodeURIComponent(localStorage.getItem('hs_user_email') || '')}`)
        .then(r => r.json())
        .then(data => {
          if (data && data.valid) {
            activatePassLocally(data.plan, pendingOrderId);
            if (typeof window.showAuthToast === 'function') {
              window.showAuthToast('Payment Verified! Your ' + data.plan + ' is now active.', 'Pass Activated', '🎉');
            }
          }
        })
        .catch(() => {});
    }
  }

  // Handle premium locked prompts inside games/features
  setupProfileSelector() {
    const modal = document.getElementById('profile-modal');
    const accountModal = document.getElementById('user-account-modal');
    const authModal = document.getElementById('netflix-auth-modal');
    const trialModal = document.getElementById('trial-expiry-subscribe-modal');
    const headerAuthBtn = document.getElementById('header-auth-btn');
    const headerProfileDropdown = document.getElementById('header-profile-dropdown');

    // ── Check Login & Trial State ──
    this.isLoggedIn = localStorage.getItem('hs_auth_logged_in') === 'true';

    // Helper: Compute User Subscription & Trial Status
    const getAccountTrialStatus = () => {
      this.isSubscribed = DatabaseService.isSubscribed();
    DatabaseService.verifySubscriptionIntegrity();
      if (this.isSubscribed) {
        return { isSubscribed: true, daysLeft: DatabaseService.getDaysRemaining(), statusLabel: 'PRO Active' };
      }

      if (!this.isLoggedIn) {
        return { isGuest: true, statusLabel: 'Guest Explorer' };
      }

      // Check Free Trial Window (3 Days)
      const TRIAL_DAYS = 3;
      let regTime = parseInt(localStorage.getItem('hs_account_created_timestamp') || localStorage.getItem('hs_free_trial_start') || '0');
      if (!regTime) {
        regTime = Date.now();
        localStorage.setItem('hs_account_created_timestamp', String(regTime));
        localStorage.setItem('hs_free_trial_start', String(regTime));
      }

      const msPassed = Date.now() - regTime;
      const daysPassed = Math.floor(msPassed / (1000 * 60 * 60 * 24));
      const trialDaysLeft = Math.max(0, TRIAL_DAYS - daysPassed);

      if (daysPassed < TRIAL_DAYS) {
        return {
          isTrialActive: true,
          dayNumber: daysPassed + 1,
          trialDaysLeft: trialDaysLeft,
          totalTrialDays: TRIAL_DAYS,
          statusLabel: 'Trial Day ' + (daysPassed + 1) + ' of 3'
        };
      } else {
        return {
          isTrialExpired: true,
          daysPassed: daysPassed,
          statusLabel: 'Trial Expired'
        };
      }
    };

    const renderHeaderProfile = () => {
      this.isLoggedIn = localStorage.getItem('hs_auth_logged_in') === 'true';
      const trialInfo = getAccountTrialStatus();

      const avatarEl = document.getElementById('active-profile-avatar');
      const nameEl = document.getElementById('active-profile-name');
      const greetingEl = document.getElementById('hero-sub-prompt');
      const subBadge = document.getElementById('header-sub-badge');
      const dropdownSubCard = document.getElementById('dropdown-sub-status-card');
      const dropdownSubDays = document.getElementById('dropdown-sub-days');
      const dropdownSubPill = document.getElementById('dropdown-sub-pill');
      const dropdownSubPercent = document.getElementById('dropdown-sub-percent');
      const dropdownSubExpiry = document.getElementById('dropdown-sub-expiry');

      const savedName = localStorage.getItem('hs_user_name') || this.currentProfile || (this.isLoggedIn ? 'Scholar' : 'Guest');
      const savedAvatar = localStorage.getItem('hs_avatar') || this.currentProfileAvatar || (this.isLoggedIn ? '📜' : '👤');

      if (avatarEl) {
        if (savedAvatar && (savedAvatar.startsWith('http://') || savedAvatar.startsWith('https://') || savedAvatar.startsWith('data:image'))) {
          avatarEl.innerHTML = `<img src="${savedAvatar}" alt="Avatar" class="w-6 h-6 rounded-full object-cover inline-block border border-gold/40 shadow-sm" referrerpolicy="no-referrer">`;
        } else {
          avatarEl.textContent = savedAvatar;
        }
      }
      if (nameEl) nameEl.textContent = savedName;

      const mobAvatarEl = document.getElementById('mobile-avatar-icon');
      const mobNameEl = document.getElementById('mobile-profile-name');
      const mobBadgeEl = document.getElementById('mobile-sub-badge');
      const mobileProfBtn = document.getElementById('mobile-profile-btn');

      if (mobAvatarEl) {
        if (savedAvatar && (savedAvatar.startsWith('http://') || savedAvatar.startsWith('https://') || savedAvatar.startsWith('data:image'))) {
          mobAvatarEl.innerHTML = `<img src="${savedAvatar}" alt="Avatar" class="w-6 h-6 rounded-full object-cover inline-block border border-gold/40" referrerpolicy="no-referrer">`;
        } else {
          mobAvatarEl.textContent = savedAvatar;
        }
      }
      if (mobNameEl) mobNameEl.textContent = this.isLoggedIn ? savedName : 'Guest Explorer';

      if (trialInfo.isSubscribed) {
        if (mobBadgeEl) mobBadgeEl.textContent = 'PRO ACTIVE • ' + trialInfo.daysLeft + 'd';
      } else if (trialInfo.isTrialActive) {
        if (mobBadgeEl) mobBadgeEl.textContent = '✨ FREE TRIAL • Day ' + trialInfo.dayNumber + ' of 3';
      } else if (trialInfo.isTrialExpired) {
        if (mobBadgeEl) mobBadgeEl.textContent = '⚡ TRIAL ENDED • Upgrade Pass';
      } else {
        if (mobBadgeEl) mobBadgeEl.textContent = 'Free Guest Explorer';
      }

      if (mobileProfBtn) {
        mobileProfBtn.innerHTML = this.isLoggedIn ? 'Manage Account' : '🔑 Sign In';
      }

      // Toggle Header Auth vs Profile Dropdown Button
      if (this.isLoggedIn) {
        if (headerAuthBtn) {
          headerAuthBtn.classList.add('hidden');
          headerAuthBtn.style.display = 'none';
        }
        if (headerProfileDropdown) {
          headerProfileDropdown.classList.remove('hidden');
          headerProfileDropdown.style.display = 'block';
        }
      } else {
        if (headerAuthBtn) {
          headerAuthBtn.classList.remove('hidden');
          headerAuthBtn.style.display = 'inline-flex';
        }
        if (headerProfileDropdown) {
          headerProfileDropdown.classList.add('hidden');
          headerProfileDropdown.style.display = 'none';
        }
      }

      if (subBadge) {
        if (trialInfo.isSubscribed) {
          subBadge.classList.remove('hidden');
          subBadge.className = "text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm";
          subBadge.innerHTML = '👑 PRO <span class="opacity-90 font-mono text-[7px] ml-0.5">• ' + trialInfo.daysLeft + 'd</span>';
          subBadge.title = 'PRO Pass Active • ' + trialInfo.daysLeft + ' Days Left';
        } else if (trialInfo.isTrialActive) {
          subBadge.classList.remove('hidden');
          subBadge.className = "text-[9px] font-mono font-bold bg-gold/20 text-amber-300 border border-gold/40 px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm animate-pulse";
          subBadge.innerHTML = '✨ TRIAL <span class="opacity-90 font-mono text-[7px] ml-0.5">• Day ' + trialInfo.dayNumber + '/3</span>';
          subBadge.title = 'Free Trial Active • Day ' + trialInfo.dayNumber + ' of 3';
        } else if (trialInfo.isTrialExpired) {
          subBadge.classList.remove('hidden');
          subBadge.className = "text-[9px] font-mono font-bold bg-red-500/20 text-red-300 border border-red-500/40 px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm";
          subBadge.innerHTML = '⚡ UPGRADE PASS';
          subBadge.title = 'Trial Concluded • Upgrade to Annual Pass';
        } else {
          subBadge.classList.add('hidden');
        }
      }

      if (dropdownSubCard) {
        if (trialInfo.isSubscribed) {
          const v = DatabaseService.getValidityWindow();
          dropdownSubCard.className = "p-3 rounded-xl bg-gradient-to-r from-gold/15 to-emerald-500/15 border border-gold/40 mb-1";
          if (dropdownSubPill) {
            dropdownSubPill.className = "text-[8px] font-mono font-bold text-emerald-400 bg-emerald-500/20 px-1.5 py-0.5 rounded uppercase";
            dropdownSubPill.textContent = v.totalDays >= 365 ? "ANNUAL VIP" : (v.totalDays === 30 ? "MONTHLY PASS" : "PRO ACTIVE");
          }
          if (dropdownSubDays) {
            dropdownSubDays.className = "text-emerald-300 font-mono font-bold";
            dropdownSubDays.textContent = `${v.daysLeft} of ${v.totalDays} Days Left`;
          }
          if (dropdownSubPercent) {
            dropdownSubPercent.textContent = v.pct + "% left";
          }
          if (dropdownSubExpiry) {
            dropdownSubExpiry.innerHTML = `<span class="block mt-1 text-[9.5px] leading-snug text-white/80">📅 Start: <strong class="text-white">${v.startDateStr}</strong><br>🏁 End: <strong class="text-gold">${v.endDateStr}</strong></span>`;
          }
        } else if (trialInfo.isTrialActive) {
          const regTs = parseInt(localStorage.getItem('hs_account_created_timestamp') || localStorage.getItem('hs_free_trial_start') || String(Date.now()), 10);
          const trialEndTs = regTs + (3 * 24 * 60 * 60 * 1000);
          const tStartStr = new Date(regTs).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
          const tEndStr = new Date(trialEndTs).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
          dropdownSubCard.className = "p-3 rounded-xl bg-gradient-to-r from-gold/20 via-amber-500/15 to-transparent border border-gold/40 mb-1";
          if (dropdownSubPill) {
            dropdownSubPill.className = "text-[8px] font-mono font-bold text-amber-300 bg-amber-500/25 px-1.5 py-0.5 rounded uppercase";
            dropdownSubPill.textContent = "FREE TRIAL ACTIVE";
          }
          if (dropdownSubDays) {
            dropdownSubDays.className = "text-amber-300 font-mono font-bold";
            dropdownSubDays.textContent = "Day " + trialInfo.dayNumber + " of " + trialInfo.totalTrialDays;
          }
          if (dropdownSubPercent) dropdownSubPercent.textContent = trialInfo.trialDaysLeft + "d left";
          if (dropdownSubExpiry) dropdownSubExpiry.innerHTML = `<span class="block mt-1 text-[9.5px] leading-snug text-white/80">📅 Start: <strong class="text-white">${tStartStr}</strong> &bull; 🏁 End: <strong class="text-amber-300">${tEndStr}</strong></span>`;
        } else {
          dropdownSubCard.className = "p-3 rounded-xl bg-[#141826] border border-white/10 mb-1";
          if (dropdownSubPill) {
            dropdownSubPill.className = "text-[8px] font-mono font-bold text-amber-300 bg-amber-500/20 px-1.5 py-0.5 rounded uppercase";
            dropdownSubPill.textContent = trialInfo.isTrialExpired ? "TRIAL EXPIRED" : "FREE EXPLORER";
          }
          if (dropdownSubDays) {
            dropdownSubDays.className = "text-white font-sans font-bold";
            dropdownSubDays.textContent = trialInfo.isTrialExpired ? "Upgrade Pass" : "Free Access";
          }
          if (dropdownSubPercent) dropdownSubPercent.textContent = "₹399/yr";
          if (dropdownSubExpiry) dropdownSubExpiry.textContent = "Unlock 200+ sagas & 40+ Live Temples";
        }
      }

      if (greetingEl) {
        if (trialInfo.isSubscribed) {
          greetingEl.textContent = 'Pranam, ' + savedName + '! Your Premium Pass has ' + trialInfo.daysLeft + ' days left.';
        } else if (trialInfo.isTrialActive) {
          greetingEl.textContent = 'Pranam, ' + savedName + '! Free VIP Trial Day ' + trialInfo.dayNumber + ' of 3 Active.';
        } else if (this.isLoggedIn) {
          greetingEl.textContent = 'Welcome back, ' + savedName + '! Upgrade to unlock unrestricted access.';
        } else {
          greetingEl.textContent = 'Welcome! Unveil the secrets of antiquity & 40+ Live Temples.';
        }
      }
    };

    renderHeaderProfile();

    // ── Automated Smart Trial Expiry Popup Trigger ──
    const checkAndTriggerTrialPopup = () => {
      const trialInfo = getAccountTrialStatus();
      if (trialInfo.isTrialExpired && !trialInfo.isSubscribed) {
        const alreadyPromptedSession = sessionStorage.getItem('hs_trial_popup_shown_session');
        if (!alreadyPromptedSession) {
          sessionStorage.setItem('hs_trial_popup_shown_session', 'true');
          const tModal = document.getElementById('trial-expiry-subscribe-modal');
          if (tModal) {
            tModal.classList.remove('hidden');
            tModal.classList.add('flex');
            tModal.style.display = 'flex';
          }
        }
      }
    };

    // Check after 5 seconds of browsing
    setTimeout(checkAndTriggerTrialPopup, 5000);

    // Expose Auth Modal Methods Globally & on Instance
    this.openAuthModal = window.openAuthModal;
    this.requestLogout = window.requestLogout;
    this.confirmSignOut = window.confirmSignOut;
    this.cancelSignOut = window.cancelSignOut;
    this.showAuthToast = window.showAuthToast;
    this.closeAuthModal = window.closeAuthModal;
    this.switchAuthTab = window.switchAuthTab;
    this.getAccountTrialStatus = getAccountTrialStatus;
    this.renderHeaderProfile = renderHeaderProfile;

    if (headerAuthBtn) {
      headerAuthBtn.onclick = () => window.openAuthModal('signin');
    }

    const closeAuthBtn = document.getElementById('close-auth-modal-btn');
    if (closeAuthBtn) closeAuthBtn.onclick = window.closeAuthModal;

    const tabSignInBtn = document.getElementById('auth-tab-signin');
    const tabRegBtn = document.getElementById('auth-tab-register');
    if (tabSignInBtn) tabSignInBtn.onclick = () => window.switchAuthTab('signin');
    if (tabRegBtn) tabRegBtn.onclick = () => window.switchAuthTab('register');

    const switchToReg = document.getElementById('auth-switch-to-register');
    const switchToSign = document.getElementById('auth-switch-to-signin');
    if (switchToReg) switchToReg.onclick = () => window.switchAuthTab('register');
    if (switchToSign) switchToSign.onclick = () => window.switchAuthTab('signin');

    // Password Eye Icon Toggles
    document.querySelectorAll('.pwd-toggle-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const input = btn.closest('.relative')?.querySelector('input');
        if (input && typeof window.togglePasswordVisibility === 'function') {
          window.togglePasswordVisibility(input, btn);
        }
      };
    });

    // ── Submit Sign In Form ──
    const handleSignIn = (e) => {
      if (e) e.preventDefault();
      const email = (document.getElementById('auth-signin-email')?.value || '').trim();
      const pwd = (document.getElementById('auth-signin-pwd')?.value || '').trim();

      if (!email) {
        alert('Please enter your email or mobile number.');
        return;
      }

      const nameFromEmail = email.split('@')[0];
      const formattedName = nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1);

      localStorage.setItem('hs_auth_logged_in', 'true');
      localStorage.setItem('hs_user_name', formattedName || 'Scholar');
      localStorage.setItem('hs_user_email', email);
      if (pwd) localStorage.setItem('hs_user_pwd', pwd);
      if (!localStorage.getItem('hs_avatar')) localStorage.setItem('hs_avatar', '📜');

      this.isLoggedIn = true;
      this.currentProfile = formattedName || 'Scholar';
      this.currentProfileAvatar = localStorage.getItem('hs_avatar') || '📜';

      window.updateHeaderAuthState();
      renderHeaderProfile();
      this.renderSpotlight();
      this.renderContentRows();
      this.setupSubscriptionUI();
      window.closeAuthModal();

      if (typeof window.showAuthToast === 'function') {
        window.showAuthToast('Welcome back, ' + formattedName + '! Your library is ready.', 'Login Successful', '✨');
      } else {
        alert('✨ Welcome to Sanatana360, ' + formattedName + '!');
      }
    };

    const signInForm = document.getElementById('netflix-signin-form');
    if (signInForm) {
      signInForm.onsubmit = handleSignIn;
    }
    const signInSubmitBtn = document.getElementById('auth-signin-submit-btn');
    if (signInSubmitBtn) {
      signInSubmitBtn.onclick = handleSignIn;
    }

    // ── Fast 1-Click Persona Login Buttons ──
    document.querySelectorAll('.fast-login-btn').forEach(btn => {
      btn.onclick = () => {
        const name = btn.getAttribute('data-name') || 'Scholar';
        const avatar = btn.getAttribute('data-avatar') || '📜';

        localStorage.setItem('hs_auth_logged_in', 'true');
        localStorage.setItem('hs_user_name', name);
        localStorage.setItem('hs_avatar', avatar);

        this.isLoggedIn = true;
        this.currentProfile = name;
        this.currentProfileAvatar = avatar;

        window.updateHeaderAuthState();
        renderHeaderProfile();
        this.renderSpotlight();
        this.renderContentRows();
        this.setupSubscriptionUI();
        window.closeAuthModal();
        if (typeof window.showAuthToast === 'function') {
          window.showAuthToast('Welcome back, ' + name + '! Switched persona successfully.', 'Login Successful', '✨');
        }
      };
    });

    // ── Open Account Modal Helper ──
    const openAccountModal = (initialTab = 'profile') => {
      if (!accountModal) return;

      const trialInfo = getAccountTrialStatus();
      const currentName = localStorage.getItem('hs_user_name') || this.currentProfile || 'Scholar';
      const currentAvatar = localStorage.getItem('hs_avatar') || this.currentProfileAvatar || '📜';
      const currentPwd = localStorage.getItem('hs_user_pwd') || '';
      const orderId = localStorage.getItem('hs_order_id') || '';

      const nameInput = document.getElementById('acc-name-input');
      const pwdInput = document.getElementById('acc-password-input');
      const avatarPreview = document.getElementById('account-modal-avatar-preview');
      const displayName = document.getElementById('account-modal-display-name');
      const subBadgeModal = document.getElementById('account-modal-sub-badge');

      if (nameInput) nameInput.value = currentName === 'Guest' ? '' : currentName;
      if (pwdInput) pwdInput.value = currentPwd;
      if (avatarPreview) {
        if (currentAvatar && (currentAvatar.startsWith('http://') || currentAvatar.startsWith('https://') || currentAvatar.startsWith('data:image'))) {
          avatarPreview.innerHTML = `<img src="${currentAvatar}" alt="Avatar" class="w-full h-full rounded-2xl object-cover" referrerpolicy="no-referrer">`;
        } else {
          avatarPreview.textContent = currentAvatar || '📜';
        }
      }
      if (displayName) displayName.textContent = currentName;

      if (subBadgeModal) {
        if (trialInfo.isSubscribed) {
          subBadgeModal.innerHTML = '<span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span><span class="text-emerald-400 font-bold">✨ Premium Pass Active • ' + trialInfo.daysLeft + ' Days Left</span>';
        } else if (trialInfo.isTrialActive) {
          subBadgeModal.innerHTML = '<span class="w-2 h-2 rounded-full bg-gold animate-pulse"></span><span class="text-gold font-bold">✨ Free Trial • Day ' + trialInfo.dayNumber + ' of 3</span>';
        } else {
          subBadgeModal.innerHTML = '<span class="w-2 h-2 rounded-full bg-red-400"></span><span class="text-red-300 font-bold">⚡ Free Explorer (Trial Ended)</span>';
        }
      }

            // Populate Plan Details Card
      const planCard = document.getElementById('plan-details-card');
      if (planCard) {
        if (trialInfo.isSubscribed) {
          const v = DatabaseService.getValidityWindow();
          const currentPlan = v.plan || '7-Day Pass (₹29)';
          const totalDays = v.totalDays;
          const daysLeft = v.daysLeft;
          const daysPassed = Math.min(totalDays, Math.max(0, totalDays - daysLeft));
          const progressPercent = v.pct;
          const startDateStr = v.startDateStr;
          const endDateStr = v.endDateStr;

          const planTitle = totalDays >= 365 ? '👑 Annual VIP Pass' : (currentPlan.includes('Combo') || currentPlan.includes('39') ? '🌟 2027 Kundali + OTT Combo' : (totalDays === 30 ? '🪔 Sacred Blessing Pass' : '⚡ 7-Day All-Access Pass'));
          const planPrice = totalDays >= 365 ? '₹399 / Year (365 Days Unrestricted Access)' : (currentPlan.includes('Combo') ? '₹39 Combo (Report + 7-Day OTT)' : (totalDays === 30 ? currentPlan : '₹29 Total (7 Days Unlimited VIP Access)'));
          const badgeText = totalDays >= 365 ? 'ANNUAL VIP ACTIVE' : (totalDays === 30 ? 'MONTHLY PASS ACTIVE' : '7-DAY PASS ACTIVE');

          planCard.innerHTML = `
            <div class="flex items-center justify-between border-b border-gold/20 pb-3">
              <div>
                <span class="text-[9px] uppercase tracking-widest text-gold font-mono font-bold block">Current Active Plan</span>
                <h4 class="text-base font-bold text-white font-serif">${planTitle}</h4>
              </div>
              <span class="text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                <span>${badgeText}</span>
              </span>
            </div>

            <!-- Live Days Countdown Badge -->
            <div class="bg-gradient-to-r from-amber-500/20 via-gold/15 to-emerald-500/20 border border-gold/40 rounded-2xl p-4 space-y-3 shadow-inner">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-gold/25 border border-gold/50 flex items-center justify-center text-xl flex-shrink-0 shadow-sm">
                    ⏳
                  </div>
                  <div>
                    <span class="text-[10px] uppercase tracking-widest text-gold font-mono font-bold block">Pass Validity</span>
                    <span class="text-base font-extrabold text-white font-mono">${daysLeft} Days Left</span>
                  </div>
                </div>
                <div class="text-right">
                  <span class="text-[9px] text-emerald-400 uppercase font-mono font-bold block">Access Level</span>
                  <span class="text-xs font-bold text-white/90 font-mono">Full VIP Access</span>
                </div>
              </div>

              <!-- Start Date & End Date Grid -->
              <div class="grid grid-cols-2 gap-2 pt-1 border-t border-white/10">
                <div class="bg-[#0c0e17] p-2.5 rounded-xl border border-white/10">
                  <span class="text-[9px] text-white/50 uppercase tracking-wider font-mono block">📅 Start Date</span>
                  <span class="text-xs font-bold text-white font-mono">${startDateStr}</span>
                </div>
                <div class="bg-[#0c0e17] p-2.5 rounded-xl border border-gold/30">
                  <span class="text-[9px] text-gold/80 uppercase tracking-wider font-mono block">🏁 End Date (Expiry)</span>
                  <span class="text-xs font-bold text-gold font-mono">${endDateStr}</span>
                </div>
              </div>

              <!-- Animated Validity Progress Bar -->
              <div class="space-y-1 pt-1">
                <div class="flex justify-between text-[9px] font-mono text-white/60">
                  <span>Day ${daysPassed} of ${totalDays}</span>
                  <span class="text-emerald-400 font-bold">${progressPercent}% remaining</span>
                </div>
                <div class="w-full h-2.5 bg-[#0c0e17] rounded-full overflow-hidden border border-white/10 p-0.5">
                  <div class="h-full bg-gradient-to-r from-gold via-amber-400 to-emerald-400 rounded-full transition-all duration-500" style="width: ${Math.max(3, progressPercent)}%;"></div>
                </div>
              </div>
            </div>
            
            <!-- Activation Order Details -->
            <div class="space-y-2 text-xs text-white/80">
              <div class="flex items-center justify-between bg-[#0c0e17] p-3 rounded-xl border border-white/10 font-mono">
                <span class="text-white/60 text-[11px]">Order ID:</span>
                <div class="flex items-center gap-2">
                  <span class="text-gold font-bold text-[11px] select-all truncate max-w-[140px] sm:max-w-none">${orderId || 'Verified Cashfree Pass'}</span>
                  <button id="copy-order-id-btn" class="px-2.5 py-1 bg-white/10 hover:bg-gold hover:text-black rounded-lg text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer" title="Copy ID">Copy</button>
                </div>
              </div>

              <div class="flex justify-between py-1 text-[11px]">
                <span class="text-white/60">Membership Plan:</span>
                <span class="font-bold text-gold font-mono">${planPrice}</span>
              </div>
            </div>

            <div class="p-3 bg-emerald-500/10 border border-emerald-500/25 rounded-xl text-[11px] text-emerald-300 leading-relaxed">
              🎉 <strong>All Sagas & Live Streams Unlocked:</strong> Enjoy 40+ 24/7 Live Darshanas, 26 Granths, 105+ Blogs, and Learning Arenas.
            </div>
          `;

          const copyBtn = planCard.querySelector('#copy-order-id-btn');
          if (copyBtn) {
            copyBtn.onclick = () => {
              navigator.clipboard.writeText(orderId || 'Verified Cashfree Pass');
              copyBtn.textContent = 'Copied!';
              setTimeout(() => { copyBtn.textContent = 'Copy'; }, 2000);
            };
          }
        } else if (trialInfo.isTrialActive) {
          const regTimestamp = parseInt(localStorage.getItem('hs_account_created_timestamp') || localStorage.getItem('hs_free_trial_start') || String(Date.now()));
          const trialExpiry = regTimestamp + (3 * 24 * 60 * 60 * 1000);
          const trialStartStr = new Date(regTimestamp).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
          const trialEndStr = new Date(trialExpiry).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });

          planCard.innerHTML = `
            <div class="flex items-center justify-between border-b border-gold/20 pb-3">
              <div>
                <span class="text-[9px] uppercase tracking-widest text-gold font-mono font-bold block">Current Plan</span>
                <h4 class="text-base font-bold text-white font-serif">3-Day Free VIP Trial</h4>
              </div>
              <button type="button" onclick="window.syncUserPayment()" class="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-emerald-500/25 hover:bg-emerald-500/40 text-emerald-300 border border-emerald-500/50 flex items-center gap-1 cursor-pointer transition-all shadow-sm" title="Click to verify UPI/Bank payment">
          <span>⚡ Sync Payment</span>
        </button>
        <span class="text-xs font-mono font-bold px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                <span>TRIAL ACTIVE</span>
              </span>
            </div>

            <div class="bg-gradient-to-r from-amber-500/15 via-gold/10 to-transparent border border-gold/30 rounded-2xl p-4 space-y-3">
              <div class="flex items-center justify-between">
                <div>
                  <span class="text-[10px] uppercase tracking-widest text-gold font-mono font-bold block">Trial Progress</span>
                  <span class="text-base font-extrabold text-white font-mono">Day ${trialInfo.dayNumber} of 3 (${trialInfo.trialDaysLeft}d left)</span>
                </div>
                <div class="text-right">
                  <span class="text-[9px] text-amber-300 uppercase font-mono font-bold block">Expiry</span>
                  <span class="text-xs font-bold text-white/90 font-mono">${trialEndStr}</span>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-2 pt-1 border-t border-white/10">
                <div class="bg-[#0c0e17] p-2.5 rounded-xl border border-white/10">
                  <span class="text-[9px] text-white/50 uppercase tracking-wider font-mono block">📅 Start Date</span>
                  <span class="text-xs font-bold text-white font-mono">${trialStartStr}</span>
                </div>
                <div class="bg-[#0c0e17] p-2.5 rounded-xl border border-amber-400/30">
                  <span class="text-[9px] text-amber-300/80 uppercase tracking-wider font-mono block">🏁 End Date (Expiry)</span>
                  <span class="text-xs font-bold text-amber-300 font-mono">${trialEndStr}</span>
                </div>
              </div>
              <div class="w-full h-2 bg-[#0c0e17] rounded-full overflow-hidden border border-white/10">
                <div class="h-full bg-gradient-to-r from-amber-500 to-gold rounded-full" style="width: ${Math.round((trialInfo.trialDaysLeft / 3) * 100)}%;"></div>
              </div>
            </div>

            <div class="pt-2 space-y-2">
              <p class="text-xs text-white/70">Upgrade your pass to ensure uninterrupted access to all sagas & 40+ Live Temples:</p>
              <div class="grid grid-cols-2 gap-2">
                <button type="button" id="modal-pass-trial-btn" class="py-3 px-2 bg-gradient-to-r from-gold to-amber-500 hover:from-gold/90 text-black font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md shadow-gold/20">
                  ⚡ 7-Day Pass (₹29)
                </button>
                <button type="button" id="modal-pass-annual-btn" class="py-3 px-2 bg-[#141826] hover:bg-gold hover:text-black border border-gold/40 text-gold font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer">
                  👑 Annual VIP (₹399)
                </button>
              </div>
            </div>
          `;

          planCard.querySelector('#modal-pass-trial-btn')?.addEventListener('click', () => {
            accountModal.classList.add('hidden');
            accountModal.classList.remove('flex');
            this.openPaymentModal('trial');
          });
          planCard.querySelector('#modal-pass-annual-btn')?.addEventListener('click', () => {
            accountModal.classList.add('hidden');
            accountModal.classList.remove('flex');
            this.openPaymentModal('annual');
          });
        } else {
          planCard.innerHTML = `
            <div class="text-center py-4 space-y-3">
              <span class="text-4xl block">🏛️</span>
              <h4 class="text-base font-bold text-white font-serif">Unlock Sanatana360 VIP Pass</h4>
              <p class="text-xs text-white/60 max-w-xs mx-auto">Get unrestricted access to all 200+ documentaries, audiobooks, and 40+ 24/7 Live Temples.</p>
              <div class="grid grid-cols-2 gap-2 pt-2">
                <button type="button" id="modal-pass-trial-btn2" class="py-3 px-2 bg-gradient-to-r from-gold to-amber-500 hover:from-gold/90 text-black font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md shadow-gold/20">
                  ⚡ 7-Day Pass (₹29)
                </button>
                <button type="button" id="modal-pass-annual-btn2" class="py-3 px-2 bg-[#141826] hover:bg-gold hover:text-black border border-gold/40 text-gold font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer">
                  👑 Annual VIP (₹399)
                </button>
              </div>
            </div>
          `;

          planCard.querySelector('#modal-pass-trial-btn2')?.addEventListener('click', () => {
            accountModal.classList.add('hidden');
            accountModal.classList.remove('flex');
            this.openPaymentModal('trial');
          });
          planCard.querySelector('#modal-pass-annual-btn2')?.addEventListener('click', () => {
            accountModal.classList.add('hidden');
            accountModal.classList.remove('flex');
            this.openPaymentModal('annual');
          });
              }
      }

      // Switch Tab Handler
      const switchAccTab = (tab) => {
        ['profile', 'plan', 'restore'].forEach(t => {
          const btn = document.getElementById(`acc-tab-${t}`);
          const panel = document.getElementById(`acc-panel-${t}`);
          if (btn && panel) {
            if (t === tab) {
              btn.className = "acc-nav-tab py-2.5 rounded-xl bg-gold text-black transition-all shadow-md flex items-center justify-center gap-1.5 font-extrabold";
              panel.classList.remove('hidden');
            } else {
              btn.className = "acc-nav-tab py-2.5 rounded-xl text-white/70 hover:text-white transition-all flex items-center justify-center gap-1.5 font-bold";
              panel.classList.add('hidden');
            }
          }
        });
      };

      switchAccTab(initialTab);

      // Bind Tab Buttons
      const tabProf = document.getElementById('acc-tab-profile');
      const tabPlan = document.getElementById('acc-tab-plan');
      const tabRest = document.getElementById('acc-tab-restore');

      if (tabProf) tabProf.onclick = () => switchAccTab('profile');
      if (tabPlan) tabPlan.onclick = () => switchAccTab('plan');
      if (tabRest) tabRest.onclick = () => switchAccTab('restore');

      // Bind Restore Pass Button in Tab 3
      const restoreSubmitBtn = document.getElementById('submit-restore-btn');
      if (restoreSubmitBtn) {
        restoreSubmitBtn.onclick = async () => {
          const uInput = document.getElementById('restore-user-input');
          const pInput = document.getElementById('restore-pwd-input');
          const oInput = document.getElementById('restore-order-input');

          const userVal = uInput ? uInput.value.trim() : '';
          const orderVal = oInput ? oInput.value.trim() : '';

          if (userVal) {
            if (userVal.includes('@')) {
              localStorage.setItem('hs_user_email', userVal);
            } else {
              localStorage.setItem('hs_user_name', userVal);
            }
          }
          if (orderVal) {
            localStorage.setItem('hs_order_id', orderVal);
          }

          restoreSubmitBtn.disabled = true;
          restoreSubmitBtn.innerHTML = '<span>⚡ Verifying with Bank & Cashfree...</span>';

          const success = await window.syncUserPayment(true);
          restoreSubmitBtn.disabled = false;
          restoreSubmitBtn.innerHTML = 'Restore Premium Pass';

          if (success) {
            renderHeaderProfile();
            if (typeof switchAccTab === 'function') switchAccTab('plan');
          }
        };
      }


      // Bind Avatar Options
      accountModal.querySelectorAll('.avatar-opt').forEach(btn => {
        btn.onclick = () => {
          const av = btn.getAttribute('data-avatar');
          this.currentProfileAvatar = av;
          localStorage.setItem('hs_avatar', av);
          if (avatarPreview) avatarPreview.textContent = av;
          renderHeaderProfile();
        };
      });

      // Show Modal
      accountModal.classList.remove('hidden');
      accountModal.classList.add('flex');
    };

    // Bind Open Profile / Account Button
    const openProfBtn = document.getElementById('open-profile-btn');
    if (openProfBtn) {
      openProfBtn.onclick = () => openAccountModal('profile');
    }

    const menuAccBtn = document.getElementById('menu-account-btn');
    if (menuAccBtn) {
      menuAccBtn.onclick = () => openAccountModal('profile');
    }

    const mobileProfBtn = document.getElementById('mobile-profile-btn');
    if (mobileProfBtn) {
      mobileProfBtn.onclick = () => {
        if (this.isLoggedIn) {
          openAccountModal('profile');
        } else {
          window.openAuthModal('signin');
        }
      };
    }

    // ── Save Profile Details ──
    const saveProfBtn = document.getElementById('save-account-profile-btn');
    if (saveProfBtn) {
      saveProfBtn.onclick = () => {
        const nameInput = document.getElementById('acc-name-input');
        const pwdInput = document.getElementById('acc-password-input');
        const toast = document.getElementById('account-toast-msg');

        if (nameInput && nameInput.value.trim()) {
          const newName = nameInput.value.trim();
          this.currentProfile = newName;
          localStorage.setItem('hs_user_name', newName);
        }

        if (pwdInput && pwdInput.value.trim()) {
          localStorage.setItem('hs_user_pwd', pwdInput.value.trim());
        }

        window.updateHeaderAuthState();
        renderHeaderProfile();

        if (toast) {
          toast.textContent = "Saved ✓";
          toast.classList.remove('opacity-0');
          setTimeout(() => { toast.classList.add('opacity-0'); }, 1500);
        }
      };
    }

    // ── Robust Sign Out Handler (Interactive Modal Confirmation) ──
    const handleLogout = () => {
      if (typeof window.requestLogout === 'function') {
        window.requestLogout();
      } else {
        window.confirmSignOut();
      }
    };

    this.handleLogout = handleLogout;
    window.handleLogout = handleLogout;

    const logoutBtn = document.getElementById('account-logout-btn');
    const menuLogoutBtn = document.getElementById('menu-logout-btn');
    if (logoutBtn) logoutBtn.onclick = handleLogout;
    if (menuLogoutBtn) menuLogoutBtn.onclick = handleLogout;

    // ── Close Account Modal ──
    const closeAccBtn = document.getElementById('close-account-modal-btn');
    if (closeAccBtn && accountModal) {
      closeAccBtn.onclick = () => {
        accountModal.classList.add('hidden');
        accountModal.classList.remove('flex');
      };
    }

    // ── Persona Switcher Modal ──
    const switchBtn = document.getElementById('switch-profile-btn');
    if (switchBtn && modal) {
      switchBtn.onclick = () => {
        if (accountModal) {
          accountModal.classList.add('hidden');
          accountModal.classList.remove('flex');
        }
        modal.classList.remove('hidden');
        modal.classList.add('flex');
      };
    }

    // Bind Persona Selection Cards
    if (modal) {
      modal.querySelectorAll('.profile-card').forEach(card => {
        card.onclick = () => {
          const profile = card.getAttribute('data-profile');
          const avatar = card.getAttribute('data-avatar');

          this.currentProfile = profile;
          this.currentProfileAvatar = avatar;
          localStorage.setItem('hs_auth_logged_in', 'true');
          localStorage.setItem('hs_user_name', profile);
          localStorage.setItem('hs_avatar', avatar);

          this.isLoggedIn = true;
          window.updateHeaderAuthState();
          renderHeaderProfile();
          this.renderSpotlight();
          this.renderContentRows();

          modal.classList.add('hidden');
          modal.classList.remove('flex');
        };
      });

      const skipBtn = document.getElementById('skip-profile-btn');
      if (skipBtn) {
        skipBtn.onclick = () => {
          modal.classList.add('hidden');
          modal.classList.remove('flex');
        };
      }
    }
  }


  // ── 🌐 5-PILLAR WORLD SWITCHER (Instant Hub Focus) ──
  switchPillarHub(pillar) {
    const tabs = document.querySelectorAll('.pillar-tab-btn');
    tabs.forEach(tab => {
      if (tab.getAttribute('data-pillar') === pillar) {
        tab.className = 'pillar-tab-btn active px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap bg-gradient-to-r from-gold to-amber-500 text-black shadow-md shadow-gold/20';
      } else {
        tab.className = 'pillar-tab-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-white/70 hover:text-white hover:bg-white/5 flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap';
      }
    });

    const sections = {
      all: document.getElementById('library'),
      astrology: document.getElementById('kundali-remedy-hub') || document.getElementById('cosmic-matrix'),
      darshan: document.getElementById('divya-darshana'),
      kids: document.getElementById('gurukula-kits'),
      sadhana: document.getElementById('guided-sadhana-hub')
    };

    const target = sections[pillar];
    if (target) {
      const yOffset = -120;
      const y = target.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }

    try {
      localStorage.setItem('hs_active_pillar', pillar);
    } catch(e) {}
  }

  // Handle premium locked prompts & dynamic buy button visibility
  setupSubscriptionUI() {
    const promoCard = document.getElementById('premium-promo-card');
    const headerGetPassBtn = document.getElementById('header-get-pass-btn');
    const floatingPromoBar = document.getElementById('floating-promo-bar');
    const subBadge = document.getElementById('header-sub-badge');

    const mobileVipCard = document.getElementById('mobile-vip-pass-card');
    const heroVipBanner = document.getElementById('hero-vip-conversion-banner');
    const stickyMobileBar = document.getElementById('sticky-mobile-conversion-bar');

    if (this.isSubscribed) {
      // HIDE BUY OPTIONS FOR SUBSCRIBED USERS
      if (headerGetPassBtn) headerGetPassBtn.style.display = 'none';
      if (floatingPromoBar) floatingPromoBar.style.display = 'none';
      if (mobileVipCard) mobileVipCard.style.display = 'none';
      if (heroVipBanner) heroVipBanner.style.display = 'none';
      if (stickyMobileBar) stickyMobileBar.style.display = 'none';
      if (subBadge) subBadge.classList.remove('hidden');

      if (promoCard) {
        promoCard.innerHTML = `
          <div class="bg-gradient-to-r from-emerald-600/10 to-teal-600/10 border border-emerald-500/30 rounded-2xl p-6 text-center">
            <h4 class="text-lg font-bold text-emerald-400 mb-1 font-serif">✨ Premium Pass Active</h4>
            <p class="text-xs text-white/70">Thank you for supporting the preservation and education of our cultural heritage.</p>
          </div>
        `;
      }
    } else {
      // SHOW BUY OPTIONS FOR FREE USERS
      if (headerGetPassBtn) headerGetPassBtn.style.display = 'inline-flex';
      if (floatingPromoBar) floatingPromoBar.style.display = 'flex';
      if (subBadge) subBadge.classList.add('hidden');

      if (promoCard) {
        promoCard.innerHTML = `
          <div class="bg-gradient-to-br from-gold/10 to-amber-700/15 border border-gold/30 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
            <div class="absolute -right-16 -bottom-16 w-48 h-48 rounded-full bg-gold/5 blur-3xl"></div>
            <div>
              <h4 class="text-xl font-bold text-gold mb-2 font-serif">Unlock Unlimited Heritage Knowledge</h4>
              <p class="text-sm text-white/70 max-w-xl">Support our research and unlock access to all premium documentaries, exclusive historical audiobooks, and score tracking dashboards for ₹399/year.</p>
            </div>
            <button class="trigger-checkout px-8 py-4 bg-gradient-to-r from-gold to-amber-500 hover:from-gold/90 hover:to-amber-600 text-black font-extrabold rounded-xl text-sm tracking-wider uppercase whitespace-nowrap transition-all shadow-lg shadow-gold/20 flex items-center gap-2">
              <span>Get Pass (₹399)</span>
            </button>
          </div>
        `;
        promoCard.querySelector('.trigger-checkout')?.addEventListener('click', () => {
          this.openPaymentModal();
        });
      }
    }
  }

  setupAmbientMusic() {
    const btn = document.getElementById('ambient-music-btn');
    if (!btn) return;

    let isPlaying = false;
    let audioCtx = null;
    let tanpuraTimer = null;
    let fallbackAudio = null;

    // Web Audio Indian Classical Tanpura Drone Generator (136.1 Hz Cosmic Om Tuning)
    const startTanpuraEngine = () => {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) throw new Error("Web Audio not supported");
        audioCtx = new AudioContext();
        if (audioCtx.state === 'suspended') audioCtx.resume();

        // 4 Tanpura Strings in C# (Sa-Pa-Sa-Kharja Sa):
        // 1st String: Pa (204.15 Hz)
        // 2nd String: Madhya Sa (272.2 Hz)
        // 3rd String: Madhya Sa (272.2 Hz)
        // 4th String: Kharja Sa (136.1 Hz)
        const stringPitches = [204.15, 272.2, 272.2, 136.1];
        let strIdx = 0;

        const pluckString = () => {
          if (!isPlaying || !audioCtx) return;
          const freq = stringPitches[strIdx];
          const now = audioCtx.currentTime;

          // Main Oscillator with Rich Harmonics
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          const filter = audioCtx.createBiquadFilter();

          osc.type = strIdx === 3 ? 'sawtooth' : 'triangle';
          osc.frequency.setValueAtTime(freq, now);

          // Warm Acoustic Resonance Filter
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(freq * 3.5, now);
          filter.Q.setValueAtTime(4.0, now);

          // Pluck Envelope with gentle decay
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.exponentialRampToValueAtTime(0.08, now + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 3.2);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(audioCtx.destination);

          osc.start(now);
          osc.stop(now + 3.3);

          strIdx = (strIdx + 1) % stringPitches.length;
        };

        // Pluck strings sequentially every 800ms
        pluckString();
        tanpuraTimer = setInterval(pluckString, 850);
      } catch (err) {
        console.warn("Using fallback ambient track:", err);
        if (!fallbackAudio) {
          /* Fallback ambient using native WebAudio */
          fallbackAudio.loop = true;
          fallbackAudio.volume = 0.25;
        }
        fallbackAudio.play().catch(() => {});
      }
    };

    const stopTanpuraEngine = () => {
      if (tanpuraTimer) {
        clearInterval(tanpuraTimer);
        tanpuraTimer = null;
      }
      if (audioCtx) {
        audioCtx.close().catch(() => {});
        audioCtx = null;
      }
      if (fallbackAudio) {
        fallbackAudio.pause();
      }
    };

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      isPlaying = !isPlaying;
      if (isPlaying) {
        startTanpuraEngine();
        btn.classList.add('border-gold', 'text-gold', 'bg-gold/20');
        btn.innerHTML = '<span class="animate-bounce text-sm">🪕</span> <span class="hidden lg:inline text-gold font-bold">Playing Tanpura</span>';
      } else {
        stopTanpuraEngine();
        btn.classList.remove('border-gold', 'text-gold', 'bg-gold/20');
        btn.innerHTML = '<span>🪕</span> <span class="hidden lg:inline">Ambience</span>';
      }
    });
  }

    setupPersonaFilters() {
    const tabBtns = document.querySelectorAll('.persona-tab-btn');
    const standardContainer = document.getElementById('standard-library-rows');
    const gridContainer = document.getElementById('persona-filtered-grid');
    if (!tabBtns.length || !standardContainer || !gridContainer) return;

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Toggle Active Styles
        tabBtns.forEach(b => {
          b.className = "persona-tab-btn px-4 py-2 rounded-xl text-xs font-bold transition-all border border-white/10 hover:border-gold/30 text-white/70";
        });
        btn.className = "persona-tab-btn px-4 py-2 rounded-xl text-xs font-bold transition-all border border-gold bg-gold text-black shadow-lg shadow-gold/15";

        const persona = btn.getAttribute('data-persona');
        if (persona === 'all') {
          gridContainer.classList.add('hidden');
          standardContainer.classList.remove('hidden');
        } else {
          const allItems = this.contentData.content || [];
          let matching = [];

          if (persona === 'Kids') {
            matching = allItems.filter(x => 
              x.category === 'Kids Stories' || 
              (x.personas && x.personas.some(p => ['Kids', 'Parents', 'Young Seekers', 'Students', 'Math Lovers'].includes(p)))
            );
          } else if (persona === 'Adults') {
            matching = allItems.filter(x => 
              (x.personas && x.personas.some(p => ['Executives', 'Leadership Seekers', 'High Performers', 'Stress Relief', 'Sleep Seekers', 'Mindfulness Seekers', 'Philosophy Buffs', 'Science Enthusiasts'].includes(p))) ||
              x.category === 'Unknown Knowledge' ||
              x.category === 'Wellness & Mudra Shastra'
            );
          } else if (persona === 'Seniors') {
            matching = allItems.filter(x => 
              x.category === 'God Series' || 
              x.category === 'Audiobooks & Legends' ||
              (x.personas && x.personas.some(p => ['Devotees', 'Temple Explorers', 'Spiritual Seekers', 'Yogic Healers'].includes(p)))
            );
          } else if (persona === 'Spiritual Seekers') {
            matching = allItems.filter(x => 
              (x.personas && x.personas.some(p => ['Spiritual Seekers', 'Yogis', 'Devotees', 'Breathwork Enthusiasts', 'Yogic Healers', 'Mindfulness Seekers'].includes(p))) ||
              x.category === 'God Series'
            );
          } else {
            matching = allItems.filter(x => x.personas && x.personas.includes(persona));
          }
          const combinedHTML = matching.map(item => this.createContentCardHTML(item, !item.videoUrl && (item.category === 'Audiobooks & Legends' || item.category === 'Ebook & Audio Series'), 'w-full')).join('');

          if (combinedHTML.length > 0) {
            gridContainer.innerHTML = combinedHTML;
          } else {
            gridContainer.innerHTML = `
              <div class="col-span-full text-center py-12 text-white/40 text-sm">
                No items matching this interest area yet. Check back soon!
              </div>
            `;
          }

          standardContainer.classList.add('hidden');
          gridContainer.classList.remove('hidden');
          
          // Re-bind interactions for newly injected cards
          this.bindCardInteractions(gridContainer);
        }
      });
    });
  }

  initAgeProfileExperience() {
    const ageBtns = document.querySelectorAll('.age-profile-btn');
    const spotlightEl = document.getElementById('age-mode-spotlight');
    const seniorToggleBtn = document.getElementById('senior-text-toggle-btn');
    const surpriseBtn = document.getElementById('ott-surprise-btn');
    if (!ageBtns.length || !spotlightEl) return;

    const AGE_CARDS = {
      all: [
        { icon: '🎬', title: 'Top 10 Heritage Epics', sub: '260+ Sagas • Ep 1 Free', href: '#library', tone: 'text-gold' },
        { icon: '👶', title: 'Kids Gurukula & Math', sub: 'Panchatantra + Speed Math', href: 'vedic-math.html', tone: 'text-emerald-300' },
        { icon: '🔮', title: 'Ram Shalaka & Kundali', sub: 'Free Oracle + ₹21 Remedy', href: '#ram-shalaka-sanctum', tone: 'text-purple-300' },
        { icon: '🛕', title: '40+ Live Temple Darshan', sub: '24/7 Aarti for Elders', href: 'divya-darshana.html', tone: 'text-amber-300' }
      ],
      Kids: [
        { icon: '🦁', title: 'Panchatantra Audio', sub: '5 Languages • Screen-Free', href: 'panchatantra-audio.html', tone: 'text-emerald-300' },
        { icon: '🧮', title: 'Vedic Speed Math', sub: '3-Second Brain Tricks', href: 'vedic-math.html', tone: 'text-amber-300' },
        { icon: '🏹', title: 'Little Hanuman & Epics', sub: 'Animated Moral Sagas', href: '#library', tone: 'text-gold' },
        { icon: '☀️', title: 'Daily 5-Min Challenge', sub: 'Earn Coins & Certificates', action: 'daily', tone: 'text-sky-300' }
      ],
      Adults: [
        { icon: '📜', title: '5-Min Gita AI Guru', sub: 'Career & Life Decisions', href: 'geeta-ai.html', tone: 'text-amber-300' },
        { icon: '🧘', title: 'Mudra Stress Relief', sub: '5-Element Focus & Calm', href: 'mudra-therapy.html', tone: 'text-emerald-300' },
        { icon: '🗺️', title: 'Heritage Site Explorer', sub: '14 Ancient Landmarks', href: '#explorer', tone: 'text-gold' },
        { icon: '🔮', title: '2027 Kundali Combo', sub: 'Transit Alert + OTT (₹39)', href: '#sacred-39-seva', tone: 'text-purple-300' }
      ],
      Seniors: [
        { icon: '🛕', title: '40+ Live Shrines 24/7', sub: 'Kashi, Tirupati, Shirdi', href: 'divya-darshana.html', tone: 'text-amber-300' },
        { icon: '📿', title: 'Digital 108 Japa Mala', sub: 'Large Beads + Chanting', href: 'japa-mala.html', tone: 'text-gold' },
        { icon: '🌙', title: '432Hz Vedic Nidra', sub: 'Deep Peace & Sleep Audio', href: 'vedic-nidra.html', tone: 'text-sky-300' },
        { icon: '🙏', title: 'Bless Family / Grandkids', sub: 'Create HD Blessing Card', href: '#emotional-seva-studio', tone: 'text-pink-300' }
      ]
    };

    const applySeniorReadable = (enabled) => {
      document.documentElement.classList.toggle('senior-readable-mode', enabled);
      if (seniorToggleBtn) {
        seniorToggleBtn.className = enabled
          ? 'px-3 py-1.5 rounded-full text-[11px] font-mono font-bold border border-gold bg-gold text-black shadow-md transition-all whitespace-nowrap cursor-pointer'
          : 'px-3 py-1.5 rounded-full text-[11px] font-mono font-bold border border-white/15 bg-white/5 hover:border-gold/50 text-white/80 hover:text-gold transition-all whitespace-nowrap cursor-pointer';
      }
      try { localStorage.setItem('hs_senior_text', enabled ? '1' : '0'); } catch(e) {}
    };

    const applyAgeMode = (mode, syncPersona = true) => {
      const resolved = AGE_CARDS[mode] ? mode : 'all';
      ageBtns.forEach((b) => {
        const active = b.getAttribute('data-age-mode') === resolved;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      const cards = AGE_CARDS[resolved];
      spotlightEl.innerHTML = cards.map((c) => {
        const inner = `
          <span class="text-xl sm:text-2xl flex-shrink-0">${c.icon}</span>
          <div class="min-w-0 text-left">
            <div class="text-xs font-extrabold ${c.tone} truncate">${c.title}</div>
            <div class="text-[10.5px] text-white/65 truncate">${c.sub}</div>
          </div>
        `;
        if (c.action === 'daily') {
          return `<button type="button" onclick="window.openDailyGurukulaModal?.()" class="min-w-0 p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-gold/40 flex items-center gap-2.5 transition-all cursor-pointer">${inner}</button>`;
        }
        return `<a href="${c.href}" class="min-w-0 p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-gold/40 flex items-center gap-2.5 transition-all">${inner}</a>`;
      }).join('');

      if (syncPersona) {
        const personaTab = document.querySelector(`.persona-tab-btn[data-persona="${resolved}"]`);
        if (personaTab) personaTab.click();
      }
      if (resolved === 'Seniors' && localStorage.getItem('hs_senior_text') !== '0') {
        applySeniorReadable(true);
      }
      try { localStorage.setItem('hs_age_mode', resolved); } catch(e) {}
    };

    ageBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-age-mode') || 'all';
        applyAgeMode(mode, true);
      });
    });

    if (seniorToggleBtn) {
      seniorToggleBtn.addEventListener('click', () => {
        const next = !document.documentElement.classList.contains('senior-readable-mode');
        applySeniorReadable(next);
        if (typeof window.showAuthToast === 'function') {
          window.showAuthToast(
            next ? 'Large readable font & higher contrast enabled.' : 'Standard text size restored.',
            next ? 'Senior Reading Mode ON' : 'Standard Mode',
            '👓'
          );
        }
      });
    }

    if (surpriseBtn) {
      surpriseBtn.addEventListener('click', () => {
        const allItems = (this.contentData && this.contentData.content) || [];
        const pool = allItems.filter((x) => x && x.id && (!x.isPremium || (x.content && x.content.length)));
        if (!pool.length) return;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        const isAudio = !pick.videoUrl && (pick.category === 'Audiobooks & Legends' || pick.category === 'Ebook & Audio Series');
        if (typeof window.showAuthToast === 'function') {
          window.showAuthToast(`Now opening: ${pick.title}`, '🎲 Surprise Pick', '✨');
        }
        this.playContent(pick, isAudio);
      });
    }

    const savedSenior = localStorage.getItem('hs_senior_text') === '1';
    if (savedSenior) applySeniorReadable(true);
    const savedMode = localStorage.getItem('hs_age_mode') || 'all';
    applyAgeMode(savedMode, savedMode !== 'all');
  }

  setupSearch() {
    const searchInput = document.getElementById('search-input');
    const standardContainer = document.getElementById('standard-library-rows');
    const gridContainer = document.getElementById('persona-filtered-grid');
    if (!searchInput || !standardContainer || !gridContainer) return;

    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      
      if (query.length === 0) {
        const tabBtns = document.querySelectorAll('.persona-tab-btn');
        tabBtns.forEach((b, idx) => {
          if (idx === 0) {
            b.className = "persona-tab-btn px-4 py-2 rounded-xl text-xs font-bold transition-all border border-gold bg-gold text-black shadow-lg shadow-gold/15";
          } else {
            b.className = "persona-tab-btn px-4 py-2 rounded-xl text-xs font-bold transition-all border border-white/10 hover:border-gold/30 text-white/70";
          }
        });
        
        gridContainer.classList.add('hidden');
        standardContainer.classList.remove('hidden');
        return;
      }

      const tabBtns = document.querySelectorAll('.persona-tab-btn');
      tabBtns.forEach(b => {
        b.className = "persona-tab-btn px-4 py-2 rounded-xl text-xs font-bold transition-all border border-white/10 hover:border-gold/30 text-white/70";
      });

      const allItems = this.contentData.content || [];
      const matching = allItems.filter(x => 
        (x.title && x.title.toLowerCase().includes(query)) ||
        (x.tagline && x.tagline.toLowerCase().includes(query)) ||
        (x.description && x.description.toLowerCase().includes(query)) ||
        (x.desc && x.desc.toLowerCase().includes(query)) ||
        (x.category && x.category.toLowerCase().includes(query))
      );
      const combinedHTML = matching.map(item => this.createContentCardHTML(item, !item.videoUrl && (item.category === 'Audiobooks & Legends' || item.category === 'Ebook & Audio Series'), 'w-full')).join('');

      if (combinedHTML.length > 0) {
        gridContainer.innerHTML = combinedHTML;
      } else {
        gridContainer.innerHTML = `
          <div class="col-span-full text-center py-16 text-white/40 text-sm">
            <span class="text-3xl block mb-3">🔍</span>
            No heritage records match "<span class="text-gold font-bold">${e.target.value}</span>". Try another search query!
          </div>
        `;
      }

      standardContainer.classList.add('hidden');
      gridContainer.classList.remove('hidden');
      
      this.bindCardInteractions(gridContainer);
    });
  }

  // Game tabs setup
  setupGameToggles() {
    const tabBtns = document.querySelectorAll('.game-tab-btn');
    
    // Initialize games
    const initGame = (gameType) => {
      if (gameType === 'trivia') {
        const game = new TriviaGame('game-arena-body', (score) => this.saveScore('trivia', score));
        game.start();
      } else if (gameType === 'chronology') {
        const game = new ChronologyGame('game-arena-body', (score) => this.saveScore('chronology', score));
        game.start();
      } else if (gameType === 'memory') {
        const game = new MemoryGame('game-arena-body', (score) => this.saveScore('memory', score));
        game.start();
      }
    };

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active-game-tab', 'text-gold', 'border-gold'));
        tabBtns.forEach(b => b.classList.add('text-white/60', 'border-transparent'));
        
        btn.classList.add('active-game-tab', 'text-gold', 'border-gold');
        btn.classList.remove('text-white/60', 'border-transparent');
        
        const gameType = btn.getAttribute('data-game');
        initGame(gameType);
      });
    });

    // Start default trivia game
    initGame('trivia');
  }

  saveScore(gameType, score) {
    // Save highscore locally
    DatabaseService.saveUserScore(gameType, score);
    this.userScores = DatabaseService.getUserScores();
    
    // Award Gyan Coins based on game completion percentage
    const coinsEarned = Math.floor(score / 2);
    if (coinsEarned > 0) {
      this.awardGyanCoins(coinsEarned, gameType);
    } else {
      this.renderScoresDashboard();

    // Deep link query router for dedicated landing page CTAs (?open=mudra, ?open=vedic-math, etc.)
    setTimeout(() => {
      const urlParams = new URLSearchParams(window.location.search);
      const openTarget = urlParams.get('open');
      if (openTarget === 'mudra') {
        this.openMudraStudioModal ? this.openMudraStudioModal() : document.getElementById('header-mudra-btn')?.click();
      } else if (openTarget === 'vedic-math') {
        this.openVedicMathModal ? this.openVedicMathModal() : document.getElementById('open-vedic-math-modal-btn')?.click();
      } else if (openTarget === 'granthalaya') {
        const granthSection = document.getElementById('granthalaya-library');
        if (granthSection) granthSection.scrollIntoView({ behavior: 'smooth' });
      } else if (openTarget === 'darshana') {
        const darshanaSection = document.getElementById('divya-darshana');
        if (darshanaSection) darshanaSection.scrollIntoView({ behavior: 'smooth' });
      } else if (openTarget === 'audio') {
        const audioSection = document.getElementById('audio-parent') || document.querySelector('[data-category="Audiobooks & Legends"]');
        if (audioSection) audioSection.scrollIntoView({ behavior: 'smooth' });
      } else if (openTarget === 'checkout') {
        this.openPaymentModal('trial');
      }
    }, 400);

    }
  }

  awardGyanCoins(amount, gameType) {
    this.gyanCoins += amount;
    localStorage.setItem('hs_gyan_coins', String(this.gyanCoins));
    
    SoundEffects.playSuccess(); // Play victory synthesizer chime!
    this.showToast(`🪙 +${amount} Gyan Coins Awarded for playing ${gameType}!`);
    this.renderScoresDashboard();
  }

  showToast(message) {
    let toast = document.getElementById('gyan-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'gyan-toast';
      toast.className = 'fixed top-6 left-1/2 -translate-x-1/2 z-[200] bg-gold text-black font-extrabold text-xs px-6 py-3.5 rounded-full shadow-2xl flex items-center gap-2 border border-white/20 transform -translate-y-20 transition-all duration-500 opacity-0';
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<span>✨</span> <span>${message}</span>`;
    
    // Trigger animation
    toast.classList.remove('-translate-y-20', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');
    
    setTimeout(() => {
      toast.classList.remove('translate-y-0', 'opacity-100');
      toast.classList.add('-translate-y-20', 'opacity-0');
    }, 4000);
  }

  bindRewardsShop() {
    const shopGrid = document.getElementById('gyan-shop-grid');
    if (!shopGrid) return;

    // Render initial rewards states
    this.unlockedRewards.forEach(rewardId => {
      const rewardCard = document.getElementById(`reward-${rewardId}`);
      if (rewardCard) {
        const btn = rewardCard.querySelector('.redeem-reward-btn');
        if (btn) {
          btn.textContent = "Unlocked";
          btn.disabled = true;
          btn.className = "px-4 py-2 bg-emerald-500/20 text-emerald-400 font-extrabold text-[10px] uppercase rounded-lg tracking-wider border border-emerald-500/30 cursor-not-allowed";
        }
      }
    });

    // Bind click handlers
    shopGrid.querySelectorAll('.redeem-reward-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const rewardId = btn.getAttribute('data-id');
        const cost = parseInt(btn.getAttribute('data-cost'));

        if (this.unlockedRewards.includes(rewardId)) {
          this.showToast("You have already unlocked this reward!");
          return;
        }

        if (this.gyanCoins >= cost) {
          // Deduct coins & unlock
          this.gyanCoins -= cost;
          localStorage.setItem('hs_gyan_coins', String(this.gyanCoins));
          
          this.unlockedRewards.push(rewardId);
          localStorage.setItem('hs_unlocked_rewards', JSON.stringify(this.unlockedRewards));

          SoundEffects.playCoin(); // Play coin chime sound!
          this.showToast(`🎉 Successfully Unlocked Reward! 🪙 -${cost} Coins.`);
          
          // Update button styling
          btn.textContent = "Unlocked";
          btn.disabled = true;
          btn.className = "px-4 py-2 bg-emerald-500/20 text-emerald-400 font-extrabold text-[10px] uppercase rounded-lg tracking-wider border border-emerald-500/30 cursor-not-allowed";

          this.renderScoresDashboard();
        } else {
          this.showToast(`❌ Insufficient Gyan Coins! You need ${cost - this.gyanCoins} more coins.`);
        }
      });
    });
  }

  // 360 Degree Panorama Viewer Simulation inside Media Modal
  openVRPan(siteKey) {
    const modal = document.getElementById('media-modal');
    const modalTitle = document.getElementById('media-modal-title');
    const modalBody = document.getElementById('media-modal-body');

    const siteImages = {
      taj: '/images/ajanta.jpg', // fallback or placeholder
      ajanta: '/images/ajanta.jpg',
      hampi: '/images/hampi.jpg',
      konark: '/images/chola.jpg' // fallback or placeholder
    };

    const siteTitles = {
      taj: 'Taj Mahal Marble Dome',
      ajanta: 'Ajanta Cave Murals',
      hampi: 'Hampi Vitthala Stone Chariot',
      konark: 'Konark Sun Temple Wheels'
    };

    const imgPath = siteImages[siteKey] || '/images/hampi.jpg';
    const siteTitle = siteTitles[siteKey] || 'Historical Site Panorama';

    modalTitle.innerHTML = `
      <div class="flex items-center gap-3">
        <span class="bg-gold text-black text-[10px] font-bold px-2 py-0.5 rounded">🕶️ 360° VR TOUR</span>
        <h2 class="text-lg md:text-xl font-bold font-serif text-white">${siteTitle}</h2>
      </div>
    `;

    modalBody.innerHTML = `
      <div class="p-6 space-y-6 text-center">
        <!-- Interactive Viewport -->
        <div class="relative w-full aspect-video rounded-2xl overflow-hidden border border-white/10 bg-black shadow-inner shadow-black">
          <div id="pano-view" class="w-[200%] h-full absolute top-0 left-0 bg-center" style="background-image: url('${imgPath}'); background-size: cover; transform: translateX(-25%); transition: transform 0.1s ease-out;"></div>
          <!-- Compass Overlay -->
          <div class="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15 text-[10px] font-bold text-gold uppercase tracking-widest flex items-center gap-1.5 pointer-events-none select-none">
            <span class="text-sm font-sans" id="pano-compass">🧭</span> <span id="pano-bearing">N 0°</span>
          </div>
        </div>

        <!-- Pan control slider -->
        <div class="space-y-2 max-w-md mx-auto">
          <label class="text-[10px] font-bold text-white/50 uppercase tracking-widest block font-sans">Slide to look around the temple grounds</label>
          <input type="range" id="pano-slider" min="0" max="100" value="50" class="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-gold focus:outline-none">
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
    modal.classList.add('flex');

    const slider = document.getElementById('pano-slider');
    const pano = document.getElementById('pano-view');
    const bearingEl = document.getElementById('pano-bearing');
    const compassEl = document.getElementById('pano-compass');

    if (slider && pano) {
      slider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        // Translate from 0% to -50% (moves background panorama left/right)
        pano.style.transform = `translateX(-${val / 2}%)`;

        // Calculate custom bearings (degrees 0 to 360)
        const degrees = Math.floor((val / 100) * 360);
        let direction = 'N';
        if (degrees >= 45 && degrees < 135) direction = 'E';
        else if (degrees >= 135 && degrees < 225) direction = 'S';
        else if (degrees >= 225 && degrees < 315) direction = 'W';

        if (bearingEl) bearingEl.textContent = `${direction} ${degrees}°`;
        if (compassEl) compassEl.style.transform = `rotate(${degrees}deg)`;
      });
    }
  }

  renderScoresDashboard() {
    const triviaScore = document.getElementById('dash-score-trivia');
    const chronoScore = document.getElementById('dash-score-chrono');
    const memoryScore = document.getElementById('dash-score-memory');
    const coinsEl = document.getElementById('profile-coins');

    if (triviaScore) triviaScore.textContent = `${this.userScores.trivia}%`;
    if (chronoScore) chronoScore.textContent = `${this.userScores.chronology}%`;
    if (memoryScore) memoryScore.textContent = `${this.userScores.memory}%`;
    if (coinsEl) coinsEl.textContent = this.gyanCoins;

    // Update level and badge rank dynamically based on total coins
    const levelEl = document.getElementById('profile-level');
    const rankEl = document.getElementById('profile-name');
    const descEl = document.getElementById('profile-rank-desc');

    if (levelEl && rankEl) {
      if (this.gyanCoins >= 150) {
        levelEl.textContent = "Level 3";
        rankEl.textContent = "Heritage Master 🏛️";
        if (descEl) descEl.textContent = "Ultimate preserver of archaeological timeline secrets.";
      } else if (this.gyanCoins >= 50) {
        levelEl.textContent = "Level 2";
        rankEl.textContent = "Vedic Scholar 📜";
        if (descEl) descEl.textContent = "Deep cultural exploration and chronicles unlocked.";
      } else {
        levelEl.textContent = "Level 1";
        rankEl.textContent = "Temple Explorer 🧭";
        if (descEl) descEl.textContent = "Start solving history quests to gain wisdom points.";
      }
    }
  }
  // ── DIVYA DARSHANA (SPIRITUAL COMPANION) METHODS ──
  initDivyaDarshana() {
    this.renderPanchang();
    this.renderAyurvedaGrid();
    this.setupAyurvedaListeners();
    this.setupPranayamaListeners();
    
    // Karnataka Temple Guide initializations
    this.selectedTempleDeity = 'all';
    this.templeSearchQuery = '';
    this.renderKarnatakaTemplesGrid();
    this.setupTempleListeners();
    this.setupDivyaSubTabs();
  }

  renderPanchang() {
    const today = new Date();
    const day = today.getDate();
    const month = today.getMonth();
    const year = today.getFullYear();
    const dayOfWeek = today.getDay();

    // Deterministic offset calculations based on current date
    const monthIdx = (month + (year % 3)) % MONTHS_LUNAR.length;
    const tithiIdx = (day + month * 2 + (year % 5)) % TITHIS.length;
    const naksIdx = (day + month * 3 + (year % 7)) % NAKSHATRAS.length;

    // Rahu Kala / Yamaganda table
    const rahuTable = [
      "4:30 PM - 6:00 PM", // Sun
      "7:30 AM - 9:00 AM", // Mon
      "3:00 PM - 4:30 PM", // Tue
      "12:00 PM - 1:30 PM",// Wed
      "1:30 PM - 3:00 PM", // Thu
      "10:30 AM - 12:00 PM",// Fri
      "9:00 AM - 10:30 AM" // Sat
    ];

    const yamaTable = [
      "12:00 PM - 1:30 PM", // Sun
      "10:30 AM - 12:00 PM",// Mon
      "9:00 AM - 10:30 AM",  // Tue
      "7:30 AM - 9:00 AM",  // Wed
      "6:00 AM - 7:30 AM",  // Thu
      "3:00 PM - 4:30 PM",  // Fri
      "1:30 PM - 3:00 PM"   // Sat
    ];

    const todayDateStr = today.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
    const dateBadge = document.getElementById('panchang-today-date');
    if (dateBadge) dateBadge.textContent = todayDateStr;

    // Ticker Update - Prepend Panchang info
    const tickerText = document.getElementById('ticker-text');
    if (tickerText) {
      const panchangTicker = ` Tithi: ${TITHIS[tithiIdx]} | Nakshatra: ${NAKSHATRAS[naksIdx]} | Month: ${MONTHS_LUNAR[monthIdx]} &bull; `;
      tickerText.innerHTML = panchangTicker + tickerText.innerHTML;
    }

    const monthEl = document.getElementById('panchang-month');
    const tithiEl = document.getElementById('panchang-tithi');
    const naksEl = document.getElementById('panchang-nakshatra');
    const abhiEl = document.getElementById('panchang-abhijit');
    const rahuEl = document.getElementById('panchang-rahu');

    if (monthEl) monthEl.textContent = MONTHS_LUNAR[monthIdx] + " Masa";
    if (tithiEl) tithiEl.textContent = TITHIS[tithiIdx];
    if (naksEl) naksEl.textContent = NAKSHATRAS[naksIdx];
    if (abhiEl) abhiEl.textContent = "11:46 AM - 12:38 PM";
    if (rahuEl) rahuEl.textContent = rahuTable[dayOfWeek];
  }
  renderAyurvedaGrid() {
    const grid = document.getElementById('ayurveda-remedies-grid');
    if (!grid) return;

    // Filter remedies
    const filtered = AYURVEDA_REMEDIES.filter(rem => {
      const matchesCat = this.selectedAyurvedaCategory === 'all' || rem.category === this.selectedAyurvedaCategory;
      const matchesSearch = rem.title.toLowerCase().includes(this.ayurvedaSearchQuery) ||
                            rem.description.toLowerCase().includes(this.ayurvedaSearchQuery) ||
                            rem.ingredients.toLowerCase().includes(this.ayurvedaSearchQuery);
      return matchesCat && matchesSearch;
    });

    if (!filtered.length) {
      grid.innerHTML = `<div class="text-white/40 py-8 text-xs pl-4">No remedies found. Try a different search/filter!</div>`;
      return;
    }

    grid.innerHTML = filtered.map(rem => `
      <div class="ayur-card flex-shrink-0 w-72 rounded-2xl overflow-hidden bg-white/5 border border-white/5 cursor-pointer relative group transition-all duration-500 hover:border-gold/30 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-gold/5 p-5 flex flex-col justify-between" data-rem-id="${rem.id}">
        <div>
          <div class="flex justify-between items-start mb-3">
            <span class="text-3xl">${rem.icon}</span>
            <span class="text-[9px] font-bold text-gold bg-gold/10 border border-gold/25 px-2.5 py-0.5 rounded-full uppercase tracking-wider">${rem.category}</span>
          </div>
          <h4 class="font-bold text-white text-base font-serif mb-1 leading-snug">${rem.title}</h4>
          <p class="text-xs text-white/60 line-clamp-3 leading-relaxed mb-4">${rem.description}</p>
        </div>
        <div class="pt-4 border-t border-white/5 flex items-center justify-between">
          <span class="text-[10px] text-white/40 uppercase font-mono">${rem.dosha.split(';')[0]}</span>
          <span class="text-xs text-gold font-bold flex items-center gap-1 hover:underline">
            <span>📖 View Recipe</span> &rarr;
          </span>
        </div>
      </div>
    `).join('');

    // Bind card clicks
    grid.querySelectorAll('.ayur-card').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-rem-id');
        const remedy = AYURVEDA_REMEDIES.find(r => r.id === id);
        if (remedy) this.openAyurvedaRemedyModal(remedy);
      });
    });
  }
  setupAyurvedaListeners() {
    const searchInput = document.getElementById('ayurveda-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.ayurvedaSearchQuery = e.target.value.toLowerCase().trim();
        this.renderAyurvedaGrid();
      });
    }

    document.querySelectorAll('.ayur-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        // Toggle active styling
        document.querySelectorAll('.ayur-tab-btn').forEach(b => {
          b.className = "ayur-tab-btn flex-shrink-0 px-3.5 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase border border-white/10 hover:border-gold/30 text-white/70";
        });
        btn.className = "ayur-tab-btn flex-shrink-0 px-3.5 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase border border-gold bg-gold text-black shadow-lg";

        this.selectedAyurvedaCategory = btn.getAttribute('data-category');
        this.renderAyurvedaGrid();
      });
    });
  }
  renderKarnatakaTemplesGrid() {
    const grid = document.getElementById('karnataka-temples-grid');
    if (!grid) return;

    // Filter temples
    let filtered = KARNATAKA_TEMPLES.filter(temp => {
      const matchesCategory = !this.selectedTempleCategory || this.selectedTempleCategory === 'all' || 
                              (temp.categories && temp.categories.includes(this.selectedTempleCategory));
      
      const q = (this.templeSearchQuery || '').toLowerCase();
      const matchesSearch = !q ||
                            temp.title.toLowerCase().includes(q) ||
                            temp.location.toLowerCase().includes(q) ||
                            (temp.district && temp.district.toLowerCase().includes(q)) ||
                            temp.deityTag.toLowerCase().includes(q) ||
                            temp.description.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });

    if (this.sortByDistanceActive) {
      filtered.sort((a, b) => (a.distance !== undefined ? a.distance : 99999) - (b.distance !== undefined ? b.distance : 99999));
    }

    if (!filtered.length) {
      grid.innerHTML = `<div class="text-white/40 py-8 text-xs pl-4">No temples found matching your search. Try resetting filters!</div>`;
      return;
    }

    grid.innerHTML = filtered.map(temp => {
      const distanceBadge = (temp.distance !== undefined && this.sortByDistanceActive)
        ? `<span class="text-[10px] font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-400/40 px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-sm animate-pulse">📍 ${temp.distance.toFixed(1)} km away</span>`
        : `<span class="text-[9px] font-mono text-white/50 bg-white/5 px-2 py-0.5 rounded">${temp.district || temp.location.split(',')[0]}</span>`;
        
      return `
        <div class="ayur-card flex-shrink-0 w-80 rounded-2xl overflow-hidden bg-[#0d1017] border border-white/10 cursor-pointer relative group transition-all duration-500 hover:border-gold/50 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-gold/10 flex flex-col justify-between" data-temp-id="${temp.id}">
          <!-- Thumbnail cover -->
          <div class="h-44 w-full relative flex flex-col justify-between p-4 overflow-hidden">
            <img src="${temp.image}" loading="lazy" decoding="async" class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="${temp.title}">
            <div class="absolute inset-0 bg-gradient-to-t from-[#0d1017] via-[#0d1017]/40 to-transparent z-10 pointer-events-none"></div>
            
            <div class="flex justify-between items-start w-full relative z-20">
              <span class="text-[9px] font-bold text-black bg-gold px-2.5 py-0.8 rounded-md uppercase tracking-wider font-mono shadow-md">
                ${temp.icon || '🛕'} ${temp.deityTag}
              </span>
              ${(temp.distance !== undefined && this.sortByDistanceActive) ? `<span class="text-[10px] font-extrabold text-white bg-black/70 backdrop-blur-md px-2 py-0.5 rounded border border-emerald-400/40 text-emerald-400">${temp.distance.toFixed(1)} km</span>` : ''}
            </div>

            <div class="text-white z-20 relative">
              <h4 class="font-bold text-base font-serif line-clamp-1 leading-snug drop-shadow-md text-white group-hover:text-gold transition-colors">${temp.title}</h4>
              <p class="text-[10px] text-white/80 line-clamp-1 font-sans">📍 ${temp.location} • <span class="text-gold/80">${temp.era}</span></p>
            </div>
            
            <!-- Hover Overlay Maps Button -->
            <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-20 backdrop-blur-xs gap-2">
              <button class="open-maps-btn px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-black rounded-xl text-[10px] uppercase tracking-wider transform scale-90 group-hover:scale-100 transition-transform duration-300 shadow-lg flex items-center gap-1.5">
                🧭 Google Maps
              </button>
              <button class="open-details-btn px-3.5 py-2 bg-gold hover:bg-gold/90 text-black font-black rounded-xl text-[10px] uppercase tracking-wider transform scale-90 group-hover:scale-100 transition-transform duration-300 shadow-lg flex items-center gap-1">
                👁️ Darshana Info
              </button>
            </div>
          </div>

          <!-- Description and info -->
          <div class="p-4 flex-grow flex flex-col justify-between bg-gradient-to-b from-[#0d1017] to-[#07080c]">
            <p class="text-xs text-white/70 line-clamp-2 leading-relaxed mb-3">
              ${temp.description}
            </p>
            
            <div class="pt-3 border-t border-white/5 flex items-center justify-between">
              <span class="text-xs font-bold text-gold flex items-center gap-1">⭐ ${temp.rating}</span>
              ${distanceBadge}
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Bind card clicks
    grid.querySelectorAll('.ayur-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.open-maps-btn')) return;
        const id = card.getAttribute('data-temp-id');
        const temple = KARNATAKA_TEMPLES.find(t => t.id === id);
        if (temple) this.openKarnatakaTempleModal(temple);
      });
    });

    // Bind Maps Button clicks
    grid.querySelectorAll('.open-maps-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const card = btn.closest('.ayur-card');
        const id = card.getAttribute('data-temp-id');
        const temple = KARNATAKA_TEMPLES.find(t => t.id === id);
        if (temple && temple.coords) {
          const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${temple.coords.lat},${temple.coords.lng}`;
          window.open(mapsUrl, '_blank');
        }
      });
    });
  }

  openKarnatakaTempleModal(temple) {
    const modal = document.getElementById('media-modal');
    const modalTitle = document.getElementById('media-modal-title');
    const modalBody = document.getElementById('media-modal-body');
    if (!modal || !modalTitle || !modalBody) return;

    modalTitle.innerHTML = `
      <div class="flex items-center gap-3">
        <span class="bg-gold text-black text-[10px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider">SACRED DARSHANA</span>
        <h2 class="text-lg md:text-xl font-bold font-serif text-white">${temple.title}</h2>
      </div>
    `;

    const distanceInfo = (temple.distance !== undefined && this.sortByDistanceActive)
      ? `<div class="bg-emerald-500/10 border border-emerald-400/30 rounded-xl p-3 flex items-center justify-between">
          <span class="text-xs font-bold text-emerald-400 flex items-center gap-1.5">📍 Distance from Your Location: <strong>${temple.distance.toFixed(1)} km</strong></span>
          <a href="https://www.google.com/maps/dir/?api=1&destination=${temple.coords.lat},${temple.coords.lng}" target="_blank" class="px-3 py-1 bg-emerald-500 hover:bg-emerald-400 text-black text-[11px] font-black rounded-lg transition-colors">Start Navigation 🚗</a>
        </div>`
      : '';

    modalBody.innerHTML = `
      <div class="p-6 space-y-6">
        <div class="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/10 shadow-lg shadow-black/40 relative"
          style="background: linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.85)), url('${temple.image}') center/cover no-repeat;">
          <div class="absolute bottom-4 left-4 text-white flex items-center gap-2">
            <span class="text-xs bg-gold text-black font-extrabold px-3 py-1 rounded-full uppercase tracking-wider shadow-md">${temple.deityTag}</span>
            <span class="text-xs bg-black/60 backdrop-blur-md border border-white/10 text-white font-mono px-3 py-1 rounded-full">${temple.district || temple.location}</span>
          </div>
        </div>

        ${distanceInfo}

        <!-- Dynamic Map embed container -->
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <h4 class="text-sm font-bold text-white font-serif flex items-center gap-1.5">
              <span>🗺️</span> Interactive GPS Map & Turn-by-Turn Navigation
            </h4>
            <a href="https://www.google.com/maps/dir/?api=1&destination=${temple.coords.lat},${temple.coords.lng}" target="_blank" class="text-xs text-gold hover:underline font-bold flex items-center gap-1">
              Open in Google Maps ↗
            </a>
          </div>
          <iframe 
            class="w-full h-48 rounded-2xl border border-white/10 shadow-md" 
            src="https://maps.google.com/maps?q=${temple.coords.lat},${temple.coords.lng}&z=14&output=embed" 
            frameborder="0" 
            scrolling="no" 
            marginheight="0" 
            marginwidth="0"
            allowfullscreen>
          </iframe>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-sans">
          <div class="bg-white/5 border border-white/5 rounded-xl p-3">
            <span class="text-white/40 block mb-1 text-[10px] uppercase font-mono">DISTRICT</span>
            <span class="text-white font-bold text-xs sm:text-sm">${temple.district || temple.location}</span>
          </div>
          <div class="bg-white/5 border border-white/5 rounded-xl p-3">
            <span class="text-white/40 block mb-1 text-[10px] uppercase font-mono">TELEPHONE</span>
            <span class="text-white font-bold text-xs font-mono">${temple.phone || '+91-80-23471956'}</span>
          </div>
          <div class="bg-white/5 border border-white/5 rounded-xl p-3">
            <span class="text-white/40 block mb-1 text-[10px] uppercase font-mono">ERA</span>
            <span class="text-white font-bold text-xs sm:text-sm">${temple.era || 'Ancient'}</span>
          </div>
          <div class="bg-white/5 border border-white/5 rounded-xl p-3">
            <span class="text-white/40 block mb-1 text-[10px] uppercase font-mono">TIMINGS</span>
            <span class="text-white font-bold text-[11px] font-mono">${temple.timings || '06:00 - 20:30'}</span>
          </div>
        </div>

        <div class="space-y-2">
          <h4 class="text-sm font-bold text-white font-serif">Historical & Spiritual Significance</h4>
          <p class="text-xs text-white/70 leading-relaxed font-sans">${temple.description}</p>
        </div>

        <div class="p-3 bg-white/5 border border-white/10 rounded-xl flex items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <span class="text-xl">🕉️</span>
            <div class="text-[10px] text-white/70 leading-normal font-sans">
              <strong>Pilgrimage Companion</strong>: Sanatana360 provides live distance calculation, seva routes, and accurate GPS directions.
            </div>
          </div>
          <a href="https://www.google.com/maps/dir/?api=1&destination=${temple.coords.lat},${temple.coords.lng}" target="_blank" class="flex-shrink-0 px-4 py-2 bg-gold hover:bg-gold/90 text-black text-xs font-black rounded-xl transition-all shadow-md flex items-center gap-1">
            🚗 Directions
          </a>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  haversine(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  calculateAndSortNearby(userLat, userLng, areaLabel = 'Your Location') {
    KARNATAKA_TEMPLES.forEach(temp => {
      if (temp.coords && temp.coords.lat && temp.coords.lng) {
        temp.distance = this.haversine(userLat, userLng, temp.coords.lat, temp.coords.lng);
      } else {
        temp.distance = 99999;
      }
    });

    this.sortByDistanceActive = true;
    const nearbyBtn = document.getElementById('nearby-temples-btn');
    if (nearbyBtn) {
      nearbyBtn.innerHTML = `📍 ${areaLabel}`;
      nearbyBtn.className = "flex-shrink-0 px-3.5 py-1.5 bg-emerald-500 text-black text-xs font-black rounded-xl transition-all shadow-lg border border-emerald-300 flex items-center gap-1";
    }

    this.renderKarnatakaTemplesGrid();
  }

  setupTempleListeners() {
    const searchInput = document.getElementById('temple-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.templeSearchQuery = e.target.value.toLowerCase().trim();
        this.renderKarnatakaTemplesGrid();
      });
    }

    // Category selection tabs
    document.querySelectorAll('.temple-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.temple-tab-btn').forEach(b => {
          b.className = "temple-tab-btn flex-shrink-0 px-3.5 py-1.5 rounded-full font-bold tracking-wider uppercase border border-white/10 hover:border-gold/30 text-white/70";
        });
        btn.className = "temple-tab-btn flex-shrink-0 px-3.5 py-1.5 rounded-full font-bold tracking-wider uppercase border border-gold bg-gold text-black shadow-lg";

        this.selectedTempleCategory = btn.getAttribute('data-category');
        this.renderKarnatakaTemplesGrid();
      });
    });

    // Area Selector Dropdown Listener
    const areaSelect = document.getElementById('temple-area-select');
    if (areaSelect) {
      areaSelect.addEventListener('change', (e) => {
        const val = e.target.value;
        const areas = {
          "bengaluru": { name: "Bengaluru", lat: 12.9716, lng: 77.5946 },
          "mysuru": { name: "Mysuru & Mandya", lat: 12.2958, lng: 76.6394 },
          "coastal": { name: "Coastal (Udupi/Mangaluru)", lat: 13.3409, lng: 74.7473 },
          "malnad": { name: "Malnad (Hassan/Chikkamagaluru)", lat: 13.1623, lng: 75.8624 },
          "north": { name: "North (Hampi/Badami/Hubli)", lat: 15.3350, lng: 76.4562 },
          "central": { name: "Central (Tumakuru/Kolar)", lat: 13.3400, lng: 77.1000 }
        };

        if (val === 'all') {
          this.sortByDistanceActive = false;
          KARNATAKA_TEMPLES.forEach(t => delete t.distance);
          const nearbyBtn = document.getElementById('nearby-temples-btn');
          if (nearbyBtn) {
            nearbyBtn.innerHTML = '📍 Nearby';
            nearbyBtn.className = "flex-shrink-0 px-3.5 py-1.5 bg-gold hover:bg-gold/90 text-black text-xs font-black rounded-xl transition-all shadow-md";
          }
          this.renderKarnatakaTemplesGrid();
        } else if (areas[val]) {
          const area = areas[val];
          this.calculateAndSortNearby(area.lat, area.lng, area.name);
        }
      });
    }

    // Nearby Temples Geolocation trigger
    const nearbyBtn = document.getElementById('nearby-temples-btn');
    if (nearbyBtn) {
      nearbyBtn.addEventListener('click', () => {
        // Toggle off if already active
        if (this.sortByDistanceActive) {
          this.sortByDistanceActive = false;
          KARNATAKA_TEMPLES.forEach(t => delete t.distance);
          nearbyBtn.innerHTML = '📍 Nearby';
          nearbyBtn.className = "flex-shrink-0 px-3.5 py-1.5 bg-gold hover:bg-gold/90 text-black text-xs font-black rounded-xl transition-all shadow-md";
          if (areaSelect) areaSelect.value = "all";
          this.renderKarnatakaTemplesGrid();
          return;
        }

        nearbyBtn.innerHTML = '⚡ Scanning GPS...';
        nearbyBtn.classList.add('animate-pulse');
        
        if (!navigator.geolocation) {
          // Geolocation not supported -> open area selector
          this.calculateAndSortNearby(12.9716, 77.5946, "Bengaluru (Default)");
          if (areaSelect) areaSelect.value = "bengaluru";
          return;
        }

        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const userLat = pos.coords.latitude;
            const userLng = pos.coords.longitude;
            
            // Find closest known city/region
            let closestCity = "Near You";
            let minCityDist = 9999;
            const cities = [
              { name: "Bengaluru", lat: 12.9716, lng: 77.5946 },
              { name: "Mysuru", lat: 12.2958, lng: 76.6394 },
              { name: "Udupi", lat: 13.3409, lng: 74.7473 },
              { name: "Mangaluru", lat: 12.8530, lng: 74.8427 },
              { name: "Belagavi", lat: 15.8497, lng: 74.4977 },
              { name: "Hubballi", lat: 15.3533, lng: 75.1487 },
              { name: "Hampi", lat: 15.3350, lng: 76.4562 },
              { name: "Shivamogga", lat: 13.9299, lng: 75.5681 },
              { name: "Tumakuru", lat: 13.3400, lng: 77.1000 }
            ];

            cities.forEach(c => {
              const d = this.haversine(userLat, userLng, c.lat, c.lng);
              if (d < minCityDist) {
                minCityDist = d;
                closestCity = c.name;
              }
            });

            const label = minCityDist < 40 ? `📍 ${closestCity} (${userLat.toFixed(2)}°N)` : '📍 Near You';
            this.calculateAndSortNearby(userLat, userLng, label);
          },
          (err) => {
            console.warn("GPS access blocked or timed out, falling back to instant Area selector", err);
            // Fallback to Bengaluru and highlight Area Select
            this.calculateAndSortNearby(12.9716, 77.5946, "Bengaluru (Selected)");
            if (areaSelect) {
              areaSelect.value = "bengaluru";
              areaSelect.classList.add('ring-2', 'ring-gold', 'animate-pulse');
              setTimeout(() => areaSelect.classList.remove('ring-2', 'ring-gold', 'animate-pulse'), 3000);
            }
          },
          {
            enableHighAccuracy: true,
            timeout: 8000,
            maximumAge: 60000
          }
        );
      });
    }
  }
  setupDivyaSubTabs() {
    const tabAyur = document.getElementById('divya-tab-ayur');
    const tabTemple = document.getElementById('divya-tab-temple');
    const panelAyur = document.getElementById('divya-panel-ayur');
    const panelTemple = document.getElementById('divya-panel-temple');

    if (tabAyur && tabTemple && panelAyur && panelTemple) {
      tabAyur.addEventListener('click', () => {
        tabAyur.className = "flex-1 py-2 text-xs font-extrabold rounded-lg bg-gold text-black transition-all";
        tabTemple.className = "flex-1 py-2 text-xs font-bold text-white/60 hover:text-white transition-all";
        panelAyur.classList.remove('hidden');
        panelTemple.classList.add('hidden');
      });

      tabTemple.addEventListener('click', () => {
        tabTemple.className = "flex-1 py-2 text-xs font-extrabold rounded-lg bg-gold text-black transition-all";
        tabAyur.className = "flex-1 py-2 text-xs font-bold text-white/60 hover:text-white transition-all";
        panelTemple.classList.remove('hidden');
        panelAyur.classList.add('hidden');
        
        // Ensure variables are instantiated
        if (this.sortByDistanceActive === undefined) {
          this.sortByDistanceActive = false;
        }
        if (this.selectedTempleCategory === undefined) {
          this.selectedTempleCategory = 'all';
        }
        if (this.templeSearchQuery === undefined) {
          this.templeSearchQuery = '';
        }
        
        this.renderKarnatakaTemplesGrid();
      });
    }
  }

  openAyurvedaRemedyModal(remedy) {
    const modal = document.getElementById('media-modal');
    const modalTitle = document.getElementById('media-modal-title');
    const modalBody = document.getElementById('media-modal-body');

    modalTitle.innerHTML = `
      <div class="flex items-center gap-3">
        <span class="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded">AYURVEDA RECIPE</span>
        <h2 class="text-lg md:text-xl font-bold font-serif text-white">${remedy.title}</h2>
      </div>
    `;

    modalBody.innerHTML = `
      <div class="p-6 space-y-6">
        <div class="flex items-center gap-4 border-b border-white/10 pb-4">
          <span class="text-5xl">${remedy.icon}</span>
          <div>
            <span class="text-[10px] bg-gold/15 text-gold border border-gold/25 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">${remedy.category}</span>
            <p class="text-xs text-white/50 mt-2 font-mono">${remedy.dosha}</p>
          </div>
        </div>

        <div class="space-y-4">
          <div>
            <h4 class="text-xs font-bold text-gold uppercase tracking-wider mb-2">🌿 Ingredients</h4>
            <p class="text-xs text-white/80 leading-relaxed font-sans bg-white/5 border border-white/5 p-3 rounded-xl">${remedy.ingredients}</p>
          </div>

          <div>
            <h4 class="text-xs font-bold text-gold uppercase tracking-wider mb-2">🥣 Preparation Instructions</h4>
            <p class="text-xs text-white/80 leading-relaxed font-sans bg-white/5 border border-white/5 p-4 rounded-xl whitespace-pre-line">${remedy.instructions}</p>
          </div>
        </div>

        <div class="p-3 bg-white/5 border border-white/10 rounded-xl flex items-center gap-3">
          <span class="text-lg">⚖️</span>
          <div class="text-[10px] text-white/60 leading-normal">
            <strong>Disclaimer:</strong> Ayurveda remedies are traditional home solutions. Consult an Ayurvedic Vaidya or physician for chronic health concerns.
          </div>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  setupPranayamaListeners() {
    const btn = document.getElementById('pranayama-toggle-btn');
    if (btn) {
      btn.addEventListener('click', () => {
        if (this.pranayamaInterval) {
          this.stopPranayama();
        } else {
          this.startPranayama();
        }
      });
    }
  }

  startPranayama() {
    const btn = document.getElementById('pranayama-toggle-btn');
    const timerEl = document.getElementById('pranayama-timer');
    const textEl = document.getElementById('pranayama-state-text');
    const instEl = document.getElementById('pranayama-instruction');
    const innerCircle = document.getElementById('pranayama-circle-inner');
    const outerCircle = document.getElementById('pranayama-circle-outer');

    if (btn) btn.textContent = "Stop Sadhana";

    this.pranayamaSeconds = 0;
    let cycleTime = 0;
    let currentCycleIdx = 0;

    const runBreathingCycle = () => {
      const cycle = GUIDED_PRANAYAMA.cycles[currentCycleIdx];
      
      // Update circle animation classes & text
      if (textEl) textEl.textContent = cycle.name;
      if (instEl) instEl.textContent = cycle.instruction;

      // Reset outer & inner circle transition styling classes
      if (outerCircle && innerCircle) {
        outerCircle.className = "w-40 h-40 rounded-full border border-gold/25 flex flex-col items-center justify-center relative mb-6";
        innerCircle.className = "w-24 h-24 rounded-full bg-gold/10 border border-gold flex items-center justify-center text-black font-extrabold text-sm transition-all duration-1000 shadow-lg shadow-gold/10";
        
        const className = cycle.name.toLowerCase();
        outerCircle.classList.add(className);
        innerCircle.classList.add(className);

        // Scale inner circle
        innerCircle.style.transform = `scale(${cycle.circleScale})`;
      }

      cycleTime++;
      this.pranayamaSeconds++;

      // Update timer display
      if (timerEl) {
        const mins = Math.floor(this.pranayamaSeconds / 60).toString().padStart(2, '0');
        const secs = (this.pranayamaSeconds % 60).toString().padStart(2, '0');
        timerEl.textContent = `${mins}:${secs}`;
      }

      // Transition to next cycle phase
      if (cycleTime >= cycle.duration) {
        cycleTime = 0;
        currentCycleIdx = (currentCycleIdx + 1) % GUIDED_PRANAYAMA.cycles.length;
      }
    };

    // Trigger instantly, then interval
    runBreathingCycle();
    this.pranayamaInterval = setInterval(runBreathingCycle, 1000);
  }

  stopPranayama() {
    clearInterval(this.pranayamaInterval);
    this.pranayamaInterval = null;

    const btn = document.getElementById('pranayama-toggle-btn');
    const timerEl = document.getElementById('pranayama-timer');
    const textEl = document.getElementById('pranayama-state-text');
    const instEl = document.getElementById('pranayama-instruction');
    const innerCircle = document.getElementById('pranayama-circle-inner');
    const outerCircle = document.getElementById('pranayama-circle-outer');

    if (btn) btn.textContent = "Start Sadhana";
    if (timerEl) timerEl.textContent = "00:00";
    if (textEl) textEl.textContent = "Ready";
    if (instEl) instEl.textContent = "Click Start to begin alternate nostril box breathing. Balance your vital energy (Prana).";

    if (outerCircle && innerCircle) {
      outerCircle.className = "w-40 h-40 rounded-full border border-gold/25 flex flex-col items-center justify-center relative mb-6";
      innerCircle.className = "w-24 h-24 rounded-full bg-gold/10 border border-gold flex items-center justify-center text-black font-extrabold text-sm transition-all duration-1000 shadow-lg shadow-gold/10";
      innerCircle.style.transform = "scale(1.0)";    }
  }

  handleHashChange() {
    const page = document.getElementById('catalog-explorer-page');
    if (!page) return;

    if (window.location.hash === '#catalog-explorer') {
      page.classList.remove('hidden');
      page.classList.add('flex');
      document.body.classList.add('overflow-hidden');
      this.initCatalogExplorer();
    } else {
      page.classList.add('hidden');
      page.classList.remove('flex');
      document.body.classList.remove('overflow-hidden');
    }
  }

  initCatalogExplorer() {
    if (this.isCatalogExplorerInitialized) {
      this.renderCatalogGrid();
      return;
    }
    
    // Bind search input
    const searchInput = document.getElementById('catalog-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.catalogSearchQuery = e.target.value.toLowerCase().trim();
        this.renderCatalogGrid();
      });
    }

    // Bind category checkboxes
    const catContainer = document.getElementById('catalog-filter-category');
    if (catContainer) {
      catContainer.querySelectorAll('input').forEach(chk => {
        chk.addEventListener('change', () => this.renderCatalogGrid());
      });
    }

    // Bind access select
    const accessSelect = document.getElementById('catalog-filter-access');
    if (accessSelect) {
      accessSelect.addEventListener('change', () => this.renderCatalogGrid());
    }

    // Bind sort select
    const sortSelect = document.getElementById('catalog-sort');
    if (sortSelect) {
      sortSelect.addEventListener('change', () => this.renderCatalogGrid());
    }

    // Bind Reset button
    const resetBtn = document.getElementById('reset-catalog-filters');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        this.catalogSearchQuery = '';
        if (accessSelect) accessSelect.value = 'all';
        if (sortSelect) sortSelect.value = 'rating';
        if (catContainer) {
          catContainer.querySelectorAll('input').forEach(chk => chk.checked = true);
        }
        this.renderCatalogGrid();
      });
    }

    // Bind close button
    const closeBtn = document.getElementById('close-catalog-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        window.location.hash = '#library';
      });
    }

    this.isCatalogExplorerInitialized = true;
    this.catalogSearchQuery = '';
    this.renderCatalogGrid();
  }

  renderCatalogGrid() {
    const grid = document.getElementById('catalog-grid');
    if (!grid) return;

    const all = this.contentData ? this.contentData.content || [] : [];
    
    // Get checked categories
    const checkedCats = [];
    const catContainer = document.getElementById('catalog-filter-category');
    if (catContainer) {
      catContainer.querySelectorAll('input:checked').forEach(chk => {
        checkedCats.push(chk.value);
      });
    }

    // Get access filter
    const accessSelect = document.getElementById('catalog-filter-access');
    const accessFilter = accessSelect ? accessSelect.value : 'all';

    // Get sort filter
    const sortSelect = document.getElementById('catalog-sort');
    const sortVal = sortSelect ? sortSelect.value : 'rating';

    // Filter
    let filtered = all.filter(item => {
      // Category match
      let matchesCat = checkedCats.includes(item.category);
      if (item.category === 'Video Series' && checkedCats.includes('Docu-Series')) {
        matchesCat = true;
      }
      
      // Access match
      let matchesAccess = true;
      if (accessFilter === 'free') matchesAccess = !item.isPremium;
      if (accessFilter === 'premium') matchesAccess = item.isPremium;

      // Keyword match
      let matchesSearch = true;
      if (this.catalogSearchQuery) {
        matchesSearch = item.title.toLowerCase().includes(this.catalogSearchQuery) ||
                        (item.tagline && item.tagline.toLowerCase().includes(this.catalogSearchQuery)) ||
                        (item.desc && item.desc.toLowerCase().includes(this.catalogSearchQuery)) ||
                        (item.description && item.description.toLowerCase().includes(this.catalogSearchQuery));
      }

      return matchesCat && matchesAccess && matchesSearch;
    });

    // Sort
    if (sortVal === 'rating') {
      filtered.sort((a, b) => parseFloat(b.rating || 0) - parseFloat(a.rating || 0));
    } else if (sortVal === 'newest') {
      filtered.sort((a, b) => parseInt(b.year || 0) - parseInt(a.year || 0));
    } else if (sortVal === 'az') {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortVal === 'za') {
      filtered.sort((a, b) => b.title.localeCompare(a.title));
    }

    // Update count badge
    const countBadge = document.getElementById('catalog-count-badge');
    if (countBadge) {
      countBadge.textContent = `Showing ${filtered.length} of ${all.length} items`;
    }

    if (!filtered.length) {
      grid.innerHTML = `<div class="col-span-3 text-center text-white/40 py-16 text-sm font-sans">No items match your filters. Try resetting!</div>`;
      return;
    }

    grid.innerHTML = filtered.map(item => this.createContentCardHTML(item, item.category === 'Audiobooks & Legends' || item.category === 'Ebook & Audio Series', 'w-full')).join('');

    // Bind card interactions (play button, watchlist toggle, preview button, and card clicks)
    this.bindCardInteractions(grid);
  }


  // Helper methods for watchlist, readers, and video/audio story triggers
  toggleWatchlist(id) {
    if (this.watchlist.includes(id)) {
      this.watchlist = this.watchlist.filter(x => x !== id);
    } else {
      this.watchlist.push(id);
    }
    localStorage.setItem('hs_watchlist', JSON.stringify(this.watchlist));
    SoundEffects.playClick();
    this.renderContentRows();
  }

  playVideoStory(item) {
    this.playContent(item, false);
  }

  playAudioStory(item) {
    this.playContent(item, true);
  }

  updateDynamicSEO(title, description, image, path) {
    if (title) document.title = `${title} | Sanatana360`;
    if (description) {
      const descMeta = document.querySelector('meta[name="description"]');
      if (descMeta) descMeta.setAttribute('content', description);
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', description);
    }
    if (title) {
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute('content', `${title} | Sanatana360`);
      const twTitle = document.querySelector('meta[name="twitter:title"]');
      if (twTitle) twTitle.setAttribute('content', `${title} | Sanatana360`);
    }
    if (image) {
      const fullImg = image.startsWith('http') ? image : `https://www.sanatana360.com${image.startsWith('/') ? '' : '/'}${image}`;
      const ogImg = document.querySelector('meta[property="og:image"]');
      if (ogImg) ogImg.setAttribute('content', fullImg);
      const twImg = document.querySelector('meta[name="twitter:image"]');
      if (twImg) twImg.setAttribute('content', fullImg);
    }
    if (path) {
      const fullUrl = path.startsWith('http') ? path : `https://www.sanatana360.com/${path.replace(/^\/?/, '')}`;
      const ogUrl = document.querySelector('meta[property="og:url"]');
      if (ogUrl) ogUrl.setAttribute('content', fullUrl);
      const canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) canonical.setAttribute('href', fullUrl);
    }
  }

  openReader(item) {
    if (item) {
      this.updateDynamicSEO(item.title, item.description || item.tagline, item.imageUrl, `#course-${item.id}`);
    }
    if (window.flipBook) {
      window.flipBook.open(item);
    } else {
      this.openDocuReader(item);
    }
  }

  getUserScores() {
    return DatabaseService.getUserScores();
  }

  setupEyeMovements() {
    const pupilGroups = document.querySelectorAll('#eye-pupil-group');
    const pupils = document.querySelectorAll('#eye-pupil');
    const eyeSvgs = document.querySelectorAll('#human-eye');
    const blinkLids = document.querySelectorAll('#eye-blink-lid');

    if (!pupilGroups.length) return;

    const handlePointer = (mouseX, mouseY) => {
      pupilGroups.forEach((pupilGroup, idx) => {
        const eyeSvg = eyeSvgs[idx];
        const pupil = pupils[idx];
        if (!eyeSvg) return;

        const rect = eyeSvg.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const eyeCenterX = rect.left + rect.width / 2;
        const eyeCenterY = rect.top + rect.height / 2;

        const dx = mouseX - eyeCenterX;
        const dy = mouseY - eyeCenterY;
        const dist = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx);

        // Elliptical ocular range matching realistic horizontal vs vertical travel (no double transform!)
        const factor = Math.min(1, dist / 260);
        const tx = Math.cos(angle) * 9.5 * factor;
        const ty = Math.sin(angle) * 4.2 * factor;

        pupilGroup.removeAttribute('transform');
        pupilGroup.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;

        // Real pupil focus response (constricts smoothly up close, relaxes when far)
        if (pupil) {
          pupil.setAttribute('r', dist < 130 ? '4.2' : (dist < 280 ? '5.0' : '5.6'));
        }
      });
    };

    let rafScheduled = false;
    let lastX = 0;
    let lastY = 0;
    const schedulePointer = (x, y) => {
      lastX = x;
      lastY = y;
      if (rafScheduled) return;
      rafScheduled = true;
      window.requestAnimationFrame(() => {
        rafScheduled = false;
        handlePointer(lastX, lastY);
      });
    };

    window.addEventListener('mousemove', (e) => schedulePointer(e.clientX, e.clientY), { passive: true });
    window.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches[0]) {
        schedulePointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    // Natural anatomical upper-eyelid blink (occasional natural double blink, never squashes sclera)
    const triggerBlink = () => {
      blinkLids.forEach(lid => {
        lid.style.transform = 'scaleY(1)';
        setTimeout(() => {
          lid.style.transform = 'scaleY(0)';
        }, 115);
      });
    };

    setInterval(() => {
      triggerBlink();
      if (Math.random() < 0.28) {
        setTimeout(triggerBlink, 240);
      }
    }, 4200 + Math.random() * 2500);
  }


  // ─────────────────────────────────────────────────────────────
  // ── ALL MASTER INTERACTIVE ENGINES & FEATURES ────────────────
  // ─────────────────────────────────────────────────────────────

  // 1. 360 Virtual Darshana & Daily Digital Aarti
  initVirtualDarshana() {
    const modal = document.getElementById('virtual-darshana-modal');
    const closeBtn = document.getElementById('close-darshana-modal-btn');

    if (closeBtn && modal) {
      closeBtn.onclick = () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        if (this.darshanaAudio) {
          this.darshanaAudio.pause();
          this.darshanaAudio = null;
        }
      };
    }

    const temples = {
      kashi: {
        name: "Kashi Vishwanath Jyotirlinga",
        loc: "Varanasi, Uttar Pradesh",
        img: "/images/shiva.jpg",
        shloka: "कर्पूरगौरं करुणावतारं संसारसारम् भुजगेन्द्रहारम् । सदावसन्तं हृदयारविन्दे भवं भवानीसहितं नमामि ॥"
      },
      kedarnath: {
        name: "Kedarnath Himalayan Sanctum",
        loc: "Rudraprayag, Uttarakhand",
        img: "/images/shiva_neelkanth.jpg",
        shloka: "महादेवं महात्मानं महाध्यानं परायणम् । महापाप हरं देवं मकाराय नमो नमः ॥"
      },
      tirupati: {
        name: "Tirumala Sri Venkateswara Swamy",
        loc: "Tirupati, Andhra Pradesh",
        img: "/images/vishnu.jpg",
        shloka: "कौसल्या सुप्रजा राम पूर्वा संध्या प्रवर्तते । उत्तिष्ठ नरशार्दूल कर्तव्यं दैवनिह्निकम् ॥"
      },
      udupi: {
        name: "Udupi Sri Krishna Matha",
        loc: "Udupi, Karnataka",
        img: "/images/krishna_cover.jpg",
        shloka: "वसुदेवसुतं देवं कंसचाणूरमर्दनम् । देवकीपरमानन्दं कृष्णं वन्दे जगद्गुरुम् ॥"
      },
      meenakshi: {
        name: "Arulmigu Meenakshi Sundareswarar",
        loc: "Madurai, Tamil Nadu",
        img: "/images/meenakshi.jpg",
        shloka: "सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके । शरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते ॥"
      }
    };

    // Temple Switcher
    document.querySelectorAll('.darshana-tab-btn').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('.darshana-tab-btn').forEach(b => {
          b.className = "darshana-tab-btn flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border border-white/10 bg-white/5 text-white/70 hover:border-gold/50 transition-all cursor-pointer";
        });
        btn.className = "darshana-tab-btn flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border border-gold bg-gold text-black transition-all cursor-pointer";

        const tKey = btn.getAttribute('data-temple');
        const t = temples[tKey] || temples.kashi;

        const bgImg = document.getElementById('darshana-bg-img');
        const tName = document.getElementById('darshana-temple-name');
        const tLoc = document.getElementById('darshana-temple-loc');
        const tShloka = document.getElementById('darshana-shloka-text');

        if (bgImg) bgImg.src = t.img;
        if (tName) tName.textContent = t.name;
        if (tLoc) tLoc.textContent = t.loc;
        if (tShloka) tShloka.textContent = '"' + t.shloka + '"';
      };
    });

    // Ring Bell Action
    const bellBtn = document.getElementById('darshana-ring-bell-btn');
    if (bellBtn) {
      bellBtn.onclick = () => {
        bellBtn.classList.add('scale-125');
        setTimeout(() => bellBtn.classList.remove('scale-125'), 300);

        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(880, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 1.2);
          gain.gain.setValueAtTime(0.6, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 1.2);
        } catch (e) {}

        if (window.awardKarmaPoints) window.awardKarmaPoints(5, "Morning Bell Ring");
      };
    }

    // Light Diya Action
    const diyaBtn = document.getElementById('darshana-light-diya-btn');
    const diyaFlame = document.getElementById('darshana-diya-flame');
    if (diyaBtn && diyaFlame) {
      diyaBtn.onclick = () => {
        diyaFlame.classList.remove('hidden');
        diyaFlame.classList.add('flex');
        diyaBtn.classList.add('border-gold', 'bg-gold/20');
        if (window.awardKarmaPoints) window.awardKarmaPoints(5, "Diya Lighting");
      };
    }

    // Offer Flowers Action
    const flowerBtn = document.getElementById('darshana-offer-flowers-btn');
    const petalsCont = document.getElementById('darshana-petals-container');
    if (flowerBtn && petalsCont) {
      flowerBtn.onclick = () => {
        petalsCont.innerHTML = '';
        petalsCont.classList.remove('hidden');

        const flowerEmojis = ['🌸', '🌺', '🌼', '🪷', '✨'];
        for (let i = 0; i < 16; i++) {
          const petal = document.createElement('span');
          petal.textContent = flowerEmojis[Math.floor(Math.random() * flowerEmojis.length)];
          petal.className = "absolute text-lg sm:text-2xl transition-all duration-1000 ease-out";
          petal.style.left = (Math.random() * 85 + 5) + '%';
          petal.style.top = '-20px';
          petal.style.opacity = '1';
          petalsCont.appendChild(petal);

          setTimeout(() => {
            petal.style.top = (Math.random() * 60 + 35) + '%';
            petal.style.transform = 'rotate(' + (Math.random() * 360) + 'deg) scale(' + (Math.random() * 0.5 + 0.8) + ')';
          }, 50);
        }

        if (window.awardKarmaPoints) window.awardKarmaPoints(5, "Flower Offering");
      };
    }

    // Aarti Chants Action
    const chantBtn = document.getElementById('darshana-chant-btn');
    const chantLabel = document.getElementById('darshana-chant-label');
    if (chantBtn) {
      chantBtn.onclick = () => {
        if (!this.darshanaAudio) {
          this.darshanaAudio = new Audio('https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=meditation-flute-112197.mp3');
          this.darshanaAudio.loop = true;
          this.darshanaAudio.volume = 0.4;
          this.darshanaAudio.play().catch(() => {});
          if (chantLabel) chantLabel.textContent = "Chants Playing ⏸";
          chantBtn.classList.add('border-gold', 'bg-gold/20');
        } else {
          this.darshanaAudio.pause();
          this.darshanaAudio = null;
          if (chantLabel) chantLabel.textContent = "Aarti Chants";
          chantBtn.classList.remove('border-gold', 'bg-gold/20');
        }
      };
    }
  }

  // 2. Gita Life Compass & Shloka of the Day
  initGitaCompass() {
    const modal = document.getElementById('gita-compass-modal');
    const openBtn = document.getElementById('header-gita-btn');
    const closeBtn = document.getElementById('close-gita-modal-btn');
    const shareBtn = document.getElementById('whatsapp-share-gita-btn');

    if (openBtn && modal) {
      openBtn.onclick = () => {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
      };
    }
    if (closeBtn && modal) {
      closeBtn.onclick = () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      };
    }

    const gitaVerses = {
      anxiety: {
        ref: "BHAGAVAD GITA 2.14",
        sanskrit: "मात्रास्पर्शास्तु कौन्तेय शीतोष्णसुखदुःखदाः ।<br>आगमापायिनोऽनित्यास्तांस्तितिक्षस्व भारत ॥",
        translit: '"Matra-sparshas tu kaunteya sheetoshna-sukha-duhkha-dah..."',
        meaning: "O son of Kunti, the contact between senses and sensory objects gives rise to fleeting perceptions of cold and heat, pleasure and pain. They come and go; learn to endure them without losing your equilibrium.",
        action: "⚡ Practical Action: Realize that this phase of stress is temporary like passing weather. Ground your mind in stillness and continue your duty with calm courage."
      },
      confusion: {
        ref: "BHAGAVAD GITA 2.47",
        sanskrit: "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।<br>मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥",
        translit: '"Karmanye vadhikaraste ma phaleshu kadachana..."',
        meaning: "You have a right solely to perform your righteous duty, but never to the fruits of action. Never consider yourself the cause of results, nor let your mind attach to inaction.",
        action: "⚡ Practical Action: Stop over-analyzing 10 different futures. Pick the single most righteous, productive step you can take today and execute it with 100% devotion."
      },
      anger: {
        ref: "BHAGAVAD GITA 2.62-63",
        sanskrit: "क्रोधाद्भवति संमोहः संमोहात्स्मृतिविभ्रमः ।<br>स्मृतिभ्रंशाद् बुद्धिनाशो बुद्धिनाशात्प्रणश्यति ॥",
        translit: '"Krodhad bhavati sammohah sammohat smriti-vibhramah..."',
        meaning: "From anger arises delusion; from delusion comes loss of memory; from loss of memory, the intellect is destroyed; and when intellect is destroyed, a person is ruined.",
        action: "⚡ Practical Action: Pause before reacting. Take 5 deep belly breaths. Anger clouds strategic intellect—respond with calculated wisdom rather than impulsive emotion."
      },
      career: {
        ref: "BHAGAVAD GITA 3.19",
        sanskrit: "तस्मादसक्तः सततं कार्यं कर्म समाचर ।<br>असक्तो ह्याचरन्कर्म परमाप्नोति पूरुषः ॥",
        translit: '"Tasmad asaktah satatam karyam karma samachara..."',
        meaning: "Therefore, without being attached to the fruits of activities, constantly perform your duty with excellence, for by working without attachment one attains the highest state.",
        action: "⚡ Practical Action: Focus on mastering your craftsmanship and delivering immense value. Recognition and wealth naturally follow supreme competence."
      },
      grief: {
        ref: "BHAGAVAD GITA 2.20",
        sanskrit: "न जायते म्रियते वा कदाचिन् नायं भूत्वा भविता वा न भूयः ।<br>अजो नित्यः शाश्वतोऽयं पुराणो न हन्यते हन्यमाने शरीरे ॥",
        translit: '"Na jayate mriyate va kadachin..."',
        meaning: "The soul is never born, nor does it die at any time. It is unborn, eternal, ever-existing, and primeval. It is not destroyed when the body is slain.",
        action: "⚡ Practical Action: Honor the memories of loved ones by embodying their noble qualities. True love and the immortal spirit transcend physical form."
      },
      focus: {
        ref: "BHAGAVAD GITA 6.5",
        sanskrit: "उद्धरेदात्मनात्मानं नात्मानमवसादयेत् ।<br>आत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः ॥",
        translit: '"Uddhared atmanatmanam natmanam avasadayet..."',
        meaning: "Elevate yourself through your own mind; do not degrade yourself. For the mind alone is the greatest friend of the self, and the mind alone can be the greatest enemy.",
        action: "⚡ Practical Action: Eliminate phone distractions for the next 45 minutes. Take command of your own focus—your mind is your instrument of greatness."
      }
    };

    const updateGitaDisplay = (moodKey) => {
      const v = gitaVerses[moodKey] || gitaVerses.confusion;
      const refEl = document.getElementById('gita-verse-ref');
      const sanskritEl = document.getElementById('gita-shloka-sanskrit');
      const translitEl = document.getElementById('gita-shloka-translit');
      const meaningEl = document.getElementById('gita-shloka-meaning');
      const actionEl = document.getElementById('gita-shloka-action');

      if (refEl) refEl.textContent = v.ref;
      if (sanskritEl) sanskritEl.innerHTML = v.sanskrit;
      if (translitEl) translitEl.textContent = v.translit;
      if (meaningEl) meaningEl.innerHTML = '<strong>Meaning:</strong> ' + v.meaning;
      if (actionEl) actionEl.innerHTML = v.action;

      if (shareBtn) {
        const cleanSanskrit = v.sanskrit.replace(/<br>/g, ' ');
        const shareMsg = encodeURIComponent('⚜️ *Gita Wisdom of the Day* (' + v.ref + ')\n\n"' + cleanSanskrit + '"\n\n📖 *Meaning:* ' + v.meaning + '\n\n✨ Explore 200+ ancient Indian sagas on Sanatana360: https://www.sanatana360.com');
        shareBtn.onclick = () => {
          window.open('https://api.whatsapp.com/send?text=' + shareMsg, '_blank');
        };
      }
    };

    document.querySelectorAll('.gita-emotion-btn').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('.gita-emotion-btn').forEach(b => {
          b.className = "gita-emotion-btn p-2 rounded-xl border border-white/10 bg-white/5 text-white/70 hover:border-gold/50 text-xs font-bold flex flex-col items-center gap-1 transition-all cursor-pointer";
        });
        btn.className = "gita-emotion-btn p-2 rounded-xl border border-gold bg-gold/15 text-gold text-xs font-bold flex flex-col items-center gap-1 transition-all cursor-pointer";

        const mood = btn.getAttribute('data-mood');
        updateGitaDisplay(mood);
      };
    });

    updateGitaDisplay('confusion');
  }

  // 3. Ayurvedic Prakriti (Dosha) Body-Type Analyzer
  initDoshaAnalyzer() {
    const modal = document.getElementById('dosha-analyzer-modal');
    const openBtn = document.getElementById('header-dosha-btn');
    const closeBtn = document.getElementById('close-dosha-modal-btn');
    const quizCont = document.getElementById('dosha-quiz-container');
    const resCont = document.getElementById('dosha-result-container');
    const qCard = document.getElementById('dosha-question-card');
    const retakeBtn = document.getElementById('retake-dosha-btn');

    let currentStep = 0;
    let scores = { vata: 0, pitta: 0, kapha: 0 };

    const questions = [
      {
        q: "What best describes your natural body frame & weight tendency?",
        options: [
          { text: "Lean, slim, prominent joints, finds it hard to gain weight.", type: "vata" },
          { text: "Medium, athletic build, maintains steady balanced weight.", type: "pitta" },
          { text: "Solid, broad shoulders, strong build, gains weight easily.", type: "kapha" },
        ]
      },
      {
        q: "How is your typical digestion and hunger pattern?",
        options: [
          { text: "Irregular: Sometimes very hungry, other times forgets to eat.", type: "vata" },
          { text: "Sharp & Strong: Gets irritable if meals are delayed, fast digestion.", type: "pitta" },
          { text: "Slow & Steady: Can easily skip meals without feeling irritated.", type: "kapha" },
        ]
      },
      {
        q: "When under pressure or stress, your first emotional response is:",
        options: [
          { text: "Anxiety, overthinking, restlessness, and worry.", type: "vata" },
          { text: "Impatience, irritability, or fiery frustration.", type: "pitta" },
          { text: "Calm resistance, withdrawing quietly, or seeking comfort food.", type: "kapha" },
        ]
      },
      {
        q: "How would you describe your sleep quality?",
        options: [
          { text: "Light, easily awakened by small noises, active dreams.", type: "vata" },
          { text: "Moderate (6-7 hrs), falls asleep fast, wakes up energized.", type: "pitta" },
          { text: "Deep, heavy (8+ hrs), loves sleeping in and morning warmth.", type: "kapha" },
        ]
      },
      {
        q: "Which climate and weather makes you feel most comfortable?",
        options: [
          { text: "Warm, sunny, humid weather (dislikes dry cold winds).", type: "vata" },
          { text: "Cool, breezy, shade (dislikes intense humid summer heat).", type: "pitta" },
          { text: "Warm, dry, sunny weather (dislikes cold damp monsoon).", type: "kapha" },
        ]
      }
    ];

    const renderStep = () => {
      if (!qCard) return;
      const q = questions[currentStep];

      let optsHtml = '';
      q.options.forEach(opt => {
        optsHtml += '<button class="dosha-option-btn w-full p-3 rounded-xl bg-white/5 border border-white/10 hover:border-emerald-500/60 text-left text-xs text-white/80 hover:text-white flex items-center gap-3 transition-all cursor-pointer" data-type="' + opt.type + '"><span class="w-5 h-5 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-[10px] text-emerald-300 font-bold flex-shrink-0">&bull;</span><span class="flex-grow font-sans">' + opt.text + '</span></button>';
      });

      qCard.innerHTML = '<div class="flex justify-between items-center text-[10px] font-mono text-emerald-400 font-bold mb-2"><span>STEP ' + (currentStep + 1) + ' OF ' + questions.length + '</span><span>PRAKRITI ASSESSMENT</span></div><h4 class="text-sm sm:text-base font-bold font-serif text-white">' + q.q + '</h4><div class="space-y-2 pt-2">' + optsHtml + '</div>';

      qCard.querySelectorAll('.dosha-option-btn').forEach(btn => {
        btn.onclick = () => {
          const type = btn.getAttribute('data-type');
          scores[type] = (scores[type] || 0) + 1;
          currentStep++;

          if (currentStep < questions.length) {
            renderStep();
          } else {
            showDoshaResult();
          }
        };
      });
    };

    const showDoshaResult = () => {
      quizCont?.classList.add('hidden');
      resCont?.classList.remove('hidden');

      let winner = 'pitta';
      let maxScore = -1;
      for (const [k, v] of Object.entries(scores)) {
        if (v > maxScore) {
          maxScore = v;
          winner = k;
        }
      }

      const doshaData = {
        vata: {
          title: "💨 Vata Constitution (Air & Space)",
          desc: "You are creative, quick-thinking, and enthusiastic. Your energy operates in bursts and thrives on warmth, grounding routines, and nourishing warm foods.",
          favor: "Warm soups, cooked grains, ghee, nuts, ginger tea, sweet ripe fruits.",
          reduce: "Cold salads, iced drinks, raw dry snacks, irregular late meals."
        },
        pitta: {
          title: "🔥 Pitta Constitution (Fire & Water)",
          desc: "You are purposeful, articulate, and have strong digestion and sharp intellect. Your energy thrives on cooling foods, moderation, and peaceful nature walks.",
          favor: "Cooling coconut water, cucumbers, sweet fruits, coriander, mint, ghee.",
          reduce: "Excess spicy chilies, fermented sour foods, deep-fried snacks, skipping meals."
        },
        kapha: {
          title: "🌿 Kapha Constitution (Earth & Water)",
          desc: "You are calm, loyal, strong, and enduring with high immunity. Your energy thrives on active morning exercise, light warm spices, and invigorating routines.",
          favor: "Light warm soups, black pepper, turmeric, honey, steamed veggies, legumes.",
          reduce: "Heavy dairy creams, excess cold sweets, oily snacks, daytime naps."
        }
      };

      const res = doshaData[winner] || doshaData.pitta;
      const wTitle = document.getElementById('dosha-winner-title');
      const wDesc = document.getElementById('dosha-winner-desc');
      const wFavor = document.getElementById('dosha-foods-favor');
      const wReduce = document.getElementById('dosha-foods-reduce');

      if (wTitle) wTitle.textContent = res.title;
      if (wDesc) wDesc.textContent = res.desc;
      if (wFavor) wFavor.textContent = res.favor;
      if (wReduce) wReduce.textContent = res.reduce;
    };

    if (openBtn && modal) {
      openBtn.onclick = () => {
        quizCont?.classList.remove('hidden');
        resCont?.classList.add('hidden');
        renderStep();
        modal.classList.remove('hidden');
        modal.classList.add('flex');
      };
    }
    if (closeBtn && modal) {
      closeBtn.onclick = () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      };
    }
    if (retakeBtn) {
      retakeBtn.onclick = () => {
        currentStep = 0;
        scores = { vata: 0, pitta: 0, kapha: 0 };
        quizCont?.classList.remove('hidden');
        resCont?.classList.add('hidden');
        renderStep();
      };
    }
  }

  // 4. Vedic Raga Sound Therapy & Meditation Harmonizer

  openMudraModal(symptomKey) {
    const modal = document.getElementById('mudra-studio-modal');
    if (!modal) return;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if (symptomKey && this.setMudraSymptom) {
      this.setMudraSymptom(symptomKey);
    }
  }

  initMudraStudio() {
    const modal = document.getElementById('mudra-studio-modal');
    const openBtn = document.getElementById('header-mudra-btn');
    const mobileBtn = document.getElementById('mobile-mudra-btn');
    const closeBtn = document.getElementById('close-mudra-modal-btn');
    const symptomBtns = document.querySelectorAll('.mudra-sym-btn');
    const cardImg = document.getElementById('mudra-card-img');
    const elementBadge = document.getElementById('mudra-element-badge');
    const sanskritName = document.getElementById('mudra-sanskrit-name');
    const displayTitle = document.getElementById('mudra-display-title');
    const fingerSteps = document.getElementById('mudra-finger-steps');
    const benefitsDesc = document.getElementById('mudra-benefits-desc');
    const timerText = document.getElementById('mudra-timer-text');
    const timerCircle = document.getElementById('mudra-timer-circle');
    const timerStartBtn = document.getElementById('mudra-timer-start-btn');
    const timerResetBtn = document.getElementById('mudra-timer-reset-btn');
    const startIcon = document.getElementById('mudra-start-icon');
    const startLabel = document.getElementById('mudra-start-label');
    const breathPhase = document.getElementById('mudra-breath-phase');
    const breathSub = document.getElementById('mudra-breath-sub');
    const openCourseBtn = document.getElementById('open-mudra-course-btn');
    if (!modal) return;

    const mudras = {
      apana_vayu: {
        title: "Apana Vayu Mudra (Emergency Heart & Panic Calmer)",
        sanskrit: "Mrit-Sanjeevani Hastamudra",
        elements: "🔥 Fire + 💨 Air + 🌿 Earth",
        img: "/images/mudra_apana_vayu.jpg",
        steps: "1. Fold index finger touching the root (mount) of the thumb.<br>2. Touch tips of middle and ring fingers to the thumb tip.<br>3. Keep little finger extended straight and relaxed.",
        benefits: "Stimulates the vagus nerve, lowers acute blood pressure spikes, regulates erratic heart rhythm, and halts panic attacks in 3–5 minutes.",
        courseId: "course_mudra_vigyan_stress"
      },
      gyan: {
        title: "Gyan & Chin Mudra (Gesture of Cosmic Consciousness & Focus)",
        sanskrit: "Jnana / Chin Hastamudra",
        elements: "🔥 Fire + 💨 Air (Consciousness)",
        img: "/images/mudra_gyan_chin.jpg",
        steps: "1. Join the tip of your index finger with the tip of your thumb.<br>2. Keep the other three fingers (middle, ring, little) relaxed and extended.<br>3. Rest palms facing upward on your knees.",
        benefits: "Stimulates the pituitary and pineal glands, dispels racing overthinking, enhances memory retention, and melts chronic workday burnout.",
        courseId: "course_mudra_vigyan_stress"
      },
      prana: {
        title: "Prana Mudra (Gesture of Vital Life Force & Anti-Fatigue)",
        sanskrit: "Prana Hastamudra",
        elements: "🔥 Fire + 🌿 Earth + 💧 Water",
        img: "/images/mudra_prana_vitality.jpg",
        steps: "1. Join tips of ring finger and little finger to the tip of your thumb.<br>2. Keep index and middle fingers pointing straight upwards.<br>3. Rest hands comfortably on knees.",
        benefits: "Activates Root Chakra (Muladhara), restores depleted Ojas, cures chronic fatigue, and builds an energetic shield against stress.",
        courseId: "course_mudra_vigyan_stress"
      },
      shunya: {
        title: "Shunya & Vayu Mudra (Gesture of Stillness & Insomnia Relief)",
        sanskrit: "Shunya / Vayu Hastamudra",
        elements: "🌌 Space + 💨 Air Neutralizer",
        img: "/images/mudra_shunya_vayu.jpg",
        steps: "1. Bend the middle finger flat against the base of the thumb.<br>2. Press thumb gently over the middle finger knuckle.<br>3. Keep remaining three fingers extended straight.",
        benefits: "Reduces spatial dizziness and restlessness, pacifies erratic Vata dosha, and activates deep restorative delta sleep.",
        courseId: "course_mudra_sleep_clarity"
      },
      hakini: {
        title: "Hakini Mudra (Gesture of Hemispheric Brain Balance & Memory)",
        sanskrit: "Hakini Hastamudra",
        elements: "🧠 All 5 Elements Interconnected",
        img: "/images/mudra_hakini_brain_sync.jpg",
        steps: "1. Bring both hands in front of the solar plexus or heart.<br>2. Press tips of all 5 right fingers against corresponding 5 left fingertips.<br>3. Form a sacred open dome cage with palms apart.",
        benefits: "Synchronizes left and right cerebral hemispheres, maximizes cognitive clarity, and banishes brain fog in 3 minutes.",
        courseId: "course_mudra_sleep_clarity"
      }
    };

    let activeKey = 'apana_vayu';
    let timerInterval = null;
    let breathTimeout = null;
    const totalSeconds = 300;
    let remainingSeconds = 300;
    let isTimerRunning = false;

    const setMudra = (key) => {
      activeKey = key;
      const m = mudras[key] || mudras.apana_vayu;
      
      if (cardImg) cardImg.src = m.img;
      if (elementBadge) elementBadge.textContent = m.elements;
      if (sanskritName) sanskritName.textContent = m.sanskrit;
      if (displayTitle) displayTitle.textContent = m.title;
      if (fingerSteps) fingerSteps.innerHTML = m.steps;
      if (benefitsDesc) benefitsDesc.textContent = m.benefits;

      symptomBtns.forEach(btn => {
        if (btn.getAttribute('data-mudra') === key) {
          btn.className = "mudra-sym-btn flex-shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold border border-gold bg-gold text-black transition-all cursor-pointer whitespace-nowrap shadow-md shadow-gold/20";
        } else {
          btn.className = "mudra-sym-btn flex-shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold border border-white/10 bg-white/5 text-white/70 hover:border-gold/40 hover:text-white transition-all cursor-pointer whitespace-nowrap";
        }
      });
    };

    this.setMudraSymptom = setMudra;

    symptomBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-mudra');
        setMudra(key);
      });
    });

    const updateTimerDisplay = () => {
      const mins = Math.floor(remainingSeconds / 60);
      const secs = remainingSeconds % 60;
      if (timerText) timerText.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      if (timerCircle) {
        const pct = (remainingSeconds / totalSeconds) * 100;
        timerCircle.setAttribute('stroke-dasharray', `${pct}, 100`);
      }
    };

    const runBreathAnimation = () => {
      if (!isTimerRunning) return;
      let phase = 0;
      const loop = () => {
        if (!isTimerRunning) return;
        if (phase === 0) {
          if (breathPhase) breathPhase.textContent = "🌬️ Inhale Slowly (4s)";
          if (breathSub) breathSub.textContent = "Draw subtle prana through the nose";
          breathTimeout = setTimeout(() => { phase = 1; loop(); }, 4000);
        } else if (phase === 1) {
          if (breathPhase) breathPhase.textContent = "🧘 Hold with Mudra (7s)";
          if (breathSub) breathSub.textContent = "Channel prana into the heart and fingertips";
          breathTimeout = setTimeout(() => { phase = 2; loop(); }, 7000);
        } else {
          if (breathPhase) breathPhase.textContent = "🍃 Exhale Completely (8s)";
          if (breathSub) breathSub.textContent = "Release all mental tension and cortisol";
          breathTimeout = setTimeout(() => { phase = 0; loop(); }, 8000);
        }
      };
      loop();
    };

    const stopBreathAnimation = () => {
      if (breathTimeout) {
        clearTimeout(breathTimeout);
        breathTimeout = null;
      }
      if (breathPhase) breathPhase.textContent = "4-7-8 Breath Pace: Paused";
      if (breathSub) breathSub.textContent = "Inhale 4s • Hold 7s • Exhale 8s";
    };

    const startTimer = () => {
      if (isTimerRunning) {
        isTimerRunning = false;
        clearInterval(timerInterval);
        stopBreathAnimation();
        if (startIcon) startIcon.textContent = "▶";
        if (startLabel) startLabel.textContent = "Resume Practice";
      } else {
        isTimerRunning = true;
        if (startIcon) startIcon.textContent = "⏸";
        if (startLabel) startLabel.textContent = "Pause Timer";
        runBreathAnimation();
        timerInterval = setInterval(() => {
          if (remainingSeconds > 0) {
            remainingSeconds--;
            updateTimerDisplay();
          } else {
            clearInterval(timerInterval);
            isTimerRunning = false;
            stopBreathAnimation();
            if (startIcon) startIcon.textContent = "✓";
            if (startLabel) startLabel.textContent = "Completed (Namaste)";
            if (breathPhase) breathPhase.textContent = "✨ Session Completed (Shanti)";
          }
        }, 1000);
      }
    };

    const resetTimer = () => {
      clearInterval(timerInterval);
      stopBreathAnimation();
      isTimerRunning = false;
      remainingSeconds = totalSeconds;
      updateTimerDisplay();
      if (startIcon) startIcon.textContent = "▶";
      if (startLabel) startLabel.textContent = "Start Practice";
      if (breathPhase) breathPhase.textContent = "4-7-8 Breath Pace: Ready";
    };

    if (timerStartBtn) timerStartBtn.addEventListener('click', startTimer);
    if (timerResetBtn) timerResetBtn.addEventListener('click', resetTimer);

    if (openCourseBtn) {
      openCourseBtn.addEventListener('click', () => {
        const m = mudras[activeKey];
        if (m && m.courseId) {
          modal.classList.add('hidden');
          modal.classList.remove('flex');
          const allCourses = window.COURSES_DATA ? (window.COURSES_DATA.content || window.COURSES_DATA) : [];
          const found = Array.isArray(allCourses) ? allCourses.find(c => c.id === m.courseId) : null;
          if (found && window.appInstance) {
            window.appInstance.openReader(found);
          }
        }
      });
    }

    const openModal = () => {
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      setMudra(activeKey);
    };

    const closeModal = () => {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      if (isTimerRunning) {
        startTimer();
      }
    };

    if (openBtn) openBtn.addEventListener('click', openModal);
    if (mobileBtn) mobileBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    }
  }

  initRagaTherapy() {
    const modal = document.getElementById('raga-therapy-modal');
    const openBtn = document.getElementById('header-raga-btn');
    const closeBtn = document.getElementById('close-raga-modal-btn');
    const playBtn = document.getElementById('raga-play-toggle-btn');
    const playIcon = document.getElementById('raga-play-icon');
    const playText = document.getElementById('raga-play-text');
    const breathCircle = document.getElementById('pranayama-circle');
    const breathLabel = document.getElementById('pranayama-breath-label');

    const ragas = {
      bhairav: {
        title: "🌅 Raga Bhairav: Morning Awakening",
        effect: "Alpha Brainwaves • Mental Clarity • Focus",
        audio: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=meditation-flute-112197.mp3"
      },
      sarang: {
        title: "☀️ Raga Sarang: Midday Vitality",
        effect: "Energy Flow • Alertness • Productivity",
        audio: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=meditation-flute-112197.mp3"
      },
      yaman: {
        title: "🌆 Raga Yaman: Sunset Tranquility",
        effect: "Stress Release • Emotional Balance • Peace",
        audio: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=meditation-flute-112197.mp3"
      },
      darbari: {
        title: "🌙 Raga Darbari: Deep Delta Sleep",
        effect: "Soothing Flute • Deep Relaxation • Delta Sleep Waves",
        audio: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=meditation-flute-112197.mp3"
      }
    };

    let selectedRaga = 'bhairav';
    let isRagaPlaying = false;
    let breathInterval = null;

    const startBreathCycle = () => {
      stopBreathCycle();
      let phase = 0;

      const runPhase = () => {
        if (!breathCircle || !breathLabel) return;
        if (phase === 0) {
          breathLabel.textContent = "Inhale (4s)";
          breathCircle.style.transform = "scale(1.4)";
          breathCircle.style.opacity = "1";
          breathInterval = setTimeout(() => { phase = 1; runPhase(); }, 4000);
        } else if (phase === 1) {
          breathLabel.textContent = "Hold (7s)";
          breathCircle.style.transform = "scale(1.4)";
          breathCircle.style.opacity = "0.85";
          breathInterval = setTimeout(() => { phase = 2; runPhase(); }, 7000);
        } else {
          breathLabel.textContent = "Exhale (8s)";
          breathCircle.style.transform = "scale(0.9)";
          breathCircle.style.opacity = "0.5";
          breathInterval = setTimeout(() => { phase = 0; runPhase(); }, 8000);
        }
      };
      runPhase();
    };

    const stopBreathCycle = () => {
      if (breathInterval) {
        clearTimeout(breathInterval);
        breathInterval = null;
      }
    };

    const stopRagaAudio = () => {
      if (this.ragaAudio) {
        this.ragaAudio.pause();
        this.ragaAudio = null;
      }
      isRagaPlaying = false;
      if (playIcon) playIcon.textContent = "▶";
      if (playText) playText.textContent = "Play Therapy Audio";
    };

    const playRagaAudio = () => {
      const r = ragas[selectedRaga] || ragas.bhairav;
      this.ragaAudio = new Audio(r.audio);
      this.ragaAudio.loop = true;
      this.ragaAudio.volume = 0.35;
      this.ragaAudio.play().catch(() => {});
      isRagaPlaying = true;
      if (playIcon) playIcon.textContent = "⏸";
      if (playText) playText.textContent = "Pause Therapy Audio";
    };

    document.querySelectorAll('.raga-track-btn').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('.raga-track-btn').forEach(b => {
          b.className = "raga-track-btn p-3 rounded-2xl border border-white/10 bg-white/5 text-white/70 hover:border-gold/50 text-xs font-bold flex flex-col items-center gap-1 transition-all cursor-pointer";
        });
        btn.className = "raga-track-btn p-3 rounded-2xl border border-gold bg-gold/15 text-gold text-xs font-bold flex flex-col items-center gap-1 transition-all cursor-pointer";

        selectedRaga = btn.getAttribute('data-raga');
        const r = ragas[selectedRaga] || ragas.bhairav;

        const curTitle = document.getElementById('raga-current-title');
        const curEffect = document.getElementById('raga-current-effect');

        if (curTitle) curTitle.textContent = r.title;
        if (curEffect) curEffect.textContent = r.effect;

        if (isRagaPlaying) {
          stopRagaAudio();
          playRagaAudio();
        }
      };
    });

    if (openBtn && modal) {
      openBtn.onclick = () => {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        startBreathCycle();
      };
    }
    if (closeBtn && modal) {
      closeBtn.onclick = () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        stopRagaAudio();
        stopBreathCycle();
      };
    }
    if (playBtn) {
      playBtn.onclick = () => {
        if (!isRagaPlaying) {
          playRagaAudio();
        } else {
          stopRagaAudio();
        }
      };
    }
  }

  // 5. Grand Vedic Math & Ancient Memory Mastery Lab
  initVedicMathCalculator() {
    const modal = document.getElementById('vedic-math-modal');
    const openBtn = document.getElementById('try-vedic-math-btn');
    const closeBtn = document.getElementById('close-vedic-math-modal-btn');

    if (openBtn && modal) {
      openBtn.onclick = () => {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
      };
    }

    if (closeBtn && modal) {
      closeBtn.onclick = () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      };
    }

    // Main Tabs: Math vs Memory
    const mathTab = document.getElementById('vmath-main-tab-math');
    const memoryTab = document.getElementById('vmath-main-tab-memory');
    const mathSec = document.getElementById('vmath-section-math');
    const memSec = document.getElementById('vmath-section-memory');

    if (mathTab && memoryTab && mathSec && memSec) {
      mathTab.onclick = () => {
        mathTab.className = "py-2.5 px-3 rounded-xl text-xs font-bold transition-all bg-gradient-to-r from-gold to-amber-500 text-black shadow-md cursor-pointer";
        memoryTab.className = "py-2.5 px-3 rounded-xl text-xs font-bold transition-all text-white/70 hover:text-white cursor-pointer";
        mathSec.classList.remove('hidden');
        memSec.classList.add('hidden');
      };

      memoryTab.onclick = () => {
        memoryTab.className = "py-2.5 px-3 rounded-xl text-xs font-bold transition-all bg-gradient-to-r from-gold to-amber-500 text-black shadow-md cursor-pointer";
        mathTab.className = "py-2.5 px-3 rounded-xl text-xs font-bold transition-all text-white/70 hover:text-white cursor-pointer";
        memSec.classList.remove('hidden');
        mathSec.classList.add('hidden');
      };
    }

    // ── 6 Math Models Sub-Tabs ──
    document.querySelectorAll('.vmath-model-tab').forEach(tab => {
      tab.onclick = () => {
        const modelId = tab.getAttribute('data-model');
        document.querySelectorAll('.vmath-model-tab').forEach(t => {
          t.className = "vmath-model-tab px-3 py-1.5 rounded-xl text-xs font-bold bg-white/5 text-white/70 hover:border-gold/40 hover:text-white border border-white/10 transition-all cursor-pointer whitespace-nowrap";
        });
        tab.className = "vmath-model-tab px-3 py-1.5 rounded-xl text-xs font-bold bg-gold text-black transition-all cursor-pointer whitespace-nowrap";

        document.querySelectorAll('.vmath-panel').forEach(p => p.classList.add('hidden'));
        document.getElementById('vmath-model-panel-' + modelId)?.classList.remove('hidden');
      };
    });

    // Model 1: Criss-Cross Multiplication (Urdhva Tiryagbhyam)
    const calcBtn1 = document.getElementById('vmath-calc-btn-1');
    if (calcBtn1) {
      calcBtn1.onclick = () => {
        const a = parseInt(document.getElementById('vmath-input-1a')?.value || '43');
        const b = parseInt(document.getElementById('vmath-input-1b')?.value || '62');
        const resEl = document.getElementById('vmath-result-1');
        if (isNaN(a) || isNaN(b) || a < 10 || a > 99 || b < 10 || b > 99) {
          if (resEl) resEl.innerHTML = '<span class="text-red-400">Please enter two 2-digit numbers (10 to 99)!</span>';
          return;
        }
        const a1 = Math.floor(a / 10), a2 = a % 10;
        const b1 = Math.floor(b / 10), b2 = b % 10;
        
        const right = a2 * b2;
        const cross = (a1 * b2) + (a2 * b1);
        const left = a1 * b1;
        const total = a * b;

        if (resEl) {
          resEl.innerHTML = `
            <div class="text-sm font-bold text-white mb-1"><strong>${a} &times; ${b} = <span class="text-gold text-base">${total.toLocaleString('en-IN')}</span></strong> ⚡</div>
            <div class="text-[11px] text-white/80 space-y-0.5 pt-1">
              <div>&bull; <strong>Step 1 (Vertical Right):</strong> ${a2} &times; ${b2} = ${right}</div>
              <div>&bull; <strong>Step 2 (Crosswise):</strong> (${a1} &times; ${b2}) + (${a2} &times; ${b1}) = ${a1*b2} + ${a2*b1} = ${cross}</div>
              <div>&bull; <strong>Step 3 (Vertical Left):</strong> ${a1} &times; ${b1} = ${left}</div>
              <div class="text-gold font-bold pt-1">&bull; Combine digits with carries: ${total.toLocaleString('en-IN')}</div>
            </div>
          `;
        }
      };
    }

    // Model 2: Squaring 5s (Ekadhikena Purvena)
    const calcBtn2 = document.getElementById('vmath-calc-btn-2');
    if (calcBtn2) {
      calcBtn2.onclick = () => {
        const val = parseInt(document.getElementById('vmath-input-2')?.value || '85');
        const resEl = document.getElementById('vmath-result-2');
        if (isNaN(val) || val % 10 !== 5) {
          if (resEl) resEl.innerHTML = '<span class="text-red-400">Please enter a number ending in 5 (e.g. 25, 45, 85, 115)!</span>';
          return;
        }
        const front = Math.floor(val / 10);
        const frontProd = front * (front + 1);
        const ans = frontProd * 100 + 25;
        if (resEl) {
          resEl.innerHTML = `
            <div class="text-sm font-bold text-white mb-1"><strong>${val}&sup2; = <span class="text-gold text-base">${ans.toLocaleString('en-IN')}</span></strong> ⚡</div>
            <div class="text-[11px] text-white/80 pt-1">
              &bull; <strong>Formula:</strong> ${front} &times; (${front} + 1) = ${frontProd}, then append 25 ➔ <strong>${ans.toLocaleString('en-IN')}</strong>!
            </div>
          `;
        }
      };
    }

    // Model 3: Base 100 Nikhilam
    const calcBtn3 = document.getElementById('vmath-calc-btn-3');
    if (calcBtn3) {
      calcBtn3.onclick = () => {
        const n1 = parseInt(document.getElementById('vmath-input-3a')?.value || '96');
        const n2 = parseInt(document.getElementById('vmath-input-3b')?.value || '93');
        const resEl = document.getElementById('vmath-result-3');
        if (isNaN(n1) || isNaN(n2)) return;
        const d1 = n1 - 100;
        const d2 = n2 - 100;
        const leftPart = n1 + d2;
        const rightPart = Math.abs(d1 * d2);
        const ans = n1 * n2;
        if (resEl) {
          resEl.innerHTML = `
            <div class="text-sm font-bold text-white mb-1"><strong>${n1} &times; ${n2} = <span class="text-gold text-base">${ans.toLocaleString('en-IN')}</span></strong> ⚡</div>
            <div class="text-[11px] text-white/80 space-y-0.5 pt-1">
              <div>&bull; <strong>Deficits from 100:</strong> (${d1}) and (${d2})</div>
              <div>&bull; <strong>Left Part:</strong> ${n1} + (${d2}) = ${leftPart}</div>
              <div>&bull; <strong>Right Part:</strong> (${d1}) &times; (${d2}) = ${String(rightPart).padStart(2, '0')}</div>
              <div class="text-gold font-bold pt-1">&bull; Instant Result: ${ans.toLocaleString('en-IN')}</div>
            </div>
          `;
        }
      };
    }

    // Model 4: Square Roots by Vilokanam
    const calcBtn4 = document.getElementById('vmath-calc-btn-4');
    if (calcBtn4) {
      calcBtn4.onclick = () => {
        const val = parseInt(document.getElementById('vmath-input-4')?.value || '5184');
        const resEl = document.getElementById('vmath-result-4');
        const root = Math.sqrt(val);
        if (isNaN(val) || !Number.isInteger(root) || val < 100 || val > 9999) {
          if (resEl) resEl.innerHTML = '<span class="text-red-400">Please enter a valid 3 or 4 digit perfect square (e.g. 5184, 2025, 3136, 7225)!</span>';
          return;
        }
        const lastDigit = val % 10;
        const tensGroup = Math.floor(val / 100);
        let possibleUnits = [0];
        if (lastDigit === 1) possibleUnits = [1, 9];
        if (lastDigit === 4) possibleUnits = [2, 8];
        if (lastDigit === 5) possibleUnits = [5];
        if (lastDigit === 6) possibleUnits = [4, 6];
        if (lastDigit === 9) possibleUnits = [3, 7];

        const tensDigit = Math.floor(Math.sqrt(tensGroup));

        if (resEl) {
          resEl.innerHTML = `
            <div class="text-sm font-bold text-white mb-1"><strong>&radic;${val} = <span class="text-gold text-base">${root}</span></strong> ⚡ (Calculated in 2 seconds!)</div>
            <div class="text-[11px] text-white/80 space-y-0.5 pt-1">
              <div>&bull; <strong>Last Digit ${lastDigit}:</strong> Unit digit must be ${possibleUnits.join(' or ')}.</div>
              <div>&bull; <strong>First Part ${tensGroup}:</strong> Lies between ${tensDigit}&sup2; (${tensDigit*tensDigit}) and ${tensDigit+1}&sup2; (${(tensDigit+1)*(tensDigit+1)}) ➔ Tens digit is ${tensDigit}.</div>
              <div>&bull; <strong>Comparing:</strong> ${tensDigit} &times; ${tensDigit+1} = ${tensDigit*(tensDigit+1)}. Since ${tensGroup} is ${tensGroup < tensDigit*(tensDigit+1) ? 'smaller' : 'larger'}, pick unit ${root%10}.</div>
            </div>
          `;
        }
      };
    }

    // Model 5: 11-Multiplication
    const calcBtn5 = document.getElementById('vmath-calc-btn-5');
    if (calcBtn5) {
      calcBtn5.onclick = () => {
        const val = parseInt(document.getElementById('vmath-input-5')?.value || '63');
        const resEl = document.getElementById('vmath-result-5');
        if (isNaN(val)) return;
        const ans = val * 11;
        if (resEl) {
          resEl.innerHTML = `
            <div class="text-sm font-bold text-white mb-1"><strong>${val} &times; 11 = <span class="text-gold text-base">${ans.toLocaleString('en-IN')}</span></strong> ⚡</div>
            <div class="text-[11px] text-white/80 pt-1">
              &bull; <strong>Sutra Antyayoreva:</strong> Insert intermediate sum of adjacent digits into middle ➔ ${ans.toLocaleString('en-IN')}.
            </div>
          `;
        }
      };
    }

    // Model 6: Day of Week (Shakabda Chronometry)
    const calcBtn6 = document.getElementById('vmath-calc-btn-6');
    if (calcBtn6) {
      calcBtn6.onclick = () => {
        const dateVal = document.getElementById('vmath-input-6')?.value || '1947-08-15';
        const resEl = document.getElementById('vmath-result-6');
        const dateObj = new Date(dateVal);
        if (isNaN(dateObj.getTime())) return;
        const days = ['Sunday (Ravivara)', 'Monday (Somavara)', 'Tuesday (Mangalavara)', 'Wednesday (Budhavara)', 'Thursday (Guruvara)', 'Friday (Shukravara)', 'Saturday (Shanivara)'];
        const dayName = days[dateObj.getDay()];
        if (resEl) {
          resEl.innerHTML = `
            <div class="text-sm font-bold text-white mb-1"><strong>${dateObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} was <span class="text-gold text-base">${dayName}</span></strong> ⚡</div>
            <div class="text-[11px] text-white/80 pt-1">
              &bull; <strong>Vedic Modulo Code:</strong> Century Offset + Year Code + Month Digit mod 7 = ${dateObj.getDay()} (${dayName}).
            </div>
          `;
        }
      };
    }

    // ── 3 Ancient Memory Tools Sub-Tabs ──
    document.querySelectorAll('.vmemory-tool-tab').forEach(tab => {
      tab.onclick = () => {
        const toolId = tab.getAttribute('data-memtool');
        document.querySelectorAll('.vmemory-tool-tab').forEach(t => {
          t.className = "vmemory-tool-tab px-3 py-1.5 rounded-xl text-xs font-bold bg-white/5 text-white/70 hover:border-gold/40 hover:text-white border border-white/10 transition-all cursor-pointer whitespace-nowrap";
        });
        tab.className = "vmemory-tool-tab px-3 py-1.5 rounded-xl text-xs font-bold bg-gold text-black transition-all cursor-pointer whitespace-nowrap";

        document.querySelectorAll('.vmemory-panel').forEach(p => p.classList.add('hidden'));
        document.getElementById('vmemory-tool-panel-' + toolId)?.classList.remove('hidden');
      };
    });

    // Memory Tool 1: Katapayadi Cipher
    const calcMem1 = document.getElementById('vmemory-calc-btn-1');
    if (calcMem1) {
      calcMem1.onclick = () => {
        const numStr = (document.getElementById('vmemory-input-1')?.value || '314159').replace(/[^0-9]/g, '');
        const resEl = document.getElementById('vmemory-result-1');
        const kataTable = {
          '1': ['Ka (क)', 'Ta (ट)', 'Pa (प)', 'Ya (य)'],
          '2': ['Kha (ख)', 'Tha (ठ)', 'Pha (फ)', 'Ra (र)'],
          '3': ['Ga (ग)', 'Da (ड)', 'Ba (ब)', 'La (ल)'],
          '4': ['Gha (घ)', 'Dha (ढ)', 'Bha (भ)', 'Va (व)'],
          '5': ['Nga (ङ)', 'Na (ण)', 'Ma (म)', 'Sha (श)'],
          '6': ['Cha (च)', 'Ta (त)', 'Sha (ष)'],
          '7': ['Chha (छ)', 'Tha (थ)', 'Sa (स)'],
          '8': ['Ja (ज)', 'Da (द)', 'Ha (ह)'],
          '9': ['Jha (झ)', 'Dha (ध)'],
          '0': ['Nya (ञ)', 'Na (न)']
        };

        let cipherSanskrit = [];
        for (let i = 0; i < numStr.length; i++) {
          const d = numStr[i];
          const choices = kataTable[d] || ['Ka'];
          cipherSanskrit.push(choices[0]);
        }

        if (resEl) {
          resEl.innerHTML = `
            <div class="text-sm font-bold text-white mb-1"><strong>Number: ${numStr} ➔ Katapayadi Sanskrit Cipher:</strong></div>
            <div class="text-base font-serif text-gold font-bold my-1.5">${cipherSanskrit.join(' - ')}</div>
            <div class="text-[11px] text-white/70">Ancient Sanskrit verses strung these syllables into poetic chants to preserve mathematical constants across centuries without paper!</div>
          `;
        }
      };
    }

    // Memory Tool 2: Ashtavadhana 8-Item Challenge
    const ashtaBtn = document.getElementById('ashtavadhana-start-btn');
    if (ashtaBtn) {
      ashtaBtn.onclick = () => {
        const pool = ['🕉️ Om', '🪕 Veena', '🛕 Temple', '📜 Shloka', '🌿 Tulasi', '🐚 Shankha', '🔥 Agni', '👑 Crown', '🏹 Dhanush', '🪷 Lotus'];
        const selected = pool.sort(() => 0.5 - Math.random()).slice(0, 8);
        const display = document.getElementById('ashtavadhana-display');
        const feedback = document.getElementById('ashtavadhana-feedback');

        if (display) {
          display.innerHTML = selected.map(item => `<span class="px-3 py-1.5 rounded-xl bg-gold/20 border border-gold/40 text-gold font-bold text-xs animate-bounce">${item}</span>`).join('');
        }
        if (feedback) feedback.innerHTML = '<span class="text-amber-300">Memorizing 8 Sacred Items... Time remaining: 8s</span>';

        let sec = 8;
        const int = setInterval(() => {
          sec--;
          if (feedback) feedback.innerHTML = `<span class="text-amber-300">Memorizing 8 Sacred Items... Time remaining: ${sec}s</span>`;
          if (sec <= 0) {
            clearInterval(int);
            if (display) {
              display.innerHTML = `
                <div class="w-full space-y-2">
                  <span class="text-xs text-emerald-400 font-bold block">✨ Memory Challenge Complete!</span>
                  <p class="text-[11px] text-white/70">Can you recall all 8 items in reverse order to your study partner?</p>
                </div>
              `;
            }
            if (feedback) feedback.innerHTML = '<span class="text-emerald-400 font-bold">+50 Smriti Focus Karma Earned! 🧠</span>';
          }
        }, 1000);
      };
    }
  }

  // 6. Gurukula Kids Activity Kit & Printable Sample Sheet
  initGurukulaKits() {
    const printBtn = document.getElementById('open-print-sample-btn');
    if (printBtn) {
      printBtn.onclick = (e) => {
        e.preventDefault();
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
          alert("Please allow popups to print the Gurukula Activity Sheet!");
          return;
        }

        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>Gurukula Free Heritage Activity Sheet - Sanatana360</title>
            <style>
              body { font-family: 'Georgia', serif; padding: 40px; color: #111; max-width: 800px; margin: 0 auto; line-height: 1.6; }
              .header { text-align: center; border-bottom: 2px solid #d4af37; padding-bottom: 20px; margin-bottom: 30px; }
              .header h1 { margin: 0; color: #8b6508; font-size: 24px; }
              .header p { margin: 5px 0 0 0; font-size: 12px; color: #666; font-family: sans-serif; }
              .section { margin-bottom: 30px; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; }
              .section-title { font-size: 16px; font-weight: bold; color: #8b6508; margin-top: 0; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px; }
              .shloka-box { background: #fdfbf7; border: 1px dashed #d4af37; padding: 15px; border-radius: 8px; text-align: center; font-size: 14px; font-weight: bold; }
              .math-challenge { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; font-family: monospace; font-size: 14px; margin-top: 10px; }
              .math-item { border: 1px solid #cbd5e1; padding: 10px; border-radius: 6px; }
              .footer { text-align: center; margin-top: 40px; font-size: 11px; color: #888; border-top: 1px solid #eee; padding-top: 15px; }
              @media print { button { display: none; } }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>🕉️ GURUKULA BAL SANSKARA LEARNING KIT</h1>
              <p>Sanatana360 Heritage Education &bull; Screen-Free Daily Family Practice</p>
            </div>

            <div class="section">
              <h3 class="section-title">🪷 Part 1: Gayatri Shloka Chanting &amp; Memory Practice</h3>
              <div class="shloka-box">
                ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं ।<br>
                भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात् ॥
              </div>
              <p style="font-size: 12px; color: #444; margin-top: 10px;">
                <strong>Daily Practice:</strong> Recite 3 times every morning. Enhances focus, memory retention, and pronunciation.
              </p>
            </div>

            <div class="section">
              <h3 class="section-title">🧮 Part 2: Vedic Math 3-Second Mental Calculation</h3>
              <p style="font-size: 12px; color: #555;">Solve these 4 problems in your head using the <em>Ekadhikena Purvena</em> and <em>Antyayoreva</em> Sutras:</p>
              <div class="math-challenge">
                <div class="math-item">1) 25 × 25 = ______</div>
                <div class="math-item">2) 45 × 45 = ______</div>
                <div class="math-item">3) 34 × 11 = ______</div>
                <div class="math-item">4) 62 × 11 = ______</div>
              </div>
            </div>

            <div class="section">
              <h3 class="section-title">🎨 Part 3: Temple Architecture Knowledge Check</h3>
              <p style="font-size: 12px; color: #444;">
                1. Which medieval Indian empire built the iconic Stone Chariot in Hampi?<br>
                <strong>Answer:</strong> ____________________________________________<br><br>
                2. Which temple has 56 pillars that produce musical notes when gently tapped?<br>
                <strong>Answer:</strong> ____________________________________________
              </p>
            </div>

            <div class="footer">
              <p>© 2026 Sanatana360 &bull; Discover 200+ Documentaries, Bedtime Audiobooks &amp; Vedic Math at www.sanatana360.com</p>
            </div>

            <script>
              window.onload = function() { window.print(); };
            </script>
          </body>
          </html>
        `);
        printWindow.document.close();
      };
    }
  }

  // 7. Secret Mystery Vaults 60s Audio Clue Player
  initMysteryVault() {
    const clueBtns = document.querySelectorAll('.play-vault-clue-btn');
    if (!clueBtns.length) return;

    let activeAudioCtx = null;
    let activeChimeInterval = null;
    let activeBtn = null;
    let countdownTimer = null;

    const playMysticalSoundscape = (durationSec = 60, onFinish) => {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        activeAudioCtx = new AudioContext();
        if (activeAudioCtx.state === 'suspended') activeAudioCtx.resume();

        // Chimes chord: 528 Hz (Miracle Tone), 432 Hz, 639 Hz
        const chords = [528, 432, 639, 396, 741];
        let noteIdx = 0;

        const chime = () => {
          if (!activeAudioCtx) return;
          const freq = chords[noteIdx % chords.length];
          const now = activeAudioCtx.currentTime;

          const osc = activeAudioCtx.createOscillator();
          const gain = activeAudioCtx.createGain();
          const panner = activeAudioCtx.createStereoPanner ? activeAudioCtx.createStereoPanner() : null;

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);

          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.06, now + 0.1);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 3.8);

          if (panner) {
            panner.pan.setValueAtTime((Math.random() * 2) - 1, now);
            osc.connect(panner);
            panner.connect(gain);
          } else {
            osc.connect(gain);
          }
          gain.connect(activeAudioCtx.destination);

          osc.start(now);
          osc.stop(now + 4.0);
          noteIdx++;
        };

        chime();
        activeChimeInterval = setInterval(chime, 1800);

        countdownTimer = setTimeout(() => {
          stopSoundscape();
          if (onFinish) onFinish();
        }, durationSec * 1000);
      } catch (err) {
        console.warn("Soundscape fallback:", err);
        if (onFinish) onFinish();
      }
    };

    const stopSoundscape = () => {
      if (activeChimeInterval) clearInterval(activeChimeInterval);
      if (countdownTimer) clearTimeout(countdownTimer);
      if (activeAudioCtx) {
        activeAudioCtx.close().catch(() => {});
        activeAudioCtx = null;
      }
      activeChimeInterval = null;
      countdownTimer = null;
    };

    clueBtns.forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (activeBtn === btn) {
          // Toggle Pause
          stopSoundscape();
          btn.innerHTML = '<span>🔊</span> Listen 60s Clue';
          btn.classList.remove('bg-gold', 'text-black');
          activeBtn = null;
          return;
        }

        if (activeBtn) {
          activeBtn.innerHTML = '<span>🔊</span> Listen 60s Clue';
          activeBtn.classList.remove('bg-gold', 'text-black');
        }

        stopSoundscape();
        activeBtn = btn;
        btn.classList.add('bg-gold', 'text-black');

        let remaining = 60;
        btn.innerHTML = '<span class="animate-pulse">⏸</span> Playing Clue (' + remaining + 's)';

        const ticker = setInterval(() => {
          remaining--;
          if (remaining > 0 && activeBtn === btn) {
            btn.innerHTML = '<span class="animate-pulse">⏸</span> Playing Clue (' + remaining + 's)';
          } else {
            clearInterval(ticker);
          }
        }, 1000);

        playMysticalSoundscape(60, () => {
          clearInterval(ticker);
          btn.innerHTML = '<span>🔊</span> Listen 60s Clue';
          btn.classList.remove('bg-gold', 'text-black');
          activeBtn = null;
        });

        if (window.awardKarmaPoints) window.awardKarmaPoints(5, "Secret Clue Declassified");
      };
    });
  }

  // 8. Ask Rishi AI Consultation (Interactive Multi-Persona AI)
  initAskRishiAI() {
    const modal = document.getElementById('ask-rishi-modal');
    const openBtns = [
      document.getElementById('header-rishi-btn'),
      document.getElementById('mobile-rishi-btn'),
      document.getElementById('open-rishi-btn')
    ].filter(Boolean);
    const closeBtn = document.getElementById('close-rishi-modal-btn');
    const chatForm = document.getElementById('rishi-chat-form');
    const chatInput = document.getElementById('rishi-user-input');
    const chatHistory = document.getElementById('rishi-chat-history');
    const personaBtns = document.querySelectorAll('.rishi-persona-btn');
    const quotaBadge = document.getElementById('rishi-quota-badge');

    if (!modal) return;

    let selectedPersona = 'chanakya';
    let userQueriesCount = 0;

    const personaKnowledge = {
      chanakya: {
        name: "Acharya Chanakya",
        title: "Master of Statecraft, Economics & Tactical Strategy",
        avatar: "📜",
        greeting: "Pranam, seeker of strategy. Ask me on building unstoppable discipline, winning negotiations, managing wealth (Artha), or overcoming deceit.",
        responses: [
          "In the Arthashastra, I declare: 'Before you embark on any venture, ask yourself three questions: Why am I doing this? What might the results be? Will I be successful?' When you think deeply and find satisfactory answers, proceed fearlessly without looking back.",
          "A person should not be overly honest. Straight trees are chopped down first, and honest people are exploited first. Cultivate discreet wisdom and strategic patience.",
          "Wealth is the root of all Dharma and purpose. Conserve your energy, build alliances with individuals of virtue, and master your senses before attempting to conquer enemies.",
          "The biggest disease of the human mind is procrastination. What is to be done tomorrow, do today; what is to be done today, do this very moment."
        ]
      },
      patanjali: {
        name: "Maharishi Patanjali",
        title: "Master of Mind Control, Meditation & Yoga Sutras",
        avatar: "🧘",
        greeting: "Om. I am Patanjali. Ask me on quieting mental turbulence, overcoming anxiety, mastering breath (Pranayama), or cultivating razor-sharp focus.",
        responses: [
          "Yoga is 'Chitta Vritti Nirodha'—the conscious stilling of the fluctuations of the mind. When thoughts cease to agitate you, the observer abides in its true luminous nature.",
          "Practice becomes firmly grounded only when it is pursued with reverence, uninterruptedly, for a long period of time (Abhyasa and Vairagya). Detach from the outcome and focus wholly on the present breath.",
          "Undisturbed calmness of mind is attained by cultivating friendliness toward the happy, compassion for the unhappy, delight in the virtuous, and indifference toward the wicked.",
          "Your breath is the physical bridge to your subconscious mind. When breath is slow and rhythmic, the mind becomes tranquil and invincible."
        ]
      },
      charaka: {
        name: "Acharya Charaka",
        title: "Father of Ayurvedic Medicine, Vitality & Dinacharya",
        avatar: "🌿",
        greeting: "Aayushmaan Bhava! Ask me regarding balancing your Doshas (Vata, Pitta, Kapha), natural immunity (Ojas), seasonal diets, or deep restorative sleep.",
        responses: [
          "Food is your first medicine. Eating warm, freshly prepared seasonal meals aligned with your digestive fire (Agni) prevents ninety percent of modern metabolic diseases.",
          "A physician who fails to enter the body of a patient with the lamp of knowledge and compassion cannot treat disease. Maintain a balanced mind, for mental stress directly vitiates physical Ojas (vital immunity).",
          "Align your daily routine (Dinacharya) with the sun. Wake during Brahma Muhurta (pre-dawn), drink warm water, practice moderate movement, and retire to sleep before 10 PM to nourish the nervous system.",
          "Health is not merely the absence of disease, but a state of physiological balance, peaceful senses, and joyous consciousness (Prasanna Atma)."
        ]
      },
      krishna: {
        name: "Yogeshwara Sri Krishna",
        title: "Supreme Teacher of the Bhagavad Gita & Karma Yoga",
        avatar: "🪷",
        greeting: "Jai Sri Krishna. Ask me on resolving moral dilemmas, overcoming fear and attachment, discovering your Swadharma, or finding inner peace in the battlefield of life.",
        responses: [
          "Karmanye Vadhikaraste Ma Phaleshu Kadachana: You have a sacred right to perform your prescribed duty, but never to the fruits of action. Act with supreme excellence without being enslaved by greed or fear of failure.",
          "The mind is indeed restless and difficult to restrain, O Arjuna. But by sustained practice (Abhyasa) and non-attachment (Vairagya), it can be mastered completely.",
          "There is neither this world, nor the world beyond, nor happiness for the one who doubts. Cultivate unshakeable faith in your inner divinity and rise to fulfill your destiny.",
          "Whenever Dharma declines and righteousness is eclipsed, I manifest across every age to protect the good, transform negativity, and re-establish cosmic balance."
        ]
      }
    };

    const updatePersonaUI = (personaKey) => {
      selectedPersona = personaKey;
      personaBtns.forEach(b => {
        if (b.getAttribute('data-persona') === personaKey) {
          b.className = "rishi-persona-btn p-2 rounded-xl border border-gold bg-gold/20 text-gold text-xs font-bold flex flex-col items-center gap-1 transition-all shadow-md shadow-gold/15";
        } else {
          b.className = "rishi-persona-btn p-2 rounded-xl border border-white/10 bg-white/5 text-white/70 hover:border-gold/50 text-xs font-bold flex flex-col items-center gap-1 transition-all";
        }
      });

      const p = personaKnowledge[personaKey];
      if (chatHistory && p) {
        chatHistory.innerHTML = `
          <div class="flex gap-3 items-start p-3 rounded-xl bg-gold/10 border border-gold/25">
            <span class="text-2xl">${p.avatar}</span>
            <div class="space-y-1">
              <span class="text-xs font-bold text-gold font-serif block">${p.name} (${p.title})</span>
              <p class="text-xs text-white/85 leading-relaxed font-sans">${p.greeting}</p>
            </div>
          </div>
        `;
      }
    };

    personaBtns.forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        const p = btn.getAttribute('data-persona');
        if (p && personaKnowledge[p]) updatePersonaUI(p);
      };
    });

    openBtns.forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        updatePersonaUI(selectedPersona);
        if (chatInput) setTimeout(() => chatInput.focus(), 100);
      };
    });

    if (closeBtn) {
      closeBtn.onclick = () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      };
    }

    if (chatForm && chatInput && chatHistory) {
      chatForm.onsubmit = (e) => {
        e.preventDefault();
        const query = chatInput.value.trim();
        if (!query) return;

        // Render User Message
        const userMsgDiv = document.createElement('div');
        userMsgDiv.className = "flex justify-end";
        userMsgDiv.innerHTML = `
          <div class="bg-white/10 border border-white/20 rounded-2xl px-4 py-2.5 max-w-[85%] text-xs text-white font-sans">
            ${query}
          </div>
        `;
        chatHistory.appendChild(userMsgDiv);
        chatInput.value = '';
        chatHistory.scrollTop = chatHistory.scrollHeight;

        // Render Thinking State
        const thinkingDiv = document.createElement('div');
        thinkingDiv.className = "flex gap-2 items-center text-xs text-gold/70 italic p-2";
        thinkingDiv.innerHTML = `<span>🕉️</span> <span>${personaKnowledge[selectedPersona].name} is meditating on your inquiry...</span>`;
        chatHistory.appendChild(thinkingDiv);
        chatHistory.scrollTop = chatHistory.scrollHeight;

        setTimeout(() => {
          thinkingDiv.remove();
          const p = personaKnowledge[selectedPersona];
          const pool = p.responses;
          const answer = pool[userQueriesCount % pool.length];
          userQueriesCount++;

          const rishiMsgDiv = document.createElement('div');
          rishiMsgDiv.className = "flex gap-3 items-start p-3 rounded-xl bg-gold/15 border border-gold/30";
          rishiMsgDiv.innerHTML = `
            <span class="text-2xl flex-shrink-0">${p.avatar}</span>
            <div class="space-y-1">
              <span class="text-xs font-bold text-gold font-serif block">${p.name}</span>
              <p class="text-xs text-white/90 leading-relaxed font-serif">${answer}</p>
            </div>
          `;
          chatHistory.appendChild(rishiMsgDiv);
          chatHistory.scrollTop = chatHistory.scrollHeight;

          if (quotaBadge) {
            quotaBadge.textContent = "Query Answered ✓ (Unlimited Pass Active)";
          }
          if (window.awardKarmaPoints) window.awardKarmaPoints(10, "Rishi Wisdom Inquiry");
        }, 800);
      };
    }
  }

  // 9. Vedic Heritage Archetype Discovery (Interactive 3-Question Royal Quiz Engine)
  initArchetypeCertificate() {
    const modal = document.getElementById('archetype-modal');
    const openBtn = document.getElementById('header-archetype-btn');
    const mobileBtn = document.getElementById('mobile-archetype-btn');
    const closeBtn = document.getElementById('close-archetype-modal-btn');
    const quizContainer = document.getElementById('archetype-quiz-container');
    const questionCard = document.getElementById('archetype-question-card');
    const resultContainer = document.getElementById('archetype-result-container');
    const certUserName = document.getElementById('cert-user-name');
    const certBadge = document.getElementById('cert-archetype-badge');
    const certDesc = document.getElementById('cert-archetype-desc');
    const retakeBtn = document.getElementById('retake-archetype-btn');
    const shareBtn = document.getElementById('whatsapp-share-cert-btn');

    if (!modal) return;

    const quizData = [
      {
        q: "1. When you explore ancient India, what captivates your spirit most?",
        options: [
          { text: "Architectural engineering, sacred geometry, and musical pillars", archetype: "sage" },
          { text: "Kshatriya valor, righteous kings, and defensive martial arts", archetype: "guardian" },
          { text: "Upanishadic consciousness, meditation, and cosmic Yuga cycles", archetype: "philosopher" },
          { text: "Devotional temple arts, saintly miracles, and universal love", archetype: "visionary" }
        ]
      },
      {
        q: "2. When facing an ethical dilemma, which compass guides your decisions?",
        options: [
          { text: "Objective logic, strategic mastery, and structural clarity", archetype: "sage" },
          { text: "Fearless adherence to righteous duty (Dharma) at any cost", archetype: "guardian" },
          { text: "Stillness, detached witnessing, and inner self-inquiry", archetype: "philosopher" },
          { text: "Boundless empathy, seva (service), and surrender to God", archetype: "visionary" }
        ]
      },
      {
        q: "3. Which timeless Sanskrit aphorism resonates deepest with your soul?",
        options: [
          { text: "'Shilpa Vidya & Vastu Shastra' — The science of cosmic architecture", archetype: "sage" },
          { text: "'Yato Dharmastato Jayah' — Where there is Dharma, there is victory", archetype: "guardian" },
          { text: "'Aham Brahmasmi' — I am the infinite witness consciousness", archetype: "philosopher" },
          { text: "'Vasudhaiva Kutumbakam' — The entire world is one loving family", archetype: "visionary" }
        ]
      }
    ];

    const archetypeResults = {
      sage: {
        badge: "🏛️ The Architectural Sage",
        desc: "Possessing deep discernment for timeless structural beauty, temple acoustics, and civilizational preservation."
      },
      guardian: {
        badge: "⚔️ The Dharmic Guardian",
        desc: "Guided by unshakeable moral courage, tactical leadership, and an indomitable will to defend civilizational truth."
      },
      philosopher: {
        badge: "🧘 The Mystic Philosopher",
        desc: "Endowed with high intellectual curiosity, mastery over mental fluctuations, and profound intuition of cosmic Yugas."
      },
      visionary: {
        badge: "🪷 The Devotional Visionary",
        desc: "Radiating pure empathy, artistic grace, and an unwavering devotion that transforms life's struggles into divine nectar."
      }
    };

    let currentQ = 0;
    let scores = { sage: 0, guardian: 0, philosopher: 0, visionary: 0 };

    const renderQuestion = () => {
      if (!questionCard) return;
      if (currentQ >= quizData.length) {
        // Compute Winner
        let winningKey = 'sage';
        let maxScore = -1;
        for (const k in scores) {
          if (scores[k] > maxScore) {
            maxScore = scores[k];
            winningKey = k;
          }
        }

        const res = archetypeResults[winningKey] || archetypeResults.sage;
        const userName = localStorage.getItem('hs_user_name') || localStorage.getItem('hs_profile') || 'Scholar of Bharat';

        if (certUserName) certUserName.textContent = userName;
        if (certBadge) certBadge.textContent = res.badge;
        if (certDesc) certDesc.textContent = res.desc;

        if (quizContainer) quizContainer.classList.add('hidden');
        if (resultContainer) resultContainer.classList.remove('hidden');

        if (window.awardKarmaPoints) window.awardKarmaPoints(25, "Archetype Discovery Certified");
        return;
      }

      const qObj = quizData[currentQ];
      questionCard.innerHTML = `
        <div class="space-y-1">
          <div class="flex justify-between text-[10px] font-mono text-gold font-bold uppercase tracking-wider">
            <span>Question ${currentQ + 1} of ${quizData.length}</span>
            <span>Vedic Telemetry</span>
          </div>
          <h4 class="text-sm sm:text-base font-bold text-white font-serif">${qObj.q}</h4>
        </div>
        <div class="space-y-2.5 pt-2">
          ${qObj.options.map((opt, idx) => `
            <button class="archetype-opt-btn w-full text-left p-3.5 rounded-xl border border-white/10 bg-white/5 hover:border-gold hover:bg-gold/15 text-xs text-white/90 font-medium transition-all flex items-center justify-between group cursor-pointer" data-arch="${opt.archetype}">
              <span>${opt.text}</span>
              <span class="text-gold opacity-0 group-hover:opacity-100 transition-opacity font-bold">➔</span>
            </button>
          `).join('')}
        </div>
      `;

      questionCard.querySelectorAll('.archetype-opt-btn').forEach(btn => {
        btn.onclick = () => {
          const arch = btn.getAttribute('data-arch');
          if (arch && scores[arch] !== undefined) scores[arch]++;
          currentQ++;
          renderQuestion();
        };
      });
    };

    const openQuiz = (e) => {
      if (e) e.preventDefault();
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      currentQ = 0;
      scores = { sage: 0, guardian: 0, philosopher: 0, visionary: 0 };
      if (quizContainer) quizContainer.classList.remove('hidden');
      if (resultContainer) resultContainer.classList.add('hidden');
      renderQuestion();
    };

    if (openBtn) openBtn.onclick = openQuiz;
    if (mobileBtn) mobileBtn.onclick = openQuiz;

    if (closeBtn) {
      closeBtn.onclick = () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      };
    }

    if (retakeBtn) retakeBtn.onclick = openQuiz;

    if (shareBtn) {
      shareBtn.onclick = () => {
        const title = certBadge ? certBadge.textContent : 'Vedic Archetype';
        const text = encodeURIComponent("👑 I just completed the Vedic Heritage Archetype Discovery on Sanatana360 and was certified as: " + title + "! Discover your ancestral mindset: https://www.sanatana360.com");
        window.open('https://api.whatsapp.com/send?text=' + text, '_blank');
      };
    }
  }

  // 10. Interactive Temple & Geo-Spatial Map Explorer
  initMapExplorer() {
    const filterBtns = document.querySelectorAll('.region-filter-btn');
    const mapPins = document.querySelectorAll('.map-pin');
    const radarStatus = document.getElementById('map-radar-status');
    const visibleCountEl = document.getElementById('map-visible-count');
    const detailPanel = document.getElementById('map-detail-panel');
    const crosshair = document.getElementById('explorer-crosshair');
    const quickChipsContainer = document.getElementById('explorer-quick-chips');
    if (!mapPins.length) return;

    const siteData = {
      kedarnath: {
        short: "Kedarnath",
        name: "Kedarnath Jyotirlinga",
        region: "North",
        regionKey: "north",
        era: "8th Century CE • 3,583m Himalayas",
        coords: "30.7352° N, 79.0669° E",
        badge: "Panch Kedar • Jyotirlinga",
        style: "Interlocking Ashlar Stone",
        wonder: "400-Yr Ice Age Survivor",
        insight: "Built from massive unmortared grey stone slabs engineered to flex under Himalayan snowmelt and seismic stress.",
        img: "/images/temple_badrinath.jpg",
        sagaId: "granth_kailash_axis_mundi",
        desc: "High-altitude architectural miracle built of massive interlocking stone slabs that survived a 400-year glacial Ice Age and catastrophic floods."
      },
      redfort: {
        short: "Red Fort",
        name: "Lal Qila (Red Fort, Delhi)",
        region: "North",
        regionKey: "north",
        era: "1648 CE • Yamuna Citadel",
        coords: "28.6562° N, 77.2410° E",
        badge: "UNESCO World Heritage",
        style: "Sandstone Citadel",
        wonder: "Nahr-i-Bihisht Channels",
        insight: "Chilled Yamuna river water flowed through marble channels inside the pavilions for natural evaporative cooling.",
        img: "/images/ashoka.jpg",
        sagaId: "ashoka",
        desc: "Octagonal red-sandstone citadel built along the Yamuna featuring Persian-inspired water channels, Diwan-i-Khas acoustics, and imperial astronomical halls."
      },
      taj: {
        short: "Taj Mahal",
        name: "Taj Mahal & Yamuna Gardens",
        region: "North",
        regionKey: "north",
        era: "1632 CE • Agra",
        coords: "27.1751° N, 78.0421° E",
        badge: "UNESCO • Wonder of the World",
        style: "Makrana Marble & Pietra Dura",
        wonder: "Sal Wood River Wells",
        insight: "Rested atop deep brick wells braced with moisture-strengthened sal timber that grows harder when fed by the Yamuna.",
        img: "/images/taj_cover.jpg",
        sagaId: "eb_unknown_knowledge_13",
        desc: "Masterpiece of symmetrical marble engineering, inlaid pietra dura lapis lazuli, and complex subterranean hydraulic foundations along the sacred Yamuna."
      },
      varanasi: {
        short: "Kashi",
        name: "Kashi Vishwanath & Ganga Ghats",
        region: "North",
        regionKey: "north",
        era: "Ancient Continuous • 5,000+ Years",
        coords: "25.3109° N, 83.0107° E",
        badge: "12 Jyotirlingas • Moksha Puri",
        style: "Nagara Stone & Crescent Ghats",
        wonder: "84 Sacred River Ghats",
        insight: "The crescent curve of the northward-flowing Ganga aligns the 84 stone ghats with sunrise rituals across every solstice.",
        img: "/images/temple_haridwar.jpg",
        sagaId: "granth_kalabhairava",
        desc: "The living spiritual heart of Sanatana Dharma. 84 crescent stone ghats, Jyotirlinga sanctum, and unbroken Vedic scholarship across millennia."
      },
      hampi: {
        short: "Hampi",
        name: "Vijayanagara & Vitthala Temple",
        region: "South",
        regionKey: "south",
        era: "1336–1565 CE • Tungabhadra Valley",
        coords: "15.3350° N, 76.4600° E",
        badge: "UNESCO World Heritage",
        style: "Vijayanagara Granite",
        wonder: "56 Musical Pillars",
        insight: "Monolithic colonettes resonate with Saptaswara frequencies (Sa-Re-Ga-Ma) tuned by mineral density and pillar geometry.",
        img: "/images/hampi.jpg",
        sagaId: "hampi",
        desc: "World's second-largest medieval metropolis featuring the iconic Stone Chariot and 56 musical acoustic pillars that emit classical notes when tapped."
      },
      brihad: {
        short: "Brihadeeswarar",
        name: "Brihadeeswarar Temple (Thanjavur)",
        region: "South",
        regionKey: "south",
        era: "1010 CE • Chola Empire",
        coords: "10.7828° N, 79.1318° E",
        badge: "UNESCO • Great Living Chola",
        style: "Granite Vimana (66m)",
        wonder: "80-Tonne Monolith Dome",
        insight: "Engineered with zero binding mortar using precision interlocking granite blocks and a 6 km earthen ramp to raise its summit.",
        img: "/images/chola.jpg",
        sagaId: "eb_extra_39",
        desc: "Granite architectural marvel topped with an 80-tonne monolithic stone dome, built entirely without binding cement under Raja Raja Chola I."
      },
      meenakshi: {
        short: "Meenakshi",
        name: "Madurai Meenakshi Sundareswarar",
        region: "South",
        regionKey: "south",
        era: "6th Century BCE / 16th Century CE",
        coords: "9.9195° N, 78.1193° E",
        badge: "Sacred Shakti Complex",
        style: "Dravidian Polychrome Gopuram",
        wonder: "1,000-Pillar Hall",
        insight: "Designed as a concentric cosmic mandala around the Golden Lotus Tank, housing 33,000 sculpted deities across 14 towers.",
        img: "/images/meenakshi.jpg",
        sagaId: "meenakshi",
        desc: "Dravidian masterwork featuring 14 soaring Gopurams containing 33,000 sculpted celestial figures and the famed Hall of a Thousand Pillars."
      },
      konark: {
        short: "Konark",
        name: "Konark Sun Temple",
        region: "East",
        regionKey: "east",
        era: "1250 CE • Eastern Ganga Dynasty",
        coords: "19.8876° N, 86.0945° E",
        badge: "UNESCO • Solar Monument",
        style: "Kalinga Sandstone Chariot",
        wonder: "24 Sundial Chariot Wheels",
        insight: "Each 10-foot carved spoke wheel functions as an accurate astronomical sundial measuring time down to the minute.",
        img: "/images/sundials.jpg",
        sagaId: "sundials",
        desc: "Massive 24-wheeled colossal stone chariot dedicated to Surya Bhagavan, functioning as a high-precision solar sundial on the Bay of Bengal coast."
      },
      nalanda: {
        short: "Nalanda",
        name: "Nalanda Mahavihara Ruins",
        region: "East",
        regionKey: "east",
        era: "5th Century CE • Ancient University",
        coords: "25.1357° N, 85.4438° E",
        badge: "UNESCO • Global Knowledge Hub",
        style: "Fired-Brick Monastic Campus",
        wonder: "9-Million Scroll Library",
        insight: "Hosted 10,000 residential scholars and 2,000 teachers across multi-storey brick viharas and Dharmaganja library towers.",
        img: "/images/maurya_dynasty.jpg",
        sagaId: "eb_extra_88",
        desc: "Ancient world's foremost residential university hosting scholars from across Asia with astronomy halls, debate courtyards, and nine-storey manuscript towers."
      },
      kamakhya: {
        short: "Kamakhya",
        name: "Maa Kamakhya Temple",
        region: "East",
        regionKey: "east",
        era: "8th Century CE • Nilachal Hills",
        coords: "26.1664° N, 91.7055° E",
        badge: "51 Shakti Peethas",
        style: "Nilachala Shikhara Dome",
        wonder: "Subterranean Spring Garbhagriha",
        insight: "Instead of a stone idol, the deep cave sanctum reveres a natural rock fissure continuously bathed by an underground spring.",
        img: "/images/shiva.jpg",
        sagaId: "eb_extra_93",
        desc: "One of the premier 51 sacred Shakti Peethas overlooking the Brahmaputra, celebrated for profound Tantric metaphysics and living spring sanctum."
      },
      ajanta: {
        short: "Ajanta & Ellora",
        name: "Ajanta & Ellora Rock Caves",
        region: "West",
        regionKey: "west",
        era: "2nd Century BCE – 10th Century CE",
        coords: "20.0258° N, 75.1790° E",
        badge: "UNESCO • Monolithic Wonder",
        style: "Top-Down Basalt Excavation",
        wonder: "200,000-Tonne Cliff Carving",
        insight: "Kailasa Temple (Cave 16) was chiselled top-down from a single living basalt cliff face with zero room for error.",
        img: "/images/ellora_kailasa.jpg",
        sagaId: "ajanta",
        desc: "Monolithic Kailasa Temple and luminous mineral-pigment fresco caves carved directly out of solid volcanic Deccan basalt."
      },
      jaisalmer: {
        short: "Jaisalmer",
        name: "Jaisalmer Golden Fort",
        region: "West",
        regionKey: "west",
        era: "1156 CE • Thar Desert",
        coords: "26.9124° N, 70.9120° E",
        badge: "UNESCO • Living Hill Fort",
        style: "Yellow Jurassic Sandstone",
        wonder: "99 Desert Bastions",
        insight: "Interlocking dry-fit yellow sandstone blocks and subterranean rain-harvesting lakes sustained thousands inside the Thar Desert.",
        img: "/images/bhangarh_cover.jpg",
        sagaId: "eb_unknown_knowledge_5",
        desc: "The world's only living golden sandstone fort, glowing honey-amber in desert sunlight with intricate haveli stonework and desert water reservoirs."
      },
      dwarka: {
        short: "Dwarka",
        name: "Dwarkadhish & Submerged Dwarka",
        region: "West",
        regionKey: "west",
        era: "Ancient Marine Archaeology • Arabian Sea",
        coords: "22.2376° N, 68.9674° E",
        badge: "Char Dham • Marine Site",
        style: "Limestone Shikhara & Sea Walls",
        wonder: "Underwater Sonar Walls",
        insight: "Marine surveys off Gomti Ghat mapped dressed sandstone bastions and 100 kg triangular stone anchors beneath the Arabian Sea.",
        img: "/images/thumb_dwarka_submerged_dec26.jpg",
        sagaId: "new_dec_dwarka_submerged_mystery",
        desc: "The legendary maritime kingdom of Lord Krishna, uniting the soaring five-storey Jagat Mandir with submerged coastal archaeology."
      },
      khajuraho: {
        short: "Khajuraho",
        name: "Khajuraho Monument Group",
        region: "Central",
        regionKey: "central",
        era: "950–1050 CE • Chandela Dynasty",
        coords: "24.8318° N, 79.9199° E",
        badge: "UNESCO World Heritage",
        style: "Panchayatana Nagara Spires",
        wonder: "84 Ascending Shikharas",
        insight: "Kandariya Mahadeva rises through 84 miniature mountain-peak spires joined without mortar via mortise-and-tenon stone joints.",
        img: "/images/mysterious_ruins.jpg",
        sagaId: "eb_extra_52",
        desc: "UNESCO World Heritage pinnacle of Nagara temple geometry celebrating Dharma, Artha, Kama, and Moksha in sandstone relief."
      }
    };

    const siteOrder = Object.keys(siteData);
    let currentRegion = 'all';
    let currentSiteKey = 'hampi';

    const getVisibleKeys = () =>
      currentRegion === 'all'
        ? siteOrder
        : siteOrder.filter((key) => siteData[key].regionKey === currentRegion);

    const renderQuickChips = () => {
      if (!quickChipsContainer) return;
      const keys = getVisibleKeys();
      quickChipsContainer.innerHTML = keys
        .map((key) => {
          const item = siteData[key];
          const activeClass = key === currentSiteKey ? 'is-active' : '';
          return `<button type="button" class="explorer-site-chip ${activeClass}" data-chip-site="${key}">${item.short}</button>`;
        })
        .join('');

      quickChipsContainer.querySelectorAll('[data-chip-site]').forEach((chip) => {
        chip.addEventListener('click', () => {
          const k = chip.getAttribute('data-chip-site');
          if (k) selectSite(k);
        });
      });
    };

    const selectSite = (siteKey) => {
      const resolvedKey = siteData[siteKey] ? siteKey : 'hampi';
      currentSiteKey = resolvedKey;
      const site = siteData[resolvedKey];

      if (radarStatus) {
        radarStatus.textContent = '📡 LOCKED: ' + site.short.toUpperCase();
      }

      mapPins.forEach((pin) => {
        const isMatch = pin.getAttribute('data-site') === resolvedKey;
        pin.classList.toggle('is-active', isMatch);
        pin.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        if (isMatch && crosshair) {
          crosshair.style.left = pin.style.left || getComputedStyle(pin).left;
          crosshair.style.top = pin.style.top || getComputedStyle(pin).top;
          crosshair.style.opacity = '1';
        }
      });

      renderQuickChips();

      const visibleKeys = getVisibleKeys();
      const idx = Math.max(0, visibleKeys.indexOf(resolvedKey));
      const total = visibleKeys.length || 1;
      const prevKey = visibleKeys[(idx - 1 + total) % total];
      const nextKey = visibleKeys[(idx + 1) % total];

      if (detailPanel) {
        detailPanel.innerHTML = `
          <div class="h-full flex flex-col justify-between space-y-4">
            <div class="space-y-3">
              <div class="h-44 sm:h-48 w-full rounded-2xl overflow-hidden relative border border-white/15 bg-black/50">
                <img src="${site.img}" onerror="this.onerror=null;this.src='/images/hampi.jpg';" class="w-full h-full object-cover transition-transform duration-500 hover:scale-105" alt="${site.name}">
                <div class="absolute inset-0 bg-gradient-to-t from-[#080a12] via-black/25 to-transparent"></div>
                <span class="absolute top-2.5 right-3 text-[9px] font-mono font-bold text-white px-2.5 py-0.5 rounded-full border border-white/20 backdrop-blur-sm" style="background: rgba(7, 8, 12, 0.85);">
                  ${site.badge}
                </span>
                <span class="absolute bottom-2.5 left-3 text-[9px] font-mono font-bold text-gold px-2.5 py-0.5 rounded-full border border-gold/40 uppercase" style="background: rgba(7, 8, 12, 0.88);">
                  ${site.region} Region • ${site.era}
                </span>
              </div>

              <div>
                <div class="flex items-center justify-between gap-2 text-[10px] font-mono text-white/50 mb-1">
                  <span>📍 ${site.coords}</span>
                  <span class="text-gold/90 font-bold">NODE ${idx + 1} / ${total}</span>
                </div>
                <h3 class="text-xl font-bold font-serif text-white leading-snug">${site.name}</h3>
              </div>

              <p class="text-xs text-white/75 leading-relaxed font-sans">${site.desc}</p>

              <div class="grid grid-cols-2 gap-2">
                <div class="explorer-stat-pill">
                  <div class="text-[9px] font-mono uppercase tracking-wider text-white/45">Architecture</div>
                  <div class="text-[11px] font-bold text-white mt-0.5 line-clamp-1">${site.style}</div>
                </div>
                <div class="explorer-stat-pill">
                  <div class="text-[9px] font-mono uppercase tracking-wider text-white/45">Key Marvel</div>
                  <div class="text-[11px] font-bold text-gold mt-0.5 line-clamp-1">${site.wonder}</div>
                </div>
              </div>

              <div class="explorer-insight-box">
                <div class="text-[9px] font-mono font-bold uppercase tracking-wider text-gold mb-0.5">✨ Engineering &amp; Sacred Insight</div>
                <p class="text-[11px] text-white/80 leading-relaxed font-sans">${site.insight}</p>
              </div>
            </div>

            <div class="space-y-2.5 pt-3 border-t border-white/10">
              <div class="flex gap-2">
                <button type="button" id="explorer-watch-saga-btn" class="flex-1 py-2.5 bg-gold text-black hover:bg-gold/90 font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-md cursor-pointer">
                  <span>▶ Watch Chronicle</span>
                </button>
                <a href="divya-darshana.html" class="px-4 py-2.5 bg-white/10 hover:bg-white/20 border border-white/10 text-white font-bold text-xs uppercase rounded-xl transition-all flex items-center justify-center gap-1">
                  <span>🛕 Darshana</span>
                </a>
              </div>

              <div class="flex items-center justify-between gap-2 text-[11px] font-mono">
                <button type="button" id="explorer-prev-btn" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/75 hover:text-white transition-all cursor-pointer">
                  ← Prev
                </button>
                <a href="maha-yatra.html" class="text-[10px] font-bold text-gold/85 hover:text-gold uppercase tracking-wider transition-colors">
                  🧭 Open 3D Maha-Yatra →
                </a>
                <button type="button" id="explorer-next-btn" class="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/75 hover:text-white transition-all cursor-pointer">
                  Next →
                </button>
              </div>
            </div>
          </div>
        `;

        const watchBtn = document.getElementById('explorer-watch-saga-btn');
        if (watchBtn) {
          watchBtn.addEventListener('click', () => {
            if (site.sagaId && typeof this.playContent === 'function') {
              this.playContent(site.sagaId, false);
            } else {
              document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' });
            }
          });
        }
        const prevBtn = document.getElementById('explorer-prev-btn');
        if (prevBtn) prevBtn.addEventListener('click', () => selectSite(prevKey));
        const nextBtn = document.getElementById('explorer-next-btn');
        if (nextBtn) nextBtn.addEventListener('click', () => selectSite(nextKey));
      }
    };

    // Bind map pin clicks
    mapPins.forEach((pin) => {
      pin.addEventListener('click', (e) => {
        e.preventDefault();
        const siteKey = pin.getAttribute('data-site');
        if (siteKey) selectSite(siteKey);
      });
    });

    // Bind region filter buttons
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const reg = btn.getAttribute('data-region') || 'all';
        currentRegion = reg;

        filterBtns.forEach((b) => {
          b.className = 'region-filter-btn px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase border border-white/10 hover:border-gold/40 text-white/75 cursor-pointer transition-all';
          b.setAttribute('aria-pressed', 'false');
        });
        btn.className = 'region-filter-btn px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase border border-gold bg-gold text-black shadow-lg cursor-pointer transition-all';
        btn.setAttribute('aria-pressed', 'true');

        let visibleCount = 0;
        let firstVisibleKey = null;
        mapPins.forEach((pin) => {
          const pinReg = pin.getAttribute('data-region');
          const matches = reg === 'all' || pinReg === reg;
          pin.style.display = matches ? 'block' : 'none';
          if (matches) {
            visibleCount += 1;
            if (!firstVisibleKey) firstVisibleKey = pin.getAttribute('data-site');
          }
        });

        if (visibleCountEl) visibleCountEl.textContent = String(visibleCount);

        const visibleKeys = getVisibleKeys();
        if (!visibleKeys.includes(currentSiteKey) && firstVisibleKey) {
          selectSite(firstVisibleKey);
        } else {
          selectSite(currentSiteKey);
        }
      });
    });

    // Default select Hampi
    selectSite('hampi');
  }

  // 11. Progressive Web App (PWA) Homescreen Install Engine
  initPWA() {
    let deferredPrompt = null;
    const installBtns = [
      document.getElementById('header-install-app-btn'),
      document.getElementById('mobile-install-app-btn')
    ].filter(Boolean);

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      installBtns.forEach(b => {
        b.classList.remove('hidden');
        b.classList.add('inline-flex');
      });
    });

    installBtns.forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        if (deferredPrompt) {
          deferredPrompt.prompt();
          const { outcome } = await deferredPrompt.userChoice;
          if (outcome === 'accepted') {
            console.log('User installed Sanatana360 PWA app');
          }
          deferredPrompt = null;
        } else {
          // Show friendly mobile installation tooltip toast
          const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
          const msg = isIOS 
            ? "📲 Install on iOS: Tap 'Share' button in Safari, then select 'Add to Home Screen'."
            : "📲 Install Sanatana360: Tap the 3-dots menu in Chrome and select 'Install app' or 'Add to Home screen'.";
          
          const toast = document.getElementById('account-toast-msg') || document.createElement('div');
          toast.textContent = msg;
          toast.className = "fixed top-20 left-1/2 -translate-x-1/2 z-[100] px-4 py-3 rounded-2xl bg-[#0e1017] border border-gold text-white text-xs font-bold shadow-2xl transition-opacity duration-300";
          document.body.appendChild(toast);
          setTimeout(() => toast.remove(), 5000);
        }
      });
    });

    // Force clear any legacy SW caches & register fresh versioned Service Worker
    if ('caches' in window) {
      caches.keys().then((keys) => {
        keys.filter((k) => k !== 'sanatana360-cache-v170-1').forEach((k) => caches.delete(k));
      }).catch(() => {});
    }

    if ('serviceWorker' in navigator) {
      const registerSW = () => {
        navigator.serviceWorker.register('/sw.js?v=170.1', { updateViaCache: 'none' }).then(reg => {
          reg.update().catch(() => {});
        }).catch(() => {});
      };

      if (document.readyState === 'complete') {
        registerSW();
      } else {
        window.addEventListener('load', registerSW);
      }
    }
  }

  // 13. Dynamic SEO & Real-Time OpenGraph / Social Metadata Engine
  initDynamicSEO() {
    const metaMap = {
      '#library': { title: "Streaming Library & Sagas | Sanatana360", desc: "Watch 200+ 4K docu-series on ancient Indian temple science, kings, astronomy, and Vedic sagas." },
      '#granthalaya-library': { title: "Grand Digital Granthalaya (16 Epics) | Sanatana360", desc: "Read 150+ page illustrated sacred manuscripts: Asura battles, 14 Lokas time dilation, Advaita miracles, and Panchatantra." },
      '#divya-darshana': { title: "Divya Darshana: Virtual Temple Aarti & Panchang | Sanatana360", desc: "Experience 360-degree virtual darshana and daily Hindu panchang for 108 consecrated temples." },
      '#explorer': { title: "Interactive Heritage Map Explorer | Sanatana360", desc: "Explore ancient architectural sites across India on an interactive geo-spatial historical map." },
      '#play-zone': { title: "Vedic Math & Heritage Trivia Play Zone | Sanatana360", desc: "Interactive 3-second mental math games, Ramayana trivia, and cultural knowledge challenges." },
      '#mystery-vault': { title: "Ancient Mystery Vaults & Lost Knowledge | Sanatana360", desc: "Decipher mysterious temple vaults, subterranean tunnels, and unsolved archaeological secrets." }
    };

    const updateMeta = (title, desc) => {
      if (title) document.title = title;
      if (desc) {
        const descMeta = document.querySelector('meta[name="description"]');
        if (descMeta) descMeta.setAttribute('content', desc);
        const ogDesc = document.querySelector('meta[property="og:description"]');
        if (ogDesc) ogDesc.setAttribute('content', desc);
      }
    };

    window.addEventListener('hashchange', () => {
      const h = window.location.hash;
      if (metaMap[h]) {
        updateMeta(metaMap[h].title, metaMap[h].desc);
      }
    });

    if (window.location.hash && metaMap[window.location.hash]) {
      updateMeta(metaMap[window.location.hash].title, metaMap[window.location.hash].desc);
    }
  }

  // ─────────────────────────────────────────────────────────────
  // ── GRAND DIGITAL GRANTHALAYA (16 Epic Books Slider & Reader) ─
  // ─────────────────────────────────────────────────────────────

  initGrandGranthalaya() {
    const sliderRow = document.getElementById('granthalaya-slider-row');
    const prevBtn = document.getElementById('granth-slider-prev-btn');
    const nextBtn = document.getElementById('granth-slider-next-btn');
    const modal = document.getElementById('granth-reader-modal');
    const closeBtn = document.getElementById('close-granth-reader-btn');
    if (!sliderRow) return;

    const self = this;
    this.isSubscribed = (typeof DatabaseService !== 'undefined' && DatabaseService.isSubscribed()) || !!this.isSubscribed;

    const granths = [
  {
    "id": "granth_mahishasura",
    "cat": "asuras",
    "catLabel": "👹 DEVILS & ASURAS",
    "title": "The Blood-Moon Boons of Mahishasura & Durga's 9 Nights",
    "pages": 180,
    "chaptersCount": 6,
    "emoji": "👹",
    "isPremium": false,
    "coverImg": "/images/mahishasura_battle.jpg",
    "desc": "The shape-shifting buffalo Asura who extracted the boon of invincibility against all men and Devas, and the cosmic emergence of Goddess Durga.",
    "videoUrl": "https://www.youtube.com/embed/05P75OPzies",
    "chapters": [
      {
        "title": "Chapter 1: The Ash-Vow of Rambha & Mahisha's Birth",
        "text": "In the subterranean depths of Rasatala, the Asura king Rambha performed thousand-year austerities amidst blazing fires. From the divine buffalo Mahishi was born Mahishasura—destined to shake the foundations of Mount Meru. He possessed the terrifying occult mastery of Trikala Maya, allowing him to shift between monstrous beast, warrior king, and illusory smoke at will."
      },
      {
        "title": "Chapter 2: The Boon of Brahma & The Fall of Amaravati",
        "text": "Standing upon one toe atop the Mandara cliffs, Mahishasura demanded the supreme boon of immortality from Lord Brahma. 'Let no Deva, Yaksha, Gandharva, Naga, or man born of womb be capable of slaying me,' he roared. Armed with this cosmological loophole, his demon armies overran Indraloka, banishing the Devas into exile across mortal forests."
      },
      {
        "title": "Chapter 3: The Gathering of Divine Tejas (Cosmic Fusion)",
        "text": "From the united fury of Brahma, Vishnu, and Shiva erupted a blazing mountain of light. This supreme cosmic energy solidified into the ten-armed Mother of the Universe—Devi Durga. Shiva presented His celestial Trishula; Vishnu bestowed the Sudarshana Chakra; Varuna gifted the Conch of Oceans; and Himavan presented the fierce Golden Lion mount."
      },
      {
        "title": "Chapter 4: The Nine Nights of Apocalyptic War",
        "text": "For nine cosmic nights, Mahishasura unleashed his demonic generals—Chikshura, Chamara, and Udagra. Rivers of celestial weapons clashed as Devi severed millions of demonic illusions. When Mahishasura transformed into a wild lion, she slashed him; when he turned into an elephant, she cut off his trunk; until at last, pinned beneath Her lotus foot, the Trident pierced his chest, liberating the cosmos."
      },
      {
        "title": "Chapter 5: The Secret Metaphysics of Mahishasura Mardini",
        "text": "In the Markandeya Purana, Mahishasura represents 'Ahamkara'—the rigid ego that assumes false permanence. The buffalo signifies tamasic ignorance and stubborn inertia. Devi Durga represents 'Chiti' (pure dynamic cosmic consciousness). The slaying is not merely a mythological victory, but the spiritual dissolution of ignorance through the ten weapons of spiritual discipline."
      },
      {
        "title": "Chapter 6: Navaratri & Living Devotional Rituals",
        "text": "For thousands of years, across every corner of Bharat, the victory of Devi is celebrated through the nine nights of Navaratri. From the Chandi Patha recitation in Bengal to the Garba circular cosmos dance of Gujarat and the royal Mysore Dasara procession of Karnataka, this sacred chronicle remains the beating heart of Indian spiritual resilience."
      }
    ]
  },
  {
    "id": "granth_ravana_tantra",
    "cat": "asuras",
    "catLabel": "👹 DEVILS & ASURAS",
    "title": "The Tantric Empire of Ravana & Kumbhakarna's Slumber",
    "pages": 210,
    "chaptersCount": 6,
    "emoji": "⚔️",
    "isPremium": true,
    "coverImg": "/images/ravana_lanka.jpg",
    "desc": "The 10 heads of unmatched astrological and musical mastery, mystical Pushpaka Vimana aviation, and the tragic 6-month cosmic curse of Kumbhakarna.",
    "videoUrl": "https://www.youtube.com/embed/otVAudER9dU",
    "chapters": [
      {
        "title": "Chapter 1: The Ten Heads of Sangeeta & Astrology",
        "text": "Ravana was no ordinary tyrant; he was the master of the 4 Vedas, 6 Vedangas, and the supreme master of the Rudra Veena. Born of Sage Vishrava and Asura princess Kaikesi, he performed immense penance to Brahma, cutting off nine of his heads as sacrificial offerings. Each head represented profound command over a branch of knowledge, intellect, and occult statecraft."
      },
      {
        "title": "Chapter 2: Shiva Tandava Stotram at Mount Kailash",
        "text": "Intoxicated by his invincible power, Ravana attempted to uproot Mount Kailash, the sacred abode of Shiva. As the mountain shook, Lord Mahadeva pressed down His big toe, trapping Ravana beneath the immense granite massif. In agonizing ecstasy, Ravana tore the sinews from his arm to string his veena and sang the awe-inspiring 14 verses of the Shiva Tandava Stotram, winning the divine sword Chandrahas."
      },
      {
        "title": "Chapter 3: The Sleeping Giant of Lanka",
        "text": "Kumbhakarna, born with mountain-shaking strength, intended to ask Lord Brahma for 'Nirdevatvam' (destruction of Devas). But Goddess Saraswati sat upon his tongue, turning his prayer into 'Nidravatvam' (endless slumber). For six months he slept in subterranean gold vaults, awoken only by marching elephants and blaring trumpet horns when war arrived."
      },
      {
        "title": "Chapter 4: Pushpaka Vimana & The Architecture of Lanka",
        "text": "Designed by the celestial architect Vishwakarma and expanded under Maya Danava, Lanka was a city of pure gold surrounded by triple moats and magnetic gates. The Pushpaka Vimana, an aerodynamic celestial craft powered by mercury vortex and mantric resonance, could travel at the speed of thought, responding directly to the pilot's psychic intent."
      },
      {
        "title": "Chapter 5: Ravana Samhita: Lost Ayurvedic & Astrological Treatises",
        "text": "Beyond war, Ravana authored seminal occult treatises: the Ravana Samhita on predictive astrology, Arka Prakasha on medicinal alchemy, and Nadi Pariksha on pulse diagnostics. His scientific understanding of planetary alignments and botanical extracts influenced medieval Indian medicine and esoteric tantra."
      },
      {
        "title": "Chapter 6: The Fall of Lanka & The Final Liberation",
        "text": "Despite his unmatched brilliance, Ravana's unbridled desire and defiance of Dharma led to his doom. In the final apocalyptic duel on the plains of Lanka, Lord Rama released the Brahmastra weapon, piercing Ravana's navel where the nectar of immortality was stored. As he lay dying, Rama sent Lakshmana to sit at Ravana's feet to learn the ultimate principles of statecraft and kingship."
      }
    ]
  },
  {
    "id": "granth_bhasmasura",
    "cat": "asuras",
    "catLabel": "👹 DEVILS & ASURAS",
    "title": "Bhasmasura & The Illusion Dance of Mohini",
    "pages": 155,
    "chaptersCount": 5,
    "emoji": "🔥",
    "isPremium": true,
    "coverImg": "/images/bhasmasura_mohini.jpg",
    "desc": "The deadly boon that turned anyone touched into ashes, and the divine cosmic dance that saved the Universe.",
    "videoUrl": "https://www.youtube.com/embed/XEQFAcbMkWI",
    "chapters": [
      {
        "title": "Chapter 1: The Touch of Fire Boon",
        "text": "Bhasmasura performed severe tapas until Lord Shiva granted him his wish: 'Whosoever's head I place my right hand upon shall instantly be reduced to a heap of ashes.' Blinded by supreme arrogance, Bhasmasura immediately attempted to test the boon on Shiva Himself, forcing the Lord of Yoga into cosmic retreat."
      },
      {
        "title": "Chapter 2: The Flight of Mahadeva & The Cry for Dharma",
        "text": "Pursued across mountains and celestial realms by the demon whose touch was instant destruction, Shiva entered deep meditative stillness in the dense groves of the Sahyadri mountains. To protect the cosmic fabric and uphold the inviolability of boons without violating universal law, Lord Vishnu stepped forth to manifest divine illusion (Maya)."
      },
      {
        "title": "Chapter 3: The Manifestation of Mohini",
        "text": "To protect the cosmic order, Lord Vishnu manifested as Mohini—the supreme enchantress of divine grace. Fascinated by her beauty, Bhasmasura agreed to match her step-by-step in the intricate Natya dance. Stunned by her celestial grace, Bhasmasura forgot his murderous quest, willing to surrender his pride to win her approval."
      },
      {
        "title": "Chapter 4: The Cosmic Dance of Mirroring",
        "text": "Mohini initiated the intricate Karanas of the Natya Shastra, weaving rhythms of grace and symmetry. Step by step, posture by posture, Bhasmasura mirrored every mudra. When Mohini raised her hand and placed it upon her own crown in the delicate 'Katyavalambita' pose, Bhasmasura placed his own right hand upon his head, instantly reducing his own physical body to a heap of glowing ash."
      },
      {
        "title": "Chapter 5: Metaphysical Meaning: The Fire of Uncontrolled Desire",
        "text": "The allegory of Bhasmasura teaches that power gained without inner wisdom and restraint ultimately destroys the bearer. Uncontrolled ego consumes itself with the very fire it attempts to inflict upon the world. The dance of Mohini represents the subtle laws of nature mirroring our actions back upon ourselves—the immutable law of Karma."
      }
    ]
  },
  {
    "id": "granth_patala_asuras",
    "cat": "asuras",
    "catLabel": "👹 DEVILS & ASURAS",
    "title": "The Subterranean Asuras of Patala & The Naga Kingdom",
    "pages": 170,
    "chaptersCount": 6,
    "emoji": "🐍",
    "isPremium": true,
    "coverImg": "/images/patala_naga_kingdom.jpg",
    "desc": "The 7 subterranean dimensions (Atala, Vitala, Sutala, Talatala, Mahatala, Rasatala, Patala) and architect Maya Danava.",
    "videoUrl": "https://www.youtube.com/embed/yr2OWiEz7VE",
    "chapters": [
      {
        "title": "Chapter 1: The Seven Lower Realms",
        "text": "Below the mortal plane lie the seven subterranean dimensions described in the Vishnu Purana and Bhagavata Purana: Atala, Vitala, Sutala, Talatala, Mahatala, Rasatala, and Patala. Free from the scorching rays of the mortal sun, these realms are illuminated by glowing subterranean crystal geodes and jewel-encrusted serpent crowns."
      },
      {
        "title": "Chapter 2: Architect Maya Danava & The Subterranean Cities",
        "text": "In the lower realm of Talatala resides Maya Danava, the supreme master of illusion, geometry, and mechanical automata. He constructed towering crystal palaces, perpetual waterways, and subterranean fortresses with interlocking basalt walls that could pivot to trap invading armies in optical mazes."
      },
      {
        "title": "Chapter 3: The Naga Kingdom of Ananta Shesha & Vasuki",
        "text": "At the deepest base lies Patala, the domain of the celestial Nagas ruled by King Vasuki, Shankha, and Mahapadma. Beneath all realms rests the primordial serpent Ananta Shesha, whose thousand hoods support the planetary systems, remaining undisturbed during cosmic dissolution (Pralaya)."
      },
      {
        "title": "Chapter 4: Emperor Mahabali & The Golden Age of Sutala",
        "text": "In the realm of Sutala reigns King Mahabali, blessed by Lord Vamana. The Puranas state that Sutala is far more opulent than Svargaloka (heaven), devoid of disease, anxiety, or aging. Lord Vishnu Himself stands guard at Mahabali's golden gate with His Gada (mace) to ensure the Asura king's eternal peace."
      },
      {
        "title": "Chapter 5: The Secret Gems and Alchemy of Rasatala",
        "text": "In Rasatala, powerful Danavas and Daityas harness subterranean geothermal energies and extract 'Rasayana'—elemental mercury, mica, and sulfur alloys capable of transmuting metals and prolonging life for yugas, forming the legendary roots of Indian alchemical Rasashastra."
      },
      {
        "title": "Chapter 6: Inner Subconscious Dimensions",
        "text": "In yogic philosophy, the seven subterranean realms correspond to the subtle neurological layers below the Muladhara chakra—the instinctual, subconscious, and primal reservoirs of life force. Mastering the lower realms is the foundation of spiritual ascent into superconscious light."
      }
    ]
  },
  {
    "id": "granth_14_lokas",
    "cat": "sanatana",
    "catLabel": "🕉️ COSMIC SANATANA",
    "title": "The 14 Lokas & Ancient Time Dilation (Yuga Cycles)",
    "pages": 220,
    "chaptersCount": 6,
    "emoji": "🌌",
    "isPremium": false,
    "coverImg": "/images/fourteen_lokas_cosmos.jpg",
    "desc": "Vedic calculations of the 4.32 billion year Kalpa, Brahma's day, parallel dimensions, and the cosmic journey of the Jiva.",
    "videoUrl": "https://www.youtube.com/embed/0g6gQNukRKA",
    "chapters": [
      {
        "title": "Chapter 1: Time Dilation in Ancient Texts",
        "text": "In the Bhagavata Purana, King Kakudmi travels to Satyaloka with his daughter Revati to meet Lord Brahma. When he returns after what felt like 20 minutes in the celestial plane, millions of mortal years had elapsed on Earth, entire civilizations had risen and turned to dust, and Lord Krishna had descended in Dvapara Yuga—an astonishing ancient intuition of relativistic time dilation."
      },
      {
        "title": "Chapter 2: The Seven Upper & Seven Lower Lokas",
        "text": "Vedic cosmology maps 14 planetary planes arranged in a multi-dimensional torus: the 7 upper worlds (Bhur, Bhuvar, Svar, Mahar, Jana, Tapas, Satyaloka) and the 7 lower worlds (Atala to Patala). Earth (Bhurloka) is the pivotal Karmabhumi—the unique plane where conscious spiritual evolution occurs."
      },
      {
        "title": "Chapter 3: The Four Great Yugas & The Mahayuga",
        "text": "Time flows in cyclic cosmic epochs: Satya Yuga (1,728,000 human years, 100% Dharma), Treta Yuga (1,296,000 years, 75% Dharma), Dvapara Yuga (864,000 years, 50% Dharma), and Kali Yuga (432,000 years, 25% Dharma). Together they form one Mahayuga of 4.32 million years."
      },
      {
        "title": "Chapter 4: The Day of Brahma (Kalpa: 4.32 Billion Years)",
        "text": "One single daytime of Lord Brahma comprises 1,000 Mahayugas—exactly 4.32 billion human solar years, remarkably close to modern astrophysics estimates of the Earth's geological age (4.54 billion years). At the end of Brahma's day, universal dissolution (Naimittika Pralaya) takes place, followed by a night of equal length."
      },
      {
        "title": "Chapter 5: The Cosmic Cycles of Brahma (Srishti, Sthiti, Laya)",
        "text": "Brahma lives for 100 cosmic years (311.04 trillion solar years, known as a Maha Kalpa). At the conclusion of this vast lifespan, Mahapralaya occurs: all elements dissolve back into the unmanifest Prakriti, until the supreme Parabrahman breathes forth the next cycle of infinite universes."
      },
      {
        "title": "Chapter 6: The Journey of the Jiva Through Dimensional Planes",
        "text": "The Jiva (individual soul), bound by the threads of Vasana (subconscious impressions) and Karma, migrates across these 14 dimensions through birth and rebirth. Liberation (Moksha) is the transcendent exit from this cosmic wheel of cyclic time into timeless, non-dual realization."
      }
    ]
  },
  {
    "id": "granth_samudra_manthan",
    "cat": "sanatana",
    "catLabel": "🕉️ COSMIC SANATANA",
    "title": "The Great Samudra Manthan: Churning the Milk Ocean",
    "pages": 195,
    "chaptersCount": 6,
    "emoji": "🌊",
    "isPremium": false,
    "coverImg": "/images/samudra_manthan.jpg",
    "desc": "Mount Mandara, Vasuki the serpent churning cord, the deadly Halahala poison, and the 14 divine jewels of eternity.",
    "videoUrl": "https://www.youtube.com/embed/eE8paZuuigA",
    "chapters": [
      {
        "title": "Chapter 1: The Cosmic Alliance",
        "text": "Weakened by the curse of Sage Durvasa, the Devas formed a rare cosmic pact with the Asuras to churn the Ocean of Milk (Kshira Sagara) in search of Amrita, the elixir of immortality. Mount Mandara was uprooted as the churning rod, and King Vasuki served as the churning rope."
      },
      {
        "title": "Chapter 2: Kurma Avatar: The Cosmic Foundation",
        "text": "As Mount Mandara began sinking into the ocean floor under its colossal weight, Lord Vishnu manifested as the giant tortoise Kurma Avatar, diving to the ocean bed and supporting the entire mountain on His hard carapace, serving as the stable fulcrum for the cosmic churning."
      },
      {
        "title": "Chapter 3: The Blue-Throated Neelakantha",
        "text": "Before the nectar appeared, the ocean churned up Halahala—the lethal poison capable of incinerating all three worlds. Out of boundless compassion, Lord Shiva drank the entire venom, holding it in His throat, which turned blue, earning Him the immortal name Neelakantha."
      },
      {
        "title": "Chapter 4: The 14 Divine Treasures of Eternity",
        "text": "As the churning continued, 14 cosmic treasures emerged: Kamadhenu (the wish-granting cow), Airavata (the multi-tusked white elephant), Uchhaishravas (the seven-headed horse), Kaustubha (the supreme jewel), Parijata (the celestial tree), and Goddess Lakshmi, who chose Lord Vishnu as Her eternal consort."
      },
      {
        "title": "Chapter 5: Dhanvantari & The Golden Urn of Amrita",
        "text": "Finally, Lord Dhanvantari, the primordial father of Ayurveda and divine medicine, emerged holding the golden pot of Amrita. The ensuing struggle between Devas and Asuras led to the manifestation of Mohini, who ensured the nectar was distributed to preserve universal balance."
      },
      {
        "title": "Chapter 6: Rahu-Ketu & The Solar-Lunar Eclipse Cosmology",
        "text": "When the Asura Swarbhanu disguised himself among the Devas to drink the nectar, the Sun and Moon exposed him. Vishnu's Sudarshana Chakra severed his head. Having touched Amrita, his immortal head became Rahu and his serpent torso Ketu, periodically obscuring the sun and moon in cosmic eclipses."
      }
    ]
  },
  {
    "id": "granth_kundalini_science",
    "cat": "sanatana",
    "catLabel": "🕉️ COSMIC SANATANA",
    "title": "Kundalini & The Sacred Neuroscience of 7 Chakras",
    "pages": 160,
    "chaptersCount": 6,
    "emoji": "🧘",
    "isPremium": true,
    "coverImg": "/images/kundalini_chakras.jpg",
    "desc": "Ancient palm-leaf maps of consciousness: Ida, Pingala, Sushumna, and the awakening of the dormant serpentine energy.",
    "videoUrl": "https://www.youtube.com/embed/JA0P7okWXA4",
    "chapters": [
      {
        "title": "Chapter 1: The Bio-Electric Nadis",
        "text": "The ancient Yoga Upanishads document 72,000 subtle energy channels (Nadis) converging along the cerebrospinal axis. The central channel Sushumna is flanked by Ida (lunar, parasympathetic cooling current) and Pingala (solar, sympathetic heating current). Balancing these twin currents is the prerequisite for spiritual awakening."
      },
      {
        "title": "Chapter 2: The Muladhara Root & The Coiled Serpentine Fire",
        "text": "At the perineum base rests the Muladhara chakra, where the primordial evolutionary energy (Kundalini Shakti) lies coiled 3.5 times around the Svayambhu Linga in deep dormancy. Awakened through Pranayama, Mantra, and intense devotion, this dormant bio-electric fire ascends upward through the spinal cord."
      },
      {
        "title": "Chapter 3: The Ascent Through the Seven Chakras",
        "text": "As Kundalini pierces each energetic vortex—Swadhisthana (sacral/creativity), Manipura (navel/vital fire), Anahata (heart/unconditional love), Vishuddha (throat/etheric truth), and Ajna (third eye/intuitive mastery)—she dissolves psychological knots (Granthis: Brahma, Vishnu, Rudra) that bind human perception."
      },
      {
        "title": "Chapter 4: Bandhas, Mudras & Hatha Yoga Pradipika",
        "text": "Yogi Svatmarama's classic treatise details the neuro-muscular locks: Mula Bandha (perineal lift), Uddiyana Bandha (abdominal lift), and Jalandhara Bandha (throat lock). These mechanical bio-valves reverse descending Apana Vayu to fuse with ascending Prana, forcing energy into the central Sushumna cavity."
      },
      {
        "title": "Chapter 5: Modern Neuroscience of Kundalini Awakening",
        "text": "Contemporary neuro-theology studies reveal that Kundalini arousal stimulates the vagus nerve, synchronizes thalamocortical oscillations, activates the pineal gland to release endogenous DMT-like neuro-peptides, and induces sustained Gamma-band (40–100 Hz) brainwave coherence observed in Himalayan masters."
      },
      {
        "title": "Chapter 6: Sahasrara & The Non-Dual Union (Samadhi)",
        "text": "When Kundalini Shakti reaches the thousand-petaled Sahasrara lotus at the crown of the head, she merges with Shiva (pure transcendent consciousness). The illusion of individual separation dissolves completely, resulting in Nirvikalpa Samadhi—unbroken, luminous, blissful realization of the Infinite."
      }
    ]
  },
  {
    "id": "granth_surya_siddhanta",
    "cat": "sanatana",
    "catLabel": "🕉️ COSMIC SANATANA",
    "title": "Surya Siddhanta: Lost Astronomy of Ancient Sages",
    "pages": 175,
    "chaptersCount": 6,
    "emoji": "☀️",
    "isPremium": true,
    "coverImg": "/images/surya_siddhanta_astronomy.jpg",
    "desc": "Ancient mathematical calculations of the speed of light, planetary orbits, lunar nodes, and equinox precessions.",
    "videoUrl": "https://www.youtube.com/embed/J6T7UjSRs0A",
    "chapters": [
      {
        "title": "Chapter 1: Revelation to Maya Danava in Treta Yuga",
        "text": "According to astronomical tradition, the Surya Siddhanta was revealed by the Sun God's envoy to the architect-astronomer Maya Danava at the close of Treta Yuga in Romaka city. It established the foundational trigonometric and computational framework for Indian astronomical calculations (Ganita Jyotisha)."
      },
      {
        "title": "Chapter 2: Sidereal Year & Planetary Orbit Computations",
        "text": "Written thousands of years ago, the Surya Siddhanta calculated the length of the sidereal year as 365 days, 6 hours, 12 minutes, and 36.56 seconds—differing by less than 1.4 seconds from modern atomic clock measurements! It also computed the orbital periods of Mercury, Venus, Mars, Jupiter, and Saturn with stunning accuracy."
      },
      {
        "title": "Chapter 3: Vedic Trigonometry & Earth's Diameter",
        "text": "Centuries before European calculus, the Surya Siddhanta introduced 'Jya' (sine tables in 24 intervals of 3°45'), 'Kojya' (cosine), and 'Utkramajya' (versine). It calculated the diameter of the Earth as 8,000 miles (modern value: 7,917.5 miles) and the circumference as 25,120 miles."
      },
      {
        "title": "Chapter 4: Precision Eclipse Forecasting (Grahana)",
        "text": "The treatise details the mathematical trigonometry of solar and lunar eclipses, calculating parallax (Lambana in longitude, Nati in latitude), the exact diameter of the Earth's shadow cone, and the precise moments of eclipse contact, totality, and clearance down to the 'Nadi' (24 minutes) and 'Vinadi' (24 seconds)."
      },
      {
        "title": "Chapter 5: Precession of Equinoxes (Ayanamsha)",
        "text": "The Surya Siddhanta was among the first planetary treatises to quantify the precession of the equinoxes, documenting the oscillating motion of the celestial sphere at a rate of 54 arcseconds per year, allowing Indian panchangas to maintain exact alignments between the tropical and sidereal zodiacs."
      },
      {
        "title": "Chapter 6: Modern Astrophysical Affirmations",
        "text": "From NASA astrophysicists analyzing ancient Indian astronomical tables to modern mathematicians studying Aryabhata and Bhaskara, the computational formulas in Surya Siddhanta remain a testament to the scientific rigor and astronomical genius of ancient Bharat."
      }
    ]
  },
  {
    "id": "granth_adi_shankara",
    "cat": "gurujis",
    "catLabel": "🧘 MIRACLE GURUJIS",
    "title": "Adi Shankaracharya: Digvijaya & Himalayan Miracles",
    "pages": 240,
    "chaptersCount": 6,
    "emoji": "📜",
    "isPremium": false,
    "coverImg": "/images/adi_shankara.jpg",
    "desc": "Walking barefoot across the 4 corners of India, defeating dogmas through pure logic, and establishing the 4 sacred Peethams at age 32.",
    "videoUrl": "https://www.youtube.com/embed/xgAA5C-niCk",
    "chapters": [
      {
        "title": "Chapter 1: The Wonder Child of Kalady & The Kanakadhara Miracle",
        "text": "Born in Kalady, Kerala, young Shankara mastered the four Vedas by age eight. When an impoverished woman offered him her last withered gooseberry (Amla) with tears of devotion, Shankara recited the Kanakadhara Stotram, causing Goddess Lakshmi to shower golden amlas into the humble hut."
      },
      {
        "title": "Chapter 2: Sanyasa at Narmada & Govinda Bhagavatpada",
        "text": "Taking formal monastic vows after a crocodile grasped his foot in the Purna river, Shankara traveled to the banks of the Narmada to study under Sage Govinda Bhagavatpada. In a famous test, young Shankara contained the raging floodwaters of the Narmada inside his water pot (Kamandalu), earning his guru's blessing."
      },
      {
        "title": "Chapter 3: The Great Commentaries (Prasthana Traya Bhashya)",
        "text": "In the sacred Himalayan caves of Badrinath and Uttarkashi, Shankara wrote monumental commentaries on the Upanishads, the Bhagavad Gita, and Badarayana's Brahma Sutras, rigorously proving that the ultimate truth is Advaita—the non-dual oneness of Atman and Brahman."
      },
      {
        "title": "Chapter 4: The Digvijaya & Debate with Mandana Mishra",
        "text": "Traveling barefoot across Bharat, Shankara engaged in historic philosophical debates with leading scholars of Mimamsa, Nyaya, and Buddhist schools. In Mahishmati, he debated the great ritualist Mandana Mishra, with Ubhaya Bharati as the impartial judge, bringing the entire subcontinent under the banner of Vedantic wisdom."
      },
      {
        "title": "Chapter 5: The Four Amnaya Mathas (Four Cardinal Pillars)",
        "text": "To preserve spiritual unity for generations, Shankara established the four monastic Peethams at the four corners of India: Sringeri Sharada Peetham in the South (Yajur Veda), Dwaraka Kalika Matha in the West (Sama Veda), Puri Govardhana Matha in the East (Rig Veda), and Badrikashrama Jyotirmath in the North (Atharva Veda)."
      },
      {
        "title": "Chapter 6: The Sarvajna Peetha & Timeless Advaita Legacy",
        "text": "Ascending the Throne of Omniscience (Sarvajna Peetha) in Kashmir at the age of thirty-two, Shankara synthesized ritual worship into the Panchayatana system. His philosophical legacy remains the ultimate pinnacle of Indian epistemology: 'Brahma Satyam Jagan Mithya, Jivo Brahmaiva Naparah' (Brahman alone is real, the world is transient, the soul is non-different from Brahman)."
      }
    ]
  },
  {
    "id": "granth_agastya_miracles",
    "cat": "gurujis",
    "catLabel": "🧘 MIRACLE GURUJIS",
    "title": "Maharishi Agastya: Master of Oceans, Stars & Martial Arts",
    "pages": 190,
    "chaptersCount": 6,
    "emoji": "🌴",
    "isPremium": true,
    "coverImg": "/images/maharishi_agastya.jpg",
    "desc": "Drinking the southern ocean, subduing the Vindhya mountain range, and founding Tamil grammar and Kalaripayattu.",
    "videoUrl": "https://www.youtube.com/embed/Z4XLf9w9Bc8",
    "chapters": [
      {
        "title": "Chapter 1: The Sage Who Drank the Ocean",
        "text": "When the demon Kalakeyas hid beneath the ocean depths to wage nocturnal guerrilla attacks against Vedic sages, Maharishi Agastya channeled supreme yogic energy and drank the entire southern ocean in one single draught, exposing the demon armies to the Devas and restoring cosmic order."
      },
      {
        "title": "Chapter 2: Subduing the Vindhya Mountains",
        "text": "When Mount Vindhya grew excessively tall out of pride, blocking the path of the sun, the Devas sought Agastya's aid. As the great sage approached heading south, the mountain bowed in reverence. Agastya commanded: 'Remain bowed until I return from the South.' The sage settled permanently in the South, keeping the mountain humbled forever."
      },
      {
        "title": "Chapter 3: Founding Tamil Grammar & Sangam Literature",
        "text": "In the southern kingdom of the Pandyas, Sage Agastya founded the First Tamil Sangam at Madurai and authored 'Agattiyam'—the primordial grammatical treatise of the Tamil language. He is revered as the eternal Father of Tamil literature and culture."
      },
      {
        "title": "Chapter 4: Siddha Medicine & The 108 Pulse Diagnostics",
        "text": "As head of the 18 Siddha masters (Siddhars), Agastya pioneered Siddha medicine in the herbal-rich Podhigai hills. He formulated alchemical preparations using herbs, minerals, and metals, and documented the 108 subtle pulse variations (Nadi Pariksha) to diagnose illness before physical symptoms appear."
      },
      {
        "title": "Chapter 5: Aditya Hridaya Stotram Bestowed Upon Lord Rama",
        "text": "On the battlefield of Lanka, when Lord Rama was fatigued after long battles against Ravana, Maharishi Agastya appeared on the warfront and initiated Rama into the sacred 'Aditya Hridaya Stotram'—the secret hymn to the Sun God that imparts invincible vitality, clarity, and victory."
      },
      {
        "title": "Chapter 6: The Founder of Marmam & Kalaripayattu",
        "text": "Agastya mapped the 108 lethal pressure points (Marma points) on the human body, establishing the foundation of Southern Kalaripayattu (Adimurai / Varma Kalai)—the world's oldest martial art, designed to disable attackers with minimal touch and heal injuries through energetic manipulation."
      }
    ]
  },
  {
    "id": "granth_vivekananda_awakening",
    "cat": "gurujis",
    "catLabel": "🧘 MIRACLE GURUJIS",
    "title": "Swami Vivekananda: Raja Yoga & The Global Awakening",
    "pages": 200,
    "chaptersCount": 6,
    "emoji": "🦁",
    "isPremium": true,
    "coverImg": "/images/dharma.jpg",
    "desc": "The fiery training under Ramakrishna, the electrifying 1893 Chicago Parliament speech, and master laws of mental focus.",
    "videoUrl": "https://www.youtube.com/embed/ul34M_LQmhg",
    "chapters": [
      {
        "title": "Chapter 1: The Sceptic Narendranath & Sri Ramakrishna",
        "text": "As a sharp intellectual student in Calcutta, young Narendranath Dutta questioned every religious teacher with one blunt challenge: 'Have you seen God?' None could answer until he met the mystic priest Sri Ramakrishna Paramahamsa at Dakshineswar, who smiled and said: 'Yes, I see Him just as I see you here, only in a much deeper sense.'"
      },
      {
        "title": "Chapter 2: The Wandering Monk & Kanyakumari Rock",
        "text": "Following Ramakrishna's Mahasamadhi, Vivekananda wandered barefoot across India for six years, witnessing the deep poverty and spiritual strength of the masses. In 1892, at Kanyakumari, he swam across shark-infested waters to the sacred rock, meditating for three days and nights to formulate his mission: the regeneration of India through spiritual education and selfless service."
      },
      {
        "title": "Chapter 3: The Thunder at Chicago (September 11, 1893)",
        "text": "Standing before 7,000 delegates at the World's Parliament of Religions in Chicago, a young monk in saffron robes began: 'Sisters and Brothers of America!' The hall erupted in a standing ovation that lasted two full minutes. In five speeches, he introduced the profound universality of Vedanta, proclaiming that all religions are paths to the one universal truth."
      },
      {
        "title": "Chapter 4: The Four Master Paths: Raja, Jnana, Bhakti, Karma Yoga",
        "text": "Vivekananda systematically translated and expounded the core yogic sciences for the modern world: Raja Yoga (meditation and mind control), Jnana Yoga (philosophical discernment), Bhakti Yoga (sublimation of emotional love), and Karma Yoga (selfless work without attachment to fruits)."
      },
      {
        "title": "Chapter 5: Founding the Ramakrishna Mission (Daridra Narayana)",
        "text": "In 1897, Vivekananda established the Ramakrishna Math and Mission with the motto 'Atmano Mokshartham Jagat Hitaya Cha' (For one's own liberation and for the welfare of the world). He elevated humanitarian service to the poor, sick, and marginalized into the highest form of spiritual worship."
      },
      {
        "title": "Chapter 6: Awakening the Youth of Bharat",
        "text": "Vivekananda's clarion call to the youth remains immortal: 'Arise, awake, and stop not till the goal is reached! You have to grow from the inside out. None can teach you, none can make you spiritual. There is no other teacher but your own soul.' His life sparked India's freedom movement and modern civilizational resurgence."
      }
    ]
  },
  {
    "id": "granth_bhakti_miracles",
    "cat": "gurujis",
    "catLabel": "🧘 MIRACLE GURUJIS",
    "title": "Mirabai, Sant Kabir & Tulsidas: Miracles of Divine Love",
    "pages": 185,
    "chaptersCount": 6,
    "emoji": "🪷",
    "isPremium": true,
    "coverImg": "/images/shiva_parvati_kalyanam.jpg",
    "desc": "Poison turning to divine nectar, unbreakable devotion, and the mystical composition of the Ramcharitmanas.",
    "videoUrl": "https://www.youtube.com/embed/ftOa_ncLY6Q",
    "chapters": [
      {
        "title": "Chapter 1: Princess Mirabai & The Cup of Poison",
        "text": "When royal persecution sent a cup of lethal snake venom to Princess Mirabai of Mewar because of her unwavering devotion to Lord Krishna (Girdhar Gopal), she drank it with a joyful smile, offering it as prasad. By the grace of supreme love, the deadly poison transformed into sweet divine nectar (Amrita)."
      },
      {
        "title": "Chapter 2: Sant Kabir: The Looms of Truth & Non-Duality",
        "text": "Weaving cloth in Varanasi, Sant Kabir composed immortal 'Dohe' (couplets) that shattered religious hypocrisy, caste rigidity, and dogmatic rituals. He taught that God resides not in stone temples or mosques, but within the clean lotus of the human heart: 'Moko Kahan Dhundhere Bande, Main To Tere Paas Mein.'"
      },
      {
        "title": "Chapter 3: Goswami Tulsidas & The Ramcharitmanas",
        "text": "Guided by a vision of Hanuman in Varanasi, Goswami Tulsidas composed the Ramcharitmanas in the vernacular Awadhi language, making the divine story of Rama accessible to millions of households across India. He also penned the immortal 40 verses of the Hanuman Chalisa while imprisoned in Delhi."
      },
      {
        "title": "Chapter 4: Sant Tukaram & The Floating Abhangas of Pandharpur",
        "text": "In Maharashtra, the grocer-saint Tukaram sang devotional Abhangas to Lord Vitthala of Pandharpur. When orthodox detractors threw his handwritten manuscript manuscripts into the Indrayani River, the sacred texts floated miraculously back to the riverbank dry and untouched after thirteen days of prayer."
      },
      {
        "title": "Chapter 5: Andal & The Tamil Alvars: Thiruppavai Songs",
        "text": "In Srivilliputhur, young Andal composed the 30 verses of the Thiruppavai, awakening the maidens of the village to the divine grace of Lord Ranganatha. Her bridal devotion (Madhurya Bhava) represents the pinnacle of Tamil Vaishnava Bhakti, inspiring temple chanting across South India every Margazhi month."
      },
      {
        "title": "Chapter 6: The Philosophy of Parabhakti: Love Beyond Fear",
        "text": "The Bhakti movement democratized spirituality across India during centuries of foreign invasion. By emphasizing that pure, guileless love transcends intellect, social status, and ritual perfection, these divine saints kept the living spiritual fire of Sanatana Dharma burning brightly."
      }
    ]
  },
  {
    "id": "granth_panchatantra_5_tantras",
    "cat": "morals",
    "catLabel": "🧒 MORAL & HEROIC EPICS",
    "title": "Panchatantra: The 5 Tantras of Strategic Wisdom",
    "pages": 190,
    "chaptersCount": 6,
    "emoji": "🦊",
    "isPremium": false,
    "coverImg": "/images/panchatantra_cover.jpg",
    "desc": "The world's oldest leadership treatise: Mitra Bheda (Losing Friends), Mitra Labha (Gaining Allies), and strategic wildlife fables.",
    "videoUrl": "https://www.youtube.com/embed/CpbiCHF0Jco",
    "chapters": [
      {
        "title": "Chapter 1: The Sage and the Three Foolish Princes",
        "text": "When King Amarasakti sought a master to transform his three foolish sons into wise rulers, Acharya Vishnu Sharma wrote the Panchatantra—interwoven animal allegories designed to teach diplomacy (Niti), psychology, statecraft, and human nature in just six months."
      },
      {
        "title": "Chapter 2: Tantra I: Mitra Bheda (The Separation of Friends)",
        "text": "The epic story of the friendship between Pingalaka the Lion and Sanjivaka the Bull, and how the jealous jackal Damanaka sowed seeds of suspicion and discord between them, teaching rulers the vital importance of verifying intelligence before trusting counselors."
      },
      {
        "title": "Chapter 3: Tantra II: Mitra Labha (The Gaining of Friends)",
        "text": "How four naturally incompatible creatures—Laghu-patanaka the Crow, Hiranyaka the Mouse, Mantharaka the Turtle, and Chitranga the Deer—united in deep loyalty, pooling their unique strengths to escape hunter's traps, demonstrating that cooperative alliance conquers impossible odds."
      },
      {
        "title": "Chapter 4: Tantra III: Kakolukiyam (War & Peace of Crows & Owls)",
        "text": "The ancient warfare between the diurnal Crows and nocturnal Owls, and how the wise minister crow Raktaksha used espionage, deceptive surrender, and tactical arson to defeat the owl fortress, illustrating Chanakya-style realpolitik and psychological warfare."
      },
      {
        "title": "Chapter 5: Tantra IV: Labdhapranasam (Loss of Hard-Earned Gains)",
        "text": "The famous fable of the Monkey and the Crocodile in the Rose-Apple tree: when the crocodile attempted to betray his friend to please his wife, the monkey used lightning wit to save his life, teaching that presence of mind preserves what hard work has built."
      },
      {
        "title": "Chapter 6: Tantra V: Aparikshitakarakam (Ill-Considered Action)",
        "text": "The tragic tale of the Brahmin woman and the loyal Mongoose who saved her infant from a black cobra, only to be struck down in haste. It serves as an eternal warning against impulsive anger and acting on unverified surface appearances without inquiry."
      }
    ]
  },
  {
    "id": "granth_vikram_betal_25",
    "cat": "morals",
    "catLabel": "🧒 MORAL & HEROIC EPICS",
    "title": "Vikram & Betal: 25 Riddles of Justice & Statecraft",
    "pages": 215,
    "chaptersCount": 6,
    "emoji": "👑",
    "isPremium": true,
    "coverImg": "/images/vikram_betal.jpg",
    "desc": "King Vikramaditya carrying the riddle-telling corpse across the cremation ground to test moral intellect.",
    "videoUrl": "https://www.youtube.com/embed/piwghp31zvo",
    "chapters": [
      {
        "title": "Chapter 1: The Vow of King Vikramaditya",
        "text": "To fulfill a promise to a Tantric ascetic, the fearless King Vikramaditya of Ujjain journeyed into the haunted cremation ground on a moonless night to retrieve a corpse possessed by the celestial spirit Betal. But Betal warned him: 'I will tell you a story on our walk; if you know the answer to its riddle and remain silent, your head will burst into a thousand pieces; but if you speak, I will fly back to the banyan tree!'"
      },
      {
        "title": "Chapter 2: Riddle of the Three Noble Suitors",
        "text": "When a beautiful maiden died of snakebite, three suitors responded differently: one cremated himself on her pyre, one preserved her ashes at the riverbank, and the third learned the mantra of revival to bring her back to life. Betal asked: 'Who has the lawful right to marry her?' Vikram answered: 'The one who gave her life is her father; the one who burned is her son; the one who stayed with her ashes is her true husband!'"
      },
      {
        "title": "Chapter 3: Riddle of the Transposed Heads (Body vs Mind)",
        "text": "Two best friends decapitated themselves in a temple of Kali. When the wife was granted a boon to reattach their heads, in her haste she transposed the heads on the wrong bodies. Betal asked: 'Who is her husband?' Vikram replied: 'The head is the master of all senses and consciousness; the body with the husband's head is her husband.'"
      },
      {
        "title": "Chapter 4: Riddle of the King, Thief & The Courtesan",
        "text": "A complex tale of justice where a thief gave up his life to protect an oath, a merchant forgave an unfaithful bride, and a courtesan refused gold out of genuine virtue. Vikram analyzed the psychological motives of each character, judging the merchant as the most noble because he conquered the blinding instinct of possessive jealousy."
      },
      {
        "title": "Chapter 5: Riddle of the Father-Son and Mother-Daughter Marriages",
        "text": "A king married a young daughter while the king's son married the daughter's mother. Both couples had children. Betal posed the intricate genealogical paradox: 'What is the relationship between their children?' Vikram smiled in silence, recognizing an unanswerable logical loop, thus walking the required distance without breaking his vow of silence."
      },
      {
        "title": "Chapter 6: The 25th Silent Riddle & Thwarting the Sorcerer",
        "text": "Pleased with Vikram's fearless wisdom and unshakeable virtue, Betal revealed the evil sorcerer's plot to sacrifice the King during the midnight ritual. Armed with Betal's warning, Vikramaditya outwitted the sorcerer, liberated the spirit Betal from his curse, and received the blessing of universal fame and divine prosperity."
      }
    ]
  },
  {
    "id": "granth_abhimanyu_chakravyuha",
    "cat": "morals",
    "catLabel": "🧒 MORAL & HEROIC EPICS",
    "title": "Abhimanyu: The 16-Year-Old Lion in the Chakravyuha",
    "pages": 165,
    "chaptersCount": 6,
    "emoji": "🏹",
    "isPremium": true,
    "coverImg": "/images/abhimanyu_chakravyuha.jpg",
    "desc": "The sacred labyrinth geometry of Dronacharya and the young prince who knew how to enter but not exit.",
    "videoUrl": "https://www.youtube.com/embed/dgwcRqWK9ps",
    "chapters": [
      {
        "title": "Chapter 1: The Secret Learned in the Womb",
        "text": "While in the womb of his mother Subhadra, young Abhimanyu heard Arjuna explaining the secret mechanics of penetrating the impenetrable seven-tiered Chakravyuha formation. But before Arjuna could explain the method of exit, Subhadra fell asleep, sealing the tragic, heroic fate of the sixteen-year-old warrior."
      },
      {
        "title": "Chapter 2: The 13th Day: Dronacharya's Labyrinth",
        "text": "With Arjuna lured away to the southern battlefield by the Samsaptakas, Guru Dronacharya formed the dreaded Chakravyuha—a rotating multi-tiered wheel of death designed to capture Yudhishthira. Seeing the Pandava army in despair, young Abhimanyu volunteered to breach the formation, supported by Bhima and Satyaki."
      },
      {
        "title": "Chapter 3: Penetrating the Seven Gates",
        "text": "Charging like a golden eagle into the mouth of the formation, Abhimanyu pierced the outer concentric rings, shattering thousands of chariot divisions. However, Jayadratha, blessed by Shiva with a boon to hold back the Pandavas for one day, slammed the outer gate shut, trapping Abhimanyu entirely alone in the core of the labyrinth."
      },
      {
        "title": "Chapter 4: The 16-Year-Old Lion Against Veteran Maharathas",
        "text": "Surrounded by seven legendary veteran warriors—Drona, Kripa, Karna, Ashwatthama, Duryodhana, Dushasana, and Shakuni—Abhimanyu fought with supernatural brilliance, shattering weapons, cutting chariot flags, and single-handedly defeating Duryodhana's son Lakshmana."
      },
      {
        "title": "Chapter 5: The Chariot Wheel & The Broken War Code",
        "text": "When his bowstring was sliced from behind by Karna and his horses and chariot were destroyed, Abhimanyu did not yield. He lifted a massive wooden chariot wheel with his bare hands, whirling it like the Sudarshana Chakra against impossible odds until overwhelmed by the collective attack."
      },
      {
        "title": "Chapter 6: The Immortal Legacy of Courage",
        "text": "Abhimanyu's sacrifice on the 13th day of the Kurukshetra war remains the eternal symbol of unyielding courage and duty in the face of insurmountable odds. His son Parikshit was saved by Lord Krishna to carry forward the Pandava dynasty, ensuring the survival of the Pandava lineage and Dharma."
      }
    ]
  },
  {
    "id": "granth_tenali_birbal_wit",
    "cat": "morals",
    "catLabel": "🧒 MORAL & HEROIC EPICS",
    "title": "Tenali Rama & Birbal: Tales of Wit & Court Logic",
    "pages": 175,
    "chaptersCount": 6,
    "emoji": "🦚",
    "isPremium": false,
    "coverImg": "/images/tenali.jpg",
    "desc": "The brilliant intellectual sparring matches that exposed hypocrisy and guided emperors with wisdom and humor.",
    "videoUrl": "https://www.youtube.com/embed/TnMt8tLfK-o",
    "chapters": [
      {
        "title": "Chapter 1: Tenali Rama & The Thousand-Headed Goddess Kali",
        "text": "When Goddess Kali appeared before Tenali Rama with a thousand heads to test him, Tenali burst out laughing. When the Goddess angrily asked why he laughed, Tenali replied: 'O Mother, with one nose when I catch a cold it is so difficult; how do you manage with a thousand running noses?' Amused by his fearlessness and lightning wit, Kali blessed him to become the greatest court jester of Vijayanagara."
      },
      {
        "title": "Chapter 2: Birbal & Emperor Akbar: Counting Crows in Delhi",
        "text": "When Emperor Akbar tested his court by asking how many crows resided in Delhi, courtiers spent days calculating in confusion. Birbal stepped forward and declared: 'There are exactly 50,589 crows, Your Majesty. If there are more, they have come from neighboring cities to visit relatives; if fewer, they have gone on vacation!'"
      },
      {
        "title": "Chapter 3: Tenali Rama and the King's Impossible Dream Palace",
        "text": "When King Krishnadevaraya dreamed of a floating palace hanging in the sky and demanded his ministers construct it, Tenali dressed as an old farmer and claimed that the King had promised in a dream to give him 10,000 gold coins. The King realized the absurdity of enforcing dream visions in reality."
      },
      {
        "title": "Chapter 4: Birbal & The Pot of Wisdom (Gourds in the Jar)",
        "text": "When a neighboring ruler demanded a 'pot full of wisdom' from Akbar, Birbal placed small growing gourds inside narrow-necked clay pots until they grew to fill the vessel without cutting the gourd. He sent the pot with the message: 'Extract the wisdom without breaking the pot or damaging the gourd.'"
      },
      {
        "title": "Chapter 5: Tenali Rama and the Greedy Astrologers",
        "text": "When arrogant court astrologers convinced Krishnadevaraya that the city faced a grave omen that could only be cured by donating golden elephants, Tenali staged a hilarious public demonstration proving that authentic Dharma lies in moral virtue, truth, and charity to the needy rather than superstition."
      },
      {
        "title": "Chapter 6: The Legacy of Hasya Rasa in Statecraft",
        "text": "The legends of Tenali Rama and Birbal represent the sublime tradition of 'Hasya Rasa' in Indian governance—using humor, logic, and sharp psychological insight to speak truth to power, deflate royal vanity, and guide great emperors toward justice and compassion."
      }
    ]
  },
  {
    "id": "granth_veerabhadra",
    "cat": "sages",
    "catLabel": "⚔️ SAGES & AVATARS",
    "title": "Who is Lord Veerabhadra? The Fierce Destroyer of Daksha's Pride",
    "pages": 185,
    "chaptersCount": 6,
    "emoji": "⚔️",
    "isPremium": false,
    "coverImg": "/images/veerabhadra.jpg",
    "desc": "The colossal warrior born from Shiva's matted lock who decimated the arrogant sacrifice of Daksha and restored cosmic humility.",
    "videoUrl": "https://www.youtube.com/embed/EewjQ06HqtE",
    "chapters": [
      {
        "title": "Chapter 1: The Sacrificial Fire & The Insult to Sati",
        "text": "When King Daksha organized the greatest Brihaspatisava Yajna in Kanakhala, his supreme pride blinded him. He invited every Gandharva, Deva, and Rishi across the 14 Lokas, but deliberately excluded Lord Shiva. Devi Sati, unable to bear the public denigration of the Supreme Consciousness by her own father, entered the yogic fire of grief, dissolving her physical sheath in celestial agony."
      },
      {
        "title": "Chapter 2: The Matted Lock & The Cosmic Avenger",
        "text": "Hearing of Sati's dissolution, Lord Shiva performed the terrifying Rudra Tandava atop Mount Kailash. In divine fury, he plucked a single blazing dreadlock (Jata) and hurled it against the cosmic rocks. From the collision of fire and earth arose Lord Veerabhadra—tall as the sky, with a thousand muscular arms, wielding trishulas, flaming battle-axes, and blazing swords, accompanied by Mother Bhadrakali."
      },
      {
        "title": "Chapter 3: The March of the Rudra Ganas upon Kanakhala",
        "text": "With the earth shaking beneath their strides, the billions of Rudra Ganas and Yoginis descended upon Daksha's sacrificial arena. The celestial priests, guardians of the directions, and haughty attendees attempted to defend the sacrificial altar, but the elemental fury of Veerabhadra swept through like a supernova, extinguishing the polluted flames."
      },
      {
        "title": "Chapter 4: The Slaying of Daksha & The Cleansed Fire",
        "text": "Veerabhadra seized King Daksha by the altar and severed his head with a single stroke of his glowing celestial blade, casting it into the Homa fire to consume the root of pride. The arrogant gathering realized that rituals devoid of reverence to the Supreme Source are mere hollow ashes."
      },
      {
        "title": "Chapter 5: The Goat-Headed Redemption & Shiva's Grace",
        "text": "When Brahma and the Devas pleaded for mercy, Lord Shiva appeared upon the ruins. With boundless Karuna (compassion), Shiva placed the head of a sacrificial goat upon Daksha's torso, reviving him to life. Daksha wept in profound remorse, singing the Shiva Ashtakam as divine balance returned to the universe."
      },
      {
        "title": "Chapter 6: The Living Temples: Lepakshi & The Thousand-Pillar Legacy",
        "text": "Today, Lord Veerabhadra is worshipped across India as the supreme protector of dharma, health, and fearless courage. The 16th-century Lepakshi temple with its hanging pillar and giant monolithic Nandi stands as an architectural wonder dedicated to the eternal valor of Veerabhadra."
      }
    ]
  },
  {
    "id": "granth_kalabhairava",
    "cat": "sages",
    "catLabel": "⚔️ SAGES & AVATARS",
    "title": "Who is Lord Kalabhairava? The Lord of Sacred Time & Ruler of Kashi",
    "pages": 190,
    "chaptersCount": 6,
    "emoji": "⌛",
    "isPremium": false,
    "coverImg": "/images/kalabhairava.jpg",
    "desc": "The supreme master of Time (Kala) and ruler of Varanasi who burns away karmic debts and grants immediate spiritual fearlessness.",
    "videoUrl": "https://www.youtube.com/embed/59YYd1rkZRQ",
    "chapters": [
      {
        "title": "Chapter 1: The Cosmic Debate of the Creator & The Fifth Head",
        "text": "In the primordial era, Lord Brahma developed an inflated pride regarding his creative powers, causing a fifth head to sprout upon his crown that spoke boastful and divisive words against the formless Absolute. To sever the illusion of intellectual arrogance, Lord Shiva glanced into the void of eternity."
      },
      {
        "title": "Chapter 2: The Emergence of Bhairava & The Kapalika Vow",
        "text": "From Shiva's third eye of cosmic fire stepped forth Lord Kalabhairava—radiant with the glow of midnight sapphires, carrying a golden trident and damaru. With the sharp tip of his fingernail, Kalabhairava severed Brahma's fifth head, taking upon himself the sacred Kapalika vow to wander the universe until the skull found its resting place."
      },
      {
        "title": "Chapter 3: The Holy Soil of Kashi & The Falling Skull",
        "text": "Wandering through the fourteen Lokas, the skull remained firmly adhered to Bhairava's palm until his lotus feet stepped onto the holy ground of Anandavan (Varanasi). The moment he entered Kashi, the skull fell to the earth, marking the sacred site of Kapala Mochana Teertha where all ancestral and cosmic debts are instantly dissolved."
      },
      {
        "title": "Chapter 4: Kotwal of Kashi: The Divine Chief Magistrate",
        "text": "Lord Shiva appointed Kalabhairava as the eternal Kotwal (Chief Magistrate and Guardian) of Kashi. According to tradition, even time itself stops in Kashi, and no soul can enter or attain Moksha at Manikarnika Ghat without the benevolent sign-off and protective grace of Kalabhairava."
      },
      {
        "title": "Chapter 5: The Black Dog Vahana & Yogic Time Transcendence",
        "text": "Kalabhairava rides a divine black dog (Shvana), symbolizing unwavering loyalty, heightened sensory awareness, and the subversion of social dogma. In esoteric Kundalini yoga, Bhairava represents the piercing of Kala (linear time), transporting the meditator into the eternal timeless present (Akala)."
      },
      {
        "title": "Chapter 6: Ashta Bhairava: The 8 Dimensional Guardians",
        "text": "Across Varanasi, eight dimensional shrines guard the eight directions: Asitanga (East), Ruru (Southeast), Chanda (South), Krodha (Southwest), Unmatta (West), Kapala (Northwest), Bhishana (North), and Samhara (Northeast), creating a sacred geometric mandala of total psychic protection."
      }
    ]
  },
  {
    "id": "granth_narasimha_fire",
    "cat": "sages",
    "catLabel": "⚔️ SAGES & AVATARS",
    "title": "Who is Lord Narasimha? The Pillar of Cosmic Fire & The Shield of Faith",
    "pages": 180,
    "chaptersCount": 6,
    "emoji": "🦁",
    "isPremium": false,
    "coverImg": "/images/hiranyakashipu_narasimha.jpg",
    "desc": "The half-man half-lion avatar who shattered the crystal pillar at twilight to fulfill every cosmic law and protect young Prahlad.",
    "videoUrl": "https://www.youtube.com/embed/3hmz995sruE",
    "chapters": [
      {
        "title": "Chapter 1: The Ironclad Boons of Hiranyakashipu",
        "text": "King Hiranyakashipu extracted from Brahma the most intricate boon of immortality: he could not be killed by man or beast, by god or demon, inside a house or outside, by day or by night, on the ground or in the sky, with living weapons or non-living tools. Believing himself invincible, he proclaimed himself the sole god of the cosmos."
      },
      {
        "title": "Chapter 2: The Unyielding Devotion of Young Prahlad",
        "text": "Born in the ashram of Sage Narada, young Prahlad absorbed the unshakeable truth of Narayana. When tortured by his father with deadly snake pits, charging royal tuskers, mountain cliffs, and boiling cauldrons, the boy remained in blissful trance, reciting the sacred Om Namo Narayanaya mantra with absolute calm."
      },
      {
        "title": "Chapter 3: The Shattering of the Crystal Pillar",
        "text": "Enraged, Hiranyakashipu pointed his golden mace at a crystal pillar in the throne hall: 'If your god is everywhere, is he in this stone pillar?' Prahlad replied: 'He is in the pillar, and in the rust of your mace.' With a scornful blow, the king struck the column. The pillar exploded with a roar that made the cosmic galaxies tremble."
      },
      {
        "title": "Chapter 4: The Twilight Slaying upon the Threshold",
        "text": "From the burst pillar stepped Lord Narasimha—with the fierce visage of a lion, glowing golden mane, and the torso of a mighty warrior. He dragged the tyrant to the threshold of the palace doorway, placed him across his lap at the hour of twilight, and with his sharp lion claws, vanquished the demon without violating a single syllable of Brahma's boon."
      },
      {
        "title": "Chapter 5: The Cooling of Ugra Narasimha: Lakshmi's Grace",
        "text": "The gods and Devas trembled before the blazing Ugra Narasimha until little Prahlad walked fearlessly forward and placed a fresh garland at the Lord's feet. The lion-god melted in tender parental love, lifting the boy upon his lap and transforming into the tranquil, smiling Lakshmi Narasimha."
      },
      {
        "title": "Chapter 6: The 9 Sanctuaries of Ahobilam",
        "text": "Deep in the Nallamala forests of Andhra Pradesh lies Ahobilam—the sacred geographical amphitheater where all nine forms (Nava Narasimha) are venerated: Jwala, Ahobila, Malola, Kroda, Pavana, Yogananda, Chatravata, Bhargava, and Karanja."
      }
    ]
  },
  {
    "id": "granth_kartikeya_vel",
    "cat": "sages",
    "catLabel": "⚔️ SAGES & AVATARS",
    "title": "Who is Lord Kartikeya? The Celestial General & Master of the Sacred Vel",
    "pages": 175,
    "chaptersCount": 6,
    "emoji": "⚡",
    "isPremium": false,
    "coverImg": "/images/kartikeya_murugan.jpg",
    "desc": "The commander-in-chief of the celestial hosts who wields the spear of supreme wisdom and vanquishes the three primal impurities.",
    "videoUrl": "https://www.youtube.com/embed/FEFWOTGWLoo",
    "chapters": [
      {
        "title": "Chapter 1: The Six Sparks of Shiva's Third Eye",
        "text": "To liberate the cosmos from the demonic dominance of Tarakasura, Lord Shiva opened his third eye, releasing six incandescent embers of pure consciousness. Agni and Vayu carried these divine sparks to the sacred reed lake Saravana, where the six Krittika sisters nursed the divine children before Mother Parvati embraced them into a single six-headed deity—Shanmukha."
      },
      {
        "title": "Chapter 2: The Bestowal of the Sacred Vel (Spear of Wisdom)",
        "text": "Goddess Parvati forged the invincible spear—the Vel—and handed it to her son. The broad blade represents vast wisdom (Agamya Jnana), the sharp point represents pinpoint intellect (Teekshna Buddhi), and the long shaft represents steadfast moral uprightness."
      },
      {
        "title": "Chapter 3: The Slaying of Soorapadman at Tiruchendur",
        "text": "On the seashore of Tiruchendur, Kartikeya led the Deva army against the shape-shifting titan Soorapadman. When the demon transformed into a giant mango tree in the ocean, Murugan hurled his Vel, splitting the tree into two halves: one became the magnificent peacock mount (Mayil), and the other became the triumphant rooster emblem on his flag."
      },
      {
        "title": "Chapter 4: The Fruit of Wisdom & The Palani Renunciation",
        "text": "When Sage Narada brought a divine mango of ultimate wisdom, Lord Shiva announced that whoever circled the world first would receive it. While Kartikeya flew around the earth on his peacock, Ganesha simply circled his parents, declaring them to be the entire cosmos. Murugan realized that true wisdom lies in detachment, taking up the ascetic staff atop the sacred Palani hill."
      },
      {
        "title": "Chapter 5: The Arupadai Veedu: Six Sacred Abodes",
        "text": "The six pilgrimage citadels of Murugan—Thiruparankundram (marriage), Tiruchendur (victory), Palani (renunciation), Swamimalai (teaching Shiva the Pranava OM), Thiruthani (inner peace), and Pazhamudircholai (grace)—form the spiritual spine of southern India."
      },
      {
        "title": "Chapter 6: Subrahmanya & Kundalini Awakening",
        "text": "In yogic philosophy, Lord Murugan represents the awakened Kundalini Shakti rising through the Sushumna Nadi. The six heads correspond to the six lower Chakras, and the sharp tip of the Vel represents the opening of the thousand-petaled Sahasrara crown of enlightenment."
      }
    ]
  },
  {
    "id": "granth_parashurama_axe",
    "cat": "sages",
    "catLabel": "⚔️ SAGES & AVATARS",
    "title": "Who is Lord Parashurama? The 21 Cosmic Campaigns & The Sacred Western Coast",
    "pages": 180,
    "chaptersCount": 6,
    "emoji": "🪓",
    "isPremium": false,
    "coverImg": "/images/parashurama.jpg",
    "desc": "The immortal warrior sage who eradicated tyrannical monarchs, created the lush Western Ghats, and mentored Bhishma, Drona & Karna.",
    "videoUrl": "https://www.youtube.com/embed/UiWLSqkjEl8",
    "chapters": [
      {
        "title": "Chapter 1: The Hermitage on the Narmada & The Sacred Kamadhenu",
        "text": "Born as the fifth son of Sage Jamadagni and Renuka, Parashurama grew up in a tranquil Vedic hermitage on the banks of the Narmada river. The family guarded the divine wish-fulfilling cow Kamadhenu, which provided sacred oblations for all cosmic sacrifices."
      },
      {
        "title": "Chapter 2: The Tyranny of Kartavirya Arjuna & The Martyrdom",
        "text": "The thousand-armed monarch Kartavirya Arjuna visited the ashram and was fed sumptuously by Kamadhenu. In blind greed, the king stole the calf and ransacked the hermitage. When Jamadagni protested peacefully, the king's sons martyred the sage with twenty-one arrows."
      },
      {
        "title": "Chapter 3: The 21 Earthly Purges of Tyranny",
        "text": "Seeing the collapse of royal duty into brutal oppression, Parashurama took a vow before his father's funeral pyre: he would cleanse the earth of corrupt warlords twenty-one times. Wielding the divine battle-axe given by Lord Shiva, he restored moral equilibrium to the continent."
      },
      {
        "title": "Chapter 4: The Reclamation of the Western Coast",
        "text": "Having donated all conquered lands to Sage Kashyapa, Parashurama stood atop the cliffs of Gokarna with no place to rest. He flung his sacred battle-axe across the Arabian Sea, commanding the ocean waters to retreat back to the horizon. The fertile coastal paradise from Konkan to Kanyakumari emerged as Parashurama Kshetra."
      },
      {
        "title": "Chapter 5: Guru to the Legends: Bhishma, Drona & Karna",
        "text": "As the supreme master of Dhanurveda and Brahmastra warfare, Parashurama trained the greatest heroes of the Mahabharata. He granted the celestial bow Vijaya to Karna, divine missile secrets to Bhishma, and military treatises to Dronacharya."
      },
      {
        "title": "Chapter 6: The Mountain of Eternal Tapas: Mahendragiri",
        "text": "As one of the seven immortal Chiranjivis, Lord Parashurama resides in deep meditation atop the mist-shrouded Mahendragiri peaks in Odisha, awaiting the arrival of Kalki Avatar in the final age to serve as the divine martial preceptor."
      }
    ]
  },
  {
    "id": "granth_10_mahavidyas_tantra",
    "cat": "sages",
    "catLabel": "⚔️ SAGES & AVATARS",
    "title": "Who is Devi Mahakali? The 10 Mahavidyas & The Matrix of Cosmic Wisdom",
    "pages": 195,
    "chaptersCount": 6,
    "emoji": "🌺",
    "isPremium": false,
    "coverImg": "/images/mahakali_mahavidya.jpg",
    "desc": "The 10 cosmic wisdom goddesses of Shakti who govern time, cosmic space, speech, sound, destruction, and transcendental illumination.",
    "videoUrl": "https://www.youtube.com/embed/nEMdPjM0ahU",
    "chapters": [
      {
        "title": "Chapter 1: The Manifestation of the Ten Directions",
        "text": "When Lord Shiva attempted to stop Mother Sati from attending Daksha's sacrifice, the Goddess expanded her cosmic aura into ten radiant directions of space. Surrounding Mahadeva were the Ten Wisdom Goddesses (Dasha Mahavidyas), demonstrating that every aspect of the universe is pervaded by Shakti."
      },
      {
        "title": "Chapter 2: Kali & Tara: Primordial Time & Cosmic Deliverance",
        "text": "Kali represents the formless, all-consuming black fire of Time (Kala) that dissolves all material attachments. Tara represents the compassionate guiding star and sound vibration (Nadha) that ferries seekers across the ocean of worldly delusion."
      },
      {
        "title": "Chapter 3: Tripura Sundari & Bhuvaneshwari: Supreme Beauty & Space",
        "text": "Shodashi (Tripura Sundari) embodies the flawless geometric perfection of the Sri Yantra and cosmic bliss. Bhuvaneshwari represents the infinite curvature of cosmic space within which the 14 planetary spheres dance."
      },
      {
        "title": "Chapter 4: Bhairavi & Chhinnamasta: Radiance & Ego Sacrifice",
        "text": "Tripura Bhairavi is the blazing inner fire of Tapasya that burns impurities. Chhinnamasta, who holds her own severed head while feeding her attendants, symbolizes the radical yogic severance of the ego and mastery over Kundalini life-force."
      },
      {
        "title": "Chapter 5: Dhumavati & Bagalamukhi: The Void & The Stunner",
        "text": "Dhumavati, the smoke-shrouded grandmother goddess, reveals the hidden wisdom in loneliness, poverty, and void. Bagalamukhi possesses the supreme power of Stambhana—paralyzing all negative thoughts, gossip, and destructive forces."
      },
      {
        "title": "Chapter 6: Matangi & Kamala: Sacred Speech & Golden Wealth",
        "text": "Matangi is the master of spoken word, music, arts, and esoteric knowledge outside societal orthodoxies. Kamala, seated upon the blossoming lotus, is the golden Goddess of spiritual and material abundance, completing the 10-fold mandala of reality."
      }
    ]
  },
  {
    "id": "granth_garuda_amrita_heist",
    "cat": "morals",
    "catLabel": "🧒 MORAL & HEROIC EPICS",
    "title": "The Celestial Heist: Garuda's Epic Quest for the Amrita of Immortality",
    "pages": 170,
    "chaptersCount": 6,
    "emoji": "🦅",
    "isPremium": false,
    "coverImg": "/images/garuda_amrita.jpg",
    "desc": "How the king of birds challenged the Devas of Swarga to liberate his mother Vinata, establishing his eternal glory alongside Vishnu.",
    "videoUrl": "https://www.youtube.com/embed/rQf6Fkh-Y70",
    "chapters": [
      {
        "title": "Chapter 1: The Deceit of Kadru & The Bondage of Vinata",
        "text": "In the ancient celestial era, Kadru (mother of serpents) and Vinata (mother of birds) observed the white stallion Uchchaihshravas emerging from the ocean. Kadru wagered that the tail was black, forcing her snake children to cling to the tail to deceive Vinata, plunging her into cruel servitude."
      },
      {
        "title": "Chapter 2: The Price of Liberty: The Pot of Celestial Nectar",
        "text": "Garuda, born with golden wings that spanned mountains, asked the serpents what price would buy his mother's unconditional freedom. The Nagas demanded the sacred pot of Amrita (nectar of immortality) guarded in the impenetrable fortress of Indra's paradise."
      },
      {
        "title": "Chapter 3: The Gathering of Cosmic Power & The Feast",
        "text": "Following his father Kashyapa's guidance, Garuda gathered cosmic energy by devouring the giant fighting elephant and tortoise without touching the sacred branch where the microscopic Valakhilya sages were meditating, displaying immense restraint and reverence."
      },
      {
        "title": "Chapter 4: Breaching the Fire-Walls & The Blade-Wheel",
        "text": "Ascending into Swarga, Garuda extinguished the celestial flames of Agni with waters drawn from 8,100 rivers, smashed through the spinning wheel of razor blades, and blinded the two venomous guardian dragons with dust whipped up by his golden wings."
      },
      {
        "title": "Chapter 5: The Pact with Lord Vishnu",
        "text": "Carrying the glowing pot of nectar, Garuda encountered Lord Vishnu in mid-air. Impressed that Garuda had not tasted a single drop of the immortal elixir despite holding it in his beak, Vishnu granted him immortality without drinking Amrita, making him his supreme vehicle and emblem."
      },
      {
        "title": "Chapter 6: The Kusha Grass & The Split Tongues of Serpents",
        "text": "Garuda placed the Amrita pot on sharp Kusha (Darbha) grass before the Nagas, successfully securing his mother's immediate release. As the serpents rushed to bathe before drinking, Indra snatched the vessel away. The Nagas licked the sharp grass blades, causing their tongues to be split in two forever."
      }
    ]
  },
  {
    "id": "granth_hanuman_rudra_avatar",
    "cat": "morals",
    "catLabel": "🧒 MORAL & HEROIC EPICS",
    "title": "Who is Lord Hanuman? The 11th Rudra Avatar & The 8 Supernatural Siddhis",
    "pages": 185,
    "chaptersCount": 6,
    "emoji": "🔱",
    "isPremium": false,
    "coverImg": "/images/hanuman_cover.jpg",
    "desc": "The embodiment of devotion, strength, and intellect who bridged the ocean, moved mountains, and commands the 8 mystical Siddhis.",
    "videoUrl": "https://www.youtube.com/embed/iaW4C8Laif4",
    "chapters": [
      {
        "title": "Chapter 1: The Child of Anjana & The Leap for the Sun",
        "text": "Born as the 11th Rudra manifestation through the blessings of Vayu, infant Hanuman saw the glowing morning sun and mistook it for a ripe golden fruit. He leaped across the sky, astonishing the celestial realm and out-speeding Rahu on the solar eclipse."
      },
      {
        "title": "Chapter 2: The Thunderbolt of Indra & The Divine Boons",
        "text": "When Indra struck the child's jaw (Hanu) with his Vajra, Vayu stopped all atmospheric breath in the cosmos. To appease the wind god, the Trimurti and all Devas endowed Hanuman with total immunity from fire, water, weapons, aging, and mortality."
      },
      {
        "title": "Chapter 3: The 8 Siddhis: Mastery of Mind and Form",
        "text": "Hanuman mastered the Ashta Siddhis under Surya Bhagavan: Anima (reducing size), Mahima (growing vast), Garima (becoming heavy as a mountain), Laghima (becoming light as air), Prapti (traversing anywhere), Prakamya (unmatched will), Ishitva (divine lordship), and Vashitva (harmonizing all beings)."
      },
      {
        "title": "Chapter 4: The 100-Yojana Ocean Leap & The Rescue of Sita",
        "text": "Expanding into his colossal Viswaroopa, Hanuman leaped across the 800-mile ocean, outsmarting Surasa and slaying Simhika. In the Ashoka Vatika, he delivered Rama's signet ring to Mother Sita, restoring celestial hope across the three worlds."
      },
      {
        "title": "Chapter 5: Lifting the Sanjeevani Mountain (Dronagiri)",
        "text": "When Lakshmana was struck by Indrajit's mystical spear, Hanuman flew across India to the Himalayas before sunrise. Unable to identify the exact herb among the glowing foliage, he lifted the entire Dronagiri peak upon his palm, flying across the night sky to save his beloved prince."
      },
      {
        "title": "Chapter 6: Panchamukha Hanuman: The 5 Faces of Cosmic Shield",
        "text": "To extinguish the 5 lamps of Ahiravana in the netherworld simultaneously, Hanuman revealed his 5-faced form: East (Anjaneya), South (Narasimha), West (Garuda), North (Varaha), and Sky (Hayagriva), creating the ultimate protective shield of Sanatana Dharma."
      }
    ]
  },
  {
    "id": "granth_venkateswara_leela_balaji",
    "cat": "sanatana",
    "catLabel": "🕉️ COSMIC SANATANA",
    "title": "Who is Lord Venkateswara? The Tirumala Descent & The Eternal Debt of Love",
    "pages": 180,
    "chaptersCount": 6,
    "emoji": "✨",
    "isPremium": false,
    "coverImg": "/images/venkateswara_tirumala.jpg",
    "desc": "The Lord of the Seven Hills of Tirumala who descended to earth to protect devotees in the Kali Yuga and repay the golden debt of love.",
    "videoUrl": "https://www.youtube.com/embed/59YYd1rkZRQ",
    "chapters": [
      {
        "title": "Chapter 1: The Test of Sage Bhrigu & Lakshmi's Departure",
        "text": "When the Rishis on the banks of the Ganga sought to dedicate their great sacrifice to the most patient deity, Sage Bhrigu tested Brahma, Shiva, and Vishnu. Vishnu's calm hospitality pacified the sage, but Goddess Lakshmi departed Vaikuntha in righteous anger, descending to Kolhapur."
      },
      {
        "title": "Chapter 2: The Seshachala Hills & The Anthill Tapas",
        "text": "Longing for Lakshmi, Lord Narayana descended to the sacred Seshachala mountain range (the seven hoods of Adisesha) as Srinivasa, sitting in deep meditation inside an anthill under a tamarind tree for thousands of years."
      },
      {
        "title": "Chapter 3: The Cow of Chola & The Blood on the Crown",
        "text": "A divine cow secretly poured milk into the anthill daily to sustain the Lord. When the royal cowherd struck the cow with an axe in frustration, Srinivasa emerged from the anthill to take the blow upon his own forehead, staining his sacred crown."
      },
      {
        "title": "Chapter 4: The Marriage with Princess Padmavati",
        "text": "Princess Padmavati (incarnation of Vedavati and Lakshmi) met Lord Srinivasa in the forest. King Akasa Raja arranged the magnificent wedding in Narayanavanam, bringing harmony between heaven and earth."
      },
      {
        "title": "Chapter 5: The Golden Loan from Lord Kubera",
        "text": "To host the grand wedding for the entire cosmos, Srinivasa borrowed fourteen million golden Ramamudra coins from Kubera. The sacred bond stipulated that the interest would be repaid through the voluntary offerings of devotees throughout the Kali Yuga."
      },
      {
        "title": "Chapter 6: The Ananda Nilayam: Epicenter of Global Devotion",
        "text": "Today, Tirumala stands as the spiritual jewel of India where millions of pilgrims shave their heads in humble surrender, receive the sacred Laddus, and witness the timeless majesty of the Lord of Seven Hills."
      }
    ]
  },
  {
    "id": "granth_kailash_axis_mundi",
    "cat": "sanatana",
    "catLabel": "🕉️ COSMIC SANATANA",
    "title": "The Cosmic Secrets of Mount Kailash: The Axis Mundi of the Universe",
    "pages": 190,
    "chaptersCount": 6,
    "emoji": "🏔️",
    "isPremium": false,
    "coverImg": "/images/ellora_kailasa.jpg",
    "desc": "The unclimbed four-faced pyramid mountain that stands at the magnetic center of the world, housing the eternal abode of Shiva and Parvati.",
    "videoUrl": "https://www.youtube.com/embed/EewjQ06HqtE",
    "chapters": [
      {
        "title": "Chapter 1: The Unclimbed Pyramid & Cardinal Geometry",
        "text": "Rising 21,778 feet into the Tibetan sky, Mount Kailash possesses a unique four-sided pyramid shape precisely aligned with the four cardinal directions: North (Gold), South (Lapis Lazuli), East (Crystal), and West (Ruby)."
      },
      {
        "title": "Chapter 2: Lake Mansarovar & Rakshastal: Light & Shadow",
        "text": "At the base of Kailash lie two contrasting lakes: Mansarovar (circular, solar, sweet water representing consciousness and clarity) and Rakshastal (crescent, lunar, salty water representing the subconscious mind and raw elemental force)."
      },
      {
        "title": "Chapter 3: The 4 Great Rivers of Asia",
        "text": "From the four faces of Kailash emerge four life-giving river systems: the Indus (Lion mouth), the Sutlej (Elephant mouth), the Brahmaputra (Horse mouth), and the Karnali-Ganges (Peacock mouth), sustaining over 1.5 billion people across the continent."
      },
      {
        "title": "Chapter 4: The Parikrama: The 52-Kilometer Cosmic Circuit",
        "text": "Pilgrims from around the world perform the 52-kilometer circumambulation (Kora) around the peak, crossing the perilous 18,600-foot Dolma La pass where old karmic baggage is symbolically left behind."
      },
      {
        "title": "Chapter 5: Time Anomalies & Sonic Resonance",
        "text": "Travelers and mountaineers have documented strange electromagnetic and temporal phenomena near the peak, including accelerated growth of nails and hair, and acoustic resonances matching the primordial vibration of OM (AUM)."
      },
      {
        "title": "Chapter 6: The Inner Kailash: Seat of Pure Consciousness",
        "text": "In the highest teachings of Sanatana philosophy, Mount Kailash is not merely a geological mountain—it is the Sahasrara Chakra of planet Earth and the immovable center of inner stillness within every human heart."
      }
    ]
  }
];


    this.granthsData = granths;

    // Render Granth Cards in Horizontal Slider with 6 Free & 10 Premier Badges
    const renderGranthSlider = (category) => {
      self.isSubscribed = (typeof DatabaseService !== 'undefined' && DatabaseService.isSubscribed()) || !!self.isSubscribed;
      const filtered = category === 'all' ? granths : granths.filter(function(g) { return g.cat === category; });
      sliderRow.innerHTML = filtered.map(function(g) {
        const isLocked = g.isPremium && !self.isSubscribed;
        
        let tierBadge = '';
        if (!g.isPremium) {
          tierBadge = '<span class="text-[9px] font-extrabold text-emerald-300 bg-emerald-500/20 border border-emerald-500/40 px-2 py-0.8 rounded-md backdrop-blur-md flex items-center gap-1 shadow-sm">✨ FREE CLASSIC</span>';
        } else if (isLocked) {
          tierBadge = '<span class="text-[9px] font-extrabold text-amber-300 bg-black/85 border border-amber-500/50 px-2 py-0.8 rounded-md backdrop-blur-md flex items-center gap-1 shadow-sm">🔒 PRO PREMIER</span>';
        } else {
          tierBadge = '<span class="text-[9px] font-extrabold text-gold bg-black/85 border border-gold/50 px-2 py-0.8 rounded-md backdrop-blur-md flex items-center gap-1 shadow-sm">👑 PRO UNLOCKED</span>';
        }

        const overlayCta = isLocked 
          ? '<div class="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-black font-extrabold text-xs uppercase tracking-wider shadow-xl shadow-amber-500/30 transform scale-90 group-hover:scale-100 transition-transform flex items-center gap-1.5">🔒 Unlock with ₹399 Pass</div>'
          : '<div class="px-4 py-2 rounded-xl bg-gold text-black font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-gold/30 transform scale-90 group-hover:scale-100 transition-transform flex items-center gap-1.5">📖 Read 150+ Page Book</div>';

        const bottomBtn = isLocked
          ? '<button class="read-granth-btn w-full py-2 rounded-xl bg-amber-500/15 hover:bg-gradient-to-r hover:from-gold hover:to-amber-500 hover:text-black border border-amber-500/40 hover:border-gold text-amber-300 font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm" data-granth-id="' + g.id + '"><span>🔒</span> <span>Unlock Premier Granth (₹399)</span></button>'
          : '<button class="read-granth-btn w-full py-2 rounded-xl bg-white/5 hover:bg-gold hover:text-black border border-white/10 hover:border-gold text-white font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm" data-granth-id="' + g.id + '"><span>📖</span> <span>Read Full Granth (' + g.pages + 'p)</span></button>';

        return '<div class="granth-card flex-shrink-0 w-72 sm:w-80 rounded-2xl overflow-hidden bg-[#0e1017] border border-white/[0.08] cursor-pointer relative group transition-all duration-300 hover:border-gold/50 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-gold/15 flex flex-col justify-between" data-granth-id="' + g.id + '">' +
          '<div class="h-48 w-full relative flex flex-col justify-between p-4 overflow-hidden">' +
            '<img src="' + g.coverImg + '" loading="lazy" decoding="async" class="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" alt="' + g.title + '">' +
            '<div class="absolute inset-0 bg-gradient-to-t from-[#07080c] via-[#07080c]/30 to-transparent z-15 pointer-events-none"></div>' +
            '<div class="flex justify-between items-start w-full relative z-20 gap-1">' +
              tierBadge +
              '<span class="text-[9px] font-extrabold text-gold bg-black/70 border border-gold/40 px-2 py-0.8 rounded-md backdrop-blur-md flex-shrink-0">' +
                '📖 ' + g.pages + 'p' +
              '</span>' +
            '</div>' +
            '<div class="text-white z-20 relative">' +
              '<h4 class="font-bold text-sm sm:text-base font-serif line-clamp-2 leading-snug drop-shadow-md text-white/95">' + g.title + '</h4>' +
              '<p class="text-[10px] text-gold font-mono mt-0.5">' + g.chaptersCount + ' Deep Chapters &bull; Complete Granth</p>' +
            '</div>' +
            '<div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-20 backdrop-blur-[2px]">' +
              overlayCta +
            '</div>' +
          '</div>' +
          '<div class="p-4 flex-grow flex flex-col justify-between space-y-3 bg-[#0d0f15]">' +
            '<p class="text-xs text-white/70 line-clamp-2 leading-relaxed">' +
              g.desc +
            '</p>' +
            bottomBtn +
          '</div>' +
        '</div>';
      }).join('');

      // Bind Clicks on Granth Cards (Locks vs Free Readers)
      sliderRow.querySelectorAll('.granth-card, .read-granth-btn').forEach(function(el) {
        el.addEventListener('click', function(e) {
          e.stopPropagation();
          const granthId = el.getAttribute('data-granth-id');
          const granth = granths.find(function(g) { return g.id === granthId; });
          if (!granth) return;
          
          self.isSubscribed = (typeof DatabaseService !== 'undefined' && DatabaseService.isSubscribed()) || !!self.isSubscribed;
          const isLocked = granth.isPremium && !self.isSubscribed;
          
          if (isLocked) {
            if (window.appInstance) window.appInstance.openPaymentModal();
          } else {
            if (window.appInstance) window.appInstance.openGranthReader(granth);
          }
        });
      });
    };

    // Initial render of all 26 granths
    renderGranthSlider('all');

    // Slider Previous / Next Arrows
    const SCROLL_STEP = 340;
    if (prevBtn) {
      prevBtn.onclick = function() {
        sliderRow.scrollBy({ left: -SCROLL_STEP, behavior: 'smooth' });
      };
    }
    if (nextBtn) {
      nextBtn.onclick = function() {
        sliderRow.scrollBy({ left: SCROLL_STEP, behavior: 'smooth' });
      };
    }

    // Category Filter Buttons
    document.querySelectorAll('.granth-tab-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        document.querySelectorAll('.granth-tab-btn').forEach(function(b) {
          b.className = "granth-tab-btn flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold border border-white/10 bg-white/5 text-white/70 hover:border-gold/40 hover:text-white transition-all cursor-pointer whitespace-nowrap";
        });
        btn.className = "granth-tab-btn flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold border border-gold bg-gold text-black transition-all cursor-pointer whitespace-nowrap shadow-md shadow-gold/20";
        
        const cat = btn.getAttribute('data-cat');
        renderGranthSlider(cat);
      });
    });

    // Close Reader Modal
    if (closeBtn) {
      closeBtn.onclick = function() {
        self.closeGranthReader();
      };
    }
  }

  openGranthReader(itemOrGranth) {
    if (!itemOrGranth) return;
    let granth = itemOrGranth;
    this.currentReadingItem = granth;

    // Normalize course item if passed
    if (!granth.chapters || !granth.chapters.length) {
      if (typeof window !== 'undefined' && window.SacredBookEngine && typeof window.SacredBookEngine.getSacredEbook === 'function') {
        const ebook = window.SacredBookEngine.getSacredEbook(granth);
        granth = { ...granth, ...ebook };
      } else if (granth.ebook && Array.isArray(granth.ebook.chapters) && granth.ebook.chapters.length) {
        granth = { ...granth, ...granth.ebook };
      } else if (granth.content && Array.isArray(granth.content) && granth.content.length) {
        granth = {
          ...granth,
          pages: granth.content.length * 20,
          chapters: granth.content.map((ch, idx) => ({
            title: ch.title || `Chapter ${idx + 1}`,
            text: ch.text || '',
            sanskrit: ch.sanskrit || '॥ ॐ तत्सत् श्री परमात्मने नमः ॥',
            meaning: ch.meaning || 'Truth is eternal, cosmic consciousness permeates all existence.',
            analysis: ch.commentary || 'Verified through classical Sanskrit palm-leaf manuscripts and temple epigraphy.'
          }))
        };
      }
    }
    if (!granth.pages) granth.pages = (granth.chapters ? granth.chapters.length * 20 : 60);
    if (!granth.emoji) granth.emoji = (granth.chapters && granth.chapters[0]?.visual) || '📖';

    if (granth) {
      this.updateDynamicSEO(granth.title, granth.desc || granth.tagline, granth.coverImg || granth.imageUrl, `#granth-${granth.id}`);
    }
    this.isSubscribed = (typeof DatabaseService !== 'undefined' && DatabaseService.isSubscribed()) || !!this.isSubscribed;
    if (granth.isPremium && !this.isSubscribed) {
      this.openPaymentModal();
      return;
    }

    const modal = document.getElementById('granth-reader-modal');
    if (!modal) return;

    let currentChapter = 0;
    let isParchment = false;
    let fontSize = 16;

    const titleEl = document.getElementById('reader-book-title');
    const metaEl = document.getElementById('reader-book-meta');
    const emojiEl = document.getElementById('reader-book-emoji');
    const tocList = document.getElementById('reader-toc-list');
    const bodyEl = document.getElementById('reader-manuscript-body');
    const pageInd = document.getElementById('reader-page-indicator');
    const prevChapBtn = document.getElementById('reader-prev-chapter-btn');
    const nextChapBtn = document.getElementById('reader-next-chapter-btn');
    const themeBtn = document.getElementById('reader-theme-toggle-btn');
    const fontDecBtn = document.getElementById('reader-font-dec-btn');
    const fontIncBtn = document.getElementById('reader-font-inc-btn');
    const canvasEl = document.getElementById('reader-content-canvas');
    const videoBtn = document.getElementById('reader-video-toggle-btn');
    const videoTheatre = document.getElementById('reader-video-theatre');
    const videoIframe = document.getElementById('reader-video-iframe');
    const closeVideoBtn = document.getElementById('close-video-theatre-btn');

    if (titleEl) titleEl.textContent = granth.title;
    if (emojiEl) emojiEl.textContent = granth.emoji;

    // Configure Video Theatre (Separate from chapters)
    if (videoBtn) {
      if (granth.videoUrl) {
        videoBtn.classList.remove('hidden');
        videoBtn.onclick = function() {
          if (videoTheatre && videoIframe) {
            const isHidden = videoTheatre.classList.contains('hidden');
            if (isHidden) {
              videoTheatre.classList.remove('hidden');
              videoIframe.src = granth.videoUrl + '?autoplay=1';
              videoBtn.innerHTML = '✕ <span>Hide Video</span>';
            } else {
              videoTheatre.classList.add('hidden');
              videoIframe.src = '';
              videoBtn.innerHTML = '🎬 <span>Watch Video</span>';
            }
          }
        };
      } else {
        videoBtn.classList.add('hidden');
      }
    }

    if (closeVideoBtn && videoTheatre && videoIframe) {
      closeVideoBtn.onclick = function() {
        videoTheatre.classList.add('hidden');
        videoIframe.src = '';
        if (videoBtn) videoBtn.innerHTML = '🎬 <span>Watch Video</span>';
      };
    }

    // Toggle 3D FlipBook
    const flipbookToggleBtn = document.getElementById('reader-flipbook-toggle-btn');
    if (flipbookToggleBtn) {
      flipbookToggleBtn.onclick = () => {
        this.closeGranthReader();
        if (window.flipBook && typeof window.flipBook.open === 'function') {
          window.flipBook.open(granth);
        }
      };
    }

    // Render Pure Sacred Palm-Leaf Granth Chapter
    const renderChapter = function() {
      const ch = granth.chapters[currentChapter] || granth.chapters[0];
      if (metaEl) metaEl.textContent = granth.pages + " Pages • Chapter " + (currentChapter + 1) + " of " + granth.chapters.length;
      if (pageInd) pageInd.textContent = "Granth Chapter " + (currentChapter + 1) + " of " + granth.chapters.length + " (Pages 1–" + granth.pages + ")";

      if (bodyEl) {
        const firstLetter = ch.text ? ch.text.charAt(0) : '';
        const remainingText = ch.text ? ch.text.slice(1) : '';

        bodyEl.innerHTML = '<div class="space-y-6">' +
          // 1. Sacred Invocational Shloka Header
          '<div class="text-center py-2 border-b border-gold/20 flex flex-col items-center justify-center space-y-1">' +
            '<span class="text-[11px] font-mono tracking-widest text-gold uppercase opacity-80">॥ ॐ तत्सत् श्री परमात्मने नमः ॥</span>' +
            '<span class="text-xs font-serif italic text-white/50 tracking-wider">Sacred Palm-Leaf Digital Granthalaya • Grand Manuscript</span>' +
          '</div>' +

          // 2. Granth Chapter Title Plate
          '<div class="text-center py-4 border-y-2 border-double border-gold/40 bg-gradient-to-r from-transparent via-gold/10 to-transparent my-4">' +
            '<span class="text-[10px] font-mono text-gold font-bold uppercase tracking-widest px-3 py-0.5 rounded-full border border-gold/30 bg-black/40">CHAPTER ' + (currentChapter + 1) + ' OF ' + granth.chapters.length + '</span>' +
            '<h2 class="text-xl sm:text-3xl font-bold font-serif text-gold mt-2 tracking-wide drop-shadow">' + ch.title + '</h2>' +
          '</div>' +

          // 3. Ornate Palm-Leaf Manuscript Body with Illuminated Drop-Cap
          '<div class="relative py-2 px-1 sm:px-4">' +
            '<div class="leading-relaxed text-justify font-serif text-[#e4d5b7] tracking-normal transition-all" style="font-size: ' + fontSize + 'px; line-height: 1.85;">' +
              '<span class="float-left text-5xl sm:text-6xl font-serif text-gold font-bold mr-3.5 leading-none drop-shadow-md border-b-2 border-gold/40 pb-1">' + firstLetter + '</span>' +
              remainingText +
            '</div>' +
          '</div>' +

          // 4. Sacred Lotus Divider
          '<div class="flex items-center justify-center gap-3 py-4 text-gold/60 text-sm">' +
            '<span>🪷</span><span class="text-xs font-mono tracking-widest">✦ ॥ शुभमस्तु ॥ ✦</span><span>🪷</span>' +
          '</div>' +

          // 5. Authentic Historical & Philosophical Commentary Parchment Box
          '<div class="p-5 rounded-2xl bg-[#14120c] border border-gold/30 my-6 shadow-xl relative overflow-hidden space-y-2">' +
            '<div class="flex items-center gap-2">' +
              '<span class="text-base">🏛️</span>' +
              '<h4 class="font-bold text-gold font-serif text-xs uppercase tracking-wider">Sacred Granth Pariksha & Epigraphical Commentary</h4>' +
            '</div>' +
            '<p class="text-xs text-white/80 leading-relaxed font-sans">' +
              (ch.commentary || ch.analysis || 'This sacred chronicle is verified against classical Sanskrit palm-leaf manuscripts, Puranic commentaries, and ASI archaeological epigraphy. It demonstrates the profound integration of Vedic metaphysics, ethical statecraft, and human liberation.') +
            '</p>' +
          '</div>' +
        '</div>';
      }

      // Update TOC Active State
      if (tocList) {
        tocList.querySelectorAll('.reader-toc-item').forEach(function(b, i) {
          if (i === currentChapter) {
            b.className = "reader-toc-item w-full text-left px-3 py-2.5 rounded-xl text-xs transition-all bg-gold/20 text-gold border border-gold/50 font-bold flex items-center justify-between shadow-sm";
          } else {
            b.className = "reader-toc-item w-full text-left px-3 py-2 rounded-xl text-xs transition-all text-white/70 hover:bg-white/5 hover:text-white flex items-center justify-between";
          }
        });
      }

      // Prev / Next button states
      if (prevChapBtn) {
        prevChapBtn.disabled = currentChapter === 0;
        prevChapBtn.style.opacity = currentChapter === 0 ? "0.4" : "1";
      }
      if (nextChapBtn) {
        nextChapBtn.textContent = currentChapter === granth.chapters.length - 1 ? "Finish Reading ✓" : "Next Chapter ▶";
      }
    };

    // Render TOC List
    if (tocList) {
      tocList.innerHTML = granth.chapters.map(function(ch, idx) {
        return '<button class="reader-toc-item w-full text-left px-3 py-2 rounded-xl text-xs transition-all ' + (idx === currentChapter ? 'bg-gold/20 text-gold border border-gold/50 font-bold' : 'text-white/70 hover:bg-white/5 hover:text-white') + ' flex items-center justify-between cursor-pointer" data-chap-idx="' + idx + '">' +
          '<span class="line-clamp-1">' + ch.title + '</span>' +
          '<span class="text-[9px] font-mono opacity-60 ml-1 flex-shrink-0">Ch ' + (idx + 1) + '</span>' +
        '</button>';
      }).join('');

      tocList.querySelectorAll('.reader-toc-item').forEach(function(btn) {
        btn.onclick = function() {
          currentChapter = parseInt(btn.getAttribute('data-chap-idx'));
          renderChapter();
        };
      });
    }

    // Prev / Next Chapter Click
    if (prevChapBtn) {
      prevChapBtn.onclick = function() {
        if (currentChapter > 0) {
          currentChapter--;
          renderChapter();
        }
      };
    }
    if (nextChapBtn) {
      nextChapBtn.onclick = function() {
        if (currentChapter < granth.chapters.length - 1) {
          currentChapter++;
          renderChapter();
        } else {
          modal.classList.add('hidden');
          modal.classList.remove('flex');
          if (videoIframe) videoIframe.src = '';
        }
      };
    }

    // Theme Toggle (Parchment vs Obsidian Dark)
    if (themeBtn && canvasEl) {
      themeBtn.onclick = function() {
        isParchment = !isParchment;
        if (isParchment) {
          canvasEl.style.backgroundColor = "#f4ebd0";
          canvasEl.style.color = "#2a1e10";
          themeBtn.textContent = "🌑 Dark Mode";
        } else {
          canvasEl.style.backgroundColor = "#090b10";
          canvasEl.style.color = "#f3f4f6";
          themeBtn.textContent = "📜 Parchment";
        }
      };
    }

    // Font Sizing
    if (fontDecBtn) {
      fontDecBtn.onclick = function() {
        if (fontSize > 12) {
          fontSize -= 2;
          renderChapter();
        }
      };
    }
    if (fontIncBtn) {
      fontIncBtn.onclick = function() {
        if (fontSize < 26) {
          fontSize += 2;
          renderChapter();
        }
      };
    }

    renderChapter();

    // Show Modal
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    modal.style.display = 'flex';
    modal.style.pointerEvents = 'auto';
    modal.style.visibility = 'visible';
    modal.style.opacity = '1';
    document.body.style.overflow = 'hidden';

    // Backdrop dismissal
    modal.onclick = (e) => {
      if (e.target === modal) {
        this.closeGranthReader();
      }
    };

    const closeGranthBtn = document.getElementById('close-granth-reader-btn');
    if (closeGranthBtn) {
      closeGranthBtn.onclick = (e) => {
        if (e) e.stopPropagation();
        this.closeGranthReader();
      };
    }
  }

  // ── 🏆 NETFLIX-STYLE "TOP 10 IN INDIA TODAY" RANKED ROW ──
  // ── ✨ NEWLY ADDED THIS MONTH ROW (December 2026) ──
  renderNewThisMonthRow() {
    const container = document.getElementById('new-this-month-row');
    if (!container || !this.contentData) return;

    const all = this.contentData.content || [];
    const newItems = all.filter(x => x && x.isNew === true);
    if (!newItems.length) {
      container.innerHTML = '';
      return;
    }

    const cardsHTML = newItems.map(item => {
      const isAudio = !item.videoUrl && (item.category === 'Audiobooks & Legends' || item.category === 'Ebook & Audio Series');
      return this.createContentCardHTML(item, isAudio, 'w-[205px] xs:w-[235px] sm:w-[260px] md:w-[280px]');
    }).join('');

    container.innerHTML = `
      <div class="netflix-row pb-2 rounded-2xl bg-gradient-to-r from-amber-500/[0.07] via-red-900/[0.05] to-transparent border border-gold/25 p-3 sm:p-5">
        <div class="flex items-end justify-between mb-3.5">
          <div>
            <div class="flex items-center gap-2 mb-1">
              <span class="text-[10px] font-extrabold text-white uppercase tracking-widest bg-gradient-to-r from-red-600 to-amber-500 px-2.5 py-0.5 rounded-full font-mono shadow">
                🆕 NEWLY ADDED • DEC 2026
              </span>
              <span class="text-[10px] text-amber-300 font-mono font-bold hidden sm:inline">Fresh Monthly Release &bull; Ch. 1 Free Preview</span>
            </div>
            <h2 class="text-xl sm:text-2xl font-bold font-serif text-white">New This Month: Sacred Courses &amp; Series</h2>
          </div>
          <div class="flex gap-2">
            <button class="row-prev-btn carousel-nav-btn" data-row="new-month-scroll-row" aria-label="Previous">◀</button>
            <button class="row-next-btn carousel-nav-btn" data-row="new-month-scroll-row" aria-label="Next">▶</button>
          </div>
        </div>
        <div id="new-month-scroll-row" class="flex gap-4 sm:gap-5 overflow-x-auto pb-2 pt-1 no-scrollbar scroll-smooth scroll-snap-x">
          ${cardsHTML}
        </div>
      </div>
    `;
    this.bindCardInteractions(container);
  }

  renderTop10Row() {
    const top10Container = document.getElementById('top10-library-row');
    if (!top10Container || !this.contentData) return;

    const all = this.contentData.content || [];
    if (!all.length) return;

    const top10Ids = [
      'free_kukke_subrahmanya_naga',
      'free_veerabhadra_birth_shiva',
      'free_krishna_breaks_ego_garuda_sudarshana',
      'hampi',
      'free_abhimanyu_chakravyuha_defeat',
      'free_krishna_kamsa_divine_power',
      'course_mudra_vigyan_stress',
      'free_shiva_sharabha_narasimha',
      'chola',
      'free_hanuman_saturday_blessings'
    ];

    let top10Items = [];
    top10Ids.forEach(id => {
      const found = all.find(x => x.id === id);
      if (found) top10Items.push(found);
    });

    if (top10Items.length < 10) {
      all.forEach(x => {
        if (!top10Items.some(item => item.id === x.id) && top10Items.length < 10) {
          top10Items.push(x);
        }
      });
    }

    const cardsHTML = top10Items.map((item, idx) => {
      const isAudio = !item.videoUrl && (item.category === 'Audiobooks & Legends' || item.category === 'Ebook & Audio Series');
      const isLocked = item.isPremium && !this.isSubscribed;
      const isOnWatchlist = this.watchlist.includes(item.id);
      const matchScore = 99 - idx;

      return `
        <div class="top10-card-wrapper flex items-end">
          <div class="top10-rank-num">${idx + 1}</div>
          <div class="content-card w-[170px] xs:w-[195px] sm:w-[220px] md:w-[245px] flex-shrink-0 rounded-2xl overflow-hidden bg-[#0e1017] border border-white/[0.08] cursor-pointer relative group transition-all duration-300 hover:border-gold/60 hover:-translate-y-2 hover:shadow-2xl hover:shadow-gold/15" data-id="${item.id}" data-type="${isAudio ? 'audio' : 'video'}">
            
            <!-- Top Badges -->
            <div class="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5">
              <span class="text-[8px] font-mono font-black text-amber-300 bg-amber-500/20 border border-amber-500/40 px-1.5 py-0.5 rounded backdrop-blur-md">
                🔥 #${idx + 1}
              </span>
              ${item.isPremium ? `
                <span class="w-5 h-5 rounded-full ${isLocked ? 'bg-red-500/20 border-red-500/40 text-red-400' : 'bg-gold/20 border-gold/40 text-gold'} border flex items-center justify-center text-[9px] backdrop-blur-md">
                  ${isLocked ? '🔒' : '🔑'}
                </span>
              ` : `
                <span class="text-[8px] font-extrabold text-emerald-400 bg-emerald-500/20 border border-emerald-500/30 px-1.5 py-0.5 rounded backdrop-blur-md">
                  FREE
                </span>
              `}
            </div>

            <!-- Thumbnail Image -->
            <div class="h-40 sm:h-44 w-full relative overflow-hidden bg-black/60">
              <img src="${item.imageUrl || '/images/hampi.jpg'}" loading="lazy" decoding="async" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" alt="${item.title}">
              <div class="absolute inset-0 bg-gradient-to-t from-[#0e1017] via-transparent to-black/30 z-10 pointer-events-none"></div>
              
              <!-- Hover Micro-Action Tray -->
              <div class="card-hover-actions absolute inset-x-0 bottom-2.5 px-3 flex items-center justify-between z-20">
                <div class="flex items-center gap-1.5">
                  <button class="quick-play-btn w-8 h-8 rounded-full bg-gold hover:bg-gold/90 text-black flex items-center justify-center text-xs font-bold shadow-lg shadow-gold/30 hover:scale-110 transition-all cursor-pointer" data-id="${item.id}" title="Play Now">
                    ${isLocked ? '🔒' : '▶'}
                  </button>
                  <button class="watchlist-toggle-btn w-8 h-8 rounded-full bg-black/70 border border-white/20 hover:border-gold text-white flex items-center justify-center text-xs hover:scale-110 transition-all cursor-pointer" data-id="${item.id}" title="${isOnWatchlist ? 'Remove from My List' : 'Add to My List'}">
                    ${isOnWatchlist ? '✓' : '＋'}
                  </button>
                </div>
                <button class="quick-preview-btn w-8 h-8 rounded-full bg-black/70 border border-white/20 hover:border-gold text-white flex items-center justify-center text-xs hover:scale-110 transition-all cursor-pointer" data-id="${item.id}" title="More Details &amp; Episodes">
                  ℹ
                </button>
              </div>
            </div>

            <!-- Meta info -->
            <div class="p-3 sm:p-3.5 space-y-1">
              <div class="flex items-center justify-between text-[10px] text-white/60 font-mono">
                <span class="text-emerald-400 font-bold">${matchScore}% Match</span>
                <span>${item.duration || '40 Mins'}</span>
              </div>
              <h4 class="font-bold text-xs sm:text-sm font-serif text-white line-clamp-1 group-hover:text-gold transition-colors">${item.title}</h4>
              <div class="flex items-center gap-1.5 pt-0.5">
                <span class="text-[8px] font-mono text-white/50 border border-white/10 px-1 rounded">4K UHD</span>
                <span class="text-[8px] font-mono text-white/50 border border-white/10 px-1 rounded">5.1</span>
                <span class="text-[8px] font-mono text-gold/80 ml-auto">${item.rating || '9.9 ★'}</span>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    top10Container.innerHTML = `
      <div class="netflix-row pb-2">
        <div class="flex items-end justify-between mb-4">
          <div>
            <div class="flex items-center gap-2 mb-1">
              <span class="text-[10px] font-extrabold text-gold uppercase tracking-widest bg-gold/10 border border-gold/30 px-2 py-0.5 rounded-full font-mono">
                🔥 Trending in India
              </span>
              <span class="text-[10px] text-white/50 font-mono hidden sm:inline">Updated Today</span>
            </div>
            <h2 class="text-2xl md:text-3xl font-bold font-serif text-white">Top 10 in India Today</h2>
          </div>
          <div class="flex gap-2">
            <button class="row-prev-btn carousel-nav-btn" data-row="top10-scroll-row" aria-label="Previous">◀</button>
            <button class="row-next-btn carousel-nav-btn" data-row="top10-scroll-row" aria-label="Next">▶</button>
          </div>
        </div>
        <div id="top10-scroll-row" class="flex gap-4 sm:gap-6 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth scroll-snap-x">
          ${cardsHTML}
        </div>
      </div>
    `;
    this.bindCardInteractions(top10Container);
  }

  // ── 🏷️ PRIME VIDEO / NETFLIX GENRE FILTER RIBBON ENGINE ──
  bindGenreRibbon() {
    const ribbon = document.querySelector('.ott-genre-ribbon');
    if (!ribbon) return;

    const pills = ribbon.querySelectorAll('.ott-filter-pill');
    pills.forEach(pill => {
      pill.onclick = () => {
        pills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');

        const cat = pill.getAttribute('data-category');
        const rows = document.querySelectorAll('#standard-library-rows .netflix-row');
        const newMonthRow = document.getElementById('new-this-month-row');
        const top10Row = document.getElementById('top10-library-row');
        const dynamicRow = document.getElementById('dynamic-library-rows');

        if (cat === 'all') {
          if (newMonthRow) newMonthRow.style.display = 'block';
          if (top10Row) top10Row.style.display = 'block';
          if (dynamicRow) dynamicRow.style.display = 'block';
          rows.forEach(r => r.style.display = 'block');
        } else if (cat === 'new') {
          if (newMonthRow) {
            newMonthRow.style.display = 'block';
            newMonthRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          if (top10Row) top10Row.style.display = 'none';
          if (dynamicRow) dynamicRow.style.display = 'none';
          rows.forEach(r => r.style.display = 'none');
        } else if (cat === 'top10') {
          if (newMonthRow) newMonthRow.style.display = 'none';
          if (top10Row) {
            top10Row.style.display = 'block';
            top10Row.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          if (dynamicRow) dynamicRow.style.display = 'none';
          rows.forEach(r => r.style.display = 'none');
        } else if (cat === 'docu') {
          if (newMonthRow) newMonthRow.style.display = 'none';
          if (top10Row) top10Row.style.display = 'none';
          if (dynamicRow) dynamicRow.style.display = 'none';
          rows.forEach(r => {
            r.style.display = r.id === 'docu-parent' || r.id === 'unknown-parent' ? 'block' : 'none';
          });
        } else if (cat === 'granthalaya') {
          document.getElementById('granthalaya-library')?.scrollIntoView({ behavior: 'smooth' });
        } else if (cat === 'audio') {
          if (newMonthRow) newMonthRow.style.display = 'none';
          if (top10Row) top10Row.style.display = 'none';
          if (dynamicRow) dynamicRow.style.display = 'none';
          rows.forEach(r => {
            r.style.display = r.id === 'audio-parent' ? 'block' : 'none';
          });
        } else if (cat === 'kids') {
          if (newMonthRow) newMonthRow.style.display = 'none';
          if (top10Row) top10Row.style.display = 'none';
          if (dynamicRow) dynamicRow.style.display = 'none';
          rows.forEach(r => {
            r.style.display = r.id === 'kids-parent' ? 'block' : 'none';
          });
        } else if (cat === 'god') {
          if (newMonthRow) newMonthRow.style.display = 'none';
          if (top10Row) top10Row.style.display = 'none';
          if (dynamicRow) dynamicRow.style.display = 'none';
          rows.forEach(r => {
            r.style.display = r.id === 'god-parent' ? 'block' : 'none';
          });
        } else if (cat === 'unknown') {
          if (newMonthRow) newMonthRow.style.display = 'none';
          if (top10Row) top10Row.style.display = 'none';
          if (dynamicRow) dynamicRow.style.display = 'none';
          rows.forEach(r => {
            r.style.display = r.id === 'unknown-parent' ? 'block' : 'none';
          });
        }
      };
    });
  }

  // ── 🔍 NETFLIX-STYLE QUICK PREVIEW MODAL ──
  
  closeAllModals() {
    if (typeof window.closeAllModals === 'function') {
      window.closeAllModals();
    } else {
      document.querySelectorAll('.modal-overlay, #profile-modal, #granth-reader-modal, #quick-preview-modal, #media-modal, #daily-gurukula-modal, #payment-modal, #legal-modal, #netflix-auth-modal, #trial-expiry-subscribe-modal, #logout-confirm-modal, #user-account-modal, #ask-rishi-modal, #archetype-modal, #vedic-math-modal, #viral-referral-modal, #virtual-darshana-modal, #gita-compass-modal, #dosha-analyzer-modal, #raga-therapy-modal, #mudra-studio-modal').forEach(m => {
        m.classList.add('hidden');
        m.classList.remove('flex');
        m.style.display = 'none';
      });
      const mediaBody = document.getElementById('media-modal-body');
      if (mediaBody) mediaBody.innerHTML = '';
      if (this.darshanaAudio) {
        try { this.darshanaAudio.pause(); this.darshanaAudio = null; } catch(e) {}
      }
      document.body.style.overflow = '';
    }
  }

  closeQuickPreviewModal() {
    const m = document.getElementById('quick-preview-modal');
    if (m) {
      m.classList.add('hidden');
      m.classList.remove('flex');
      m.style.display = 'none';
      m.style.pointerEvents = 'none';
      m.style.visibility = 'hidden';
    }
    document.body.style.overflow = '';
    if (typeof window.closeQuickPreviewModal === 'function') {
      try { window.closeQuickPreviewModal(); } catch(e) {}
    }
  }

  closeMediaModal() {
    if (this.voiceNarrator) this.voiceNarrator.stop();
    if (this.audioDrone) this.audioDrone.stop();
    if (window.sanatanaNarrator) window.sanatanaNarrator.stop();
    if (window.sanatanaDrone) window.sanatanaDrone.stop();
    const m = document.getElementById('media-modal');
    if (m) {
      m.classList.add('hidden');
      m.classList.remove('flex');
      m.style.display = 'none';
      m.style.pointerEvents = 'none';
      m.style.visibility = 'hidden';
    }
    const b = document.getElementById('media-modal-body');
    if (b) b.innerHTML = '';
    document.body.style.overflow = '';
    if (typeof window.closeMediaModal === 'function') {
      try { window.closeMediaModal(); } catch(e) {}
    }
  }

  closeGranthReader() {
    const m = document.getElementById('granth-reader-modal');
    if (m) {
      m.classList.add('hidden');
      m.classList.remove('flex');
      m.style.display = 'none';
      m.style.pointerEvents = 'none';
      m.style.visibility = 'hidden';
    }
    const videoIframe = document.getElementById('reader-video-iframe');
    if (videoIframe) videoIframe.src = '';
    document.body.style.overflow = '';
    if (typeof window.closeGranthReader === 'function') {
      try { window.closeGranthReader(); } catch(e) {}
    }
  }

  openQuickPreviewModal(itemOrId) {
    if (!itemOrId) return;
    let item = itemOrId;
    if (typeof itemOrId === 'string' || typeof itemOrId === 'number') {
      const all = (this.contentData && this.contentData.content) || [];
      item = all.find(x => String(x.id) === String(itemOrId));
      if (!item && typeof heritageData !== 'undefined' && Array.isArray(heritageData.content)) {
        item = heritageData.content.find(x => String(x.id) === String(itemOrId));
      }
      if (!item && typeof window !== 'undefined' && Array.isArray(window.COURSES_DATA)) {
        item = window.COURSES_DATA.find(x => String(x.id) === String(itemOrId));
      }
    }
    const modal = document.getElementById('quick-preview-modal');
    const body = document.getElementById('quick-preview-modal-body');
    if (!modal || !body || !item) return;

    const isAudio = !item.videoUrl && (item.category === 'Audiobooks & Legends' || item.category === 'Ebook & Audio Series');
    const isLocked = item.isPremium && !this.isSubscribed;
    const isOnWatchlist = this.watchlist.includes(item.id);
    const matchScore = Math.floor(Math.random() * 5) + 95;

    const chapters = item.content && item.content.length ? item.content : [
      { title: "Episode 1: The Divine Genesis", text: item.description || "Introduction to the sacred roots and historical significance.", visual: "🎬", duration: "12:40" },
      { title: "Episode 2: Architectural & Spiritual Revelations", text: "Deep dive into ancient masonry, cosmic alignment, and sacred geometry.", visual: "🛕", duration: "18:15" },
      { title: "Episode 3: The Living Legacy", text: "Modern continuity, mantras, and cultural preservation across centuries.", visual: "✨", duration: "14:20" }
    ];

    const all = this.contentData?.content || [];
    const related = all.filter(x => x.id !== item.id && (x.category === item.category || x.isGodSeries === item.isGodSeries)).slice(0, 3);

    body.innerHTML = `
      <!-- 16:9 Backdrop Hero with Vignette Overlay -->
      <div class="relative w-full h-64 sm:h-80 bg-black overflow-hidden">
        <img src="${item.imageUrl || '/images/hampi.jpg'}" class="w-full h-full object-cover object-center" alt="${item.title}">
        <div class="preview-backdrop-gradient absolute inset-0 z-10 pointer-events-none"></div>
        <div class="absolute inset-0 bg-gradient-to-r from-[#0d0f16]/90 via-[#0d0f16]/40 to-transparent z-10 pointer-events-none"></div>
        
        <!-- Hero Details Overlay -->
        <div class="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 z-20 max-w-xl">
          <div class="flex items-center gap-2 mb-2 flex-wrap">
            <span class="text-[9px] font-mono font-bold uppercase tracking-wider text-gold bg-gold/20 border border-gold/40 px-2 py-0.5 rounded-full">
              ${item.category || 'Cultural Chronicle'}
            </span>
            <span class="text-xs font-bold text-emerald-400 font-mono">${matchScore}% Match</span>
            <span class="text-[10px] font-mono text-white/60 bg-white/10 px-1.5 py-0.5 rounded">U/A 7+</span>
            <span class="text-[10px] font-mono text-white/60 bg-white/10 px-1.5 py-0.5 rounded">4K Ultra HD</span>
          </div>

          <h2 class="text-2xl sm:text-3xl font-black font-serif text-white drop-shadow-lg mb-3">${item.title}</h2>

          <!-- Action Buttons -->
          <div class="flex items-center gap-2.5 flex-wrap">
            <button id="modal-play-action-btn" class="px-5 sm:px-6 py-2.5 rounded-full bg-gradient-to-r from-gold via-amber-400 to-amber-500 hover:from-gold/90 text-black font-extrabold text-xs uppercase tracking-wider transition-all shadow-lg shadow-gold/25 hover:scale-105 flex items-center gap-2 cursor-pointer">
              <span>${isLocked ? '🔒 Unlock with Pass' : '▶ Start Watching'}</span>
            </button>
            <button id="modal-watchlist-btn" class="w-9 h-9 rounded-full bg-white/10 border border-white/20 hover:border-gold text-white flex items-center justify-center text-sm hover:scale-105 transition-all cursor-pointer" title="Add to My List">
              ${isOnWatchlist ? '✓' : '＋'}
            </button>
            <button id="modal-read-book-btn" class="px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold transition-all hover:scale-105 flex items-center gap-1.5 cursor-pointer" title="Read Complete Sacred Manuscript E-Book">
              <span>📖 Sacred Book</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Modal Content Body -->
      <div class="p-5 sm:p-7 space-y-6">
        
        <!-- Metadata & Synopsis Grid -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="md:col-span-2 space-y-3">
            <p class="text-xs sm:text-sm text-white/80 leading-relaxed font-sans">
              ${item.description || item.tagline || 'Experience the profound spiritual and historical depths of ancient Indian heritage through authentic high-definition chronicles.'}
            </p>
            <div class="flex items-center gap-4 text-[11px] text-white/60 pt-1 flex-wrap">
              <span><strong>Duration:</strong> ${item.duration || '45 Mins'}</span>
              <span><strong>Year:</strong> ${item.year || '2026'}</span>
              <span><strong>Rating:</strong> ${item.rating || '9.9 ★'}</span>
              <span><strong>Audio:</strong> Kannada, Sanskrit, Hindi, English</span>
            </div>
          </div>

          <!-- Key Details Card -->
          <div class="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2 text-xs">
            <div>
              <span class="text-[10px] text-white/40 uppercase font-mono block">Curated By</span>
              <span class="text-gold font-bold font-serif">Sanatana Gurukula Scholars</span>
            </div>
            <div>
              <span class="text-[10px] text-white/40 uppercase font-mono block">Spiritual Tradition</span>
              <span class="text-white/80">Vedic &bull; Itihasa &bull; Puranic</span>
            </div>
            <div>
              <span class="text-[10px] text-white/40 uppercase font-mono block">Available Resolutions</span>
              <span class="text-emerald-400 font-mono font-bold">4K HDR &bull; 1080p &bull; Spatial Audio</span>
            </div>
          </div>
        </div>

        <!-- Episodes & Chapters List -->
        <div class="space-y-3 border-t border-white/10 pt-5">
          <div class="flex items-center justify-between">
            <h4 class="text-base font-bold font-serif text-white">Episodes &amp; Chapters</h4>
            <span class="text-xs text-white/50 font-mono">${chapters.length} Episodes</span>
          </div>

          <div class="space-y-2 max-h-56 overflow-y-auto pr-1 no-scrollbar">
            ${chapters.map((ch, cIdx) => `
              <div class="episode-row p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 hover:border-gold/30 transition-all flex items-center justify-between gap-3 cursor-pointer group" data-ep-idx="${cIdx}">
                <div class="flex items-center gap-3 min-w-0">
                  <span class="text-sm font-bold text-white/40 font-mono w-5">${cIdx + 1}</span>
                  <div class="w-10 h-10 rounded-lg bg-gold/15 border border-gold/30 flex items-center justify-center text-base flex-shrink-0">
                    ${ch.visual || '🎬'}
                  </div>
                  <div class="min-w-0">
                    <h5 class="text-xs font-bold text-white group-hover:text-gold transition-colors truncate">${ch.title}</h5>
                    <p class="text-[10px] text-white/50 truncate">${ch.text}</p>
                  </div>
                </div>
                <div class="flex items-center gap-2 flex-shrink-0">
                  <span class="text-[10px] font-mono text-white/40">${ch.duration || '15:00'}</span>
                  <span class="w-6 h-6 rounded-full bg-white/10 group-hover:bg-gold group-hover:text-black flex items-center justify-center text-[10px] transition-all">▶</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- More Like This Recommendations -->
        ${related.length ? `
          <div class="space-y-3 border-t border-white/10 pt-5">
            <h4 class="text-base font-bold font-serif text-white">More Like This</h4>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              ${related.map(rel => `
                <div class="related-card p-3 rounded-2xl bg-white/5 border border-white/10 hover:border-gold/40 transition-all cursor-pointer group" data-id="${rel.id}">
                  <div class="h-24 w-full rounded-xl overflow-hidden relative mb-2">
                    <img src="${rel.imageUrl || '/images/hampi.jpg'}" class="w-full h-full object-cover group-hover:scale-105 transition-transform" alt="${rel.title}">
                  </div>
                  <h5 class="text-xs font-bold text-white font-serif line-clamp-1 group-hover:text-gold transition-colors">${rel.title}</h5>
                  <p class="text-[10px] text-white/50 line-clamp-1">${rel.duration || '30 Mins'} &bull; ${rel.rating || '9.5 ★'}</p>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;

    // Bind Preview Modal Actions
    body.querySelector('#modal-play-action-btn')?.addEventListener('click', () => {
      this.closeQuickPreviewModal();
      this.playContent(item, isAudio);
    });

    body.querySelector('#modal-watchlist-btn')?.addEventListener('click', () => {
      this.toggleWatchlist(item.id);
      const isNowOn = this.watchlist.includes(item.id);
      const btn = body.querySelector('#modal-watchlist-btn');
      if (btn) btn.textContent = isNowOn ? '✓' : '＋';
    });

    body.querySelector('#modal-read-book-btn')?.addEventListener('click', () => {
      this.closeQuickPreviewModal();
      if (window.flipBook) {
        window.flipBook.open(item);
      } else if (typeof this.openGranthReader === 'function') {
        this.openGranthReader(item);
      } else {
        this.playContent(item, false);
      }
    });

    body.querySelectorAll('.episode-row').forEach(row => {
      row.addEventListener('click', () => {
        this.closeQuickPreviewModal();
        this.playContent(item, isAudio);
      });
    });

    body.querySelectorAll('.related-card').forEach(card => {
      card.addEventListener('click', () => {
        const rId = card.getAttribute('data-id');
        let found = all.find(x => String(x.id) === String(rId));
        if (!found) {
          const fallbackList = (typeof heritageData !== 'undefined' ? heritageData.content : []).concat(typeof window !== 'undefined' && window.COURSES_DATA ? window.COURSES_DATA.content : []);
          found = fallbackList.find(x => x && String(x.id) === String(rId));
        }
        if (found) {
          this.openQuickPreviewModal(found);
        }
      });
    });

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    modal.style.display = 'flex';
    modal.style.pointerEvents = 'auto';
    modal.style.visibility = 'visible';
    modal.style.opacity = '1';
    document.body.style.overflow = 'hidden';

    // Backdrop dismissal
    modal.onclick = (e) => {
      if (e.target === modal) {
        this.closeQuickPreviewModal();
      }
    };

    const closeBtn = modal.querySelector('.modal-close') || document.getElementById('close-quick-preview-btn');
    if (closeBtn) {
      closeBtn.onclick = (e) => {
        if (e) e.stopPropagation();
        this.closeQuickPreviewModal();
      };
    }
  }



  
  openKidsGurukula() {
    try {
      const lib = document.getElementById('library');
      if (lib) {
        lib.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      const kidsPill = document.querySelector('.ott-filter-pill[data-category="kids"]');
      if (kidsPill) {
        kidsPill.click();
      } else {
        const kidsPersona = document.querySelector('.persona-tab-btn[data-persona="Kids"]');
        if (kidsPersona) kidsPersona.click();
      }
      if (typeof window.showAuthToast === 'function') {
        window.showAuthToast('🧒 Kids Gurukula Activated', 'Enjoy animated Panchatantra, moral sagas & Vedic math speed drills!');
      }
    } catch(e) {
      console.warn('Error in openKidsGurukula:', e);
    }
  }

  openKidsModeModal() {
    this.openKidsGurukula();
  }

  // ── ☀️ DAILY 5-MINUTE MORNING GURUKULA & CERTIFICATE ENGINE ──
  initDailyGurukulaEngine() {
    this.updateGurukulaStreakUI();

    // Bind Header and Mobile Buttons
    document.getElementById('header-daily-gurukula-btn')?.addEventListener('click', () => {
      this.openDailyGurukulaModal();
    });
    document.getElementById('mobile-daily-gurukula-btn')?.addEventListener('click', () => {
      this.openDailyGurukulaModal();
    });
  }

  getGurukulaStreak() {
    return parseInt(localStorage.getItem('hs_gurukula_streak') || '1');
  }

  updateGurukulaStreakUI() {
    const streak = this.getGurukulaStreak();
    const streakText = '🔥 ' + streak + 'd';

    const headerBadge = document.getElementById('header-gurukula-streak-badge');
    if (headerBadge) headerBadge.textContent = streakText;

    const mobileBadge = document.getElementById('mobile-gurukula-streak-pill');
    if (mobileBadge) mobileBadge.textContent = streakText;

    const modalBadge = document.getElementById('gurukula-modal-streak-pill');
    if (modalBadge) modalBadge.textContent = '🔥 ' + streak + ' Day Streak';
  }

  openDailyGurukulaModal() {
    const modal = document.getElementById('daily-gurukula-modal');
    if (!modal) return;

    this.currentGurukulaStep = 1;
    this.gurukulaScore = 0;
    this.renderGurukulaStep(1);

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    const closeBtn = modal.querySelector('.modal-close') || document.getElementById('close-quick-preview-btn');
    if (closeBtn) {
      closeBtn.onclick = (e) => {
        if (e) e.stopPropagation();
        if (typeof window.closeQuickPreviewModal === 'function') {
          window.closeQuickPreviewModal();
        } else {
          this.closeAllModals();
        }
      };
    }
  }

  renderGurukulaStep(stepNum) {
    this.currentGurukulaStep = stepNum;
    const content = document.getElementById('gurukula-step-content');
    if (!content) return;

    // Update Step Indicators
    document.querySelectorAll('#gurukula-step-indicators .step-dot').forEach(dot => {
      const dotStep = parseInt(dot.getAttribute('data-step'));
      if (dotStep === stepNum) {
        dot.className = "step-dot px-2 py-0.5 rounded-full bg-gold text-black font-bold";
      } else if (dotStep < stepNum) {
        dot.className = "step-dot px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold";
      } else {
        dot.className = "step-dot px-2 py-0.5 rounded-full bg-white/10 text-white/50";
      }
    });

    // ── STEP 1: SACRED SHLOKA OF THE DAY ──
    if (stepNum === 1) {
      const shlokas = [
        {
          name: "Saraswati Vandana (Knowledge & Memory)",
          sanskrit: "सरस्वति नमस्तुभ्यं वरदे कामरूपिणि।\nविद्यारम्भं करिष्यामि सिद्धिर्भवतु मे सदा॥",
          meaning: "Salutations to Devi Saraswati, giver of boons. As I commence my studies today, may there always be success and profound wisdom.",
          benefit: "Activates speech clarity, learning agility, and cognitive focus.",
          audioText: "Saraswati Namastubhyam Varade Kama Roopini, Vidyarambham Karishyami Siddhir Bhavatu Me Sada"
        },
        {
          name: "Gayatri Mantra (Cosmic Intellect & Radiance)",
          sanskrit: "ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं\nभर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्॥",
          meaning: "We meditate on the supreme divine light of the Sun that illuminates all realms. May it awaken our intellect and guide our thoughts toward truth.",
          benefit: "Calms brainwaves, balances sympathetic nervous system, and builds photographic memory.",
          audioText: "Om Bhur Bhuva Swaha Tat Savitur Varenyam Bhargo Devasya Dheemahi Dhiyo Yo Nah Prachodayat"
        },
        {
          name: "Guru Vandana (Reverence & Moral Guidance)",
          sanskrit: "गुरुर्ब्रह्मा गुरुर्विष्णुः गुरुर्देवो महेश्वरः।\nगुरुः साक्षात् परं ब्रह्म तस्मै श्रीगुरवे नमः॥",
          meaning: "The Teacher is the Creator, the Sustainer, and the Transformer. The Guru is the living embodiment of Supreme Truth. Prostrations to the Guru.",
          benefit: "Instills humility, emotional stability, and gratitude for mentors.",
          audioText: "Gurur Brahma Gurur Vishnu Gurur Devo Maheshwarah, Guruh Sakshat Param Brahma Tasmai Shri Gurave Namah"
        }
      ];

      const dayIdx = new Date().getDate() % shlokas.length;
      const shloka = shlokas[dayIdx];

      content.innerHTML = `
        <div class="gurukula-card-gradient border border-gold/30 rounded-2xl p-5 sm:p-6 space-y-4 text-center">
          <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold/15 text-gold text-[10px] font-mono font-bold uppercase tracking-wider border border-gold/30">
            <span>🪕 Step 1 of 4</span> &bull; <span>1-Min Morning Chanting</span>
          </div>

          <h4 class="text-lg sm:text-xl font-bold font-serif text-white">${shloka.name}</h4>

          <div class="p-4 rounded-xl bg-black/40 border border-gold/20 space-y-2">
            <p class="text-base sm:text-lg text-amber-200 font-serif leading-relaxed tracking-wide whitespace-pre-line">${shloka.sanskrit}</p>
          </div>

          <p class="text-xs text-white/80 leading-relaxed max-w-lg mx-auto font-sans italic">
            &ldquo;${shloka.meaning}&rdquo;
          </p>

          <div class="flex items-center justify-center gap-3 pt-2">
            <button id="shloka-listen-btn" class="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full text-xs font-bold text-white transition-all flex items-center gap-1.5 cursor-pointer">
              <span>🔊</span> <span>Listen Pronunciation</span>
            </button>
            <button id="shloka-next-btn" class="px-6 py-2.5 bg-gradient-to-r from-gold to-amber-500 hover:from-gold/90 text-black font-extrabold rounded-full text-xs uppercase tracking-wider transition-all shadow-lg shadow-gold/20 flex items-center gap-1.5 cursor-pointer">
              <span>✅ I Have Chanted</span> <span>➔ Next (Vedic Math)</span>
            </button>
          </div>
        </div>
      `;

      content.querySelector('#shloka-listen-btn')?.addEventListener('click', () => {
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(shloka.audioText);
          utterance.rate = 0.85;
          utterance.pitch = 1.0;
          utterance.lang = 'hi-IN';
          window.speechSynthesis.speak(utterance);
        }
      });

      content.querySelector('#shloka-next-btn')?.addEventListener('click', () => {
        this.renderGurukulaStep(2);
      });
    }

    // ── STEP 2: LIGHTNING VEDIC MATH SPEED TEST ──
    else if (stepNum === 2) {
      const mathQuestions = [
        {
          q: "What is 35 × 35?",
          sutra: "Sutra: Ekadhikena Purvena (3 × (3+1) = 12, attach 25)",
          options: ["1125", "1225", "1325", "1245"],
          correct: "1225"
        },
        {
          q: "What is 98 × 97?",
          sutra: "Sutra: Nikhilam (Deficits: -2 and -3 ➔ 95 | 06)",
          options: ["9506", "9606", "9406", "9516"],
          correct: "9506"
        },
        {
          q: "What is 43 × 11?",
          sutra: "Sutra: Antyayoreva (Separate 4 and 3, insert sum 4+3=7 in middle)",
          options: ["463", "473", "483", "493"],
          correct: "473"
        }
      ];

      let qIdx = 0;
      const renderMathQ = () => {
        const item = mathQuestions[qIdx];
        content.innerHTML = `
          <div class="gurukula-card-gradient border border-amber-500/30 rounded-2xl p-5 sm:p-6 space-y-4">
            <div class="flex items-center justify-between">
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 text-[10px] font-mono font-bold uppercase tracking-wider border border-amber-500/30">
                <span>🧮 Step 2 of 4</span> &bull; <span>Speed Question ${qIdx + 1}/3</span>
              </span>
              <span class="text-xs font-mono text-emerald-400 font-bold">⚡ 3-Second Rule</span>
            </div>

            <div class="text-center py-3">
              <h4 class="text-2xl sm:text-3xl font-black font-mono text-white mb-2">${item.q}</h4>
              <p class="text-[11px] text-gold/80 font-mono italic">${item.sutra}</p>
            </div>

            <div class="grid grid-cols-2 gap-3 max-w-md mx-auto" id="math-options-grid">
              ${item.options.map(opt => `
                <button class="math-option-btn p-3.5 rounded-xl bg-white/5 border border-white/10 text-white font-mono font-bold text-sm hover:border-gold cursor-pointer" data-val="${opt}">
                  ${opt}
                </button>
              `).join('')}
            </div>

            <div id="math-feedback" class="text-center text-xs min-h-[20px] font-bold"></div>
          </div>
        `;

        content.querySelectorAll('.math-option-btn').forEach(btn => {
          btn.onclick = () => {
            const val = btn.getAttribute('data-val');
            const feedback = content.querySelector('#math-feedback');
            if (val === item.correct) {
              btn.classList.add('correct');
              feedback.innerHTML = '<span class="text-emerald-400">✨ Brilliant! Instant Vedic Calculation Correct (+50 Karma)</span>';
              setTimeout(() => {
                qIdx++;
                if (qIdx < mathQuestions.length) {
                  renderMathQ();
                } else {
                  this.renderGurukulaStep(3);
                }
              }, 700);
            } else {
              btn.classList.add('incorrect');
              feedback.innerHTML = '<span class="text-red-400">Try again! Remember: apply the Vedic Sutra trick.</span>';
            }
          };
        });
      };

      renderMathQ();
    }

    // ── STEP 3: PANCHATANTRA MORAL RIDDLE ──
    else if (stepNum === 3) {
      const riddle = {
        title: "The Clever Merchant & The Weight of Iron",
        story: "A poor merchant leaves an iron anvil with a friend for safekeeping. When he returns, the friend lies: 'A mouse ate all your iron!' The merchant calmly accepts this, and later takes the friend's son on a boat ride and hides him safely, telling the friend: 'A hawk flew away with your son!' The friend admits his lie. What is the eternal Dharma lesson?",
        options: [
          "Always deceive others before they deceive you.",
          "Honesty and truthfulness preserve friendship; deceit only breeds equal retribution.",
          "Never lend anything to friends under any circumstance.",
          "Physical strength is more important than wisdom."
        ],
        correct: 1,
        explanation: "Panchatantra teaches that trust is the foundation of society. One who cheats another will eventually be trapped by their own deception."
      };

      content.innerHTML = `
        <div class="gurukula-card-gradient border border-purple-500/30 rounded-2xl p-5 sm:p-6 space-y-4">
          <div class="flex items-center justify-between">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/15 text-purple-300 text-[10px] font-mono font-bold uppercase tracking-wider border border-purple-500/30">
              <span>📖 Step 3 of 4</span> &bull; <span>Panchatantra Moral Riddle</span>
            </span>
            <span class="text-xs font-mono text-purple-300 font-bold">🧠 Moral IQ Test</span>
          </div>

          <h4 class="text-base sm:text-lg font-bold font-serif text-white">${riddle.title}</h4>
          <p class="text-xs text-white/80 leading-relaxed bg-black/40 p-3.5 rounded-xl border border-white/5">${riddle.story}</p>

          <div class="space-y-2" id="riddle-options-list">
            ${riddle.options.map((opt, oIdx) => `
              <button class="riddle-btn w-full text-left p-3 rounded-xl bg-white/5 border border-white/10 hover:border-gold text-xs text-white/90 font-medium transition-all cursor-pointer flex items-center gap-2.5" data-idx="${oIdx}">
                <span class="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center font-mono text-[10px]">${String.fromCharCode(65 + oIdx)}</span>
                <span>${opt}</span>
              </button>
            `).join('')}
          </div>

          <div id="riddle-feedback" class="text-xs font-medium text-center"></div>
        </div>
      `;

      content.querySelectorAll('.riddle-btn').forEach(btn => {
        btn.onclick = () => {
          const idx = parseInt(btn.getAttribute('data-idx'));
          const feedback = content.querySelector('#riddle-feedback');
          if (idx === riddle.correct) {
            btn.className = "riddle-btn w-full text-left p-3 rounded-xl bg-emerald-500/20 border border-emerald-500 text-xs text-emerald-300 font-bold flex items-center gap-2.5";
            feedback.innerHTML = `<span class="text-emerald-400">✓ Correct! ${riddle.explanation}</span>`;
            setTimeout(() => {
              this.renderGurukulaStep(4);
            }, 1200);
          } else {
            btn.className = "riddle-btn w-full text-left p-3 rounded-xl bg-red-500/20 border border-red-500 text-xs text-red-300 flex items-center gap-2.5";
            feedback.innerHTML = '<span class="text-red-400">Reflect again on Chanakya’s principle of truth and karma.</span>';
          }
        };
      });
    }

    // ── STEP 4: HAKINI FOCUS MUDRA & CELEBRATION ──
    else if (stepNum === 4) {
      content.innerHTML = `
        <div class="gurukula-card-gradient border border-emerald-500/30 rounded-2xl p-5 sm:p-6 space-y-5 text-center">
          <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-mono font-bold uppercase tracking-wider border border-emerald-500/30">
            <span>🧠 Step 4 of 4</span> &bull; <span>60-Sec Memory Lock Mudra</span>
          </div>

          <h4 class="text-lg sm:text-xl font-bold font-serif text-white">Hakini Mudra (Hemisphere Brain Sync)</h4>
          <p class="text-xs text-white/70 max-w-md mx-auto">
            Join the tips of all five fingers of both hands together in front of your chest. Inhale deeply and hold for 30 seconds.
          </p>

          <!-- Interactive Breathing Visualizer -->
          <div class="relative w-28 h-28 mx-auto flex items-center justify-center my-2">
            <div id="hakini-pulse-circle" class="w-20 h-20 rounded-full bg-gradient-to-tr from-emerald-500 to-gold opacity-75 animate-ping"></div>
            <span class="absolute font-mono font-bold text-lg text-white" id="hakini-timer">30s</span>
          </div>

          <button id="complete-gurukula-btn" class="w-full max-w-sm mx-auto py-3.5 bg-gradient-to-r from-gold to-amber-500 hover:from-gold/90 text-black font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all shadow-xl shadow-gold/25 flex items-center justify-center gap-2 cursor-pointer">
            <span>🎉 Complete Daily Routine &amp; Claim Certificate</span>
          </button>
        </div>
      `;

      let secLeft = 30;
      const timerEl = content.querySelector('#hakini-timer');
      const timerInt = setInterval(() => {
        secLeft--;
        if (timerEl) timerEl.textContent = secLeft + 's';
        if (secLeft <= 0) {
          clearInterval(timerInt);
          if (timerEl) timerEl.textContent = "Done ✓";
        }
      }, 1000);

      content.querySelector('#complete-gurukula-btn')?.addEventListener('click', () => {
        clearInterval(timerInt);
        this.completeDailyGurukulaRoutine();
      });
    }
  }

  completeDailyGurukulaRoutine() {
    // Increment Streak
    let currentStreak = this.getGurukulaStreak();
    currentStreak += 1;
    localStorage.setItem('hs_gurukula_streak', String(currentStreak));
    localStorage.setItem('hs_last_completed_gurukula', String(Date.now()));
    this.updateGurukulaStreakUI();

    const content = document.getElementById('gurukula-step-content');
    if (!content) return;

    const childName = localStorage.getItem('hs_user_name') || this.currentProfile || 'Arnav Sharma';

    content.innerHTML = `
      <div class="text-center py-4 space-y-5">
        <div class="w-16 h-16 rounded-full bg-gradient-to-tr from-gold to-amber-500 text-black flex items-center justify-center text-3xl mx-auto shadow-2xl shadow-gold/40 animate-bounce">
          👑
        </div>

        <div>
          <span class="text-[10px] font-mono font-extrabold uppercase tracking-widest text-emerald-400 block mb-1">Daily Routine Completed!</span>
          <h3 class="text-2xl sm:text-3xl font-black font-serif text-white">Pranam, ${childName}!</h3>
          <p class="text-xs text-white/70 mt-1 max-w-md mx-auto">
            You have unlocked today's Sanskara points and maintained a <strong class="text-gold font-mono">🔥 ${currentStreak}-Day Streak</strong>!
          </p>
        </div>

        <!-- Certificate Preview Frame -->
        <div class="relative max-w-lg mx-auto bg-[#07080c] border-2 border-gold/50 rounded-2xl p-6 shadow-2xl space-y-3 text-center">
          <div class="text-[9px] font-mono tracking-[0.25em] text-gold uppercase font-bold">SANATANA GURUKULA ACADEMY</div>
          <h4 class="text-lg font-bold font-serif text-white">Certificate of Vedic Sanskara &amp; Speed Math</h4>
          <p class="text-[11px] text-white/80">Presented to <span class="text-gold font-bold underline font-serif">${childName}</span> for demonstrating exceptional daily discipline in Vedic Math, Shloka Recitation, and Moral Wisdom.</p>
          <div class="flex items-center justify-between text-[9px] font-mono text-white/50 border-t border-white/10 pt-3">
            <span>Verified: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            <span class="text-gold font-bold">Seal: विद्या ददाति विनयं</span>
          </div>
        </div>

        <!-- Download & WhatsApp Share Action Tray -->
        <div class="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 max-w-md mx-auto">
          <button id="download-cert-btn" class="w-full py-3 bg-gradient-to-r from-gold to-amber-500 hover:from-gold/90 text-black font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all shadow-lg shadow-gold/20 flex items-center justify-center gap-2 cursor-pointer">
            <span>📜 Download Certificate (PNG)</span>
          </button>
          
          <a id="share-whatsapp-cert-btn" href="https://wa.me/?text=${encodeURIComponent('Proud moment! My child ' + childName + ' completed the 5-Minute Morning Gurukula Challenge on Sanatana360 with a ' + currentStreak + '-Day Streak! ☀️ 100% Speed Math Accuracy & Sanskrit Chanting. Try it free: https://www.sanatana360.com')}" target="_blank" rel="noopener noreferrer" class="w-full py-3 bg-[#25D366] hover:bg-[#20bd5a] text-black font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer">
            <span>💬 Share on WhatsApp Status</span>
          </a>
        </div>
      </div>
    `;

    content.querySelector('#download-cert-btn')?.addEventListener('click', () => {
      this.generateCertificateCanvas(childName, currentStreak);
    });
  }

  generateCertificateCanvas(name, streak) {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 800;
    const ctx = canvas.getContext('2d');

    // Background Parchment with Royal Navy & Gold border
    ctx.fillStyle = '#0a0c14';
    ctx.fillRect(0, 0, 1200, 800);

    // Inner Gold Gradient Border
    const grad = ctx.createLinearGradient(0, 0, 1200, 800);
    grad.addColorStop(0, '#d4af37');
    grad.addColorStop(0.5, '#fef08a');
    grad.addColorStop(1, '#b45309');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 14;
    ctx.strokeRect(30, 30, 1140, 740);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 2;
    ctx.strokeRect(45, 45, 1110, 710);

    // Top Emblem
    ctx.fillStyle = '#d4af37';
    ctx.font = 'bold 38px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚜️ SANATANA GURUKULA ACADEMY ⚜️', 600, 120);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.font = '14px monospace';
    ctx.fillText('NATIONAL VEDIC KNOWLEDGE & SANSKARA FOUNDATION', 600, 155);

    // Title
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText('CERTIFICATE OF MERIT & EXCELLENCE', 600, 240);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.font = '18px sans-serif';
    ctx.fillText('This is proudly awarded to', 600, 300);

    // Child's Name
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 52px Georgia, serif';
    ctx.fillText(name, 600, 375);

    // Body Text
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.font = '20px sans-serif';
    ctx.fillText('For successfully mastering the 5-Minute Daily Morning Gurukula Routine,', 600, 440);
    ctx.fillText('achieving a ' + streak + '-Day Streak in Mental Vedic Math, Sanskrit Chanting,', 600, 475);
    ctx.fillText('& Panchatantra Moral Ethics.', 600, 510);

    // Seal & Footer
    ctx.fillStyle = '#d4af37';
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText('"विद्या ददाति विनयं — Knowledge Bestows Humility"', 600, 590);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.font = '16px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('Date: ' + new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }), 80, 700);

    ctx.textAlign = 'right';
    ctx.fillText('Authorized: Sanatana360 Gurukula Council', 1120, 700);

    // Export PNG download
    const link = document.createElement('a');
    link.download = 'Gurukula_Certificate_' + name.replace(/\s+/g, '_') + '.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  // ── 🧭 GUIDED SADHANA HUB, GOAL COMPASS & STREAK TRACKER (A ➔ B ➔ C ➔ D) ──
  initGuidedSadhanaHub() {
    const hub = document.getElementById('guided-sadhana-hub');
    if (!hub) return;

    const todayStr = new Date().toISOString().slice(0, 10);
    const storageKey = 'hs_sadhana_state_' + todayStr;
    
    // Read state
    let state = { a: false, b: false, c: false, d: false };
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) state = JSON.parse(saved);
    } catch(e) {}

    // Streak and level calculation
    let streak = parseInt(localStorage.getItem('hs_sadhana_streak') || '0', 10);
    const lastCompletedDate = localStorage.getItem('hs_sadhana_last_date');
    const yesterdayStr = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

    if (lastCompletedDate && lastCompletedDate !== todayStr && lastCompletedDate !== yesterdayStr) {
      streak = 0;
      localStorage.setItem('hs_sadhana_streak', '0');
    }

    const updateMetricsUI = () => {
      let completedCount = 0;
      if (state.a) completedCount++;
      if (state.b) completedCount++;
      if (state.c) completedCount++;
      if (state.d) completedCount++;

      const pct = completedCount * 25;
      const progressRing = document.getElementById('sadhana-progress-ring');
      const progressPercent = document.getElementById('sadhana-progress-percent');
      const progressLabel = document.getElementById('sadhana-progress-label');
      const coinsToday = document.getElementById('sadhana-coins-today');
      const allDoneBanner = document.getElementById('sadhana-all-done-banner');
      const streakBadge = document.getElementById('sadhana-streak-badge');
      const passportIcon = document.getElementById('passport-level-icon');
      const passportName = document.getElementById('passport-level-name');
      const passportHint = document.getElementById('passport-milestone-hint');

      if (progressRing) progressRing.setAttribute('stroke-dasharray', pct + ', 100');
      if (progressPercent) progressPercent.textContent = pct + '%';
      if (progressLabel) progressLabel.textContent = completedCount + ' of 4 Completed';
      if (coinsToday) coinsToday.textContent = '+' + (completedCount * 50) + ' / +200';

      if (streakBadge) {
        streakBadge.textContent = '🔥 ' + streak + '-Day Streak';
      }

      // Update Passport Level
      if (passportIcon && passportName && passportHint) {
        if (streak >= 14) {
          passportIcon.textContent = '👑';
          passportName.textContent = 'Level 4: Jnani (The Sage)';
          passportHint.textContent = 'Master of Vedic wisdom and unbroken daily Sadhana!';
        } else if (streak >= 7) {
          passportIcon.textContent = '🥇';
          passportName.textContent = 'Level 3: Upasaka (Devotee)';
          passportHint.textContent = (14 - streak) + ' more days to reach Jnani (The Sage) status!';
        } else if (streak >= 3) {
          passportIcon.textContent = '🥈';
          passportName.textContent = 'Level 2: Sadhaka (Practitioner)';
          passportHint.textContent = (7 - streak) + ' more days to reach Upasaka rank!';
        } else {
          passportIcon.textContent = '🥉';
          passportName.textContent = 'Level 1: Jijnasu (Seeker)';
          passportHint.textContent = "Complete today's 4-step ritual to unlock Sadhaka rank!";
        }
      }

      // All Done Banner
      if (allDoneBanner) {
        if (completedCount === 4) {
          allDoneBanner.classList.remove('hidden');
          if (lastCompletedDate !== todayStr) {
            streak++;
            localStorage.setItem('hs_sadhana_streak', String(streak));
            localStorage.setItem('hs_sadhana_last_date', todayStr);
            if (streakBadge) streakBadge.textContent = '🔥 ' + streak + '-Day Streak';
            if (typeof this.awardGyanCoins === 'function') {
              this.awardGyanCoins(100, '4-Step Sadhana Completion');
            }
          }
        } else {
          allDoneBanner.classList.add('hidden');
        }
      }

      // Card checked visual states
      ['a', 'b', 'c', 'd'].forEach(step => {
        const card = document.getElementById('sadhana-step-card-' + step);
        const btn = card ? card.querySelector('.sadhana-check-btn') : null;
        if (card && btn) {
          if (state[step]) {
            card.classList.add('border-gold/60', 'bg-gold/5');
            card.classList.remove('border-white/10');
            btn.classList.add('bg-gold', 'text-black', 'border-gold', 'font-black');
            btn.classList.remove('bg-white/5', 'text-white', 'border-white/20');
            btn.innerHTML = '✓';
            btn.title = 'Completed (Click to unmark)';
          } else {
            card.classList.remove('border-gold/60', 'bg-gold/5');
            card.classList.add('border-white/10');
            btn.classList.remove('bg-gold', 'text-black', 'border-gold', 'font-black');
            btn.classList.add('bg-white/5', 'text-white', 'border-white/20');
            btn.innerHTML = '✓';
            btn.title = 'Mark Done';
          }
        }
      });
    };

    // 1. Bind Step Checkbox Buttons
    hub.querySelectorAll('.sadhana-check-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const step = btn.getAttribute('data-step');
        if (!step) return;
        state[step] = !state[step];
        localStorage.setItem(storageKey, JSON.stringify(state));
        if (state[step]) {
          if (typeof SoundEffects !== 'undefined' && SoundEffects.playSuccess) {
            try { SoundEffects.playSuccess(); } catch(err){}
          }
          if (typeof this.awardGyanCoins === 'function') {
            this.awardGyanCoins(50, 'Step ' + step.toUpperCase() + ' Sadhana');
          } else {
            this.showToast('✨ Step ' + step.toUpperCase() + ' Completed! +50 Gyan Coins');
          }
        }
        updateMetricsUI();
      };
    });

    // 2. Action Links auto-check on click
    hub.querySelectorAll('.sadhana-action-link').forEach(link => {
      link.addEventListener('click', () => {
        const card = link.closest('.sadhana-step-card');
        const btn = card ? card.querySelector('.sadhana-check-btn') : null;
        const step = btn ? btn.getAttribute('data-step') : null;
        if (step && !state[step]) {
          state[step] = true;
          localStorage.setItem(storageKey, JSON.stringify(state));
          if (typeof this.awardGyanCoins === 'function') {
            this.awardGyanCoins(50, 'Step ' + step.toUpperCase() + ' Sadhana');
          }
          updateMetricsUI();
        }
      });
    });

    // 3. Goal Compass Selection
    const savedGoal = localStorage.getItem('hs_spiritual_goal') || 'devotion';
    const applyGoal = (goal, isUserClick = false) => {
      hub.querySelectorAll('.goal-compass-card').forEach(c => {
        const g = c.getAttribute('data-goal');
        const ind = c.querySelector('.goal-selected-indicator');
        if (g === goal) {
          c.classList.add('border-gold', 'ring-2', 'ring-gold/30', 'bg-gold/10');
          c.classList.remove('border-white/10', 'bg-[#0e1017]');
          if (ind) ind.classList.remove('hidden');
        } else {
          c.classList.remove('border-gold', 'ring-2', 'ring-gold/30', 'bg-gold/10');
          c.classList.add('border-white/10', 'bg-[#0e1017]');
          if (ind) ind.classList.add('hidden');
        }
      });
      localStorage.setItem('hs_spiritual_goal', goal);

      if (isUserClick) {
        if (goal === 'kids') {
          const kidsTab = document.querySelector('.persona-tab-btn[data-persona="Kids"]');
          if (kidsTab) kidsTab.click();
          this.showToast("👶 Switched to Kids Culture & Panchatantra pathway!");
          const lib = document.getElementById('library');
          if (lib) lib.scrollIntoView({ behavior: 'smooth' });
        } else if (goal === 'peace') {
          this.showToast("🌿 Switched to Peace, Mudras & Vedic Nidra pathway!");
          const stepD = document.getElementById('sadhana-step-card-d');
          if (stepD) stepD.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else if (goal === 'wisdom') {
          this.showToast("📖 Switched to Bhagavad Gita & Granthalaya pathway!");
          const stepB = document.getElementById('sadhana-step-card-b');
          if (stepB) stepB.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else if (goal === 'devotion') {
          this.showToast("🛕 Switched to Mandir, Japa Mala & Darshana pathway!");
          const stepA = document.getElementById('sadhana-step-card-a');
          if (stepA) stepA.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    };

    hub.querySelectorAll('.goal-compass-card').forEach(card => {
      card.onclick = () => {
        const goal = card.getAttribute('data-goal');
        if (goal) applyGoal(goal, true);
      };
    });
    applyGoal(savedGoal, false);

    // 4. Guided vs Explorer Mode Switcher
    const guidedBtn = document.getElementById('view-mode-guided-btn');
    const explorerBtn = document.getElementById('view-mode-explorer-btn');
    const savedMode = localStorage.getItem('hs_view_mode') || 'guided';

    const setViewMode = (mode, isClick = false) => {
      localStorage.setItem('hs_view_mode', mode);
      const isGuided = mode === 'guided';
      if (guidedBtn && explorerBtn) {
        if (isGuided) {
          guidedBtn.className = 'flex-1 md:flex-none px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all bg-gold text-black shadow-lg shadow-gold/20 flex items-center justify-center gap-1.5 cursor-pointer';
          explorerBtn.className = 'flex-1 md:flex-none px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all text-white/60 hover:text-white flex items-center justify-center gap-1.5 cursor-pointer';
        } else {
          explorerBtn.className = 'flex-1 md:flex-none px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all bg-gold text-black shadow-lg shadow-gold/20 flex items-center justify-center gap-1.5 cursor-pointer';
          guidedBtn.className = 'flex-1 md:flex-none px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all text-white/60 hover:text-white flex items-center justify-center gap-1.5 cursor-pointer';
        }
      }

      // Hide or show complex secondary sections in Guided mode to prevent cognitive overload
      const cosmicMatrix = document.getElementById('cosmic-matrix');
      const mysteryVault = document.getElementById('mystery-vault');
      const playZone = document.getElementById('play-zone');

      if (isGuided) {
        if (cosmicMatrix) cosmicMatrix.classList.add('hidden');
        if (mysteryVault) mysteryVault.classList.add('hidden');
        if (playZone) playZone.classList.add('hidden');
      } else {
        if (cosmicMatrix) cosmicMatrix.classList.remove('hidden');
        if (mysteryVault) mysteryVault.classList.remove('hidden');
        if (playZone) playZone.classList.remove('hidden');
      }

      if (isClick) {
        this.showToast(isGuided ? "🧭 Guided Pathway Active: Focused, distraction-free daily routine." : "🌌 Explorer Mode Active: All 260+ masterclasses & cosmic matrix unlocked!");
      }
    };

    if (guidedBtn) guidedBtn.onclick = () => setViewMode('guided', true);
    if (explorerBtn) explorerBtn.onclick = () => setViewMode('explorer', true);
    setViewMode(savedMode, false);

    updateMetricsUI();
  }

  // ─────────────────────────────────────────────────────────────
  // 🙏 SRI RAM SHALAKA PRASHNAVALI & 1-TAP AKHAND DIYA ENGINE
  // ─────────────────────────────────────────────────────────────
  initRamShalakaAndDiya() {
    const gridEl = document.getElementById('ram-shalaka-grid');
    if (!gridEl) return;

    // 9 Authentic Sri Ramcharitmanas Chaupais (Each mapped to 9 staggered coordinates in 9x9 matrix)
    const RAM_SHALAKA_CHAUPAIS = [
      {
        chars: ['प्र', 'वि', 'सि', 'न', 'ग', 'र', 'की', 'जै', 'का'],
        charsKn: ['ಪ್ರ', 'ವಿ', 'ಸಿ', 'ನ', 'ಗ', 'ರ', 'ಕೀ', 'ಜೈ', 'ಕಾ'],
        charsEn: ['Pra', 'vi', 'si', 'Na', 'ga', 'ra', 'Ki', 'jai', 'Ka'],
        chaupai: 'प्रविसि नगर कीजै सब काजा। हृदयँ राखि कोसलपुर राजा॥',
        chaupaiKn: 'ಪ್ರವಿಸಿ ನಗರ ಕೀಜೈ ಸಬ ಕಾಜಾ। ಹೃದಯँ ರಾಖಿ ಕೋಸಲಪುರ ರಾಜಾ॥',
        translit: 'Pravisi nagar kijai sab kaja | Hridaya rakhi Kosalpur raja ||',
        badge: '✨ 100% शुभ फल • Definite Success',
        badgeClass: 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300',
        meaning: 'Enter your endeavor with complete confidence keeping Lord Shri Rama in your heart. Every task you are silently praying about right now is blessed for auspicious accomplishment.',
        remedy: 'Chant "Om Sri Ram Jaya Ram Jaya Jaya Ram" 11 times before starting work or attending your important meeting today.',
        mantra21: 'ॐ श्री राम जय राम जय जय राम (108x Daily for Victory & Removal of Delays)'
      },
      {
        chars: ['क', 'व', 'न', 'सो', 'का', 'ज', 'क', 'ठि', 'न'],
        charsKn: ['ಕ', 'ವ', 'ನ', 'ಸೋ', 'ಕಾ', 'ಜ', 'ಕ', 'ಠಿ', 'ನ'],
        charsEn: ['Ka', 'va', 'na', 'So', 'Ka', 'ja', 'Ka', 'thi', 'na'],
        chaupai: 'कवन सो काज कठिन जग माहीं। जो नहिं होइ तात तुम्ह पाहीं॥',
        chaupaiKn: 'ಕವನ ಸೋ ಕಾಜ ಕಠಿನ ಜಗ ಮಾಹೀಂ। ಜೋ ನಹಿಂ ಹೋಇ ತಾತ ತುಮ್ಹ ಪಾಹೀಂ॥',
        translit: 'Kavan so kaj kathin jag mahi | Jo nahin hoi tat tumh pahin ||',
        badge: '🔥 महासिद्धि • Impossible Becomes Possible',
        badgeClass: 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300',
        meaning: 'With Lord Hanuman’s and Shri Rama’s grace, no obstacle in this world can stop your task. Even delays that felt permanently stuck are about to move swiftly in your favor.',
        remedy: 'Offer a pinch of sindoor or recite Hanuman Chalisa verse once this evening facing East.',
        mantra21: 'ॐ हं हनुमते रुद्रात्मकाय हुं फट् (21-Day Karya Siddhi Sankalpa)'
      },
      {
        chars: ['सु', 'न', 'हु', 'भ', 'र', 'त', 'भा', 'बी', 'प्र'],
        charsKn: ['ಸು', 'ನ', 'ಹು', 'ಭ', 'ರ', 'ತ', 'ಭಾ', 'ಬೀ', 'ಪ್ರ'],
        charsEn: ['Su', 'na', 'hu', 'Bha', 'ra', 'ta', 'Bha', 'bi', 'Pra'],
        chaupai: 'सुनहु भरत भाबी प्रबल बिलखि कहेउ मुनिनाथ। हानि लाभु जीवनु मरनु जसु अपजसु बिधि हाथ॥',
        chaupaiKn: 'ಸುನಹು ಭರತ ಭಾಬೀ ಪ್ರಬಲ ಬಿಲಖಿ ಕಹೇಉ ಮುನಿನಾಥ। ಹಾನಿ ಲಾಭು ಜೀವನು ಮರನು ಜಸು ಅಪಜಸು ಬಿಧಿ ಹಾಥ॥',
        translit: 'Sunahu Bharat bhabi prabal bilakhi kaheu muninath...',
        badge: '⏳ धैर्य एवं उपाय • Patience & Planetary Remedy Needed',
        badgeClass: 'bg-amber-500/20 border-amber-400/60 text-amber-300',
        meaning: 'Current Prarabdha (planetary transit) is testing your patience before granting the fruit. Do not take hasty risks or act out of anxiety right now—calmly pacify the opposing graha first.',
        remedy: 'Light a sesame/mustard oil diya at sunset today and avoid arguments over money or career for 48 hours.',
        mantra21: 'ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः (108x Every Evening to Pacify Karmic Delays)'
      },
      {
        chars: ['सु', 'फ', 'ल', 'म', 'नो', 'र', 'थ', 'हो', 'हु'],
        charsKn: ['ಸು', 'ಫ', 'ಲ', 'ಮ', 'ನೋ', 'ರ', 'ಥ', 'ಹೋ', 'ಹು'],
        charsEn: ['Su', 'pha', 'la', 'Ma', 'no', 'ra', 'tha', 'Ho', 'hu'],
        chaupai: 'सुफल मनोरथ होहुँ तुम्हारे। रामु लखनु सुनि भए सुखारे॥',
        chaupaiKn: 'ಸುಫಲ ಮನೋರಥ ಹೋಹುँ ತುಮ್ಹಾರೇ। ರಾಮು ಲಖನು ಸುನಿ ಭಏ ಸುಖಾರೇ॥',
        translit: 'Sufal manorath hohun tumhare | Ramu Lakhanu suni bhae sukhare ||',
        badge: '🌟 मनोरथ सिद्धि • Heart’s Desire Fulfilled',
        badgeClass: 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300',
        meaning: 'Your sincere inner wish has reached the divine court and is blessed. Auspicious news regarding family joy, career progress, or long-awaited harmony is nearing quickly.',
        remedy: 'Offer Tulsi water or sweet prasad at sunrise with pure gratitude in your heart.',
        mantra21: 'ॐ नमो भगवते वासुदेवाय नमः (108x Morning Chanting for Manorath Siddhi)'
      },
      {
        chars: ['ब', 'र', 'न', 'उ', 'र', 'घु', 'ब', 'र', 'ज'],
        charsKn: ['ಬ', 'ರ', 'ನ', 'ಉ', 'ರ', 'ಘು', 'ಬ', 'ರ', 'ಜ'],
        charsEn: ['Ba', 'ra', 'na', 'u', 'Ra', 'ghu', 'ba', 'ra', 'Ja'],
        chaupai: 'बरनउँ रघुबर बिमल जसु जो दायकु फल चारि॥',
        chaupaiKn: 'ಬರನಉँ ರಘುಬರ ಬಿಮಲ ಜಸು ಜೋ ದಾಯಕು ಫಲ ಚಾರಿ॥',
        translit: 'Baranau Raghubar bimal jasu jo dayaku phal chari ||',
        badge: '💫 चतुर्वर्ग फल • Fourfold Blessing (Artha & Peace)',
        badgeClass: 'bg-sky-500/20 border-sky-400/60 text-sky-300',
        meaning: 'This endeavor brings Dharma, prosperity, fulfillment, and lasting inner peace. Stay honest and patient in your steps—the outcome will be far better than expected.',
        remedy: 'Keep a glass of clean water nearby while chanting Rama’s name 21 times before sleep.',
        mantra21: 'ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः (21-Day Sunrise Arghya & Recognition Kit)'
      },
      {
        chars: ['हो', 'इ', 'हि', 'सो', 'इ', 'जो', 'रा', 'म', 'र'],
        charsKn: ['ಹೋ', 'ಇ', 'ಹಿ', 'ಸೋ', 'ಇ', 'ಜೋ', 'ರಾ', 'ಮ', 'ರ'],
        charsEn: ['Ho', 'i', 'hi', 'So', 'i', 'Jo', 'Ra', 'ma', 'Ra'],
        chaupai: 'होइहि सोइ जो राम रचि राखा। को करि तर्क बढ़ावै साखा॥',
        chaupaiKn: 'ಹೋಇಹಿ ಸೋಇ ಜೋ ರಾಮ ರಚಿ ರಾಖಾ। ಕೋ ಕರಿ ತರ್ಕ ಬಢಾವೈ ಸಾಖಾ॥',
        translit: 'Hoihi soi jo Ram rachi rakha | Ko kari tarka badhavai sakha ||',
        badge: '🛡️ दैव इच्छा • Divine Timing Is Protecting You',
        badgeClass: 'bg-amber-500/20 border-amber-400/60 text-amber-300',
        meaning: 'Recent delays were secretly shielding you from an unseen pitfall. Release heavy overthinking right now—what is destined for your true welfare cannot be taken away.',
        remedy: 'Surrender your worry at Lord Rama’s feet tonight; light pure camphor to calm restlessness.',
        mantra21: 'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् (21-Day Chandra-Rahu Peace Shield)'
      },
      {
        chars: ['म', 'म', 'अ', 'भि', 'र', 'क्ष', 'र', 'घु', 'ना'],
        charsKn: ['ಮ', 'ಮ', 'ಅ', 'ಭಿ', 'ರ', 'ಕ್ಷ', 'ರ', 'ಘು', 'ನಾ'],
        charsEn: ['Ma', 'ma', 'A', 'bhi', 'ra', 'ksha', 'Ra', 'ghu', 'Na'],
        chaupai: 'मामभिरक्षय रघुकुल नायक। धृत बर चाप रुचिर कर सायक॥',
        chaupaiKn: 'ಮಾಮಭಿರಕ್ಷಯ ರಘುಕುಲ ನಾಯಕ। ಧೃತ ಬರ ಚಾಪ ರುಚಿರ ಕರ ಸಾಯಕ॥',
        translit: 'Mam abhirakshaya Raghukul nayak | Dhrit bar chap ruchir kar sayak ||',
        badge: '⚔️ संकट मोचन • Protection From Obstacles & Nazar',
        badgeClass: 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300',
        meaning: 'You are shielded against hidden envy, rivals, or sudden setbacks. Step forward courageously—divine protection surrounds you and clears away negative resistance.',
        remedy: 'Burn a small piece of pure camphor (Karpur) with 2 cloves in your room at twilight.',
        mantra21: 'ॐ दुं दुर्गायै नमः • ॐ हं हनुमते नमः (21-Day Raksha Kavach Sankalpa)'
      },
      {
        chars: ['मं', 'ग', 'ल', 'भ', 'व', 'न', 'अ', 'मं', 'ग'],
        charsKn: ['ಮಂ', 'ಗ', 'ಲ', 'ಭ', 'ವ', 'ನ', 'ಅ', 'ಮಂ', 'ಗ'],
        charsEn: ['Man', 'ga', 'la', 'Bha', 'va', 'na', 'A', 'man', 'ga'],
        chaupai: 'मंगल भवन अमंगल हारी। द्रवहु सुदसरथ अजर बिहारी॥',
        chaupaiKn: 'ಮಂಗಲ ಭವನ ಅಮಂಗಲ ಹಾರೀ। ದ್ರವಹು ಸುದಸರಥ ಅಜರ ಬಿಹಾರೀ॥',
        translit: 'Mangal bhavan amangal hari | Dravahu Sudasarath ajar bihari ||',
        badge: '🎉 मंगलमय • Auspicious Turning Point',
        badgeClass: 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300',
        meaning: 'Inauspicious clouds over your home, relationship, or livelihood are dispersing. Joyful news, reconciliations, and auspicious celebrations are entering your household.',
        remedy: 'Feed jaggery with wheat roti or green grass to a cow or birds this week.',
        mantra21: 'ॐ श्रीं ह्रीं क्लीं महालक्ष्म्यै नमः (21-Day Griha Shanti & Samriddhi Sadhana)'
      },
      {
        chars: ['बि', 'नु', 'स', 'त', 'सं', 'ग', 'बि', 'बे', 'क'],
        charsKn: ['ಬಿ', 'ನು', 'ಸ', 'ತ', 'ಸಂ', 'ಗ', 'ಬಿ', 'ಬೇ', 'ಕ'],
        charsEn: ['Bi', 'nu', 'Sa', 'ta', 'san', 'ga', 'Bi', 'be', 'ka'],
        chaupai: 'बिनु सतसंग बिबेक न होई। राम कृपा बिनु सुलभ न सोई॥',
        chaupaiKn: 'ಬಿನು ಸತಸಂಗ ಬಿಬೇಕ ನ ಹೋಈ। ರಾಮ ಕೃಪಾ ಬಿನು ಸುಲಭ ನ ಸೋಈ॥',
        translit: 'Binu satsang bibek na hoi | Ram kripa binu sulabh na soi ||',
        badge: '🙏 सद्बुद्धि एवं मार्गदर्शन • Seek Wise Counsel First',
        badgeClass: 'bg-amber-500/20 border-amber-400/60 text-amber-300',
        meaning: 'Pause before signing major agreements or trusting unverified promises in this matter. Seek clear Vedic & practical wisdom first; a clear breakthrough opens within 7 days.',
        remedy: 'Chant Gayatri Mantra 11 times tomorrow morning before making your final choice.',
        mantra21: 'ॐ ऐं सरस्वत्यै नमः • ॐ बृं बृहस्पतये नमः (21-Day Guru Buddhi Alignment)'
      }
    ];

    let selectedWish = localStorage.getItem('hs_last_prashna_wish') || 'Job, Promotion or Business Growth';
    const wishButtons = document.querySelectorAll('#shalaka-wish-pills .shalaka-wish-btn');

    const updateWishButtons = (activeBtn) => {
      wishButtons.forEach(b => {
        b.className = 'shalaka-wish-btn px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/85 font-semibold border border-white/15 transition-all cursor-pointer';
      });
      if (activeBtn) {
        activeBtn.className = 'shalaka-wish-btn active px-2 py-1 rounded-lg bg-amber-500 text-black font-extrabold border border-amber-300 transition-all cursor-pointer shadow-sm shadow-amber-500/25';
      }
    };

    wishButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        selectedWish = btn.getAttribute('data-wish') || 'A Secret Personal Wish';
        localStorage.setItem('hs_last_prashna_wish', selectedWish);
        SoundEffects.playClick();
        updateWishButtons(btn);
      });
    });

    const verdictCard = document.getElementById('ram-shalaka-verdict-card');
    const statusBadge = document.getElementById('shalaka-status-badge');
    const wishEcho = document.getElementById('shalaka-wish-echo');
    const sanskritEl = document.getElementById('shalaka-chaupai-sanskrit');
    const translitEl = document.getElementById('shalaka-chaupai-translit');
    const meaningEl = document.getElementById('shalaka-verdict-meaning');
    const remedyEl = document.getElementById('shalaka-free-remedy');
    const askPanditLink = document.getElementById('shalaka-ask-pandit-link');
    const unlock21Btn = document.getElementById('shalaka-unlock-21-btn');
    const whatsappShare = document.getElementById('shalaka-whatsapp-share');
    const resetBtn = document.getElementById('ram-shalaka-reset-btn');

    let activeHighlightTimers = [];
    const clearHighlights = () => {
      activeHighlightTimers.forEach(t => clearTimeout(t));
      activeHighlightTimers = [];
      gridEl.querySelectorAll('.shalaka-cell').forEach(c => {
        c.classList.remove('shalaka-selected', 'shalaka-highlighted');
      });
    };

    let selectedScript = localStorage.getItem('hs_shalaka_script') || 'hi';
    if (!['hi', 'kn', 'en'].includes(selectedScript)) selectedScript = 'hi';
    let lastSelectedVerdictIdx = null;
    const scriptButtons = document.querySelectorAll('#shalaka-script-tabs .shalaka-script-btn');

    const getSyllableForScript = (entry, rowIdx) => {
      if (selectedScript === 'kn') return (entry.charsKn || entry.chars)[rowIdx];
      if (selectedScript === 'en') return (entry.charsEn || entry.chars)[rowIdx];
      return entry.chars[rowIdx];
    };

    const getChaupaiDisplay = (entry) => {
      if (selectedScript === 'kn') return `${entry.chaupaiKn} (${entry.chaupai})`;
      return entry.chaupai;
    };

    const updateScriptTabs = () => {
      scriptButtons.forEach(btn => {
        const s = btn.getAttribute('data-script');
        if (s === selectedScript) {
          btn.className = 'shalaka-script-btn active px-2 py-0.5 rounded-md bg-amber-500 text-black font-extrabold border border-amber-300 text-[9.5px] cursor-pointer transition-all';
        } else {
          btn.className = 'shalaka-script-btn px-2 py-0.5 rounded-md bg-white/5 hover:bg-white/15 text-white/85 border border-white/15 font-bold text-[9.5px] cursor-pointer transition-all';
        }
      });
    };

    const syncGridSyllables = () => {
      gridEl.querySelectorAll('.shalaka-cell').forEach(cell => {
        const vIdx = Number(cell.getAttribute('data-verdict'));
        const rIdx = Number(cell.getAttribute('data-row'));
        const sym = getSyllableForScript(RAM_SHALAKA_CHAUPAIS[vIdx], rIdx);
        cell.textContent = sym;
        cell.setAttribute('aria-label', `Sacred Akshara ${sym}`);
        cell.classList.toggle('shalaka-lang-en', selectedScript === 'en');
      });
      if (lastSelectedVerdictIdx !== null && sanskritEl) {
        sanskritEl.textContent = getChaupaiDisplay(RAM_SHALAKA_CHAUPAIS[lastSelectedVerdictIdx]);
      }
    };

    updateScriptTabs();
    scriptButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        selectedScript = btn.getAttribute('data-script') || 'hi';
        localStorage.setItem('hs_shalaka_script', selectedScript);
        SoundEffects.playClick();
        updateScriptTabs();
        syncGridSyllables();
      });
    });

    // Build 9x9 (81 squares) staggered constellation matrix
    gridEl.innerHTML = '';
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const verdictIdx = (c + r * 2) % 9;
        const syllable = getSyllableForScript(RAM_SHALAKA_CHAUPAIS[verdictIdx], r);
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = `shalaka-cell w-full rounded-lg sm:rounded-xl bg-gradient-to-br from-[#19150c] to-[#0d101b] border border-gold/25 hover:border-amber-400 text-amber-100 hover:text-amber-300 font-bold text-xs sm:text-base flex items-center justify-center cursor-pointer shadow-sm${selectedScript === 'en' ? ' shalaka-lang-en' : ''}`;
        cell.textContent = syllable;
        cell.setAttribute('data-verdict', String(verdictIdx));
        cell.setAttribute('data-row', String(r));
        cell.setAttribute('aria-label', `Sacred Akshara ${syllable}`);

        cell.addEventListener('click', () => {
          clearHighlights();
          lastSelectedVerdictIdx = verdictIdx;
          SoundEffects.playTempleBell();
          if (navigator.vibrate) {
            try { navigator.vibrate([40, 25, 70]); } catch (e) {}
          }

          cell.classList.add('shalaka-selected');
          const companionCells = Array.from(gridEl.querySelectorAll(`.shalaka-cell[data-verdict="${verdictIdx}"]`));
          companionCells.forEach((mate, idx) => {
            if (mate !== cell) {
              const t = setTimeout(() => {
                mate.classList.add('shalaka-highlighted');
              }, (idx + 1) * 45);
              activeHighlightTimers.push(t);
            }
          });

          const data = RAM_SHALAKA_CHAUPAIS[verdictIdx];
          if (statusBadge) {
            statusBadge.textContent = data.badge;
            statusBadge.className = `px-3 py-1 rounded-full border text-xs font-extrabold tracking-wide ${data.badgeClass}`;
          }
          if (wishEcho) wishEcho.textContent = `Wish: ${selectedWish}`;
          if (sanskritEl) sanskritEl.textContent = getChaupaiDisplay(data);
          if (translitEl) translitEl.textContent = data.translit;
          if (meaningEl) meaningEl.textContent = data.meaning;
          if (remedyEl) remedyEl.textContent = data.remedy;

          const carryQuery = `My Ram Shalaka verdict for "${selectedWish}" gave the Chaupai: "${data.chaupai}" (${data.badge}). What planetary blockage is active and what exact remedy should I follow?`;
          localStorage.setItem('hs_last_prashna_wish', selectedWish);
          localStorage.setItem('hs_last_prashna_mantra', data.mantra21);
          localStorage.setItem('hs_last_prashna_wish_text', carryQuery);

          if (askPanditLink) {
            askPanditLink.href = `kundali-remedy.html?wish=${encodeURIComponent(carryQuery)}#ai-pandit-section`;
          }
          if (whatsappShare) {
            const shareText = encodeURIComponent(
              `🙏 *Sri Ram Shalaka Prashnavali Verdict — Sanatana360*\n\n` +
              `✨ My Wish: ${selectedWish}\n` +
              `📜 Chaupai: ${data.chaupai}\n` +
              `🌟 Result: ${data.badge}\n\n` +
              `Ask your own silent wish for free right now:\nhttps://www.sanatana360.com/#ram-shalaka-sanctum`
            );
            whatsappShare.href = `https://api.whatsapp.com/send?text=${shareText}`;
          }

          if (verdictCard) {
            verdictCard.classList.remove('hidden');
            setTimeout(() => {
              verdictCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 120);
          }
        });

        gridEl.appendChild(cell);
      }
    }

    if (unlock21Btn) {
      unlock21Btn.addEventListener('click', () => {
        this.openPaymentModal('kundali_21');
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        lastSelectedVerdictIdx = null;
        clearHighlights();
        SoundEffects.playClick();
        if (verdictCard) verdictCard.classList.add('hidden');
      });
    }

    // ── 🌟 EMBEDDED ₹39 SERVICE: 2027 JANAM KUNDALI + SANKALPA + 7-DAY OTT COMBO ──
    const k39Form = document.getElementById('kundali-39-form');
    if (k39Form) {
      const RASHI_2027_MAP = {
        Mesha: { lord: 'Mangala (Mars)', planetAlert: 'Shani Sade Sati Phase / Karya Siddhi Shift', mantra: 'Om Angarakaya Namah (27x Tuesday)' },
        Vrishabha: { lord: 'Shukra (Venus)', planetAlert: 'Guru 2nd-House Wealth Alignment', mantra: 'Om Shum Shukraya Namah (21x Friday)' },
        Mithuna: { lord: 'Budha (Mercury)', planetAlert: 'Buddha-Guru Communication & Promotion Yoga', mantra: 'Om Bum Budhaya Namah (21x Wednesday)' },
        Karka: { lord: 'Chandra (Moon)', planetAlert: 'Ashtama Shani Exit Relief & Family Peace', mantra: 'Om Som Somaya Namah (27x Monday)' },
        Simha: { lord: 'Surya (Sun)', planetAlert: 'Ketu/Shani Karmic Test — Clarity Shield Advisable', mantra: 'Om Hram Hrim Hraum Sah Suryaya Namah (11x Sunrise)' },
        Kanya: { lord: 'Budha (Mercury)', planetAlert: 'Rahu-Ketu Axis Career Transition', mantra: 'Om Namo Bhagavate Vasudevaya (21x Daily)' },
        Tula: { lord: 'Shukra (Venus)', planetAlert: '9th Bhagya Stambha Fortune Opening', mantra: 'Om Shrim Mahalakshmyai Namah (21x Friday)' },
        Vrishchika: { lord: 'Mangala (Mars)', planetAlert: 'Dhaiya Calmness + Nazar Suraksha Alert', mantra: 'Om Ham Hanumate Namah (11x Tuesday/Sat)' },
        Dhanu: { lord: 'Brihaspati (Jupiter)', planetAlert: 'Shani Dhaiya Discipline & Property Growth', mantra: 'Om Brim Brihaspataye Namah (21x Thursday)' },
        Makara: { lord: 'Shani (Saturn)', planetAlert: 'Post-Sade-Sati Golden Stabilizing Window', mantra: 'Om Sham Shanaischaraya Namah (11x Evening)' },
        Kumbha: { lord: 'Shani (Saturn)', planetAlert: 'Final Peak Transit -> Victory After Remedy', mantra: 'Om Trayambakam Yajamahe (21x Daily)' },
        Meena: { lord: 'Brihaspati (Jupiter)', planetAlert: 'Sade Sati Mind Focus & Relationship Harmony', mantra: 'Om Sri Ram Jaya Ram Jaya Jaya Ram (108x)' }
      };

      const k39Preview = document.getElementById('kundali-39-preview-box');
      const k39Headline = document.getElementById('k39-preview-headline');
      const k39Summary = document.getElementById('k39-preview-summary');
      const k39Mantra = document.getElementById('k39-preview-mantra');
      const k39UnlockBtn = document.getElementById('kundali-39-unlock-btn');

      k39Form.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameVal = (document.getElementById('k39-name')?.value || 'Devotee').trim() || 'Devotee';
        const rashiVal = document.getElementById('k39-rashi')?.value || 'Mesha';
        const focusVal = document.getElementById('k39-focus')?.value || 'Career, Business & Debt Clearance';
        const dobVal = document.getElementById('k39-dob')?.value || 'Specified';

        const rData = RASHI_2027_MAP[rashiVal] || RASHI_2027_MAP.Mesha;
        localStorage.setItem('hs_kundali39_meta', `${nameVal} | ${rashiVal} | ${focusVal}`);
        if (nameVal !== 'Devotee') localStorage.setItem('hs_user_name', nameVal);

        if (k39Headline) k39Headline.textContent = `${nameVal} (${rashiVal} Rashi • Lord: ${rData.lord})`;
        if (k39Summary) k39Summary.textContent = `2027 Transit Alert: ${rData.planetAlert}. Focused Remedy Mapped for: ${focusVal} (DOB: ${dobVal}).`;
        if (k39Mantra) k39Mantra.textContent = rData.mantra;

        SoundEffects.playTempleBell();
        if (k39Preview) {
          k39Preview.classList.remove('hidden');
          k39Preview.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });

      if (k39UnlockBtn) {
        k39UnlockBtn.addEventListener('click', () => {
          this.openPaymentModal('kundali_39');
        });
      }
    }

    // ── 🪔 VIRTUAL AKHAND DIYA & TEMPLE BELL ENGINE ──
    const countNodes = document.querySelectorAll('.diya-live-count-sync');
    const bellTrigger = document.getElementById('temple-bell-trigger');
    const bellSvg = document.getElementById('brass-temple-bell-svg');
    const flameGroup = document.getElementById('diya-flame-group');
    const haloEl = document.getElementById('diya-ambient-halo');
    const diyaStatusMsg = document.getElementById('diya-status-message');
    const lightBtn = document.getElementById('light-diya-bell-btn');
    const lightBtnLabel = document.getElementById('light-diya-btn-label');
    const actionsBox = document.getElementById('diya-blessing-actions');
    const diyaWhatsapp = document.getElementById('diya-whatsapp-share');
    const sankalpaBtns = document.querySelectorAll('.diya-sankalpa-btn');

    let selectedSankalpa = 'Peace & Protection for My Family';
    let currentDiyaCount = parseInt(localStorage.getItem('hs_cached_diya_count') || '14890', 10) || 14890;

    const renderDiyaCount = (val) => {
      currentDiyaCount = val;
      localStorage.setItem('hs_cached_diya_count', String(val));
      const formatted = val.toLocaleString('en-IN');
      countNodes.forEach(node => { node.textContent = formatted; });
    };

    renderDiyaCount(currentDiyaCount);

    // Fetch live persistent Diya count from backend
    fetch('/api/diya-count')
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        if (d && typeof d.count === 'number' && d.count > 0) {
          renderDiyaCount(Math.max(d.count, currentDiyaCount));
        }
      })
      .catch(() => {});

    const ringBellVisualAndAudio = () => {
      SoundEffects.playTempleBell();
      if (navigator.vibrate) {
        try { navigator.vibrate([45, 30, 90]); } catch (e) {}
      }
      if (bellSvg) {
        bellSvg.classList.remove('bell-ringing');
        void bellSvg.offsetWidth; // trigger reflow for replay
        bellSvg.classList.add('bell-ringing');
      }
    };

    const setDiyaLitState = (animateJustNow = false) => {
      if (flameGroup) {
        flameGroup.classList.remove('opacity-20');
        flameGroup.classList.add('opacity-100', 'diya-flame-active');
      }
      if (haloEl) {
        haloEl.className = 'absolute w-48 h-48 rounded-full bg-orange-500/30 blur-2xl transition-all duration-700 pointer-events-none diya-halo-active';
      }
      if (diyaStatusMsg) {
        diyaStatusMsg.innerHTML = `<span class="text-amber-300 font-bold">🪔 Akhand Diya Lit!</span> <span class="text-white/85">May Lord Rama &amp; Maha Lakshmi bless "${selectedSankalpa}".</span>`;
      }
      if (lightBtnLabel) {
        lightBtnLabel.textContent = 'Ring Temple Bell Again 🔔';
      }
      if (diyaWhatsapp) {
        const msg = encodeURIComponent(
          `🪔 *Sacred Akhand Diya Lit For Our Family!*\n\n` +
          `I just rang the temple bell and lit a sacred diya on Sanatana360 with the prayer: *"${selectedSankalpa}"*.\n\n` +
          `Tap to light your free family Diya & ask a wish in Sri Ram Shalaka:\nhttps://www.sanatana360.com/#ram-shalaka-sanctum`
        );
        diyaWhatsapp.href = `https://api.whatsapp.com/send?text=${msg}`;
      }
      if (actionsBox) actionsBox.classList.remove('hidden');
      if (animateJustNow) {
        this.showToast('🪔 Temple Bell Sounded & Akhand Diya Lit for Your Family!');
      }
    };

    const todayKey = new Date().toISOString().slice(0, 10);
    if (localStorage.getItem('hs_diya_lit_date') === todayKey) {
      setDiyaLitState(false);
    }

    sankalpaBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        selectedSankalpa = btn.getAttribute('data-sankalpa') || 'Peace & Protection for My Family';
        SoundEffects.playClick();
        sankalpaBtns.forEach(b => {
          b.className = 'diya-sankalpa-btn px-2.5 py-1 rounded-full bg-white/5 border border-white/15 text-white/75 hover:text-white cursor-pointer';
        });
        btn.className = 'diya-sankalpa-btn active px-2.5 py-1 rounded-full bg-orange-500/25 border border-orange-400 text-orange-200 font-bold cursor-pointer';
        if (localStorage.getItem('hs_diya_lit_date') === todayKey) {
          setDiyaLitState(false);
        }
      });
    });

    if (bellTrigger) {
      bellTrigger.addEventListener('click', () => {
        ringBellVisualAndAudio();
      });
    }

    if (lightBtn) {
      lightBtn.addEventListener('click', () => {
        ringBellVisualAndAudio();
        const alreadyLitToday = localStorage.getItem('hs_diya_lit_date') === todayKey;
        if (!alreadyLitToday) {
          localStorage.setItem('hs_diya_lit_date', todayKey);
          renderDiyaCount(currentDiyaCount + 1);
          fetch('/api/diya-light', { method: 'POST' })
            .then(r => r.ok ? r.json() : null)
            .then(d => {
              if (d && typeof d.count === 'number') {
                renderDiyaCount(d.count);
              }
            })
            .catch(() => {});
        }
        setDiyaLitState(true);
      });
    }
  }

}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new AppController();
  });
} else {
  new AppController();
}

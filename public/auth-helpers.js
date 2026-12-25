    window.selectedRegAvatar = '📜';

    // ── ⚖️ GLOBAL LEGAL MODAL OPENER HELPER ──
    window.openLegalTab = function(tabName) {
      try {
        var modal = document.getElementById('legal-modal');
        if (!modal) {
          window.location.href = tabName === 'privacy' ? '/privacy-policy.html' : (tabName === 'refund' ? '/refund-policy.html' : '/terms-conditions.html');
          return;
        }
        if (window.showLegalTab) {
          window.showLegalTab(tabName);
        }
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        modal.style.display = 'flex';
        document.body.classList.add('modal-open');
      } catch(e) {
        console.warn('Error opening legal modal:', e);
      }
    };
      

    // ── 👁️ PASSWORD VISIBILITY TOGGLE ENGINE ──
    window.togglePasswordVisibility = function(inputId, btnEl) {
      try {
        var input = typeof inputId === 'string' ? document.getElementById(inputId) : inputId;
        if (!input) return;
        
        var isPwd = input.type === 'password';
        input.type = isPwd ? 'text' : 'password';

        if (btnEl) {
          var eyeOpen = btnEl.querySelector('.eye-open-icon');
          var eyeClosed = btnEl.querySelector('.eye-closed-icon');
          if (eyeOpen && eyeClosed) {
            if (isPwd) {
              eyeOpen.classList.add('hidden');
              eyeClosed.classList.remove('hidden');
              btnEl.classList.add('text-gold');
              btnEl.classList.remove('text-white/50');
            } else {
              eyeOpen.classList.remove('hidden');
              eyeClosed.classList.add('hidden');
              btnEl.classList.remove('text-gold');
              btnEl.classList.add('text-white/50');
            }
          }
        }
      } catch(e) {
        console.warn('Error toggling password visibility:', e);
      }
    };


    // ── 🛡️ BULLETPROOF GLOBAL MODAL CLOSING SUITE (Immediate 0ms Unblockable Execution) ──
    window.closeAllModals = function() {
      try {
        var modalSelectors = [
          '.modal-overlay',
          '#quick-preview-modal',
          '#media-modal',
          '#daily-gurukula-modal',
          '#payment-modal',
          '#legal-modal',
          '#profile-modal',
          '#netflix-auth-modal',
          '#trial-expiry-subscribe-modal',
          '#logout-confirm-modal',
          '#user-account-modal',
          '#ask-rishi-modal',
          '#archetype-modal',
          '#vedic-math-modal',
          '#viral-referral-modal',
          '#virtual-darshana-modal',
          '#gita-compass-modal',
          '#dosha-analyzer-modal',
          '#raga-therapy-modal',
          '#mudra-studio-modal',
          '#granth-reader-modal'
        ];
        var allModals = document.querySelectorAll(modalSelectors.join(', '));
        allModals.forEach(function(m) {
          if (m) {
            m.classList.add('hidden');
            m.classList.remove('flex');
            m.style.display = 'none';
            m.style.pointerEvents = 'none';
            m.style.visibility = 'hidden';
          }
        });

        // Clear active media viewport to stop video/audio playback immediately
        var mediaBody = document.getElementById('media-modal-body');
        if (mediaBody) mediaBody.innerHTML = '';

        // Stop Darshana audio if playing
        if (window.appInstance && window.appInstance.darshanaAudio) {
          try {
            window.appInstance.darshanaAudio.pause();
            window.appInstance.darshanaAudio = null;
          } catch(e) {}
        }

        // Restore body scrolling immediately
        document.body.style.overflow = '';
      } catch(err) {
        console.warn('Error in window.closeAllModals:', err);
      }
    };

    window.openQuickPreviewModal = function(itemOrId) {
      try {
        if (window.appInstance && typeof window.appInstance.openQuickPreviewModal === 'function') {
          window.appInstance.openQuickPreviewModal(itemOrId);
          return;
        }
        var all = (window.COURSES_DATA && window.COURSES_DATA.content) || (window.heritageData && window.heritageData.content) || [];
        var item = typeof itemOrId === 'object' ? itemOrId : all.find(function(x) { return x && String(x.id) === String(itemOrId); });
        var m = document.getElementById('quick-preview-modal');
        var b = document.getElementById('quick-preview-modal-body');
        if (m) {
          if (item && b) {
            b.innerHTML = '<div class="p-6 text-white text-center space-y-4"><div class="w-full h-48 rounded-2xl overflow-hidden bg-black mb-3"><img src="' + (item.imageUrl || '/images/hampi.jpg') + '" class="w-full h-full object-cover"></div><h2 class="text-2xl font-bold font-serif text-gold">' + (item.title || 'Course Details') + '</h2><p class="text-xs text-white/70 max-w-lg mx-auto leading-relaxed">' + (item.description || item.tagline || '') + '</p><div class="pt-2 flex items-center justify-center gap-3"><button onclick="window.playContent(\'' + item.id + '\')" class="px-6 py-3 rounded-full bg-gradient-to-r from-gold via-amber-400 to-amber-500 text-black font-extrabold text-xs uppercase tracking-wider shadow-lg hover:scale-105 cursor-pointer">▶ Start Watching</button></div></div>';
          }
          m.classList.remove('hidden');
          m.classList.add('flex');
          m.style.display = 'flex';
          m.style.pointerEvents = 'auto';
          m.style.visibility = 'visible';
          document.body.style.overflow = 'hidden';
        }
      } catch(e) { console.warn('Error opening quick preview modal:', e); }
    };

    window.openPaymentModal = function(plan) {
      try {
        if (window.appInstance && typeof window.appInstance.openPaymentModal === 'function') {
          window.appInstance.openPaymentModal(plan || 'trial');
          return;
        }
        var m = document.getElementById('payment-modal');
        if (m) {
          m.classList.remove('hidden');
          m.classList.add('flex');
          m.style.display = 'flex';
          m.style.pointerEvents = 'auto';
          m.style.visibility = 'visible';
          document.body.style.overflow = 'hidden';
        }
      } catch(e) { console.warn('openPaymentModal error:', e); }
    };

    window.playContent = function(itemOrId, isAudio) {
      try {
        if (window.appInstance && typeof window.appInstance.playContent === 'function') {
          window.appInstance.playContent(itemOrId, isAudio);
          return;
        }
        var all = (window.COURSES_DATA && window.COURSES_DATA.content) || (window.heritageData && window.heritageData.content) || [];
        var item = typeof itemOrId === 'object' ? itemOrId : all.find(function(x) { return x && String(x.id) === String(itemOrId); });
        var m = document.getElementById('media-modal');
        var t = document.getElementById('media-modal-title');
        var b = document.getElementById('media-modal-body');
        if (m && item) {
          if (t) t.innerHTML = '<h2 class="text-base font-bold text-white font-serif">' + item.title + '</h2>';
          if (b) {
            var vUrl = item.videoUrl || 'https://www.youtube.com/embed/59YYd1rkZRQ';
            b.innerHTML = '<div class="p-4"><div class="relative w-full aspect-video rounded-2xl overflow-hidden bg-black shadow-2xl"><iframe src="' + vUrl + '?autoplay=1&enablejsapi=1&rel=0" class="w-full h-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div></div>';
          }
          m.classList.remove('hidden');
          m.classList.add('flex');
          m.style.display = 'flex';
          m.style.pointerEvents = 'auto';
          m.style.visibility = 'visible';
          document.body.style.overflow = 'hidden';
        }
      } catch(e) { console.warn('Error playing content:', e); }
    };

    window.closeQuickPreviewModal = function() {
      try {
        var m = document.getElementById('quick-preview-modal');
        if (m) {
          m.classList.add('hidden');
          m.classList.remove('flex');
          m.style.display = 'none';
          m.style.pointerEvents = 'none';
          m.style.visibility = 'hidden';
        }
        document.body.style.overflow = '';
      } catch(e) { console.warn('Error closing quick preview modal:', e); }
    };

    window.closeMediaModal = function() {
      try {
        var m = document.getElementById('media-modal');
        if (m) {
          m.classList.add('hidden');
          m.classList.remove('flex');
          m.style.display = 'none';
          m.style.pointerEvents = 'none';
          m.style.visibility = 'hidden';
        }
        var b = document.getElementById('media-modal-body');
        if (b) b.innerHTML = '';
        document.body.style.overflow = '';
      } catch(e) { console.warn('Error closing media modal:', e); }
    };

    // Universal backdrop click listener for all modal overlays
    document.addEventListener('click', function(e) {
      if (e.target && e.target.classList && e.target.classList.contains('modal-overlay')) {
        if (e.target.id === 'quick-preview-modal') {
          window.closeQuickPreviewModal();
        } else if (e.target.id === 'media-modal') {
          window.closeMediaModal();
        } else if (e.target.id === 'granth-reader-modal') {
          window.closeGranthReader();
        } else if (e.target.id === 'payment-modal') {
          if (window.closePaymentModal) window.closePaymentModal();
          else window.closeAllModals();
        } else {
          window.closeAllModals();
        }
      }
    });

    window.closeDailyGurukulaModal = function() {
      try {
        var m = document.getElementById('daily-gurukula-modal');
        if (m) {
          m.classList.add('hidden');
          m.classList.remove('flex');
          m.style.display = 'none';
        }
      } catch(e) { console.warn('Error closing daily gurukula modal:', e); }
    };

    window.closePaymentModal = function() {
      try {
        var m = document.getElementById('payment-modal');
        if (m) {
          m.classList.add('hidden');
          m.classList.remove('flex');
          m.style.display = 'none';
        }
      } catch(e) { console.warn('Error closing payment modal:', e); }
    };

    window.closeLegalModal = function() {
      try {
        var m = document.getElementById('legal-modal');
        if (m) {
          m.classList.add('hidden');
          m.classList.remove('flex');
          m.style.display = 'none';
        }
      } catch(e) { console.warn('Error closing legal modal:', e); }
    };

    window.closeAccountModal = function() {
      try {
        var m = document.getElementById('user-account-modal');
        if (m) {
          m.classList.add('hidden');
          m.classList.remove('flex');
          m.style.display = 'none';
        }
      } catch(e) { console.warn('Error closing account modal:', e); }
    };

    window.closeProfileModal = function() {
      try {
        var m = document.getElementById('profile-modal');
        if (m) {
          m.classList.add('hidden');
          m.classList.remove('flex');
          m.style.display = 'none';
        }
      } catch(e) { console.warn('Error closing profile modal:', e); }
    };

    window.closeLogoutModal = function() {
      try {
        var m = document.getElementById('logout-confirm-modal');
        if (m) {
          m.classList.add('hidden');
          m.classList.remove('flex');
          m.style.display = 'none';
        }
      } catch(e) { console.warn('Error closing logout modal:', e); }
    };

    window.closeTrialModal = function() {
      try {
        var m = document.getElementById('trial-expiry-subscribe-modal');
        if (m) {
          m.classList.add('hidden');
          m.classList.remove('flex');
          m.style.display = 'none';
        }
      } catch(e) { console.warn('Error closing trial modal:', e); }
    };

    window.closeDarshanaModal = function() {
      try {
        var m = document.getElementById('virtual-darshana-modal');
        if (m) {
          m.classList.add('hidden');
          m.classList.remove('flex');
          m.style.display = 'none';
        }
        if (window.appInstance && window.appInstance.darshanaAudio) {
          try {
            window.appInstance.darshanaAudio.pause();
            window.appInstance.darshanaAudio = null;
          } catch(e) {}
        }
      } catch(e) { console.warn('Error closing darshana modal:', e); }
    };

    window.closeGitaModal = function() {
      try {
        var m = document.getElementById('gita-compass-modal');
        if (m) { m.classList.add('hidden'); m.classList.remove('flex'); m.style.display = 'none'; }
      } catch(e) {}
    };

    window.closeDoshaModal = function() {
      try {
        var m = document.getElementById('dosha-analyzer-modal');
        if (m) { m.classList.add('hidden'); m.classList.remove('flex'); m.style.display = 'none'; }
      } catch(e) {}
    };

    window.closeRagaModal = function() {
      try {
        var m = document.getElementById('raga-therapy-modal');
        if (m) { m.classList.add('hidden'); m.classList.remove('flex'); m.style.display = 'none'; }
      } catch(e) {}
    };

    window.closeMudraModal = function() {
      try {
        var m = document.getElementById('mudra-studio-modal');
        if (m) { m.classList.add('hidden'); m.classList.remove('flex'); m.style.display = 'none'; }
      } catch(e) {}
    };

    window.closeVedicMathModal = function() {
      try {
        var m = document.getElementById('vedic-math-modal');
        if (m) { m.classList.add('hidden'); m.classList.remove('flex'); m.style.display = 'none'; }
      } catch(e) {}
    };

    window.closeRishiModal = function() {
      try {
        var m = document.getElementById('ask-rishi-modal');
        if (m) { m.classList.add('hidden'); m.classList.remove('flex'); m.style.display = 'none'; }
      } catch(e) {}
    };

    window.closeArchetypeModal = function() {
      try {
        var m = document.getElementById('archetype-modal');
        if (m) { m.classList.add('hidden'); m.classList.remove('flex'); m.style.display = 'none'; }
      } catch(e) {}
    };

    
    // ════════════════════════════════════════════════════════════════
    // ── 🎁 VIRAL REFERRAL & MULTI-CHANNEL SHARE ENGINE ──
    // ════════════════════════════════════════════════════��═══════════
    
    // ── 🌟 ROBUST UNIVERSAL MODAL & GURUKULA OPENERS ──
    
    // ── 🌟 COMPACT FLOATING WIDGET DISMISS & HIDE LOGIC ──
    window.hideReferFloating = function() {
      try {
        var el = document.getElementById('floating-share-wrapper');
        if (el) {
          el.style.transition = 'all 0.3s ease';
          el.style.opacity = '0';
          el.style.transform = 'scale(0.8) translateY(10px)';
          setTimeout(function() { el.style.display = 'none'; }, 300);
        }
        sessionStorage.setItem('hs_hide_refer_floating', '1');
      } catch(e) {}
    };

    window.hideWhatsAppFloating = function() {
      try {
        var el = document.getElementById('floating-whatsapp-wrapper');
        if (el) {
          el.style.transition = 'all 0.3s ease';
          el.style.opacity = '0';
          el.style.transform = 'scale(0.8) translateY(10px)';
          setTimeout(function() { el.style.display = 'none'; }, 300);
        }
        sessionStorage.setItem('hs_hide_whatsapp_floating', '1');
      } catch(e) {}
    };

    // Auto-check on load if user dismissed in current session
    (function checkFloatingState() {
      if (typeof window !== 'undefined') {
        window.addEventListener('DOMContentLoaded', function() {
          if (sessionStorage.getItem('hs_hide_refer_floating') === '1') {
            var r = document.getElementById('floating-share-wrapper');
            if (r) r.style.display = 'none';
          }
          if (sessionStorage.getItem('hs_hide_whatsapp_floating') === '1') {
            var w = document.getElementById('floating-whatsapp-wrapper');
            if (w) w.style.display = 'none';
          }
        });
      }
    })();

    window.openDailyGurukulaModal = function() {
      try {
        if (window.appInstance && typeof window.appInstance.openDailyGurukulaModal === 'function') {
          window.appInstance.openDailyGurukulaModal();
          return;
        }
        var m = document.getElementById('daily-gurukula-modal');
        if (m) {
          m.classList.remove('hidden');
          m.classList.add('flex');
          m.style.display = 'flex';
          if (window.appInstance && typeof window.appInstance.renderGurukulaStep === 'function') {
            window.appInstance.renderGurukulaStep(1);
          }
        }
      } catch(e) { console.warn('Error opening daily gurukula modal:', e); }
    };

    window.openKidsGurukula = window.openKidsModeModal = function() {
      try {
        var lib = document.getElementById('library');
        if (lib) {
          lib.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        var kidsPill = document.querySelector('.ott-filter-pill[data-category="kids"]');
        if (kidsPill) {
          kidsPill.click();
        } else {
          var kidsPersona = document.querySelector('.persona-tab-btn[data-persona="Kids"]');
          if (kidsPersona) kidsPersona.click();
        }
        if (typeof window.showAuthToast === 'function') {
          window.showAuthToast('🧒 Kids Gurukula Activated', 'Enjoy animated Panchatantra, moral sagas & Vedic math speed drills!');
        }
      } catch(e) { console.warn('Error activating kids gurukula:', e); }
    };

    window.openRishiModal = function() {
      try {
        if (window.appInstance && typeof window.appInstance.openRishiModal === 'function') {
          window.appInstance.openRishiModal();
          return;
        }
        var m = document.getElementById('ask-rishi-modal');
        if (m) {
          m.classList.remove('hidden');
          m.classList.add('flex');
          m.style.display = 'flex';
        }
      } catch(e) { console.warn('Error opening rishi modal:', e); }
    };

    window.openMudraModal = function() {
      try {
        if (window.appInstance && typeof window.appInstance.openMudraModal === 'function') {
          window.appInstance.openMudraModal();
          return;
        }
        var m = document.getElementById('mudra-studio-modal');
        if (m) {
          m.classList.remove('hidden');
          m.classList.add('flex');
          m.style.display = 'flex';
        }
      } catch(e) { console.warn('Error opening mudra modal:', e); }
    };

    window.openGitaModal = function() {
      try {
        if (window.appInstance && typeof window.appInstance.openGitaModal === 'function') {
          window.appInstance.openGitaModal();
          return;
        }
        var m = document.getElementById('gita-compass-modal');
        if (m) {
          m.classList.remove('hidden');
          m.classList.add('flex');
          m.style.display = 'flex';
        }
      } catch(e) { console.warn('Error opening gita modal:', e); }
    };

    window.openDoshaModal = function() {
      try {
        if (window.appInstance && typeof window.appInstance.openDoshaModal === 'function') {
          window.appInstance.openDoshaModal();
          return;
        }
        var m = document.getElementById('dosha-analyzer-modal');
        if (m) {
          m.classList.remove('hidden');
          m.classList.add('flex');
          m.style.display = 'flex';
        }
      } catch(e) { console.warn('Error opening dosha modal:', e); }
    };

    window.openRagaModal = function() {
      try {
        if (window.appInstance && typeof window.appInstance.openRagaModal === 'function') {
          window.appInstance.openRagaModal();
          return;
        }
        var m = document.getElementById('raga-therapy-modal');
        if (m) {
          m.classList.remove('hidden');
          m.classList.add('flex');
          m.style.display = 'flex';
        }
      } catch(e) { console.warn('Error opening raga modal:', e); }
    };

    window.openArchetypeModal = function() {
      try {
        if (window.appInstance && typeof window.appInstance.openArchetypeModal === 'function') {
          window.appInstance.openArchetypeModal();
          return;
        }
        var m = document.getElementById('archetype-modal');
        if (m) {
          m.classList.remove('hidden');
          m.classList.add('flex');
          m.style.display = 'flex';
        }
      } catch(e) { console.warn('Error opening archetype modal:', e); }
    };

    window.openVedicMathModal = function() {
      try {
        if (window.appInstance && typeof window.appInstance.openVedicMathModal === 'function') {
          window.appInstance.openVedicMathModal();
          return;
        }
        var m = document.getElementById('vedic-math-modal');
        if (m) {
          m.classList.remove('hidden');
          m.classList.add('flex');
          m.style.display = 'flex';
        }
      } catch(e) { console.warn('Error opening vedic math modal:', e); }
    };

    window.SHARE_TEMPLATES = [
      {
        id: 'general',
        title: '🕉️ All Heritage OTT',
        badge: 'Popular',
        text: "🕉️ Discover Sanatana360 - India's 1st Sacred Heritage Knowledge OTT Platform! Watch 200+ ancient sagas, 40+ 24/7 Live Temples & Vedic Gurukula. Start your 3-Day Free VIP Access today: https://www.sanatana360.com/?ref=GURUKULA50"
      },
      {
        id: 'kids',
        title: '🧒 Kids Gurukula',
        badge: 'Family',
        text: "✨ Teach your children Vedic wisdom, Panchatantra animated sagas, Vedic math & ancient science on Sanatana360 Kids Gurukula! Explore free today: https://www.sanatana360.com/?ref=GURUKULA50"
      },
      {
        id: 'temples',
        title: '🛕 24/7 Live Temples',
        badge: 'Spiritual',
        text: "🪔 Experience 40+ Sacred Temple Darshanas live 24/7 (Kashi Vishwanath, Kedarnath, Tirupati Balaji, Udupi Krishna & more) on Sanatana360: https://www.sanatana360.com/?ref=GURUKULA50"
      },
      {
        id: 'granthalaya',
        title: '📖 Granthalaya Epics',
        badge: 'Books',
        text: "📖 Read 26 illustrated Indian epics, Ramayana, Mahabharata, Upanishads & Vedic audiobooks on Sanatana360: https://www.sanatana360.com/?ref=GURUKULA50"
      },
      {
        id: 'parents',
        title: '💝 Parents & Seniors',
        badge: 'Elders',
        text: "🙏 Namaste! Watch 40+ Live Temples (Kashi, Tirupati, Shirdi, Ayodhya), Morning Suprabhatam, 108 Japa Mala & 432Hz Bhajans ad-free on Sanatana360: https://www.sanatana360.com/?ref=GURUKULA50"
      }
    ];

    window.currentShareIndex = 0;

    window.getPersonalReferralCode = function() {
      try {
        var raw = (localStorage.getItem('hs_user_name') || '').trim();
        if (raw && raw !== 'Guest' && raw !== 'Scholar' && raw !== 'Guest Explorer') {
          var clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
          if (clean.length >= 3) return clean + '50';
        }
      } catch(e) {}
      return 'GURUKULA50';
    };

    window.updateReferralProgressUI = function() {
      try {
        var code = window.getPersonalReferralCode();
        var link = 'https://www.sanatana360.com/?ref=' + encodeURIComponent(code);
        var linkInput = document.getElementById('referral-link-input');
        var codeBadge = document.getElementById('referral-code-badge');
        if (linkInput) linkInput.value = link;
        if (codeBadge) codeBadge.textContent = code + ' (₹50 OFF Annual)';

        var shares = parseInt(localStorage.getItem('hs_referral_shares') || '0', 10) || 0;
        var capped = Math.min(shares, 3);
        var pct = Math.round((capped / 3) * 100);
        var countEl = document.getElementById('referral-progress-count');
        var barEl = document.getElementById('referral-progress-bar');
        var statusEl = document.getElementById('referral-reward-status');

        if (countEl) countEl.textContent = capped + ' / 3 Shared';
        if (barEl) barEl.style.width = pct + '%';
        if (statusEl) {
          if (capped >= 3) {
            statusEl.textContent = '🎉 Bonus Unlocked! Extra 3-Day VIP Trial & ₹50 Annual Coupon Active';
            statusEl.className = 'text-[11px] font-bold text-emerald-300';
          } else {
            statusEl.textContent = 'Share with ' + (3 - capped) + ' more friend' + (3 - capped === 1 ? '' : 's') + ' or family group to unlock bonus VIP days!';
            statusEl.className = 'text-[11px] text-amber-200/85';
          }
        }
      } catch(e) {}
    };

    window.logReferralShare = function() {
      try {
        var shares = parseInt(localStorage.getItem('hs_referral_shares') || '0', 10) || 0;
        var next = Math.min(shares + 1, 99);
        localStorage.setItem('hs_referral_shares', String(next));
        window.updateReferralProgressUI();
        if (next === 3 && typeof window.showAuthToast === 'function') {
          window.showAuthToast('3/3 Family Shares Completed! Bonus VIP perk & ₹50 Annual Coupon unlocked.', 'Referral Milestone 🎉', '🎁');
        }
      } catch(e) {}
    };

    window.openReferralModal = function() {
      try {
        var m = document.getElementById('viral-referral-modal');
        if (m) {
          m.classList.remove('hidden');
          m.classList.add('flex');
          m.style.display = 'flex';
          window.updateReferralProgressUI();
          window.selectShareTemplate(window.currentShareIndex || 0);
        }
      } catch(e) {
        console.warn('Error opening referral modal:', e);
      }
    };

    window.closeReferralModal = function() {
      try {
        var m = document.getElementById('viral-referral-modal');
        if (m) {
          m.classList.add('hidden');
          m.classList.remove('flex');
          m.style.display = 'none';
        }
      } catch(e) {
        console.warn('Error closing referral modal:', e);
      }
    };

    window.selectShareTemplate = function(index, btnEl) {
      try {
        window.currentShareIndex = index;
        var tpl = window.SHARE_TEMPLATES[index] || window.SHARE_TEMPLATES[0];
        var code = window.getPersonalReferralCode();
        var txtArea = document.getElementById('share-message-preview');
        if (txtArea) txtArea.value = tpl.text.replace(/GURUKULA50/g, code);

        var allPills = document.querySelectorAll('.share-template-pill');
        allPills.forEach(function(p, i) {
          if (i === index) {
            p.className = 'share-template-pill p-2 rounded-xl bg-gold text-black border border-gold text-xs font-bold text-left transition-all flex items-center justify-between cursor-pointer shadow-sm';
          } else {
            p.className = 'share-template-pill p-2 rounded-xl bg-[#141826] text-white/80 border border-white/10 hover:border-gold text-xs font-bold text-left transition-all flex items-center justify-between cursor-pointer';
          }
        });
      } catch(e) {
        console.warn('Error selecting share template:', e);
      }
    };

    window.getShareMessage = function() {
      var txtArea = document.getElementById('share-message-preview');
      if (txtArea && txtArea.value) return txtArea.value;
      var tpl = window.SHARE_TEMPLATES[window.currentShareIndex] || window.SHARE_TEMPLATES[0];
      return tpl.text;
    };

    window.shareTo = function(platform) {
      try {
        var msg = window.getShareMessage();
        var code = window.getPersonalReferralCode();
        var url = 'https://www.sanatana360.com/?ref=' + encodeURIComponent(code);
        var encodedMsg = encodeURIComponent(msg);
        var encodedUrl = encodeURIComponent(url);
        window.logReferralShare();

        if (platform === 'whatsapp') {
          window.open('https://api.whatsapp.com/send?text=' + encodedMsg, '_blank');
        } else if (platform === 'telegram') {
          window.open('https://t.me/share/url?url=' + encodedUrl + '&text=' + encodedMsg, '_blank');
        } else if (platform === 'email') {
          window.open('mailto:?subject=' + encodeURIComponent('Experience Sanatana360 - India\'s Heritage OTT') + '&body=' + encodedMsg, '_blank');
        } else if (platform === 'facebook') {
          window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodedUrl + '&quote=' + encodedMsg, '_blank');
        } else if (platform === 'twitter' || platform === 'x') {
          window.open('https://twitter.com/intent/tweet?text=' + encodedMsg, '_blank');
        } else if (platform === 'native') {
          if (navigator.share) {
            navigator.share({
              title: 'Sanatana360 | Indian Heritage Knowledge OTT',
              text: msg,
              url: url
            }).catch(function() {});
          } else {
            window.copyShareText(msg, 'Message copied! Paste it into your preferred app.');
          }
        } else if (platform === 'instagram') {
          window.copyShareText(msg, '📸 Caption copied! Paste it into your Instagram Story, Bio or DM.');
        } else if (platform === 'copy') {
          window.copyShareText(msg, '📋 Share message copied to clipboard!');
        } else if (platform === 'copy_link') {
          window.copyShareText(url, '🔗 Referral link copied to clipboard!');
        }
      } catch(e) {
        console.warn('Share error:', e);
      }
    };

    window.copyShareText = function(text, toastMsg) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function() {
          if (typeof window.showAuthToast === 'function') {
            window.showAuthToast(toastMsg || 'Copied to clipboard! 📋', 'Share Ready', '✨');
          }
        }).catch(function() {
          window.fallbackCopyText(text, toastMsg);
        });
      } else {
        window.fallbackCopyText(text, toastMsg);
      }
    };

    window.fallbackCopyText = function(text, toastMsg) {
      try {
        var input = document.createElement('textarea');
        input.value = text;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        if (typeof window.showAuthToast === 'function') {
          window.showAuthToast(toastMsg || 'Copied to clipboard! 📋', 'Share Ready', '✨');
        }
      } catch(e) {
        if (typeof window.showAuthToast === 'function') {
          window.showAuthToast('Please copy text from the box.', 'Notice', '📋');
        }
      }
    };

    window.closeReferralModal = function() {
      try {
        var m = document.getElementById('viral-referral-modal');
        if (m) { m.classList.add('hidden'); m.classList.remove('flex'); m.style.display = 'none'; }
      } catch(e) {}
    };

    window.closeGranthReader = function() {
      try {
        var m = document.getElementById('granth-reader-modal');
        if (m) {
          m.classList.add('hidden');
          m.classList.remove('flex');
          m.style.display = 'none';
          m.style.pointerEvents = 'none';
          m.style.visibility = 'hidden';
        }
        var videoIframe = document.getElementById('reader-video-iframe');
        if (videoIframe) videoIframe.src = '';
        document.body.style.overflow = '';
      } catch(e) {}
    };

    // Attach universal backdrop click listener & ESC key listener
    document.addEventListener('click', function(e) {
      if (e.target && e.target.classList && e.target.classList.contains('modal-overlay')) {
        window.closeAllModals();
      }
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' || e.keyCode === 27) {
        window.closeAllModals();
      }
    });


    window.updateHeaderAuthState = function() {
      try {
        var isLoggedIn = localStorage.getItem('hs_auth_logged_in') === 'true';
        var authBtn = document.getElementById('header-auth-btn');
        var profDropdown = document.getElementById('header-profile-dropdown');
        var nameEl = document.getElementById('active-profile-name');
        var avatarEl = document.getElementById('active-profile-avatar');
        var mobNameEl = document.getElementById('mobile-profile-name');
        var mobAvatarEl = document.getElementById('mobile-avatar-icon');
        var mobBadgeEl = document.getElementById('mobile-sub-badge');
        var mobileProfBtn = document.getElementById('mobile-profile-btn');

        var savedName = localStorage.getItem('hs_user_name') || 'Scholar';
        var savedAvatar = localStorage.getItem('hs_avatar') || '📜';
        var isSub = localStorage.getItem('hs_subscribed') === 'true';

        if (isLoggedIn) {
          if (authBtn) {
            authBtn.classList.add('hidden');
            authBtn.style.display = 'none';
          }
          if (profDropdown) {
            profDropdown.classList.remove('hidden');
            profDropdown.style.display = 'block';
          }
          if (nameEl) nameEl.textContent = savedName;
          if (avatarEl) {
            if (savedAvatar && (savedAvatar.startsWith('http://') || savedAvatar.startsWith('https://') || savedAvatar.startsWith('data:image'))) {
              avatarEl.innerHTML = '<img src="' + savedAvatar + '" alt="Avatar" class="w-6 h-6 rounded-full object-cover inline-block border border-gold/40 shadow-sm" referrerpolicy="no-referrer">';
            } else {
              avatarEl.textContent = savedAvatar;
            }
          }
          if (mobNameEl) mobNameEl.textContent = savedName;
          if (mobAvatarEl) {
            if (savedAvatar && (savedAvatar.startsWith('http://') || savedAvatar.startsWith('https://') || savedAvatar.startsWith('data:image'))) {
              mobAvatarEl.innerHTML = '<img src="' + savedAvatar + '" alt="Avatar" class="w-6 h-6 rounded-full object-cover inline-block border border-gold/40" referrerpolicy="no-referrer">';
            } else {
              mobAvatarEl.textContent = savedAvatar;
            }
          }
          if (mobBadgeEl) mobBadgeEl.textContent = isSub ? '👑 PRO Active' : '✨ 3-Day Free VIP Pass';
          if (mobileProfBtn) mobileProfBtn.innerHTML = '<span>👤</span> Manage';
        } else {
          if (authBtn) {
            authBtn.classList.remove('hidden');
            authBtn.style.display = 'inline-flex';
          }
          if (profDropdown) {
            profDropdown.classList.add('hidden');
            profDropdown.style.display = 'none';
          }
          if (mobNameEl) mobNameEl.textContent = 'Guest Explorer';
          if (mobAvatarEl) mobAvatarEl.textContent = '👤';
          if (mobBadgeEl) mobBadgeEl.textContent = 'Guest (Sign In)';
          if (mobileProfBtn) mobileProfBtn.innerHTML = '<span>🔑</span> Sign In';
        }
      } catch(e) {
        console.warn('Error updating header auth state:', e);
      }
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', window.updateHeaderAuthState);
    } else {
      window.updateHeaderAuthState();
    }

    window.switchAuthTab = function(tab) {
      try {
        var tabSignIn = document.getElementById('auth-tab-signin');
        var tabRegister = document.getElementById('auth-tab-register');
        var panelSignIn = document.getElementById('auth-panel-signin');
        var panelRegister = document.getElementById('auth-panel-register');

        if (tab === 'register') {
          if (tabRegister) {
            tabRegister.className = "auth-tab-btn py-2.5 rounded-xl bg-gold text-black transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer font-extrabold";
          }
          if (tabSignIn) {
            tabSignIn.className = "auth-tab-btn py-2.5 rounded-xl text-white/70 hover:text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer font-bold";
          }
          if (panelSignIn) {
            panelSignIn.classList.add('hidden');
            panelSignIn.style.display = 'none';
          }
          if (panelRegister) {
            panelRegister.classList.remove('hidden');
            panelRegister.style.display = 'block';
          }
        } else {
          if (tabSignIn) {
            tabSignIn.className = "auth-tab-btn py-2.5 rounded-xl bg-gold text-black transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer font-extrabold";
          }
          if (tabRegister) {
            tabRegister.className = "auth-tab-btn py-2.5 rounded-xl text-white/70 hover:text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer font-bold";
          }
          if (panelRegister) {
            panelRegister.classList.add('hidden');
            panelRegister.style.display = 'none';
          }
          if (panelSignIn) {
            panelSignIn.classList.remove('hidden');
            panelSignIn.style.display = 'block';
          }
        }
      } catch(e) {
        console.warn('Error in switchAuthTab:', e);
      }
    };

    window.selectRegAvatar = function(avatar, el) {
      try {
        window.selectedRegAvatar = avatar || '📜';
        var allOpts = document.querySelectorAll('.auth-reg-avatar-opt');
        for (var i = 0; i < allOpts.length; i++) {
          allOpts[i].className = "auth-reg-avatar-opt p-2 rounded-xl bg-[#141826] border border-white/10 hover:border-gold text-xl text-center cursor-pointer";
        }
        if (el) {
          el.className = "auth-reg-avatar-opt p-2 rounded-xl bg-[#141826] border border-gold text-xl text-center cursor-pointer shadow-sm active ring-1 ring-gold";
        }
      } catch(e) {
        console.warn('Error in selectRegAvatar:', e);
      }
    };

    window.openAuthModal = function(tab) {
      try {
        var modalEl = document.getElementById('netflix-auth-modal');
        if (modalEl) {
          modalEl.classList.remove('hidden');
          modalEl.classList.add('flex');
          modalEl.style.display = 'flex';
        }
        window.switchAuthTab(tab || 'signin');
        if (typeof window.initGoogleSignIn === 'function') {
          setTimeout(window.initGoogleSignIn, 50);
        }
      } catch(e) {
        console.warn('Error opening auth modal:', e);
      }
    };

    window.closeAuthModal = function() {
      try {
        var modalEl = document.getElementById('netflix-auth-modal');
        if (modalEl) {
          modalEl.classList.add('hidden');
          modalEl.classList.remove('flex');
          modalEl.style.display = 'none';
        }
      } catch(e) {
        console.warn('Error closing auth modal:', e);
      }
    };

    // ── Global Luxury Toast Engine ──
    window.showAuthToast = function(msg, title, icon) {
      try {
        var toast = document.getElementById('global-auth-toast');
        var titleEl = document.getElementById('global-toast-title');
        var msgEl = document.getElementById('global-toast-msg');
        var iconEl = document.getElementById('global-toast-icon');
        if (!toast) return;

        if (titleEl) titleEl.textContent = title || 'Sanatana360';
        if (msgEl) msgEl.textContent = msg || '';
        if (iconEl) iconEl.textContent = icon || '✨';

        toast.classList.remove('hidden');
        void toast.offsetWidth; // Force DOM reflow
        toast.classList.remove('-translate-y-4', 'opacity-0');
        toast.classList.add('translate-y-0', 'opacity-100');

        if (window._toastTimeout) clearTimeout(window._toastTimeout);
        window._toastTimeout = setTimeout(function() {
          window.hideAuthToast();
        }, 3800);
      } catch(e) {
        console.warn('Toast error:', e);
      }
    };

    window.hideAuthToast = function() {
      try {
        var toast = document.getElementById('global-auth-toast');
        if (!toast) return;
        toast.classList.remove('translate-y-0', 'opacity-100');
        toast.classList.add('-translate-y-4', 'opacity-0');
        setTimeout(function() {
          toast.classList.add('hidden');
        }, 300);
      } catch(e) {}
    };

    // ── Interactive Sign Out Request & Confirmation Flow ──
    window.requestLogout = function() {
      try {
        var confirmModal = document.getElementById('logout-confirm-modal');
        if (confirmModal) {
          confirmModal.classList.remove('hidden');
          confirmModal.classList.add('flex');
          confirmModal.style.display = 'flex';
        } else {
          window.confirmSignOut();
        }
      } catch(e) {
        console.warn('Error opening logout confirm modal:', e);
        window.confirmSignOut();
      }
    };

    window.cancelSignOut = function() {
      try {
        var confirmModal = document.getElementById('logout-confirm-modal');
        if (confirmModal) {
          confirmModal.classList.add('hidden');
          confirmModal.classList.remove('flex');
          confirmModal.style.display = 'none';
        }
      } catch(e) {
        console.warn('Error closing logout confirm modal:', e);
      }
    };

    window.confirmSignOut = function() {
      try {
        // Clear all stored authentication & session values
        localStorage.setItem('hs_auth_logged_in', 'false');
        localStorage.removeItem('hs_user_name');
        localStorage.removeItem('hs_user_email');
        localStorage.removeItem('hs_user_pwd');
        localStorage.removeItem('hs_subscribed');
        localStorage.removeItem('hs_subscribed_name');
        localStorage.removeItem('hs_order_id');
        localStorage.removeItem('hs_sub_timestamp');
        localStorage.removeItem('hs_sub_date');
        localStorage.removeItem('hs_sub_expired');
        localStorage.removeItem('hs_profile');
        localStorage.removeItem('hs_avatar');
        localStorage.removeItem('hs_account_created_timestamp');
        localStorage.removeItem('hs_free_trial_start');
        sessionStorage.removeItem('hs_trial_popup_shown_session');

        // Close logout confirm modal
        window.cancelSignOut();

        // Close account modal if open
        var accModal = document.getElementById('user-account-modal');
        if (accModal) {
          accModal.classList.add('hidden');
          accModal.classList.remove('flex');
          accModal.style.display = 'none';
        }

        // Close profile modal if open
        var profModal = document.getElementById('profile-modal');
        if (profModal) {
          profModal.classList.add('hidden');
          profModal.classList.remove('flex');
          profModal.style.display = 'none';
        }

        // Immediate 0ms Header DOM Sync to Sign In state
        window.updateHeaderAuthState();

        // Synchronize appInstance if active
        if (window.appInstance) {
          window.appInstance.isLoggedIn = false;
          window.appInstance.isSubscribed = false;
          window.appInstance.currentProfile = 'Guest';
          window.appInstance.currentProfileAvatar = '👤';
          if (typeof window.appInstance.renderHeaderProfile === 'function') window.appInstance.renderHeaderProfile();
          if (typeof window.appInstance.renderSpotlight === 'function') window.appInstance.renderSpotlight();
          if (typeof window.appInstance.renderContentRows === 'function') window.appInstance.renderContentRows();
          if (typeof window.appInstance.setupSubscriptionUI === 'function') window.appInstance.setupSubscriptionUI();
        }

        window.showAuthToast('You have been signed out. Visit again soon! 🙏', 'Signed Out', '🚪');
      } catch(err) {
        console.error('Error during sign out:', err);
        window.updateHeaderAuthState();
        window.showAuthToast('Signed out successfully.', 'Signed Out', '🚪');
      }
    };

    // ── Instant Sign In Submit Handler ──
    window.handleSignInSubmit = function(e) {
      if (e) e.preventDefault();
      try {
        var emailInput = document.getElementById('auth-signin-email');
        var pwdInput = document.getElementById('auth-signin-pwd');
        var email = (emailInput ? emailInput.value : '').trim();
        var pwd = (pwdInput ? pwdInput.value : '').trim();

        if (!email) {
          window.showAuthToast('Please enter your email or mobile number.', 'Input Required', '⚠️');
          if (emailInput) emailInput.focus();
          return;
        }

        var nameFromEmail = email.split('@')[0];
        var formattedName = nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1);
        if (/^\d+$/.test(formattedName)) {
          formattedName = 'Explorer ' + formattedName.slice(-4);
        }

        var avatar = localStorage.getItem('hs_avatar') || '📜';
        var now = Date.now();

        localStorage.setItem('hs_auth_logged_in', 'true');
        localStorage.setItem('hs_user_name', formattedName || 'Scholar');
        localStorage.setItem('hs_user_email', email);
        if (pwd) localStorage.setItem('hs_user_pwd', pwd);
        if (!localStorage.getItem('hs_avatar')) localStorage.setItem('hs_avatar', avatar);
        if (!localStorage.getItem('hs_account_created_timestamp')) {
          localStorage.setItem('hs_account_created_timestamp', String(now));
          localStorage.setItem('hs_free_trial_start', String(now));
        }

        // Immediate 0ms Header Sync
        window.updateHeaderAuthState();

        if (window.appInstance) {
          window.appInstance.isLoggedIn = true;
          window.appInstance.currentProfile = formattedName || 'Scholar';
          window.appInstance.currentProfileAvatar = avatar;
          if (typeof window.appInstance.renderHeaderProfile === 'function') window.appInstance.renderHeaderProfile();
          if (typeof window.appInstance.renderSpotlight === 'function') window.appInstance.renderSpotlight();
          if (typeof window.appInstance.renderContentRows === 'function') window.appInstance.renderContentRows();
          if (typeof window.appInstance.setupSubscriptionUI === 'function') window.appInstance.setupSubscriptionUI();
          if (typeof window.appInstance.setupProfileSelector === 'function') window.appInstance.setupProfileSelector();
        }

        window.closeAuthModal();
        window.showAuthToast('Welcome back, ' + formattedName + '! Your Vedic library is ready.', 'Login Successful', '✨');
      } catch(err) {
        console.error('Error during sign in:', err);
        window.updateHeaderAuthState();
        window.closeAuthModal();
        window.showAuthToast('Welcome to Sanatana360!', 'Login Successful', '✨');
      }
    };

    // ── Fast 1-Click Persona Sign In Helper ──
    
    // ════════════════════════════════════════════════════════════════
    // ── Google OAuth 2.0 & One-Tap Integration System (Multi-Layer) ──
    // ════════════════════════════════════════════════════════════════
    window.GOOGLE_CLIENT_ID = '731558169906-pkjbd30iji723bt23qkh2soch1s0iil0.apps.googleusercontent.com';

    // 1. JWT Payload Decoder
    window.decodeJwtPayload = function(token) {
      try {
        if (!token || typeof token !== 'string') return null;
        var parts = token.split('.');
        if (parts.length < 2) return null;
        var base64Url = parts[1];
        var base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        var jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
      } catch (e) {
        console.warn('JWT Decode error:', e);
        return null;
      }
    };

    // 2. Main Login Completion & Profile / Account Sync Engine
    window.completeGoogleLogin = function(profile) {
      try {
        if (!profile || !profile.email) {
          throw new Error('No valid Google email found');
        }

        var rawEmail = profile.email.trim().toLowerCase();
        var rawName = profile.name || profile.given_name || rawEmail.split('@')[0];
        var formattedName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
        var avatar = profile.picture || '🕉️';
        var now = Date.now();

        console.log('Completing Google Sign-in for:', formattedName, rawEmail);

        // 1. Store credentials & profile in localStorage
        localStorage.setItem('hs_auth_logged_in', 'true');
        localStorage.setItem('hs_user_name', formattedName);
        localStorage.setItem('hs_user_email', rawEmail);
        if (profile.picture) {
          localStorage.setItem('hs_google_avatar', profile.picture);
          localStorage.setItem('hs_user_avatar', profile.picture);
        }
        localStorage.setItem('hs_avatar', avatar);
        localStorage.setItem('hs_auth_provider', 'google');

        // Automatic 3-Day Free VIP Pass grant for new accounts
        if (!localStorage.getItem('hs_account_created_timestamp')) {
          localStorage.setItem('hs_account_created_timestamp', String(now));
          localStorage.setItem('hs_free_trial_start', String(now));
        }

        // 2. Synchronize App Instance immediately
        if (window.appInstance) {
          window.appInstance.isLoggedIn = true;
          window.appInstance.currentProfile = formattedName;
          window.appInstance.currentProfileAvatar = avatar;
          if (typeof window.appInstance.renderHeaderProfile === 'function') window.appInstance.renderHeaderProfile();
          if (typeof window.appInstance.renderSpotlight === 'function') window.appInstance.renderSpotlight();
          if (typeof window.appInstance.renderContentRows === 'function') window.appInstance.renderContentRows();
          if (typeof window.appInstance.setupSubscriptionUI === 'function') window.appInstance.setupSubscriptionUI();
          if (typeof window.appInstance.setupProfileSelector === 'function') window.appInstance.setupProfileSelector();
        }

        // 3. Update header auth state & close modal immediately (0ms delay)
        window.updateHeaderAuthState();
        window.closeAuthModal();
        window.showAuthToast('Welcome ' + formattedName + '! Signed in via Google.', 'Login Successful', '🕉️');

        // 4. Server-side registration & subscription status check (async)
        fetch('/api/auth/google-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formattedName,
            email: rawEmail,
            picture: profile.picture || '',
            sub: profile.sub || ''
          })
        })
        
        .then(function(res) { return res.json(); })
        .then(function(data) {
          if (data && data.isSubscribed) {
            localStorage.setItem('hs_subscribed', 'true');
            localStorage.setItem('hs_subscription_active', 'true');
            if (data.plan) localStorage.setItem('hs_sub_plan', data.plan);
            if (data.durationDays) localStorage.setItem('hs_sub_duration_days', String(data.durationDays));
            if (data.orderId) localStorage.setItem('hs_order_id', data.orderId);
            if (data.subTimestamp) {
              localStorage.setItem('hs_sub_timestamp', String(data.subTimestamp));
              localStorage.setItem('hs_sub_date', new Date(data.subTimestamp).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }));
            } else if (!localStorage.getItem('hs_sub_timestamp')) {
              localStorage.setItem('hs_sub_timestamp', String(Date.now()));
            }
            localStorage.removeItem('hs_sub_expired');
            if (window.appInstance) {
              window.appInstance.isSubscribed = true;
              if (data.plan) window.appInstance.subscriptionTier = data.plan;
              if (typeof window.appInstance.renderHeaderProfile === 'function') window.appInstance.renderHeaderProfile();
              if (typeof window.appInstance.renderSpotlight === 'function') window.appInstance.renderSpotlight();
              if (typeof window.appInstance.renderContentRows === 'function') window.appInstance.renderContentRows();
              if (typeof window.appInstance.setupSubscriptionUI === 'function') window.appInstance.setupSubscriptionUI();
            }
            window.updateHeaderAuthState();
            window.showAuthToast('🎉 Welcome ' + formattedName + '! Your ' + (data.plan || 'PRO Pass') + ' is active.', 'PRO Active', '👑');
          }
        })
        .catch(function(err) {
          console.warn('Backend google sync error (client session is active):', err);
        });

      } catch (err) {
        console.error('completeGoogleLogin error:', err);
        window.showAuthToast('Google sign-in error: ' + (err.message || 'Please try again'), 'Sign In Error', '⚠️');
      }
    };

    // 3. Callback for Google Identity Services (GSI) credential (JWT)
    window.handleGoogleCredentialResponse = function(response) {
      try {
        console.log('handleGoogleCredentialResponse triggered:', response);
        if (!response || !response.credential) {
          console.warn('No credential received in Google response');
          window.showAuthToast('No credential returned from Google. Please try again.', 'Auth Error', '⚠️');
          return;
        }
        var decoded = window.decodeJwtPayload(response.credential);
        console.log('Decoded Google ID Token:', decoded);
        if (!decoded || !decoded.email) {
          throw new Error('Invalid JWT payload from Google token');
        }
        window.completeGoogleLogin({
          name: decoded.name || decoded.given_name,
          email: decoded.email,
          picture: decoded.picture,
          sub: decoded.sub
        });
      } catch (e) {
        console.error('Google credential handler error:', e);
        window.showAuthToast('Failed to parse Google account. Please try again.', 'Auth Error', '⚠️');
      }
    };
    var handleGoogleCredentialResponse = window.handleGoogleCredentialResponse;

    // 4. Custom Button Click Handler (Multi-Tier Strategy)
    window.triggerGoogleOAuthLogin = function() {
      try {
        window.showAuthToast('Connecting with Google...', 'Google Authentication', '⏳');

        // Strategy A: If Google Identity Services ID prompt is available, prompt One-Tap
        if (window.google && window.google.accounts && window.google.accounts.id) {
          google.accounts.id.prompt(function(notification) {
            if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
              console.log('One-Tap not displayed, attempting token client popup...');
              window.launchGoogleTokenPopup();
            }
          });
          return;
        }

        // Strategy B: Token Client Popup
        window.launchGoogleTokenPopup();

      } catch (err) {
        console.error('triggerGoogleOAuthLogin error:', err);
        window.launchGoogleTokenPopup();
      }
    };

    // 5. Google OAuth 2.0 Token Client Popup
    window.launchGoogleTokenPopup = function() {
      try {
        if (window.google && window.google.accounts && window.google.accounts.oauth2) {
          var tokenClient = google.accounts.oauth2.initTokenClient({
            client_id: window.GOOGLE_CLIENT_ID,
            scope: 'openid email profile',
            callback: function(tokenResponse) {
              if (tokenResponse && tokenResponse.access_token) {
                window.showAuthToast('Access granted! Fetching profile...', 'Signing In', '✨');
                window.fetchGoogleUserInfo(tokenResponse.access_token);
              } else if (tokenResponse && tokenResponse.error) {
                console.warn('Google OAuth token error:', tokenResponse);
                if (tokenResponse.error === 'origin_mismatch') {
                  window.showAuthToast('Google Cloud Console origin mismatch. Please add https://www.sanatana360.com to Authorized JavaScript Origins.', 'Google Cloud Setup', '⚠️');
                } else if (tokenResponse.error !== 'popup_closed_by_user') {
                  window.showAuthToast('Google sign-in error: ' + (tokenResponse.error_description || tokenResponse.error), 'Auth Notice', '⚠️');
                }
              }
            },
            error_callback: function(err) {
              console.warn('Google popup error callback:', err);
              window.showAuthToast('Google popup was closed or blocked. You can also sign in with email.', 'Popup Closed', '⚠️');
            }
          });
          tokenClient.requestAccessToken({ prompt: 'select_account' });
        } else {
          window.showAuthToast('Google services not responding. Please sign in with email or reload page.', 'Notice', '⚠️');
        }
      } catch (e) {
        console.warn('launchGoogleTokenPopup error:', e);
        window.showAuthToast('Google popup failed. Please sign in with email.', 'Error', '⚠️');
      }
    };

    // 6. UserInfo Fetcher from Google OAuth Access Token
    window.fetchGoogleUserInfo = function(accessToken) {
      fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { 'Authorization': 'Bearer ' + accessToken }
      })
      .then(function(res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function(profile) {
        if (profile && (profile.email || profile.sub)) {
          window.completeGoogleLogin({
            name: profile.name || profile.given_name || (profile.email ? profile.email.split('@')[0] : 'Scholar'),
            email: profile.email,
            picture: profile.picture,
            sub: profile.sub
          });
        } else {
          throw new Error('Email not found in Google user profile');
        }
      })
      .catch(function(err) {
        console.error('Failed to fetch Google user info:', err);
        window.showAuthToast('Could not fetch Google profile. Please try email sign in.', 'Auth Error', '⚠️');
      });
    };

    // 7. Full Web Redirect Fallback
    window.redirectToGoogleOAuth = function() {
      try {
        var origin = window.location.origin;
        var pathname = window.location.pathname;
        var redirectUri = origin + (pathname.endsWith('/') ? pathname : pathname + '/');
        if (!redirectUri.startsWith('http')) {
          redirectUri = 'https://www.sanatana360.com/';
        }
        var authUrl = 'https://accounts.google.com/o/oauth2/v2/auth' +
          '?client_id=' + encodeURIComponent(window.GOOGLE_CLIENT_ID) +
          '&redirect_uri=' + encodeURIComponent(redirectUri) +
          '&response_type=token%20id_token' +
          '&scope=openid%20email%20profile' +
          '&nonce=' + Math.random().toString(36).substring(2) +
          '&prompt=select_account';
        window.location.href = authUrl;
      } catch(e) {
        console.error('Redirect to Google OAuth failed:', e);
      }
    };

    // 8. Check URL Hash on Page Load for OAuth Redirect Returns
    (function checkOAuthHashRedirect() {
      try {
        var hash = window.location.hash;
        if (hash && (hash.indexOf('access_token=') !== -1 || hash.indexOf('id_token=') !== -1)) {
          var hashParams = new URLSearchParams(hash.substring(1));
          var idToken = hashParams.get('id_token');
          var accessToken = hashParams.get('access_token');

          if (window.history && window.history.replaceState) {
            window.history.replaceState(null, document.title, window.location.pathname + window.location.search);
          }

          if (idToken) {
            window.handleGoogleCredentialResponse({ credential: idToken });
          } else if (accessToken) {
            window.fetchGoogleUserInfo(accessToken);
          }
        }
      } catch (e) {
        console.warn('OAuth hash parse error:', e);
      }
    })();

    // 9. Initialize Google One Tap / GIS on load & when modal opens
    window.initGoogleSignIn = function() {
      try {
        if (!window.google || !window.google.accounts || !window.google.accounts.id) {
          setTimeout(window.initGoogleSignIn, 400);
          return;
        }

        google.accounts.id.initialize({
          client_id: window.GOOGLE_CLIENT_ID,
          callback: window.handleGoogleCredentialResponse,
          auto_select: false,
          cancel_on_tap_outside: true,
          itp_support: true
        });

        var signinTarget = document.getElementById('google-signin-target');
        if (signinTarget) {
          signinTarget.innerHTML = '';
          google.accounts.id.renderButton(signinTarget, {
            theme: 'outline',
            size: 'large',
            type: 'standard',
            shape: 'rectangular',
            text: 'continue_with',
            logo_alignment: 'left',
            width: 320
          });
        }

        var signupTarget = document.getElementById('google-signup-target');
        if (signupTarget) {
          signupTarget.innerHTML = '';
          google.accounts.id.renderButton(signupTarget, {
            theme: 'outline',
            size: 'large',
            type: 'standard',
            shape: 'rectangular',
            text: 'signup_with',
            logo_alignment: 'left',
            width: 320
          });
        }
      } catch (e) {
        console.warn('Google GSI init warning:', e);
      }
    };

    window.addEventListener('load', function() {
      setTimeout(window.initGoogleSignIn, 300);
    });

    window.fastSignIn = function(btn) {
      try {
        var name = (btn && btn.getAttribute('data-name')) ? btn.getAttribute('data-name') : 'Scholar';
        var avatar = (btn && btn.getAttribute('data-avatar')) ? btn.getAttribute('data-avatar') : '📜';
        var email = name.toLowerCase().replace(/[^a-z0-9]/g, '') + '@explorer.sanatana360.com';
        var now = Date.now();

        localStorage.setItem('hs_auth_logged_in', 'true');
        localStorage.setItem('hs_user_name', name);
        localStorage.setItem('hs_user_email', email);
        localStorage.setItem('hs_avatar', avatar);
        if (!localStorage.getItem('hs_account_created_timestamp')) {
          localStorage.setItem('hs_account_created_timestamp', String(now));
          localStorage.setItem('hs_free_trial_start', String(now));
        }

        // Immediate 0ms Header Sync
        window.updateHeaderAuthState();

        if (window.appInstance) {
          window.appInstance.isLoggedIn = true;
          window.appInstance.currentProfile = name;
          window.appInstance.currentProfileAvatar = avatar;
          if (typeof window.appInstance.renderHeaderProfile === 'function') window.appInstance.renderHeaderProfile();
          if (typeof window.appInstance.renderSpotlight === 'function') window.appInstance.renderSpotlight();
          if (typeof window.appInstance.renderContentRows === 'function') window.appInstance.renderContentRows();
          if (typeof window.appInstance.setupSubscriptionUI === 'function') window.appInstance.setupSubscriptionUI();
          if (typeof window.appInstance.setupProfileSelector === 'function') window.appInstance.setupProfileSelector();
        }

        window.closeAuthModal();
        window.showAuthToast('Welcome back, ' + name + '! Switched persona successfully.', 'Login Successful', '✨');
      } catch(err) {
        console.error('Error fast signing in:', err);
        window.updateHeaderAuthState();
        window.closeAuthModal();
      }
    };

    window.handleRegisterSubmit = function(e) {
      if (e) e.preventDefault();
      try {
        var rawName = (document.getElementById('auth-reg-name') ? document.getElementById('auth-reg-name').value : '').trim();
        var rawEmail = (document.getElementById('auth-reg-email') ? document.getElementById('auth-reg-email').value : '').trim();
        var pwd = (document.getElementById('auth-reg-pwd') ? document.getElementById('auth-reg-pwd').value : '').trim();

        var name = rawName || (rawEmail ? rawEmail.split('@')[0] : 'Scholar');
        var email = rawEmail || (name.toLowerCase().replace(/\s+/g, '') + '@explorer.sanatana360.com');
        var avatar = window.selectedRegAvatar || '📜';
        var now = Date.now();

        localStorage.setItem('hs_auth_logged_in', 'true');
        localStorage.setItem('hs_user_name', name);
        localStorage.setItem('hs_user_email', email);
        localStorage.setItem('hs_avatar', avatar);
        localStorage.setItem('hs_account_created_timestamp', String(now));
        localStorage.setItem('hs_free_trial_start', String(now));
        if (pwd) localStorage.setItem('hs_user_pwd', pwd);

        // Asynchronously dispatch Royal Welcome Email in background (non-blocking)
        try {
          fetch('/api/auth/register-user', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: name,
              email: email,
              avatar: avatar,
              planType: '3-Day Free VIP Access Pass',
              trialDays: 3
            })
          }).catch(function() {});
        } catch(mailErr) {}

        // Immediate 0ms Header Sync
        window.updateHeaderAuthState();

        if (window.appInstance) {
          window.appInstance.isLoggedIn = true;
          window.appInstance.currentProfile = name;
          window.appInstance.currentProfileAvatar = avatar;
          if (typeof window.appInstance.renderHeader === 'function') window.appInstance.renderHeader();
          if (typeof window.appInstance.renderSpotlight === 'function') window.appInstance.renderSpotlight();
          if (typeof window.appInstance.renderContentRows === 'function') window.appInstance.renderContentRows();
          if (typeof window.appInstance.setupSubscriptionUI === 'function') window.appInstance.setupSubscriptionUI();
          if (typeof window.appInstance.setupProfileSelector === 'function') window.appInstance.setupProfileSelector();
        }

        window.closeAuthModal();
        window.showAuthToast('Welcome, ' + name + '! Your 3-Day Free VIP Access is now active.', 'Account Created', '🎉');
      } catch(err) {
        console.error('Error during registration:', err);
        window.updateHeaderAuthState();
        window.closeAuthModal();
        window.showAuthToast('Welcome to Sanatana360!', 'Account Created', '🎉');
      }
    };

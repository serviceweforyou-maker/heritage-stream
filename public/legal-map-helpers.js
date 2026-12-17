    document.addEventListener('DOMContentLoaded', () => {
      // Legal Modal Interaction Code
      const legalModal = document.getElementById('legal-modal');
      
      if (legalModal) {
        // Close legal modal
        const closeBtn = legalModal.querySelector('.modal-close');
        if (closeBtn) {
          closeBtn.addEventListener('click', () => {
            legalModal.classList.add('hidden');
            legalModal.classList.remove('flex');
          });
        }
      }

    const legalDocs = {
      terms: `
        <div class="space-y-4">
          <h4 class="text-base font-bold text-white font-serif">Terms & Conditions</h4>
          <p class="text-[10px] text-white/40">Last updated: August 2026</p>
          <p>Welcome to HeritageStream. These Terms & Conditions govern your subscription and use of our digital streaming portal, operated by <strong>MANJUNATH ENTERPRISE</strong> (managed by <strong>MANJUNATHA PRASANNA</strong>).</p>
          <p>By subscribing to our Premium Pass (priced at ₹399/year), you agree to these Terms, including billing rules and content guidelines.</p>
          <h5 class="font-bold text-white mt-3">1. Subscriptions & Billing</h5>
          <p>Subscription plans are billed annually in Indian Rupees (INR). Access is granted immediately upon successful authorization. Billed fees include taxes where applicable.</p>
          <h5 class="font-bold text-white mt-3">2. Content Use & Limitations</h5>
          <p>All documentary video materials, historical page-flip textbooks, and trivia scores are provided solely for educational, non-commercial purposes. Copying or redistribution is prohibited.</p>
          <h5 class="font-bold text-white mt-3">3. Merchant Identity</h5>
          <p>HeritageStream is a product of MANJUNATH ENTERPRISE. Contact: service.weforyou@gmail.com | 24/7 AI Sevak Support.</p>
        </div>
      `,
      refund: `
        <div class="space-y-4">
          <h4 class="text-base font-bold text-white font-serif">Refund & Cancellation Policy</h4>
          <p class="text-[10px] text-white/40">Last updated: August 2026</p>
          <p>We want you to be fully satisfied with your learning experience on HeritageStream. Our Refund Policy details are as follows:</p>
          <h5 class="font-bold text-white mt-3">1. 7-Day Money-Back Guarantee</h5>
          <p>If you wish to cancel your Premium Pass subscription, you are entitled to a full refund within 7 days of your initial purchase date. No questions asked.</p>
          <h5 class="font-bold text-white mt-3">2. How to Request a Refund</h5>
          <p>To request a refund, please send an email from your registered account to <strong>service.weforyou@gmail.com</strong> or message our <strong>24/7 AI Sevak Chat</strong>. Refund transactions are processed back to the original payment mode (UPI/Card) within 5-7 working days.</p>
          <h5 class="font-bold text-white mt-3">3. Cancellation</h5>
          <p>You can cancel your annual membership at any time, and you will retain access until the end of your billing cycle.</p>
        </div>
      `,
      privacy: `
        <div class="space-y-4">
          <h4 class="text-base font-bold text-white font-serif">Privacy Policy</h4>
          <p class="text-[10px] text-white/40">Last updated: August 2026</p>
          <p>HeritageStream respects your personal data. We collect your cardholder name, email address, and transaction logs solely to authenticate and activate subscription benefits.</p>
          <p>We do not store raw card numbers, PINs, or UPI credentials. Payments are handled securely via authorized gateway services. For deletion requests, contact service.weforyou@gmail.com.</p>
        </div>
      `,
      disclaimer: `
        <div class="space-y-4">
          <h4 class="text-base font-bold text-white font-serif">Content Originality & AI Artistry Disclaimer</h4>
          <p class="text-[10px] text-white/40">Last updated: September 2026</p>
          
          <h5 class="font-bold text-white mt-3">1. Public-Domain General Knowledge</h5>
          <p>All historical narratives, archaeological facts, scriptural stories, and educational chronicles presented on HeritageStream are compiled from ancient historical records, public-domain general knowledge, and cultural archives. We do not copy, extract, or utilize proprietary third-party written materials.</p>
          
          <h5 class="font-bold text-white mt-3">2. AI-Generated & Copyright-Free Visual Art</h5>
          <p>All visual cover art, thematic banners, and character illustrations on this platform are digitally generated using Generative Artificial Intelligence (AI). They are synthetic, original artistic interpretations created exclusively for HeritageStream and are free of external third-party copyright claims.</p>
          
          <h5 class="font-bold text-white mt-3">3. Educational Cultural Preservation</h5>
          <p>HeritageStream is dedicated to cultural education and historical preservation. All content is intended strictly for non-commercial educational enrichment and cultural appreciation.</p>
        </div>
      `,
      contact: `
        <div class="space-y-4">
          <h4 class="text-base font-bold text-white font-serif">Contact Information</h4>
          <p>For support, billing inquiries, or refunds, please reach out to us:</p>
          <div class="bg-white/5 border border-white/5 p-4 rounded-2xl space-y-3 font-mono text-[11px]">
            <div>
              <span class="text-white/40 block">LEGAL BUSINESS NAME:</span>
              <span class="text-gold font-bold">MANJUNATH ENTERPRISE</span>
            </div>
            <div>
              <span class="text-white/40 block">PROPRIETOR:</span>
              <span class="text-white font-bold">MANJUNATHA PRASANNA</span>
            </div>
            <div>
              <span class="text-white/40 block">EMAIL CONTACT:</span>
              <a href="mailto:service.weforyou@gmail.com" class="text-gold underline font-bold">service.weforyou@gmail.com</a>
            </div>
            <div>
              <span class="text-white/40 block">24/7 SUPPORT DESK:</span>
              <span class="text-white font-bold">AI Sevak Live Chat (Instant On-Site Support)</span>
            </div>
            <div>
              <span class="text-white/40 block">OPERATING ADDRESS:</span>
              <span class="text-white font-bold">Bangalore, Karnataka, India</span>
            </div>
          </div>
        </div>
      `
    };

    window.legalDocs = legalDocs;
    window.showLegalTab = function showLegalTab(tabName) {
      // Set active tab button style
      document.querySelectorAll('.legal-tab-btn').forEach(btn => {
        if (btn.getAttribute('data-tab') === tabName) {
          btn.classList.add('border-gold', 'text-gold', 'font-extrabold');
          btn.classList.remove('border-transparent', 'text-white/50');
        } else {
          btn.classList.remove('border-gold', 'text-gold', 'font-extrabold');
          btn.classList.add('border-transparent', 'text-white/50');
        }
      });
      // Inject content
      document.getElementById('legal-modal-content').innerHTML = legalDocs[tabName] || '';
    }

    // Bind footer links
    document.querySelectorAll('.open-legal-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        showLegalTab(tab);
        legalModal.classList.remove('hidden');
        legalModal.classList.add('flex');
      });
    });

    // Bind tab switch buttons
    document.querySelectorAll('.legal-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        showLegalTab(btn.getAttribute('data-tab'));
      });
    });
    
    // Bind Interactive Quadrant Map clicks
    const sitesInfo = {
      taj: {
        title: "The Taj Mahal",
        subtitle: "Agra, Uttar Pradesh",
        built: "1648 CE",
        builder: "Shah Jahan",
        coords: "27.1751° N",
        image: "/images/taj_cover.jpg",
        fact: "Built by Mughal Emperor Shah Jahan in memory of his third wife, Mumtaz Mahal. It represents the height of Mughal architecture combining Indian, Persian, and Islamic styles. Its white marble glows differently depending on the time of day.",
        badge: "🕌 Mughal Masterpiece",
        color: "border-gold/30 text-gold bg-gold/5"
      },
      kedarnath: {
        title: "Kedarnath Temple",
        subtitle: "Garhwal Himalayas, Uttarakhand",
        built: "8th Cent. CE",
        builder: "Adi Shankaracharya",
        coords: "30.7352° N",
        image: "/images/shiva.jpg",
        fact: "Perched at 3,583 meters near Chorabari Glacier, this ancient temple is one of the 12 Jyotirlingas of Lord Shiva. Built of massive grey stone slabs, it survived the catastrophic 2013 Himalayan floods virtually unscathed.",
        badge: "🏔️ Himalayan Sanctum",
        color: "border-gold/30 text-gold bg-gold/5"
      },
      redfort: {
        title: "The Red Fort",
        subtitle: "Delhi",
        built: "1648 CE",
        builder: "Shah Jahan",
        coords: "28.6562° N",
        image: "/images/ashoka.jpg",
        fact: "Constructed of red sandstone, the fort was the seat of power of the Mughal Empire for nearly 200 years. Its architectural design influenced subsequent gardens and palaces across northern India.",
        badge: "🏰 Mughal Citadel",
        color: "border-gold/30 text-gold bg-gold/5"
      },
      hampi: {
        title: "Ruins of Hampi",
        subtitle: "Ballari, Karnataka",
        built: "14th Cent. CE",
        builder: "Harihara & Bukka",
        coords: "15.3350° N",
        image: "/images/hampi.jpg",
        fact: "Sprawling capital of the Vijayanagara Empire situated on the banks of the Tungabhadra river. Renowned for its monolithic carvings, royal stables, and the musical stone pillars of the Vitthala temple.",
        badge: "🛕 Vijayanagara Capital",
        color: "border-amber-500/30 text-amber-400 bg-amber-500/5"
      },
      meenakshi: {
        title: "Meenakshi Temple",
        subtitle: "Madurai, Tamil Nadu",
        built: "13th Cent. CE",
        builder: "Sundara Pandyan",
        coords: "9.9195° N",
        image: "/images/meenakshi.jpg",
        fact: "An architectural marvel famous for its 14 towering gopurams decorated with thousands of colorful stucco figures. The temple is the center of Madurai's cultural and spiritual lifecycle.",
        badge: "🎨 Gopuram of Colors",
        color: "border-amber-500/30 text-amber-400 bg-amber-500/5"
      },
      brihad: {
        title: "Brihadeeswarar Temple",
        subtitle: "Thanjavur, Tamil Nadu",
        built: "1010 CE",
        builder: "Raja Raja Chola I",
        coords: "10.7828° N",
        image: "/images/chola.jpg",
        fact: "Built entirely of granite, its grand Vimana tower rises 66 meters high without any binding mortar. The top kalasam capstone alone weighs over 80 tons and was hauled up a long earthen ramp.",
        badge: "🏛️ Great Living Chola Temple",
        color: "border-amber-500/30 text-amber-400 bg-amber-500/5"
      },
      konark: {
        title: "Sun Temple of Konark",
        subtitle: "Puri, Odisha",
        built: "1250 CE",
        builder: "Narasimhadeva I",
        coords: "19.8876° N",
        image: "/images/sundials.jpg",
        fact: "Conceived as a colossal chariot of the Sun God Surya, pulled by seven stone horses and mounted on 24 wheels. The wheels function as highly accurate sundials measuring time to the minute.",
        badge: "☀️ Chariot of the Sun",
        color: "border-rose-500/30 text-rose-400 bg-rose-500/5"
      },
      nalanda: {
        title: "Nalanda University",
        subtitle: "Nalanda, Bihar",
        built: "5th Cent. CE",
        builder: "Kumaragupta I",
        coords: "25.1378° N",
        image: "/images/ashoka.jpg",
        fact: "The world's first residential university, hosting over 10,000 students and 2,000 teachers from across Asia. Its legendary library held millions of manuscripts before its destruction in 1193.",
        badge: "📜 Ancient Knowledge Seat",
        color: "border-rose-500/30 text-rose-400 bg-rose-500/5"
      },
      kamakhya: {
        title: "Kamakhya Temple",
        subtitle: "Guwahati, Assam",
        built: "8th Cent. CE",
        builder: "Mlechchha Dynasty",
        coords: "26.1661° N",
        image: "/images/shiva.jpg",
        fact: "Situated on Nilachal Hill, this is one of the oldest and most revered Shakti Peethas in India, celebrating the feminine creative power. It is the center of Tantric spiritual practices.",
        badge: "🌺 Tantric Shakti Peetha",
        color: "border-rose-500/30 text-rose-400 bg-rose-500/5"
      },
      ajanta: {
        title: "Ajanta Caves",
        subtitle: "Aurangabad, Maharashtra",
        built: "2nd Cent. BCE",
        builder: "Satavahana Dynasty",
        coords: "20.5519° N",
        image: "/images/ajanta.jpg",
        fact: "A chain of 30 rock-cut caves housing classic Buddhist murals and rock sculptures. These masterpieces were carved into the steep gorge of the Waghur river and lay hidden for centuries.",
        badge: "🎨 Mural Masterpiece",
        color: "border-teal-500/30 text-teal-400 bg-teal-500/5"
      },
      jaisalmer: {
        title: "Jaisalmer Fort",
        subtitle: "Thar Desert, Rajasthan",
        built: "1156 CE",
        builder: "Rawal Jaisal",
        coords: "26.9124° N",
        image: "/images/warrior_cover.jpg",
        fact: "Known as the Sonar Qila (Golden Fort) due to its yellow sandstone walls that blend with the sand. It is one of the few living forts in the world, with a quarter of the city's population residing inside.",
        badge: "🏜️ Golden Living Fort",
        color: "border-teal-500/30 text-teal-400 bg-teal-500/5"
      },
      dwarka: {
        title: "Dwarkadhish Temple",
        subtitle: "Dwarka, Gujarat",
        built: "16th Cent. CE",
        builder: "Vajranabh (origin)",
        coords: "22.2442° N",
        image: "/images/vishnu.jpg",
        fact: "Dedicated to Lord Krishna, this five-story limestone temple stands on the banks of Gomti river. Historical excavations suggest a submerged ancient harbour city lies offshore.",
        badge: "🌊 Gateway of Krishna",
        color: "border-teal-500/30 text-teal-400 bg-teal-500/5"
      },
      khajuraho: {
        title: "Khajuraho Temples",
        subtitle: "Chhatarpur, Madhya Pradesh",
        built: "1000 CE",
        builder: "Chandela Dynasty",
        coords: "24.8518° N",
        image: "/images/dharma.jpg",
        fact: "A stunning group of Hindu and Jain temples built of sandstone, famed for their intricate erotic reliefs, grand shikhara spires, and highly detailed depictions of 11th-century Indian daily life.",
        badge: "🛕 Chandela Temple Art",
        color: "border-purple-500/30 text-purple-400 bg-purple-500/5"
      }
    };

    // Filter pins by region
    document.querySelectorAll('.region-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        // Toggle button styling
        document.querySelectorAll('.region-filter-btn').forEach(b => {
          b.classList.remove('bg-gold', 'text-black', 'shadow-lg');
          b.classList.add('border-white/10', 'text-white/70');
        });
        btn.classList.add('bg-gold', 'text-black', 'shadow-lg');
        btn.classList.remove('border-white/10', 'text-white/70');

        const region = btn.getAttribute('data-region');
        
        // Update radar status text
        const statusSpan = document.getElementById('map-radar-status');
        if (region === 'all') {
          statusSpan.textContent = "📡 SCANNING RADAR ACTIVE...";
        } else {
          statusSpan.textContent = `📡 TELEMETRY locked: ${region.toUpperCase()} REGION`;
        }

        // Filter pins
        document.querySelectorAll('.map-pin').forEach(pin => {
          const pinRegion = pin.getAttribute('data-region');
          if (region === 'all' || pinRegion === region) {
            pin.classList.remove('opacity-20', 'pointer-events-none');
          } else {
            pin.classList.add('opacity-20', 'pointer-events-none');
          }
        });
      });
    });

    // Handle pin clicks
    document.querySelectorAll('.map-pin').forEach(pin => {
      pin.addEventListener('click', () => {
        // Reset active style from other pins
        document.querySelectorAll('.map-pin').forEach(p => {
          p.querySelector('.relative.flex').classList.remove('scale-125');
        });
        pin.querySelector('.relative.flex').classList.add('scale-125');

        const siteKey = pin.getAttribute('data-site');
        const detailPanel = document.getElementById('map-detail-panel');
        const site = sitesInfo[siteKey];

        if (site) {
          detailPanel.innerHTML = `
            <div class="space-y-4">
              <!-- Site image preview -->
              <div class="w-full h-36 rounded-2xl overflow-hidden relative border border-white/10">
                <img src="${site.image}" class="w-full h-full object-cover" alt="${site.title}">
                <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                <span class="absolute bottom-3 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[9px] font-extrabold border border-gold bg-black/60 text-gold uppercase tracking-wider font-mono">
                  ${site.badge}
                </span>
              </div>

              <div>
                <h3 class="text-2xl font-bold font-serif text-white leading-tight">${site.title}</h3>
                <p class="text-xs text-white/50">${site.subtitle}</p>
              </div>

              <!-- Geographical telemetry details grid -->
              <div class="grid grid-cols-3 gap-2 py-3 px-3 bg-white/5 rounded-xl border border-white/5 font-mono text-[9px]">
                <div>
                  <span class="text-white/40 block">CONSTRUCTION:</span>
                  <span class="text-white font-bold">${site.built}</span>
                </div>
                <div>
                  <span class="text-white/40 block">FOUNDER:</span>
                  <span class="text-white font-bold truncate max-w-full block" title="${site.builder}">${site.builder}</span>
                </div>
                <div>
                  <span class="text-white/40 block">COORDINATES:</span>
                  <span class="text-gold font-bold">${site.coords}</span>
                </div>
              </div>

              <p class="text-xs text-white/70 leading-relaxed font-sans">
                ${site.fact}
              </p>
              
              <div class="grid grid-cols-2 gap-3 pt-3">
                <button class="trigger-checkout py-2.5 bg-gradient-to-r from-gold to-amber-500 hover:from-gold/90 hover:to-amber-600 text-black font-extrabold rounded-xl text-[10px] uppercase tracking-wider transition-all shadow-md shadow-gold/10">
                  Read Chronicle
                </button>
                <button class="trigger-vr py-2.5 bg-white/5 border border-white/10 text-white hover:border-gold/30 hover:bg-gold/5 font-extrabold rounded-xl text-[10px] uppercase tracking-wider transition-all">
                  🕶️ 360° VR Tour
                </button>
              </div>
            </div>
          `;

          // Re-bind the dynamically generated buttons
          detailPanel.querySelector('.trigger-checkout').addEventListener('click', (e) => {
            const subCheck = localStorage.getItem('hs_subscribed') === 'true';
            if (subCheck) {
              alert(`Premium Access Granted: Opening detailed manuscript for ${site.title}`);
            } else {
              document.querySelectorAll('.trigger-checkout')[0].click(); // trigger global modal opening
            }
          });

          detailPanel.querySelector('.trigger-vr').addEventListener('click', (e) => {
            const subCheck = localStorage.getItem('hs_subscribed') === 'true';
            if (subCheck) {
              if (window.appInstance) {
                window.appInstance.openVRPan(siteKey);
              }
            } else {
              document.querySelectorAll('.trigger-checkout')[0].click(); // trigger global checkout modal
            }
          });
        }
      });
    });
  });

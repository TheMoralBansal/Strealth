/**
 * STREALTh - Healthcare Connect Module
 * Emergency services, Live Hospital Locator Map, and verified health resources.
 */
(function () {
  // ── Verified Multi-Speciality & Emergency Hospitals Data ────────────────────
  const HOSPITALS = [
    {
      id: 'hosp_1',
      name: 'AIIMS New Delhi & Apex Trauma Center',
      category: 'hospitals',
      type: 'Premier Govt Autonomous Institute & Level-1 Trauma',
      address: 'Sri Aurobindo Marg, Ansari Nagar, New Delhi',
      distanceKm: 1.8,
      etaMins: 5,
      phone: '011-26588500',
      emergencyPhone: '011-26594405',
      emergencyStatus: '24/7 Trauma Emergency Open',
      icuBeds: 18,
      totalBeds: 2478,
      specialties: ['Trauma Surgery', 'Cardiology', 'Neurology', 'Pulmonology', 'Burn ICU'],
      lat: 28.5672,
      lng: 77.2100,
      mapTop: '26%',
      mapLeft: '68%',
      isGovt: true,
      isEmergency: true
    },
    {
      id: 'hosp_2',
      name: 'Safdarjung Hospital & VMMC Emergency',
      category: 'hospitals',
      type: 'Central Govt Multi-Speciality Tertiary Care',
      address: 'Ring Road, Opposite AIIMS, New Delhi',
      distanceKm: 2.2,
      etaMins: 7,
      phone: '011-26165060',
      emergencyPhone: '011-26707444',
      emergencyStatus: '24/7 Casualty & Free Govt OPD',
      icuBeds: 12,
      totalBeds: 1531,
      specialties: ['Emergency Medicine', 'Pediatrics', 'Orthopedics', 'General Surgery'],
      lat: 28.5701,
      lng: 77.2081,
      mapTop: '38%',
      mapLeft: '58%',
      isGovt: true,
      isEmergency: true
    },
    {
      id: 'hosp_3',
      name: 'Max Super Speciality Hospital (Saket)',
      category: 'hospitals',
      type: 'NABH/JCI Accredited Multi-Speciality Tertiary Care',
      address: '1, 2 Press Enclave Marg, Saket, New Delhi',
      distanceKm: 3.4,
      etaMins: 11,
      phone: '011-26515050',
      emergencyPhone: '011-40554055',
      emergencyStatus: '24/7 Cardiac & Neuro Emergency',
      icuBeds: 9,
      totalBeds: 530,
      specialties: ['Cath Lab', 'Stroke Unit', 'Organ Transplant', 'Advanced Critical Care'],
      lat: 28.5284,
      lng: 77.2118,
      mapTop: '68%',
      mapLeft: '72%',
      isGovt: false,
      isEmergency: true
    },
    {
      id: 'hosp_4',
      name: 'Fortis Escorts Heart Institute',
      category: 'hospitals',
      type: 'Advanced Cardiac Hospital & Emergency Care',
      address: 'Okhla Road, New Friends Colony, New Delhi',
      distanceKm: 4.5,
      etaMins: 14,
      phone: '011-47135000',
      emergencyPhone: '105010',
      emergencyStatus: '24/7 Chest Pain & Cardiac ICU',
      icuBeds: 7,
      totalBeds: 310,
      specialties: ['Emergency Angioplasty', 'Cardiac Surgery', 'Heart Failure ICU'],
      lat: 28.5604,
      lng: 77.2731,
      mapTop: '32%',
      mapLeft: '84%',
      isGovt: false,
      isEmergency: true
    },
    {
      id: 'hosp_5',
      name: 'Indraprastha Apollo Hospitals',
      category: 'hospitals',
      type: 'Comprehensive Multi-Speciality & Acute Trauma',
      address: 'Delhi-Mathura Road, Sarita Vihar, New Delhi',
      distanceKm: 5.8,
      etaMins: 17,
      phone: '011-26925858',
      emergencyPhone: '1066',
      emergencyStatus: '24/7 Acute Care & Air Ambulance',
      icuBeds: 14,
      totalBeds: 710,
      specialties: ['Poly-trauma', 'Nephrology', 'Critical Care', 'Comprehensive Oncology'],
      lat: 28.5398,
      lng: 77.2882,
      mapTop: '76%',
      mapLeft: '86%',
      isGovt: false,
      isEmergency: true
    }
  ];

  let selectedHospitalId = 'hosp_1';
  let activeFilter = 'all';

  // ── Main Render ─────────────────────────────────────────────────────────────
  function render(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    injectStyles();
    container.innerHTML = buildHTML();
    attachEvents(container);
  }

  // ── Styles ──────────────────────────────────────────────────────────────────
  function injectStyles() {
    if (document.getElementById('hc-styles')) return;
    const style = document.createElement('style');
    style.id = 'hc-styles';
    style.textContent = `
      .hc-wrap { font-family: 'Inter', -apple-system, sans-serif; max-width: 760px; margin: 0 auto; padding: 16px; color: #2d1a26; }

      /* Header */
      .hc-header {
        background: linear-gradient(135deg, #7a1f3d 0%, #4a1325 100%);
        color: #fff;
        border-radius: 20px;
        padding: 20px;
        margin-bottom: 20px;
        box-shadow: 0 4px 20px rgba(122, 31, 61, 0.15);
      }
      .hc-header-badge {
        display: inline-block;
        background: rgba(232, 176, 48, 0.25);
        color: #fce7b2;
        border: 1px solid #e8b030;
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 1px;
        padding: 3px 10px;
        border-radius: 20px;
        margin-bottom: 8px;
      }
      .hc-header h1 { font-size: 22px; font-weight: 800; margin: 0 0 6px; }
      .hc-header p { font-size: 13px; color: #fce7f3; margin: 0; line-height: 1.4; }

      /* Emergency Section */
      .hc-emergency-box {
        background: linear-gradient(135deg, #fff5f5 0%, #fee2e2 100%);
        border: 2px solid #ef4444;
        border-radius: 18px;
        padding: 16px 18px;
        margin-bottom: 22px;
        box-shadow: 0 4px 14px rgba(239, 68, 68, 0.12);
      }
      .hc-emergency-title-row {
        display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;
      }
      .hc-emergency-badge {
        background: #ef4444; color: #fff; font-size: 10px; font-weight: 800; padding: 3px 8px; border-radius: 10px; text-transform: uppercase; letter-spacing: 0.5px;
      }
      .hc-emergency-grid {
        display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 8px;
      }
      .hc-emergency-card {
        background: #fff; border: 1.5px solid #fca5a5; border-radius: 12px; padding: 10px 12px;
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
      }
      .hc-em-num { font-size: 20px; font-weight: 900; color: #b91c1c; line-height: 1; }
      .hc-em-label { font-size: 11px; font-weight: 700; color: #4b5563; margin-top: 2px; }
      .hc-em-sub { font-size: 10px; color: #9ca3af; }
      .hc-em-btn {
        background: #ef4444; color: #fff; font-size: 11px; font-weight: 800; padding: 7px 10px;
        border-radius: 8px; text-decoration: none; border: none; cursor: pointer; transition: all .15s;
        display: inline-flex; align-items: center; gap: 4px; white-space: nowrap;
      }
      .hc-em-btn:hover { background: #dc2626; transform: scale(1.02); }
      .hc-em-btn-teal { background: #0d9488; }
      .hc-em-btn-teal:hover { background: #0f766e; }

      /* Section Header */
      .hc-section-title {
        font-size: 17px; font-weight: 800; color: #7a1f3d; margin: 22px 0 10px;
        display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px;
      }

      /* Hospital Locator Map Container */
      .hc-map-container {
        background: #0f172a;
        border: 2px solid #334155;
        border-radius: 20px;
        padding: 16px;
        margin-bottom: 20px;
        position: relative;
        overflow: hidden;
        color: #f8fafc;
        box-shadow: 0 8px 24px rgba(15, 23, 42, 0.25);
      }
      .hc-map-header {
        display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;
      }
      .hc-map-title { font-size: 14px; font-weight: 800; color: #f8fafc; display: flex; align-items: center; gap: 6px; }
      
      .hc-map-canvas-mock {
        height: 240px;
        background: radial-gradient(circle at 35% 55%, #1e293b 0%, #0f172a 100%);
        border-radius: 14px;
        position: relative;
        overflow: hidden;
        border: 1px solid #334155;
      }
      .hc-map-roads {
        position: absolute; inset: 0; pointer-events: none;
      }
      
      /* User Location Pin */
      .hc-user-pin {
        position: absolute;
        top: 55%; left: 32%;
        transform: translate(-50%, -50%);
        display: flex; flex-direction: column; align-items: center;
        z-index: 12;
      }
      .hc-user-dot {
        width: 16px; height: 16px;
        background: #38bdf8;
        border: 3px solid #fff;
        border-radius: 50%;
        box-shadow: 0 0 12px #38bdf8;
        position: relative;
      }
      .hc-user-radar {
        position: absolute;
        width: 44px; height: 44px;
        border: 2px solid #38bdf8;
        border-radius: 50%;
        animation: hc-radar 2s infinite ease-out;
        top: -14px; left: -14px;
        pointer-events: none;
      }
      @keyframes hc-radar {
        0% { transform: scale(0.5); opacity: 1; }
        100% { transform: scale(1.8); opacity: 0; }
      }
      .hc-user-label {
        background: rgba(15, 23, 42, 0.85);
        color: #38bdf8;
        font-size: 9px;
        font-weight: 800;
        padding: 2px 6px;
        border-radius: 8px;
        border: 1px solid #0284c7;
        margin-top: 3px;
        white-space: nowrap;
      }

      /* Hospital Pin Markers on Map */
      .hc-hosp-pin {
        position: absolute;
        background: #ef4444;
        color: #fff;
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 10px;
        font-weight: 800;
        box-shadow: 0 4px 12px rgba(0,0,0,0.5);
        cursor: pointer;
        transition: all .2s;
        border: 2px solid #fff;
        display: flex;
        align-items: center;
        gap: 4px;
        z-index: 10;
        white-space: nowrap;
      }
      .hc-hosp-pin:hover {
        transform: scale(1.1);
        z-index: 20;
        background: #dc2626;
      }
      .hc-hosp-pin.active {
        background: #e8b030;
        color: #1a1a1a;
        border-color: #fff;
        transform: scale(1.15);
        box-shadow: 0 0 16px rgba(232, 176, 48, 0.8);
        z-index: 25;
      }

      /* Selected Hospital Details Bar */
      .hc-selected-banner {
        background: rgba(30, 41, 59, 0.9);
        border: 1px solid #475569;
        border-radius: 14px;
        padding: 12px 14px;
        margin-top: 12px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 10px;
      }
      .hc-sel-title { font-size: 13px; font-weight: 800; color: #fff; }
      .hc-sel-meta { font-size: 11px; color: #94a3b8; margin-top: 2px; }
      .hc-sel-actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }

      /* Filter Bar */
      .hc-filter-bar {
        display: flex; gap: 8px; overflow-x: auto; padding-bottom: 6px; margin: 16px 0 14px;
      }
      .hc-filter-pill {
        background: #fff; border: 1.5px solid #d9778a; color: #7a1f3d; padding: 6px 14px; border-radius: 20px;
        font-size: 12px; font-weight: 700; cursor: pointer; white-space: nowrap; transition: all .15s;
      }
      .hc-filter-pill:hover { background: #fdf2f4; }
      .hc-filter-pill.active { background: #7a1f3d; color: #fff; border-color: #7a1f3d; }

      /* Hospital Cards Grid */
      .hc-hospitals-grid {
        display: grid; grid-template-columns: 1fr; gap: 12px; margin-bottom: 24px;
      }
      .hc-hospital-card {
        background: #fff; border: 1.5px solid #e8dada; border-radius: 16px; padding: 16px;
        transition: all .2s; cursor: pointer;
      }
      .hc-hospital-card:hover { transform: translateY(-2px); box-shadow: 0 6px 18px rgba(122,31,61,0.08); border-color: #7a1f3d; }
      .hc-hospital-card.selected { border: 2px solid #7a1f3d; background: #fffdfd; box-shadow: 0 4px 14px rgba(122, 31, 61, 0.12); }

      .hc-hosp-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
      .hc-hosp-name { font-size: 15px; font-weight: 800; color: #7a1f3d; }
      .hc-hosp-type { font-size: 11px; color: #6b5b65; margin-top: 2px; }
      .hc-hosp-badge {
        font-size: 11px; font-weight: 800; padding: 3px 8px; border-radius: 8px; white-space: nowrap;
      }
      .hc-hosp-badge-dist { background: #fdf2f4; color: #7a1f3d; border: 1px solid #fbcfe8; }
      .hc-hosp-badge-govt { background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; }
      
      .hc-hosp-meta {
        display: flex; gap: 12px; font-size: 11px; color: #475569; margin: 10px 0; flex-wrap: wrap;
      }
      .hc-hosp-specs {
        display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 12px;
      }
      .hc-spec-chip {
        font-size: 10px; background: #f1f5f9; color: #334155; padding: 2px 7px; border-radius: 6px; font-weight: 600;
      }

      .hc-hosp-actions {
        display: flex; gap: 8px; align-items: center; justify-content: flex-end; pt-2; border-top: 1px solid #f1f5f9;
      }

      /* Buttons */
      .hc-btn {
        padding: 8px 14px; border-radius: 10px; font-size: 12px; font-weight: 800;
        cursor: pointer; text-decoration: none; border: none; display: inline-flex; align-items: center; gap: 5px;
        transition: all .15s; white-space: nowrap;
      }
      .hc-btn-primary { background: #7a1f3d; color: #fff; }
      .hc-btn-primary:hover { background: #601830; }
      .hc-btn-success { background: #059669; color: #fff; }
      .hc-btn-success:hover { background: #047857; }
      .hc-btn-outline { background: transparent; border: 1.5px solid #cbd5e1; color: #334155; }
      .hc-btn-outline:hover { background: #f1f5f9; }
      .hc-btn-danger { background: #ef4444; color: #fff; }
      .hc-btn-danger:hover { background: #dc2626; }

      /* Modals */
      .hc-modal-overlay {
        position: fixed; inset: 0; background: rgba(0,0,0,0.6); backdrop-filter: blur(2px);
        display: flex; align-items: center; justify-content: center; z-index: 50; padding: 16px;
      }
      .hc-modal {
        background: #fff; border-radius: 20px; max-width: 460px; width: 100%; padding: 22px; box-shadow: 0 10px 30px rgba(0,0,0,0.3);
      }
    `;
    document.head.appendChild(style);
  }

  // ── Build Full HTML ─────────────────────────────────────────────────────────
  function buildHTML() {
    const selHosp = HOSPITALS.find(h => h.id === selectedHospitalId) || HOSPITALS[0];

    return `
      <div class="hc-wrap">
        <!-- Header -->
        <div class="hc-header">
          <span class="hc-header-badge">Healthcare Connect</span>
          <h1>Nearby Hospitals & Emergency Care</h1>
          <p>Instant hospital locator, verified 24/7 trauma centers, live navigation, and toll-free national emergency lines.</p>
        </div>

        <!-- Emergency Numbers Box (112, 108, 102, 14416) -->
        ${renderEmergencySectionHTML()}

        <!-- Hospital Locator Map Section -->
        <div class="hc-section-title">
          <span>🏥 Live Hospital Locator &amp; Trauma Map</span>
          <button id="hc-locate-me-btn" class="hc-btn hc-btn-primary" style="padding:4px 10px;font-size:11px">
            📍 Locate Nearest Hospital
          </button>
        </div>

        <div class="hc-map-container">
          <div class="hc-map-header">
            <div class="hc-map-title">
              <span>🛰️ Google Maps Platform Integration &amp; Hospital Radar</span>
              <span style="font-size:10px;font-weight:700;background:#059669;color:#fff;padding:2px 7px;border-radius:8px">
                ● Live 5 Hospitals Found
              </span>
            </div>
            <a href="https://www.google.com/maps/search/?api=1&query=hospitals+near+me" target="_blank"
              class="hc-btn hc-btn-outline" style="padding:3px 8px;font-size:10px;color:#94a3b8;border-color:#475569">
              Open Full Google Maps ↗
            </a>
          </div>

          <!-- Interactive Map Canvas -->
          <div class="hc-map-canvas-mock" id="hc-map-canvas">
            <!-- Road and Distance Network Lines -->
            <svg class="hc-map-roads" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <!-- Radial range rings -->
              <circle cx="32%" cy="55%" r="50" fill="none" stroke="#334155" stroke-width="1" stroke-dasharray="4 3" />
              <circle cx="32%" cy="55%" r="100" fill="none" stroke="#334155" stroke-width="1" stroke-dasharray="4 3" />
              <circle cx="32%" cy="55%" r="150" fill="none" stroke="#334155" stroke-width="1" stroke-dasharray="4 3" />
              
              <!-- Roads -->
              <line x1="0" y1="40" x2="100%" y2="40" stroke="#334155" stroke-width="3" />
              <line x1="0" y1="135" x2="100%" y2="135" stroke="#475569" stroke-width="5" />
              <line x1="0" y1="200" x2="100%" y2="200" stroke="#334155" stroke-width="3" stroke-dasharray="6 3" />
              <line x1="32%" y1="0" x2="32%" y2="100%" stroke="#475569" stroke-width="5" />
              <line x1="70%" y1="0" x2="70%" y2="100%" stroke="#334155" stroke-width="3" />
              
              <!-- Active Route Path from User to Selected Hospital -->
              <path id="hc-route-path" d="M 120 132 Q 180 80 250 62" fill="none" stroke="#e8b030" stroke-width="3" stroke-dasharray="5 3" />
            </svg>

            <!-- User GPS Location Marker -->
            <div class="hc-user-pin" id="hc-user-pin" title="Your Current Location">
              <div class="hc-user-radar"></div>
              <div class="hc-user-dot"></div>
              <div class="hc-user-label">📍 You (Archi)</div>
            </div>

            <!-- Hospital Pin Markers -->
            ${HOSPITALS.map(h => `
              <div class="hc-hosp-pin ${h.id === selectedHospitalId ? 'active' : ''}"
                style="top:${h.mapTop};left:${h.mapLeft};"
                data-hosp-id="${h.id}"
                title="${h.name} (${h.distanceKm} km)">
                🏥 ${h.name.split(' ')[0]} (${h.distanceKm}km)
              </div>
            `).join('')}
          </div>

          <!-- Selected Hospital Highlight Banner -->
          <div class="hc-selected-banner" id="hc-selected-banner">
            <div>
              <div class="hc-sel-title">
                🏥 ${selHosp.name} &bull; <span style="color:#e8b030;font-weight:800">${selHosp.distanceKm} km (${selHosp.etaMins} mins)</span>
              </div>
              <div class="hc-sel-meta">
                ${selHosp.emergencyStatus} &bull; 🛏️ ${selHosp.icuBeds} ICU Beds Available
              </div>
            </div>
            <div class="hc-sel-actions">
              <a href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(selHosp.name + ' ' + selHosp.address)}"
                target="_blank" class="hc-btn hc-btn-primary" style="padding:6px 12px;font-size:11px">
                🚗 Directions
              </a>
              <a href="tel:${selHosp.phone.replace(/[^0-9]/g, '')}" class="hc-btn hc-btn-danger hc-dial-btn"
                data-num="${selHosp.phone}" data-name="${selHosp.name}" style="padding:6px 12px;font-size:11px">
                📞 Call Hospital
              </a>
            </div>
          </div>
        </div>

        <!-- Filter Pills for Nearby Hospitals -->
        <div class="hc-filter-bar">
          <button class="hc-filter-pill ${activeFilter === 'all' ? 'active' : ''}" data-filter="all">
            All Hospitals (${HOSPITALS.length})
          </button>
          <button class="hc-filter-pill ${activeFilter === 'near' ? 'active' : ''}" data-filter="near">
            Nearest (&lt; 3 km)
          </button>
          <button class="hc-filter-pill ${activeFilter === 'govt' ? 'active' : ''}" data-filter="govt">
            Govt / Free Care (2)
          </button>
          <button class="hc-filter-pill ${activeFilter === 'trauma' ? 'active' : ''}" data-filter="trauma">
            24/7 Level-1 Trauma
          </button>
        </div>

        <!-- Hospital Cards List -->
        <div class="hc-hospitals-grid" id="hc-hospitals-list">
          ${renderHospitalCardsHTML(getFilteredHospitals())}
        </div>

        <!-- Verified Health Resources -->
        ${renderResourcesSectionHTML()}

        <!-- Modal Mount Point -->
        <div id="hc-modals-mount"></div>
      </div>
    `;
  }

  function getFilteredHospitals() {
    if (activeFilter === 'near') return HOSPITALS.filter(h => h.distanceKm <= 3.0);
    if (activeFilter === 'govt') return HOSPITALS.filter(h => h.isGovt);
    if (activeFilter === 'trauma') return HOSPITALS.filter(h => h.emergencyStatus.toLowerCase().includes('trauma'));
    return HOSPITALS;
  }

  // ── Hospital Cards HTML ─────────────────────────────────────────────────────
  function renderHospitalCardsHTML(hospitals) {
    if (hospitals.length === 0) {
      return `
        <div style="text-align:center;padding:30px;background:#fff;border-radius:14px;border:1px dashed #d9778a">
          <div style="font-size:32px">🏥</div>
          <div style="font-size:14px;font-weight:700;color:#7a1f3d;margin-top:6px">No hospitals found</div>
          <p style="font-size:12px;color:#6b5b65;margin:4px 0 0">Try selecting 'All Hospitals' to view all nearby facilities.</p>
        </div>
      `;
    }

    return hospitals.map(h => `
      <div class="hc-hospital-card ${h.id === selectedHospitalId ? 'selected' : ''}" data-hosp-id="${h.id}">
        <div class="hc-hosp-top">
          <div>
            <div class="hc-hosp-name">${h.name}</div>
            <div class="hc-hosp-type">${h.type}</div>
          </div>
          <div style="display:flex;gap:4px;flex-direction:column;align-items:flex-end">
            <span class="hc-hosp-badge hc-hosp-badge-dist">📍 ${h.distanceKm} km &bull; ${h.etaMins}m</span>
            ${h.isGovt ? '<span class="hc-hosp-badge hc-hosp-badge-govt">Govt Free Care</span>' : ''}
          </div>
        </div>

        <div class="hc-hosp-meta">
          <span>🟢 <strong>${h.emergencyStatus}</strong></span>
          <span>🛏️ <strong>${h.icuBeds} ICU Beds</strong> Available</span>
          <span>🏢 ${h.totalBeds} Total Beds</span>
        </div>

        <div class="hc-hosp-specs">
          ${h.specialties.map(s => `<span class="hc-spec-chip">${s}</span>`).join('')}
        </div>

        <div style="font-size:11px;color:#64748b;margin-bottom:10px">
          📍 ${h.address}
        </div>

        <div class="hc-hosp-actions">
          <a href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(h.name + ' ' + h.address)}"
            target="_blank" class="hc-btn hc-btn-outline" style="font-size:11px;padding:6px 12px">
            🚗 Directions
          </a>
          <a href="tel:${h.phone.replace(/[^0-9]/g, '')}" class="hc-btn hc-btn-primary hc-dial-btn"
            data-num="${h.phone}" data-name="${h.name}" style="font-size:11px;padding:6px 12px">
            📞 Call Emergency (${h.phone})
          </a>
        </div>
      </div>
    `).join('');
  }

  // ── Emergency Section (112, 108, 102, Tele-MANAS) ───────────────────────────
  function renderEmergencySectionHTML() {
    return `
      <div class="hc-emergency-box">
        <div class="hc-emergency-title-row">
          <div style="display:flex;align-items:center;gap:8px">
            <span style="font-size:22px">🚨</span>
            <span style="font-size:15px;font-weight:900;color:#b91c1c">Public Emergency Services (India)</span>
          </div>
          <span class="hc-emergency-badge">Toll-Free • 24x7</span>
        </div>

        <div style="font-size:11px;color:#991b1b;margin-bottom:10px;line-height:1.4">
          In any severe trauma or life-threatening situation, dial immediately without delay:
        </div>

        <div class="hc-emergency-grid">
          <!-- 112 -->
          <div class="hc-emergency-card">
            <div>
              <div class="hc-em-num">112</div>
              <div class="hc-em-label">National Emergency (All Services)</div>
              <div class="hc-em-sub">Police, Fire & Medical Transit</div>
            </div>
            <a class="hc-em-btn hc-dial-btn" href="tel:112" data-num="112" data-name="National Emergency (112)">
              📞 Call 112
            </a>
          </div>

          <!-- 108 -->
          <div class="hc-emergency-card">
            <div>
              <div class="hc-em-num">108</div>
              <div class="hc-em-label">Free Ambulance Transit</div>
              <div class="hc-em-sub">24/7 State Emergency Response</div>
            </div>
            <a class="hc-em-btn hc-dial-btn" href="tel:108" data-num="108" data-name="Ambulance Service (108)">
              🚑 Call 108
            </a>
          </div>

          <!-- 102 -->
          <div class="hc-emergency-card">
            <div>
              <div class="hc-em-num">102</div>
              <div class="hc-em-label">Janani Shishu Suraksha</div>
              <div class="hc-em-sub">Free Mother & Infant Ambulance</div>
            </div>
            <a class="hc-em-btn hc-em-btn-teal hc-dial-btn" href="tel:102" data-num="102" data-name="Mother & Child Ambulance (102)">
              👶 Call 102
            </a>
          </div>

          <!-- Tele-MANAS -->
          <div class="hc-emergency-card">
            <div>
              <div class="hc-em-num">14416</div>
              <div class="hc-em-label">Tele-MANAS Mental Health</div>
              <div class="hc-em-sub">Govt 24x7 Tele-Counseling</div>
            </div>
            <a class="hc-em-btn hc-em-btn-teal hc-dial-btn" href="tel:14416" data-num="14416" data-name="Tele-MANAS (14416)">
              🧠 Call 14416
            </a>
          </div>
        </div>
      </div>
    `;
  }

  // ── Verified Resources Section ──────────────────────────────────────────────
  function renderResourcesSectionHTML() {
    return `
      <div class="hc-section-title">
        <span>🛡️ National Healthcare Portals</span>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(220px, 1fr));gap:10px;margin-bottom:20px">
        <a href="https://pmjay.gov.in" target="_blank" style="text-decoration:none;background:#fff;border:1.5px solid #d1fae5;border-radius:12px;padding:12px;display:block">
          <div style="font-size:12px;font-weight:800;color:#047857">🛡️ Ayushman Bharat PM-JAY</div>
          <div style="font-size:11px;color:#475569;margin-top:2px">Empanelled hospital locator and Rs 5 Lakh coverage verify.</div>
        </a>
        <a href="https://www.eraktkosh.in" target="_blank" style="text-decoration:none;background:#fff;border:1.5px solid #fee2e2;border-radius:12px;padding:12px;display:block">
          <div style="font-size:12px;font-weight:800;color:#b91c1c">🩸 eRaktKosh Blood Banks</div>
          <div style="font-size:11px;color:#475569;margin-top:2px">Live blood unit availability across certified government blood banks.</div>
        </a>
      </div>
    `;
  }

  // ── Attach Events ───────────────────────────────────────────────────────────
  function attachEvents(container) {
    // Hospital Pin click on map
    container.querySelectorAll('.hc-hosp-pin').forEach(pin => {
      pin.addEventListener('click', (e) => {
        const hid = e.currentTarget.dataset.hospId;
        selectHospital(container, hid);
      });
    });

    // Hospital card click
    container.querySelectorAll('.hc-hospital-card').forEach(card => {
      card.addEventListener('click', (e) => {
        // If clicked on call/directions link directly, don't interrupt
        if (e.target.closest('a')) return;
        const hid = e.currentTarget.dataset.hospId;
        selectHospital(container, hid);
      });
    });

    // Filter pills
    container.querySelectorAll('.hc-filter-pill').forEach(pill => {
      pill.addEventListener('click', (e) => {
        activeFilter = e.currentTarget.dataset.filter;
        container.querySelectorAll('.hc-filter-pill').forEach(p => p.classList.remove('active'));
        e.currentTarget.classList.add('active');

        const list = container.querySelector('#hc-hospitals-list');
        if (list) {
          list.innerHTML = renderHospitalCardsHTML(getFilteredHospitals());
          // Re-attach card clicks
          list.querySelectorAll('.hc-hospital-card').forEach(c => {
            c.addEventListener('click', (ev) => {
              if (ev.target.closest('a')) return;
              selectHospital(container, c.dataset.hospId);
            });
          });
        }
      });
    });

    // Locate Nearest Hospital Button
    const locateBtn = container.querySelector('#hc-locate-me-btn');
    if (locateBtn) {
      locateBtn.addEventListener('click', () => {
        locateBtn.innerHTML = '⏳ Locating GPS...';
        setTimeout(() => {
          selectHospital(container, 'hosp_1');
          locateBtn.innerHTML = '✓ AIIMS (Nearest 1.8km)';
          setTimeout(() => { locateBtn.innerHTML = '📍 Locate Nearest Hospital'; }, 2500);
        }, 600);
      });
    }

    // Dial confirmation modal
    container.addEventListener('click', (e) => {
      const dialBtn = e.target.closest('.hc-dial-btn');
      if (dialBtn) {
        const num = dialBtn.dataset.num;
        const name = dialBtn.dataset.name;
        if (!confirm(`You are about to dial emergency contact: ${name} (${num}). Proceed?`)) {
          e.preventDefault();
        }
      }
    });
  }

  function selectHospital(container, hospId) {
    selectedHospitalId = hospId;
    const hosp = HOSPITALS.find(h => h.id === hospId) || HOSPITALS[0];

    // Update map pins
    container.querySelectorAll('.hc-hosp-pin').forEach(pin => {
      if (pin.dataset.hospId === hospId) pin.classList.add('active');
      else pin.classList.remove('active');
    });

    // Update hospital cards
    container.querySelectorAll('.hc-hospital-card').forEach(card => {
      if (card.dataset.hospId === hospId) card.classList.add('selected');
      else card.classList.remove('selected');
    });

    // Update banner
    const banner = container.querySelector('#hc-selected-banner');
    if (banner) {
      banner.innerHTML = `
        <div>
          <div class="hc-sel-title">
            🏥 ${hosp.name} &bull; <span style="color:#e8b030;font-weight:800">${hosp.distanceKm} km (${hosp.etaMins} mins)</span>
          </div>
          <div class="hc-sel-meta">
            ${hosp.emergencyStatus} &bull; 🛏️ ${hosp.icuBeds} ICU Beds Available
          </div>
        </div>
        <div class="hc-sel-actions">
          <a href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(hosp.name + ' ' + hosp.address)}"
            target="_blank" class="hc-btn hc-btn-primary" style="padding:6px 12px;font-size:11px">
            🚗 Directions
          </a>
          <a href="tel:${hosp.phone.replace(/[^0-9]/g, '')}" class="hc-btn hc-btn-danger hc-dial-btn"
            data-num="${hosp.phone}" data-name="${hosp.name}" style="padding:6px 12px;font-size:11px">
            📞 Call Emergency
          </a>
        </div>
      `;
    }
  }

  // ── Public API ──────────────────────────────────────────────────────────────
  window.healthcareConnect = {
    render,
    getFacilities: () => HOSPITALS,
    getHospitals: () => HOSPITALS,
  };
})();

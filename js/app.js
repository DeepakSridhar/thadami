/* ======================================================================
   Cadence Web App Prototype — Main Interactive Controller
   Supports desktop web + live Android Companion Preview mode.
   All edits persist in localStorage with zero backend dependencies.
   ====================================================================== */

import { CATEGORIES, HOME_BASES, TRIPS, GETAWAYS } from './data.js';
import {
  computeDaySchedule,
  computeFuelSummary,
  formatDuration,
  buildMarkdownExport,
  buildCustomTrip
} from './engine.js';
import { renderRouteMapSvg } from './map.js';
import {
  searchDestinations,
  fetchDestinationPOIs,
  fetchLiveWeather,
  buildLiveTripFromOSMPois
} from './liveSearch.js';

const STORAGE_KEY = 'cadence_travel_state_v9';

let activeLeafletMap = null;
let dragSourceIdx = null;
let deferredInstallPrompt = null;
let liveSearchState = { query: '', status: '', error: false, results: [], busy: false };

// Register offline Service Worker for Android PWA installability
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

function cloneTrips() {
  return JSON.parse(JSON.stringify(TRIPS));
}

function loadState() {
  const defaults = {
    view: 'itinerary',
    device: 'web',
    activeTripId: 'ca-sfo-bigsur-5d',
    activeDayIdx: 0,
    pace: 'packed',
    carFree: false,
    lightCarry: true,
    dayType: 'weekday',
    mapMode: 'real',
    homeBaseId: 'ca-us',
    exploreCat: 'all',
    exploreSearch: '',
    selectedStopId: 'ca-d1-5',
    checkedItems: { c1: true, sc1: true, hkc1: true, hk8c1: true, cac1: true },
    fuelPrefs: {},
    fuelLogged: {},
    trips: cloneTrips()
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const saved = JSON.parse(raw);
    return {
      ...defaults,
      ...saved,
      trips: { ...cloneTrips(), ...(saved.trips || {}) }
    };
  } catch {
    return defaults;
  }
}

const state = loadState();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

function esc(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getActiveTrip() {
  return state.trips[state.activeTripId] || state.trips['zurich-24h'];
}

function getActiveDay(trip) {
  if (state.activeDayIdx >= trip.days.length) state.activeDayIdx = 0;
  return trip.days[state.activeDayIdx];
}

function toast(msg) {
  const container = document.getElementById('toastContainer');
  container.innerHTML = '';
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 2400);
}

function getModeBadgeClass(mode) {
  if (mode === 'walk') return 'walk';
  if (mode === 'ferry') return 'ferry';
  if (mode === 'cable') return 'cable';
  return '';
}

function renderCatBadge(catKey) {
  const c = CATEGORIES[catKey] || CATEGORIES.sight;
  return `<span class="cat-badge cat-${catKey}">${c.icon} ${esc(c.label)}</span>`;
}

/* ==================== GLOBAL CHROME SYNC ==================== */
function syncChrome(trip, schedule) {
  document.body.classList.toggle('mode-android', state.device === 'android');
  document.body.classList.toggle('mode-web', state.device !== 'android');

  document.getElementById('btnWebView').classList.toggle('active', state.device === 'web');
  document.getElementById('btnAndroidView').classList.toggle('active', state.device === 'android');

  document.getElementById('activeTripPillText').textContent = `${trip.name} · ${trip.type}`;
  document.getElementById('globalCarFreeBtn').classList.toggle('active', state.carFree);
  document.getElementById('carFreeStateText').textContent = state.carFree ? 'ON' : 'OFF';

  const lightBtn = document.getElementById('globalLightCarryBtn');
  if (lightBtn) {
    lightBtn.classList.toggle('active', state.lightCarry);
    document.getElementById('lightCarryStateText').textContent = state.lightCarry ? 'ON' : 'OFF';
  }

  const stopCount = trip.days.reduce((sum, d) => sum + d.stops.length, 0);
  document.getElementById('navStopCount').textContent = stopCount;

  document.querySelectorAll('.nav-item, .bnav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === state.view);
  });

  // Update sidebar Return Anchor card
  const badge = document.getElementById('sideBufferBadge');
  badge.textContent = schedule.bufferLabel;
  badge.className = `safety-badge ${schedule.bufferStatus}`;

  document.getElementById('sideDepartTime').textContent = schedule.mustDepartTime;
  document.getElementById('sideDepartSub').textContent =
    `Depart ${trip.returnHubName} · ${trip.airportBufferMin}m buffer before ${trip.flightDepartTime}`;

  const fill = document.getElementById('sideMeterFill');
  fill.style.width = `${schedule.densityPct}%`;
  fill.className = `safety-meter-fill ${schedule.bufferStatus === 'ok' ? '' : schedule.bufferStatus}`;

  document.getElementById('sideActiveHours').textContent = `${formatDuration(schedule.totalActiveMin)} active`;
  document.getElementById('sideTransitCost').textContent = `${trip.currency} ${schedule.totalCost} est.`;
}

/* ==================== VIEW 1: ITINERARY ==================== */
function renderItinerary(trip, day, schedule, fuelSummary) {
  const recommendedHotel = (trip.exploreCatalog || []).find((p) => p.category === 'hotel')
    || day.stops.find((s) => s.category === 'hotel');

  const dayPills = trip.days.length > 1
    ? `<div class="day-pills">
        ${trip.days.map((d, i) => `
          <button class="seg-btn ${i === state.activeDayIdx ? 'active' : ''}" data-day-idx="${i}">
            ${esc(d.label)}
          </button>`).join('')}
       </div>`
    : `<div class="day-pills"><button class="seg-btn active">${esc(day.label)}</button></div>`;

  const totalBd = Math.max(1, schedule.totalActiveMin + schedule.totalTransitMin);
  const segPct = (val) => `${Math.max(val > 0 ? 4 : 0, Math.round((val / totalBd) * 100))}%`;

  const timelineHtml = schedule.stops.map((s, idx) => {
    const legHtml = s.computedLeg
      ? `<div class="transit-leg">
           <div class="transit-pill">
             <span class="transit-mode-tag ${getModeBadgeClass(s.computedLeg.mode)}">${esc(s.computedLeg.mode)}</span>
             <strong>${esc(s.computedLeg.line)}</strong>
             <span class="mono-num">· ${s.computedLeg.durMin} min</span>
             ${s.computedLeg.cost ? `<span class="mono-num">· ${trip.currency} ${s.computedLeg.cost}</span>` : `<span class="muted">· ${esc(s.computedLeg.note)}</span>`}
           </div>
         </div>`
      : '';

    const extraTag = s.trailStats
      ? `<span class="micro-tag">🥾 ${esc(s.trailStats.distance)} · ${esc(s.trailStats.elevation)}</span>`
      : s.hotelStats
        ? `<span class="micro-tag">🚶 ${esc(s.hotelStats.walkToHub)} · Sleep ${esc(s.hotelStats.sleepScore)}</span>`
        : s.bestWindow
          ? `<span class="micro-tag">⏱ Best: ${esc(s.bestWindow)}</span>`
          : '';

    const hoursBadgeHtml = s.hoursCheck
      ? (s.hoursCheck.status === 'ok'
          ? `<span class="micro-tag open-ok">✓ ${esc(s.hoursCheck.label)}</span>`
          : `<span class="micro-tag open-warn">⚠ ${esc(s.hoursCheck.label)}</span>`)
      : '';

    const extBadgeHtml = s.trailExtension
      ? `<span class="micro-tag ext">⛰ +Trail Ext${s.extensionParent ? ` (${esc(s.extensionParent)})` : ''}</span>`
      : '';

    const hoursAlertHtml = s.hoursCheck && s.hoursCheck.status !== 'ok'
      ? `<div class="hours-alert ${s.hoursCheck.status === 'closed' ? 'closed' : ''}">
           <span>⏰</span>
           <span><strong>${esc(s.hoursCheck.label)}:</strong> ${esc(s.hoursCheck.note)}</span>
         </div>`
      : '';

    const displayCost = s.computedCost != null ? s.computedCost : s.cost;

    return `
      ${legHtml}
      <article class="stop-card ${s.id === state.selectedStopId ? 'selected' : ''}" data-stop-card="${s.id}" draggable="true" data-drag-idx="${idx}">
        <div class="stop-time-col">
          <div class="stop-start">${s.startTime}</div>
          <div class="stop-end">${s.endTime}</div>
          <div class="dur-stepper" title="Adjust duration by 15 minutes">
            <button type="button" class="dur-step-btn" data-dur-idx="${idx}" data-dur-delta="-15" aria-label="Shorten 15 minutes">−</button>
            <div class="stop-dur">${formatDuration(s.computedDur)}</div>
            <button type="button" class="dur-step-btn" data-dur-idx="${idx}" data-dur-delta="15" aria-label="Extend 15 minutes">+</button>
          </div>
        </div>
        <div>
          <div class="stop-top">
            <div>
              <div class="stop-tags">
                ${renderCatBadge(s.category)}
                ${s.carFree ? `<span class="micro-tag">🚆 Car-Free</span>` : `<span class="micro-tag warn">🚗 Drive Req</span>`}
                ${extBadgeHtml}
                ${hoursBadgeHtml}
                ${extraTag}
              </div>
              <h3 class="stop-title" data-open-stop="${s.id}">${s.index}. ${esc(s.title)}</h3>
            </div>
            <div class="stop-actions">
              <button class="btn-icon" data-move="up" data-idx="${idx}" title="Move earlier (or drag card)" ${idx === 0 ? 'disabled' : ''}>↑</button>
              <button class="btn-icon" data-move="down" data-idx="${idx}" title="Move later (or drag card)" ${idx === schedule.stops.length - 1 ? 'disabled' : ''}>↓</button>
              <button class="btn-icon danger" data-remove="${idx}" title="Remove stop">×</button>
            </div>
          </div>
          <p class="stop-desc">${esc(s.desc)}</p>
          ${s.tip ? `<div class="stop-tip"><span>💡</span><span>${esc(s.tip)}</span></div>` : ''}
          ${hoursAlertHtml}
          <div class="stop-footer">
            <span class="mono-num">${displayCost ? `Est. ${trip.currency} ${displayCost}` : 'Free / Pass'} · ★ ${s.rating || 4.8} · ⠿ Drag to reorder</span>
            <button class="btn-secondary btn-sm" data-open-stop="${s.id}">Details &amp; Transit</button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  const flightVariantHtml = trip.flightVariants
    ? `<div class="flight-switch-row" role="group" aria-label="Compare Flight Option">
         <span class="flight-switch-label">Flight Option</span>
         ${trip.flightVariants.map((v) => `
           <button class="flight-variant-btn ${v.id === trip.id ? 'active' : ''}" data-load-trip="${v.id}">
             ${esc(v.label)}
           </button>`).join('')}
       </div>`
    : '';

  const flightStripHtml = trip.flightLegs
    ? `<section class="flight-strip" aria-label="Connected Flight Itinerary">
         <div class="flight-leg-box">
           <span class="flight-code">✈ ${esc(trip.flightLegs.inbound.carrier)} · ${esc(trip.flightLegs.inbound.flight)}</span>
           <span class="flight-route">${esc(trip.flightLegs.inbound.route)}</span>
           <span class="flight-meta">${esc(trip.flightLegs.inbound.duration)}</span>
           ${trip.flightLegs.inbound.altNote ? `<span class="flight-meta" style="color:var(--primary); margin-top:2px;">${esc(trip.flightLegs.inbound.altNote)}</span>` : ''}
         </div>
         <div class="flight-layover-pill">
           <strong>${esc(trip.flightLegs.layover.window)}</strong>
           <span>${esc(trip.flightLegs.layover.label)}</span>
         </div>
         <div class="flight-leg-box right">
           <span class="flight-code">${esc(trip.flightLegs.outbound.carrier)} · ${esc(trip.flightLegs.outbound.flight)} ✈</span>
           <span class="flight-route">${esc(trip.flightLegs.outbound.route)}</span>
           <span class="flight-meta">${esc(trip.flightLegs.outbound.duration)}</span>
         </div>
       </section>${flightVariantHtml}`
    : '';

  const openJawHtml = trip.routeStrategy
    ? `<div class="open-jaw-strip" aria-label="Entry and Exit Hub Routing">
         <div class="open-jaw-route">
           <span class="hub-pill">IN · ${esc(trip.routeStrategy.entryHub)}</span>
           <span class="muted">⟶</span>
           <span class="hub-pill exit">OUT · ${esc(trip.routeStrategy.exitHub)}</span>
         </div>
         <div class="route-logic-tags">
           ${(trip.routeStrategy.tags || []).map((tag) => `<span class="micro-tag open-ok">${esc(tag)}</span>`).join('')}
           ${schedule.earlyWarningCount > 0 ? `<span class="micro-tag open-warn">⏰ ${schedule.earlyWarningCount} hour alert${schedule.earlyWarningCount > 1 ? 's' : ''}</span>` : ''}
         </div>
       </div>`
    : '';

  const skippedBannerHtml = schedule.skippedStops && schedule.skippedStops.length
    ? `<div class="skipped-banner">
         <span>🎒 Light Carry skipped ${schedule.skippedStops.length} locker stop (${esc(schedule.skippedStops.map((st) => st.title).join(', '))})</span>
         <span class="mono-num">Saved ${schedule.savedLockerMin}m · ${trip.currency} ${schedule.savedLockerCost}</span>
       </div>`
    : '';

  const carReqAlertHtml = state.carFree && trip.requiresCar
    ? `<div class="car-req-alert">
         <span>🚗 <strong>Car-Free Conflict:</strong> ${esc(trip.name)} covers Big Sur / Pinnacles / coastal parks with no practical public transit.</span>
         <button class="btn-secondary btn-sm" id="switchHybridCarBtn">Switch Car-Free OFF</button>
       </div>`
    : '';

  const optimizerHtml = trip.optimizerAlert && state.activeDayIdx === 0 && !trip.optimizerAlert.applied
    ? `<div class="optimizer-card">
         <div class="optimizer-head">
           <strong>💡 ${esc(trip.optimizerAlert.title)}</strong>
           <button class="btn-primary btn-sm" id="applyOptimizeBtn">Optimize Day 1 Order</button>
         </div>
         <div>${esc(trip.optimizerAlert.summary)}</div>
       </div>`
    : '';

  return `
    <section class="hero-banner">
      <img src="${trip.heroImage}" alt="${esc(trip.name)} scenic panorama" />
      <div class="hero-scrim"></div>
      <div class="hero-content">
        <div>
          <div class="hero-badges">
            <span class="hero-badge accent">${esc(trip.type)}</span>
            <span class="hero-badge transit">${trip.carFreeScore}% Car-Free Score</span>
            <span class="hero-badge">Gate: ${esc(trip.airportCode)}</span>
          </div>
          <h1 class="hero-title">${esc(trip.name)}</h1>
          <p class="hero-sub">${esc(trip.subtitle)}</p>
        </div>
        <div class="hero-actions">
          <button class="hero-btn" data-switch-trip>Switch Trip</button>
          <button class="hero-btn ghost" data-go-view="map">Open Map</button>
          <button class="hero-btn ghost" data-go-view="explore">+ Add Stop</button>
        </div>
      </div>
    </section>

    ${flightStripHtml}
    ${openJawHtml}
    ${carReqAlertHtml}
    ${optimizerHtml}

    <div class="controls-bar">
      ${dayPills}
      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
        <div class="segmented" role="group" aria-label="Day of Week Hours">
          <button class="seg-btn ${state.dayType === 'weekday' ? 'active' : ''}" data-daytype="weekday">Weekday</button>
          <button class="seg-btn ${state.dayType === 'weekend' ? 'active' : ''}" data-daytype="weekend">Weekend</button>
        </div>
        <div class="segmented" role="group" aria-label="Schedule Pace">
          <button class="seg-btn ${state.pace === 'balanced' ? 'active' : ''}" data-pace="balanced">Balanced</button>
          <button class="seg-btn ${state.pace === 'packed' ? 'active' : ''}" data-pace="packed">Packed</button>
          <button class="seg-btn ${state.pace === 'ultra' ? 'active' : ''}" data-pace="ultra">Ultra-Blitz</button>
        </div>
        <label class="start-time-control" title="Change day start time to auto-recalculate the full itinerary">
          <span>Start</span>
          <input type="time" id="dayStartTimeInput" value="${day.startTime}" />
        </label>
      </div>
    </div>

    <div class="stats-strip">
      <div class="stat-card">
        <div class="stat-label">Active / Packed</div>
        <div class="stat-val">${formatDuration(schedule.totalActiveMin)}</div>
        <div class="stat-note">${schedule.stops.length} curated stops</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Public Transit</div>
        <div class="stat-val">${formatDuration(schedule.totalTransitMin)}</div>
        <div class="stat-note">${state.carFree ? 'Zero car needed' : 'Hybrid mode'}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Trail Distance</div>
        <div class="stat-val">${schedule.totalTrailKm} km</div>
        <div class="stat-note">${schedule.totalTrailKm > 0 ? 'Car-free trailhead' : 'Urban day loop'}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Est. Day Spend</div>
        <div class="stat-val">${trip.currency} ${fuelSummary && !state.carFree ? schedule.totalCost + fuelSummary.dayFuelCost : schedule.totalCost}</div>
        <div class="stat-note">${fuelSummary && !state.carFree ? `Incl. $${fuelSummary.dayFuelCost} gas (${fuelSummary.dayMiles} mi)` : 'Excl. flights · local fares'}</div>
      </div>
    </div>

    <div class="itinerary-grid">
      <div class="timeline-wrap">
        <div class="anchor-row">
          <span class="anchor-time">${esc(day.anchorStart.time)}</span>
          <span>${esc(day.anchorStart.text)}</span>
        </div>

        ${skippedBannerHtml}

        ${timelineHtml}

        <div style="height:12px;"></div>
        <div class="anchor-row return ${schedule.bufferStatus === 'risk' ? 'risk' : ''}">
          <span class="anchor-time">${esc(schedule.mustDepartTime)}</span>
          <span>
            <strong>${esc(schedule.bufferLabel)}:</strong>
            ${esc(day.anchorEnd.text)}
            ${trip.type.includes('Layover')
              ? (schedule.isSameDayDeparture
                  ? ` · Finishes ${schedule.lastEndTime} (${schedule.marginMin >= 0 ? `${formatDuration(schedule.marginMin)} cushion before cutoff` : `${formatDuration(Math.abs(schedule.marginMin))} behind cutoff!`})`
                  : ` · Ends ${schedule.lastEndTime} (${formatDuration(Math.max(0, schedule.marginMin))} rest/overnight)`)
              : ''}
          </span>
        </div>
      </div>

      <aside class="side-stack">
        <div class="panel-card">
          <h3>
            <span>Time-Density Breakdown</span>
            <span class="mono-num muted" style="font-size:12px;">${schedule.densityPct}% full</span>
          </h3>
          <div class="density-bar">
            <div class="density-seg" style="width:${segPct(schedule.breakdown.sight)}; background:#5E4380;" title="Sightseeing"></div>
            <div class="density-seg" style="width:${segPct(schedule.breakdown.hike)}; background:#1E6B47;" title="Hiking"></div>
            <div class="density-seg" style="width:${segPct(schedule.breakdown.scenic)}; background:#C8572D;" title="Scenic"></div>
            <div class="density-seg" style="width:${segPct(schedule.breakdown.food)}; background:#B5434F;" title="Quick Fuel"></div>
            <div class="density-seg" style="width:${segPct(schedule.breakdown.hotel)}; background:#A96F12;" title="Hotel Base"></div>
            <div class="density-seg" style="width:${segPct(schedule.totalTransitMin)}; background:#1D5A9E;" title="Transit"></div>
          </div>
          <div class="density-legend">
            <div class="legend-item"><span class="legend-swatch" style="background:#1E6B47;"></span>Hiking · ${formatDuration(schedule.breakdown.hike)}</div>
            <div class="legend-item"><span class="legend-swatch" style="background:#C8572D;"></span>Scenic · ${formatDuration(schedule.breakdown.scenic)}</div>
            <div class="legend-item"><span class="legend-swatch" style="background:#5E4380;"></span>Sights · ${formatDuration(schedule.breakdown.sight)}</div>
            <div class="legend-item"><span class="legend-swatch" style="background:#1D5A9E;"></span>Transit · ${formatDuration(schedule.totalTransitMin)}</div>
            <div class="legend-item"><span class="legend-swatch" style="background:#B5434F;"></span>Food · ${formatDuration(schedule.breakdown.food)}</div>
            <div class="legend-item"><span class="legend-swatch" style="background:#A96F12;"></span>Stay · ${formatDuration(schedule.breakdown.hotel)}</div>
          </div>
        </div>

        ${fuelSummary && !state.carFree ? `
          <div class="panel-card fuel-card">
            <h3>
              <span>⛽ Gas Cost Tracker</span>
              <span class="mono-num muted" style="font-size:11.5px;">${fuelSummary.tanksNeeded} tank${fuelSummary.tanksNeeded > 1 ? 's' : ''}</span>
            </h3>
            <div class="fuel-inputs">
              <div class="fuel-input-box">
                <label for="fuelMilesInput">Miles</label>
                <input type="number" id="fuelMilesInput" min="10" max="5000" step="5" value="${fuelSummary.totalMiles}" />
              </div>
              <div class="fuel-input-box">
                <label for="fuelMpgInput">MPG</label>
                <input type="number" id="fuelMpgInput" min="10" max="120" step="1" value="${fuelSummary.mpg}" />
              </div>
              <div class="fuel-input-box">
                <label for="fuelPriceInput">$/Gal</label>
                <input type="number" id="fuelPriceInput" min="1" max="12" step="0.1" value="${fuelSummary.pricePerGal.toFixed(2)}" />
              </div>
            </div>
            <div class="fuel-summary-grid">
              <div class="fuel-stat">
                <span>Trip Gas Total</span>
                <strong>$${fuelSummary.totalFuelCost}</strong>
              </div>
              <div class="fuel-stat">
                <span>Today (${fuelSummary.dayMiles} mi)</span>
                <strong>$${fuelSummary.dayFuelCost} · ${fuelSummary.totalGallons} gal</strong>
              </div>
            </div>
            <div class="fuel-savings-pill">
              💡 Saves ~$${fuelSummary.estSavings} vs Big Sur ($7.20+/gal) &amp; SFO airport traps!
            </div>
            <div class="fuel-stop-list">
              ${fuelSummary.fuelStops.map((fs) => {
                const logged = !!state.fuelLogged[fs.id];
                const isToday = fs.dayNum === day.dayNum;
                return `
                  <div class="fuel-stop-row ${logged ? 'logged' : ''}">
                    <label style="display:flex; gap:7px; align-items:flex-start; cursor:pointer; flex:1; min-width:0;">
                      <input type="checkbox" data-fuel-check="${fs.id}" ${logged ? 'checked' : ''} style="margin-top:2px; accent-color:var(--hike);" />
                      <div style="min-width:0;">
                        <div class="fuel-stop-name">D${fs.dayNum}: ${esc(fs.name)}</div>
                        <div class="fuel-stop-meta"><strong class="mono-num">~$${fs.pricePerGal.toFixed(2)}/gal</strong> · ${esc(fs.tip)}</div>
                      </div>
                    </label>
                    <div class="fuel-stop-actions">
                      ${isToday
                        ? `<button class="btn-secondary btn-sm" data-add-fuel-stop="${fs.id}" title="Insert 10m fill-up stop into today's timeline">+ Plan</button>`
                        : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}

        <div class="panel-card">
          <h3><span>🎫 Transit Pass Hack</span></h3>
          <p style="margin:0; font-size:13px; color:var(--ink-2);">${esc(trip.passTip)}</p>
        </div>

        ${recommendedHotel ? `
          <div class="panel-card">
            <h3>
              <span>Smart-Hub Stay Pick</span>
              <button class="btn-secondary btn-sm" data-go-view="explore" data-explore-cat="hotel">More</button>
            </h3>
            <div class="mini-hotel-card">
              <img src="${recommendedHotel.image || 'assets/hotel-stay.jpg'}" alt="${esc(recommendedHotel.title)}" />
              <div style="min-width:0;">
                <div style="font-weight:700; font-size:13.5px; color:var(--ink);">${esc(recommendedHotel.title)}</div>
                <div style="font-size:12px; color:var(--muted); margin:2px 0;">${esc(recommendedHotel.subtitle || (recommendedHotel.hotelStats ? recommendedHotel.hotelStats.walkToHub : 'Direct airport rail hub'))}</div>
                <div class="mono-num" style="font-size:11.5px; color:var(--hotel); font-weight:700;">★ ${recommendedHotel.rating || 4.8} · ${esc(recommendedHotel.priceLabel || `${trip.currency} ${recommendedHotel.cost || 195}/nt`)}</div>
              </div>
            </div>
          </div>
        ` : ''}

        <div class="panel-card">
          <h3><span>${state.lightCarry || trip.noBagStorage ? '🎒 Light Carry · No Bag Storage' : '🧳 Luggage Lockers'}</span></h3>
          ${state.lightCarry
            ? `<p style="margin:0 0 10px; font-size:12.5px; color:var(--hike); background:var(--hike-soft); padding:8px 10px; border-radius:var(--radius-sm); font-weight:600;">${esc(trip.noBagNote || `Light Carry ON: locker stops are auto-skipped so you save detour time${schedule.savedLockerMin ? ` (${schedule.savedLockerMin}m & ${trip.currency} ${schedule.savedLockerCost} saved!)` : ''}.`)}</p>`
            : ''}
          <div class="locker-box">
            ${(trip.luggageLockers || []).map((l) => `
              <div class="locker-row">
                <div>
                  <strong style="color:var(--ink); display:block;">${esc(l.location)}</strong>
                  <span class="muted" style="font-size:11.5px;">${esc(l.hours)}</span>
                </div>
                <span class="mono-num" style="font-weight:600; white-space:nowrap;">${esc(l.price)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </aside>
    </div>
  `;
}

/* ==================== VIEW 2: TRIP PLANNER ==================== */
function renderPlan() {
  const presetIds = Object.keys(state.trips);
  return `
    <div class="page-head">
      <div>
        <div class="page-eyebrow">Smart Generator · Live Search Enabled</div>
        <h1 class="page-title">Build a Packed Stay or Layover</h1>
        <p class="page-desc">Search <strong>any destination worldwide</strong> for real hotels, hikes, viewpoints, cafés, fuel &amp; live weather — zero API keys needed.</p>
      </div>
    </div>

    <section class="live-search-box" aria-label="Live Destination Search">
      <div class="live-search-head">
        <div>
          <strong style="font-size:15px; color:var(--ink);">🌐 Live Destination Search (OpenStreetMap + Open-Meteo)</strong>
          <div class="muted" style="font-size:12.5px;">Try: <em>Banff</em>, <em>Kyoto</em>, <em>Reykjavik</em>, <em>Sedona</em>, <em>Edinburgh</em>, or <em>Vancouver</em></div>
        </div>
        <span class="cat-badge cat-hike">Free · Zero API Key</span>
      </div>
      <form class="live-search-row" id="liveSearchForm">
        <input type="search" id="liveSearchInput" placeholder="Search any city, national park, or airport hub…" value="${esc(liveSearchState.query)}" required />
        <button type="submit" class="btn-primary" id="liveSearchBtn" ${liveSearchState.busy ? 'disabled' : ''}>${liveSearchState.busy ? 'Searching…' : 'Search Live'}</button>
      </form>
      ${liveSearchState.status ? `<div class="live-status-msg ${liveSearchState.error ? 'err' : ''}">${esc(liveSearchState.status)}</div>` : ''}
      ${liveSearchState.results.length ? `
        <div class="live-results-list">
          ${liveSearchState.results.map((r, i) => `
            <div class="live-result-item">
              <div style="min-width:0;">
                <div class="live-result-title">${esc(r.shortName)}${r.region ? `, ${esc(r.region)}` : ''}${r.country ? ` · ${esc(r.country)}` : ''}</div>
                <div class="live-result-sub">${esc(r.displayName)} (${r.lat.toFixed(3)}, ${r.lng.toFixed(3)})</div>
              </div>
              <button type="button" class="btn-primary btn-sm" data-build-live-idx="${i}" ${liveSearchState.busy ? 'disabled' : ''}>Build Live Itinerary →</button>
            </div>
          `).join('')}
        </div>
      ` : ''}
    </section>

    <div class="planner-layout">
      <form class="panel-card" id="customPlanForm">
        <h3><span>Create Custom Itinerary</span></h3>
        <div class="form-grid">
          <div class="field full">
            <label for="cpCity">Destination City or Region</label>
            <input type="text" id="cpCity" placeholder="e.g., Reykjavik, Vancouver, Edinburgh, Banff" value="Reykjavik" required />
          </div>
          <div class="field">
            <label for="cpMode">Stay Type</label>
            <select id="cpMode">
              <option value="24h" selected>24h Layover (Airport-Anchored)</option>
              <option value="48h">48h Weekend Sprint</option>
              <option value="weekend">3-Day Long Weekend Escape</option>
            </select>
          </div>
          <div class="field">
            <label for="cpBuffer">Airport Return Buffer</label>
            <select id="cpBuffer">
              <option value="60">60 min (Domestic / Carry-on)</option>
              <option value="90" selected>90 min (Standard Safe)</option>
              <option value="120">120 min (International Peak)</option>
            </select>
          </div>
          <div class="field">
            <label for="cpStart">Start Exploring Time</label>
            <input type="time" id="cpStart" value="09:00" />
          </div>
          <div class="field">
            <label for="cpFlight">Next-Day Flight / Departure</label>
            <input type="time" id="cpFlight" value="09:15" />
          </div>
          <div class="field full">
            <label>Priorities to Pack In</label>
            <div class="interest-chips" id="interestChips">
              <button type="button" class="interest-chip active" data-interest="sight">🏛️ Sightseeing</button>
              <button type="button" class="interest-chip active" data-interest="hike">🥾 Hiking &amp; Trails</button>
              <button type="button" class="interest-chip active" data-interest="scenic">🌄 Scenic Viewpoints</button>
              <button type="button" class="interest-chip active" data-interest="food">☕ Quick Fuel</button>
              <button type="button" class="interest-chip active" data-interest="hotel">🛏️ Hub Hotel</button>
            </div>
          </div>
          <div class="field full" style="flex-direction:row; align-items:center; justify-content:space-between; padding:10px 12px; background:var(--transit-soft); border-radius:var(--radius-md); border:1px solid var(--transit-border);">
            <div>
              <strong style="color:var(--transit); font-size:13px;">Car-Free / Public Transit Only</strong>
              <div style="font-size:11.5px; color:var(--ink-2);">Only select trailheads &amp; hotels reachable via rail, bus, tram, or ferry.</div>
            </div>
            <input type="checkbox" id="cpCarFree" ${state.carFree ? 'checked' : ''} style="width:18px; height:18px; accent-color:var(--transit);" />
          </div>
          <div class="field full" style="margin-top:6px;">
            <button type="submit" class="btn-primary" style="width:100%; padding:12px;">Generate Packed Itinerary →</button>
          </div>
        </div>
      </form>

      <div>
        <h2 class="section-title">Curated Ready-to-Go Templates</h2>
        <div class="preset-grid">
          ${presetIds.map((id) => {
            const t = state.trips[id];
            return `
              <button class="preset-card ${id === state.activeTripId ? 'active' : ''}" data-load-trip="${id}">
                <img src="${t.heroImage}" alt="${esc(t.name)}" />
                <div style="min-width:0;">
                  <div class="stop-tags" style="margin-bottom:4px;">
                    <span class="cat-badge cat-transit">${esc(t.type)}</span>
                    <span class="micro-tag">${t.carFreeScore}% Car-Free</span>
                  </div>
                  <div class="preset-title">${esc(t.name)}</div>
                  <div class="preset-meta">${esc(t.subtitle)}</div>
                  <span style="font-size:12px; font-weight:700; color:var(--primary);">Load Itinerary →</span>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

/* ==================== VIEW 3: EXPLORE PICKS ==================== */
function renderExplore(trip) {
  const pool = [
    ...(trip.exploreCatalog || []),
    ...trip.days[0].stops.map((s) => ({
      ...s,
      subtitle: s.desc.slice(0, 72) + (s.desc.length > 72 ? '…' : ''),
      priceLabel: s.cost ? `${trip.currency} ${s.cost}` : 'Free / Pass',
      metrics: s.trailStats
        ? [s.trailStats.distance, s.trailStats.elevation, s.trailStats.difficulty]
        : s.hotelStats
          ? [s.hotelStats.walkToHub, `Sleep ${s.hotelStats.sleepScore}`, s.hotelStats.tier]
          : [formatDuration(s.durationMin), s.carFree ? 'Car-Free' : 'Hybrid'],
      inItinerary: true
    }))
  ];

  const q = state.exploreSearch.trim().toLowerCase();
  const filtered = pool.filter((item) => {
    if (state.exploreCat !== 'all' && item.category !== state.exploreCat) return false;
    if (state.carFree && item.carFree === false) return false;
    if (q && !`${item.title} ${item.subtitle || ''} ${item.desc || ''}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const cats = [
    ['all', 'All Picks'],
    ['hotel', '🛏️ Hotels'],
    ['hike', '🥾 Hiking & Trails'],
    ['scenic', '🌄 Scenic Places'],
    ['sight', '🏛️ Sightseeing'],
    ['food', '☕ Quick Fuel']
  ];

  return `
    <div class="page-head">
      <div>
        <div class="page-eyebrow">${esc(trip.name)} · Curated Discovery</div>
        <h1 class="page-title">Hotels, Trails &amp; Scenic Picks</h1>
        <p class="page-desc">Every suggestion is scored for transit-hub proximity, trailhead accessibility, and scenic payoff per hour.</p>
      </div>
    </div>

    <div class="filter-bar">
      <div class="filter-pills">
        ${cats.map(([key, label]) => `
          <button class="filter-pill ${state.exploreCat === key ? 'active' : ''}" data-explore-cat="${key}">${label}</button>
        `).join('')}
      </div>
      <input type="search" class="search-input" id="exploreSearchInput" placeholder="Search trails, hotels, spots…" value="${esc(state.exploreSearch)}" />
    </div>

    ${filtered.length === 0
      ? `<div class="panel-card" style="text-align:center; padding:42px;">
           <h3 style="justify-content:center;">No matching picks yet</h3>
           <p class="muted">Try switching category to "All Picks" or clearing your search.</p>
         </div>`
      : `<div class="explore-grid">
          ${filtered.map((item) => `
            <article class="place-card">
              <div class="place-media">
                <img src="${item.image || trip.heroImage}" alt="${esc(item.title)}" />
                <div class="place-cat-float">${renderCatBadge(item.category)}</div>
                <div class="place-score">★ ${item.rating || 4.8}</div>
              </div>
              <div class="place-body">
                <h3 class="place-title">${esc(item.title)}</h3>
                <p class="place-sub">${esc(item.subtitle || '')}</p>
                <div class="place-metrics">
                  ${(item.metrics || []).map((m) => `<span class="micro-tag">${esc(m)}</span>`).join('')}
                </div>
                <div class="place-foot">
                  <span class="mono-num" style="font-weight:700; font-size:12.5px;">${esc(item.priceLabel || 'Free')}</span>
                  ${item.inItinerary
                    ? `<span class="cat-badge cat-hike">✓ In Plan</span>`
                    : `<button class="btn-primary btn-sm" data-add-pick="${esc(item.id)}">+ Add to Day</button>`}
                </div>
              </div>
            </article>
          `).join('')}
        </div>`}
  `;
}

/* ==================== VIEW 4: MAP & TRANSIT ==================== */
function renderMap(trip, day, schedule) {
  const activeStop = schedule.stops.find((s) => s.id === state.selectedStopId) || schedule.stops[0];
  const hasGps = schedule.stops.some((s) => typeof s.lat === 'number' && typeof s.lng === 'number');
  const useReal = state.mapMode === 'real' && hasGps && typeof window.L !== 'undefined';

  return `
    <div class="page-head">
      <div>
        <div class="page-eyebrow">${esc(trip.name)} · Route &amp; Transfers</div>
        <h1 class="page-title">${useReal ? 'Interactive GPS Map (OpenStreetMap)' : 'Map & Public Transit Flow'}</h1>
        <p class="page-desc">${useReal ? 'Real GPS pins & route polyline powered by Leaflet + OpenStreetMap — click any marker or stop card to inspect.' : 'Interactive schematic transit map — click any numbered pin or stop card to inspect transfer mode, time, and walking ring.'}</p>
      </div>
    </div>

    <div class="map-layout">
      <div class="map-card">
        <div class="map-toolbar">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <strong style="font-size:13.5px;">${esc(day.label)}</strong>
            ${trip.days.length > 1 ? `<div class="segmented">${trip.days.map((d, i) => `<button class="seg-btn ${i === state.activeDayIdx ? 'active' : ''}" data-day-idx="${i}">D${d.dayNum}</button>`).join('')}</div>` : ''}
          </div>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            ${hasGps ? `<div class="map-mode-toggle">
              <button class="seg-btn ${state.mapMode === 'real' ? 'active' : ''}" data-map-mode="real">Real Map</button>
              <button class="seg-btn ${state.mapMode === 'schematic' ? 'active' : ''}" data-map-mode="schematic">Schematic</button>
            </div>` : ''}
            <span class="cat-badge cat-transit">${trip.requiresCar ? 'Drive Route' : state.carFree ? 'Car-Free Transit' : 'Hybrid Mode'}</span>
          </div>
        </div>
        ${useReal
          ? `<div id="realLeafletMap" class="real-map-container"></div>`
          : `<div class="map-canvas-wrap" id="mapCanvasWrap">${renderRouteMapSvg(trip, schedule.stops, activeStop ? activeStop.id : null)}</div>`}
        <div class="map-legend">
          <span class="map-legend-item"><span class="line-swatch" style="background:#1D5A9E;"></span>Rail / Express</span>
          <span class="map-legend-item"><span class="line-swatch" style="background:#0E697A;"></span>Ferry / Steamer</span>
          <span class="map-legend-item"><span class="line-swatch" style="background:#1E6B47;"></span>Bus / Shuttle</span>
          <span class="map-legend-item"><span class="line-swatch" style="background:#C8572D;"></span>Drive / Scenic</span>
          <span class="map-legend-item"><span class="line-swatch" style="background:#5E4380;"></span>Walk</span>
        </div>
      </div>

      <aside class="side-stack">
        ${activeStop ? `
          <div class="panel-card">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
              ${renderCatBadge(activeStop.category)}
              <span class="mono-num" style="font-size:12px; font-weight:700; color:var(--primary);">${activeStop.startTime}–${activeStop.endTime}</span>
            </div>
            <h3 style="font-size:16px; margin-bottom:5px;">${activeStop.index}. ${esc(activeStop.title)}</h3>
            <p style="margin:0 0 10px; font-size:13px; color:var(--ink-2);">${esc(activeStop.desc)}</p>
            ${activeStop.computedLeg ? `
              <div class="stop-tip" style="border-left-color:var(--transit); background:var(--transit-soft);">
                <span>🚆</span>
                <span><strong>Incoming leg:</strong> ${esc(activeStop.computedLeg.line)} (${activeStop.computedLeg.durMin} min) — ${esc(activeStop.computedLeg.note)}</span>
              </div>
            ` : ''}
            ${activeStop.trailStats ? `
              <div style="margin-top:8px; font-size:12px; color:var(--hike); font-weight:600;">
                🥾 ${esc(activeStop.trailStats.distance)} · ${esc(activeStop.trailStats.elevation)} · ${esc(activeStop.trailStats.difficulty)}
              </div>
            ` : ''}
          </div>
        ` : ''}

        <div class="panel-card">
          <h3><span>Stop Sequence</span><span class="muted" style="font-size:11.5px;">Click to highlight</span></h3>
          <div class="route-stop-list">
            ${schedule.stops.map((s) => `
              <button class="route-stop-btn ${activeStop && s.id === activeStop.id ? 'active' : ''}" data-map-select="${s.id}">
                <span class="stop-num-circle" style="background:${(CATEGORIES[s.category] || CATEGORIES.sight).color};">${s.index}</span>
                <div style="min-width:0; flex:1;">
                  <div style="font-weight:700; font-size:13px; color:var(--ink); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(s.title)}</div>
                  <div class="mono-num muted" style="font-size:11px;">${s.startTime} · ${formatDuration(s.computedDur)}</div>
                </div>
              </button>
            `).join('')}
          </div>
        </div>
      </aside>
    </div>
  `;
}

/* ==================== VIEW 5: WEEKEND ESCAPES ==================== */
function renderGetaways() {
  const activeBase = HOME_BASES.find((b) => b.id === state.homeBaseId) || HOME_BASES[0];
  const localMatches = GETAWAYS.filter((g) => g.baseId === activeBase.id);
  const others = GETAWAYS.filter((g) => g.baseId !== activeBase.id);

  const renderCard = (g, isLocal) => `
    <article class="getaway-card">
      <div class="getaway-hero">
        <img src="${g.image}" alt="${esc(g.title)}" />
        <div class="place-cat-float">
          <span class="cat-badge ${isLocal ? 'cat-hike' : 'cat-transit'}">${isLocal ? '📍 Local Escape' : 'Featured Escape'}</span>
        </div>
        <div class="place-score">${esc(g.season)}</div>
      </div>
      <div class="getaway-body">
        <div class="stop-tags">
          <span class="micro-tag">🚆 ${esc(g.carFreeLabel)}</span>
          <span class="micro-tag">${esc(g.duration)}</span>
        </div>
        <h3 style="font-family:var(--font-display); font-size:20px; margin:4px 0 4px;">${esc(g.title)}</h3>
        <div style="font-size:12.5px; color:var(--transit); font-weight:600; margin-bottom:8px;">${esc(g.distance)}</div>
        <div style="font-size:12.5px; color:var(--ink-2);"><strong>Top Hike:</strong> ${esc(g.topHike)}</div>
        <div style="font-size:12.5px; color:var(--ink-2); margin-top:2px;"><strong>Stay Base:</strong> ${esc(g.hotelBase)}</div>
        <ul class="getaway-highlights">
          ${g.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}
        </ul>
        <div class="place-foot">
          <span class="muted" style="font-size:12px;">${g.tripId ? 'Full day-by-day plan ready' : 'Auto-builds full route'}</span>
          <button class="btn-primary btn-sm" data-open-getaway="${g.id}">Load Itinerary →</button>
        </div>
      </div>
    </article>
  `;

  return `
    <div class="page-head">
      <div>
        <div class="page-eyebrow">Home State / Country Mode</div>
        <h1 class="page-title">Weekend &amp; Long Weekend Escapes</h1>
        <p class="page-desc">Set your home region once and discover high-payoff 2–4 day getaways ranked for car-free transit, trails, and smart hotel bases.</p>
      </div>
    </div>

    <div class="home-base-banner">
      <div>
        <div style="font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.07em; color:var(--primary);">Your Home Base</div>
        <div style="font-family:var(--font-display); font-size:21px; font-weight:600;">${esc(activeBase.label)}</div>
      </div>
      <div class="field" style="min-width:250px;">
        <select id="homeBaseSelect" aria-label="Change home state or country">
          ${HOME_BASES.map((b) => `<option value="${b.id}" ${b.id === activeBase.id ? 'selected' : ''}>${esc(b.label)}</option>`).join('')}
        </select>
      </div>
    </div>

    <h2 class="section-title">Best Escapes Near ${esc(activeBase.region)}</h2>
    <div class="getaway-grid" style="margin-bottom:28px;">
      ${localMatches.map((g) => renderCard(g, true)).join('')}
    </div>

    <h2 class="section-title">Other Inspiring Regions</h2>
    <div class="getaway-grid">
      ${others.slice(0, 3).map((g) => renderCard(g, false)).join('')}
    </div>
  `;
}

/* ==================== VIEW 6: KIT, EXPORT & ROADMAP ==================== */
function renderKit(trip, day, schedule, fuelSummary) {
  const list = trip.checklist || [];
  const doneCount = list.filter((i) => state.checkedItems[i.id]).length;
  const pct = list.length ? Math.round((doneCount / list.length) * 100) : 0;
  const mdPreview = buildMarkdownExport(trip, schedule, day.label, state.carFree, fuelSummary);

  return `
    <div class="page-head">
      <div>
        <div class="page-eyebrow">Ready to Roll · ${esc(trip.name)}</div>
        <h1 class="page-title">Prep Kit, Export &amp; Android Path</h1>
        <p class="page-desc">Keep your layover checklist ticked off, export offline copies, or review how this prototype evolves into your Android app.</p>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn-secondary" id="installPwaBtn">Install Android App</button>
        <button class="btn-secondary" id="printPlanBtn">Print / Save PDF</button>
        <button class="btn-primary" id="downloadMdBtn">Download Markdown</button>
      </div>
    </div>

    <div class="kit-grid">
      <div class="side-stack">
        <div class="panel-card">
          <h3>
            <span>Layover &amp; Trail Checklist</span>
            <span class="mono-num" style="color:var(--primary); font-size:12.5px;">${doneCount}/${list.length} (${pct}%)</span>
          </h3>
          <div class="safety-meter" style="margin-bottom:14px;">
            <div class="safety-meter-fill" style="width:${pct}%"></div>
          </div>
          <div class="checklist">
            ${list.map((item) => {
              const checked = !!state.checkedItems[item.id];
              return `
                <label class="check-row ${checked ? 'done' : ''}">
                  <input type="checkbox" data-check-id="${item.id}" ${checked ? 'checked' : ''} />
                  <div>
                    <span class="micro-tag" style="margin-bottom:4px;">${esc(item.cat)}</span>
                    <div class="check-text" style="font-size:13.5px; color:var(--ink);">${esc(item.text)}</div>
                  </div>
                </label>
              `;
            }).join('')}
          </div>
        </div>

        <div class="panel-card">
          <h3><span>Web → Android App Roadmap</span></h3>
          <div class="roadmap-steps">
            <div class="roadmap-step">
              <span class="step-badge">NOW</span>
              <div>
                <strong>Interactive Web Prototype (v1)</strong>
                <div class="muted" style="font-size:12.5px;">Refine itinerary UX, pace math, car-free filtering, map layout &amp; hotel/hike scoring right here.</div>
              </div>
            </div>
            <div class="roadmap-step">
              <span class="step-badge next">NEXT</span>
              <div>
                <strong>Live APIs &amp; Real Transit Data</strong>
                <div class="muted" style="font-size:12.5px;">Hook live Google Maps/OTP/SBB transit routing, real-time flight delay buffers, weather &amp; hotel pricing.</div>
              </div>
            </div>
            <div class="roadmap-step">
              <span class="step-badge next">APK</span>
              <div>
                <strong>Android Companion App (Capacitor / PWA)</strong>
                <div class="muted" style="font-size:12.5px;">Package the exact responsive UI with offline tile caching, boarding-time push alarms, and Google Wallet transit deep links.</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="side-stack">
        <div class="panel-card">
          <h3>
            <span>Offline Itinerary Export</span>
            <button class="btn-secondary btn-sm" id="copyMdBtn">Copy</button>
          </h3>
          <div class="export-preview">${esc(mdPreview)}</div>
          <div style="display:flex; gap:8px; margin-top:12px;">
            <button class="btn-secondary btn-sm" id="downloadJsonBtn">Export JSON</button>
            <button class="btn-secondary btn-sm" id="resetDemoBtn">Reset Demo Data</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

/* ==================== MODALS ==================== */
function openTripSwitcher() {
  const grid = document.getElementById('tripSwitcherGrid');
  grid.innerHTML = Object.values(state.trips).map((t) => `
    <button class="preset-card ${t.id === state.activeTripId ? 'active' : ''}" data-load-trip="${t.id}" style="grid-template-columns:1fr; gap:8px;">
      <img src="${t.heroImage}" alt="${esc(t.name)}" style="width:100%; height:110px;" />
      <div>
        <div class="stop-tags">
          <span class="cat-badge cat-transit">${esc(t.type)}</span>
          <span class="micro-tag">${t.carFreeScore}% Car-Free</span>
        </div>
        <div class="preset-title">${esc(t.name)}</div>
        <div class="preset-meta" style="margin-bottom:0;">${esc(t.subtitle)}</div>
      </div>
    </button>
  `).join('');
  grid.querySelectorAll('[data-load-trip]').forEach((btn) => {
    btn.onclick = () => {
      state.activeTripId = btn.dataset.loadTrip;
      state.activeDayIdx = 0;
      const next = getActiveTrip();
      state.selectedStopId = next.days[0]?.stops[0]?.id || null;
      state.view = 'itinerary';
      document.getElementById('tripModalBackdrop').classList.add('hidden');
      toast(`Loaded ${next.name} (${next.type})`);
      render();
    };
  });
  document.getElementById('tripModalBackdrop').classList.remove('hidden');
}

function openStopDetail(stopId) {
  const trip = getActiveTrip();
  const day = getActiveDay(trip);
  const schedule = computeDaySchedule(trip, day, {
    pace: state.pace,
    carFree: state.carFree,
    lightCarry: state.lightCarry,
    dayType: state.dayType
  });
  const stop = schedule.stops.find((s) => s.id === stopId);
  if (!stop) return;

  const detailEntries = stop.details ? Object.entries(stop.details) : [];
  const body = document.getElementById('detailModalBody');
  body.innerHTML = `
    <div class="modal-head">
      <div>
        <div class="stop-tags">${renderCatBadge(stop.category)} <span class="micro-tag mono-num">${stop.startTime}–${stop.endTime}</span></div>
        <h2 id="detailModalTitle" style="font-size:22px;">${esc(stop.title)}</h2>
      </div>
      <button class="icon-close" id="closeDetailModal" aria-label="Close">×</button>
    </div>
    <img class="detail-hero-img" src="${stop.image || trip.heroImage}" alt="${esc(stop.title)}" />
    <p style="font-size:14px; color:var(--ink-2); margin:0 0 12px;">${esc(stop.desc)}</p>

    ${stop.computedLeg ? `
      <div class="stop-tip" style="border-left-color:var(--transit); background:var(--transit-soft); margin-bottom:12px;">
        <span>🚆</span>
        <span><strong>Transit to this stop:</strong> ${esc(stop.computedLeg.line)} · ${stop.computedLeg.durMin} min — ${esc(stop.computedLeg.note)}</span>
      </div>
    ` : ''}

    ${stop.trailStats ? `
      <div class="detail-grid">
        <div class="detail-cell"><span>Distance</span><strong>${esc(stop.trailStats.distance)}</strong></div>
        <div class="detail-cell"><span>Elevation</span><strong>${esc(stop.trailStats.elevation)}</strong></div>
        <div class="detail-cell"><span>Difficulty</span><strong>${esc(stop.trailStats.difficulty)}</strong></div>
        <div class="detail-cell"><span>Trailhead</span><strong>${esc(stop.trailStats.trailhead)}</strong></div>
      </div>
    ` : ''}

    ${stop.hotelStats ? `
      <div class="detail-grid">
        <div class="detail-cell"><span>Hub Walk</span><strong>${esc(stop.hotelStats.walkToHub)}</strong></div>
        <div class="detail-cell"><span>Sleep Score</span><strong>${esc(stop.hotelStats.sleepScore)}</strong></div>
        <div class="detail-cell"><span>Tier</span><strong>${esc(stop.hotelStats.tier)}</strong></div>
        <div class="detail-cell"><span>Late Check-In</span><strong>${esc(stop.hotelStats.lateCheckIn)}</strong></div>
      </div>
    ` : ''}

    ${detailEntries.length ? `
      <div class="detail-grid">
        ${detailEntries.map(([k, v]) => `
          <div class="detail-cell"><span>${esc(k.replace(/([A-Z])/g, ' $1'))}</span><strong>${esc(v)}</strong></div>
        `).join('')}
      </div>
    ` : ''}

    ${stop.tip ? `<div class="stop-tip"><span>💡</span><span><strong>Pro Tip:</strong> ${esc(stop.tip)}</span></div>` : ''}
    <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:16px;">
      <button class="btn-secondary" id="viewStopOnMapBtn" data-id="${stop.id}">Show on Map</button>
      <button class="btn-primary" id="doneDetailBtn">Done</button>
    </div>
  `;

  document.getElementById('detailModalBackdrop').classList.remove('hidden');
  document.getElementById('closeDetailModal').onclick = () => document.getElementById('detailModalBackdrop').classList.add('hidden');
  document.getElementById('doneDetailBtn').onclick = () => document.getElementById('detailModalBackdrop').classList.add('hidden');
  document.getElementById('viewStopOnMapBtn').onclick = () => {
    state.selectedStopId = stop.id;
    state.view = 'map';
    document.getElementById('detailModalBackdrop').classList.add('hidden');
    render();
  };
}

/* ==================== DOWNLOAD HELPER ==================== */
function downloadFile(name, content, type = 'text/plain') {
  const blob = new Blob([content], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ==================== MAIN RENDER ==================== */
function render() {
  const trip = getActiveTrip();
  const day = getActiveDay(trip);
  const schedule = computeDaySchedule(trip, day, {
    pace: state.pace,
    carFree: state.carFree,
    lightCarry: state.lightCarry,
    dayType: state.dayType
  });
  const fuelSummary = computeFuelSummary(trip, state.activeDayIdx, state.fuelPrefs[trip.id] || {});

  syncChrome(trip, schedule);

  const main = document.getElementById('mainContent');
  if (state.view === 'itinerary') main.innerHTML = renderItinerary(trip, day, schedule, fuelSummary);
  else if (state.view === 'plan') main.innerHTML = renderPlan();
  else if (state.view === 'explore') main.innerHTML = renderExplore(trip);
  else if (state.view === 'map') main.innerHTML = renderMap(trip, day, schedule);
  else if (state.view === 'getaways') main.innerHTML = renderGetaways();
  else if (state.view === 'kit') main.innerHTML = renderKit(trip, day, schedule, fuelSummary);

  // Clean up previous Leaflet instance if navigating away
  if (activeLeafletMap) {
    activeLeafletMap.remove();
    activeLeafletMap = null;
  }

  bindDynamicHandlers(trip, day, schedule, fuelSummary);

  // Initialize Real Leaflet OSM Map when active
  if (state.view === 'map' && state.mapMode === 'real' && typeof window.L !== 'undefined') {
    const el = document.getElementById('realLeafletMap');
    const gpsStops = schedule.stops.filter((s) => typeof s.lat === 'number' && typeof s.lng === 'number');
    if (el && gpsStops.length) {
      activeLeafletMap = window.L.map(el, { scrollWheelZoom: false });
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(activeLeafletMap);

      const coords = gpsStops.map((s) => [s.lat, s.lng]);
      window.L.polyline(coords, {
        color: '#0F5A4A',
        weight: 4,
        opacity: 0.85,
        dashArray: '8 6'
      }).addTo(activeLeafletMap);

      gpsStops.forEach((s) => {
        const cat = CATEGORIES[s.category] || CATEGORIES.sight;
        const active = s.id === state.selectedStopId;
        const icon = window.L.divIcon({
          className: '',
          html: `<div style="width:${active ? 32 : 26}px;height:${active ? 32 : 26}px;border-radius:50%;background:${cat.color};color:#fff;font-family:JetBrains Mono,monospace;font-size:${active ? 13 : 11}px;font-weight:700;display:flex;align-items:center;justify-content:center;border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.28);">${s.index}</div>`,
          iconSize: [active ? 32 : 26, active ? 32 : 26],
          iconAnchor: [active ? 16 : 13, active ? 16 : 13]
        });
        const marker = window.L.marker([s.lat, s.lng], { icon }).addTo(activeLeafletMap);
        marker.bindPopup(`<strong>${s.index}. ${esc(s.title)}</strong><br/>${s.startTime}–${s.endTime}`);
        marker.on('click', () => {
          state.selectedStopId = s.id;
          render();
        });
        if (active) marker.openPopup();
      });

      // Plot strategic fueling stations on the real map (skip duplicates already added as timeline stops)
      if (fuelSummary && !state.carFree) {
        fuelSummary.fuelStops.forEach((fs) => {
          if (typeof fs.lat !== 'number' || typeof fs.lng !== 'number') return;
          if (schedule.stops.some((st) => st.id === `stop-${fs.id}`)) return;
          const gasIcon = window.L.divIcon({
            className: '',
            html: `<div style="padding:3px 7px;border-radius:999px;background:#A96F12;color:#fff;font-family:JetBrains Mono,monospace;font-size:10px;font-weight:700;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.28);white-space:nowrap;">⛽ $${fs.pricePerGal.toFixed(2)}</div>`,
            iconSize: [68, 22],
            iconAnchor: [34, 11]
          });
          const gm = window.L.marker([fs.lat, fs.lng], { icon: gasIcon }).addTo(activeLeafletMap);
          gm.bindPopup(`<strong>⛽ D${fs.dayNum}: ${esc(fs.name)}</strong><br/>~$${fs.pricePerGal.toFixed(2)}/gal · ${esc(fs.tip)}`);
        });
      }

      const bounds = window.L.latLngBounds(coords);
      activeLeafletMap.fitBounds(bounds, { padding: [46, 46] });
    }
  }

  saveState();
}

function bindDynamicHandlers(trip, day, schedule, fuelSummary) {
  // Gas Cost Tracker live inputs
  ['fuelMilesInput', 'fuelMpgInput', 'fuelPriceInput'].forEach((id) => {
    const inp = document.getElementById(id);
    if (!inp) return;
    inp.onchange = () => {
      const cur = state.fuelPrefs[trip.id] || {};
      state.fuelPrefs[trip.id] = {
        miles: Number(document.getElementById('fuelMilesInput')?.value ?? cur.miles),
        mpg: Number(document.getElementById('fuelMpgInput')?.value ?? cur.mpg),
        pricePerGal: Number(document.getElementById('fuelPriceInput')?.value ?? cur.pricePerGal)
      };
      toast('Updated trip gas cost estimate');
      render();
    };
  });

  // Fueling stop completion checkboxes
  document.querySelectorAll('[data-fuel-check]').forEach((box) => {
    box.onchange = () => {
      state.fuelLogged[box.dataset.fuelCheck] = box.checked;
      render();
    };
  });

  // Insert strategic fueling stop directly into today's timeline
  document.querySelectorAll('[data-add-fuel-stop]').forEach((btn) => {
    btn.onclick = () => {
      const fs = (trip.fuelProfile?.fuelStops || []).find((f) => f.id === btn.dataset.addFuelStop);
      if (!fs) return;
      const already = day.stops.some((s) => s.id === `stop-${fs.id}`);
      if (already) {
        toast('Fuel stop is already in today’s timeline');
        return;
      }
      const fuelStopObj = {
        id: `stop-${fs.id}`,
        title: `⛽ Fuel: ${fs.name}`,
        category: 'transit',
        durationMin: fs.durationMin || 10,
        cost: Math.round((fuelSummary ? (fuelSummary.dayMiles / fuelSummary.mpg) : 5) * fs.pricePerGal),
        carFree: false,
        lat: fs.lat,
        lng: fs.lng,
        mapX: 36,
        mapY: 16,
        legFromPrev: { mode: 'car', line: 'Quick Detour', durMin: 5, cost: 0, note: `~$${fs.pricePerGal.toFixed(2)}/gal top-off` },
        desc: fs.tip,
        tip: 'Keep receipt for rental return verification (fill within 10 mi of SFO on Day 5).',
        image: 'assets/bigsur.jpg',
        rating: 4.8
      };
      // Add early on Day 1 or before last stop on Day 5
      if (day.dayNum === 1) day.stops.unshift(fuelStopObj);
      else day.stops.push(fuelStopObj);
      toast(`Added "${fs.name}" to Day ${day.dayNum} timeline`);
      render();
    };
  });
  // Day switching
  document.querySelectorAll('[data-day-idx]').forEach((btn) => {
    btn.onclick = () => {
      state.activeDayIdx = Number(btn.dataset.dayIdx);
      const nextDay = trip.days[state.activeDayIdx];
      state.selectedStopId = nextDay.stops[0]?.id || null;
      render();
    };
  });

  // Day-of-week selector (Weekday / Weekend opening hours & fares)
  document.querySelectorAll('[data-daytype]').forEach((btn) => {
    btn.onclick = () => {
      state.dayType = btn.dataset.daytype;
      toast(state.dayType === 'weekend' ? 'Weekend hours & fares applied' : 'Weekday hours & fares applied');
      render();
    };
  });

  // Pace selector
  document.querySelectorAll('[data-pace]').forEach((btn) => {
    btn.onclick = () => {
      state.pace = btn.dataset.pace;
      toast(`Schedule pace set to ${btn.textContent}`);
      render();
    };
  });

  // Start time live recalculation
  const startInput = document.getElementById('dayStartTimeInput');
  if (startInput) {
    startInput.onchange = () => {
      day.startTime = startInput.value || '09:00';
      toast(`Timeline recalculated from ${day.startTime}`);
      render();
    };
  }

  // Car-Free conflict quick switch
  const hybridBtn = document.getElementById('switchHybridCarBtn');
  if (hybridBtn) {
    hybridBtn.onclick = () => {
      state.carFree = false;
      toast('Switched to Rental Car / Hybrid mode');
      render();
    };
  }

  // Smart Day 1 Route Optimizer button
  const optBtn = document.getElementById('applyOptimizeBtn');
  if (optBtn && trip.optimizerAlert && trip.optimizerAlert.applyDay1Order) {
    optBtn.onclick = () => {
      const orderIds = trip.optimizerAlert.applyDay1Order;
      const d1 = trip.days[0];
      const byId = new Map(d1.stops.map((s) => [s.id, s]));
      const reordered = orderIds.map((id) => byId.get(id)).filter(Boolean);
      const remaining = d1.stops.filter((s) => !orderIds.includes(s.id));
      d1.stops = [...reordered, ...remaining];
      // Update realistic North→South Highway 1 driving times!
      const driveFixes = {
        'ca-d1-4': { durMin: 125, line: 'US-101 → Monterey / 17-Mile Dr', note: 'Optimized North→South entry!' },
        'ca-d1-2': { durMin: 12, line: 'Carmel Gate Exit', note: 'Right next to 17-Mile Drive!' },
        'ca-d1-3': { durMin: 18, line: 'Hwy 1 South (10 mi)', note: 'Zero backtracking!' },
        'ca-d1-1': { durMin: 35, line: 'Hwy 1 South', note: 'Direct south to Big Sur' },
        'ca-d1-5': { durMin: 12, line: 'Hwy 1 → Sycamore Cyn Rd', note: 'Short hop to Keyhole Arch sunset!' }
      };
      d1.stops.forEach((st) => {
        if (driveFixes[st.id] && st.legFromPrev) {
          st.legFromPrev = { ...st.legFromPrev, ...driveFixes[st.id] };
        }
      });
      trip.optimizerAlert.applied = true;
      toast('Optimized Day 1 North→South! Saved ~90m on Hwy 1');
      render();
    };
  }

  // Inline duration steppers (-15m / +15m)
  document.querySelectorAll('[data-dur-idx]').forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const idx = Number(btn.dataset.durIdx);
      const delta = Number(btn.dataset.durDelta);
      const stop = day.stops[idx];
      if (!stop) return;
      stop.durationMin = Math.max(20, (stop.durationMin || 60) + delta);
      toast(`${delta > 0 ? '+' : ''}${delta}m → ${stop.title} (${formatDuration(stop.durationMin)})`);
      render();
    };
  });

  // Drag-and-drop stop reordering
  document.querySelectorAll('.stop-card[draggable="true"]').forEach((card) => {
    card.addEventListener('dragstart', (e) => {
      dragSourceIdx = Number(card.dataset.dragIdx);
      card.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
    });
    card.addEventListener('dragend', () => {
      dragSourceIdx = null;
      document.querySelectorAll('.stop-card').forEach((c) => c.classList.remove('dragging', 'drag-over'));
    });
    card.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (dragSourceIdx === null || dragSourceIdx === Number(card.dataset.dragIdx)) return;
      card.classList.add('drag-over');
    });
    card.addEventListener('dragleave', () => {
      card.classList.remove('drag-over');
    });
    card.addEventListener('drop', (e) => {
      e.preventDefault();
      card.classList.remove('drag-over');
      const targetIdx = Number(card.dataset.dragIdx);
      if (dragSourceIdx === null || dragSourceIdx === targetIdx) return;
      const [moved] = day.stops.splice(dragSourceIdx, 1);
      day.stops.splice(targetIdx, 0, moved);
      dragSourceIdx = null;
      toast(`Moved "${moved.title}"`);
      render();
    });
  });

  // Real Map vs Schematic Map toggle
  document.querySelectorAll('[data-map-mode]').forEach((btn) => {
    btn.onclick = () => {
      state.mapMode = btn.dataset.mapMode;
      render();
    };
  });

  // Stop reorder / remove / details
  document.querySelectorAll('[data-move]').forEach((btn) => {
    btn.onclick = () => {
      const idx = Number(btn.dataset.idx);
      const dir = btn.dataset.move === 'up' ? -1 : 1;
      const target = idx + dir;
      if (target < 0 || target >= day.stops.length) return;
      const arr = day.stops;
      [arr[idx], arr[target]] = [arr[target], arr[idx]];
      toast('Updated stop order & transit times');
      render();
    };
  });

  document.querySelectorAll('[data-remove]').forEach((btn) => {
    btn.onclick = () => {
      const idx = Number(btn.dataset.remove);
      const removed = day.stops.splice(idx, 1);
      toast(`Removed "${removed[0]?.title || 'stop'}"`);
      render();
    };
  });

  document.querySelectorAll('[data-open-stop]').forEach((el) => {
    el.onclick = () => {
      state.selectedStopId = el.dataset.openStop;
      openStopDetail(el.dataset.openStop);
    };
  });

  document.querySelectorAll('[data-switch-trip]').forEach((btn) => {
    btn.onclick = openTripSwitcher;
  });

  document.querySelectorAll('[data-go-view]').forEach((btn) => {
    btn.onclick = () => {
      state.view = btn.dataset.goView;
      if (btn.dataset.exploreCat) state.exploreCat = btn.dataset.exploreCat;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
  });

  // Load trip preset
  document.querySelectorAll('[data-load-trip]').forEach((btn) => {
    btn.onclick = () => {
      state.activeTripId = btn.dataset.loadTrip;
      state.activeDayIdx = 0;
      const next = getActiveTrip();
      state.selectedStopId = next.days[0]?.stops[0]?.id || null;
      state.view = 'itinerary';
      document.getElementById('tripModalBackdrop').classList.add('hidden');
      toast(`Loaded ${next.name} (${next.type})`);
      render();
    };
  });

  // Live Worldwide Destination Search (Nominatim + Overpass + Open-Meteo)
  const liveForm = document.getElementById('liveSearchForm');
  if (liveForm) {
    liveForm.onsubmit = async (e) => {
      e.preventDefault();
      const q = (document.getElementById('liveSearchInput')?.value || '').trim();
      if (!q) return;
      liveSearchState = { query: q, status: `Searching OpenStreetMap for "${q}"…`, error: false, results: [], busy: true };
      render();
      try {
        const results = await searchDestinations(q);
        if (!results.length) {
          liveSearchState = { query: q, status: `No destinations found for "${q}". Try a city or park name.`, error: true, results: [], busy: false };
        } else {
          liveSearchState = { query: q, status: `Found ${results.length} matching place${results.length > 1 ? 's' : ''}. Pick one to pull real hikes, hotels, viewpoints & live weather!`, error: false, results, busy: false };
        }
      } catch {
        liveSearchState = { query: q, status: 'Could not reach OpenStreetMap right now. Check connection or use the offline generator below.', error: true, results: [], busy: false };
      }
      render();
    };
  }

  document.querySelectorAll('[data-build-live-idx]').forEach((btn) => {
    btn.onclick = async () => {
      const place = liveSearchState.results[Number(btn.dataset.buildLiveIdx)];
      if (!place) return;
      const mode = document.getElementById('cpMode')?.value || '24h';
      const bufferMin = document.getElementById('cpBuffer')?.value || 90;
      const startTime = document.getElementById('cpStart')?.value || '09:00';
      const flightTime = document.getElementById('cpFlight')?.value || '09:15';
      const carFree = document.getElementById('cpCarFree')?.checked ?? state.carFree;
      const interests = Array.from(document.querySelectorAll('#interestChips .interest-chip.active')).map((c) => c.dataset.interest);
      const finalInterests = interests.length ? interests : ['sight', 'hike', 'scenic', 'food', 'hotel'];

      liveSearchState = { ...liveSearchState, busy: true, status: `Fetching real hotels, viewpoints, peaks, fuel & weather around ${place.shortName}…`, error: false };
      render();

      try {
        const [pois, weather] = await Promise.all([
          fetchDestinationPOIs(place.lat, place.lng, carFree ? 10000 : 18000, place.shortName),
          fetchLiveWeather(place.lat, place.lng)
        ]);
        const liveTrip = buildLiveTripFromOSMPois({
          place, pois, weather, mode, startTime, flightTime, bufferMin, carFree, interests: finalInterests
        });
        state.trips[liveTrip.id] = liveTrip;
        state.activeTripId = liveTrip.id;
        state.activeDayIdx = 0;
        state.carFree = carFree;
        state.mapMode = 'real';
        state.selectedStopId = liveTrip.days[0].stops[0]?.id || null;
        liveSearchState = { query: '', status: '', error: false, results: [], busy: false };
        state.view = 'itinerary';
        toast(`Built live itinerary for ${place.shortName} (${liveTrip.days[0].stops.length} real stops!)`);
        render();
      } catch {
        // Clean fallback to offline generator if Overpass times out
        const fallback = buildCustomTrip({ city: place.shortName, mode, startTime, flightTime, bufferMin, interests: finalInterests, carFree });
        state.trips[fallback.id] = fallback;
        state.activeTripId = fallback.id;
        state.activeDayIdx = 0;
        state.carFree = carFree;
        state.selectedStopId = fallback.days[0].stops[0]?.id || null;
        liveSearchState = { query: '', status: '', error: false, results: [], busy: false };
        state.view = 'itinerary';
        toast(`Overpass busy — created starter plan for ${place.shortName}`);
        render();
      }
    };
  });

  // Custom trip builder
  document.querySelectorAll('#interestChips .interest-chip').forEach((chip) => {
    chip.onclick = () => chip.classList.toggle('active');
  });

  const planForm = document.getElementById('customPlanForm');
  if (planForm) {
    planForm.onsubmit = (e) => {
      e.preventDefault();
      const city = document.getElementById('cpCity').value.trim() || 'Reykjavik';
      const mode = document.getElementById('cpMode').value;
      const bufferMin = document.getElementById('cpBuffer').value;
      const startTime = document.getElementById('cpStart').value;
      const flightTime = document.getElementById('cpFlight').value;
      const carFree = document.getElementById('cpCarFree').checked;
      const interests = Array.from(document.querySelectorAll('#interestChips .interest-chip.active')).map((c) => c.dataset.interest);

      const newTrip = buildCustomTrip({ city, mode, startTime, flightTime, bufferMin, interests, carFree });
      state.trips[newTrip.id] = newTrip;
      state.activeTripId = newTrip.id;
      state.activeDayIdx = 0;
      state.carFree = carFree;
      state.selectedStopId = newTrip.days[0].stops[0]?.id || null;
      state.view = 'itinerary';
      toast(`Generated packed ${city} itinerary!`);
      render();
    };
  }

  // Explore filters & add stop
  document.querySelectorAll('[data-explore-cat]').forEach((btn) => {
    btn.onclick = () => {
      state.exploreCat = btn.dataset.exploreCat;
      render();
    };
  });

  const searchInput = document.getElementById('exploreSearchInput');
  if (searchInput) {
    searchInput.oninput = (e) => {
      state.exploreSearch = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const next = document.getElementById('exploreSearchInput');
      if (next) {
        next.focus();
        next.setSelectionRange(pos, pos);
      }
    };
  }

  document.querySelectorAll('[data-add-pick]').forEach((btn) => {
    btn.onclick = () => {
      const pick = (trip.exploreCatalog || []).find((p) => p.id === btn.dataset.addPick);
      if (!pick) return;
      const newStop = {
        id: `added-${Date.now()}`,
        title: pick.title,
        category: pick.category,
        durationMin: pick.durationMin || 60,
        cost: parseInt(String(pick.priceLabel || '0').replace(/\D/g, ''), 10) || 0,
        carFree: pick.carFree !== false,
        mapX: 38 + Math.round(Math.random() * 34),
        mapY: 32 + Math.round(Math.random() * 36),
        legFromPrev: { mode: 'tram', line: 'Local Transit', durMin: 16, cost: 0, note: 'Added from Explore Picks' },
        desc: pick.desc,
        tip: pick.tip,
        image: pick.image,
        rating: pick.rating
      };
      day.stops.push(newStop);
      state.selectedStopId = newStop.id;
      toast(`Added "${pick.title}" to ${day.label}!`);
      state.view = 'itinerary';
      render();
    };
  });

  // Map selection sync
  document.querySelectorAll('[data-map-select], .map-node').forEach((el) => {
    el.onclick = () => {
      const id = el.dataset.mapSelect || el.dataset.stopId;
      if (id) {
        state.selectedStopId = id;
        render();
      }
    };
  });

  // Getaways base switcher & load
  const baseSelect = document.getElementById('homeBaseSelect');
  if (baseSelect) {
    baseSelect.onchange = () => {
      state.homeBaseId = baseSelect.value;
      render();
    };
  }

  document.querySelectorAll('[data-open-getaway]').forEach((btn) => {
    btn.onclick = () => {
      const gw = GETAWAYS.find((g) => g.id === btn.dataset.openGetaway);
      if (!gw) return;
      if (gw.tripId && state.trips[gw.tripId]) {
        state.activeTripId = gw.tripId;
        state.activeDayIdx = 0;
        state.view = 'itinerary';
        toast(`Loaded ${gw.title}`);
        render();
      } else {
        const gen = buildCustomTrip({
          city: gw.title.split('&')[0].trim(),
          mode: 'weekend',
          startTime: '08:30',
          flightTime: '19:30',
          bufferMin: 60,
          interests: ['hike', 'scenic', 'sight', 'food', 'hotel'],
          carFree: gw.carFree
        });
        state.trips[gen.id] = gen;
        state.activeTripId = gen.id;
        state.activeDayIdx = 0;
        state.view = 'itinerary';
        toast(`Created weekend escape: ${gw.title}`);
        render();
      }
    };
  });

  // Kit checklist & export actions
  document.querySelectorAll('[data-check-id]').forEach((box) => {
    box.onchange = () => {
      state.checkedItems[box.dataset.checkId] = box.checked;
      render();
    };
  });

  const mdContent = buildMarkdownExport(trip, schedule, day.label, state.carFree, fuelSummary);
  const installBtn = document.getElementById('installPwaBtn');
  if (installBtn) {
    installBtn.onclick = async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        toast(choice.outcome === 'accepted' ? 'Installing Cadence!' : 'Install dismissed');
        deferredInstallPrompt = null;
      } else {
        toast('On Android Chrome: tap ⋮ → Install app / Add to Home screen');
      }
    };
  }

  const printBtn = document.getElementById('printPlanBtn');
  if (printBtn) printBtn.onclick = () => window.print();

  const dlMd = document.getElementById('downloadMdBtn');
  if (dlMd) dlMd.onclick = () => {
    downloadFile(`${trip.id}-itinerary.md`, mdContent, 'text/markdown');
    toast('Downloaded Markdown itinerary');
  };

  const copyMd = document.getElementById('copyMdBtn');
  if (copyMd) copyMd.onclick = async () => {
    try {
      await navigator.clipboard.writeText(mdContent);
      toast('Copied itinerary to clipboard');
    } catch {
      toast('Select preview text to copy');
    }
  };

  const dlJson = document.getElementById('downloadJsonBtn');
  if (dlJson) dlJson.onclick = () => {
    downloadFile(`${trip.id}-itinerary.json`, JSON.stringify(trip, null, 2), 'application/json');
    toast('Exported trip JSON');
  };

  const resetBtn = document.getElementById('resetDemoBtn');
  if (resetBtn) resetBtn.onclick = () => {
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  };
}

/* ==================== GLOBAL LISTENERS ==================== */
document.querySelectorAll('[data-view]').forEach((btn) => {
  btn.onclick = () => {
    state.view = btn.dataset.view;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
});

document.getElementById('activeTripPill').onclick = openTripSwitcher;
document.getElementById('closeTripModal').onclick = () => document.getElementById('tripModalBackdrop').classList.add('hidden');
document.getElementById('tripModalBackdrop').onclick = (e) => {
  if (e.target.id === 'tripModalBackdrop') e.target.classList.add('hidden');
};
document.getElementById('detailModalBackdrop').onclick = (e) => {
  if (e.target.id === 'detailModalBackdrop') e.target.classList.add('hidden');
};

document.getElementById('globalCarFreeBtn').onclick = () => {
  state.carFree = !state.carFree;
  toast(state.carFree ? 'Car-Free mode ON — public transit only' : 'Car-Free mode OFF — hybrid travel enabled');
  render();
};

document.getElementById('globalLightCarryBtn').onclick = () => {
  state.lightCarry = !state.lightCarry;
  toast(state.lightCarry ? 'Light Carry ON — skipping locker stops' : 'Light Carry OFF — showing locker drops');
  render();
};

document.querySelectorAll('.device-btn').forEach((btn) => {
  btn.onclick = () => {
    state.device = btn.dataset.device;
    toast(state.device === 'android' ? 'Android Companion Preview enabled' : 'Desktop Web view restored');
    render();
  };
});

document.getElementById('topExportBtn').onclick = () => {
  state.view = 'kit';
  render();
};

// Initial render
render();

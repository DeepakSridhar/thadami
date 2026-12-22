/* ======================================================================
   Cadence Interactive SVG Transit & Route Map
   Zero external CDN dependency — crisp schematic alpine/city map with
   color-coded public transit legs, walking rings, hiking zones & click sync.
   ====================================================================== */

import { CATEGORIES } from './data.js';

function getModeColor(mode) {
  if (mode === 'ferry') return '#0E697A';
  if (mode === 'cable') return '#C8572D';
  if (mode === 'walk') return '#5E4380';
  if (mode === 'bus') return '#1E6B47';
  if (mode === 'tram') return '#A96F12';
  if (mode === 'car') return '#6E7278';
  return '#1D5A9E';
}

export function renderRouteMapSvg(trip, stops, selectedStopId) {
  const W = 800;
  const H = 500;

  const toX = (p) => Math.round(((p ?? 50) / 100) * W);
  const toY = (p) => Math.round(((p ?? 50) / 100) * H);

  // Subtle decorative topographic contours & water polygon tailored by map feel
  const isCoast = ['seattle-24h', 'wa-san-juan-3d', 'lisbon-24h', 'hkg-lax-maa', 'hkg-cx881-14h'].includes(trip.id);

  const waterShape = isCoast
    ? `<path d="M0,330 Q180,295 310,360 T620,385 L800,340 L800,500 L0,500 Z" fill="#D4E8EC" opacity="0.82"/>
       <path d="M0,330 Q180,295 310,360 T620,385 L800,340" stroke="#9AC4CE" stroke-width="2" fill="none"/>`
    : `<path d="M440,310 Q560,290 660,355 T800,415 L800,500 L530,500 Q460,415 440,310 Z" fill="#D4E8EC" opacity="0.82"/>
       <path d="M440,310 Q560,290 660,355 T800,415" stroke="#9AC4CE" stroke-width="2" fill="none"/>`;

  // Route segments
  let legPaths = '';
  for (let i = 1; i < stops.length; i++) {
    const prev = stops[i - 1];
    const curr = stops[i];
    const x1 = toX(prev.mapX);
    const y1 = toY(prev.mapY);
    const x2 = toX(curr.mapX);
    const y2 = toY(curr.mapY);
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2 - (i % 2 === 0 ? 22 : -18);
    const mode = curr.computedLeg ? curr.computedLeg.mode : 'rail';
    const col = getModeColor(mode);
    const isActiveLeg = curr.id === selectedStopId || prev.id === selectedStopId;

    legPaths += `
      <path d="M${x1},${y1} Q${mx},${my} ${x2},${y2}"
        stroke="${col}"
        stroke-width="${isActiveLeg ? 5.5 : 3.5}"
        stroke-linecap="round"
        fill="none"
        opacity="${isActiveLeg ? 0.96 : 0.72}"
        ${isActiveLeg ? 'stroke-dasharray="9 5" class="active-route-line"' : mode === 'walk' ? 'stroke-dasharray="4 5"' : ''}
      />
    `;

    // Mid-point transit time pill (slightly offset perpendicularly to avoid pin label overlap)
    if (curr.computedLeg) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / len;
      const ny = dx / len;
      const lx = 0.25 * x1 + 0.5 * mx + 0.25 * x2 + nx * 16;
      const ly = 0.25 * y1 + 0.5 * my + 0.25 * y2 + ny * 16;
      const label = `${curr.computedLeg.durMin}m`;
      legPaths += `
        <g transform="translate(${lx}, ${ly})">
          <rect x="-17" y="-9" width="34" height="18" rx="9" fill="#FFFFFF" stroke="${col}" stroke-width="1.3" opacity="0.96"/>
          <text x="0" y="3.2" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.2" font-weight="700" fill="${col}">${label}</text>
        </g>
      `;
    }
  }

  // Stop nodes
  const nodes = stops.map((s) => {
    const x = toX(s.mapX);
    const y = toY(s.mapY);
    const cat = CATEGORIES[s.category] || CATEGORIES.sight;
    const active = s.id === selectedStopId;
    const shortName = s.title.length > 18 ? s.title.slice(0, 17) + '…' : s.title;
    const pillW = active ? 136 : 112;
    const labelOffsetY = y > 370 ? -30 : 27;

    return `
      <g class="map-node" data-stop-id="${s.id}" transform="translate(${x}, ${y})" style="cursor:pointer;">
        ${active ? `<circle r="27" fill="${cat.color}" opacity="0.16" />` : ''}
        <circle r="${active ? 17 : 13.5}" fill="#FFFFFF" stroke="${cat.color}" stroke-width="${active ? 3.5 : 2.5}" />
        <circle r="${active ? 11.5 : 9.2}" fill="${cat.color}" />
        <text x="0" y="4" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="${active ? 11.5 : 10}" font-weight="700" fill="#FFFFFF">${s.index}</text>
        <g transform="translate(0, ${labelOffsetY})">
          <rect x="${-pillW / 2}" y="-10.5" width="${pillW}" height="21" rx="7.5" fill="${active ? '#14221E' : '#FFFFFF'}" stroke="${active ? '#14221E' : '#D9D2C5'}" stroke-width="1" opacity="${active ? 0.98 : 0.94}"/>
          <text x="0" y="3.5" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="${active ? 10 : 9.2}" font-weight="700" fill="${active ? '#FFFFFF' : '#14221E'}">${shortName}</text>
        </g>
      </g>
    `;
  }).join('');

  // Compass rose & hub walking radius ring around stop 1
  const hubX = stops.length ? toX(stops[0].mapX) : 400;
  const hubY = stops.length ? toY(stops[0].mapY) : 250;

  return `
    <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Interactive public transit route map for ${trip.name}">
      <defs>
        <pattern id="mapGrid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#DDE2D8" stroke-width="0.9"/>
        </pattern>
      </defs>

      <!-- Base Terrain -->
      <rect width="${W}" height="${H}" fill="#EFF2EB"/>
      <rect width="${W}" height="${H}" fill="url(#mapGrid)" opacity="0.7"/>

      <!-- Elevation / Park Zones -->
      <ellipse cx="185" cy="285" rx="145" ry="118" fill="#DFEBDC" opacity="0.85"/>
      <ellipse cx="170" cy="295" rx="88" ry="66" fill="#CFE1CB" opacity="0.7"/>
      <text x="26" y="478" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" font-weight="700" letter-spacing="1.2" fill="#5D7D5C" opacity="0.8">TRAIL / RIDGE ZONE</text>

      <!-- Subtle contour lines -->
      <path d="M40,120 Q190,65 360,115 T740,85" stroke="#D5DCCF" stroke-width="1.3" fill="none"/>
      <path d="M10,200 Q210,150 430,210 T790,175" stroke="#D5DCCF" stroke-width="1.3" fill="none"/>

      <!-- Water body -->
      ${waterShape}

      <!-- 15-min transit walking ring around first hub -->
      <circle cx="${hubX}" cy="${hubY}" r="72" fill="none" stroke="#0F5A4A" stroke-width="1.2" stroke-dasharray="4 5" opacity="0.38"/>

      <!-- Compass badge -->
      <g transform="translate(748, 44)">
        <circle r="20" fill="#FFFFFF" stroke="#D9D2C5" stroke-width="1"/>
        <path d="M0,-12 L4,0 L0,12 L-4,0 Z" fill="#E4DED2"/>
        <path d="M0,-12 L4,0 L-4,0 Z" fill="#0F5A4A"/>
        <text x="0" y="-14" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="#14221E">N</text>
      </g>

      <!-- Route legs -->
      ${legPaths}

      <!-- Stop Pins -->
      ${nodes}
    </svg>
  `;
}

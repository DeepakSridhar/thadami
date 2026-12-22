/* ======================================================================
   Cadence Timeline & Smart Planning Engine
   Handles minute-by-minute schedule recalculation, pace compression,
   airport return buffer checks, density analytics & Markdown/JSON export.
   ====================================================================== */

export function parseTimeToMin(str) {
  if (!str) return 540;
  const [h, m] = str.split(':').map(Number);
  return ((h || 0) * 60 + (m || 0)) % 1440;
}

export function formatMinToTime(totalMin) {
  const norm = ((Math.round(totalMin) % 1440) + 1440) % 1440;
  const h = Math.floor(norm / 60);
  const m = norm % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatDuration(min) {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function getPaceFactor(pace) {
  if (pace === 'ultra') return { durMult: 0.82, padMin: 5, label: 'Ultra-Blitz' };
  if (pace === 'balanced') return { durMult: 1.15, padMin: 15, label: 'Balanced' };
  return { durMult: 1.0, padMin: 10, label: 'Packed' };
}

/**
 * Recalculates an entire day's timeline stop-by-stop from day.startTime,
 * applying pace multipliers, car-free routing, light-carry locker skipping,
 * weekday/weekend opening-hour checks, and exact airport return buffers.
 */
export function computeDaySchedule(
  trip,
  day,
  { pace = 'packed', startTimeOverride = null, carFree = true, lightCarry = false, dayType = 'weekday' } = {}
) {
  const factor = getPaceFactor(pace);
  let cursor = parseTimeToMin(startTimeOverride || day.startTime);

  const scheduledStops = [];
  const skippedStops = [];
  let savedLockerMin = 0;
  let savedLockerCost = 0;
  let totalTransitMin = 0;
  let totalActiveMin = 0;
  let totalCost = 0;
  let totalTrailKm = 0;
  let earlyWarningCount = 0;
  const breakdown = { sight: 0, hike: 0, scenic: 0, hotel: 0, food: 0, transit: 0 };

  const activeStops = day.stops.filter((stop) => {
    if (lightCarry && stop.lockerStop) {
      skippedStops.push(stop);
      savedLockerMin += stop.durationMin || 0;
      savedLockerCost += stop.lockerFee || stop.cost || 0;
      return false;
    }
    return true;
  });

  activeStops.forEach((stop, idx) => {
    const leg = stop.legFromPrev ? { ...stop.legFromPrev } : null;
    if (leg) {
      if (!carFree && leg.mode === 'bus' && leg.durMin > 18) {
        leg.durMin = Math.max(10, Math.round(leg.durMin * 0.65));
        leg.line = 'Rideshare / Drive';
        leg.mode = 'car';
        leg.note = 'Car mode enabled — faster point-to-point';
      }
      cursor += leg.durMin;
      totalTransitMin += leg.durMin;
      totalCost += leg.cost || 0;
    }

    const dur = Math.max(10, Math.round((stop.durationMin * factor.durMult) / 5) * 5);
    const startMin = cursor;
    const endMin = startMin + dur;

    // Day-of-week dynamic fare adjustment (e.g., Star Ferry HK$5 -> HK$6.50 wknd)
    let adjustedCost = stop.cost || 0;
    if (dayType === 'weekend' && stop.weekendFareDelta) {
      adjustedCost = Math.round((adjustedCost + stop.weekendFareDelta) * 10) / 10;
    }

    // Live opening-hours check against weekday / weekend schedule
    let hoursCheck = null;
    if (stop.hours && stop.hours[dayType]) {
      const rule = stop.hours[dayType];
      const openMin = parseTimeToMin(rule.open);
      const closeMin = parseTimeToMin(rule.close);
      if (startMin < openMin) {
        const waitMin = openMin - startMin;
        earlyWarningCount += 1;
        hoursCheck = {
          status: 'early',
          label: `Opens ${rule.open} (${dayType === 'weekday' ? 'Weekday' : 'Weekend'}) · ${waitMin}m early`,
          note: rule.note || `Wait ${waitMin}m or swap in an earlier stop.`
        };
      } else if (endMin > closeMin) {
        earlyWarningCount += 1;
        hoursCheck = {
          status: 'closed',
          label: `Closes ${rule.close} (${dayType === 'weekday' ? 'Weekday' : 'Weekend'})`,
          note: rule.note || 'Tight closing margin — consider shifting earlier.'
        };
      } else {
        hoursCheck = {
          status: 'ok',
          label: `Open ${rule.open}–${rule.close}`,
          note: rule.note || ''
        };
      }
    }

    scheduledStops.push({
      ...stop,
      computedLeg: leg,
      computedDur: dur,
      computedCost: adjustedCost,
      hoursCheck,
      startTime: formatMinToTime(startMin),
      endTime: formatMinToTime(endMin),
      startMin,
      endMin,
      index: idx + 1
    });

    cursor = endMin + (idx < activeStops.length - 1 ? factor.padMin : 0);
    totalActiveMin += dur;
    totalCost += adjustedCost;
    breakdown[stop.category] = (breakdown[stop.category] || 0) + dur;

    if (stop.trailStats && stop.trailStats.distance) {
      const m = stop.trailStats.distance.match(/([\d.]+)\s*km/);
      if (m) totalTrailKm += parseFloat(m[1]);
    }
  });

  // Compute return-to-airport/hub anchor safety check for layovers & multi-day trips
  const flightMin = parseTimeToMin(trip.flightDepartTime);
  const mustDepartMin = flightMin - trip.airportBufferMin - trip.returnTransitMin;
  const mustDepartTime = formatMinToTime(mustDepartMin);

  const lastEndMin = scheduledStops.length ? scheduledStops[scheduledStops.length - 1].endMin : parseTimeToMin(day.startTime);
  const isLayover = trip.type.includes('Layover');
  const isSameDayDeparture = Boolean(day.anchorEnd && day.anchorEnd.sameDayDeparture);
  let bufferStatus = 'ok';
  let bufferLabel = 'Safe';
  let marginMin = 480;

  if (isLayover && isSameDayDeparture) {
    // Compare directly on the same calendar day (e.g., CX631 departing 21:15 HKT)
    const diff = mustDepartMin - lastEndMin;
    marginMin = diff;
    if (diff < 0) {
      bufferStatus = 'risk';
      bufferLabel = 'Late for Flight';
    } else if (diff < 30) {
      bufferStatus = 'tight';
      bufferLabel = 'Tight Buffer';
    } else {
      bufferStatus = 'ok';
      bufferLabel = 'On Track';
    }
  } else if (isLayover) {
    // Next day morning minus last stop end (wrapped over midnight)
    let diff = mustDepartMin - lastEndMin;
    if (diff < -240) diff += 1440;
    marginMin = diff;
    if (diff < 360) {
      bufferStatus = 'risk';
      bufferLabel = 'Tight Rest';
    } else if (diff < 460) {
      bufferStatus = 'tight';
      bufferLabel = 'Early Call';
    } else {
      bufferStatus = 'ok';
      bufferLabel = 'Safe Margin';
    }
  } else {
    const endCap = 21 * 60 + 30;
    marginMin = endCap - lastEndMin;
    if (marginMin < 0) {
      bufferStatus = 'risk';
      bufferLabel = 'Overbooked';
    } else if (marginMin < 60) {
      bufferStatus = 'tight';
      bufferLabel = 'Full Day';
    }
  }

  return {
    stops: scheduledStops,
    skippedStops,
    savedLockerMin,
    savedLockerCost,
    earlyWarningCount,
    totalTransitMin,
    totalActiveMin,
    totalDurationMin: totalActiveMin + totalTransitMin,
    totalCost: Math.round(totalCost * 10) / 10,
    totalTrailKm: Math.round(totalTrailKm * 10) / 10,
    breakdown,
    mustDepartTime,
    lastEndTime: formatMinToTime(lastEndMin),
    marginMin,
    bufferStatus,
    bufferLabel,
    isSameDayDeparture,
    densityPct: Math.min(100, Math.round(((totalActiveMin + totalTransitMin) / (12 * 60)) * 100))
  };
}

export function computeFuelSummary(trip, activeDayIdx, fuelPrefs = {}) {
  const fp = trip.fuelProfile;
  if (!fp) return null;
  const totalMiles = Math.max(10, Number(fuelPrefs.miles ?? fp.totalMiles) || 435);
  const mpg = Math.max(10, Number(fuelPrefs.mpg ?? fp.defaultMpg) || 30);
  const pricePerGal = Math.max(1, Number(fuelPrefs.pricePerGal ?? fp.defaultPricePerGal) || 4.89);
  const tankRange = fp.tankRangeMiles || 360;

  const totalGallons = totalMiles / mpg;
  const totalFuelCost = totalGallons * pricePerGal;
  const tanksNeeded = Math.max(1, Math.ceil(totalMiles / tankRange));

  const dayMilesList = fp.dailyMiles || [];
  const scale = totalMiles / Math.max(1, fp.totalMiles);
  const dayMiles = Math.round((dayMilesList[activeDayIdx] ?? (totalMiles / Math.max(1, trip.days.length))) * scale);
  const dayGallons = dayMiles / mpg;
  const dayFuelCost = dayGallons * pricePerGal;
  const estSavings = Math.round(totalGallons * (fp.savingsPerGalVsTrap || 1.25));

  return {
    totalMiles,
    mpg,
    pricePerGal,
    totalGallons: Math.round(totalGallons * 10) / 10,
    totalFuelCost: Math.round(totalFuelCost),
    dayMiles,
    dayFuelCost: Math.round(dayFuelCost),
    tanksNeeded,
    estSavings,
    fuelStops: fp.fuelStops || []
  };
}

export function buildMarkdownExport(trip, schedule, dayLabel, carFree, fuelSummary = null) {
  const lines = [
    `# ${trip.name} — ${trip.subtitle}`,
    `Mode: ${carFree ? 'Car-Free (Public Transit Only)' : 'Flexible (Transit + Drive)'} | Currency: ${trip.currency}`,
    `Active View: ${dayLabel}`,
    `Return Anchor: Depart ${trip.returnHubName} by **${schedule.mustDepartTime}** (${trip.airportBufferMin}m buffer before ${trip.flightDepartTime})`,
    `Transit Pass Tip: ${trip.passTip}`,
    '',
    '## Hour-by-Hour Timeline',
    ''
  ];

  schedule.stops.forEach((s) => {
    if (s.computedLeg) {
      lines.push(`> *Transit:* ${s.computedLeg.line} · ${s.computedLeg.durMin} min — ${s.computedLeg.note}`);
    }
    lines.push(`- **${s.startTime}–${s.endTime}** (${formatDuration(s.computedDur)}) — **${s.title}** [${s.category.toUpperCase()}]`);
    lines.push(`  - ${s.desc}`);
    if (s.trailStats) {
      lines.push(`  - Trail: ${s.trailStats.distance} | Elev: ${s.trailStats.elevation} | ${s.trailStats.difficulty}`);
    }
    if (s.tip) {
      lines.push(`  - Tip: ${s.tip}`);
    }
  });

  lines.push('', '## Luggage & Quick Stats');
  lines.push(`- Total active time: ${formatDuration(schedule.totalActiveMin)}`);
  lines.push(`- Total transit time: ${formatDuration(schedule.totalTransitMin)}`);
  lines.push(`- Total trail distance: ${schedule.totalTrailKm} km`);
  lines.push(`- Est. day spend (excl. flights): ${trip.currency} ${schedule.totalCost}`);
  if (fuelSummary) {
    lines.push('', '## Gas Cost Tracker & Fueling Stops');
    lines.push(`- Est. trip gas: **$${fuelSummary.totalFuelCost}** (${fuelSummary.totalGallons} gal @ $${fuelSummary.pricePerGal.toFixed(2)}/gal, ${fuelSummary.mpg} MPG, ${fuelSummary.totalMiles} mi)`);
    lines.push(`- Est. day gas share: $${fuelSummary.dayFuelCost} (${fuelSummary.dayMiles} mi) | Tanks needed: ${fuelSummary.tanksNeeded}`);
    fuelSummary.fuelStops.forEach((fs) => {
      lines.push(`- Day ${fs.dayNum}: **${fs.name}** (~$${fs.pricePerGal.toFixed(2)}/gal) — ${fs.tip}`);
    });
  }
  return lines.join('\n');
}

/**
 * Generates a custom packed trip stub dynamically from the Trip Planner form
 * so the user can test planning any layover or weekend getaway!
 */
export function buildCustomTrip({ city, mode, startTime, flightTime, bufferMin, interests, carFree }) {
  const slug = `custom-${Date.now()}`;
  const isLayover = mode === '24h';
  const catalog = [
    {
      match: 'sight',
      title: `${city} Transit Hub Lockers & Historic Core`,
      category: 'sight',
      durationMin: 75,
      cost: 12,
      mapX: 52, mapY: 38,
      legFromPrev: { mode: 'rail', line: carFree ? 'Airport Rail Express' : 'Express Shuttle', durMin: 22, cost: 8, note: 'Fastest hub link' },
      desc: `Drop bags at ${city} central station lockers and cover the highest-density landmark loop before crowds build.`,
      tip: 'Use mobile transit tap-to-pay to skip ticket booth queues.',
      image: 'assets/zurich.jpg',
      rating: 4.8
    },
    {
      match: 'hike',
      title: `${city} Signature Ridge / Coastal Trail`,
      category: 'hike',
      durationMin: 150,
      cost: 0,
      mapX: 24, mapY: 58,
      legFromPrev: { mode: 'rail', line: carFree ? 'Regional Rail / Trail Bus' : 'Direct Drive', durMin: 34, cost: 6, note: carFree ? 'Car-free trailhead access' : 'Trailhead parking' },
      desc: `Curated half-day scenic hike near ${city} chosen for maximum panoramic payoff inside a tight schedule.`,
      tip: 'Carry a light shell and 1L water; check last return bus/train before starting descent.',
      image: 'assets/alpine-trail.jpg',
      rating: 4.9,
      trailStats: { distance: '5.6 km / 3.5 mi', elevation: '+220 m', difficulty: 'Moderate', trailhead: `${city} Transit Stop` }
    },
    {
      match: 'scenic',
      title: `${city} Golden-Hour Overlook & Waterfront`,
      category: 'scenic',
      durationMin: 55,
      cost: 0,
      mapX: 74, mapY: 64,
      legFromPrev: { mode: 'ferry', line: carFree ? 'Tram / Scenic Ferry' : 'Scenic Drive', durMin: 24, cost: 5, note: 'Timed for sunset glow' },
      desc: `Prime viewpoint framing ${city} skyline and natural horizon during golden hour.`,
      tip: 'Arrive 30 min prior to sunset for unobstructed vantage points.',
      image: 'assets/seattle.jpg',
      rating: 4.9
    },
    {
      match: 'food',
      title: `${city} Local Market Quick Fuel`,
      category: 'food',
      durationMin: 45,
      cost: 22,
      mapX: 58, mapY: 48,
      legFromPrev: { mode: 'walk', line: 'Walk', durMin: 10, cost: 0, note: 'On-route food hall stop' },
      desc: `High-efficiency local market & espresso stop right along your transit corridor—zero wasted travel time.`,
      tip: 'Order from counter stalls to keep schedule tight.',
      image: 'assets/lisbon.jpg',
      rating: 4.7
    },
    {
      match: 'hotel',
      title: `${city} Central Hub Boutique Stay`,
      category: 'hotel',
      durationMin: 40,
      cost: 195,
      mapX: 46, mapY: 32,
      legFromPrev: { mode: 'tram', line: 'Metro / Tram', durMin: 14, cost: 3, note: 'Direct to main station' },
      desc: `Quiet, soundproofed boutique hotel within 4 minutes on foot from morning airport rail platforms.`,
      tip: 'Request upper floor courtyard room for fast layover recovery.',
      image: 'assets/hotel-stay.jpg',
      rating: 4.8,
      hotelStats: { walkToHub: '4 min to Rail', sleepScore: '9.3/10', tier: 'Boutique', lateCheckIn: '24/7' }
    }
  ];

  const chosen = catalog.filter((c) => interests.includes(c.match));
  const finalStops = (chosen.length >= 2 ? chosen : catalog).map((c, i) => ({ ...c, id: `${slug}-${i}` }));

  return {
    id: slug,
    name: city,
    subtitle: `${isLayover ? '24h Layover' : mode === '48h' ? '48h Sprint' : 'Weekend Escape'} · ${carFree ? 'Car-Free Transit' : 'Flexible Mode'} Custom Plan`,
    type: isLayover ? '24h Layover' : mode === '48h' ? '48h Sprint' : 'Weekend Escape',
    country: 'Custom',
    currency: 'USD',
    heroImage: interests.includes('hike') ? 'assets/alpine-trail.jpg' : 'assets/zurich.jpg',
    carFreeScore: carFree ? 94 : 78,
    passTip: carFree
      ? `Check ${city} 24h Day Pass / contactless tap-to-pay for unlimited rail, tram & bus transfers.`
      : `Combine rideshare hops with public rail corridors to beat peak city traffic.`,
    airportCode: 'HUB',
    flightDepartTime: flightTime || '09:00',
    airportBufferMin: Number(bufferMin) || 90,
    returnTransitMin: 25,
    returnHubName: `${city} Main Station`,
    luggageLockers: [
      { location: `${city} Main Station Lockers`, price: '~$8 / 24h', hours: '24/7 automated lockers' }
    ],
    transitLines: [
      { id: 'rail', label: `${city} Rail / Metro`, color: '#1D5A9E' },
      { id: 'scenic', label: 'Scenic Ferry / Cable', color: '#0E697A' },
      { id: 'hike', label: 'Trail Corridor', color: '#1E6B47' }
    ],
    days: [
      {
        dayNum: 1,
        label: 'Day 1 · Custom Route',
        startTime: startTime || '09:00',
        anchorStart: { time: startTime || '09:00', text: `Arrive at ${city} gateway · Begin packed ${carFree ? 'car-free' : 'hybrid'} route` },
        anchorEnd: { time: formatMinToTime(parseTimeToMin(flightTime || '09:00') - (Number(bufferMin) || 90) - 25), text: `Depart ${city} Main Station for return connection`, nextDay: isLayover },
        stops: finalStops
      }
    ],
    exploreCatalog: [],
    checklist: [
      { id: `${slug}-c1`, cat: 'Transit', text: `Activate ${city} mobile transit pass before leaving terminal` },
      { id: `${slug}-c2`, cat: 'Luggage', text: `Store main bag at ${city} station lockers for nimble exploring` },
      { id: `${slug}-c3`, cat: 'Gear', text: 'Pack compact daypack, weather shell, portable charger & water bottle' }
    ]
  };
}

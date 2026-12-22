/* ======================================================================
   Thadami Live Destination Search (Zero API Keys Required!)
   Powered by:
   - OpenStreetMap Nominatim (geocoding & destination search)
   - Overpass API (real nearby hotels, hikes, viewpoints, sights & fuel)
   - Open-Meteo (live local weather snapshot)
   ====================================================================== */

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function estimateLeg(from, to, carFree) {
  const km = haversineKm(from.lat, from.lng, to.lat, to.lng);
  if (km < 1.3) {
    return {
      mode: 'walk',
      line: 'Walk',
      durMin: Math.max(5, Math.round(km * 13)),
      cost: 0,
      note: `${km.toFixed(1)} km scenic walk`
    };
  }
  if (carFree) {
    return {
      mode: km > 8 ? 'rail' : 'bus',
      line: km > 8 ? 'Regional Rail / Express' : 'Local Bus / Tram',
      durMin: Math.max(10, Math.round(8 + km * 2.8)),
      cost: Math.min(18, Math.max(2, Math.round(1.5 + km * 0.45))),
      note: `${km.toFixed(1)} km est. transit`
    };
  }
  return {
    mode: 'car',
    line: 'Drive',
    durMin: Math.max(6, Math.round(5 + km * 1.45)),
    cost: 0,
    note: `${(km * 0.621371).toFixed(1)} mi drive`
  };
}

function weatherLabelFromCode(code) {
  if (code === 0) return 'Clear skies';
  if (code <= 3) return 'Partly cloudy';
  if (code <= 48) return 'Fog / mist';
  if (code <= 67) return 'Rain / showers';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Passing showers';
  return 'Stormy';
}

export async function searchDestinations(query) {
  const q = (query || '').trim();
  if (q.length < 2) return [];
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=jsonv2&addressdetails=1&limit=6`;
  const resp = await fetch(url, {
    headers: { Accept: 'application/json' }
  });
  if (!resp.ok) throw new Error('Geocoding search failed');
  const rows = await resp.json();
  return rows.map((r) => {
    const addr = r.address || {};
    const shortName = addr.city || addr.town || addr.village || addr.municipality || addr.county || r.name || r.display_name.split(',')[0];
    const region = addr.state || addr.region || '';
    const country = addr.country || '';
    return {
      placeId: String(r.place_id),
      shortName,
      region,
      country,
      displayName: r.display_name,
      lat: parseFloat(r.lat),
      lng: parseFloat(r.lon)
    };
  });
}

export async function fetchLiveWeather(lat, lng) {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,weather_code,wind_speed_10m&temperature_unit=fahrenheit`;
    const resp = await fetch(url);
    if (!resp.ok) return null;
    const data = await resp.json();
    const cur = data.current;
    if (!cur) return null;
    return {
      tempF: Math.round(cur.temperature_2m),
      windMph: Math.round(cur.wind_speed_10m),
      condition: weatherLabelFromCode(cur.weather_code)
    };
  } catch {
    return null;
  }
}

function classifyWikiTitle(title) {
  const t = title.toLowerCase();
  if (/mountain|mt\.|mount |peak|trail|ridge|gorge|canyon|falls|waterfall|park|forest|hike|volcano|valley|pass/.test(t)) return 'hike';
  if (/view|overlook|tower|sky|bridge|beach|lake|bay|island|pier|cliff|point|promenade|harbo|summit/.test(t)) return 'scenic';
  if (/hotel|inn|resort|hostel|lodge|ryokan/.test(t)) return 'hotel';
  if (/market|cafe|coffee|bakery|restaurant|street|arcade|food|ramen|izakaya/.test(t)) return 'food';
  return 'sight';
}

async function fetchWikiPOIs(lat, lng, radiusM = 10000, excludeName = '') {
  const url = `https://en.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${lat}|${lng}&gsradius=${Math.min(radiusM, 10000)}&gslimit=40&format=json&origin=*`;
  const resp = await fetch(url);
  if (!resp.ok) return [];
  const data = await resp.json();
  const skipExact = excludeName.toLowerCase();
  return (data.query?.geosearch || [])
    .filter((p) => {
      if (p.title.toLowerCase() === skipExact) return false;
      if (/station|ward|district|prefecture|county|school|university|hospital|bank|company|siege of|battle of|incident|earthquake|fire|massacre|bombing|murder|election|line$/i.test(p.title)) return false;
      return true;
    })
    .map((p) => ({
      id: `wiki-${p.pageid}`,
      name: p.title,
      lat: p.lat,
      lng: p.lon,
      website: `https://en.wikipedia.org/?curid=${p.pageid}`,
      ele: '',
      wikiCat: classifyWikiTitle(p.title)
    }));
}

async function fetchOverpassFast(lat, lng) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const query = `[out:json][timeout:5];
(
  node["tourism"="hotel"]["name"](around:3500,${lat},${lng});
  node["amenity"="fuel"]["name"](around:6000,${lat},${lng});
  node["tourism"="viewpoint"]["name"](around:5000,${lat},${lng});
);
out body 25;`;
    const resp = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: query,
      signal: controller.signal
    });
    if (!resp.ok) return [];
    const data = await resp.json();
    return (data.elements || []).map((el) => ({
      id: `osm-${el.id}`,
      name: (el.tags?.name || '').trim(),
      lat: el.lat,
      lng: el.lon,
      website: el.tags?.website || '',
      ele: '',
      osmType: el.tags?.tourism === 'hotel' ? 'hotel' : el.tags?.amenity === 'fuel' ? 'fuel' : 'scenic'
    })).filter((x) => x.name);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchDestinationPOIs(lat, lng, radiusM = 10000, excludeName = '') {
  const [wikiList, osmList] = await Promise.all([
    fetchWikiPOIs(lat, lng, radiusM, excludeName).catch(() => []),
    fetchOverpassFast(lat, lng).catch(() => [])
  ]);

  const seen = new Set();
  const buckets = { scenic: [], hike: [], sight: [], hotel: [], food: [], fuel: [] };

  for (const item of wikiList) {
    const key = item.name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    buckets[item.wikiCat].push(item);
  }
  for (const item of osmList) {
    const key = item.name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    buckets[item.osmType].push(item);
  }
  return buckets;
}

function orderNearestNeighbor(stops, startLat, startLng) {
  if (stops.length <= 2) return stops;
  const remaining = [...stops];
  const ordered = [];
  let curLat = startLat;
  let curLng = startLng;

  while (remaining.length) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const d = haversineKm(curLat, curLng, remaining[i].lat, remaining[i].lng);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    const [next] = remaining.splice(bestIdx, 1);
    ordered.push(next);
    curLat = next.lat;
    curLng = next.lng;
  }
  return ordered;
}

export function buildLiveTripFromOSMPois({
  place,
  pois,
  weather,
  mode = '24h',
  startTime = '09:00',
  flightTime = '09:15',
  bufferMin = 90,
  carFree = true,
  interests = ['sight', 'hike', 'scenic', 'food', 'hotel']
}) {
  const picked = [];
  const pickOne = (arr, category, dur, cost, descFn, image) => {
    const item = arr.shift();
    if (!item) return null;
    return {
      id: item.id,
      title: item.name,
      category,
      durationMin: dur,
      cost,
      carFree,
      lat: item.lat,
      lng: item.lng,
      mapX: 50,
      mapY: 50,
      desc: descFn(item),
      tip: item.website ? `Official info: ${item.website}` : `Discovered live via OpenStreetMap around ${place.shortName}.`,
      image,
      rating: 4.7,
      trailStats: category === 'hike' && item.ele
        ? { distance: 'Verify trailhead', elevation: `Summit ${item.ele}`, difficulty: 'Moderate', trailhead: `${item.name} area` }
        : undefined
    };
  };

  if (interests.includes('sight')) {
    const a = pickOne(pois.sight, 'sight', 75, 15, () => `Top nearby landmark / cultural stop in ${place.shortName} pulled live from OpenStreetMap.`, 'assets/zurich.jpg');
    if (a) picked.push(a);
  }
  if (interests.includes('food')) {
    const a = pickOne(pois.food, 'food', 45, 22, () => `Convenient café or dining spot along your ${place.shortName} route.`, 'assets/lisbon.jpg');
    if (a) picked.push(a);
  }
  if (interests.includes('hike')) {
    const a = pickOne(pois.hike, 'hike', 135, 0, (i) => `Natural peak / scenic outdoor hike near ${place.shortName}${i.ele ? ` (elev. ${i.ele})` : ''}.`, 'assets/alpine-trail.jpg');
    if (a) picked.push(a);
  }
  if (interests.includes('scenic')) {
    const a = pickOne(pois.scenic, 'scenic', 50, 0, () => `Scenic panoramic viewpoint in ${place.shortName} — ideal for golden hour.`, 'assets/seattle.jpg');
    if (a) picked.push(a);
  }
  if (interests.includes('sight') && pois.sight.length) {
    const a = pickOne(pois.sight, 'sight', 65, 10, () => `Second highlight stop curated automatically around ${place.shortName}.`, 'assets/hongkong.jpg');
    if (a) picked.push(a);
  }
  if (interests.includes('hotel')) {
    const a = pickOne(pois.hotel, 'hotel', 35, 185, () => `Nearby stay base discovered live via OpenStreetMap around ${place.shortName}.`, 'assets/hotel-stay.jpg');
    if (a) picked.push(a);
  }

  // Fallback if sparse Overpass result
  if (picked.length < 2) {
    picked.push({
      id: `live-center-${Date.now()}`,
      title: `${place.shortName} Center Exploration`,
      category: 'sight',
      durationMin: 120,
      cost: 20,
      carFree,
      lat: place.lat,
      lng: place.lng,
      mapX: 50,
      mapY: 50,
      desc: `Flexible anchor stop centered at ${place.displayName}. Use Explore Picks to add nearby POIs.`,
      tip: 'Switch to Real Map to inspect surrounding trails, cafés & transit hubs.',
      image: 'assets/zurich.jpg',
      rating: 4.8
    });
  }

  const ordered = orderNearestNeighbor(picked, place.lat, place.lng);
  let totalKm = 0;

  // Normalize schematic SVG mapX/mapY from real GPS bounding box too
  const lats = ordered.map((s) => s.lat);
  const lngs = ordered.map((s) => s.lng);
  const minLat = Math.min(...lats), maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);

  ordered.forEach((s, i) => {
    s.mapX = maxLng > minLng ? Math.round(16 + ((s.lng - minLng) / (maxLng - minLng)) * 68) : 50;
    s.mapY = maxLat > minLat ? Math.round(18 + ((maxLat - s.lat) / (maxLat - minLat)) * 64) : 50;
    if (i > 0) {
      totalKm += haversineKm(ordered[i - 1].lat, ordered[i - 1].lng, s.lat, s.lng);
      s.legFromPrev = estimateLeg(ordered[i - 1], s, carFree);
    }
  });

  // Extra POIs go straight into Explore Picks so user can swap/add real places!
  const exploreCatalog = [
    ...pois.scenic.slice(0, 3).map((p) => ({
      id: p.id, title: p.name, category: 'scenic', image: 'assets/bigsur.jpg', rating: 4.7, carFree,
      priceLabel: 'Free', durationMin: 45, lat: p.lat, lng: p.lng,
      subtitle: `Live viewpoint near ${place.shortName}`, metrics: ['OSM Live', 'Scenic'],
      desc: `Viewpoint discovered live via OpenStreetMap around ${place.shortName}.`, tip: 'Aim for sunrise or sunset light.'
    })),
    ...pois.hike.slice(0, 3).map((p) => ({
      id: p.id, title: p.name, category: 'hike', image: 'assets/alpine-trail.jpg', rating: 4.8, carFree,
      priceLabel: 'Free', durationMin: 120, lat: p.lat, lng: p.lng,
      subtitle: `Live peak/trailhead${p.ele ? ` · ${p.ele}` : ''}`, metrics: ['OSM Live', p.ele || 'Outdoor'],
      desc: `Nearby outdoor peak discovered around ${place.shortName}.`, tip: 'Verify trail conditions & carry water.'
    })),
    ...pois.hotel.slice(0, 3).map((p) => ({
      id: p.id, title: p.name, category: 'hotel', image: 'assets/hotel-stay.jpg', rating: 4.6, carFree,
      priceLabel: 'Check rates', durationMin: 35, lat: p.lat, lng: p.lng,
      subtitle: `Nearby lodging in ${place.shortName}`, metrics: ['OSM Live', 'Stay'],
      desc: `Real hotel/guesthouse near ${place.shortName}.`, tip: 'Confirm late check-in & luggage hold policies.'
    })),
    ...pois.sight.slice(0, 3).map((p) => ({
      id: p.id, title: p.name, category: 'sight', image: 'assets/zurich.jpg', rating: 4.7, carFree,
      priceLabel: 'Varies', durationMin: 70, lat: p.lat, lng: p.lng,
      subtitle: `Live attraction near ${place.shortName}`, metrics: ['OSM Live', 'Sight'],
      desc: `Local attraction pulled live from OpenStreetMap.`, tip: 'Check official opening hours before visiting.'
    })),
    ...pois.food.slice(0, 2).map((p) => ({
      id: p.id, title: p.name, category: 'food', image: 'assets/lisbon.jpg', rating: 4.6, carFree,
      priceLabel: 'Local', durationMin: 45, lat: p.lat, lng: p.lng,
      subtitle: `Nearby café/restaurant`, metrics: ['OSM Live', 'Fuel'],
      desc: `Quick dining stop near ${place.shortName}.`, tip: 'Check hours before peak meal times.'
    }))
  ];

  const estMiles = Math.max(15, Math.round(totalKm * 0.621371 * 1.35 + 12));
  const fuelStops = pois.fuel.slice(0, 3).map((f, idx) => ({
    id: f.id,
    dayNum: 1,
    name: f.name,
    pricePerGal: 4.25,
    tip: `Live gas station near ${place.shortName} (check live station price on arrival).`,
    durationMin: 10,
    lat: f.lat,
    lng: f.lng
  }));

  const slug = `live-${place.shortName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
  const isLayover = mode === '24h';

  return {
    id: slug,
    name: place.shortName,
    subtitle: `${isLayover ? '24h Layover' : mode === '48h' ? '48h Sprint' : 'Weekend Escape'} · Live OSM Search${place.country ? ` · ${place.country}` : ''}${weather ? ` · ${weather.tempF}°F ${weather.condition}` : ''}`,
    type: isLayover ? '24h Layover' : mode === '48h' ? '48h Sprint' : 'Weekend Escape',
    country: place.country || 'Live Search',
    currency: 'USD',
    heroImage: interests.includes('hike') ? 'assets/alpine-trail.jpg' : 'assets/zurich.jpg',
    carFreeScore: carFree ? 85 : 50,
    requiresCar: !carFree,
    liveWeather: weather,
    passTip: weather
      ? `Live weather in ${place.shortName}: ${weather.tempF}°F, ${weather.condition} (wind ${weather.windMph} mph). Always double-check local transit passes & attraction opening hours before departure.`
      : `Discovered live from OpenStreetMap! Verify local transit passes, trailhead closures & live station prices before departing.`,
    airportCode: 'LIVE',
    flightDepartTime: flightTime || '09:15',
    airportBufferMin: Number(bufferMin) || 90,
    returnTransitMin: 25,
    returnHubName: `${place.shortName} Hub`,
    routeStrategy: {
      entryHub: `${place.shortName} Arrival`,
      exitHub: `${place.shortName} Return`,
      openJaw: false,
      tags: ['Live OSM Pins', 'Nearest-Neighbor Order', weather ? `${weather.tempF}°F Now` : 'Zero API Key']
    },
    luggageLockers: [
      { location: `${place.shortName} Main Station / Hotel Hold`, price: 'Varies', hours: 'Verify locally' }
    ],
    fuelProfile: fuelStops.length
      ? {
          totalMiles: estMiles,
          defaultMpg: 30,
          defaultPricePerGal: 4.25,
          tankRangeMiles: 360,
          savingsPerGalVsTrap: 0.75,
          dailyMiles: [estMiles],
          fuelStops
        }
      : null,
    days: [
      {
        dayNum: 1,
        label: `Day 1 · Live ${place.shortName} Route`,
        startTime: startTime || '09:00',
        anchorStart: { time: startTime || '09:00', text: `Start live route in ${place.shortName}${weather ? ` (${weather.tempF}°F, ${weather.condition})` : ''}` },
        anchorEnd: { time: flightTime || '20:00', text: `Return to ${place.shortName} departure hub / airport`, nextDay: isLayover },
        stops: ordered
      }
    ],
    exploreCatalog,
    checklist: [
      { id: `${slug}-c1`, cat: 'Live', text: `Confirm opening hours for generated ${place.shortName} spots before heading out` },
      { id: `${slug}-c2`, cat: 'Maps', text: 'Pan around the Real Map tab while on Wi-Fi to cache offline OpenStreetMap tiles' },
      { id: `${slug}-c3`, cat: 'Weather', text: weather ? `Pack for ${weather.tempF}°F & ${weather.condition.toLowerCase()} (wind ${weather.windMph} mph)` : `Check local weather forecast for ${place.shortName}` }
    ]
  };
}

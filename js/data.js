/* ======================================================================
   Cadence Travel Data — Realistic Car-Free Layovers & Weekend Getaways
   All transit times, fares, trail stats, lockers & stays are curated
   for short stays and packed, public-transport-first schedules.
   ====================================================================== */

export const CATEGORIES = {
  sight: { label: 'Sightseeing', color: '#5E4380', bg: '#F1EBF8', icon: '🏛️' },
  hike: { label: 'Hiking & Trail', color: '#1E6B47', bg: '#E5F4EC', icon: '🥾' },
  scenic: { label: 'Scenic Spot', color: '#C8572D', bg: '#FCECE5', icon: '🌄' },
  hotel: { label: 'Smart Stay', color: '#A96F12', bg: '#FBF1DE', icon: '🛏️' },
  food: { label: 'Quick Fuel', color: '#B5434F', bg: '#FAEAEC', icon: '☕' },
  transit: { label: 'Hub / Locker', color: '#1D5A9E', bg: '#E7F0FA', icon: '🚆' }
};

export const HOME_BASES = [
  { id: 'wa-us', label: 'Seattle, Washington (USA)', country: 'USA', region: 'Washington', currency: 'USD' },
  { id: 'ca-us', label: 'San Francisco, California (USA)', country: 'USA', region: 'California', currency: 'USD' },
  { id: 'co-us', label: 'Denver, Colorado (USA)', country: 'USA', region: 'Colorado', currency: 'USD' },
  { id: 'ch', label: 'Zurich, Switzerland', country: 'Switzerland', region: 'Zurich', currency: 'CHF' },
  { id: 'jp', label: 'Tokyo, Japan', country: 'Japan', region: 'Kanto', currency: 'JPY' }
];

export const TRIPS = {
  'ca-sfo-bigsur-5d': {
    id: 'ca-sfo-bigsur-5d',
    name: 'California Coast & Peaks',
    subtitle: 'SAN → SFO · Apr 16–21 · Big Sur, Pinnacles, Santa Cruz, Mt. Tam & Oakland',
    type: '5-Day Getaway',
    country: 'USA',
    currency: 'USD',
    heroImage: 'assets/bigsur.jpg',
    carFreeScore: 18,
    requiresCar: true,
    passTip: 'Rental car required across Big Sur (Hwy 1) & Pinnacles NP. Download Google/AllTrails offline maps before leaving Carmel — zero cell reception from Garrapata through Pfeiffer Beach & inside Pinnacles!',
    airportCode: 'SFO',
    flightDepartTime: '17:30',
    airportBufferMin: 90,
    returnTransitMin: 50,
    returnHubName: 'Redwood Regional Park → SFO',
    routeStrategy: {
      entryHub: 'SAN → SFO (Wed Apr 16 Night)',
      exitHub: 'Oakland Hills → Bay Bridge → SFO',
      openJaw: false,
      tags: ['Rental Car Essential', 'Offline Maps Req', '5 Packed Days']
    },
    flightLegs: {
      inbound: {
        carrier: 'Nonstop SAN→SFO',
        flight: 'Wed Apr 16',
        route: 'SAN ~19:00 → SFO ~20:35',
        duration: '~1h 35m · Pick up rental car at SFO',
        altNote: 'Overnight near SFO / San Mateo to beat southbound Hwy 101 traffic Thu Apr 17.'
      },
      layover: {
        window: '5 Days',
        label: 'Apr 17–21'
      },
      outbound: {
        carrier: 'SFO Return',
        flight: 'Mon Apr 21',
        route: 'OAK Hills → SFO Rental Return',
        duration: 'Allow 60–90m during Bay Bridge rush'
      }
    },
    optimizerAlert: {
      title: 'Smart Route Check: Save ~2.5h of Backtracking!',
      summary: 'Two real geographic tweaks detected on your draft plan: (1) On Day 1 (Apr 17), drive North → South (17-Mile Drive → Carmel Pizza → Calla Lily Valley → Pfeiffer Big Sur → Pfeiffer Beach sunset) instead of jumping south to Pfeiffer first (~90m saved). (2) Move Pebble Beach from Day 3 (Santa Cruz) into Day 1 — it sits right along 17-Mile Drive (~90m saved!).',
      applyDay1Order: ['ca-d1-4', 'ca-d1-2', 'ca-d1-3', 'ca-d1-1', 'ca-d1-5']
    },
    luggageLockers: [
      { location: 'Trunk / Locked Hatch Only', price: '$0', hours: 'Never leave visible bags in SFO/Oakland/SC lots!' },
      { location: 'SFO Rental Car Center', price: 'Included', hours: '24/7 shuttle to terminals via AirTrain Blue' }
    ],
    fuelProfile: {
      totalMiles: 435,
      defaultMpg: 30,
      defaultPricePerGal: 4.89,
      tankRangeMiles: 360,
      savingsPerGalVsTrap: 1.55,
      dailyMiles: [148, 118, 64, 62, 43],
      fuelStops: [
        {
          id: 'fs-ca-1',
          dayNum: 1,
          name: 'Monterey / Seaside Top-Off (Costco or Chevron)',
          pricePerGal: 4.69,
          tip: 'Fill BEFORE entering Big Sur! Stations on Hwy 1 run $7.20+/gal (~$2.50/gal higher).',
          durationMin: 10,
          lat: 36.6122,
          lng: -121.8421
        },
        {
          id: 'fs-ca-2',
          dayNum: 2,
          name: 'Hollister / Tres Pinos (CA-25 Gateway)',
          pricePerGal: 4.59,
          tip: 'Zero gas stations inside Pinnacles NP — last reliable stop before East Entrance.',
          durationMin: 10,
          lat: 36.7913,
          lng: -121.3208
        },
        {
          id: 'fs-ca-3',
          dayNum: 3,
          name: 'Santa Cruz / Mission St Station (Hwy 1)',
          pricePerGal: 4.79,
          tip: 'Top up before the scenic Hwy 1 drive north past Panther Beach & Half Moon Bay.',
          durationMin: 10,
          lat: 36.9682,
          lng: -122.0468
        },
        {
          id: 'fs-ca-4',
          dayNum: 5,
          name: 'San Mateo / Millbrae Final Fill-Up (Pre-SFO)',
          pricePerGal: 4.65,
          tip: 'Fill 8–10 mi BEFORE the SFO Rental Return exit to avoid airport/rental $9+/gal penalties!',
          durationMin: 10,
          lat: 37.5630,
          lng: -122.3255
        }
      ]
    },
    transitLines: [
      { id: 'hwy1', label: 'Highway 1 / Scenic Coast Drive', color: '#C8572D' },
      { id: 'hwy101', label: 'US-101 / Inland NP Drive', color: '#1D5A9E' },
      { id: 'hike', label: 'National / State Park Trail', color: '#1E6B47' }
    ],
    days: [
      {
        dayNum: 1,
        label: 'Day 1 · Apr 17 · Big Sur & Carmel',
        startTime: '07:15',
        anchorStart: { time: '07:15', text: 'Leave SFO/San Mateo south toward Monterey / Big Sur (~2h 15m drive — early start beats Hwy 1 crowds!)' },
        anchorEnd: { time: '19:45', text: 'Sunset at Pfeiffer Beach (Apr ~19:42) · Check in near Monterey / Salinas for Day 2 Pinnacles drive' },
        stops: [
          {
            id: 'ca-d1-1',
            title: 'Pfeiffer Big Sur State Park',
            category: 'hike',
            durationMin: 120,
            cost: 10,
            carFree: false,
            bestWindow: '09:45–11:45',
            lat: 36.2485, lng: -121.7819,
            mapX: 52, mapY: 86,
            legFromPrev: { mode: 'car', line: 'Hwy 1 South (Draft Order)', durMin: 135, cost: 0, note: 'Tip: click "Optimize Day 1" above to save ~90m!' },
            desc: 'Towering coastal redwoods meeting the Big Sur River — Valley View & Pfeiffer Falls trail offers huge payoff without eating the whole day.',
            tip: 'Use the "Optimize Day 1" button above to reorder North→South so you hit 17-Mile Drive & Carmel before diving down Hwy 1!',
            image: 'assets/bigsur.jpg',
            rating: 4.9,
            trailStats: { distance: '3.2 km / 2.0 mi', elevation: '+150 m', difficulty: 'Easy–Moderate', trailhead: 'Big Sur Lodge Lot' },
            details: { access: 'Car required', fee: '$10 CA State Park', cellSignal: 'None — download offline!' }
          },
          {
            id: 'ca-d1-2',
            title: 'Pizza Lunch · Carmel-by-the-Sea',
            category: 'food',
            durationMin: 55,
            cost: 34,
            carFree: false,
            bestWindow: '12:30–13:25',
            lat: 36.5552, lng: -121.9233,
            mapX: 44, mapY: 36,
            legFromPrev: { mode: 'car', line: 'Hwy 1 North', durMin: 40, cost: 0, note: 'Pizzeria Bruno Naples / Village Pizza' },
            desc: 'Artisan wood-fired Neapolitan pizza at Pizzeria Bruno Naples or classic slices at Village Pizza amid Carmel’s storybook cottages.',
            tip: 'Street parking is free 2h in marked zones — grab coffee for the scenic drive.',
            image: 'assets/bigsur.jpg',
            rating: 4.8,
            details: { access: 'Ocean Ave / Dolores St', picks: 'Pizzeria Bruno / Village Pizza', waitTime: '15–25 min' }
          },
          {
            id: 'ca-d1-3',
            title: 'Calla Lily Valley (Garrapata State Park)',
            category: 'scenic',
            durationMin: 45,
            cost: 0,
            carFree: false,
            bestWindow: '13:45–14:30',
            lat: 36.4258, lng: -121.9248,
            mapX: 40, mapY: 60,
            legFromPrev: { mode: 'car', line: 'Hwy 1 South (Gate 18)', durMin: 18, cost: 0, note: '10 mi south of Carmel' },
            desc: 'Hidden oceanfront canyon carpeted in wild white Calla lilies tucked straight beside the crashing Pacific.',
            tip: 'Mid-April is the tail end of bloom (peak mid-Feb–Mar), still magical! Zero cell signal — pin Gate 18 offline before leaving Carmel.',
            image: 'assets/alpine-trail.jpg',
            rating: 4.8,
            details: { access: 'Hwy 1 Pullout Gate 18', fee: 'Free', aprilNote: 'Tail-end of bloom season' }
          },
          {
            id: 'ca-d1-4',
            title: '17-Mile Drive & Pebble Beach Coast',
            category: 'scenic',
            durationMin: 90,
            cost: 12,
            carFree: false,
            bestWindow: '15:00–16:30',
            lat: 36.5683, lng: -121.9506,
            mapX: 28, mapY: 22,
            legFromPrev: { mode: 'car', line: 'Hwy 1 North to Gate', durMin: 28, cost: 0, note: 'Includes Lone Cypress & Bird Rock' },
            desc: 'World-famous toll scenic loop linking Lone Cypress, Spanish Bay, Ghost Trees & Pebble Beach ocean overlooks.',
            tip: 'Tip: $12.25 gate fee is reimbursed if you spend $35+ at Pebble Beach restaurants! Moves seamlessly before Carmel lunch when optimized.',
            image: 'assets/bigsur.jpg',
            rating: 4.9,
            details: { access: 'Private toll gate ($12.25)', keyStops: 'Lone Cypress, Bird Rock', note: 'Same zone as Pebble Beach!' }
          },
          {
            id: 'ca-d1-5',
            title: 'Pfeiffer Beach (Keyhole Arch Sunset)',
            category: 'scenic',
            durationMin: 75,
            cost: 15,
            carFree: false,
            bestWindow: '17:30–19:30',
            lat: 36.2383, lng: -121.8152,
            mapX: 34, mapY: 90,
            legFromPrev: { mode: 'car', line: 'Hwy 1 South → Sycamore Cyn', durMin: 55, cost: 0, note: 'Narrow paved road down to beach' },
            desc: 'Purple-tinted garnet sand & dramatic sea stacks centered by the famous natural stone Keyhole Arch doorway.',
            tip: 'Note: sun shines directly THROUGH the keyhole only mid-Dec to mid-Jan, yet April sunset glow across the waves is still breathtaking! Arrive 45m early before lot fills.',
            image: 'assets/bigsur.jpg',
            rating: 5.0,
            details: { access: 'Sycamore Canyon Rd ($15)', cellSignal: 'None', parking: 'Fills fast before sunset' }
          }
        ]
      },
      {
        dayNum: 2,
        label: 'Day 2 · Apr 18 · Pinnacles NP',
        startTime: '07:30',
        anchorStart: { time: '07:30', text: 'Drive to Pinnacles National Park — East Entrance (Bear Gulch Day Use Area · parking fills by 09:30 on weekends!)' },
        anchorEnd: { time: '17:30', text: 'Drive north toward Santa Cruz (~1h 20m) for Day 3 coastal spots & hotel check-in' },
        stops: [
          {
            id: 'ca-d2-1',
            title: 'Condor Gulch → High Peaks → Bear Gulch Cave Loop',
            category: 'hike',
            trailExtension: true,
            extensionParent: 'East Entrance',
            durationMin: 270,
            cost: 30,
            carFree: false,
            bestWindow: '08:45–13:15',
            lat: 36.4869, lng: -121.1825,
            mapX: 62, mapY: 54,
            legFromPrev: { mode: 'car', line: 'Drive to East Side', durMin: 75, cost: 0, note: '$30/car NP pass (or America the Beautiful)' },
            desc: 'Your signature 5-hour volcanic spire loop: steep rock-carved steps with handrails through High Peaks, soaring California condors, reservoir & talus cave crawl!',
            tip: 'Hike clockwise (Bear Gulch Cave up → High Peaks → Condor Gulch down). MUST bring a headlamp/flashlight for Bear Gulch Cave; check bat closure status (Moses Spring bypass if closed).',
            image: 'assets/alpine-trail.jpg',
            rating: 5.0,
            trailStats: { distance: '9.0 km / 5.6 mi', elevation: '+490 m / 1,600 ft', difficulty: 'Strenuous', trailhead: 'Bear Gulch Day Use (East)' },
            details: { access: 'East Side only (no road through park!)', gear: 'Headlamp + 2.5L water', wildlife: 'California Condors' }
          },
          {
            id: 'ca-d2-2',
            title: 'Drive North & Santa Cruz Dinner Check-in',
            category: 'hotel',
            durationMin: 55,
            cost: 215,
            carFree: false,
            bestWindow: '15:15–16:10',
            lat: 36.9741, lng: -122.0308,
            mapX: 34, mapY: 22,
            legFromPrev: { mode: 'car', line: 'CA-25 → US-101 → CA-17', durMin: 85, cost: 0, note: 'Watch afternoon traffic on Hwy 1' },
            desc: 'Easy recovery stay right near Santa Cruz wharf / West Cliff Drive so Day 3 starts fresh.',
            tip: 'Treat yourself to tacos at Taqueria Vallarta or wood-fired dinner downtown after 1,600 ft of Pinnacles rock steps!',
            image: 'assets/hotel-stay.jpg',
            rating: 4.7,
            hotelStats: { walkToHub: '5m to West Cliff', sleepScore: '9.1/10', tier: 'Coastal Base', lateCheckIn: 'Yes' },
            details: { access: 'Car parking included', laundry: 'Optional refresh', priceTier: '~$215/night' }
          }
        ]
      },
      {
        dayNum: 3,
        label: 'Day 3 · Apr 19 · Santa Cruz Coast',
        startTime: '09:00',
        anchorStart: { time: '09:00', text: 'Morning coffee on Pacific Ave before Mystery Spot timed reservation!' },
        anchorEnd: { time: '18:30', text: 'Drive north along Hwy 1 coast (Half Moon Bay!) into San Francisco / Marin base (~1h 30m)' },
        stops: [
          {
            id: 'ca-d3-1',
            title: 'The Mystery Spot',
            category: 'sight',
            durationMin: 60,
            cost: 15,
            carFree: false,
            bestWindow: '09:30–10:30',
            lat: 37.0169, lng: -122.0024,
            mapX: 52, mapY: 26,
            legFromPrev: { mode: 'car', line: 'Branciforte Dr', durMin: 18, cost: 0, note: 'Pre-book timed tour online!' },
            desc: 'Quirky redwood gravity-illusion tilt house tucked into Santa Cruz forest — fast, fun guided 45-min tour.',
            tip: 'Book morning slots ahead (Saturday sells out!) + $5 parking.',
            image: 'assets/alpine-trail.jpg',
            rating: 4.5,
            details: { access: 'Timed ticket req', parking: '$5 on-site', duration: '45m tour' }
          },
          {
            id: 'ca-d3-2',
            title: 'Natural Bridges State Beach & West Cliff',
            category: 'scenic',
            durationMin: 65,
            cost: 10,
            carFree: false,
            bestWindow: '11:00–12:05',
            lat: 36.9507, lng: -122.0579,
            mapX: 38, mapY: 50,
            legFromPrev: { mode: 'car', line: 'Swift St → West Cliff', durMin: 20, cost: 0, note: 'Free street parking outside gate' },
            desc: 'Dramatic sculpted mudstone sea arch right off the beach plus tidepools along low tide.',
            tip: 'Free parking along Delaware Ave outside the main lot saves $10.',
            image: 'assets/seattle.jpg',
            rating: 4.8,
            details: { access: 'Direct cliff overlook', arch: 'Iconic mudstone span', photoTip: 'Walk south bluff' }
          },
          {
            id: 'ca-d3-3',
            title: 'Panther Beach (Secret Sea Cave Arch)',
            category: 'scenic',
            durationMin: 80,
            cost: 0,
            carFree: false,
            bestWindow: '12:35–13:55',
            lat: 36.9936, lng: -122.1722,
            mapX: 20, mapY: 36,
            legFromPrev: { mode: 'car', line: 'Hwy 1 North (12 mi)', durMin: 20, cost: 0, note: 'Unmarked roadside pullout' },
            desc: 'Hidden cove framed by dramatic twin cliffs and a massive sea-carved rock arch.',
            tip: 'Check tide charts first (high waves close the arch pass). Steep short dirt trail down — wear sneakers, not flip-flops!',
            image: 'assets/bigsur.jpg',
            rating: 4.9,
            details: { access: 'Hwy 1 pullout (free)', safety: 'Watch sneaker waves!', tip: 'Leave zero valuables in car' }
          },
          {
            id: 'ca-d3-4',
            title: 'Note: Pebble Beach (Better Moved to Day 1!)',
            category: 'scenic',
            durationMin: 50,
            cost: 0,
            carFree: false,
            bestWindow: 'Optional',
            lat: 36.5674, lng: -121.9500,
            mapX: 74, mapY: 82,
            legFromPrev: { mode: 'car', line: 'Hwy 1 South (Detour Alert!)', durMin: 55, cost: 0, note: 'Adds ~1h 50m RT vs Day 1!' },
            desc: 'You listed Pebble Beach on Day 3, but geographically it sits inside Day 1’s 17-Mile Drive! Keep here only if visiting Monterey Aquarium or skip to save 1h 50m.',
            tip: 'Remove this stop (`×`) if already doing 17-Mile Drive on Day 1, and enjoy coastal Hwy 1 north through Half Moon Bay instead!',
            image: 'assets/bigsur.jpg',
            rating: 4.8,
            details: { access: 'Same toll gate as 17-Mile Dr', backtrackWarning: '+1h 50m round-trip', smartFix: 'Bundle with Day 1' }
          }
        ]
      },
      {
        dayNum: 4,
        label: 'Day 4 · Apr 20 · Golden Gate & Mt. Tam',
        startTime: '08:30',
        anchorStart: { time: '08:30', text: 'Cross Golden Gate Bridge northbound toward Marin Headlands (beat Sunday fog & lot crowds!)' },
        anchorEnd: { time: '19:45', text: 'Sunset at Trojan Point (Mt. Tam) · Drive across Richmond Bridge to Oakland stay (~45m)' },
        stops: [
          {
            id: 'ca-d4-1',
            title: 'Golden Gate Viewpoint (Battery Spencer)',
            category: 'scenic',
            durationMin: 60,
            cost: 0,
            carFree: false,
            bestWindow: '09:05–10:05',
            lat: 37.8279, lng: -122.4816,
            mapX: 52, mapY: 74,
            legFromPrev: { mode: 'car', line: 'Conzelman Rd', durMin: 25, cost: 0, note: 'First exit north of bridge' },
            desc: 'The single highest-impact postcard frame of Golden Gate Bridge soaring above San Francisco Bay.',
            tip: 'Continue 5 min up Conzelman Rd to Hawk Hill for 360° Pacific & bay panoramas.',
            image: 'assets/seattle.jpg',
            rating: 5.0,
            details: { access: 'Free pullout', wind: 'Pack windbreaker!', bestLight: 'Morning or golden hour' }
          },
          {
            id: 'ca-d4-2',
            title: 'Cushing Memorial Amphitheater / Kent Trail Hike',
            category: 'hike',
            durationMin: 150,
            cost: 8,
            carFree: false,
            bestWindow: '10:45–13:15',
            lat: 37.9129, lng: -122.6079,
            mapX: 38, mapY: 42,
            legFromPrev: { mode: 'car', line: 'Hwy 1 → Panoramic Hwy', durMin: 35, cost: 0, note: 'Winding redwood ridge road' },
            desc: 'Historic 1930s CCC stone Mountain Theater (Cushing Memorial Amphitheater) & nearby Kent Memorial / Matt Davis trails through dramatic Mt. Tam meadows & redwoods.',
            tip: 'Clarified note: "Memorial" on Mt. Tam maps to Cushing Memorial Amphitheater & Kent Memorial trail junction — check both along Pantoll Rd! Dogs not allowed on state park dirt trails.',
            image: 'assets/alpine-trail.jpg',
            rating: 4.9,
            trailStats: { distance: '6.4 km / 4.0 mi', elevation: '+260 m', difficulty: 'Moderate', trailhead: 'Pantoll / Mountain Theater' },
            details: { access: '$8 CA State Park day-use', terrain: 'Stone amphitheater + coastal trail', fogTip: 'Mt. Tam microclimate shifts fast' }
          },
          {
            id: 'ca-d4-3',
            title: 'Trojan Point Overlook (Sunset)',
            category: 'scenic',
            durationMin: 65,
            cost: 0,
            carFree: false,
            bestWindow: '18:00–19:30',
            lat: 37.9056, lng: -122.6164,
            mapX: 24, mapY: 32,
            legFromPrev: { mode: 'car', line: 'Ridgecrest / Pantoll Rd', durMin: 8, cost: 0, note: 'Small gravel pullout!' },
            desc: 'Mt. Tam’s famous sunset ridge pullout overlooking rolling coastal headlands & ocean fog inversions.',
            tip: 'Arrive 45 min before sunset — the tiny gravel lot fills fast on Sundays! Bring a warm layer.',
            image: 'assets/alpine-trail.jpg',
            rating: 5.0,
            details: { access: 'Pantoll Rd gravel lot', sunset: '~19:47 in late April', highlight: 'Classic fog inversion vista' }
          }
        ]
      },
      {
        dayNum: 5,
        label: 'Day 5 · Apr 21 · Oakland & SFO Return',
        startTime: '08:30',
        anchorStart: { time: '08:30', text: 'Check out from Oakland Hills / Rockridge stay · Grab coffee before morning redwood loop' },
        anchorEnd: { time: '15:10', text: 'Target departure from Oakland Hills → SFO Rental Return (allow 60–90m if Bay Bridge traffic spikes!)', sameDayDeparture: true },
        stops: [
          {
            id: 'ca-d5-1',
            title: 'Redwood Regional Park · French Trail Loop',
            category: 'hike',
            durationMin: 150,
            cost: 5,
            carFree: false,
            bestWindow: '09:00–11:30',
            lat: 37.8139, lng: -122.1653,
            mapX: 60, mapY: 38,
            legFromPrev: { mode: 'car', line: 'CA-13 / Skyline Blvd', durMin: 20, cost: 0, note: 'Skyline Gate or Canyon Meadow' },
            desc: 'Serene East Bay second-growth coastal redwoods just minutes from Oakland — a calm final hike before flying home to SAN.',
            tip: 'Combined French + West Ridge + Stream loop runs ~5–6 mi (~1,100 ft gain). Zero valuables left visible in trunk!',
            image: 'assets/alpine-trail.jpg',
            rating: 4.9,
            trailStats: { distance: '8.2 km / 5.1 mi', elevation: '+335 m / 1,100 ft', difficulty: 'Moderate', trailhead: 'Skyline Gate Staging Area' },
            details: { access: 'Easy East Bay parking', driveToSFO: '35–45m clear / 60–90m rush', showerOption: 'Quick change at SFO lounge' }
          },
          {
            id: 'ca-d5-2',
            title: 'Rockridge / Temescal Lunch & Fuel Stop',
            category: 'food',
            durationMin: 60,
            cost: 28,
            carFree: false,
            bestWindow: '12:00–13:00',
            lat: 37.8444, lng: -122.2516,
            mapX: 44, mapY: 30,
            legFromPrev: { mode: 'car', line: 'CA-13 to College Ave', durMin: 18, cost: 0, note: 'Top up rental car gas nearby!' },
            desc: 'Refuel yourself and top off the rental gas tank before crossing the Bay Bridge or San Mateo Bridge back to SFO.',
            tip: 'Check Waze/Google Maps live before 14:30 — San Mateo Bridge (CA-92) is often smoother than Bay Bridge (I-80).',
            image: 'assets/hotel-stay.jpg',
            rating: 4.7,
            details: { access: 'Right off I-80 / CA-24', fuelTip: 'Fill gas BEFORE SFO exit', buffer: '60–90m rush margin' }
          }
        ]
      }
    ],
    exploreCatalog: [
      {
        id: 'ca-exp-1',
        title: 'McWay Falls Overlook (Julia Pfeiffer Burns)',
        category: 'scenic',
        image: 'assets/bigsur.jpg',
        rating: 5.0,
        carFree: false,
        priceLabel: '$10 park',
        durationMin: 40,
        subtitle: 'Iconic 80-ft waterfall pouring straight onto turquoise cove beach (18m south of Pfeiffer)',
        metrics: ['Day 1 Add-on', '0.5 mi walk', 'Top Photo'],
        desc: 'If Hwy 1 road conditions allow south of Big Sur, McWay Falls is California’s single most photographed cove waterfall.',
        tip: 'Check Caltrans QuickMap for Hwy 1 closure status before heading south of Pfeiffer Beach.'
      },
      {
        id: 'ca-exp-2',
        title: 'Sibley Volcanic Preserve (Oakland Alternative)',
        category: 'hike',
        image: 'assets/alpine-trail.jpg',
        rating: 4.7,
        carFree: false,
        priceLabel: 'Free',
        durationMin: 95,
        subtitle: '10-million-year-old extinct volcano ridge & stone labyrinths in Oakland Hills',
        metrics: ['4.8 km', 'Free Lot', 'Near OAK/SFO'],
        desc: 'Shorter, sunnier Day 5 hike right down Skyline Blvd from Redwood Regional Park.',
        tip: 'Great backup if you prefer a shorter morning loop before your flight.'
      }
    ],
    checklist: [
      { id: 'cac1', cat: 'Road Check', text: 'Verify Hwy 1 Big Sur road status on Caltrans QuickMap before Apr 17' },
      { id: 'cac2', cat: 'Offline', text: 'Download Google/AllTrails offline maps for Big Sur, Calla Lily Gate 18 & Pinnacles' },
      { id: 'cac3', cat: 'Cave', text: 'Pack headlamp/flashlight + 2.5L water for Pinnacles Bear Gulch Cave & High Peaks' },
      { id: 'cac4', cat: 'Security', text: 'Never leave bags visible in rental car (SFO, Santa Cruz, Panther Beach, Oakland!)' },
      { id: 'cac5', cat: 'Booking', text: 'Pre-book Mystery Spot Saturday timed tour + check Bear Gulch Cave bat closure status' }
    ]
  },

  'hkg-cx881-14h': {
    id: 'hkg-cx881-14h',
    name: 'Hong Kong (HKG) · No-Hotel Sprint',
    subtitle: 'CX881 → CX631 · 14h 40m Car-Free · Lantau, Peak, High West & Star Ferry',
    type: '14h Layover',
    country: 'Hong Kong',
    currency: 'HKD',
    heroImage: 'assets/hongkong.jpg',
    carFreeScore: 100,
    noBagStorage: true,
    noBagNote: 'Daypack only · No bag to check or store — zero locker drop/pickup detours! Freshen up inside HKG Terminal 1 free showers (near Gates 12 & 43) before boarding CX631.',
    passTip: 'Start smart on Bus S1 (HK$3.70!) to Tung Chung instead of paying HK$120 Airport Express twice. Use mobile Octopus for MTR, Peak Tram, Star Ferry (HK$5) & Kowloon Airport Express back (HK$105 Octopus / 22m).',
    airportCode: 'HKG',
    flightDepartTime: '21:15',
    airportBufferMin: 120,
    returnTransitMin: 22,
    returnHubName: 'Kowloon Station (Airport Express)',
    routeStrategy: {
      entryHub: 'HKG T1 → Bus S1 → Tung Chung',
      exitHub: 'Kowloon Stn → AE 22m → HKG T1',
      openJaw: true,
      tags: ['Airport-First', 'Open-Jaw', 'Zero Backtrack']
    },
    flightVariants: [
      { id: 'hkg-cx881-14h', label: 'CX881 · 14h 40m Actual Route (06:35→21:15)' },
      { id: 'hkg-lax-maa', label: 'CX885 · 26h 40m w/ Hotel (18:35→21:15+1)' }
    ],
    flightLegs: {
      inbound: {
        carrier: 'Cathay Pacific',
        flight: 'CX881',
        route: 'LAX 22:50 → HKG 06:35 (+2)',
        duration: '15h 45m · Early morning arrival',
        altNote: 'Matched to your real route: no hotel, no luggage storage, freshen at HKG T1.'
      },
      layover: {
        window: '14h 40m',
        label: 'No-Bag Sprint'
      },
      outbound: {
        carrier: 'Cathay Pacific',
        flight: 'CX631',
        route: 'HKG 21:15 → MAA 00:15 (+1)',
        duration: '5h 30m · Typical schedule'
      }
    },
    luggageLockers: [
      { location: 'No Locker Needed (Your Setup)', price: 'HK$0 saved', hours: 'Daypack only · Bags checked through' },
      { location: 'Optional Backup: HKG T1 L5 Hall A', price: 'HK$14/hr · cap HK$165', hours: '05:30–01:30 daily' }
    ],
    transitLines: [
      { id: 's1', label: 'Bus S1 (HKG ↔ Tung Chung · HK$3.70)', color: '#1E6B47' },
      { id: 'cable', label: 'Ngong Ping 360 & Peak Tram', color: '#C8572D' },
      { id: 'mtr', label: 'MTR Tung Chung Line', color: '#1D5A9E' },
      { id: 'ferry', label: 'Star Ferry → Kowloon AE (HK$105)', color: '#0E697A' }
    ],
    days: [
      {
        dayNum: 1,
        label: 'Your Actual Route · 06:35 → 21:15',
        startTime: '07:45',
        anchorStart: { time: '06:35', text: 'Land at HKG on CX881 from LAX · Clear immigration (no bags to collect or store!) · Freshen up & grab coffee at T1' },
        anchorEnd: { time: '18:53', text: 'Hard cutoff: Airport Express Kowloon Stn → HKG (22m, HK$105 Octopus) · Free T1 showers near Gates 12 & 43 before 21:15 CX631', sameDayDeparture: true },
        stops: [
          {
            id: 'hk8-1',
            title: 'Bus S1 to Tung Chung & Morning Coffee',
            category: 'transit',
            durationMin: 45,
            cost: 55,
            carFree: true,
            bestWindow: '07:59–08:44',
            lat: 22.2896, lng: 113.9410,
            mapX: 16, mapY: 30,
            legFromPrev: { mode: 'bus', line: 'Citybus S1', durMin: 14, cost: 4, note: 'HK$3.70 direct from HKG T1!' },
            desc: 'Genius airport-side start: skip backtracking to Central and grab milk tea / pineapple bun near Citygate while waiting for Ngong Ping 360 cable car opening.',
            tip: 'Weekday tip: Ngong Ping 360 opens 10:00 Mon–Fri (09:00 Sat/Sun). On weekdays you can take Bus 23 early (~HK$18.70) up and ride the cable car down!',
            image: 'assets/hongkong.jpg',
            rating: 4.9,
            details: { access: 'Direct outside HKG T1', fare: 'HK$3.70 (saves HK$116!)', coffeeStop: 'Citygate Outlets' }
          },
          {
            id: 'hk8-2',
            title: 'Ngong Ping 360 & Tian Tan Buddha',
            category: 'sight',
            durationMin: 120,
            cost: 295,
            carFree: true,
            bestWindow: '09:04–11:04',
            hours: {
              weekday: { open: '10:00', close: '18:00', note: 'Ride New Lantao Bus 23 up early (~HK$18.70) & cable car down!' },
              weekend: { open: '09:00', close: '18:30', note: 'Weekend early opening lets you catch the very first cable car.' }
            },
            lat: 22.2540, lng: 113.9050,
            mapX: 14, mapY: 66,
            legFromPrev: { mode: 'walk', line: 'Walk to Terminal', durMin: 10, cost: 0, note: 'Next to Tung Chung MTR Exit B' },
            desc: '25-minute scenic cable car gliding over Tung Chung Bay & Lantau peaks up to the 34m Tian Tan Big Buddha (268 steps) and Po Lin Monastery.',
            tip: 'Book cable car online ahead to jump queues. Hours: 09:00–18:30 weekends, 10:00–18:00 weekdays.',
            image: 'assets/alpine-trail.jpg',
            rating: 5.0,
            details: { access: 'Ngong Ping 360 Cable Car', fare: 'HK$275–315 RT (Std)', hours: '10:00 Wkdy / 09:00 Wknd' }
          },
          {
            id: 'hk8-3',
            title: 'Lunch in Ngong Ping Village',
            category: 'food',
            durationMin: 45,
            cost: 110,
            carFree: true,
            bestWindow: '11:19–12:04',
            lat: 22.2562, lng: 113.9016,
            mapX: 28, mapY: 78,
            legFromPrev: { mode: 'walk', line: 'Village Stroll', durMin: 5, cost: 0, note: 'Steps from Big Buddha stairs' },
            desc: 'Refuel right on Lantau with vegetarian monastery fare at Po Lin Hall or quick noodles & mango dessert in Ngong Ping Village before descending.',
            tip: 'Keep lunch under 45 min so you hit Victoria Peak & High West with clean afternoon light.',
            image: 'assets/hongkong.jpg',
            rating: 4.7,
            details: { access: 'Walkable from Buddha', cuisine: 'Vegetarian / Local Noodles', waitTime: '< 10 min before 12:00' }
          },
          {
            id: 'hk8-4',
            title: 'Cable Car Down + MTR Tung Chung → Central',
            category: 'transit',
            durationMin: 35,
            cost: 28,
            carFree: true,
            bestWindow: '12:39–13:14',
            lat: 22.2849, lng: 114.1582,
            mapX: 48, mapY: 42,
            legFromPrev: { mode: 'cable', line: 'NP360 Cable Down', durMin: 25, cost: 0, note: 'Included in RT ticket' },
            desc: 'Drop back to Tung Chung MTR and ride the smooth 30-min Tung Chung Line straight into Hong Kong Station / Central.',
            tip: 'With no bags to store or retrieve, you head straight out Exit J2 / Garden Rd toward the Peak Tram!',
            image: 'assets/hongkong.jpg',
            rating: 4.8,
            details: { access: 'MTR Tung Chung Line', fare: '~HK$28 Octopus', rideTime: '30 min direct' }
          },
          {
            id: 'hk8-5',
            title: 'Victoria Peak Tram Up',
            category: 'scenic',
            durationMin: 40,
            cost: 116,
            carFree: true,
            bestWindow: '13:39–14:19',
            lat: 22.2712, lng: 114.1499,
            mapX: 60, mapY: 66,
            legFromPrev: { mode: 'walk', line: 'Walk to Garden Rd', durMin: 15, cost: 0, note: 'Via Chater Garden / St. John’s' },
            desc: 'Ride Hong Kong’s iconic steep red funicular past skyscrapers straight up to Victoria Peak Tower.',
            tip: 'Sit on the right-hand side heading uphill for the dramatic tilted skyline framing.',
            image: 'assets/hongkong.jpg',
            rating: 4.9,
            details: { access: 'Garden Rd Lower Terminus', fare: 'HK$116 RT (HK$82 OW)', waitTime: '15–25m midday' }
          },
          {
            id: 'hk8-6',
            title: 'High West Viewing Point Hike (494 m)',
            category: 'hike',
            trailExtension: true,
            extensionParent: 'Peak Tram',
            durationMin: 80,
            cost: 0,
            carFree: true,
            bestWindow: '14:34–15:54',
            lat: 22.2739, lng: 114.1364,
            mapX: 80, mapY: 78,
            legFromPrev: { mode: 'walk', line: 'Harlech Rd Trail', durMin: 5, cost: 0, note: 'Flat shaded start from Peak Galleria' },
            desc: 'Hidden-gem summit hike beside Victoria Peak: panoramic 360° views over Victoria Harbour, Pok Fu Lam, Lamma Island & the Lantau ridge you just visited!',
            tip: 'Follow Lugard/Harlech Rd to the picnic clearing, then climb the stone steps to the 494m summit platform. Bring water!',
            image: 'assets/alpine-trail.jpg',
            rating: 5.0,
            trailStats: { distance: '3.5 km / 2.2 mi RT', elevation: '+180 m / -180 m', difficulty: 'Moderate', trailhead: 'Peak Galleria / Harlech Rd' },
            details: { access: 'Walk straight from Peak Tram', summit: '494 m', scenicScore: '9.9 / 10' }
          },
          {
            id: 'hk8-7',
            title: 'Dinner Before Ferry (Central / Pier Area)',
            category: 'food',
            durationMin: 55,
            cost: 165,
            carFree: true,
            bestWindow: '16:24–17:19',
            lat: 22.2836, lng: 114.1566,
            mapX: 66, mapY: 42,
            legFromPrev: { mode: 'cable', line: 'Peak Tram Down → Walk', durMin: 20, cost: 0, note: 'Easy return to Central / IFC' },
            desc: 'Relaxed pre-flight dinner in Central (Tim Ho Wan at HK Station, roast goose at Yung’s Tangerine Peel, or IFC harbor view) right before crossing the harbor.',
            tip: 'No bag pickup needed! Finish up by 17:20 to catch golden-to-twilight light on the Star Ferry.',
            image: 'assets/hongkong.jpg',
            rating: 4.8,
            details: { access: 'Walk downhill to Pier 7', budget: '~HK$165', pace: 'Unrushed 55m meal' }
          },
          {
            id: 'hk8-8',
            title: 'Star Ferry Crossing → Kowloon Airport Express',
            category: 'scenic',
            durationMin: 35,
            cost: 110,
            weekendFareDelta: 1.5,
            carFree: true,
            bestWindow: '17:37–18:12',
            hours: {
              weekday: { open: '06:30', close: '23:30', note: 'Weekday Star Ferry upper deck HK$5.00' },
              weekend: { open: '06:30', close: '23:30', note: 'Weekend/PH Star Ferry upper deck HK$6.50 (+HK$1.50)' }
            },
            lat: 22.2939, lng: 114.1686,
            mapX: 84, mapY: 20,
            legFromPrev: { mode: 'walk', line: 'Walk to Central Pier 7', durMin: 8, cost: 0, note: 'Short elevated walkway' },
            desc: 'Ride the classic green-and-white Star Ferry (HK$5 weekday upper deck!) across Victoria Harbour into Tsim Sha Tsui, grab skyline twilight photos, then walk/MTR 10m to Kowloon Station for the 22-min Airport Express straight to HKG T1.',
            tip: 'Board the 18:30–18:53 Airport Express (HK$105 Octopus) → arrive HKG ~19:15 → free Terminal 1 showers (Gates 12 & 43) before 21:15 CX631!',
            image: 'assets/hongkong.jpg',
            rating: 5.0,
            details: { access: 'Pier 7 → TST → Kowloon Stn', fare: 'HK$5 Ferry + HK$105 AE', hardCutoff: '18:53 Kowloon AE' }
          }
        ]
      }
    ],
    exploreCatalog: [
      {
        id: 'hk8-exp-1',
        title: 'HKG T1 Free Showers (Gates 12 & 43)',
        category: 'hotel',
        image: 'assets/hotel-stay.jpg',
        rating: 4.8,
        carFree: true,
        priceLabel: 'Free',
        durationMin: 35,
        subtitle: 'Matches your no-hotel reset · Clean hot showers right inside Terminal 1 airside',
        metrics: ['Airside T1', 'Free', 'No Hotel'],
        desc: 'Right after clearing security around 19:15, freshen up after High West & Lantau humidity before boarding CX631 (21:15 HKT → MAA).',
        tip: 'Bring a compact microfiber towel or buy/rent amenities at the vending kiosk.'
      },
      {
        id: 'hk8-exp-2',
        title: 'Dragon’s Back Ridge Hike (HK Trail Sec 8)',
        category: 'hike',
        image: 'assets/alpine-trail.jpg',
        rating: 5.0,
        carFree: true,
        priceLabel: 'HK$9.40 Bus 9',
        durationMin: 170,
        subtitle: 'Alternative full coastal trail (too long to combine with Ngong Ping + High West)',
        metrics: ['8.5 km', '+284 m', 'Swap Option'],
        desc: 'Classic Hong Kong Island ridge hike reachable via Shau Kei Wan MTR + Citybus 9. Adding on top of Ngong Ping + High West exceeds 18:53 cutoff!',
        tip: 'Great option for your next HKG layover if you already did Big Buddha.'
      },
      {
        id: 'hk8-exp-3',
        title: 'Bus 23 Early Lantau Shortcut (Weekday)',
        category: 'transit',
        image: 'assets/alpine-trail.jpg',
        rating: 4.6,
        carFree: true,
        priceLabel: 'HK$18.70',
        durationMin: 45,
        subtitle: 'Beat Ngong Ping 360’s 10:00 weekday opening by riding New Lantao Bus 23 up!',
        metrics: ['Early 07:15+', 'Saves 90m', 'Car-Free'],
        desc: 'If landing on a weekday at 06:35, Bus 23 climbs to Tian Tan Buddha before crowds arrive — then ride the cable car down.',
        tip: 'Buy a one-way cable car ticket downward at Ngong Ping Village.'
      }
    ],
    checklist: [
      { id: 'hk8c1', cat: 'No Bag', text: 'Verify LAX→HKG→MAA through-check at LAX desk so you travel daypack-only' },
      { id: 'hk8c2', cat: 'Refresh', text: 'Pack microfiber towel, clean tee & toiletries for free HKG T1 showers (Gates 12 & 43)' },
      { id: 'hk8c3', cat: 'Hours', text: 'Check weekday vs weekend Ngong Ping 360 opening (10:00 Mon–Fri / 09:00 Sat–Sun)' },
      { id: 'hk8c4', cat: 'Transit', text: 'Tap Octopus on Bus S1 (HK$3.70), Star Ferry (HK$5) & Kowloon AE (HK$105)' },
      { id: 'hk8c5', cat: 'Cutoff', text: 'Hard cutoff: 18:53 Airport Express from Kowloon Stn → 19:15 HKG (2h before CX631)' }
    ]
  },

  'hkg-lax-maa': {
    id: 'hkg-lax-maa',
    name: 'Hong Kong (HKG)',
    subtitle: 'Real Flight Test: LAX → HKG → MAA · 26h 40m Car-Free Layover',
    type: '24h Layover',
    country: 'Hong Kong',
    currency: 'HKD',
    heroImage: 'assets/hongkong.jpg',
    carFreeScore: 100,
    passTip: 'Add a digital Octopus Card to Apple/Google Wallet (or buy physical at HKG). Covers MTR, Citybus Route 9, Peak Tram & Star Ferry — Airport Express single HK$120 (discount on Klook/Trip).',
    airportCode: 'HKG',
    flightDepartTime: '21:15',
    airportBufferMin: 120,
    returnTransitMin: 24,
    returnHubName: 'Hong Kong Station (Airport Express)',
    flightVariants: [
      { id: 'hkg-cx881-14h', label: 'CX881 · 14h 40m Actual Route (06:35→21:15)' },
      { id: 'hkg-lax-maa', label: 'CX885 · 26h 40m w/ Hotel (18:35→21:15+1)' }
    ],
    flightLegs: {
      inbound: {
        carrier: 'Cathay Pacific',
        flight: 'CX885',
        route: 'LAX 11:55 → HKG 18:35 (+1)',
        duration: '15h 40m · Typical schedule',
        altNote: 'Alt morning arrival: CX881 (LAX 22:50 → HKG 06:35) for a 14h 40m no-hotel sprint.'
      },
      layover: {
        window: '26h 40m',
        label: 'HKG Layover'
      },
      outbound: {
        carrier: 'Cathay Pacific',
        flight: 'CX631',
        route: 'HKG 21:15 → MAA 00:15 (+1)',
        duration: '5h 30m · Typical schedule'
      }
    },
    luggageLockers: [
      { location: 'HKG Terminal 1 · Level 5 Arrivals Hall A', price: 'HK$14/hr · HK$165/day', hours: '05:30–01:30 daily (staffed)' },
      { location: 'Hong Kong Station · G/F Exit B (In-town Check-in)', price: 'HK$87 / 3–24h', hours: '07:30–21:30 · Cash only (HKD)' }
    ],
    transitLines: [
      { id: 'ae', label: 'Airport Express (HKG ↔ Central)', color: '#0E697A' },
      { id: 'mtr', label: 'MTR Island / Tsuen Wan Line', color: '#1D5A9E' },
      { id: 'bus', label: 'Citybus 9 (Dragon’s Back)', color: '#1E6B47' },
      { id: 'ferry', label: 'Star Ferry / Peak Tram', color: '#C8572D' }
    ],
    days: [
      {
        dayNum: 1,
        label: 'Day 1 · Arrival & Harbor',
        startTime: '19:15',
        anchorStart: { time: '18:35', text: 'Land at HKG on CX885 from LAX · Clear immigration (bags checked through to MAA or store at T1)' },
        anchorEnd: { time: '22:15', text: 'Sleep early near Central / Tsim Sha Tsui hub to reset jetlag for a packed Day 2' },
        stops: [
          {
            id: 'hkg-d1-1',
            title: 'Airport Express → Hong Kong Station',
            category: 'transit',
            durationMin: 25,
            cost: 120,
            carFree: true,
            bestWindow: '19:15–19:40',
            lat: 22.3152, lng: 113.9369,
            mapX: 16, mapY: 54,
            legFromPrev: { mode: 'rail', line: 'Airport Express', durMin: 24, cost: 0, note: 'Runs every 10 min · exact 24m ride' },
            desc: 'Fastest link from HKG T1 straight into Central. Check if bags are tagged through to MAA — if carrying bags, use T1 Level 5 storage or Hong Kong Station G/F.',
            tip: 'Buy Airport Express QR tickets in advance (~HK$100–110 vs HK$120 gate) or tap contactless card.',
            image: 'assets/hongkong.jpg',
            rating: 4.9,
            details: { access: 'Direct from T1 Arrivals', price: 'HK$120 single', hours: '05:50–01:15' }
          },
          {
            id: 'hkg-d1-2',
            title: 'Hub Check-in: Page148 / Butterfly on Wellington',
            category: 'hotel',
            durationMin: 35,
            cost: 1180,
            carFree: true,
            bestWindow: '19:50–20:25',
            lat: 22.2833, lng: 114.1544,
            mapX: 48, mapY: 50,
            legFromPrev: { mode: 'walk', line: 'Walk / MTR 1 stop', durMin: 10, cost: 0, note: 'Central covered walkways' },
            desc: 'Smart boutique stay steps from Hong Kong Station & MTR lines — zero morning commute friction before Day 2’s packed loop.',
            tip: 'Request a high quiet room with blackout curtains to beat LAX→HKG jetlag.',
            image: 'assets/hotel-stay.jpg',
            rating: 4.8,
            hotelStats: { walkToHub: '5 min to HK Stn', sleepScore: '9.4/10', tier: 'Boutique', lateCheckIn: '24/7 desk' },
            details: { access: 'Direct Airport Express hub', luggageDrop: 'Free after checkout', priceTier: '~HK$1,180/nt' }
          },
          {
            id: 'hkg-d1-3',
            title: 'Star Ferry Night Crossing & TST Promenade',
            category: 'scenic',
            durationMin: 55,
            cost: 5,
            carFree: true,
            bestWindow: '20:35–21:30',
            lat: 22.2939, lng: 114.1686,
            mapX: 62, mapY: 38,
            legFromPrev: { mode: 'ferry', line: 'Star Ferry (Central→TST)', durMin: 9, cost: 5, note: 'Upper deck HK$5 weekday / HK$6.50 wknd' },
            desc: 'Iconic harbor glide looking back at Hong Kong Island’s glowing neon skyline across Victoria Harbour.',
            tip: 'Sit on the upper deck facing the Central waterfront for the sharpest night skyline reflection.',
            image: 'assets/hongkong.jpg',
            rating: 5.0,
            details: { access: 'Walk from Central Pier 7', fare: 'HK$5.00 weekday', crowds: 'Light after 20:30' }
          },
          {
            id: 'hkg-d1-4',
            title: 'Tsim Sha Tsui Late Dim Sum / Wonton Noodle Fuel',
            category: 'food',
            durationMin: 45,
            cost: 135,
            carFree: true,
            bestWindow: '21:40–22:25',
            lat: 22.2974, lng: 114.1714,
            mapX: 68, mapY: 28,
            legFromPrev: { mode: 'walk', line: 'Walk', durMin: 10, cost: 0, note: 'Along Canton Rd / Ashley Rd' },
            desc: 'Fast piping-hot shrimp wonton noodles or roast goose right after landing, before heading back via MTR Tsuen Wan line.',
            tip: 'Keep dinner light and turn in by 23:00 so a 07:30 Day 2 start feels fresh.',
            image: 'assets/hongkong.jpg',
            rating: 4.7,
            details: { access: 'MTR TST 2m walk', waitTime: '< 10 min', dietary: 'Noodles / Dim Sum' }
          }
        ]
      },
      {
        dayNum: 2,
        label: 'Day 2 · Trail, Peak & CX631',
        startTime: '07:30',
        anchorStart: { time: '07:30', text: 'Check out & leave bags at hotel / HK Station Exit B (Cash HKD) · Grab Hong Kong milk tea' },
        anchorEnd: { time: '18:51', text: 'Board Airport Express from Hong Kong Station → HKG (24m ride · 120m buffer before 21:15 CX631 to MAA)', sameDayDeparture: true },
        stops: [
          {
            id: 'hkg-d2-1',
            title: 'Dragon’s Back Ridge Hike (HK Trail Sec 8)',
            category: 'hike',
            durationMin: 175,
            cost: 26,
            carFree: true,
            bestWindow: '08:25–11:20',
            lat: 22.2389, lng: 114.2425,
            mapX: 84, mapY: 74,
            legFromPrev: { mode: 'bus', line: 'MTR Island → Citybus 9', durMin: 42, cost: 17, note: 'Shau Kei Wan → To Tei Wan (HK$9.40 bus)' },
            desc: 'Hong Kong’s signature coastal mountain ridge trail above emerald Shek O beaches and the South China Sea.',
            tip: 'Start early before midday humidity! Exit down to Big Wave Bay or return via Citybus 9 back to Shau Kei Wan MTR.',
            image: 'assets/alpine-trail.jpg',
            rating: 5.0,
            trailStats: { distance: '8.5 km / 5.3 mi', elevation: '+284 m / -284 m', difficulty: 'Moderate', trailhead: 'To Tei Wan (Citybus 9)' },
            details: { access: '100% MTR + Citybus 9', scenicScore: '9.9 / 10', water: 'Bring 1.5L (no mid-trail stalls)' }
          },
          {
            id: 'hkg-d2-2',
            title: 'Tim Ho Wan Express Dim Sum (HK Station)',
            category: 'food',
            durationMin: 55,
            cost: 125,
            carFree: true,
            bestWindow: '12:15–13:10',
            lat: 22.2849, lng: 114.1582,
            mapX: 54, mapY: 36,
            legFromPrev: { mode: 'rail', line: 'Citybus 9 → MTR Island', durMin: 44, cost: 9, note: 'Direct back to Hong Kong Stn' },
            desc: 'Famous baked BBQ pork buns & har gow right inside Hong Kong Station — zero detour after the hike.',
            tip: 'Grab the paper order sheet immediately and tick pork buns + siu mai.',
            image: 'assets/hongkong.jpg',
            rating: 4.8,
            details: { access: 'Inside HK Station L1', waitTime: '10–15 min', signature: 'Baked Char Siu Bao' }
          },
          {
            id: 'hkg-d2-3',
            title: 'Man Mo Temple & Central Escalator Loop',
            category: 'sight',
            durationMin: 60,
            cost: 0,
            carFree: true,
            bestWindow: '13:30–14:30',
            lat: 22.2840, lng: 114.1503,
            mapX: 30, mapY: 50,
            legFromPrev: { mode: 'walk', line: 'Mid-Levels Escalator', durMin: 12, cost: 0, note: 'World’s longest covered escalator' },
            desc: 'Atmospheric incense coils beneath historic timber beams, then stroll Hollywood Road’s street art and Tai Kwun courtyard.',
            tip: 'Great shaded recovery stroll between your morning hike and Victoria Peak.',
            image: 'assets/hongkong.jpg',
            rating: 4.7,
            details: { access: 'Flat + escalator', admission: 'Free', crowds: 'Light afternoon' }
          },
          {
            id: 'hkg-d2-4',
            title: 'Victoria Peak Tram & Lugard Road Cliff Walk',
            category: 'scenic',
            durationMin: 105,
            cost: 116,
            carFree: true,
            bestWindow: '14:55–16:40',
            lat: 22.2712, lng: 114.1499,
            mapX: 18, mapY: 74,
            legFromPrev: { mode: 'cable', line: 'Peak Tram (Garden Rd)', durMin: 15, cost: 0, note: 'Included in HK$116 RT fare' },
            desc: 'Iconic steep funicular up to Hong Kong’s highest island viewpoint plus the flat, shaded 30-min Lugard Road skyline balcony.',
            tip: 'Skip the paid Sky Terrace if short on budget — Lugard Road overlook (free!) has wider panoramic harbor angles.',
            image: 'assets/hongkong.jpg',
            rating: 4.9,
            details: { access: 'Peak Tram from Central', fare: 'HK$116 RT (HK$82 OW)', goldenHour: 'Epic after 16:30' }
          },
          {
            id: 'hkg-d2-5',
            title: 'Grab Bags & Airport Lounge Shower Buffer',
            category: 'transit',
            durationMin: 40,
            cost: 0,
            carFree: true,
            bestWindow: '17:15–17:55',
            lat: 22.2856, lng: 114.1588,
            mapX: 66, mapY: 16,
            legFromPrev: { mode: 'walk', line: 'Peak Tram Down → Walk', durMin: 20, cost: 0, note: 'Downhill to Hong Kong Station' },
            desc: 'Retrieve bags at hotel or HK Station, change into clean flight clothes after Dragon’s Back, and head comfortably to the Airport Express platform.',
            tip: 'Leaves ~50 min safety cushion before the 18:51 hard cutoff for Cathay Pacific CX631 (21:15 HKT → MAA)!',
            image: 'assets/hotel-stay.jpg',
            rating: 4.9,
            details: { access: 'HK Station Platform 1', hardCutoff: '18:51 train → 19:15 HKG', nextFlight: 'CX631 · 21:15' }
          }
        ]
      }
    ],
    exploreCatalog: [
      {
        id: 'hkg-exp-1',
        title: 'Ngong Ping 360 & Tian Tan Buddha',
        category: 'scenic',
        image: 'assets/alpine-trail.jpg',
        rating: 4.9,
        carFree: true,
        priceLabel: 'HK$275–315 RT',
        durationMin: 195,
        subtitle: '25-min cable car right near HKG Airport! Swap for Dragon’s Back if short on time',
        metrics: ['Near HKG', 'Cable Car', '3h 15m'],
        desc: 'Best alternative if you want to stay close to Tung Chung / HKG on Day 2 before CX631. Stunning Lantau sea & mountain views.',
        tip: 'Store bags at Citygate Outlets lockers in Tung Chung before riding up.'
      },
      {
        id: 'hkg-exp-2',
        title: 'Lion Rock Ridge Hike',
        category: 'hike',
        image: 'assets/alpine-trail.jpg',
        rating: 4.9,
        carFree: true,
        priceLabel: 'Free (MTR)',
        durationMin: 190,
        subtitle: 'Iconic Kowloon peak with dramatic vertical skyline views',
        metrics: ['6.4 km', '+460 m', 'Harder'],
        desc: 'Steeper & sweatier alternative to Dragon’s Back, overlooking all of Kowloon and Hong Kong Island.',
        tip: 'Bring 2L water and allow shower time before CX631.'
      },
      {
        id: 'hkg-exp-3',
        title: 'Novotel Citygate (Airport / Tung Chung)',
        category: 'hotel',
        image: 'assets/hotel-stay.jpg',
        rating: 4.7,
        carFree: true,
        priceLabel: 'HK$1,350/nt',
        durationMin: 35,
        subtitle: 'Free 5-min shuttle to HKG & steps from Ngong Ping 360 cable car',
        metrics: ['5m to HKG', 'Sleep 9.5/10', 'Airport Hub'],
        desc: 'Ideal if landing late on CX885 or prioritizing Lantau Island / Big Buddha before your evening flight to MAA.',
        tip: 'Direct MTR Tung Chung line still reaches Central in 30 min.'
      },
      {
        id: 'hkg-exp-4',
        title: 'Regala Skycity Hotel (Connected to HKG)',
        category: 'hotel',
        image: 'assets/hotel-stay.jpg',
        rating: 4.6,
        carFree: true,
        priceLabel: 'HK$990/nt',
        durationMin: 30,
        subtitle: 'Modern skybridge hotel connected to HKG Terminal 1',
        metrics: ['At HKG', 'Sleep 9.2/10', 'Zero Transfer'],
        desc: 'Great value transit-hub stay if traveling with heavy luggage for India bound flights.',
        tip: 'Easy morning hop straight onto Airport Express or bus S1.'
      },
      {
        id: 'hkg-exp-5',
        title: 'Temple Street Night Market Express',
        category: 'sight',
        image: 'assets/hongkong.jpg',
        rating: 4.5,
        carFree: true,
        priceLabel: 'Free stroll',
        durationMin: 55,
        subtitle: 'Classic neon Kowloon night stalls near Jordan MTR (Day 1 option)',
        metrics: ['MTR Jordan', 'Evening', '55 min'],
        desc: 'Lively night-market detour after Star Ferry if you aren’t tired from the 15h40m LAX flight.',
        tip: 'Skip if landing jetlagged — sleep wins for Dragon’s Back.'
      }
    ],
    checklist: [
      { id: 'hkc1', cat: 'Flight', text: 'Confirm through-check bags LAX → HKG → MAA at LAX Cathay desk (saves huge hassle!)' },
      { id: 'hkc2', cat: 'Transit', text: 'Load Octopus Card in mobile wallet + pre-buy Airport Express QR discount ticket' },
      { id: 'hkc3', cat: 'Cash', text: 'Carry HK$150 cash if storing bags at Hong Kong Station Exit B (cash only!)' },
      { id: 'hkc4', cat: 'Trail', text: 'Pack breathable hike shirt + spare flight outfit for post-Dragon’s Back refresh' },
      { id: 'hkc5', cat: 'Return', text: 'Hard cutoff: 18:51 Airport Express → arrives HKG 19:15 (2h buffer before 21:15 CX631)' }
    ]
  },

  'zurich-24h': {
    id: 'zurich-24h',
    name: 'Zurich',
    subtitle: '24h Car-Free Layover · Old Town, Alpine Ridge & Lake Ferry',
    type: '24h Layover',
    country: 'Switzerland',
    currency: 'CHF',
    heroImage: 'assets/zurich.jpg',
    carFreeScore: 99,
    passTip: 'Buy the ZVV 24h Day Pass (Zones 110 + 121) — CHF 14.40 covers airport train, S10 mountain rail, trams & lake ferry.',
    airportCode: 'ZRH',
    flightDepartTime: '09:00',
    airportBufferMin: 90,
    returnTransitMin: 15,
    returnHubName: 'Zurich HB (Main Station)',
    routeStrategy: {
      entryHub: 'ZRH → SBB IR36 → Zurich HB',
      exitHub: 'Zurich HB → SBB → ZRH',
      openJaw: false,
      tags: ['Rail-Hub Loop', '11m Airport Link']
    },
    luggageLockers: [
      { location: 'Zurich HB · Lower Level (ShopVille)', price: 'CHF 6–9 / 24h', hours: '24/7 coin & card lockers' },
      { location: 'Zurich Airport (ZRH) · Check-in 2', price: 'CHF 10 / 24h', hours: '06:00–22:30 staffed desk' }
    ],
    transitLines: [
      { id: 'sbb-ir', label: 'SBB Rail (ZRH ↔ HB)', color: '#1D5A9E' },
      { id: 's10', label: 'SZU S10 (Uetliberg Ridge)', color: '#C8572D' },
      { id: 'tram', label: 'VBZ Tram / Walk', color: '#5E4380' },
      { id: 'ferry', label: 'ZSG Lake Zurich Ferry', color: '#0E697A' }
    ],
    days: [
      {
        dayNum: 1,
        label: 'Day 1 · Arrival & Peaks',
        startTime: '09:20',
        anchorStart: { time: '09:00', text: 'Land at Zurich Airport (ZRH) · Clear passport control & follow rail signs' },
        anchorEnd: { time: '07:15', text: 'Next-day target: Board SBB IR36/S2 from HB → ZRH (11m ride, 90m+ before 09:00 flight)', nextDay: true },
        stops: [
          {
            id: 'zh-1',
            title: 'Zurich HB Lockers & Coffee Drop',
            category: 'transit',
            lockerStop: true,
            lockerFee: 8,
            durationMin: 25,
            cost: 8,
            carFree: true,
            bestWindow: '09:20–09:45',
            lat: 47.3779, lng: 8.5402,
            mapX: 49, mapY: 16,
            legFromPrev: { mode: 'rail', line: 'SBB IR36', durMin: 11, cost: 0, note: 'Covered by ZVV 24h Pass' },
            desc: 'Stash cabin bags in lower-level lockers beside Platform 31, grab a quick flat white at Miro or Sprüngli express.',
            tip: 'Keep a daypack with trail shell, water bottle & transit card on your phone (SBB Mobile app).',
            image: 'assets/hotel-stay.jpg',
            rating: 4.9,
            details: { access: 'Direct rail from ZRH', lockerSize: 'Carry-on & large', crowds: 'Low before 10:00' }
          },
          {
            id: 'zh-2',
            title: 'Lindenhof Terrace & Old Town Spires',
            category: 'sight',
            durationMin: 75,
            cost: 0,
            carFree: true,
            bestWindow: '10:00–11:15',
            lat: 47.3730, lng: 8.5409,
            mapX: 72, mapY: 28,
            legFromPrev: { mode: 'walk', line: 'Walk', durMin: 9, cost: 0, note: 'Along Bahnhofstrasse / Rennweg' },
            desc: 'Quiet hilltop Roman fort overlook above the Limmat, then cross the river to Fraumünster (Chagall windows) and Grossmünster towers.',
            tip: 'Climb Grossmünster Karlsturm (187 steps) for the clearest morning roof-and-lake frame.',
            image: 'assets/zurich.jpg',
            rating: 4.8,
            details: { access: 'Flat walk + optional stairs', admission: 'Free (Tower CHF 5)', crowds: 'Light before 11:00' }
          },
          {
            id: 'zh-3',
            title: 'Hiltl Express / Sternen Grill Quick Fuel',
            category: 'food',
            durationMin: 40,
            cost: 19,
            carFree: true,
            bestWindow: '11:30–12:10',
            lat: 47.3672, lng: 8.5446,
            mapX: 83, mapY: 48,
            legFromPrev: { mode: 'walk', line: 'Walk', durMin: 7, cost: 0, note: 'Cross Quaibrücke promenade' },
            desc: 'Zero-wait pay-by-weight buffet at Europe’s oldest vegetarian spot or iconic St. Galler bratwurst right by Bellevue.',
            tip: 'Eat 15 minutes early to dodge the 12:15 Zurich office rush.',
            image: 'assets/zurich.jpg',
            rating: 4.6,
            details: { access: 'Bellevue tram hub', waitTime: '< 6 min', dietary: 'Veg / Classic options' }
          },
          {
            id: 'zh-4',
            title: 'Uetliberg → Felsenegg Ridge Hike',
            category: 'hike',
            trailExtension: true,
            extensionParent: 'S10 Ridge Rail',
            durationMin: 165,
            cost: 0,
            carFree: true,
            bestWindow: '12:45–15:30',
            lat: 47.3497, lng: 8.4919,
            mapX: 18, mapY: 52,
            legFromPrev: { mode: 'rail', line: 'Tram 11 → SZU S10', durMin: 32, cost: 0, note: 'Direct mountain rail to ridge top' },
            desc: 'Signature car-free alpine ridge trail above Lake Zurich with sweeping views of the Glarus Alps, Eiger & Titlis on clear days.',
            tip: 'Stop at Felsenegg lookout tower, then ride the cable car down to Adliswil S4 train back into town.',
            image: 'assets/alpine-trail.jpg',
            rating: 4.9,
            trailStats: { distance: '6.2 km / 3.8 mi', elevation: '+190 m / -230 m', difficulty: 'Easy–Moderate', trailhead: 'Uetliberg S10 (10m walk)' },
            details: { access: '100% Rail + Cable Car', water: 'Fountains along ridge', scenicScore: '9.8 / 10' }
          },
          {
            id: 'zh-5',
            title: 'Lake Zurich ZSG Scenic Boat Cruise',
            category: 'scenic',
            durationMin: 60,
            cost: 0,
            carFree: true,
            bestWindow: '16:15–17:15',
            lat: 47.3663, lng: 8.5416,
            mapX: 58, mapY: 82,
            legFromPrev: { mode: 'rail', line: 'Cable → S4 → Tram', durMin: 34, cost: 0, note: 'Adliswil → Bürkliplatz pier' },
            desc: 'Catch the short round-trip steamer loop from Bürkliplatz during late afternoon light reflecting off snow-dusted peaks.',
            tip: 'Stand on the upper starboard deck leaving Bürkliplatz for uninterrupted Old Town + Alps framing.',
            image: 'assets/zurich.jpg',
            rating: 4.8,
            details: { access: 'Included in ZVV Day Pass', goldenHour: '16:30–17:20', crowds: 'Moderate' }
          },
          {
            id: 'zh-6',
            title: 'Bürkliplatz & Seefeld Sunset Terrace',
            category: 'scenic',
            durationMin: 45,
            cost: 0,
            carFree: true,
            bestWindow: '17:25–18:10',
            lat: 47.3545, lng: 8.5542,
            mapX: 82, mapY: 72,
            legFromPrev: { mode: 'walk', line: 'Lakeside Walk', durMin: 12, cost: 0, note: 'Flat lakeside promenade' },
            desc: 'Golden hour mirror views across the lake toward the Uetliberg silhouette you just hiked.',
            tip: 'Grab warm marroni (chestnuts) in autumn/winter from the kiosk by Bellevue.',
            image: 'assets/alpine-trail.jpg',
            rating: 4.7,
            details: { access: 'Flat stroll', photoTip: 'Use Chinese Garden jetty', bestLight: '25m before sunset' }
          },
          {
            id: 'zh-7',
            title: 'Check-in: Ruby Mimi (Beatenplatz Hub)',
            category: 'hotel',
            durationMin: 40,
            cost: 215,
            carFree: true,
            bestWindow: '18:30–19:10',
            lat: 47.3760, lng: 8.5400,
            mapX: 43, mapY: 38,
            legFromPrev: { mode: 'tram', line: 'VBZ Tram 4', durMin: 14, cost: 0, note: 'Direct to HB / Beatenplatz' },
            desc: 'Boutique lean-luxury stay 3 minutes on foot from Zurich HB airport platforms — ideal for fast morning departures.',
            tip: 'Ask for a courtyard-facing room (level 4+) for guaranteed deep sleep on a short layover.',
            image: 'assets/hotel-stay.jpg',
            rating: 4.7,
            hotelStats: { walkToHub: '3 min to HB', sleepScore: '9.4/10', tier: 'Boutique', lateCheckIn: '24h self kiosk' },
            details: { access: '3m walk to ZRH train', luggageDrop: 'Free 24h', priceTier: 'CHF 215/night' }
          },
          {
            id: 'zh-8',
            title: 'Zurich West & Viadukt Evening Walk',
            category: 'food',
            durationMin: 80,
            cost: 34,
            carFree: true,
            bestWindow: '19:30–20:50',
            lat: 47.3863, lng: 8.5194,
            mapX: 20, mapY: 20,
            legFromPrev: { mode: 'tram', line: 'VBZ Tram 4', durMin: 11, cost: 0, note: 'Stops right at Schiffbau' },
            desc: 'Industrial-chic dining under 19th-century railway arches with Markthalle tapas, local craft beer & Frau Gerolds Garten.',
            tip: 'Keep bedtime by 22:00 so your 06:30 alarm for ZRH feels effortless.',
            image: 'assets/hotel-stay.jpg',
            rating: 4.7,
            details: { access: 'Tram 4 door-to-door', ambiance: 'Lively yet compact', sleepMargin: '8h+ before wakeup' }
          }
        ]
      }
    ],
    exploreCatalog: [
      {
        id: 'zh-exp-h1',
        title: 'Hotel Schweizerhof Zurich',
        category: 'hotel',
        image: 'assets/hotel-stay.jpg',
        rating: 4.9,
        carFree: true,
        priceLabel: 'CHF 380/nt',
        durationMin: 40,
        subtitle: 'Directly across from Zurich HB tracks · Triple-glazed quiet rooms',
        metrics: ['1 min to HB', 'Sleep 9.8/10', 'Luxury'],
        desc: 'Best ultra-convenient luxury hub hotel for a short Zurich layover — literally cross Bahnhofplatz to catch the 11-min airport train.',
        tip: 'Ideal for flights before 08:30 with luggage.'
      },
      {
        id: 'zh-exp-h2',
        title: 'Capsule Hotel Alpine Garden (ZRH)',
        category: 'hotel',
        image: 'assets/hotel-stay.jpg',
        rating: 4.5,
        carFree: true,
        priceLabel: 'CHF 78/nt',
        durationMin: 30,
        subtitle: 'Inside Zurich Airport Terminal · Zero morning commute stress',
        metrics: ['Inside ZRH', 'Budget Pod', '24/7 Check-in'],
        desc: 'Smart pod stay inside the airport complex — great if landing past midnight or flying out at 06:30.',
        tip: 'Book a corner upper pod for extra quiet.'
      },
      {
        id: 'zh-exp-t1',
        title: 'Hönggerberg Panorama Loop',
        category: 'hike',
        image: 'assets/alpine-trail.jpg',
        rating: 4.6,
        carFree: true,
        priceLabel: 'Free',
        durationMin: 95,
        subtitle: '4.4 km wooded ridge overlooking Limmat Valley & city spires',
        metrics: ['4.4 km', '+120 m', 'Bus 80'],
        desc: 'Fast green escape with zero tourist crowds, reachable directly on VBZ Bus 80 or Tram 13.',
        tip: 'Bring light trail shoes after rain.'
      },
      {
        id: 'zh-exp-t2',
        title: 'Fronalpstock Day Extension',
        category: 'hike',
        image: 'assets/alpine-trail.jpg',
        rating: 5.0,
        carFree: true,
        priceLabel: 'CHF 52',
        durationMin: 240,
        subtitle: 'Iconic Lake Lucerne ridge trail via Stoos funicular (world’s steepest)',
        metrics: ['5.8 km', '+340 m', 'Best for 48h'],
        desc: 'Dramatic razor-back alpine panorama above ten Swiss lakes. Too tight for most 24h layovers unless skipping Old Town.',
        tip: 'Save for a 2+ day stay or Swiss weekend escape.'
      },
      {
        id: 'zh-exp-s1',
        title: 'Kunsthaus Zurich Chipperfield Wing',
        category: 'sight',
        image: 'assets/zurich.jpg',
        rating: 4.8,
        carFree: true,
        priceLabel: 'CHF 26',
        durationMin: 90,
        subtitle: 'Rain-proof backup · Giacometti, Monet & Bührle collection',
        metrics: ['Tram 3/5', 'Indoor', '90 min'],
        desc: 'World-class museum only 6 minutes by tram from Bellevue — perfect pivot if alpine ridge fog rolls in.',
        tip: 'Open late until 20:00 on Thursdays.'
      },
      {
        id: 'zh-exp-sc1',
        title: 'Polybahn & ETH Terrace Overlook',
        category: 'scenic',
        image: 'assets/zurich.jpg',
        rating: 4.8,
        carFree: true,
        priceLabel: 'Free w/ Pass',
        durationMin: 35,
        subtitle: 'Vintage 1889 red funicular up to Einstein’s university balcony',
        metrics: ['2 min ride', 'Top Photo', 'Car-Free'],
        desc: 'The single highest-payoff 2-minute transit ride in Zurich, framing the entire Old Town, river and lake.',
        tip: 'Best right at dusk as church spires light up.'
      }
    ],
    checklist: [
      { id: 'c1', cat: 'Transit', text: 'Download SBB Mobile app & activate ZVV 24h Day Pass (Zones 110 + 121)' },
      { id: 'c2', cat: 'Luggage', text: 'Reserve or carry CHF coins / contactless card for HB lower-level lockers' },
      { id: 'c3', cat: 'Trail', text: 'Pack compact rain shell, light grippy shoes & refillable bottle (fountains everywhere)' },
      { id: 'c4', cat: 'Safety', text: 'Save morning ZRH train backups: IR36 & S2 depart every 8–10 minutes from HB' },
      { id: 'c5', cat: 'Offline', text: 'Screenshot Lindenhof & Uetliberg–Felsenegg ridge route map for offline battery mode' }
    ]
  },

  'seattle-24h': {
    id: 'seattle-24h',
    name: 'Seattle',
    subtitle: '24h Car-Free Layover · Ferry, Bluff Trail & Skyline Sunset',
    type: '24h Layover',
    country: 'USA',
    currency: 'USD',
    heroImage: 'assets/seattle.jpg',
    carFreeScore: 93,
    passTip: 'Tap your ORCA card ($3 Link 1 Line, $9.85 Bainbridge ferry round-trip — westbound ferry is free from Bainbridge!).',
    airportCode: 'SEA',
    flightDepartTime: '09:30',
    airportBufferMin: 90,
    returnTransitMin: 38,
    returnHubName: 'Westlake Link Station',
    luggageLockers: [
      { location: 'SEA-TAC Smarte Carte Baggage Storage', price: '$10–15 / 24h', hours: 'Daily 05:00–22:00' },
      { location: 'Downtown Hotel Hold (Westlake Hub)', price: 'Free w/ stay', hours: '24/7 front desk' }
    ],
    transitLines: [
      { id: 'link', label: 'Link 1 Line Light Rail', color: '#1E6B47' },
      { id: 'ferry', label: 'WA State Ferry', color: '#0E697A' },
      { id: 'bus', label: 'King County Metro Bus', color: '#1D5A9E' },
      { id: 'walk', label: 'Walk / Monorail', color: '#C8572D' }
    ],
    days: [
      {
        dayNum: 1,
        label: 'Day 1 · Sound & Bluffs',
        startTime: '09:40',
        anchorStart: { time: '09:00', text: 'Land at SEA-TAC · Walk skybridge to Link 1 Line rail station (38m downtown)' },
        anchorEnd: { time: '07:10', text: 'Next-day target: Board Link 1 Line south from Westlake → SEA Airport', nextDay: true },
        stops: [
          {
            id: 'sea-1',
            title: 'Pike Place Market Early Loop',
            category: 'sight',
            durationMin: 70,
            cost: 16,
            carFree: true,
            bestWindow: '09:40–10:50',
            lat: 47.6097, lng: -122.3422,
            mapX: 54, mapY: 50,
            legFromPrev: { mode: 'rail', line: 'Link 1 Line', durMin: 38, cost: 3, note: 'SEA → Westlake + 5m walk' },
            desc: 'Beat cruise-ship crowds for Piroshky Piroshky, flying fish stalls, Beecher’s cheese & Elliott Bay Overlook.',
            tip: 'Drop bags at your Westlake hotel before walking down Pine St.',
            image: 'assets/seattle.jpg',
            rating: 4.9,
            details: { access: '5m walk from Westlake', crowds: 'Calm before 10:30', price: 'Free entry' }
          },
          {
            id: 'sea-2',
            title: 'Discovery Park Bluff & Lighthouse Trail',
            category: 'hike',
            durationMin: 150,
            cost: 0,
            carFree: true,
            bestWindow: '11:30–14:00',
            lat: 47.6615, lng: -122.4357,
            mapX: 28, mapY: 22,
            legFromPrev: { mode: 'bus', line: 'Metro Bus 33', durMin: 26, cost: 3, note: 'Direct to Discovery Park East Gate' },
            desc: 'Classic Pacific Northwest forested bluff trail descending to West Point Lighthouse with Olympic Mountain & Sound views.',
            tip: 'Loop clockwise via South Beach for dramatic open water panoramas.',
            image: 'assets/alpine-trail.jpg',
            rating: 4.9,
            trailStats: { distance: '4.5 km / 2.8 mi', elevation: '+140 m / -140 m', difficulty: 'Moderate', trailhead: 'East Gate Bus 33 Stop' },
            details: { access: '100% Bus 33 direct', scenicScore: '9.6 / 10', gear: 'Light windbreaker' }
          },
          {
            id: 'sea-3',
            title: 'Bainbridge Island Scenic Ferry',
            category: 'scenic',
            durationMin: 110,
            cost: 10,
            carFree: true,
            bestWindow: '14:45–16:35',
            lat: 47.6229, lng: -122.5105,
            mapX: 16, mapY: 64,
            legFromPrev: { mode: 'ferry', line: 'Bus 33 → WSF Ferry', durMin: 35, cost: 0, note: 'Colman Dock Pier 52 crossing' },
            desc: 'Iconic 35-minute Puget Sound voyage — the absolute best view of Seattle skyline, Space Needle & Mt. Rainier.',
            tip: 'Walk 8 min to Eagle Harbor bakery on Bainbridge, then catch the next ferry right back (return leg is free!).',
            image: 'assets/seattle.jpg',
            rating: 5.0,
            details: { access: 'Walk-on ferry passenger', bestDeck: 'Upper aft departing SEA', cost: '$9.85 round-trip' }
          },
          {
            id: 'sea-4',
            title: 'Kerry Park Golden Hour Overlook',
            category: 'scenic',
            durationMin: 50,
            cost: 0,
            carFree: true,
            bestWindow: '17:15–18:05',
            lat: 47.6295, lng: -122.3599,
            mapX: 48, mapY: 28,
            legFromPrev: { mode: 'bus', line: 'Metro Bus 2 / 13', durMin: 22, cost: 3, note: 'Steep Queen Anne hill ride' },
            desc: 'Seattle’s postcard skyline panorama — watch downtown towers glow beside Mt. Rainier at dusk.',
            tip: 'Grab hot cider at the corner café before riding down to Seattle Center.',
            image: 'assets/seattle.jpg',
            rating: 4.9,
            details: { access: 'Bus 2 saves 15m steep climb', photoTip: 'West railing frames Needle + Rainier', crowds: 'Busy at sunset' }
          },
          {
            id: 'sea-5',
            title: 'Chihuly Glass & Space Needle Twilight',
            category: 'sight',
            durationMin: 75,
            cost: 36,
            carFree: true,
            bestWindow: '18:20–19:35',
            lat: 47.6205, lng: -122.3493,
            mapX: 47, mapY: 37,
            legFromPrev: { mode: 'walk', line: 'Downhill Walk', durMin: 12, cost: 0, note: 'Easy Queen Anne slope' },
            desc: 'Illuminated blown-glass gardens right next to the Monorail station for a fast ride back downtown.',
            tip: 'Pre-book timed entry 10 days ahead during summer weekends.',
            image: 'assets/seattle.jpg',
            rating: 4.8,
            details: { access: 'Monorail direct to Westlake', indoor: 'Yes — great rainy backup', bestTime: 'Blue hour' }
          },
          {
            id: 'sea-6',
            title: 'Hotel Theodore (Westlake Transit Hub)',
            category: 'hotel',
            durationMin: 45,
            cost: 229,
            carFree: true,
            bestWindow: '19:50–20:35',
            lat: 47.6114, lng: -122.3338,
            mapX: 59, mapY: 46,
            legFromPrev: { mode: 'rail', line: 'Seattle Monorail', durMin: 4, cost: 4, note: 'Seattle Center → Westlake Mall' },
            desc: 'Stylish boutique hotel just 2 blocks from Link 1 Line south platforms for effortless airport mornings.',
            tip: 'Complimentary morning espresso bar opens early for layover travelers.',
            image: 'assets/hotel-stay.jpg',
            rating: 4.7,
            hotelStats: { walkToHub: '2 min to Link', sleepScore: '9.2/10', tier: 'Boutique', lateCheckIn: '24/7 desk' },
            details: { access: '2 blocks to SEA rail', luggageDrop: 'Free', priceTier: '$229/night' }
          }
        ]
      }
    ],
    exploreCatalog: [
      {
        id: 'sea-exp-1',
        title: 'Alki Beach Water Taxi & Trail',
        category: 'scenic',
        image: 'assets/seattle.jpg',
        rating: 4.8,
        carFree: true,
        priceLabel: '$6.25',
        durationMin: 90,
        subtitle: '12-min King County Water Taxi across Elliott Bay to lighthouse promenade',
        metrics: ['Water Taxi', 'Flat 4 km', 'Car-Free'],
        desc: 'Great swap for Discovery Park if you want zero hills and sweeping downtown reflection shots.',
        tip: 'Grab fish tacos at Marination Ma Kai right at the pier.'
      },
      {
        id: 'sea-exp-2',
        title: 'CitizenM Pioneer Square / SLU',
        category: 'hotel',
        image: 'assets/hotel-stay.jpg',
        rating: 4.7,
        carFree: true,
        priceLabel: '$175/nt',
        durationMin: 35,
        subtitle: 'Smart compact pod-luxury rooms steps from ferry & Link rail',
        metrics: ['4m to Link', 'Sleep 9.3/10', 'Smart Hotel'],
        desc: 'Ultra-efficient layover rooms with blackout blinds and rapid app check-in.',
        tip: 'Top-floor rooms face Elliott Bay.'
      },
      {
        id: 'sea-exp-3',
        title: 'Rattlesnake Ledge (Trailhead Direct Bus)',
        category: 'hike',
        image: 'assets/alpine-trail.jpg',
        rating: 4.9,
        carFree: true,
        priceLabel: 'Free',
        durationMin: 240,
        subtitle: 'Weekend-only Trailhead Direct shuttle · Iconic Cascade cliff overlook',
        metrics: ['6.4 km', '+350 m', 'Sat/Sun Bus'],
        desc: 'One of Washington’s best car-free mountain hikes via seasonal Trailhead Direct transit.',
        tip: 'Operates weekends May–Oct; swap into 48h stays!'
      }
    ],
    checklist: [
      { id: 'sc1', cat: 'Transit', text: 'Load ORCA card into Google Wallet (covers Link Rail, Metro Bus & Water Taxi)' },
      { id: 'sc2', cat: 'Gear', text: 'Pack waterproof shell with hood — Puget Sound mist shifts quickly' },
      { id: 'sc3', cat: 'Ferry', text: 'Confirm next Bainbridge WSF departure on WSDOT app before leaving Discovery Park' },
      { id: 'sc4', cat: 'Airport', text: 'Allow 42m door-to-terminal from Westlake via Link 1 Line south' }
    ]
  },

  'tokyo-24h': {
    id: 'tokyo-24h',
    name: 'Tokyo (HND)',
    subtitle: '24h Car-Free Layover · Mt. Takao Trail, Shrines & Shibuya Dusk',
    type: '24h Layover',
    country: 'Japan',
    currency: 'JPY',
    heroImage: 'assets/tokyo.jpg',
    carFreeScore: 100,
    passTip: 'Use Suica/PASMO directly in Google Wallet for effortless tap-and-go on Keikyu, Keio & JR Yamanote lines.',
    airportCode: 'HND',
    flightDepartTime: '10:30',
    airportBufferMin: 120,
    returnTransitMin: 28,
    returnHubName: 'Shinagawa Station',
    luggageLockers: [
      { location: 'Haneda Terminal 3 · 2F/3F Lockers', price: '¥400–800 / day', hours: '24/7 digital lockers' },
      { location: 'Shinjuku / Shinagawa JR Coin Lockers', price: '¥500–900 / day', hours: '04:30–01:00' }
    ],
    transitLines: [
      { id: 'keikyu', label: 'Keikyu Airport Express', color: '#1D5A9E' },
      { id: 'keio', label: 'Keio Line (Mt. Takao)', color: '#C8572D' },
      { id: 'jr', label: 'JR Yamanote Loop', color: '#1E6B47' },
      { id: 'walk', label: 'Walk', color: '#5E4380' }
    ],
    days: [
      {
        dayNum: 1,
        label: 'Day 1 · Cedar Peaks & Neon',
        startTime: '08:30',
        anchorStart: { time: '07:45', text: 'Land at Haneda (HND) · Drop bags in T3 lockers & tap Keikyu Express' },
        anchorEnd: { time: '07:50', text: 'Next-day target: Keikyu Airport Express from Shinagawa → HND T3 (16m)', nextDay: true },
        stops: [
          {
            id: 'tyo-1',
            title: 'Meiji Jingu Forest Sanctuary',
            category: 'sight',
            durationMin: 60,
            cost: 0,
            carFree: true,
            bestWindow: '08:30–09:30',
            lat: 35.6764, lng: 139.6993,
            mapX: 54, mapY: 44,
            legFromPrev: { mode: 'rail', line: 'Keikyu → JR Yamanote', durMin: 34, cost: 620, note: 'Change at Shinagawa → Harajuku' },
            desc: 'Towering 100,000-tree evergreen forest shrine in central Tokyo — quiet, crisp air before tour buses arrive.',
            tip: 'Exit south side toward Shinjuku Gyoen or straight to Shinjuku Keio platform.',
            image: 'assets/tokyo.jpg',
            rating: 4.9,
            details: { access: '2m walk from Harajuku Stn', crowds: 'Serene before 09:30', price: 'Free' }
          },
          {
            id: 'tyo-2',
            title: 'Mt. Takao Trail 1 Summit Hike',
            category: 'hike',
            durationMin: 185,
            cost: 960,
            carFree: true,
            bestWindow: '10:45–13:50',
            lat: 35.6253, lng: 139.2436,
            mapX: 18, mapY: 56,
            legFromPrev: { mode: 'rail', line: 'Keio Semi-Express', durMin: 52, cost: 430, note: 'Shinjuku → Takaosanguchi direct' },
            desc: 'World’s most accessible mountain trail: ancient cedar alleys, Yakuoin temple & Mt. Fuji views from the 599m summit.',
            tip: 'Take the chairlift/cable car halfway up if behind schedule to protect your sunset slot.',
            image: 'assets/tokyo.jpg',
            rating: 4.9,
            trailStats: { distance: '7.6 km / 4.7 mi', elevation: '+390 m / -390 m', difficulty: 'Moderate', trailhead: 'Keio Takaosanguchi Stn' },
            details: { access: 'Direct commuter train', scenicScore: '9.7 / 10', foodTip: 'Tororo soba at summit' }
          },
          {
            id: 'tyo-3',
            title: 'Shibuya Sky Sunset Panorama',
            category: 'scenic',
            durationMin: 75,
            cost: 2500,
            carFree: true,
            bestWindow: '16:15–17:30',
            lat: 35.6585, lng: 139.7022,
            mapX: 52, mapY: 58,
            legFromPrev: { mode: 'rail', line: 'Keio → JR Inokashira', durMin: 54, cost: 430, note: 'Fastest return to Shibuya' },
            desc: '360° open-air rooftop deck overlooking Shibuya Crossing, Tokyo Tower & twilight Fuji silhouette.',
            tip: 'Book the slot 45 min before sunset; lockers for loose bags are free on the 45F.',
            image: 'assets/tokyo.jpg',
            rating: 4.9,
            details: { access: 'Direct above Shibuya Stn', reservation: 'Required ahead', bestLight: 'Golden → Blue hour' }
          },
          {
            id: 'tyo-4',
            title: 'Omoide Yokocho Quick Izakaya',
            category: 'food',
            durationMin: 60,
            cost: 2200,
            carFree: true,
            bestWindow: '18:00–19:00',
            lat: 35.6930, lng: 139.6996,
            mapX: 50, mapY: 36,
            legFromPrev: { mode: 'rail', line: 'JR Yamanote', durMin: 7, cost: 170, note: '3 stops to Shinjuku West' },
            desc: 'Atmospheric lantern-lit alleyway serving sizzling yakitori and brothy ramen seconds from the train.',
            tip: 'Go right at 18:00 for counter seats without a queue.',
            image: 'assets/tokyo.jpg',
            rating: 4.7,
            details: { access: '2m walk Shinjuku West', pace: 'Fast counter dining', payment: 'Keep ¥3,000 cash' }
          },
          {
            id: 'tyo-5',
            title: 'Shinagawa Prince / Nine Hours Hub Stay',
            category: 'hotel',
            durationMin: 40,
            cost: 16500,
            carFree: true,
            bestWindow: '19:40–20:20',
            lat: 35.6285, lng: 139.7388,
            mapX: 68, mapY: 74,
            legFromPrev: { mode: 'rail', line: 'JR Yamanote South', durMin: 20, cost: 210, note: 'Direct to Shinagawa' },
            desc: 'Ultra-connected transit hotel 2 minutes from the Keikyu Haneda Airport platform — sleep late, arrive early.',
            tip: 'Use the 24h convenience store downstairs for breakfast onigiri before boarding.',
            image: 'assets/hotel-stay.jpg',
            rating: 4.6,
            hotelStats: { walkToHub: '2 min to Keikyu', sleepScore: '9.0/10', tier: 'Transit Hub', lateCheckIn: '24/7' },
            details: { access: '16m train to Haneda T3', luggageDrop: 'Free', priceTier: '¥16,500/night' }
          }
        ]
      }
    ],
    exploreCatalog: [
      {
        id: 'tyo-exp-1',
        title: 'Kamakura Daibutsu & Coastal Trail',
        category: 'hike',
        image: 'assets/alpine-trail.jpg',
        rating: 4.8,
        carFree: true,
        priceLabel: '¥950 train',
        durationMin: 210,
        subtitle: 'Forest shrine ridge trail linking Kita-Kamakura, Giant Buddha & sea',
        metrics: ['5.2 km', 'JR Yokosuka', 'Day Trip'],
        desc: 'Oceanic alternative to Mt. Takao, reachable in under an hour from Shinagawa.',
        tip: 'Ideal for a 48h layover or Tokyo weekend escape.'
      },
      {
        id: 'tyo-exp-2',
        title: 'First Cabin Haneda Terminal 1',
        category: 'hotel',
        image: 'assets/hotel-stay.jpg',
        rating: 4.6,
        carFree: true,
        priceLabel: '¥9,500/nt',
        durationMin: 25,
        subtitle: 'Compact aircraft-style cabin hotel inside Haneda airport',
        metrics: ['In Terminal', 'Quiet Pod', 'Public Bath'],
        desc: 'Zero commute stress for dawn departures or late-night transpacific arrivals.',
        tip: 'Book Business or First cabin class for standing height.'
      }
    ],
    checklist: [
      { id: 'tc1', cat: 'Transit', text: 'Add digital Suica/PASMO to wallet before landing (no paper tickets needed)' },
      { id: 'tc2', cat: 'Reservation', text: 'Lock Shibuya Sky sunset entry 2 weeks ahead (sells out fast)' },
      { id: 'tc3', cat: 'Cash', text: 'Withdraw ¥5,000 from 7-Eleven ATM for Takao snacks & alley stalls' },
      { id: 'tc4', cat: 'Airport', text: 'Verify Keikyu Express trains vs Local so you reach HND T3 in 16 minutes' }
    ]
  },

  'lisbon-24h': {
    id: 'lisbon-24h',
    name: 'Lisbon',
    subtitle: '24h Car-Free Layover · Miradouros, Sintra Trail & Tagus Sunset',
    type: '24h Layover',
    country: 'Portugal',
    currency: 'EUR',
    heroImage: 'assets/lisbon.jpg',
    carFreeScore: 95,
    passTip: 'Grab a Navegante Occasional card + Zapping (€15 loaded) — covers Metro, Tram 28, Sintra CP train & ferries.',
    airportCode: 'LIS',
    flightDepartTime: '09:15',
    airportBufferMin: 90,
    returnTransitMin: 26,
    returnHubName: 'Alameda / Rossio Metro',
    luggageLockers: [
      { location: 'Rossio Station Luggage Drop', price: '€6 / 24h', hours: '08:00–22:00' },
      { location: 'LIS Airport Left Luggage (T1 Arrivals)', price: '€5–8 / day', hours: '24/7' }
    ],
    transitLines: [
      { id: 'metro', label: 'Metro Red / Green Line', color: '#B5434F' },
      { id: 'cp', label: 'CP Train (Rossio → Sintra)', color: '#1D5A9E' },
      { id: 'tram', label: 'Historic Tram 28 / Walk', color: '#A96F12' }
    ],
    days: [
      {
        dayNum: 1,
        label: 'Day 1 · Terracotta & Sintra',
        startTime: '09:15',
        anchorStart: { time: '08:40', text: 'Land at Humberto Delgado (LIS) · Board Metro Red Line straight into town' },
        anchorEnd: { time: '07:10', text: 'Next-day target: Metro Green→Red (Alameda) to LIS Airport (24m ride)', nextDay: true },
        stops: [
          {
            id: 'lis-1',
            title: 'Alfama & Miradouro de Santa Luzia',
            category: 'scenic',
            durationMin: 70,
            cost: 0,
            carFree: true,
            bestWindow: '09:15–10:25',
            lat: 38.7116, lng: -9.1304,
            mapX: 66, mapY: 56,
            legFromPrev: { mode: 'rail', line: 'Metro Red → Green', durMin: 26, cost: 2, note: 'Drop bags at Rossio locker' },
            desc: 'Bougainvillea-draped tiled terrace above terracotta rooftops, yellow Tram 28 curves & the shimmering Tagus.',
            tip: 'Morning light hits the river cleanly before mid-day crowds pack the viewpoint.',
            image: 'assets/lisbon.jpg',
            rating: 4.9,
            details: { access: 'Metro Baixa + Tram 28', crowds: 'Quiet before 10:30', price: 'Free' }
          },
          {
            id: 'lis-2',
            title: 'Sintra Vila Sassetti Scenic Trail',
            category: 'hike',
            durationMin: 185,
            cost: 16,
            carFree: true,
            bestWindow: '11:20–14:25',
            lat: 38.7926, lng: -9.3894,
            mapX: 20, mapY: 36,
            legFromPrev: { mode: 'rail', line: 'CP Rossio → Sintra', durMin: 40, cost: 5, note: 'Trains every 20 min' },
            desc: 'Skip congested buses and hike the mossy stone garden path straight from Sintra village up to Moorish Castle walls.',
            tip: 'Panoramic Atlantic coastal views stretch clear to Cabo da Roca on sunny afternoons.',
            image: 'assets/alpine-trail.jpg',
            rating: 4.9,
            trailStats: { distance: '5.4 km / 3.4 mi', elevation: '+260 m / -260 m', difficulty: 'Moderate', trailhead: 'Sintra Historic Center' },
            details: { access: '40m train direct from Rossio', scenicScore: '9.8 / 10', water: 'Bring 1L bottle' }
          },
          {
            id: 'lis-3',
            title: 'Pastéis de Belém & River Sunset',
            category: 'scenic',
            durationMin: 85,
            cost: 8,
            carFree: true,
            bestWindow: '15:30–16:55',
            lat: 38.6975, lng: -9.2032,
            mapX: 40, mapY: 74,
            legFromPrev: { mode: 'tram', line: 'Train → Tram 15E', durMin: 52, cost: 3, note: 'Return via Alcântara' },
            desc: 'Warm custard tarts with cinnamon followed by golden-hour stroll past Jerónimos Monastery & Belém Tower.',
            tip: 'Use the inside bakery hall line — it moves 3x faster than the street takeaway window.',
            image: 'assets/lisbon.jpg',
            rating: 4.8,
            details: { access: 'Tram 15E / Cais do Sodré', light: 'Warm Tagus glow', cost: '€8 fuel stop' }
          },
          {
            id: 'lis-4',
            title: 'AlmaLusa Baixa / Rossio Hub Stay',
            category: 'hotel',
            durationMin: 40,
            cost: 195,
            carFree: true,
            bestWindow: '17:30–18:10',
            lat: 38.7082, lng: -9.1378,
            mapX: 56, mapY: 50,
            legFromPrev: { mode: 'tram', line: 'Tram 15E', durMin: 20, cost: 2, note: 'Straight to Praça do Comércio' },
            desc: 'Crisp boutique stay steps from both the river promenade and Rossio/Metro airport transfer corridor.',
            tip: 'Book a quick taxi (14 min) if departing before Metro opens at 06:30.',
            image: 'assets/hotel-stay.jpg',
            rating: 4.8,
            hotelStats: { walkToHub: '5 min to Rossio', sleepScore: '9.3/10', tier: 'Boutique', lateCheckIn: '24/7' },
            details: { access: 'Direct Metro line to LIS', luggageDrop: 'Free', priceTier: '€195/night' }
          }
        ]
      }
    ],
    exploreCatalog: [
      {
        id: 'lis-exp-1',
        title: 'Time Out Market Express Counter',
        category: 'food',
        image: 'assets/lisbon.jpg',
        rating: 4.6,
        carFree: true,
        priceLabel: '€18',
        durationMin: 45,
        subtitle: 'Top Lisbon chefs under one historic market roof at Cais do Sodré',
        metrics: ['Fast Fuel', 'Metro Green', 'Local Classics'],
        desc: 'Best single-stop dinner sample if you have under 1 hour.',
        tip: 'Aim for communal tables near the outer perimeter.'
      }
    ],
    checklist: [
      { id: 'lc1', cat: 'Transit', text: 'Buy Navegante card (€0.50) at LIS Metro & top up €15 Zapping' },
      { id: 'lc2', cat: 'Shoes', text: 'Wear grippy soles — Lisbon calçada cobblestones get slick on hills!' },
      { id: 'lc3', cat: 'Early Flight', text: 'Metro opens at 06:30; pre-check Uber/Bolt backup for dawn departures' }
    ]
  },

  'ch-alpine-3d': {
    id: 'ch-alpine-3d',
    name: 'Lucerne & Interlaken',
    subtitle: '3-Day Long Weekend Escape from Zurich · 100% Car-Free Swiss Rail',
    type: 'Long Weekend',
    country: 'Switzerland',
    currency: 'CHF',
    heroImage: 'assets/alpine-trail.jpg',
    carFreeScore: 100,
    passTip: 'Swiss Half Fare Card or 3-Day Swiss Travel Pass pays for itself across Pilatus, GoldenPass & Lake Brienz boats.',
    airportCode: 'ZRH',
    flightDepartTime: '20:30',
    airportBufferMin: 45,
    returnTransitMin: 112,
    returnHubName: 'Zurich HB',
    luggageLockers: [
      { location: 'Lucerne Bahnhof Lockers', price: 'CHF 6–9', hours: '24/7' },
      { location: 'Interlaken Ost Track 1 Lockers', price: 'CHF 6–9', hours: '24/7' }
    ],
    transitLines: [
      { id: 'ir', label: 'SBB / GoldenPass Rail', color: '#1D5A9E' },
      { id: 'boat', label: 'Lake Lucerne & Brienz Steamer', color: '#0E697A' },
      { id: 'cog', label: 'Cogwheel / Cableway', color: '#C8572D' }
    ],
    days: [
      {
        dayNum: 1,
        label: 'Day 1 · Lucerne & Pilatus',
        startTime: '08:05',
        anchorStart: { time: '08:05', text: 'Depart Zurich HB via SBB IR70 direct to Lucerne (46 min)' },
        anchorEnd: { time: '19:30', text: 'Evening lakeside dinner at Chapel Bridge · Base night in Lucerne' },
        stops: [
          {
            id: 'ch-d1-1',
            title: 'Pilatus Golden Round Trip',
            category: 'scenic',
            durationMin: 210,
            cost: 54,
            carFree: true,
            bestWindow: '09:15–12:45',
            lat: 46.9794, lng: 8.2546,
            mapX: 34, mapY: 50,
            legFromPrev: { mode: 'ferry', line: 'Steamer → Cogwheel', durMin: 55, cost: 0, note: 'World’s steepest 48% cogwheel' },
            desc: 'Lake steamer to Alpnachstad, steep red cogwheel up Mt. Pilatus (2,128m), panoramic aerial cableway & gondola back.',
            tip: 'Go clockwise in the morning before valley thermals build clouds.',
            image: 'assets/alpine-trail.jpg',
            rating: 5.0,
            details: { access: '100% boat + rail + cable', elevation: '2,128 m', scenicScore: '10 / 10' }
          },
          {
            id: 'ch-d1-2',
            title: 'Chapel Bridge & Musegg Wall Walk',
            category: 'sight',
            durationMin: 85,
            cost: 0,
            carFree: true,
            bestWindow: '15:00–16:25',
            lat: 47.0516, lng: 8.3075,
            mapX: 52, mapY: 36,
            legFromPrev: { mode: 'bus', line: 'Bus 1 → Old Town', durMin: 18, cost: 0, note: 'Covered by Lucerne Visitor Card' },
            desc: '14th-century covered wooden bridge plus four walkable medieval rampart towers overlooking the lake.',
            tip: 'Climb Zytturm tower for the classic alpine wall view.',
            image: 'assets/zurich.jpg',
            rating: 4.8,
            details: { access: 'Flat + tower steps', cost: 'Free', crowds: 'Lighter after 15:30' }
          },
          {
            id: 'ch-d1-3',
            title: 'Hotel Des Balances (Riverfront Base)',
            category: 'hotel',
            durationMin: 40,
            cost: 290,
            carFree: true,
            bestWindow: '17:00–17:40',
            lat: 47.0519, lng: 8.3046,
            mapX: 48, mapY: 42,
            legFromPrev: { mode: 'walk', line: 'Walk', durMin: 6, cost: 0, note: 'Along Reuss embankment' },
            desc: 'Historic boutique stay with balcony views directly onto Chapel Bridge & Mt. Pilatus.',
            tip: '6 minutes flat walk to morning GoldenPass track.',
            image: 'assets/hotel-stay.jpg',
            rating: 4.8,
            hotelStats: { walkToHub: '6 min to Stn', sleepScore: '9.5/10', tier: 'Boutique', lateCheckIn: 'Yes' },
            details: { access: '6m to IR tracks', priceTier: 'CHF 290/night', breakfast: 'Included' }
          }
        ]
      },
      {
        dayNum: 2,
        label: 'Day 2 · GoldenPass & Ridge',
        startTime: '08:06',
        anchorStart: { time: '08:06', text: 'Board panoramic GoldenPass Express: Lucerne → Brünig Pass → Interlaken Ost' },
        anchorEnd: { time: '19:45', text: 'Evening check-in near Interlaken Ost for early Lauterbrunnen access' },
        stops: [
          {
            id: 'ch-d2-1',
            title: 'Lake Brienz Turquoise Steamer',
            category: 'scenic',
            durationMin: 95,
            cost: 0,
            carFree: true,
            bestWindow: '10:30–12:05',
            lat: 46.7347, lng: 8.0229,
            mapX: 74, mapY: 48,
            legFromPrev: { mode: 'rail', line: 'GoldenPass IR', durMin: 110, cost: 28, note: 'Sit right side for Lake Lungern!' },
            desc: 'Glide across glacial turquoise waters directly below Giessbach waterfalls.',
            tip: 'Walk behind the roaring middle cascade of Giessbach Falls (free funicular shortcut available).',
            image: 'assets/alpine-trail.jpg',
            rating: 4.9,
            details: { access: 'Included w/ Swiss Travel Pass', side: 'Right side window', scenicScore: '9.9 / 10' }
          },
          {
            id: 'ch-d2-2',
            title: 'Harder Kulm Sunset Ridge Hike',
            category: 'hike',
            durationMin: 150,
            cost: 20,
            carFree: true,
            bestWindow: '14:30–17:00',
            lat: 46.6974, lng: 7.8515,
            mapX: 60, mapY: 66,
            legFromPrev: { mode: 'ferry', line: 'Boat → Funicular Base', durMin: 40, cost: 0, note: 'Short stroll from Interlaken Ost' },
            desc: 'Two Lakes Bridge overlook suspended high above Brienz & Thun facing Eiger, Mönch and Jungfrau.',
            tip: 'Hike down through pine switchbacks or ride the 8-min funicular back.',
            image: 'assets/alpine-trail.jpg',
            rating: 4.9,
            trailStats: { distance: '4.6 km / 2.9 mi', elevation: '+420 m / -420 m', difficulty: 'Moderate', trailhead: 'Interlaken Ost' },
            details: { access: 'Zero car needed', scenicScore: '9.9 / 10', goldenHour: 'Epic north-wall light' }
          }
        ]
      },
      {
        dayNum: 3,
        label: 'Day 3 · Lauterbrunnen & Return',
        startTime: '08:05',
        anchorStart: { time: '08:05', text: 'BOB Mountain Train: Interlaken Ost → Lauterbrunnen (20 min)' },
        anchorEnd: { time: '18:55', text: 'Return SBB IC81 back to Zurich HB (arrives ~20:50)' },
        stops: [
          {
            id: 'ch-d3-1',
            title: 'Grütschalp → Mürren Panorama Trail',
            category: 'hike',
            durationMin: 165,
            cost: 18,
            carFree: true,
            bestWindow: '08:45–11:30',
            lat: 46.5594, lng: 7.8927,
            mapX: 52, mapY: 78,
            legFromPrev: { mode: 'rail', line: 'BOB Rail + Cable Car', durMin: 35, cost: 12, note: 'Direct from Lauterbrunnen' },
            desc: 'One of Europe’s most breathtaking flat-to-rolling car-free ridge trails facing the 4,000m Jungfrau massif.',
            tip: 'Grab alpine rösti on a terrace in car-free Mürren village before descending via Stechelberg.',
            image: 'assets/alpine-trail.jpg',
            rating: 5.0,
            trailStats: { distance: '4.5 km / 2.8 mi', elevation: '+155 m / -12 m', difficulty: 'Easy–Moderate', trailhead: 'Grütschalp Cable Stn' },
            details: { access: '100% cable + narrow-gauge', villages: 'Mürren (car-free!)', scenicScore: '10 / 10' }
          }
        ]
      }
    ],
    exploreCatalog: [],
    checklist: [
      { id: 'chc1', cat: 'Rail', text: 'Seat right side of GoldenPass Express from Lucerne for Lake Lungern view' },
      { id: 'chc2', cat: 'Weather', text: 'Check live webcams for Pilatus & Mürren before buying summit cable tickets' },
      { id: 'chc3', cat: 'Pack', text: '20L light pack + layers (alpine temps drop 12°C from valley floor)' }
    ]
  },

  'wa-san-juan-3d': {
    id: 'wa-san-juan-3d',
    name: 'San Juan Island & Coast',
    subtitle: '3-Day Weekend Escape from Seattle · Ferry + Car-Free Island Transit',
    type: 'Long Weekend',
    country: 'USA',
    currency: 'USD',
    heroImage: 'assets/seattle.jpg',
    carFreeScore: 84,
    passTip: 'Walk onto the Anacortes→Friday Harbor ferry (saves huge car wait lines!), then ride the San Juan Transit loop bus.',
    airportCode: 'SEA',
    flightDepartTime: '19:30',
    airportBufferMin: 60,
    returnTransitMin: 145,
    returnHubName: 'Seattle Downtown / King St',
    luggageLockers: [
      { location: 'Friday Harbor Marina Office', price: 'Free w/ ferry hotel', hours: '08:00–19:00' }
    ],
    transitLines: [
      { id: 'bus', label: 'Amtrak Thruway / Airporter Shuttle', color: '#1D5A9E' },
      { id: 'ferry', label: 'WSF San Juan Ferry', color: '#0E697A' },
      { id: 'island', label: 'San Juan Transit Island Bus', color: '#1E6B47' }
    ],
    days: [
      {
        dayNum: 1,
        label: 'Day 1 · Harbor Arrival',
        startTime: '08:30',
        anchorStart: { time: '08:30', text: 'Express Shuttle from Seattle → Anacortes Ferry Terminal' },
        anchorEnd: { time: '18:30', text: 'Check-in Friday Harbor House overlooking ferry channel' },
        stops: [
          {
            id: 'sj-1',
            title: 'Anacortes → Friday Harbor Crossing',
            category: 'scenic',
            durationMin: 75,
            cost: 16,
            carFree: true,
            bestWindow: '11:30–12:45',
            lat: 48.5356, lng: -123.0138,
            mapX: 46, mapY: 50,
            legFromPrev: { mode: 'ferry', line: 'WSF Walk-on', durMin: 70, cost: 16, note: 'Watch for harbor seals & bald eagles' },
            desc: 'Gliding between emerald forested islands through Salish Sea channels with zero car-ferry reservation stress.',
            tip: 'Bring binoculars for orca sightings along Lopez Sound.',
            image: 'assets/seattle.jpg',
            rating: 4.9,
            details: { access: 'Walk-on guaranteed', scenicScore: '9.8 / 10', carFree: 'Yes!' }
          },
          {
            id: 'sj-2',
            title: 'Lime Kiln Point Whale-Watch Trail',
            category: 'hike',
            durationMin: 135,
            cost: 15,
            carFree: true,
            bestWindow: '14:15–16:30',
            lat: 48.5159, lng: -123.1525,
            mapX: 22, mapY: 58,
            legFromPrev: { mode: 'bus', line: 'San Juan Transit', durMin: 28, cost: 15, note: 'All-day island hop pass' },
            desc: 'Dramatic madrona-tree rocky shoreline leading to the historic lighthouse — prime land-based orca viewpoint.',
            tip: 'Best golden light hits the lighthouse face ~45m before sunset.',
            image: 'assets/alpine-trail.jpg',
            rating: 4.9,
            trailStats: { distance: '3.2 km / 2.0 mi', elevation: '+70 m', difficulty: 'Easy', trailhead: 'Island Bus Dropoff' },
            details: { access: 'Direct seasonal bus', wildlife: 'Orcas, seals, eagles', cost: 'Included in pass' }
          }
        ]
      },
      {
        dayNum: 2,
        label: 'Day 2 · Peaks & Lighthouses',
        startTime: '09:30',
        anchorStart: { time: '09:30', text: 'Grab espresso & pastry at Crow Valley before catching Island Loop' },
        anchorEnd: { time: '18:00', text: 'Sunset oysters on Friday Harbor deck' },
        stops: [
          {
            id: 'sj-3',
            title: 'Cattle Point & South Beach Bluff',
            category: 'hike',
            durationMin: 160,
            cost: 0,
            carFree: true,
            bestWindow: '10:15–12:55',
            lat: 48.4508, lng: -122.9627,
            mapX: 72, mapY: 74,
            legFromPrev: { mode: 'bus', line: 'San Juan Transit', durMin: 32, cost: 0, note: 'South island loop' },
            desc: 'Wind-swept prairie cliffs meeting wild driftwood beaches with panoramic views across the Strait of Juan de Fuca.',
            tip: 'Layer up — afternoon sea breeze feels 8°C cooler than town.',
            image: 'assets/alpine-trail.jpg',
            rating: 4.8,
            trailStats: { distance: '5.1 km / 3.2 mi', elevation: '+110 m', difficulty: 'Easy–Moderate', trailhead: 'South Beach Stop' },
            details: { access: 'Seasonal bus / e-bike', scenicScore: '9.5 / 10', crowds: 'Very low' }
          }
        ]
      }
    ],
    exploreCatalog: [],
    checklist: [
      { id: 'sjc1', cat: 'Ferry', text: 'Walk-on ticket saves 2+ hr weekend car queue at Anacortes' },
      { id: 'sjc2', cat: 'Bus', text: 'Confirm seasonal San Juan Transit timetable (daily May–Sept, weekends shoulder)' },
      { id: 'sjc3', cat: 'Gear', text: 'Windproof shell + binoculars for Lime Kiln lighthouse whale spotting' }
    ]
  }
};

export const GETAWAYS = [
  {
    id: 'gw-wa-1',
    baseId: 'wa-us',
    tripId: 'wa-san-juan-3d',
    title: 'San Juan Island & Lime Kiln Coast',
    duration: '3 Days / 2 Nights',
    distance: '3h 15m via Shuttle + Walk-On Ferry',
    carFreeLabel: 'Car-Free Friendly',
    carFree: true,
    season: 'May – Oct',
    image: 'assets/seattle.jpg',
    topHike: 'Lime Kiln & Cattle Point Bluff (5.1 km)',
    hotelBase: 'Friday Harbor House · Walkable harbor',
    highlights: [
      'Walk onto the ferry to skip 2-hour weekend vehicle lines',
      'Spot orcas & sea lions along madrona-lined lighthouse bluffs',
      'Optional e-bike day rental for full island scenic loop'
    ]
  },
  {
    id: 'gw-wa-2',
    baseId: 'wa-us',
    title: 'Columbia River Gorge & Waterfall Row',
    duration: '2–3 Days',
    distance: '3h 30m Amtrak Cascades → Columbia Gorge Express',
    carFreeLabel: '100% Car-Free Express',
    carFree: true,
    season: 'Apr – Nov',
    image: 'assets/alpine-trail.jpg',
    topHike: 'Multnomah–Wahkeena Loop (8 km, +490 m)',
    hotelBase: 'Hood River Hotel · Direct shuttle stop',
    highlights: [
      'Amtrak Cascades straight to Portland + hourly Gorge Express bus',
      'Six dramatic waterfalls reachable from a single trailhead',
      'Craft cider, mountain views & riverside sunset walk'
    ]
  },
  {
    id: 'gw-ca-3',
    baseId: 'ca-us',
    tripId: 'ca-sfo-bigsur-5d',
    title: 'Big Sur, Pinnacles, Santa Cruz & Mt. Tam',
    duration: '5 Days / 4 Nights (Apr 16–21)',
    distance: 'Rental Car Road Trip from SFO',
    carFreeLabel: 'Car Required',
    carFree: false,
    season: 'Apr – May (Spring)',
    image: 'assets/bigsur.jpg',
    topHike: 'Pinnacles Condor/High Peaks Loop (9 km) & High West/French Trail',
    hotelBase: 'Monterey → Santa Cruz → Oakland Hills',
    highlights: [
      'Your real SAN→SFO trip loaded with Day 1 Hwy 1 Optimizer!',
      'Flagged Pebble Beach + Day 1 backtracking (~2.5h saved)',
      'Includes Bear Gulch Cave headlamp & April Calla Lily bloom tips'
    ]
  },
  {
    id: 'gw-ca-1',
    baseId: 'ca-us',
    title: 'Marin Headlands, Muir Woods & Mt. Tam',
    duration: '2–3 Days',
    distance: '45–75 min via Golden Gate Transit & Shuttle',
    carFreeLabel: '100% Car-Free',
    carFree: true,
    season: 'Year-Round',
    image: 'assets/alpine-trail.jpg',
    topHike: 'Dipsea → Steep Ravine → Matt Davis Loop (10.8 km)',
    hotelBase: 'Cavallo Point (Sausalito) · Ferry access',
    highlights: [
      'Golden Gate ferry from SF Embarcadero across to Sausalito',
      'Old-growth redwoods descending straight to Stinson Beach',
      'Golden hour fog waves from Hawk Hill ridge viewpoint'
    ]
  },
  {
    id: 'gw-ca-2',
    baseId: 'ca-us',
    title: 'Yosemite Valley & Mist Trail Express',
    duration: '3 Days / 2 Nights',
    distance: '4h 15m Amtrak San Joaquins + YARTS Bus',
    carFreeLabel: 'Car-Free via YARTS',
    carFree: true,
    season: 'May – Oct',
    image: 'assets/alpine-trail.jpg',
    topHike: 'Mist Trail → Nevada Fall (11 km, +610 m)',
    hotelBase: 'Yosemite Valley Lodge · Free park shuttle hub',
    highlights: [
      'Zero Yosemite parking headaches with guaranteed YARTS bus entry',
      'El Capitan sunrise reflection & granite cliff waterfalls',
      'Glacier Point hiker’s bus panoramic descent'
    ]
  },
  {
    id: 'gw-co-1',
    baseId: 'co-us',
    title: 'Boulder Flatirons & Rocky Mountain NP',
    duration: '3 Days / 2 Nights',
    distance: '45m Flatiron Flyer + Bustang to Estes Park',
    carFreeLabel: 'Transit + Park Shuttle',
    carFree: true,
    season: 'Jun – Oct',
    image: 'assets/alpine-trail.jpg',
    topHike: 'Emerald Lake & Chautauqua Royal Arch',
    hotelBase: 'Boulder Pearl St / Estes Park Riverwalk',
    highlights: [
      'Bustang seasonal shuttle from Denver Union Station to RMNP',
      'Three high-alpine glacial lakes on one packed morning loop',
      'Walkable craft-food evening strip on Pearl Street Mall'
    ]
  },
  {
    id: 'gw-ch-1',
    baseId: 'ch',
    tripId: 'ch-alpine-3d',
    title: 'Lucerne, Pilatus & Interlaken Ridge',
    duration: '3 Days / 2 Nights',
    distance: '46 min SBB Direct from Zurich HB',
    carFreeLabel: '100% Swiss Rail',
    carFree: true,
    season: 'May – Oct',
    image: 'assets/alpine-trail.jpg',
    topHike: 'Grütschalp → Mürren Jungfrau Trail (4.5 km)',
    hotelBase: 'Hotel Des Balances (Lucerne)',
    highlights: [
      'Pilatus Golden Round Trip: steamer, cogwheel & aerial cableway',
      'Panoramic GoldenPass Express past emerald Lake Lungern',
      'Car-free Mürren cliffside village facing the Eiger & Jungfrau'
    ]
  },
  {
    id: 'gw-jp-1',
    baseId: 'jp',
    title: 'Hakone Loop, Lake Ashi & Fuji Views',
    duration: '2–3 Days',
    distance: '75 min Odakyu Romancecar from Shinjuku',
    carFreeLabel: '100% Car-Free Pass',
    carFree: true,
    season: 'Oct – May (Clear Fuji)',
    image: 'assets/tokyo.jpg',
    topHike: 'Old Tokaido Cedar Highway & Mt. Kintoki',
    hotelBase: 'Gora Kadan / Hakone Yumoto Ryokan',
    highlights: [
      'All-in-one Hakone Freepass: train, cable car, ropeway & pirate ship',
      'Volcanic steam vents at Owakudani overlooking Mount Fuji',
      'Evening outdoor onsen soak after packed trail mileage'
    ]
  }
];

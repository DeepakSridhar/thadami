# Cadence — Travel Companion (Web App Prototype)

**Cadence** is an interactive travel companion prototype built specifically for **short stays, packed schedules, car-free 24h layovers**, and **local weekend/long weekend getaways**.

## What’s Included in Prototype v1
- **Flagship 24h Car-Free Layover Mode** — Preloaded itineraries for **Zurich**, **Seattle**, **Tokyo (HND)**, and **Lisbon**, plus multi-day **Swiss Alps (Lucerne & Interlaken)** and **San Juan Islands** escapes.
- **Live Recalculation Engine** — Switch pace (`Balanced` / `Packed` / `Ultra-Blitz`), adjust your start time, reorder stops up/down, remove or add new stops from Explore, and watch every arrival time, transit leg, cost estimate, and **Return-to-Airport Safety Anchor** recalculate automatically.
- **Car-Free Toggle** — Global `ON/OFF` constraint enforcing public-transport-only routing (rail, subway, tram, ferry, bus) and highlighting transit passes and luggage lockers.
- **Smart Explore Discovery** — Filterable **Hotels** (ranked by hub proximity & sleep score), **Hiking & Trails** (distance, elevation, car-free trailhead), **Scenic Places**, **Sightseeing**, and **Quick Fuel**.
- **Interactive SVG Transit Map** — Zero-CDN schematic route map with animated active leg highlighting, walking rings, color-coded transport modes, and synced stop details.
- **Home Base Weekend Escapes** — Set your local state or country (`Washington`, `California`, `Colorado`, `Switzerland`, `Japan`) to discover tailored weekend/long weekend escapes.
- **Built-in Web / Android Preview Switcher** — Click `Android` in the top bar to preview how the exact same companion collapses into a thumb-friendly mobile Android layout with bottom navigation.
- **Export & Kit** — Interactive checklist, Printable PDF view, Markdown export, and JSON export. All edits persist locally in `localStorage`.

## Running Locally
Because this prototype uses clean ES modules with zero build step, serve the folder over a local static server (or simply use VS Code Live Server / Python / Node):

```powershell
# Example with Python (if installed):
python -m http.server 8080 --directory d:\TravelApp

# Then open http://localhost:8080
```

> **Note:** On this machine, if Node or Python isn't installed yet, you can also run a tiny PowerShell HTTP server or double-click via VS Code Live Server.

## Path to Android App
1. **Iteration 1–N (Current):** Refine UX, features, layouts, and trip logic directly in this Web App prototype.
2. **Real Data Layer:** Connect live transit APIs (Google Routes / OpenTripMap / SBB), weather forecasts, flight delay hooks, and real hotel pricing.
3. **Android App Build:** Wrap as a native Android APK/AAB via **Capacitor** (or port screens directly to **React Native / Jetpack Compose**) with offline map tiles, lock-screen transit countdown notifications, and Google Wallet transit links.

## File Structure
```
d:\TravelApp\
├── index.html          # Main shell, topbar, sidebar, Android preview bezel & modals
├── manifest.json       # PWA manifest for Android home-screen install
├── css\styles.css      # Editorial Alpine Daylight design system & responsive rules
├── js\
│   ├── data.js         # Curated layovers, weekend escapes, hotels, hikes & lockers
│   ├── engine.js       # Timeline recalculation, density math, export & custom builder
│   ├── map.js          # Interactive SVG schematic route & transit map
│   └── app.js          # State management, views, drag/reorder & modals
└── assets\             # Custom generated destination & category photography
```

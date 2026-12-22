# Cadence — Android App Guide

Because **Node.js**, **Java JDK**, and **Android Studio/SDK** are not currently installed on this Windows machine, this repo is now set up for **all 3 Android delivery paths** from the exact same codebase!

---

## Option A — Instant Android Install (PWA · Ready Right Now!)
**Zero downloads, full-screen standalone app, works offline (Big Sur, flights, MTR).**
1. Open **https://deepaksridhar.github.io/cadence/** in **Chrome on Android**.
2. Tap **`⋮` (Menu) → Install app / Add to Home screen**. *(Or tap the new **Install Android App** button inside **Kit & Export**!)*
3. Cadence launches full-screen from your Android home screen with offline service worker caching (`sw.js`).

---

## Option B — Real `.apk` via GitHub Actions (Zero Local Installs!)
GitHub's cloud Ubuntu runners already provide Node.js, Java 17, and the Android SDK.
1. Create a new GitHub repo (e.g., `DeepakSridhar/cadence-app`) and push `d:\TravelApp`:
   ```powershell
   git init
   git add .
   git commit -m "Initial Cadence Web + Capacitor Android setup"
   git branch -M main
   git remote add origin https://github.com/DeepakSridhar/cadence-app.git
   git push -u origin main
   ```
2. Open the repo's **Actions** tab → **Build Cadence Android APK** (auto-runs on push or click **Run workflow**).
3. Wait ~2–3 minutes, then download **`cadence-android-debug-apk`** (`app-debug.apk`).
4. Transfer to your Android phone and tap to install *(allow "Install unknown apps" for Chrome/Files)*.

---

## Option C — Build Locally in Windows (For Play Store `.aab` / Debugging)
If you want to build & debug locally with Android Studio:
```powershell
winget install OpenJS.NodeJS.LTS
winget install EclipseAdoptium.Temurin.17.JDK
winget install Google.AndroidStudio

# Then in d:\TravelApp (in a fresh terminal):
npm install
npm run android:init
npm run android:open
```
Inside Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

---

## What Was Added for Android
- [sw.js](sw.js) — Offline-first service worker caching app shell, JS/CSS, photos, and visited OSM tiles.
- [manifest.json](manifest.json) — Standalone portrait PWA config with icons and `#0F5A4A` theme color.
- [package.json](package.json) & [capacitor.config.json](capacitor.config.json) — Capacitor 6 Android wrapper (`io.github.deepaksridhar.cadence`).
- [.github/workflows/build-android-apk.yml](.github/workflows/build-android-apk.yml) — Automated cloud APK build.
- **Kit & Export** inside Cadence now includes an **`Install App`** trigger wired to Android Chrome's `beforeinstallprompt` event.

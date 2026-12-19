# Miqatak | ميقاتك

> Astronomically calculated bilingual (**English LTR / Arabic RTL**) Islamic prayer times, Qibla compass, Hijri calendar, verified Al-Quran reader, and daily devotional tools.

**Live Production:** [miqatak-prayer-six.vercel.app](https://https://miqatak-prayer.vercel.app/)

---

## Key Features

- **Prayer Times (`/`)**: Real-time multi-timezone schedules powered by the open-source `adhan` astronomical library, automatic regional calculation-authority mapping, Asr juristic school toggle (Shafi'i / Maliki / Hanbali 1× vs. Hanafi 2×), high-latitude rules, and worldwide city search via Open-Meteo Geocoding.
- **Islamic Calendar (`/calendar`)**: Dual Hijri and Gregorian monthly calendar with user-adjustable Hijri day offset and local crescent-sighting transparency.
- **Al-Quran Reader (`/quran`)**: 114-Surah reader fetching verified **Uthmani script (`quran-uthmani`)** and optional **Saheeh International English translation (`en.sahih`)** from AlQuran Cloud with runtime Zod schema + verse-alignment validation, calligraphic `Amiri` typography loaded on demand, Verse Cards & Mushaf Flow modes, and up to 50 local bookmarks.
- **Qibla Compass (`/tools/qibla`)**: Great-circle bearing to the Sacred Kaaba (`21.4225° N, 39.8262° E`) with mobile compass support and manual true-north dial fallback.
- **Digital Tasbih & Adhkar (`/tools/tasbih`)**: Calm remembrance counter with cited Prophetic Adhkar checklists and clearly labeled user-created custom Dhikr.
- **Sunnah & Midnight Times (`/tools/sunnah`)**: Live Maghrib-to-Fajr Islamic midnight, last third of the night, and prohibited prayer windows.
- **Monthly Timetable (`/tools/timetable`)**: Full monthly schedule for the active city with verified IANA timezone handling.
- **Support & Methodology (`/about`, `/contact`, `/report-timing`)**: Transparent astronomical formulas, scholarly variance disclosures, Zod-validated feedback, and prayer-timing discrepancy reports with opt-in, privacy-rounded (`~1 km`) diagnostics.

---

## Tech Stack & Architecture

- **Frontend:** React 19, Vite 8 (Rolldown), React Router 8, Tailwind CSS v4, Redux Toolkit, Zod v4, Lucide React
- **Astronomical Engine:** `adhan` (100% client-side calculation)
- **4-Pillar Structure:**
  - `src/brain` — Redux store, slices, and 100%-parity EN/AR i18n dictionaries
  - `src/routing` — Lazy-loaded pages, `AppShell`, and dynamic `RouteMeta` SEO/canonical sync
  - `src/tools` — Pure astronomical engines, Zod schemas, verified API services, and storage modules
  - `src/ui` — Design tokens (`tokens.css`), reusable primitives, shell navigation, and feature widgets
- **Security & Privacy:** Strict Content Security Policy (`vercel.json` & `docker/nginx.conf`), zero tracking cookies, zero accounts, and Zod-validated `localStorage` persistence.

---

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev

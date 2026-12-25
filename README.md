<div align="center">

# Miqatak | ميقاتك

**Privacy-first, bilingual (EN / AR RTL) Islamic prayer times, verified Uthmani Al-Quran reader, 119-entry Comprehensive Duas library, Qibla compass, Hijri calendar, and Sunnah night windows — engineered as a zero-backend, production-hardened SPA.**

[![Live Production](https://img.shields.io/badge/Live-miqatak--prayer.vercel.app-0B3B38?style=for-the-badge&logo=vercel&logoColor=2DD4BF)](https://miqatak-prayer.vercel.app/)
[![Release](https://img.shields.io/badge/Release-v1.2.0-2DD4BF?style=for-the-badge&logo=github&logoColor=041312)](https://github.com/mohamadomary588-tech/Miqatak-Prayer-/releases)
[![React 19](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Docker + Nginx](https://img.shields.io/badge/Docker-Hardened_Nginx-2496ED?style=for-the-badge&logo=docker&logoColor=white)](./Dockerfile)

![Miqatak Open Graph Preview](./public/og-image.jpg)

</div>

---

## Executive Overview

**Miqatak** is built around three non-negotiable engineering principles:

1. **Zero-Tracking Local Computation:** All astronomical prayer times, Qibla bearings, Hijri dates, and night-phase intervals are computed directly on the user's device. There is no backend database, no authentication wall, and zero analytics telemetry.
2. **Religious & Scholarly Integrity:** Quranic text is rendered strictly unmodified from verified Uthmani script payloads; supplications explicitly separate Quranic verses, cited Prophetic Hadiths (with authenticity grading disclosed where applicable), and general devotional prayers; and juristic differences (such as Majority `1×` vs. Hanafi `2×` Asr shadow rules, *dhawat al-asbab* prohibited prayer windows, and local *Hilal* moon-sighting variance) are disclosed transparently rather than hidden.
3. **Production Security & Infrastructure Parity:** Strict HTTP security headers, CSP-safe runtime validation, automated CI/CD release gates, and a hardened multi-stage Docker/Nginx container mirror Vercel edge rules 1:1 for zero platform lock-in.

---

## Production Feature Modules

| Module | Route | Technical & Domain Implementation |
| :--- | :--- | :--- |
| **Prayer Times Hero** | `/` | Client-side astronomical engine (`adhan`), drift-free `useLiveClock`, isolated next-prayer countdown, auto-mapped regional calculation authorities (MWL, Umm al-Qura, Egyptian, Karachi, ISNA, Dubai, Kuwait, Qatar, MUIS, Diyanet), high-latitude adjustments, opt-in GPS lookup, Sunnah timeline, and Qibla mini-dial. |
| **Al-Quran Reader** | `/quran` | All 114 Surahs via AlQuran Cloud (`quran-uthmani` & `en.sahih` translation of meanings), Verse Cards & Mushaf Flow layouts, fetch deduplication, on-demand `Amiri` calligraphy loading, strict Bismillah rules (Al-Fatihah, At-Tawbah, 27:30), and up to 50 Zod-validated local bookmarks. |
| **Comprehensive Duas Library** | `/tools/dua` (`/quran`, `/ramadan`, `/travel`, `/friday`, `/healing`) | **119 curated bilingual supplications** across 5 isolated category modules (45 Quranic, 30 Ramadan, 10 Travel, 10 Friday, 24 Healing) with prototype-safe allowlist routing, distinct Quran/Hadith/General provenance badges, toggleable transliteration, verified Sunnah repeat indicators, and Vitest + Zod catalog regression tests. |
| **Hijri & Gregorian Calendar** | `/calendar` | Dual monthly calendar with day-level prayer inspector, key Islamic observances, Gregorian-to-Hijri converter, adjustable day offset, and explicit local crescent-sighting guidance. |
| **Qibla Compass** | `/tools/qibla` | Spherical great-circle bearing toward the Kaaba (`21.4225° N, 39.8262° E`), circular sensor smoothing, iOS/Android/desktop permission state machine, and manual true-north alignment dial. |
| **Sunnah Night Windows** | `/tools/sunnah` | Pre-Fajr night anchoring, live phase countdown, proportional Maghrib-to-Fajr timeline (Islamic midnight & last third), and prohibited prayer windows with scholarly disclosures. |
| **Digital Tasbih & Adhkar** | `/tools/tasbih` | On-device remembrance counter with SVG progress ring, cited morning/evening Adhkar checklists, and custom Dhikr manager with mobile multi-line wrapping. |
| **Monthly Timetable** | `/tools/timetable` | Full monthly schedule locked to verified IANA timezones, optional Sunnah columns, OWASP-hardened CSV export (formula-injection safe), and dedicated print/PDF stylesheet. |
| **Methodology & Support** | `/about`, `/contact`, `/report-timing` | Full calculation provenance, privacy policy, and Zod-validated support/discrepancy forms with privacy-rounded (`~1.1 km`) coordinates and **Copy Structured Report** fallback. |

---

## System Architecture (`4-Pillar Separation`)

The codebase enforces strict unidirectional boundaries so domain math, routing metadata, global state, and presentation remain independently testable:

```text
miqatak/
├── .github/workflows/
│   ├── ci.yml                # Automated lint, domain/i18n gates, Vitest & Vite build
│   └── docker-ghcr.yml       # Multi-stage Docker build & GHCR publish on main/tags
├── docker/
│   └── nginx.conf            # Hardened Nginx (CSP, HSTS, gzip, SPA fallback, /healthz)
├── public/
│   ├── splash.css            # Externalized pre-React splash screen styles
│   ├── theme-init.js         # Pre-paint theme/RTL hydration & non-blocking font promoter
│   ├── og-image.jpg          # Compressed 1200x630 Open Graph / Twitter share card
│   └── robots.txt · sitemap.xml · llms.txt · site.webmanifest · favicon.svg
├── scripts/
│   ├── verify-domain.mjs     # Release gate preventing stale/mismatched canonical URLs
│   └── verify-i18n.mjs       # Release gate enforcing EN/AR translation key parity
└── src/
    ├── brain/                # Redux Toolkit slices, modular Dua catalogs & Zod persistence
    ├── routing/              # Lazy route boundaries, RouteMeta SEO/JSON-LD & guards
    ├── tools/                # Pure astronomical, Qibla, Hijri, Quran, Dua & geocoding engines
    └── ui/                   # Design tokens, WCAG AAA primitives, shell & feature widgets
```

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Core & Build** | `React 19` · `Vite 8` · `JavaScript (ES6+)` · `React Router` |
| **State & Validation** | `Redux Toolkit` · `Zod v4 (jitless)` · `localStorage` |
| **Styling & Motion** | `Tailwind CSS v4` · `Framer Motion (LazyMotion)` · `Lucide React` |
| **Astronomical & Data** | `adhan` · `AlQuran Cloud API` · `Open-Meteo Geocoding` · `BigDataCloud` |
| **Testing & Quality** | `Vitest` · `ESLint` · `verify-domain.mjs` · `verify-i18n.mjs` |
| **Deployment & DevOps** | `Vercel Edge` · `Docker (Multi-Stage)` · `Nginx` · `GitHub Actions` · `GHCR` |

---

## Local Development & Verification Gate

```bash
# 1. Install dependencies
npm install

# 2. Start local Vite development server
npm run dev

# 3. Run full release quality gate (ESLint + domain/i18n checks + Vitest + production build)
npm run check
```

---

## License

Released under the terms in [LICENSE](./LICENSE).

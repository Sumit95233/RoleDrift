# JobPilot AI

An AI-powered job search, ATS resume booster, and application tracker featuring a **3D interactive frontend** (React + Vite + Tailwind CSS v4 + Three.js + Framer Motion) and a **Node.js + Express + MongoDB** backend.

## Highlights

- **Interactive 3D Overview (`LandingHero` + `HeroScene3D`)**: Real-time WebGL orbital AI core with mouse parallax, starfield dust, floating ATS HUD cards, smooth `prefers-reduced-motion` support, and automatic WebGL fallback.
- **60fps Glassmorphic UI (`TiltCard` + Framer Motion)**: CSS 3D perspective tilt cards, spotlight hover glows, animated navigation pill switcher (`layoutId`), radial SVG ATS gauges, and responsive mobile-first layout.
- **100% Free Job Finder (Zero API Keys Required)**: Aggregates live jobs in parallel from 4 free public JSON APIs with deduplication, HTML cleanup, resume match scoring, and 5-minute in-memory caching (`FREE_JOBS_CACHE_TTL_MS`):
  - **Remotive** (`https://remotive.com/api/remote-jobs`)
  - **Arbeitnow** (`https://www.arbeitnow.com/api/job-board-api`)
  - **Jobicy** (`https://jobicy.com/api/jobs`)
  - **Himalayas** (`https://himalayas.app/jobs/api`)
- **ATS Booster & PDF Export**: Upload PDF/DOCX/TXT, view original vs boosted scores with before/after diffs, and export clean single-column PDFs via Playwright Chromium.

## Quick Start

### 1. Backend Setup

```bash
cd server
npm install
npx playwright install chromium   # Required for PDF generation & assisted auto-apply
npm run dev
```

Configure `server/.env`:

- `MONGO_URI`: Local MongoDB or MongoDB Atlas free M0 tier
- `GEMINI_API_KEY`: Optional Google Gemini key (free tier available via Google AI Studio; fallback keyword scorer works without a key)
- Job Finder works immediately with **no keys required** (`RAPIDAPI_KEY` and `ADZUNA_*` are optional extras).

### 2. Frontend Setup

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to `http://localhost:5000`.

## Security Notes

- Never commit `server/.env` or uploaded resumes.
- Settings stores only platform email identifiers (no plaintext passwords).
- `autoApplier.js` intentionally pauses and flags `requires_manual_action` on login walls, MFA prompts, or CAPTCHA challenges rather than bypassing them.
- Attribution links to original job postings are preserved in the feed to respect public API fair-use policies.
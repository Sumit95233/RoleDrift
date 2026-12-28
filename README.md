# JobPilot AI

An AI-powered job search, ATS resume booster, PDF exporter, and application tracker featuring a **3D interactive frontend** (React + Vite + Tailwind CSS v4 + Three.js + Framer Motion) and a **Node.js + Express + MongoDB** backend.

## Highlights

- **Interactive 3D Overview (`LandingHero` + `HeroScene3D`)**: Real-time WebGL orbital AI core with mouse parallax, starfield dust, floating ATS HUD cards, `prefers-reduced-motion` support, and graceful WebGL fallback.
- **Role-Aware ATS Engine & Real PDF Export**:
  - Parses modern PDF/DOCX/TXT resumes cleanly via **`pdfjs-dist`** and **`mammoth`** (no legacy `pdf-parse` XRef failures).
  - Rich built-in keyword banks (Data Analyst, AI/ML/Data Scientist, Full Stack, Frontend, Backend, DevOps) produce realistic weighted scores, matched/missing keywords, and Before vs After rewrite diffs even without an API key (add a free `GEMINI_API_KEY` from Google AI Studio for full LLM line-by-line rewriting).
  - **`pdfGenerator.js` & `autoApplier.js`** automatically use Playwright Chromium, installed **Google Chrome**, or **Microsoft Edge**—generating clean single-column A4 ATS-friendly PDFs with zero extra setup on most systems.
- **Real-Time Job Radar — 7 Zero-Key Free Live Feeds**:
  - **Direct ATS Boards (Greenhouse & Lever)**: Razorpay, Meesho, Stripe, Databricks, MongoDB, Cloudflare, GitLab, Coinbase, Airbnb, Figma
  - **RemoteOK** (`https://remoteok.com/api`)
  - **WeWorkRemotely RSS** (`https://weworkremotely.com/remote-jobs.rss`)
  - **Remotive** (`https://remotive.com/api/remote-jobs`)
  - **Jobicy** (`https://jobicy.com/api/jobs` — native `geo` country/region support)
  - **Himalayas** (`https://himalayas.app/jobs/api`)
  - **Arbeitnow** (`https://www.arbeitnow.com/api/job-board-api`)
  - Includes **Country / Region** filter (Worldwide, India, USA, UK, Canada, Germany, Europe, APAC, Australia, Singapore, UAE, Remote Worldwide), **City/State** filter, **Freshness** filter (`1h`, `6h`, `24h`, `3d`, `7d`, `30d`), **Newest / Best Match** sorting, **60s live auto-sync**, **CSV export**, **copy apply link**, and per-source live counters.

## Quick Start

### 1. Backend

```bash
cd server
npm install
npm run dev
```

Configure `server/.env` (see `server/.env.example`). MongoDB runs locally (`127.0.0.1:27017`) or on Atlas free M0 tier. No job API keys required! *(If neither Google Chrome nor Edge is installed, run `npx playwright install chromium` once.)*

### 2. Frontend

```bash
cd client
npm install
npm run dev
```

Open `http://127.0.0.1:5174/`. Vite proxies `/api` requests to `http://127.0.0.1:5000`.

## Security & Fair-Use Notes

- Never commit `server/.env` or uploaded resumes (`.gitignore` excludes both).
- Only official public JSON APIs, RSS feeds, and public ATS endpoints are used — zero anti-bot/CAPTCHA bypassing.
- `autoApplier.js` pauses cleanly and flags `requires_manual_action` on login walls, MFA, or CAPTCHA challenges.
- Settings stores only account email identifiers (no plaintext passwords).
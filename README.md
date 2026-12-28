# JobPilot AI

A local-first AI job search assistant, honest ATS resume analyzer, single-column A4 PDF exporter, and application tracker built with **React + Vite + Tailwind CSS v4 + Framer Motion** and **Node.js + Express + MongoDB**.

## Highlights

- **Cohesive Editorial Workspace (`Overview` · `Workspace` · `Settings`)**: Clean warm-paper UI with hash URL persistence (`#overview`, `#workspace`, `#settings`), real-time API health badge, interactive 3-step progress rail, and accessible reduced-motion support.
- **Honest Role-Aware ATS Engine & Real PDF Export**:
  - Parses modern PDF/DOCX/TXT resumes via **`pdfjs-dist`** and **`mammoth`** (automatically cleans up unparseable files).
  - Boundary-aware keyword matcher accurately handles `C++`, `C#`, `.NET`, `Node.js`, `Next.js`, `CI/CD`, `Power BI`, `SQL` (without matching `NoSQL`), `Java` (without matching `JavaScript`), `AI` (without matching `email`), and `Go` (without matching `good`).
  - Transparent **4-part score breakdown** (Keyword Relevance, Quantified Impact, Action Verbs, ATS Structure), matched vs missing keyword pills (click to copy), actionable suggestions, and Before vs After rewrite diffs. Zero fabricated employers, skills, or credentials.
  - Add a free **`GEMINI_API_KEY`** from Google AI Studio in `server/.env` to upgrade from heuristic mode to full LLM line-by-line rewriting.
  - **In-app Single-Column A4 Resume Preview modal** (`GET /api/resume/preview`) + direct PDF download (`GET /api/resume/download/:filename`, supports `?inline=true`), automatically using Playwright Chromium, installed **Google Chrome**, or **Microsoft Edge**.
- **Real-Time Job Radar — 7 Zero-Key Free Live Feeds**:
  - **Direct ATS Boards (Greenhouse & Lever)**: Razorpay, Meesho, Stripe, Databricks, MongoDB, Cloudflare, GitLab, Coinbase, Airbnb, Figma
  - **RemoteOK** (`https://remoteok.com/api`)
  - **WeWorkRemotely RSS** (`https://weworkremotely.com/remote-jobs.rss`)
  - **Remotive** (`https://remotive.com/api/remote-jobs`)
  - **Jobicy** (`https://jobicy.com/api/jobs` — native `geo` support)
  - **Himalayas** (`https://himalayas.app/jobs/api`)
  - **Arbeitnow** (`https://www.arbeitnow.com/api/job-board-api`)
  - Features **per-provider caching** (fast filter switching), **Country / Region**, **City/State**, **Freshness (`1h`–`30d`)**, **Min Match %**, **Excluded Companies**, **explicit widened-filter notices**, **Job Detail Modal** with skill overlap breakdown, **1-click Tailor Resume to This JD**, **instant Track/Bookmark** (`POST /api/apply/save`), **Boost & Apply**, **Auto-sync 60s**, and **CSV export**.
- **MongoDB Application Tracker**:
  - Pipeline KPI cards, status filters, search, **editable notes / follow-ups**, timestamped Playwright/ATS logs, direct apply links, CSV export, deduplicated upserts, and 2-step delete confirmation.

## Key API Routes

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/health` | DB status, AI engine mode (`gemini` / `heuristic`), PDF browser readiness |
| `GET` | `/api/resume/profile` | Current workspace profile & latest ATS report |
| `PUT` | `/api/resume/settings` | Save profile, preferences, excluded companies & account email IDs |
| `POST` | `/api/resume/upload` | Upload PDF/DOCX/TXT, extract text, run ATS check |
| `POST` | `/api/resume/boost` | Tailor resume to role/JD and export single-column A4 PDF |
| `GET` | `/api/resume/preview` | Rendered HTML preview of tailored resume |
| `GET` | `/api/resume/download/:filename` | Download PDF (`?inline=true` to view inline) |
| `GET` | `/api/jobs` | Fetch & rank live jobs across 7 free sources |
| `POST` | `/api/jobs/match` | Score any job description against uploaded resume |
| `GET` | `/api/apply/logs` | Application tracker records + pipeline stats |
| `POST` | `/api/apply/save` | 1-click bookmark/track job as `queued` (no browser launch) |
| `POST` | `/api/apply` | Tailor resume + PDF + assisted Playwright flow (deduplicated) |
| `PATCH` | `/api/apply/:id` | Update application status or notes (user-scoped) |
| `DELETE` | `/api/apply/:id` | Remove application record (user-scoped) |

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
- `autoApplier.js` validates `http:`/`https:` URLs and stops cleanly (`requires_manual_action`) on login walls, MFA, or CAPTCHA challenges.
- Settings stores only account email identifiers (zero plaintext passwords).
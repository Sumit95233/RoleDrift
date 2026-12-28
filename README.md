<div align="center">

# RoleDrift

**Outrank every queue.**
An honest AI career engine, deterministic ATS resume analyzer, single-column A4 PDF builder, strict 7-feed live job radar, cover-letter/interview copilot, and cloud-persistent application tracker.

[![Live Frontend](https://img.shields.io/badge/Live_App-roledrift.vercel.app-ff334b?style=for-the-badge&logo=vercel&logoColor=white)](https://roledrift.vercel.app)
[![Live API](https://img.shields.io/badge/API-roledrift--api-10b981?style=for-the-badge&logo=vercel&logoColor=white)](https://roledrift-api-smoky.vercel.app/api/health)
[![Cloud DB](https://img.shields.io/badge/Cloud_DB-Neon_Postgres-00e599?style=for-the-badge&logo=postgresql&logoColor=black)](https://neon.tech)
[![React 19](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org)
[![Express](https://img.shields.io/badge/Express-Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://expressjs.com)

<br />

<img src="docs/screenshots/01-hero.png" alt="RoleDrift Manifesto 3D Hero" width="100%" />

</div>

---

## Core Highlights

- **4-View Command Architecture (`Manifesto` · `Studio` · `Tracker` · `Controls`)** — Full-bleed WebGL crimson plasma stage (`ValkyrieStage3D`), Lenis inertia smooth scrolling, GPU-composited animations, desktop floating pill nav, and a native **2-row mobile header** verified across `360px`–`1440px` with zero overflow.
- **100% Deterministic & Honest ATS Engine** — Exact same resume + role/JD always returns the **exact same score** via persistent **SHA-256 caching (`atsCache`)** and `temperature: 0`. Never fabricates fake employers, skills, metrics, or hardcoded score floors.
- **Dual Cloud / Local Persistence (`store.js`)** — **Vercel Neon Serverless Postgres** (`roledrift_users` & `roledrift_applications` indexed JSONB tables) in production, and **MongoDB / Mongoose** seamlessly in local development.
- **Single-Column A4 Preview & PDF Export** — Parses PDF/DOCX/TXT (`pdfjs-dist` & `mammoth`), stitches wrapped PDF bullet lines, highlights **Before vs After** rewrite diffs, previews ATS-clean A4 HTML in-app (`Ctrl+P → Save as PDF` on cloud), and exports direct PDF files via local Chrome/Edge/Playwright Chromium.
- **Strict Real-Time Job Radar (7 Zero-Key Free Feeds)** — Direct ATS boards (**Greenhouse & Lever**), **RemoteOK**, **WeWorkRemotely RSS**, **Remotive**, **Jobicy**, **Himalayas**, and **Arbeitnow** with word-boundary Country / State / City filtering and zero foreign `APAC` / `Worldwide` leaks.
- **Arrow-Handle-Only Rewrite Scrubber** — Interactive `0%–100%` Before/After comparison drags strictly from the circular **`↔`** handle (plus keyboard arrows, bottom slider bar, `50/50` snaps, and choreographed `Auto` mode) so mobile scrolling and text reading never trigger accidental drags.

---

## Product Tour

### 1. Interactive Rewrite Scrubber & Live Signal Intercept (`Manifesto`)
Drag the circular **`↔`** handle (or run choreographed `Auto` mode) to compare weak raw drafts against ATS-safe rewrites alongside live profile-matched listings.

<img src="docs/screenshots/02-scrubber.png" alt="Interactive Rewrite Scrubber and Live Signal Intercept" width="100%" />

### 2. Signal Studio — Upload & ATS Telemetry (`MOD_01` / `MOD_02`)
Pixel-balanced upload bento and real 4-component ATS scoring (`Keyword Relevance`, `Quantified Impact`, `Action Verbs`, `ATS Structure`) with `Original` / `After` toggle and one-click A4 preview & PDF export.

<img src="docs/screenshots/03-studio-bento.png" alt="Signal Studio MOD_01 Upload and MOD_02 ATS Telemetry" width="100%" />

### 3. Honest Path to 90+ (`Truth-Locked Engine`)
Auto-attach missing LinkedIn/GitHub links, tick only verified role skills, and add genuine quantified outcomes to raise your real post-boost score legitimately.

<img src="docs/screenshots/04-path-to-90.png" alt="Honest Path to 90+ Truth-Locked Engine" width="100%" />

### 4. Keyword Intelligence, Recommendations & Rewrite Diffs
Click-to-copy missing keywords, actionable scoring tips, and side-by-side **Before vs After** edits proving no employers, timelines, or metrics were fabricated.

<img src="docs/screenshots/05-studio-intel.png" alt="Keyword Intelligence, Recommendations and Before vs After Rewrite Diffs" width="100%" />

### 5. Signal Copilot — Cover Letter Forge & Interview Prep Lab (`MOD_05`)
Resume-grounded cover letter generator (3 tones, copy/download `.txt`) and 6-question tailored interview prep kit auto-filled from any job card's `Tailor` button.

<img src="docs/screenshots/06-copilot.png" alt="Signal Copilot Cover Letter Forge and Interview Prep Lab" width="100%" />

### 6. Real-Time Job Radar — Strict Country / State / City Filtering (`MOD_03`)
7 live zero-key feeds filtered with strict word-boundary geo rules and smart aliases (`Bangalore ↔ Bengaluru`, `Gurgaon ↔ Gurugram`, `Karnataka`, `Maharashtra`, `UP`, `Bihar`) — returning **62 clean India ATS openings** (`Razorpay`, `Databricks`, `MongoDB`) with zero foreign leaks.

<img src="docs/screenshots/07-job-radar.png" alt="Real-Time Job Radar filtered strictly to India" width="100%" />

### 7. Application Tracker Pipeline (`MOD_04`)
Dedicated Kanban **Board** + **List** stepper view with KPI counters, conversion funnel analytics, `+ Add Job` manual logger, recruiter contacts, follow-up reminders, stage history timeline, and CSV export.

<img src="docs/screenshots/08-tracker.png" alt="Job Application Tracker Pipeline" width="100%" />

### 8. Engine Controls — Live Cloud Diagnostics (`roledrift.vercel.app`)
Real-time production status showing **Neon Postgres** connected, **ATS Engine** live, and **Cloud A4 HTML Preview** active with zero errors.

<img src="docs/screenshots/09-controls.png" alt="Live Engine Controls showing Neon Postgres connected" width="100%" />

---

## Mobile Experience (`390×844` Live Production)

Verified across `360×800`, `390×844`, `430×932`, `768×1024`, and `1440×900` — zero horizontal overflow, zero clipping, native 2-row pill nav, and `dvh`-safe scrollable modals.

<table>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/mobile-hero.png" alt="RoleDrift Mobile Hero" width="100%" /><br />
      <sub><b>Manifesto Hero &amp; 2-Row Nav</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/mobile-controls.png" alt="RoleDrift Mobile Controls with Neon Postgres" width="100%" /><br />
      <sub><b>Controls · Neon Postgres Live</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/mobile-tracker-modal.png" alt="RoleDrift Mobile Add Job Modal" width="100%" /><br />
      <sub><b>Log Job Modal (`dvh`-Safe)</b></sub>
    </td>
  </tr>
</table>

---

## End-to-End Workflow

```mermaid
flowchart LR
    A["1. Upload Resume (PDF / DOCX / TXT)"] --> B["2. Parse & Stitch Wrapped Lines"]
    B --> C["3. Deterministic ATS Scan (SHA-256 Cache)"]
    C --> D["4. Honest Path to 90+ & AI Rewrite"]
    D --> E["5. Preview A4 HTML & Export PDF"]
    E --> F["6. Strict 7-Feed Job Radar Scan"]
    F --> G["7. Tailor Cover Letter & Interview Kit"]
    G --> H["8. Track Stages in Kanban / List Pipeline"]
```

---

## System Architecture Flowchart

```mermaid
flowchart TD
    subgraph Client["Frontend — Vercel (client/)"]
        UI["React 19 + Vite + Tailwind CSS v4"]
        FX["Three.js WebGL Stage + Framer Motion + Lenis"]
        VIEWS["Manifesto | Studio | Tracker | Controls"]
        UI --- FX
        UI --- VIEWS
    end

    subgraph Server["Backend API — Vercel Serverless Express (server/)"]
        API["server.js (Express Routes)"]
        STORE["config/store.js (Dual DB Adapter)"]
        PARSE["pdfParser.js (pdfjs-dist + mammoth)"]
        ATS["atsEngine.js (Rubric + Gemini Retry Chain)"]
        PDF["pdfGenerator.js (A4 HTML + Chrome / Chromium)"]
        RADAR["jobFetcher.js (Strict Geo Filter & Aliases)"]
        COPILOT["careerCopilot.js (Cover Letter + 6-Q Prep)"]
        API --> STORE
        API --> PARSE
        API --> ATS
        API --> PDF
        API --> RADAR
        API --> COPILOT
    end

    subgraph External["Databases, AI & Live Job Sources"]
        NEON[("Neon Serverless Postgres (Vercel Prod)")]
        MONGO[("MongoDB / Mongoose (Local Dev)")]
        GEMINI["Google Gemini API (temperature: 0)"]
        FEEDS["7 Free Live Feeds (Greenhouse/Lever, RemoteOK, WWR, Remotive, Jobicy, Himalayas, Arbeitnow)"]
    end

    VIEWS -- "HTTPS REST (Axios + CORS)" --> API
    STORE <--> NEON
    STORE <--> MONGO
    ATS --> GEMINI
    COPILOT --> GEMINI
    RADAR --> FEEDS
```

---

## Deterministic ATS Scoring Flow

Every identical resume + target role + JD combination maps to one SHA-256 cache key so repeated uploads always produce consistent, verifiable scores:

```mermaid
sequenceDiagram
    participant U as User
    participant FE as RoleDrift Studio
    participant BE as Express API (atsEngine)
    participant DB as Store (Neon Postgres / MongoDB)
    participant AI as Gemini API

    U->>FE: Upload resume + target role + optional JD
    FE->>BE: POST /api/resume/upload or /api/resume/boost
    BE->>BE: Parse text + stitch PDF bullets + compute SHA-256 hash
    BE->>DB: Lookup hash in user.atsCache
    alt Cache Hit
        DB-->>BE: Return stored deterministic score & rewrite
    else Cache Miss
        BE->>AI: Grounded rewrite (temperature: 0, no fake skills)
        AI-->>BE: Structured summary & bullet polish
        BE->>BE: Score Original & Boosted (4-part non-overlapping rubric)
        BE->>DB: Persist result in user.atsCache
    end
    BE-->>FE: Return identical BASE -> BOOST breakdown & diffs
```

---

## Project Structure

```text
RoleDrift/
├── client/                          # Vercel project: roledrift (Root Directory: client)
│   ├── src/
│   │   ├── components/
│   │   │   ├── ValkyrieStage3D.jsx  # Three.js GLSL magma canyon, eclipse portal & spores
│   │   │   ├── LandingHero.jsx      # 3D cockpit wings, headline & live match widget
│   │   │   ├── ResumeDiffScrubber.jsx
│   │   │   ├── AtsScoreCard.jsx     # MOD_02 telemetry + Keyword Intelligence
│   │   │   ├── PathToNinety.jsx     # Honest verified-only upgrade panel
│   │   │   ├── CareerCopilot.jsx    # MOD_05 Cover Letter & 6-Q Interview Lab
│   │   │   ├── JobFeed.jsx          # MOD_03 Strict 7-feed Job Radar
│   │   │   ├── AppliedTracker.jsx   # MOD_04 Kanban Board & List stepper
│   │   │   └── ResumePreviewModal.jsx
│   │   ├── pages/                   # Dashboard, TrackerPage, Settings
│   │   └── services/api.js
│   └── vercel.json
├── server/                          # Vercel project: roledrift-api (Root Directory: server)
│   ├── config/                      # store.js (Neon + Mongo dual adapter), db.js, paths.js
│   ├── controllers/                 # resumeController, jobController, applyController
│   ├── models/                      # User (with atsCache), Application
│   ├── routes/                      # resumeRoutes, jobRoutes, applyRoutes
│   ├── services/                    # atsEngine, pdfParser, pdfGenerator, jobFetcher, careerCopilot, autoApplier
│   └── server.js
└── docs/screenshots/                # Clean element-framed desktop + 390px mobile screenshots
```

---

## API Reference

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/health` | DB engine/state (`neon` / `mongodb`), AI mode, PDF readiness & active feeds |
| `GET` | `/api/resume/profile` | Workspace profile & latest ATS report |
| `PUT` | `/api/resume/settings` | Save candidate profile, links, search defaults & excluded companies |
| `POST` | `/api/resume/upload` | Upload PDF/DOCX/TXT (max 5 MB) & run deterministic ATS analysis |
| `POST` | `/api/resume/boost` | Grounded rewrite, post-boost re-score & single-column A4 PDF export |
| `POST` | `/api/resume/cover-letter` | Generate tailored cover letter grounded strictly in uploaded resume |
| `POST` | `/api/resume/interview-prep` | Generate 6-question interview prep kit for any target role |
| `GET` | `/api/resume/preview` | Rendered single-column A4 HTML preview |
| `GET` | `/api/resume/download/:filename` | Download generated PDF (`?inline=true` for inline view) |
| `GET` | `/api/jobs` | Strict Country / State / City filtered live jobs across 7 free sources |
| `POST` | `/api/jobs/match` | Score any pasted JD against the uploaded resume |
| `GET` | `/api/apply/logs` | Application tracker records + funnel conversion stats |
| `POST` | `/api/apply/save` | Save job from radar or add manual application |
| `POST` | `/api/apply` | Trigger single job application log/assist |
| `POST` | `/api/apply/batch` | Trigger batch application assist |
| `PATCH` | `/api/apply/:id` | Update stage, timeline history, recruiter contact, follow-up & notes |
| `DELETE` | `/api/apply/:id` | Remove tracked application |

---

## Quick Start (Local Development)

### 1. Backend (`server/`)
```bash
cd server
npm install
cp .env.example .env   # Add MONGO_URI (or DATABASE_URL) and GEMINI_API_KEY
npm run dev
```
- Runs on `http://localhost:5000`
- Zero job-board API keys needed — all 7 feeds work out of the box.
- Auto-detects local Google Chrome / Edge / Playwright Chromium for real A4 PDF export.

### 2. Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```
- Runs on `http://127.0.0.1:5174`

---

## Cloud Deployment (Pure Vercel + Neon Postgres)

| Service | Root / Region | Live URL |
|---------|---------------|----------|
| **`roledrift`** (Frontend · Vite) | `client` · Global Edge | https://roledrift.vercel.app |
| **`roledrift-api`** (Backend · Express) | `server` · `iad1` | https://roledrift-api-smoky.vercel.app |
| **`roledrift-db`** (Neon Postgres · Free) | `iad1` · Auto-connected | `DATABASE_URL` injected via Vercel Marketplace |

> **Environment Variables:**
> - `roledrift`: `VITE_API_URL=https://roledrift-api-smoky.vercel.app/api`
> - `roledrift-api`: `DATABASE_URL` (auto-provisioned by Neon), `GEMINI_API_KEY`, `GEMINI_MODEL`, `CLIENT_URL=https://roledrift.vercel.app`
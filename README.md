<div align="center">

# RoleDrift

**Outrank every queue.**
An honest AI career engine, deterministic ATS resume analyzer, single-column A4 PDF builder, strict 7-feed live job radar, cover-letter/interview copilot, and MongoDB application tracker.

[![Live Frontend](https://img.shields.io/badge/Live_App-roledrift.vercel.app-ff334b?style=for-the-badge&logo=vercel&logoColor=white)](https://roledrift.vercel.app)
[![Live API](https://img.shields.io/badge/API-roledrift--api-10b981?style=for-the-badge&logo=vercel&logoColor=white)](https://roledrift-api-smoky.vercel.app/api/health)
[![React 19](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org)
[![Express](https://img.shields.io/badge/Express-Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47a248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com)

<br />

<img src="docs/screenshots/01-hero.png" alt="RoleDrift Manifesto 3D Hero" width="100%" />

</div>

---

## Core Highlights

- **4-View Command Architecture (`Manifesto` · `Studio` · `Tracker` · `Controls`)** — Full-bleed WebGL crimson plasma stage (`ValkyrieStage3D`), Lenis inertia smooth scrolling, GPU-composited animations, and zero-overlap sticky navigation.
- **100% Deterministic & Honest ATS Engine** — Exact same resume + role/JD always returns the **exact same score** via persistent **SHA-256 MongoDB caching (`atsCache`)** and `temperature: 0`. Never fabricates fake employers, skills, metrics, or hardcoded score floors.
- **Single-Column A4 Preview & PDF Export** — Parses PDF/DOCX/TXT (`pdfjs-dist` & `mammoth`), stitches wrapped PDF bullet lines, highlights **Before vs After** rewrite diffs, previews ATS-clean A4 HTML in-app, and exports PDF via local Chrome/Edge/Playwright Chromium.
- **Strict Real-Time Job Radar (7 Zero-Key Free Feeds)** — Direct ATS boards (**Greenhouse & Lever**), **RemoteOK**, **WeWorkRemotely RSS**, **Remotive**, **Jobicy**, **Himalayas**, and **Arbeitnow** with word-boundary Country / State / City filtering and zero foreign `APAC` / `Worldwide` leaks.
- **Signal Copilot (`MOD_05`)** — Grounded Cover Letter Forge and 6-question Interview Prep Lab auto-filled straight from any job card's `Tailor` button.
- **Job Application Tracker (`MOD_04`)** — Kanban 6-column **Board** + **List** stepper view, `+ Add Job` manual logger, conversion funnel rates, recruiter contacts, follow-up reminders, stage history timeline, and CSV export.

---

## Product Tour

### 1. Interactive Rewrite Scrubber & Quick JD Checker (`Manifesto`)
Slide `0%–100%` (or run choreographed `Auto` mode) to compare weak raw bullets against crisp ATS-safe rewrites alongside Live Signal Intercept and instant 1-second JD matching.

<img src="docs/screenshots/02-scrubber.png" alt="Interactive Rewrite Scrubber and Quick JD Checker" width="100%" />

### 2. Signal Studio — Upload & ATS Telemetry (`MOD_01` / `MOD_02`)
Pixel-balanced upload bento and real 4-component ATS scoring (`Keyword Relevance`, `Quantified Impact`, `Action Verbs`, `ATS Structure`) with `Original` / `After` toggle and one-click A4 PDF preview & export.

<img src="docs/screenshots/03-studio-bento.png" alt="Signal Studio MOD_01 Upload and MOD_02 ATS Telemetry" width="100%" />

### 3. Honest Path to 90+, Keyword Intelligence & Rewrite Diffs
Attach real LinkedIn/GitHub links, tick only verified skills, inspect matched vs missing keywords, review actionable recommendations, and verify side-by-side **Before vs After** edits.

<img src="docs/screenshots/04-studio-intel.png" alt="Honest Path to 90+, Keyword Intelligence and Before vs After Diffs" width="100%" />

### 4. Real-Time Job Radar — Strict India / State / City Filtering (`MOD_03`)
7 live zero-key feeds filtered with strict word-boundary geo rules and smart aliases (`Bangalore ↔ Bengaluru`, `Gurgaon ↔ Gurugram`, `Karnataka`, `Maharashtra`, `UP`, `Bihar`) — shown here returning **62 clean India ATS openings** (`Razorpay`, `Databricks`, `MongoDB`) with zero foreign leaks.

<img src="docs/screenshots/05-job-radar.png" alt="Real-Time Job Radar filtered strictly to India" width="100%" />

### 5. Application Tracker Pipeline (`MOD_04`)
Dedicated tracker tab with KPI counters (`Total`, `Saved`, `Applied`, `Screening / OA`, `Interviews`, `Offers`), live conversion funnel bar, Board/List toggle, and manual job logging.

<img src="docs/screenshots/06-tracker.png" alt="Job Application Tracker Pipeline" width="100%" />

### 6. Engine Controls & Live Diagnostics (`Controls`)
Real-time health checks for MongoDB, ATS rewrite engine, and PDF browser readiness, plus candidate profile links, target role defaults, and excluded companies.

<img src="docs/screenshots/07-controls.png" alt="Engine Controls and System Diagnostics" width="100%" />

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
        PARSE["pdfParser.js (pdfjs-dist + mammoth)"]
        ATS["atsEngine.js (Rubric + Gemini Retry Chain)"]
        PDF["pdfGenerator.js (A4 HTML + Chrome / Chromium)"]
        RADAR["jobFetcher.js (Strict Geo Filter & Aliases)"]
        COPILOT["careerCopilot.js (Cover Letter + 6-Q Prep)"]
        PATHS["config/paths.js (/tmp/roledrift-uploads)"]
        API --> PARSE
        API --> ATS
        API --> PDF
        API --> RADAR
        API --> COPILOT
        PARSE --- PATHS
    end

    subgraph External["Data, AI & Live Job Sources"]
        MONGO[("MongoDB (User, atsCache, Application)")]
        GEMINI["Google Gemini API (temperature: 0)"]
        FEEDS["7 Free Live Feeds (Greenhouse, Lever, RemoteOK, WWR, Remotive, Jobicy, Himalayas, Arbeitnow)"]
    end

    VIEWS -- "HTTPS REST (Axios + CORS)" --> API
    ATS <--> MONGO
    API <--> MONGO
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
    participant DB as MongoDB (atsCache)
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
│   ├── config/                      # db.js (cached serverless Mongo), paths.js
│   ├── controllers/                 # resumeController, jobController, applyController
│   ├── models/                      # User (with atsCache), Application
│   ├── routes/                      # resumeRoutes, jobRoutes, applyRoutes
│   ├── services/                    # atsEngine, pdfParser, pdfGenerator, jobFetcher, careerCopilot, autoApplier
│   └── server.js
└── docs/screenshots/                # README UI screenshots (1440x900)
```

---

## API Reference

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/health` | DB state, AI engine mode, PDF browser readiness & active feeds |
| `GET` | `/api/resume/profile` | Workspace profile & latest ATS report |
| `PUT` | `/api/resume/settings` | Save candidate profile, links, search defaults & excluded companies |
| `POST` | `/api/resume/upload` | Upload PDF/DOCX/TXT (max 5 MB) & run deterministic ATS analysis |
| `POST` | `/api/resume/boost` | Grounded rewrite, post-boost re-score & single-column A4 PDF export |
| `POST` | `/api/resume/cover-letter` | Generate tailored cover letter grounded strictly in uploaded resume |
| `POST` | `/api/resume/interview-prep` | Generate 6-question interview prep kit for any target role |
| `GET` | `/api/resume/preview` | Rendered single-column A4 HTML preview |
| `GET` | `/api/resume/download/:filename` | Download generated PDF (`?inline=true` for inline preview) |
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
cp .env.example .env   # Add MONGO_URI and GEMINI_API_KEY
npm run dev
```
- Runs on `http://localhost:5000`
- No job-board API keys needed — all 7 feeds work out of the box.
- Detects local Google Chrome / Edge / Playwright Chromium automatically for real A4 PDF export.

### 2. Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```
- Runs on `http://127.0.0.1:5174`

---

## Deployment (Pure Vercel)

Both frontend and backend deploy natively on Vercel from the same repository:

| Vercel Project | Root Directory | Framework | Live URL |
|----------------|----------------|-----------|----------|
| `roledrift` | `client` | Vite | https://roledrift.vercel.app |
| `roledrift-api` | `server` | Express | https://roledrift-api-smoky.vercel.app |

### Required Environment Variables
- **`roledrift`**: `VITE_API_URL=https://roledrift-api-smoky.vercel.app/api`
- **`roledrift-api`**: `GEMINI_API_KEY`, `GEMINI_MODEL`, `CLIENT_URL=https://roledrift.vercel.app`, and `MONGO_URI` (MongoDB Atlas M0 URI required for cloud resume upload, ATS cache & tracker persistence)

> **Note on cloud PDF export:** Vercel serverless functions do not bundle local Chrome, so cloud deployments use the in-app **A4 HTML Preview** (`Ctrl+P → Save as PDF`) while local runs generate direct PDF files via Chrome/Edge/Playwright.
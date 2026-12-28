# RoleDrift

A local-first AI career engine, honest ATS resume analyzer, single-column A4 PDF generator, live job radar, cover-letter/interview copilot, and MongoDB application tracker built with **React + Vite + Tailwind CSS v4 + Three.js + Framer Motion + Lenis** and **Node.js + Express + MongoDB**.

## Highlights

- **4-View Command Architecture (`Manifesto` · `Studio` · `Tracker` · `Controls`)**
  - **Manifesto (`#overview`)**: Full-bleed WebGL crimson plasma 3D world (`ValkyrieStage3D`: GLSL magma canyon, plasma eclipse portal, double helix, monolith spires, GPU spores), 3D angled cockpit wing panels, choreographed `0%–100%` `Auto` laser rewrite scrubber with live morphing ATS score, Live Signal Intercept, and Quick JD Checker.
  - **Signal Studio (`#workspace`)**: Pixel-balanced `MOD_01`/`MOD_02` upload & ATS telemetry bento, full-width Keyword Intelligence & Actionable Recommendations, Before vs After diffs, `MOD_05` Signal Copilot (Cover Letter Forge & 6-Q Interview Prep Lab), and `MOD_03` Real-Time Job Radar.
  - **Application Tracker (`#tracker`)**: Dedicated Kanban **Board** (6 columns) + detailed **List** view with clickable 5-step progress stepper, `+ Add Job` manual logger (LinkedIn, Naukri, referrals, etc.), conversion funnel analytics (`Response %`, `Interview %`, `Due Follow-ups`), recruiter contacts, follow-up dates, stage history timeline, and CSV export.
  - **Engine Controls (`#settings`)**: Live MongoDB/AI/PDF diagnostics, candidate profile, search defaults, excluded companies, and account email IDs.
- **Honest Role-Aware ATS Engine & Real A4 PDF Export**:
  - Parses PDF/DOCX/TXT via `pdfjs-dist` and `mammoth`, stitches wrapped PDF bullet lines, detects comma/adjective metrics (`15,000+ order records`, `7,000+ Netflix titles`), and evaluates 4-part score components without fabricating employers, degrees, metrics, or skills.
  - In-app Single-Column A4 Preview modal (`GET /api/resume/preview`) & direct PDF export via local Chrome, Edge, or Playwright Chromium.
- **Strict Real-Time Job Radar — 7 Zero-Key Free Live Feeds**:
  - Direct ATS Boards (Greenhouse & Lever), RemoteOK, WeWorkRemotely RSS, Remotive, Jobicy, Himalayas, and Arbeitnow.
  - Word-boundary strict Country / State / City filtering with smart aliases (`Bangalore ↔ Bengaluru`, `Gurgaon ↔ Gurugram`, `Delhi ↔ NCR/Noida`, `Karnataka`, `Maharashtra`, `UP`, `Bihar`, etc.) and **zero foreign or generic `APAC`/`Worldwide` leaks**.

## Quick Start

### 1. Backend
```bash
cd server
npm install
npm run dev
```
Configure `server/.env` (see `server/.env.example`). Add a free `GEMINI_API_KEY` from Google AI Studio to enable live neural rewriting & Signal Copilot. No job API keys required.

### 2. Frontend
```bash
cd client
npm install
npm run dev
```

## Key API Routes

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/health` | DB status, AI engine mode, PDF browser readiness |
| `GET` | `/api/resume/profile` | Workspace profile & latest ATS report |
| `PUT` | `/api/resume/settings` | Save profile, preferences & excluded companies |
| `POST` | `/api/resume/upload` | Upload PDF/DOCX/TXT & run ATS analysis |
| `POST` | `/api/resume/boost` | Tailor resume & export single-column A4 PDF |
| `POST` | `/api/resume/cover-letter` | Generate tailored cover letter grounded in resume |
| `POST` | `/api/resume/interview-prep` | Generate 6-Q interview prep kit |
| `GET` | `/api/resume/preview` | Rendered HTML preview of tailored resume |
| `GET` | `/api/resume/download/:filename` | Download PDF (`?inline=true` for inline view) |
| `GET` | `/api/jobs` | Strict geo-filtered live jobs across 7 free sources |
| `POST` | `/api/jobs/match` | Score any JD against uploaded resume |
| `GET` | `/api/apply/logs` | Application tracker records + funnel stats |
| `POST` | `/api/apply/save` | Save job from radar or add manual application |
| `PATCH` | `/api/apply/:id` | Update stage, timeline, recruiter, follow-up & notes |
| `DELETE` | `/api/apply/:id` | Remove application entry |

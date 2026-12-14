# AI Build Log

A timestamped record of every meaningful moment where AI helped build, decide, or debug something in this project.

---

## [2026-12-06] — Phase 0 — Project plan, environment setup, and scaffold

**Problem I was solving:**  
Set up Node.js LTS, repository structure, Express + Prisma + Socket.io backend, Vite + React frontend, Docker Compose config, and documentation stubs.

**What I asked:**  
Walk through `AquaTrack — Project Plan.md` phase-by-phase, install missing tools (`node`, Docker), and verify Phase 0 readiness checks.

**What was suggested:**  
Install Node.js LTS and Docker Desktop via `winget`, scaffold `backend/` and `frontend/` in the workspace root, stub all 9 docs in `docs/`, and verify Express `POST /api/ping` + Socket.io roundtrip.

**What I accepted:**  
Placed `backend/`, `frontend/`, `docs/`, and `docker-compose.yml` in the workspace root, installed Node.js `v26.14.0`, and verified local HTTP + Socket.io + Vite build.

**What I changed or rejected:**  
Hit two real Windows issues: (1) `npm install` on Prisma hung on `download-lock` over a slower proxy until cleared and run with `npx prisma generate`; (2) `winget install Docker.DockerDesktop --silent` exited `4294967291` due to interactive UAC requirements, so Docker setup was deferred to interactive user install.

**What I learned:**  
Checking process logs and `node_modules/@prisma/engines` directly prevents mistaking slow engine downloads for deadlocks, and splitting silent vs UAC-elevated installs avoids blocked pipelines.

---

## [2026-12-08] — Phases 1.1–1.6 — Full MVP implementation, docs templates, and Jest/PDFKit fix

**Problem I was solving:**  
Extract the 9 doc templates from `files.zip`, build Phases 1.1–1.6 across backend, frontend, Docker, and tests, and benchmark QR + PDF generation.

**What I asked:**  
Extract `files.zip` into `docs/`, implement auth/roles, security deposit, camper QR tracking, admin live map, guided chat + PDF invoices, Docker multi-stage setup, and Jest + Supertest suites.

**What was suggested:**  
Full Prisma schema (`User`, `DepositTransaction`, `Camper`, `CamperHistory`, `Order`, `ChatMessage`), layered Express `routes -> controllers -> services -> middleware`, Socket.io rooms (`admin` + `user:<id>`), Leaflet `useEffect` cleanup + manual icon imports, and Jest unit + Supertest integration suites.

**What I accepted:**  
Aligned ports to `3000` (frontend) and `4000` (backend) to match `README.md`, added a `test` profile in `docker-compose.yml` for isolated test runs, and added `bcryptjs` for zero-native-build compatibility on Windows Node 26.

**What I changed or rejected:**  
`pdfkit@0.18.0` pulled in ESM `fontkit`, which broke Jest's CommonJS runtime (`Must use import to load ES Module`). Downgraded `pdfkit` to `0.15.2` so both Node and Jest run cleanly with zero Babel/ESM transform hacks.

**What I learned:**  
Running the test runner early catches CommonJS/ESM dependency mismatches (like `pdfkit` 0.18's `fontkit`) immediately rather than discovering them inside Docker CI later.

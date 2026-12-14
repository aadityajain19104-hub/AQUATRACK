# AquaTrack

> Water camper delivery and tracking app — guided order flow, real-time admin map, QR-based asset tracking, security deposit ledger, and automated PDF invoices.

## Description

AquaTrack replaces phone-call-based water camper ordering with a structured two-role (`USER` and `ADMIN`) web application. Customers sign up, pay a refundable security deposit, and place orders through a guided chat interface backed by three location selection modes. The delivery operator sees live order pins on a Leaflet map, updates order status in real time via Socket.io, tracks every camper by unique QR code and assignment history, records deposit deductions atomically, and delivers automated PDF invoices directly into the customer's chat.

## Tech Stack

| Tool | Role | Why |
|---|---|---|
| React (Vite) | Frontend UI | Component-based SPA with fast HMR and clean Context state for in-memory JWTs |
| Node.js + Express | Backend API | Lightweight REST routing and role/deposit middleware pipeline |
| PostgreSQL | Database | ACID transactions and foreign-key integrity across users, campers, and ledgers |
| Prisma ORM | DB access layer | Declarative schema, reproducible migrations, and ergonomic `$transaction` support |
| Socket.io | Real-time events | Room-targeted (`admin` and `user:<id>`) live order, chat, and arrival alerts |
| Leaflet.js | Admin & picker map | Open-source mapping with OpenStreetMap tiles and zero billing/API key setup |
| JWT + bcryptjs | Auth | Stateless token verification with in-memory + `httpOnly` cookie refresh security |
| qrcode (npm) | QR generation | Fast local PNG generation encoding camper UUIDs (`122.39 ms` for 20 codes) |
| PDFKit | Invoice generation | Lightweight programmatic A4 PDF invoices on order delivery (`15.81 ms` each) |
| Docker + Compose | Containerisation | Single-command PostgreSQL, backend, and Nginx-served frontend orchestration |
| Jest + Supertest | Backend testing | Fast HTTP route, middleware, and transaction verification |

## Architecture

```text
React SPA (Nginx :3000) ──HTTP/WS──▶ Express + Socket.io (:4000) ──Prisma──▶ PostgreSQL (:5432)
                                              │
                                              └──▶ /app/uploads (QR PNGs + PDF Invoices)
```

See [ARCHITECTURE.md](ARCHITECTURE.md) and [DECISIONS.md](DECISIONS.md) for detailed flows and ADRs.

## Local Setup (Docker)

```bash
# Prerequisites: Docker Desktop installed and running
git clone https://github.com/aadityajain19104-hub/AQUATRACK.git
cd AQUATRACK
cp .env.example .env
# Edit .env with your preferred secrets / admin credentials
docker compose up --build
```

- App runs at: `http://localhost:3000`
- API runs at: `http://localhost:4000`

## Screenshots

*(Add screenshots after launching the Docker stack and verifying in browser.)*

## Performance

| Metric | Measured Result |
|---|---|
| QR code generation (20 codes sequentially) | `122.39 ms` (`npm run bench:qr`) |
| PDF invoice generation (1 A4 invoice) | `15.81 ms` (`npm run bench:pdf`) |
| Admin map load (10 active orders) | Pending live Docker + browser check |

See [PERFORMANCE.md](PERFORMANCE.md) for benchmark methodology.

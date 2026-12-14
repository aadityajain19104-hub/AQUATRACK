# AquaTrack

> Guided water camper delivery and tracking web app — structured chat order flow, real-time admin map, QR-based asset tracking, security deposit ledger, and automated PDF invoices.

## Overview

AquaTrack replaces phone-call-based water camper ordering with a structured two-role (`USER` and `ADMIN`) full-stack web application. Customers sign up, pay a refundable security deposit, and place orders through a guided chat interface with three location modes (`Last Used`, `Pick on Map`, `Enter Manually`). The admin monitors live order pins on a Leaflet map, updates order status in real time over Socket.io, tracks every camper by unique QR code and assignment history, records deposit deductions atomically, and delivers automated PDF invoices into the customer's chat.

## Tech Stack

| Tool | Role | Why |
|---|---|---|
| React (Vite) | Frontend UI | Component-based SPA with fast HMR and in-memory JWT context |
| Node.js + Express | Backend API | Lightweight REST routing and role/deposit middleware pipeline |
| PostgreSQL | Database | ACID transactions and foreign-key integrity across users, campers, and ledgers |
| Prisma ORM | DB access layer | Declarative schema, migrations, and `$transaction` support |
| Socket.io | Real-time events | Room-targeted (`admin` and `user:<id>`) live order, chat, and arrival alerts |
| Leaflet.js | Maps | Open-source mapping with OpenStreetMap tiles and zero billing/API key setup |
| JWT + bcryptjs | Auth | Stateless token verification with in-memory + `httpOnly` cookie refresh security |
| qrcode (npm) | QR generation | Local PNG generation encoding camper UUIDs (`122.39 ms` for 20 codes) |
| PDFKit | Invoice generation | Programmatic A4 PDF invoices on order delivery (`15.81 ms` each) |
| Docker + Compose | Containerisation | Single-command PostgreSQL, backend, and Nginx-served frontend orchestration |
| Jest + Supertest | Backend testing | HTTP route, middleware, and transaction verification |

## Architecture

```text
React SPA (Nginx :3000) ──HTTP/WS──▶ Express + Socket.io (:4000) ──Prisma──▶ PostgreSQL (:5432)
                                              │
                                              └──▶ /app/uploads (QR PNGs + PDF Invoices)
```

## Quick Start (Docker)

```bash
git clone https://github.com/aadityajain19104-hub/AQUATRACK.git
cd AQUATRACK
cp .env.example .env
# Edit .env with your secrets / admin credentials
docker compose up --build
```

- App runs at: `http://localhost:3000`
- API runs at: `http://localhost:4000`

## Documentation

- [Detailed README](docs/README.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Architecture Decision Records](docs/DECISIONS.md)
- [AI Build Log](docs/AI_BUILD_LOG.md)
- [Changelog](docs/CHANGELOG.md)
- [Runbook](docs/RUNBOOK.md)
- [Testing](docs/TESTING.md)
- [Performance](docs/PERFORMANCE.md)
- [Contributing](docs/CONTRIBUTING.md)

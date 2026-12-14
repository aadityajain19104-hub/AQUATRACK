# Architecture

## System Overview

AquaTrack is a full-stack water camper delivery and tracking web application with two roles:
- **USER (Customer):** Registers, pays a one-time refundable security deposit, places orders via a guided chat interface with 3 location options, receives real-time status updates and arrival notifications, and downloads PDF invoices.
- **ADMIN (Delivery Operator):** Views all active orders on a live Leaflet map, updates order statuses, notifies customers on arrival, calls customers directly (`tel:`), manages QR-coded camper inventory and assignment history, and records deposit deductions.

## High-Level Data Flow

User taps quick-action (`NEW_CAMPER` / `EXCHANGE` / `REFILL`) -> selects location (`Last Used` / `Pick on Map` / `Manual`) -> `POST /api/orders` -> Prisma stores `Order` + `ChatMessage` rows -> Socket.io emits `order:new` to `admin` room -> Admin map renders pin -> Admin clicks `Confirm` / `En Route` / `Reached` / `Delivered` -> `PATCH /api/orders/:id/status` (or `POST /api/orders/:id/reached`) -> Socket.io emits `order:updated` / `order:reached` / `chat:message` to `user:<id>` -> On `DELIVERED`, PDFKit generates invoice PDF and drops an `INVOICE` message into chat.

## Component Diagram

```mermaid
flowchart LR
  U["User Browser (React + Leaflet + Socket.io)"] -->|"HTTP REST + Cookie/JWT"| API["Express API (:4000)"]
  A["Admin Browser (React + Leaflet + Socket.io)"] -->|"HTTP REST + Cookie/JWT"| API
  U <-->|"WebSocket (user:id room)"| WS["Socket.io Server (:4000)"]
  A <-->|"WebSocket (admin room)"| WS
  API --> PRISMA["Prisma ORM"]
  PRISMA --> PG[("PostgreSQL (:5432)")]
  API --> FS["Uploads Volume (/uploads/qr, /uploads/invoices)"]
```

## Tech Stack Decisions

- **React (Vite) + React Router:** Fast SPA with role-based protected routes.
- **Leaflet.js:** Open-source map without Google Maps billing or API keys.
- **Node.js + Express:** Lightweight REST API and middleware pipeline.
- **PostgreSQL + Prisma ORM:** Relational integrity and atomic `$transaction` support.
- **Socket.io:** Room-targeted real-time order and chat updates.
- **JWT (in-memory + httpOnly cookie) + bcryptjs:** Stateless auth protected against `localStorage` XSS.
- **qrcode + PDFKit:** Automated camper QR stickers and PDF invoices.
- **Docker + Docker Compose + Nginx:** Reproducible multi-container local and production-like setup.

See [DECISIONS.md](DECISIONS.md) for full ADR reasoning.

## Known Trade-offs

- **Local volume storage for QR PNGs and PDF invoices:** Works cleanly for a single-server village-scale service; horizontal scaling would require S3/object storage.
- **Single-instance Socket.io server:** No Redis adapter needed for one backend instance.
- **Simulated security deposit payment:** Intentional portfolio scope decision (`ADR-006`).

## Auth Flow

1. `POST /api/auth/register` or `POST /api/auth/login` validates credentials (`bcryptjs` with 10 salt rounds), signs a JWT containing `{ userId, role }`, sets an `httpOnly` `aquatrack_token` cookie, and returns `{ token, user, helplinePhone }`.
2. React stores `token` only in `AuthContext` state (memory). On page refresh, `GET /api/auth/me` reads the `httpOnly` cookie and restores `user` + a fresh in-memory `token`.
3. Backend middleware checks `authenticate` (`401` if missing/invalid) and `requireAdmin` (`403` if `role !== 'ADMIN'`).

## Deposit Flow

1. Unpaid `USER` accounts are routed to `/deposit` in the UI and blocked with `403` (`DEPOSIT_REQUIRED`) by `requireDepositPaid` middleware on `POST /api/orders`.
2. `POST /api/deposit/pay` atomically marks `depositPaid: true`, sets `depositBalance`, and inserts a `PAY` `DepositTransaction`.
3. `POST /api/deposit/deduct` (admin only) atomically decrements `depositBalance` and inserts a `DEDUCT` `DepositTransaction` with the reason.

## Camper Tracking Flow

1. `POST /api/campers` generates a UUID, saves a QR PNG (`/uploads/qr/<id>.png`) encoding only the UUID, and creates a `Camper` (`AVAILABLE`).
2. `PATCH /api/campers/:id/assign` checks `status === 'AVAILABLE'` (`409` otherwise), sets `ASSIGNED`, and opens a `CamperHistory` row.
3. `PATCH /api/campers/:id/return` sets `AVAILABLE` and closes the open `CamperHistory` row with `returnedAt`.
4. `PATCH /api/campers/:id/damage` marks `DAMAGED`, closes any open history row, and optionally triggers an atomic deposit deduction.

## Real-Time Order Event Flow

1. Authenticated Socket.io clients join `user:<userId>` (and `admin` if `role === 'ADMIN'`).
2. `POST /api/orders` saves the order, saves user's `lastUsedLat`/`lastUsedLng`/`lastUsedLabel`, and emits `order:new` to `admin`.
3. `PATCH /api/orders/:id/status` updates the order and emits `order:updated` to both `user:<userId>` and `admin`.
4. `POST /api/orders/:id/reached` emits `order:reached` to `user:<userId>` to fire a browser Notification.
5. On socket `connect`/`reconnect`, `AdminDashboardPage` re-fetches `GET /api/orders` so dropped connections never leave missed pins.

## Chat Message Lifecycle

1. User confirms a quick-action -> backend creates a `USER`/`ACTION` message + `SYSTEM`/`STATUS` (`REQUESTED`) message.
2. Each admin status change (`CONFIRMED`, `EN_ROUTE`, `REACHED`, `DELIVERED`, `CANCELLED`) appends a templated `SYSTEM`/`STATUS` message via `chat.service.js` and pushes `chat:message` over Socket.io.
3. On `DELIVERED`, `invoice.service.js` writes `invoice-<orderId>.pdf` and appends a `SYSTEM`/`INVOICE` message with `/api/invoices/<orderId>`, which the frontend renders with a one-click PDF download button.

# Architecture Decision Records (ADRs)

Each ADR answers: what situation led to this decision, what was decided, why, what trade-offs were accepted, and what was rejected.

---

## Phase 0 ADRs

### ADR-001: Why PostgreSQL over MongoDB
**Date:** 2026-12-06  
**Status:** Accepted  

**Situation:**  
AquaTrack tracks users, security deposit transactions, water campers, camper assignment histories, orders, and chat messages with strict referential integrity requirements.

**Decision:**  
Use PostgreSQL as the primary relational database.

**Why:**  
Foreign keys, enum statuses, and ACID transactions are essential so deposit deductions and camper assignment histories never go out of sync.

**Trade-offs accepted:**  
Schema changes require migrations rather than ad-hoc document shapes.

**Rejected alternatives:**  
MongoDB (lacks strict DB-enforced relational foreign keys across orders, campers, and deposit ledgers).

---

### ADR-002: Why Prisma over raw SQL or another ORM
**Date:** 2026-12-06  
**Status:** Accepted  

**Situation:**  
We need a clean schema source of truth, reproducible database migrations, and ergonomic multi-table transactions in Node.js.

**Decision:**  
Use Prisma ORM (`prisma` + `@prisma/client`).

**Why:**  
`prisma/schema.prisma` defines models and enums clearly, and `prisma.$transaction` handles atomic deposit deductions and camper assignments cleanly.

**Trade-offs accepted:**  
Requires running `prisma generate` when building images or updating the schema.

**Rejected alternatives:**  
Raw `pg` SQL (verbose boilerplate), Sequelize (heavier configuration and less predictable migration workflow).

---

### ADR-003: Why Leaflet.js over Google Maps
**Date:** 2026-12-06  
**Status:** Accepted  

**Situation:**  
Both the admin delivery dashboard and the user location picker need an interactive map.

**Decision:**  
Use Leaflet.js with OpenStreetMap tiles.

**Why:**  
Zero API keys, no billing account or quota risk for a portfolio project, and straightforward React lifecycle cleanup via `map.remove()`.

**Trade-offs accepted:**  
OpenStreetMap tiles lack built-in Google Places autocomplete; Vite requires explicit marker icon imports so default pins bundle properly.

**Rejected alternatives:**  
Google Maps JavaScript API (requires billing setup and API key restrictions).

---

## Phase 1.1 ADRs

### ADR-004: Why JWT over sessions, and why memory over localStorage
**Date:** 2026-12-08  
**Status:** Accepted  

**Situation:**  
Both REST endpoints and Socket.io connections need stateless authentication, while `localStorage` exposes tokens to XSS scripts.

**Decision:**  
Use signed JWTs stored in React Context state (in-memory), paired with an `httpOnly` `aquatrack_token` cookie for silent session recovery on `GET /api/auth/me`.

**Why:**  
In-memory React state prevents JavaScript XSS from reading the Bearer token from `localStorage`, and the `httpOnly` cookie avoids forcing re-login on every page refresh.

**Trade-offs accepted:**  
Requires `credentials: 'include'` and explicit `CORS_ORIGIN` configuration instead of wildcard CORS.

**Rejected alternatives:**  
Storing JWT in `localStorage` (XSS exposure), server-side Redis sessions (extra infrastructure container not needed at this scale).

---

### ADR-005: How the two-role system (USER/ADMIN) is enforced
**Date:** 2026-12-08  
**Status:** Accepted  

**Situation:**  
Regular customers must never access admin dashboards, camper inventory management, deposit deductions, or other users' orders and chats.

**Decision:**  
Enforce roles at the Express middleware layer (`authenticate` -> `requireAdmin`) and also scope Socket.io rooms (`admin` vs `user:<id>`).

**Why:**  
Frontend route guards improve UX, but backend middleware ensures direct API or socket calls with a `USER` token return `403 Forbidden`.

**Trade-offs accepted:**  
Every admin route must explicitly include `requireAdmin` after `authenticate`.

**Rejected alternatives:**  
UI-only role hiding (insecure against direct HTTP/WebSocket calls).

---

## Phase 1.2 ADRs

### ADR-006: Why no payment gateway (simulated payment)
**Date:** 2026-12-08  
**Status:** Accepted  

**Situation:**  
New customers must pay a one-time refundable security deposit before placing orders, but integrating Razorpay/Stripe adds KYC, webhook secrets, and sandbox friction for reviewers.

**Decision:**  
Simulate payment inside `POST /api/deposit/pay`, immediately recording `depositPaid: true` and creating an initial `PAY` ledger row.

**Why:**  
Demonstrates the business rule, deposit gate (`requireDepositPaid`), and transaction ledger cleanly in a self-contained Docker demo.

**Trade-offs accepted:**  
Does not verify real bank settlement; clearly documented as a demo boundary.

**Rejected alternatives:**  
Live Stripe/Razorpay checkout (requires external merchant credentials to test locally).

---

### ADR-007: Why a separate DepositTransaction table
**Date:** 2026-12-08  
**Status:** Accepted  

**Situation:**  
When the admin deducts for a damaged camper, the user needs to see why their balance changed and when.

**Decision:**  
Store a `DepositTransaction` ledger table (`type`, `amount`, `balanceAfter`, `reason`, `createdAt`) alongside `User.depositBalance`, updated together inside `prisma.$transaction`.

**Why:**  
Turns balance changes into an auditable ledger rather than an unexplained mutable number.

**Trade-offs accepted:**  
Slightly more complex writes (must update both `User` and `DepositTransaction` atomically).

**Rejected alternatives:**  
Single `depositBalance` column with no audit history.

---

## Phase 1.3 ADRs

### ADR-008: What data is encoded in the QR code
**Date:** 2026-12-08  
**Status:** Accepted  

**Situation:**  
Each physical water camper gets a printed QR sticker so the business can identify it reliably.

**Decision:**  
Encode only the camper's UUID string inside the QR code.

**Why:**  
Keeping only the UUID decouples printed stickers from changing domain names, ports, or environment URLs.

**Trade-offs accepted:**  
Scanning with a generic phone camera shows a UUID instead of opening a web link directly; the app handles lookup by ID.

**Rejected alternatives:**  
Full URL (breaks if server host/domain changes).

---

### ADR-009: Filesystem storage for QR images vs base64 in DB
**Date:** 2026-12-08  
**Status:** Accepted  

**Situation:**  
`POST /api/campers` generates a PNG QR code per camper that admins can download.

**Decision:**  
Write QR PNGs to `backend/uploads/qr/<id>.png` (persisted via a Docker volume) and store the path in `Camper.qrCode`.

**Why:**  
Keeps PostgreSQL lean and makes streaming downloads via `fs.createReadStream` fast and simple.

**Trade-offs accepted:**  
Multi-instance horizontal scaling would later require S3/object storage instead of a shared local volume.

**Rejected alternatives:**  
Storing base64 PNG strings inside PostgreSQL rows.

---

## Phase 1.4 ADRs

### ADR-010: REST for order creation combined with Socket.io for updates
**Date:** 2026-12-08  
**Status:** Accepted  

**Situation:**  
Orders need reliable HTTP validation and status codes (e.g., `403` if deposit unpaid), while dashboard pins and chat updates need instant delivery.

**Decision:**  
Use REST (`POST /api/orders`, `PATCH /api/orders/:id/status`) for state mutations and Socket.io (`order:new`, `order:updated`, `order:reached`, `chat:message`) for real-time push, with automatic REST refetch on socket reconnect.

**Why:**  
REST gives clear HTTP status codes, testability with Supertest, and idempotent state recovery; Socket.io eliminates polling for live updates.

**Trade-offs accepted:**  
Clients manage both `fetch` and `socket.io-client` listeners.

**Rejected alternatives:**  
WebSocket-only RPC (harder HTTP error semantics and testing), HTTP polling (wasted requests and latency).

---

## Phase 1.5 ADRs

### ADR-011: Why no third-party push service
**Date:** 2026-12-08  
**Status:** Accepted  

**Situation:**  
The admin needs to notify the customer when the delivery rider arrives at their location.

**Decision:**  
Emit an `order:reached` Socket.io event and trigger the browser's built-in `Notification` API (with an in-app alert banner fallback if permission is denied).

**Why:**  
Zero external keys (no Firebase Cloud Messaging / OneSignal setup) and works directly inside local/Docker browsers.

**Trade-offs accepted:**  
Notifications require an open browser tab rather than background OS-level service-worker push.

**Rejected alternatives:**  
Firebase Cloud Messaging (adds external service account credentials and service worker complexity).

---

### ADR-012: PDF generation approach
**Date:** 2026-12-08  
**Status:** Accepted  

**Situation:**  
Upon `DELIVERED` status, an invoice PDF must appear in chat and remain downloadable later.

**Decision:**  
Generate the invoice file once using PDFKit (`0.15.2`) to `backend/uploads/invoices/invoice-<orderId>.pdf` when the order transitions to `DELIVERED`, and stream it on `GET /api/invoices/:orderId` (with on-demand regeneration fallback if missing).

**Why:**  
Pre-generating on delivery keeps the invoice snapshot consistent and makes repeated downloads fast (`15.81 ms` measured generation time).

**Trade-offs accepted:**  
Consumes a small amount of disk space per delivered order inside the `backend_uploads` volume.

**Rejected alternatives:**  
Puppeteer/headless Chrome HTML-to-PDF (heavy memory footprint for a 16 GB dev machine).

---

## Phase 1.6 ADRs

### ADR-013: Why nginx serves the React build in production
**Date:** 2026-12-08  
**Status:** Accepted  

**Situation:**  
Running the Vite dev server in the production Docker stage wastes memory and lacks proper static caching and SPA fallback rules.

**Decision:**  
Use a multi-stage `frontend/Dockerfile` that builds with `node:lts-alpine` and serves `/app/dist` via `nginx:alpine` with `try_files $uri $uri/ /index.html;`.

**Why:**  
Small container footprint, fast static file serving, and clean client-side routing on browser refresh (`/chat`, `/admin`, `/login`).

**Trade-offs accepted:**  
`VITE_*` environment variables are baked at image build time (`ARG`/`ENV` in `docker-compose.yml`).

**Rejected alternatives:**  
Serving `vite preview` or `vite dev` in production containers.

---

### ADR-014: What is integration-tested vs unit-tested
**Date:** 2026-12-08  
**Status:** Accepted  

**Situation:**  
AquaTrack spans Express middleware, Prisma PostgreSQL transactions, QR/PDF file output, and React/Leaflet/Socket.io UI.

**Decision:**  
Write Supertest integration tests (`tests/integration/*.test.js`) against a dedicated test PostgreSQL database for auth, deposits, campers, and orders, plus standalone Jest unit tests (`tests/unit/*.test.js`) for middleware guards, pricing, chat templates, and PDF generation. Leave React/Socket/Leaflet UI flows to manual two-tab verification.

**Why:**  
API + DB transaction invariants deliver the highest reliability value per test written without brittle Leaflet/WebSocket DOM mocks.

**Trade-offs accepted:**  
Frontend visual regressions are caught via `vite build` + manual verification rather than Jest DOM suites.

**Rejected alternatives:**  
Full browser E2E suite (Playwright/Cypress) in the initial MVP scope.

---

## Phase 2 ADRs

### ADR-015: PWA vs React Native for the mobile conversion
<!-- Fill in when Phase 2 is started -->

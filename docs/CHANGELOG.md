# Changelog

A record of what was completed at the end of each phase.

---

## Phase 1.1 — Auth and Roles
**Completed:** 2026-12-08  

**What works:**  
- Prisma `User` model with `Role` (`USER` / `ADMIN`) and `bcryptjs` (10 rounds)
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `authenticate` and `requireAdmin` middleware + `src/seed.js` admin seeder from `.env`
- React `AuthContext` (in-memory JWT + `httpOnly` cookie refresh), `ProtectedRoute`, top-left hamburger `Navbar` with Helpline link, `ReviewsPage`, `LoginPage` (with `PublicKeyCredential` fingerprint detection fallback), `RegisterPage`, and `ProfilePage`

**Deliberately cut (moved to later):**  
- Full WebAuthn passkey enrollment endpoint (kept browser support check + graceful password fallback)

---

## Phase 1.2 — Security Deposit
**Completed:** 2026-12-08  

**What works:**  
- `depositPaid`, `depositAmount`, `depositBalance` fields on `User` + `DepositTransaction` ledger model
- `POST /api/deposit/pay`, `GET /api/deposit/balance`, `POST /api/deposit/deduct` (atomic `prisma.$transaction`)
- `requireDepositPaid` middleware returning `403` (`DEPOSIT_REQUIRED`) on order creation if unpaid
- `DepositPage` onboarding gate and `ProfilePage` deduction ledger table

**Deliberately cut:**  
- Real payment gateway integration (`ADR-006`)

---

## Phase 1.3 — Camper Inventory and QR Tracking
**Completed:** 2026-12-08  

**What works:**  
- `Camper` and `CamperHistory` Prisma models
- `POST /api/campers` (UUID + QR PNG via `qrcode`), `GET /api/campers`, `GET /api/campers/:id`, `GET /api/campers/:id/qr`
- `PATCH /api/campers/:id/assign` (`409` double-assign guard), `return` (closes `CamperHistory`), `damage` (triggers atomic deposit deduction)
- `AdminCampersPage` with add camper, QR download, assign/return/damage actions, and direct deposit deduction form
- QR generation benchmark (`122.39 ms` for 20 codes)

**Deliberately cut:**  
- Camera-based QR scanner UI (UUID lookup & assignment handled from dashboard)

---

## Phase 1.4 — Admin Dashboard and Live Map
**Completed:** 2026-12-08  

**What works:**  
- `Order` model (`NEW_CAMPER`, `EXCHANGE`, `REFILL`; `REQUESTED` -> `CONFIRMED` -> `EN_ROUTE` -> `DELIVERED` / `CANCELLED`)
- `POST /api/orders`, `GET /api/orders`, `GET /api/orders/mine`, `PATCH /api/orders/:id/status`
- Socket.io JWT authentication and `admin` / `user:<id>` rooms (`order:new`, `order:updated`)
- `AdminDashboardPage` with Leaflet map, marker popups, status action buttons, and reconnect refetch
- Three location options in user order modal (`Last Used`, `Pick on Map`, `Enter Manually`) + `lastUsed*` persistence

**Deliberately cut:**  
- Marker clustering (not needed at village order volume)

---

## Phase 1.5 — Guided Chat and Invoice
**Completed:** 2026-12-08  

**What works:**  
- `ChatMessage` model and `chat.service.js` automated message templates
- `invoice.service.js` using PDFKit (`0.15.2`) generating invoices on `DELIVERED`
- `GET /api/chat/:userId`, `GET /api/invoices/:orderId`, `POST /api/orders/:id/reached`
- `ChatPage` with translucent Leaflet background, frosted scrim, distinct bubble styles, quick-action buttons, confirmation modal, one-click PDF download, Browser Notifications API on `order:reached`, and `Call user` `tel:` link on admin dashboard
- PDF generation benchmark (`15.81 ms` per invoice)

**Deliberately cut:**  
- Third-party push service (`ADR-011`)

---

## Phase 1.6 — Docker Pipeline, Testing, and Documentation
**Completed:** 2026-12-08 *(local unit tests, Vite build, and benchmarks verified; Docker Compose runtime pending Docker Desktop installation)*  

**What works:**  
- Multi-stage `frontend/Dockerfile` (`nginx:alpine` + `nginx.conf` SPA routing), `backend/Dockerfile` + `docker-entrypoint.sh`, and `docker-compose.yml` (with isolated `test` profile)
- Jest + Supertest unit tests (`8/8` passing locally) and PostgreSQL integration test suite (`tests/integration/*.test.js`)
- All 9 documentation files in `docs/` populated

**Deliberately cut:**  
- Frontend React Testing Library component suite (`TESTING.md`)
- Live `docker compose up --build` and PostgreSQL integration test execution (blocked until Docker Desktop is installed on the host machine)

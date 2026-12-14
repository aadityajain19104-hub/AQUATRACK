# Performance

Measurements taken during development on Windows (Node.js v26.14.0).

---

## Phase 1.3 — QR Code Generation

**Measurement:** Time to generate 20 QR codes in sequence  
**Date:** 2026-12-08  
**Result:** `122.39 ms` (`~6.12 ms` per QR PNG)  
**Method:** `performance.now()` / `console.time` in `backend/src/utils/benchQr.js` (`npm run bench:qr`)  
**Notes:** Encodes 36-char UUID v4 strings at 300px PNG width via `qrcode.toFile`.

---

## Phase 1.4 — Admin Map Load

**Measurement:** Time for admin map to load and render with 10 active orders  
**Date:** Pending live Docker + browser verification  
**Result:** TBD (requires running PostgreSQL + Docker stack in browser DevTools)  
**Method:** Browser DevTools Network tab, DOMContentLoaded + render  
**Notes:** Frontend production bundle builds cleanly (`416.44 kB` JS / `23.39 kB` CSS in `1.05 s`).

---

## Phase 1.5 — PDF Invoice Generation

**Measurement:** Time to generate a typical invoice PDF  
**Date:** 2026-12-08  
**Result:** `15.81 ms`  
**Method:** `performance.now()` / `console.time` in `backend/src/utils/benchPdf.js` (`npm run bench:pdf`)  
**Notes:** Generated via `pdfkit@0.15.2` writing an A4 invoice to disk.

---

## Summary (for README and resume)

| Metric | Value |
|---|---|
| QR code generation (20 codes) | 122.39 ms (measured) |
| Admin map load (10 active orders) | Pending live Docker + browser check |
| PDF invoice generation | 15.81 ms (measured) |
| Order placed to admin map pin (Socket.io round trip) | Pending live Docker + 2-tab check |

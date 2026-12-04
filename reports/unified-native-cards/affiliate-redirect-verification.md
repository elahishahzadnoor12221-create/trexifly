# Affiliate redirect and deployment verification

Date: 2026-12-05
Branch: unified-native-cards
TRS configured in code: 601763
Marker: 806576
Endpoint: POST https://api.travelpayouts.com/links/v1/create

## Partner status

| Partner | Current routing | Fallback behavior | Live API status |
|---|---|---|---|
| Flights | https://flights.trexifly.com | Existing verified White Label handoff | Verified by existing project evidence |
| QEEQ | `qeeq.tpx.lv/n9oGqafJ` | API failure redirects to QEEQ tracked fallback | Previously live API PASS; now first/default Cars partner |
| AutoEurope | `autoeurope.tpx.lv/1NuZscel` | API failure redirects to AutoEurope tracked fallback | Previously live API FAIL: TRS not subscribed for brand; fallback verified by local handler test |
| Trip.com | Existing `trip.com/t/SsY6ZaegIX2` | Dynamic hotel API failure redirects to static Trip.com affiliate fallback | Previously live API FAIL: TRS not subscribed for brand; Trip.com project review remains external |
| Kiwitaxi | `kiwitaxi.tpx.lv/wN8KUFkg` | API failure redirects to Kiwitaxi tracked fallback | Previously live API PASS |
| GetTransfer | `gettransfer.tpx.lv/yYXGNhMm` | API failure redirects to GetTransfer tracked fallback | Previously live API PASS |
| Tiqets | `tiqets.tpx.lv/sSYehXWU` | API failure redirects to Tiqets tracked fallback | Previously live API PASS |

The previous direct live Link Generator API run returned successful individual records for QEEQ, Kiwitaxi, GetTransfer and Tiqets. Trip.com and AutoEurope returned `trs is not subscribed for brand`. This deployment does not claim those two brands have been newly approved by Travelpayouts.

## Code changes

- QEEQ is ordered before AutoEurope in both the frontend Cars partner list (`src/lib/affiliates.ts`) and backend provider configuration (`api/affiliates/link.ts`).
- `buildSearchDestination` is exported for direct testing.
- The redirect handler validates the configured fallback before responding. Travelpayouts request failures, rejected per-link results, malformed responses and network exceptions resolve to the verified fallback instead of surfacing an upstream API error to the visitor.
- Trip.com keeps the existing static affiliate fallback; the Stay search redirect remains available while the Travelpayouts project review is pending.

## Fallback test evidence

Command: `node --experimental-strip-types scripts/verify-affiliate-fallbacks.mjs`

Method: direct invocation of the real `api/affiliates/link.ts` handler with a simulated upstream network exception. No real API token was used and no Travelpayouts request was sent.

| Partner | Handler response | Redirect host | Result |
|---|---:|---|---|
| Trip.com | 302 | www.trip.com | PASS |
| QEEQ | 302 | qeeq.tpx.lv | PASS |
| AutoEurope | 302 | autoeurope.tpx.lv | PASS |
| Kiwitaxi | 302 | kiwitaxi.tpx.lv | PASS |
| GetTransfer | 302 | gettransfer.tpx.lv | PASS |
| Tiqets | 302 | tiqets.tpx.lv | PASS |

## Build and UI verification

- `npm run typecheck`: PASS (exit 0).
- `npm run build`: PASS (exit 0).
- Build warnings: one existing CSS selector parse warning under `#smart-travel-alerts`; client JS bundle is 674.13 kB and exceeds the 500 kB advisory threshold. These did not fail the build.
- Playwright preview verification: 5 routes x 2 viewports (desktop 1440x1000 and mobile 390x844); all 10 navigations HTTP 200, expected content present, no page errors, no horizontal overflow.
- Routes: flights LHE-LHR, Cars Dubai, transfers DXB-Deira, activities Dubai, stays Dubai.
- Calendar overlap check: false on both desktop and mobile.
- Vehicle and transfer images loaded in both viewports. Three external activity images did not load during the desktop run but loaded on mobile; treat this as a desktop external-image availability warning, not a booking-flow failure.
- Screenshots and `verification.json`: `reports/unified-native-cards/`.

## Security and deployment

- No credential file was present at `E:\trexifly-deploy\.env.txt` during this work; no secrets were loaded, displayed or stored.
- No live API request was sent during this update.
- No commit, push or production deployment has yet been performed.
- Pre-change backup: `reports/predeploy-backup-20261205-015705/`.

Deployment gate: source and local verification are ready. The external Travelpayouts subscription status for Trip.com and AutoEurope remains unresolved, but their visitor redirects have tested fallbacks. Production deployment is a separate final step.

# Trexifly Airport Display Policy — Local Implementation

Date: 2026-12-06
Project: `E:\trexifly-hobby-fix`
Scope: local-only implementation for the 15 same-location source country/territory conflicts found in the airport directory review.

## Changes made

- Added `AIRPORT_DISPLAY_REGION_OVERRIDES` and `getAirportDisplayRegion()` in `src/lib/data.ts`.
- Updated flight autocomplete labels in `src/components/SearchWidget.tsx` to use the display helper.
- Preserved the underlying airport `countryCode` and `country` fields. No provider booking codes or airport records were rewritten.
- Added `scripts/verify-airport-display-policy.mjs` and the npm script `verify:airport-display-policy`.
- Added neutral/geographical display labels for exactly 15 reviewed candidates: LYR, EUX, KHC, ECN, VIL, SIP, SBH, SUI, BSL, MDV, MHQ, AUT, UKS, ACI, SMW.
- The MDV label explicitly says its country assignment is unverified. BSL is labelled as a cross-border airport. Political/territorial cases use geographical labels rather than asserting sovereignty.
- The 23 distant code collisions were not overridden or merged.

## Backup

`data.ts.bak`, `SearchWidget.tsx.bak`, `package.json.bak`, and the unchanged airport directory snapshot are stored in this folder.

## Verification evidence

- `npm run verify:airport-display-policy` — PASS (15 overrides; mapped airport codes unique; original source country metadata retained; 23 distant collisions excluded).
- `npm run verify:airport-directory` — PASS (9,670 records; 4,358 flightable; 5,312 non-flightable; 253 country/territory mappings; unique codes).
- `npm run typecheck` — PASS.
- `npm run build` — PASS.
- Playwright flight E2E — PASS, 6/6 (`phase2-flights.spec.ts`, `flight-calendar.spec.ts`).
- `git diff --check` — PASS.
- Tracked files changed: `package.json`, `src/components/SearchWidget.tsx`, `src/lib/data.ts`.
- Airport JSON, `src/pages/Results.tsx`, protected files, environment files, MAYA/JARVIS, and production assets were not changed.

## Known warnings

Build still reports the existing Tailwind CSS selector warning involving `#smart-travel-alerts` and the existing >500 kB client bundle warning. Neither caused build failure.

## Deployment status

Local implementation and tests complete. No commit, push, or deployment performed. The 9,670-record directory remains a public-source merged dataset, not a claim of complete official IATA master coverage. Full official IATA master verification remains a licensed-data limitation; no purchase was made.

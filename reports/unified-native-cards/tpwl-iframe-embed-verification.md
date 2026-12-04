# Trexifly White Label iframe verification

Date: 2026-12-05
Branch: `feature/embed-tpwl-24990`
Local preview: `http://127.0.0.1:4178`
Target route: `/results?type=flights`
Embedded page: `https://flights.trexifly.com/`

## Implementation

- Replaced the Travelpayouts Widget 24990 script component with a borderless, full-width iframe loading the existing Trexifly White Label page.
- Iframe URL is constructed as `https://flights.trexifly.com/?flightSearch=` plus `encodeURIComponent(flightSearchCode)`.
- Verified the generated route code carries LHE → DXB, 25 Dec 2026 → 1 Jan 2027, 2 adults, Economy: `LHE2512DXB01012`.
- Added responsive baseline heights (1400 px desktop, 1500 px tablet, 1650 px mobile), viewport resize handling, and optional trusted-origin `postMessage` height updates. The embedded page does not currently expose a documented resize event, so true content-height synchronization is not confirmed.
- Added the subtle fallback link with exact label `Open full-screen flight search ↗`.
- Existing app header/footer remain outside the iframe. Non-flight result views do not render this component and were not changed in this task.

## Build checks

- `npm run typecheck`: PASS.
- `npm run build`: PASS.
- `git diff --check`: PASS.
- Existing non-blocking build warnings remain: CSS selector warning for `#smart-travel-alerts p:not(.text-\\[\\#FF5500\\])` and client JS bundle approximately 662.67 kB (500 kB advisory threshold).

## Playwright live verification

Local preview route:
`http://127.0.0.1:4178/results?type=flights&from=Lahore&to=Dubai&out=2026-12-25&back=2027-01-01&adults=2&pax=Economy&flightSearch=LHE2512DXB01012`

- Trexifly app route rendered with header, footer and trip summary.
- Iframe loaded successfully from `https://flights.trexifly.com/?flightSearch=LHE2512DXB01012`.
- The embedded page prefilled Lahore (LHE) → Dubai (DXB), 25 Dec 2026 → 1 Jan 2027, 2 passengers, Economy.
- The page did **not** render airline result cards in this browser run. Its search-start request returned HTTP 403, response text observed as `access denied` in the earlier direct-page test.
- Network response: `POST https://tickets-api.apistp.com/search/wl/start` → **HTTP 403**.
- Response request ID: `9d82b7ebdbab543991af7e11f782ec45`.
- White Label page content requests returned HTTP 200; a separate `tpembars.com/entrypoint_config` request was blocked by browser CORS and the widget logged `config is not valid`. These observations do not establish the root cause.
- No `FlyJinnah` or `Airblue` ticket cards were present in the captured iframe body. Filters/Select-ticket controls were not verified as live results.

Screenshots:
- `reports/unified-native-cards/tpwl-iframe-live-preview-desktop.png`
- `reports/unified-native-cards/tpwl-iframe-live-preview-mobile.png`
- `reports/unified-native-cards/tpwl-iframe-diagnostic.png`
- `reports/unified-native-cards/tpwl-white-label-direct.png`

## Production-origin iframe diagnostic

A Playwright diagnostic opened the actual production route `https://trexifly.com/results?...` and injected an iframe into the page's main content only for this browser test. The live production app was not edited or deployed. The iframe was allowed to load from `flights.trexifly.com`, while Trexifly's live production header and footer remained visible.

- Iframe navigation: HTTP 200 and frame loaded.
- Embedded page's search-start request: HTTP 403.
- No FlyJinnah or Airblue result cards were present.
- Screenshot: `reports/unified-native-cards/tpwl-iframe-production-origin-diagnostic.png`.
- The page's content requests included both `trs=601763` and `shmarker=806576`; this is an observed configuration detail to reconcile, not a proven cause of the 403.

## Conclusion / blocker

The iframe integration itself works in the local preview and can load on the actual `trexifly.com` origin. The search details prefill correctly. However, the requested acceptance criterion — live airline cards rendered in-page with zero HTTP 403 — **FAILED** in this test environment. Direct navigation and iframe navigation to `flights.trexifly.com` both reproduced the same search API 403, so the iframe does not bypass that upstream response in this browser run. The user's report that the standalone page works should be reconciled against the captured request ID, `trs` / `shmarker` values and current Travelpayouts configuration before claiming success.

## Deployment gate

- No commit created.
- No push or merge performed.
- No deployment performed.
- Production Trexifly remains unchanged.
- Stop pending a successful live ticket test and the user's exact `Approved for Deployment` instruction.

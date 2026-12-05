# Trexifly final Skyscanner-style polish — verification

**Date:** 2026-12-05
**Branch:** feature/final-skyscanner-polish
**Base:** main at 23fa1b8
**Backup branch:** backup/pre-final-skyscanner-20261205-091738
**Deployment:** Not committed, not pushed, not merged, not deployed.

## Done

- Removed the homepage 3D globe components (Globe.tsx and WorldGlobe.tsx), their unused styles, and unused globe-only dependencies/types (d3-geo, topojson-client, world-atlas and related @types packages).
- Replaced the homepage with a single clean category search experience; removed the duplicate category pills.
- Unified desktop/mobile navigation order: Stays → Flights → Airport Transfers → Umrah & Hajj → Northern Areas Tours, with My Trips at the far right on mobile. Car Rental and Activities are absent from navigation.
- Stays: six destination photo cards; Flights: six Lahore route cards that launch a live flight search; Airport Transfers: three vehicle cards.
- Umrah and Northern Areas routes retain their three package cards, green WhatsApp CTAs, and three trust badges.
- Flights: Round-trip, One-way and Multi-city controls. One-way hides the return date and creates a no-return flightSearch code. Multi-city supports 2–4 legs, adding/removing legs, and preserves every leg in flightSegments on /results.
- Flight results: removed the bulky trip summary; retained the slim Back to Search / Save Itinerary bar; applied a 420px iframe top crop.
- White Label iframe URL and affiliate identifiers remain unchanged. Travelpayouts Marker 806576 and TRS 601763 were preserved. Kiwitaxi/GetTransfer/Trip.com/Tiqets fallbacks, floating WhatsApp control, and dedicated Umrah/tour routes were not changed.

## Verification

- git diff --check: PASS
- npm run typecheck: PASS (re-run after dependency cleanup)
- npm run build: PASS (re-run after dependency cleanup)
- Playwright: 38 checks passed, 0 failed (re-run after final cleanup).
- Desktop and mobile screenshots captured for all five categories, plus desktop/mobile live-results, multi-city-result, and mobile navigation scroll-end evidence.
- Mobile page-level horizontal overflow checks: PASS. The mobile category bar scrolls horizontally; the scroll-end check confirms Northern Areas Tours and My Trips are reachable at the far right.
- Client bundle: 552.71 KB (160.02 KB gzip), down from the pre-polish build of 665.09 KB (201.17 KB gzip). Globe components and globe-only packages/types are removed.
- Existing non-blocking build warnings remain: one CSS selector warning in Smart Travel Alerts styles and a >500 KB chunk advisory.

## Pending / External limitations

1. Travelpayouts' published flightSearch format documents a single route with an optional return leg, not a multi-city deep-link format. Trexifly preserves all multi-city segments in /results?flightSegments=... and explains the provider limitation rather than sending a misleading first-leg-only flightSearch value. A provider-supported multi-city API/deep-link is needed for automatic multi-city prefill in the iframe.
2. The live White Label iframe loaded, but the verification environment received net::ERR_BLOCKED_BY_ORB / HTTP 403 from the Travelpayouts entrypoint configuration request (tpembars.com/entrypoint_config, TRS 601763). The iframe consequently displayed the provider's temporary connection-error/loading state instead of confirmed airline cards. The iframe URL and affiliate settings were left unchanged; live PIA/Etihad/Emirates card rendering could not be certified in this run.

## Decisions

- Keep multi-city segment data intact; do not fabricate an unsupported Travelpayouts flightSearch format.
- Keep the 420px iframe crop; it removes the oversized top heading and positions the provider results area at the top. Actual airline-card visibility remains dependent on the upstream provider response.

## Next action

Review the screenshots and report. **Stop here** until the exact phrase "Approved for Deployment" is received. No commit, push, merge, or production deployment has been performed.

### Final visual refinement

- Dedicated Umrah and Northern Areas trust badges were corrected to white card surfaces with navy titles and slate details in dark theme; computed browser styles verified on both routes.
- After this refinement, `npm run typecheck` and `npm run build` were run again and passed; the 38-check Playwright verification was also rerun and passed with 0 failures, regenerating all desktop/mobile category screenshots.

## Provider limitation follow-up — 2026-12-05

### Multi-city handoff improvement
- Added one prefilled White Label search link per itinerary leg (2–4 legs) on the Multi-city results page.
- Each link carries that leg's IATA origin/destination, departure date, passenger count, and cabin.
- Example verification: LHE → JED on 2027-01-12 with 2 adults generated `LHE1201JED2`; MED → LHE on 2027-01-19 generated `MED1901LHE2`.
- Browser test: 4/4 checks passed — two leg buttons, both expected prefilled codes, and clear disclosure that the searches are separate rather than one combined fare/ticket/connection.
- Added a desktop screenshot: `multi-city-leg-handoff-desktop.png`.
- This is a usable per-leg fallback. A single combined multi-city fare search still requires Travelpayouts Search API access; no unsupported `flightSearch` format was fabricated.

### White Label / fare API diagnosis
- The prior same-day production-origin browser diagnostic recorded the White Label search-start request `POST https://tickets-api.apistp.com/search/wl/start` returning HTTP 403 (Access denied), request ID `9d82b7ebdbab543991af7e11f782ec45`. The iframe itself navigated successfully; the denial occurs inside the upstream search service, not because the iframe element failed to load.
- A read-only request to the production Trexifly endpoint `/api/flights/search` returned HTTP 502 with upstream HTTP 401 (Unauthorized) from Travelpayouts.
- Repeated the same read-only Aviasales Data API request using the local `E:\\trexifly\\.env` token without printing or storing the token; upstream also returned HTTP 401. Token value was not exposed.
- These are provider authorization/configuration failures. The current code cannot legitimately override them. Travelpayouts must confirm the White Label search entitlement/configuration and issue/confirm a valid Aviasales Data API token. The existing marker 806576 and project/TRS ID 601763 were not changed.
- A unified real-time multi-city search additionally requires separate Search API approval; the standard White Label deep-link format supports one route with optional return only.

### Final state
- Local code change only. No commit, push, merge, Vercel environment change, or deployment.
- Protected affiliate IDs, White Label URL, fallbacks, WhatsApp icon, and dedicated Umrah/Pakistan-tour routes remain unchanged.
- Deployment gate remains closed pending the user's exact approval phrase.

## Self-service flight partner fallback — 2026-12-05

### Implemented
- Added a client-side health probe to the existing `/api/flights/search` endpoint using the user's route, dates, passenger count, cabin and one-way/return selection.
- On non-2xx provider/API responses (including 502), malformed failure payloads, fetch/network errors, or the iframe failing to load within 22 seconds, the page replaces the iframe with a branded fallback card. The API probe aborts after 14 seconds.
- Fallback destination is the documented Aviasales search-results route using the existing `flightSearch` code and Marker 806576, e.g. `https://www.aviasales.com/search/LHE1501DXB20012?marker=806576`. Opens in a new tab. No generic homepage or WhatsApp CTA is used.
- Added a secondary, clean `Compare on Trip.com` CTA linking exactly to `https://www.trip.com/t/SsY6ZaegIX2`, opening in a new tab beside the primary Aviasales action.
- Multi-city per-leg buttons now use the same direct Aviasales search-results format with Marker 806576 and each leg's own prefilled route code.
- Hid the global floating and footer WhatsApp links on the Flights tab, flight landing routes and `/results`; Umrah and Northern Areas package WhatsApp buttons remain unchanged.
- Existing White Label iframe URL, API handler, marker, TRS configuration and partner integrations remain unchanged. Confirmed the original `E:\\trexifly\\.env` still contains TRAVELPAYOUTS_TRS/Project ID 601763; it was read-only and not modified.

### Verification
- `npm run typecheck`: PASS.
- `npm run build`: PASS.
- `git diff --check`: PASS.
- Playwright fallback verification: 16/16 checks PASS — branded card, primary Aviasales button and marker, exact Trip.com secondary CTA URL/new-tab behavior, iframe hidden on HTTP 502, no raw provider error, preserved search parameters, no WhatsApp on Flights tab, flight landing pages or `/results`, and WhatsApp retained on both package routes.
- A 14-second API fetch abort and 22-second iframe load watchdog are implemented as fallback triggers; the browser test suite explicitly verifies the HTTP 502 path.
- Updated screenshots: `flight-partner-fallback-desktop.png` and `flight-partner-fallback-mobile.png`.
- Multi-city per-leg browser test: 4/4 checks PASS with Aviasales partner URLs and marker.
- Existing non-blocking build warnings remain: Smart Travel Alerts CSS selector warning and >500 KB client chunk advisory.

### Important attribution note
- The fallback URL includes Marker 806576 as requested. Travelpayouts' current help guidance says a destination deep link should be generated through its link-creation flow to attach the partner ID; the direct marker URL is the immediate resilience handoff, but final click attribution should still be confirmed in the Travelpayouts account/link tools. No API token or affiliate credentials were exposed.

### Deployment state
- Commit `587927a` was fast-forward merged to `main` and pushed to `origin/main`.
- Vercel Production deployment reported `Ready` for `trexifly-upload-1`.
- Re-ran the 16-check Playwright fallback suite against `https://trexifly.com` with a simulated API HTTP 502: all 16/16 checks passed, including the exact Trip.com URL, Aviasales marker, and WhatsApp-hidden checks on Flights and `/results`.
- Production URL: `https://trexifly.com`.

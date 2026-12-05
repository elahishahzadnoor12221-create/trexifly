# Trexifly live flight cards — verification (2026-12-05)

## Implemented locally (not deployed)
- `/api/flights/search` continues to use the official Aviasales Data API v3 endpoint `https://api.travelpayouts.com/aviasales/v3/prices_for_dates`.
- Requests use `X-Access-Token`; on upstream 401/403 only, retry with the officially supported `token` query parameter. The same dual-auth behavior applies to the month fallback request.
- Removed fallback to the legacy `/v1/prices/cheap` endpoint so the handler stays on the requested v3 Data API.
- Maps airline IATA code, flight number, departure/estimated arrival, stops, duration, price/currency, and the provider `link` into result fields.
- Aviasales links preserve the original provider path and add Marker 806576. A corresponding `https://flights.trexifly.com` path and Trip.com comparison link are exposed on each card.
- `/results` renders native flight result cards when offers are returned. Airline display names include PIA, Airblue, Emirates, Etihad, Saudia, Qatar Airways and additional carriers.
- No-data fallback now says no cached fares were found for the exact dates; it no longer claims live fares are temporarily unavailable.
- WhatsApp remains absent from the Flights/results view.

## Verification
- `npm run typecheck`: PASS.
- `npm run build`: PASS. Existing non-blocking CSS selector and large-chunk warnings remain.
- API mapper fixture: 12/12 checks PASS (airline code, flight number, price, stops, duration, original provider path, Marker 806576, and Aviasales/Trexifly deep-link host/path/query preservation).
- UI fixture Playwright: 10/10 checks PASS (two mock fare cards, PIA/Emirates names, flight number, price, Aviasales/Trexifly/Trip.com links, no WhatsApp).
- Screenshot: `reports/live-flight-cards-ui-fixture-desktop.png`. IMPORTANT: this screenshot uses mocked fixture data for UI verification; it is not proof of live Travelpayouts fares.
- Local real-token smoke test against LHE-DXB returned upstream HTTP 401 after both supported authentication methods. Token was present, 32 characters, no whitespace and not a placeholder; token value was never printed.
- Production `/api/flights/search` was tested read-only and returned HTTP 502 with `upstreamStatus: 401` on the currently deployed header-auth implementation.
- Vercel CLI does not permit pulling the production secret value; the temporary env-pull file was deleted. Therefore the query-parameter fallback has not yet been tested with the Vercel production credential.
- Original local `.env` Project/TRS identifier 601763 was verified and left unchanged; Marker 806576 remains unchanged.

## Blocker / next action
The local `.env` token was rejected through both official authentication methods. The production route currently returns an upstream 401 using header authentication; its Vercel secret could not be pulled to test the query fallback independently. A genuine live-card screenshot cannot truthfully be produced until the correct Aviasales Data API token is confirmed in Travelpayouts Profile > API token and Aviasales program access is active. After updating the local token, rerun the real-token smoke test and capture the genuine `/results` screenshot.

## Deployment state
- Changes are local and uncommitted on `main`.
- No push, merge, or deployment was performed. Wait for user approval after genuine live-data verification.

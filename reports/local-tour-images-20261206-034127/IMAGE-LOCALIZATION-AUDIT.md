# Local Tour Image Reliability Audit — 2026-12-06

- All Pakistan Tours destination-strip and gallery photos are served from `/images/tours/`.
- All Umrah/Hajj package photos are also served locally from `/images/tours/`.
- Pakistan Tours desktop preview: HTTP 200; 12/12 images loaded; 0 broken; 0 fallback; 0 external image URLs. These are 3 destination-strip images plus 9 package-gallery images.
- Umrah desktop preview: HTTP 200; 12/12 images loaded; 0 broken; 0 fallback; 0 external image URLs.
- All local JPEGs were downloaded from individual Unsplash photo pages under the Unsplash License and optimized via `fm=jpg`, `w=1600`, `q=82`.
- Photographer/source and licence links are listed in the global footer's Image credits & licences disclosure.
- `npm run typecheck`: PASS. `npm run build`: PASS. `git diff --check`: PASS.
- Playwright: 5/5 focused Umrah/Pakistan page regression tests PASS.
- Desktop screenshots: `screenshots/pakistan-tours-desktop.png`, `screenshots/umrah-desktop.png`.

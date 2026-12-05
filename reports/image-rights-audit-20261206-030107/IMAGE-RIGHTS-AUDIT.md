# Trexifly Phase 1 + Phase 2 Image Rights & Attribution Audit

Date: 2026-12-06
Scope: Destination imagery added/used in Phase 1 and Phase 2, including Umrah/Hajj, Northern Areas, homepage destination cards, stay-category cards and activity imagery. Vehicle fleet images were not part of this destination-photo audit.

## Changes made

- Replaced the unverified Tilda-hosted Masjid al-Haram image with a Wikimedia Commons file carrying a verified CC BY 2.0 licence.
- Replaced the direct Saudi Press Agency CDN Clock Tower image with a verified Wikimedia Commons CC0 1.0 image. The previous direct CDN URL was not the Saudi Photos Hub licence endpoint, so the Hub's CC BY-SA terms could not safely be assumed to cover it.
- Replaced the Traveler.es Attabad Lake image with a verified Wikimedia Commons CC BY-SA 4.0 image.
- Added a collapsible **Image credits & licences** section to the global footer. It identifies each Commons author/source and links to the file page and applicable licence. It also identifies Unsplash as the source for the remaining destination, accommodation-category and activity images.
- Kept the existing page layouts, gallery controls, package cards and seven stay categories unchanged.

## Verified Commons assets retained/added

| Use | Author | Licence | File page |
|---|---|---|---|
| Kaaba / Masjid al-Haram | Shahin Olakara | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Kaaba,_Masjid_Al_Haram,_Mecca.jpg |
| Makkah Clock Tower | Shahidkarhi | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Makkah_Clock_tower.jpg |
| Attabad Lake | Faiz.ali.6215 | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Attabad-Lake,_Pakistan.jpg |
| Deosai — The Land of Giants | Qammer Wazir | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:The_Land_of_Giants,_Deosai.jpg |
| Shangrila / Lower Kachura Lake | Zaeem Siddiq | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Shangrila_Resorts.jpg |
| Swat Valley / Swat River | Designer429 | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:River_Swat_-_Swat_Valley_Pakistan.jpg |

All CC BY / CC BY-SA credits link to the exact licence. Images are displayed from their source files without creating modified image files. The CC0 item is credited voluntarily.

## Unsplash assets

Homepage destination photos, the Masjid an-Nabawi and Hunza photos, the seven Stays category photos and activity imagery continue to use `images.unsplash.com` source URLs. The Unsplash License permits commercial use without mandatory attribution, subject to its restrictions. The footer links to the official Unsplash License. These images are used as illustrative travel-site photography, not compiled into an image-library or stock-photo service.

Official licence reference: https://unsplash.com/license

## Removed unverified direct hosts

- `static.tildacdn.net` — replaced; no reusable licence or attribution record could be established for this exact asset.
- `portalcdn.spa.gov.sa` — replaced; the Saudi Photos Hub CC BY-SA terms apply to content on `cc.spa.gov.sa`, and could not be assumed to cover this separate legacy CDN URL.
- `media.traveler.es` — replaced; no commercial reuse licence was verified for this exact image.

## Test evidence

- `npm run typecheck`: PASS (exit code 0).
- `npm run build`: PASS (exit code 0). Existing non-fatal CSS selector warning and >500 kB bundle warning remain.
- `git diff --check`: PASS.
- Focused Playwright suite: **11/11 passed** across Stays, requested UI fixes, and existing shared navigation / transfer / WhatsApp checks.
- Production-build browser image audit across Home, Umrah, Pakistan Tours and Stays: **53/53 images loaded**, zero broken images.
- Footer credits section was present on all four routes and exposed 13 links (six source/file credits plus their licence links and the Unsplash source link).
- Backup copies: `Chrome.tsx.bak` and `PakistanOfferings.tsx.bak` in this audit folder.

## Scope limits

This is a source/licence review of the identified image URLs, not legal advice. Unsplash's own terms note that copyright licensing does not automatically clear every depicted person's publicity/privacy rights, property/access rules, trademarks or other third-party rights. The Commons file pages also note that independent non-copyright restrictions can apply. Any image featuring identifiable people, protected artwork, private interiors or trademarks should receive a separate subject/property-rights review before a campaign specifically relies on it.


## Production release verification

- Commit `bad3462` pushed to `origin/main`.
- Vercel production deployment: **Ready**, aliased to `https://trexifly.com`.
- Deployment inspection: https://vercel.com/shahzad-8732/trexifly-upload-1/GRZKHvxf6W3n2gN8FdubdASGZUAY
- Production smoke routes: Home, Umrah, Pakistan Tours and Stays all returned HTTP 200.
- The Image credits & licences section appeared on all four routes with 13 source/licence links.
- Production image audit: **53/53 images loaded**, zero broken images. Evidence: `production-smoke.json`.
- The credits disclosure was also opened successfully at a 390px mobile viewport during local preview verification.

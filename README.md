# Apex Offshore Drilling — Website

Public repository for the Apex Offshore Drilling company website and interactive rig fleet explorer, shared so collaborators and other agents can work on it.

The site itself does not send email or make external requests. Company, contract, HSE, investor, and careers content is draft/illustrative until replaced with verified source material; see `REVIEW.md`.

## Preview

From this directory, run a local static server:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Then open `http://localhost:8080` in a browser. Refresh the page after edits to see the latest build; stop the server with `Ctrl+C`.

You can also open `index.html` directly. In file-preview mode, the fleet explorer uses an embedded fallback copy of the dataset because browsers block local JSON fetches from `file://` pages. When served over HTTP, it fetches `src/data/rigs.json` directly.

## Project structure

```text
index.html
src/
  app.js
  styles.css
  data/
    rigs.json
assets/
  manifest.json
  images/
    hero-drillship.webp
    rigs/
    services/
    hse-crew.webp
    careers-oim.webp
    operations-map.svg
  docs/
  spec-sheets/
qa/
  desktop.png
  fleet.png
  operations.png
  services.png
  hse.png
  careers.png
  contact.png
  mobile.png
scripts/
  prepare-assets.py
  generate-docs.py
  sync-rigs-fallback.py
  verify-site.py
  browser-check.mjs
REVIEW.md
```

## Implemented

- Utility bar with HSE metric, draft ticker, language selector state, and crew-portal draft modal.
- Sticky glass navigation with dropdowns, mobile menu, and RFQ CTA.
- Hero with generated drillship imagery, dual CTAs, and animated KPI counters.
- Interactive eight-rig fleet explorer wired to `src/data/rigs.json`.
- Type, status, region, and rig/basin search filters with reset and empty state.
- Accessible spec drawer with technical specifications, contract timeline, PDF download, RFQ prefill, overlay close, and Escape-key close.
- Clickable global operations map for Gulf of Mexico, North Sea, West Africa/Ghana, Middle East, and Brazil.
- Five service-line tabs plus subsea ROV and digital-monitoring visual cards.
- HSE metrics, certification badges, sustainability pillars, and report download.
- Investor newsroom filters and downloadable draft investor documents.
- Careers banner, discipline filter, featured roles, and vendor-registration RFQ prefill.
- RFQ form with inquiry-type branching, tender fields, inline validation, error summary, and local success state.
- Footer newsletter validation and legal-content draft modals.
- Local PDF spec sheets for all eight rigs and local draft documents for capabilities, HSE, fleet status, earnings, and ESG.

## Data

`src/data/rigs.json` contains eight rigs:

- 2 Drillships
- 2 Semi-Submersibles
- 2 Jack-Ups
- 2 Onshore Land Rigs
- Active / Contracted, Available, Warm-Stacked, and Under Maintenance statuses
- West Africa, North Sea, Gulf of Mexico, Middle East, and Southeast Asia regions

Each record includes the required identity, location, image, summary, quick specs, technical specs, contract, and spec-sheet fields. Onshore rigs use `maxWaterDepthFt: 0` and display `N/A (Onshore)`.

After editing `src/data/rigs.json`, refresh the file-preview fallback:

```bash
python3 scripts/sync-rigs-fallback.py
```

## Verification

Static verification:

```bash
python3 scripts/verify-site.py
```

Browser interaction and responsive verification:

```bash
node scripts/browser-check.mjs
```

The browser check uses the local Chromium binary, captures desktop/mobile screenshots, exercises filters, drawer, RFQ states, map, tabs, news, jobs, newsletter, modal, and mobile navigation, and asserts that no external network requests or console errors occur.

## Important draft constraints

- This repository is public for collaboration; the website content remains a draft until final company data and legal copy are verified.
- No email, CRM, newsletter provider, SSO, analytics, CDN, webfont, or other external service is connected.
- RFQ, newsletter, and crew-portal submissions validate locally only.
- See `REVIEW.md` for assumptions, missing final content, and blockers before final review.

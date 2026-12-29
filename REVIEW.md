# Private Draft Review — Apex Offshore Drilling

## Status

Built as a private workspace draft. **Not published publicly. No emails sent. No external requests made by the site.**

## Delivered

- Complete responsive one-page enterprise site in `index.html`, `src/styles.css`, and `src/app.js`.
- Eight-rig dataset at `src/data/rigs.json`.
- Fourteen visual slots recorded in `assets/manifest.json`:
  - 1 hero image
  - 8 rig-card images
  - 2 service visuals
  - 1 HSE visual
  - 1 careers visual
  - 1 operations-map visual
- Thirteen local PDF documents:
  - 8 rig spec sheets
  - Capabilities deck
  - Sustainability and safety report
  - Fleet status report
  - Quarterly earnings summary
  - ESG disclosures
- Wired interactions:
  - Fleet type/status/region/search filters, reset, result count, and empty state
  - Spec drawer with technical data, contract timeline, PDF download, RFQ prefill, and Escape close
  - Operations-map region pins and side panel
  - Service tabs
  - News category filters
  - Careers discipline filter
  - RFQ inquiry branching, tender fields, validation, error summary, and success state
  - Newsletter validation
  - Crew-portal and legal draft modals
  - Mobile navigation and dropdowns

## Verification completed

- `python3 scripts/verify-site.py`
  - Eight rigs with complete required schema
  - Two rigs per type
  - All four statuses represented
  - All five filter regions represented
  - Every manifest visual and PDF exists
  - Every local HTML reference resolves
  - Every anchor target exists
  - Every static image has alt text
  - Embedded file-preview dataset matches `src/data/rigs.json`
  - No external URLs in HTML, CSS, or JavaScript
- `node scripts/browser-check.mjs`
  - 30 browser checks passed
  - Desktop and mobile layouts checked for horizontal overflow
  - No broken images
  - Filters, drawer, Escape handling, RFQ invalid/success states, map, service tabs, news, jobs, newsletter, modal, and mobile menu exercised
  - No external network requests
  - No console errors
  - Screenshots saved under `qa/`

## Missing required files

None from the master prompt's required structure or visual-slot list. Every referenced local file exists.

## Assumptions

1. **Company name:** Used **Apex Offshore Drilling** from the master prompt example because no final company name was supplied.
2. **Fleet scale:** Hero KPIs retain the prompt examples of 28 active rigs and 14 countries, while the explorer contains the requested eight-rig featured dataset.
3. **Illustrative operating data:** Rig contracts, day rates, availability, offices, contacts, news, jobs, HSE metrics, ticker, and certifications are realistic draft content, not verified company facts.
4. **Brazil:** Included as an operations-map region from the prompt, but no Brazil rig is in the eight-rig dataset; the panel states that explicitly.
5. **Downloads:** PDF files are real local downloads so there are no dead buttons, but they are generated draft documents rather than final designed collateral.

## Blockers / decisions before final review

1. **Brand approval**
   - Confirm legal company name, logo, ticker, headquarters, regional offices, and contact routing.

2. **Verified company data**
   - Replace illustrative KPIs, HSE metrics, certifications, contracts, day rates, availability, financials, news, and job listings with approved source data.
   - Confirm whether the eight rigs are the full fleet or a featured subset of a 28-rig fleet.

3. **Photographic treatment**
   - All eight rig cards now use distinct generated photorealistic scenes matched to rig type, status, and location.
   - The approved photorealistic pass also replaced the former vector illustrations for subsea ROV / BOP, digital monitoring control room, HSE crew inspection, and careers OIM / helideck.
   - The operations map remains an intentional stylized vector graphic.

4. **Fonts**
   - Space Grotesk, Inter/Plus Jakarta Sans, and JetBrains Mono are named in the CSS font stacks, but no webfonts are loaded because external requests were not approved.
   - Self-host licensed font files or approve a font CDN before final publication.

5. **Form and portal integrations**
   - RFQ, newsletter, and crew-portal flows validate locally only.
   - Before launch, approve and connect:
     - RFQ inbox or CRM endpoint
     - Spam protection and consent/privacy language
     - Newsletter provider
     - Employee/crew SSO
     - Vendor-registration workflow
     - Careers application system

6. **Localization**
   - EN/ES/FR/PT selector state is wired, but translated copy is not included.
   - Final translations and locale routing require approval.

7. **Legal and investor review**
   - Privacy, modern-slavery, anti-bribery, ethics-hotline, earnings, ESG, and press-release content is draft placeholder material.
   - Legal, HSE, investor-relations, and commercial owners must approve final copy and figures.

8. **Publication**
   - No public host, domain, analytics, SEO indexing, or share link has been configured.
   - Publication requires explicit approval after the above items are resolved.

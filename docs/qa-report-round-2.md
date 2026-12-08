# AHABA Awards — round 2 QA

Date: 7 December 2026. This report supersedes the current-state assessment in the first-round report, preserved as `qa-report-round-1.md`.

## Changes reviewed

The user confirmed AHABA Awards and ahabawards.com. The existing ten-page site was redesigned around a typographic poster, layered portraits, vermilion/ink/chalk art direction, interactive experience rows, moving text bands and a new motion system. Header/footer, inner-page typography, gallery presentation, contact styling, favicon, canonical URLs and social metadata now use AHABA. Visitor-facing generation labels and the old identity were removed. Original media provenance remains in the internal asset register.

## Executed checks

| Check | Result | Evidence |
| --- | --- | --- |
| Offline structural audit | PASS | `python tests/check-site.py`: 10 pages, 3,380 checks, 0 failures and 0 warnings. Checks local links/assets, fragments, IDs/ARIA, semantics, metadata, central schemas, approved identity, removed labels, public/private boundary and truthful disconnected form. |
| JavaScript syntax | PASS | `node --check` for motion, navigation, gallery and forms. |
| Motion behaviour smoke test | PASS | Actual motion.js tested with a minimal DOM: control initialisation, labels/pressed state, pause/resume, reduced-motion initial pause, explicit in-page override, suppression of depth under reduced motion, 8px depth cap, reading progress, hidden-tab pause and entrance cancellation. This is source behaviour testing, separate from browser QA. |
| Responsive matrix | PASS | All 10 pages loaded in the in-app browser at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920px: 90 combinations; expected viewport widths, no horizontal overflow and no old-brand/generation labels in rendered text. |
| Visual inspection | PASS | Desktop and mobile hero collage reviewed, including loaded responsive portraits. Experience row image reveal and visible keyboard focus reviewed; awards-page composition inspected at desktop width. Removed cramped spacing between italic and sans hero words and shortened the mobile secondary kicker. At 320px, logo, Menu and the 44px motion control had non-overlapping bounds; the control was moved into the header to avoid covering body copy. |
| Ambient motion | PASS | Browser computed styles showed the hero star running, then paused after the control was activated, then running again on Resume. Button label/pressed state and root pause class matched. Offscreen marquee was observed paused. |
| Visible marquee control | PASS | In-viewport marquee computed as running; activating Pause changed it to paused. |
| Script-blocked fallback | PASS | Separate CSP script-blocked QA server at 320px: native Features opened without overflow; generation/old-brand strip absent; marquee/star paused by default and motion control hidden. |
| Experience reveal and progress | PASS | Keyboard focus revealed the intended row portrait; final opacity 0.4 observed. Reading progress transform advanced from the top to the experiences section. |
| Mobile navigation | PASS | Menu and Features opened; first Escape closed Features; second Escape closed Menu and returned focus to the toggle. |
| Gallery regression | PASS | Hair filter returned 2 items. ArrowRight changed modal position from 1 of 2 to 2 of 2. Tab at Next wrapped to Close. Escape closed the dialog. |
| Enquiry regression | PASS | Context link selected exhibitor enquiry. Empty validation showed 4 errors and focused Full name. Synthetic valid details produced the explicit valid-but-unsent message. No transmission or storage was added. |
| Runtime logs | PASS | Browser log reader returned no warnings/errors in the normal preview. |
| Public label search | PASS | No old brand or AI-generation label found in public HTML, JSON or JS. Descriptive alt text remains. |
| Colour calculations | PASS | Ink/chalk 16.11:1; dark vermilion text/chalk 6.04:1; ink/vermilion 5.60:1; muted/chalk 5.53:1; ink/acid 14.95:1. These token checks do not replace a complete accessibility audit. |

## Review and release boundaries

The confirmed domain is used for canonical/social/sitemap preparation, while noindex/robots protection stays enabled. No live site, hosting, DNS or external account was changed. The domain could not be retrieved through the web tool; no official logo, expanded acronym, current programme, dates or contact details were inferred from it.

The enquiry service and authenticated CMS/admin remain disconnected. Privacy content still needs client/appropriate legal review. Dates, venues, categories and participant information remain unpublished rather than invented. Human UAT, production delivery, cross-browser/physical-device tests, screen-reader assessment and measured Lighthouse scores have not been completed. Actual OS reduced-motion switching was not performed; preference logic and CSS were reviewed and motion source scenarios passed.

The site remains buildless for preview and production. Serve only `public/`; references and internal documents remain outside the deployment package.

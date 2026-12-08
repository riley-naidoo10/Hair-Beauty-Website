# Round 3 current status - 8 December 2026

Current pages use the supplied AHABA logo and 72 client photographs, with unique page compositions, logo intro/replay, page transitions and Web3Forms enquiry submission plus optional image up to 5,000,000 bytes. The user confirmed attachment support. No live service submission/inbox check was performed.

Resolved in this round: overlarge public JPG originals (preserved outside public/); repeated page-opening layouts; outdated editorial imagery; old favicon use; a small angled Showcase filmstrip overflow; long mobile gallery filter labels; portrait cropping refinement. The final 90-page/width layout matrix passed; masonry refinements were checked at mobile and desktop sizes.

The browser file chooser automation stalled before selection. No upload was completed in that browser test, and no defect in the form was established from the automation failure. Twenty-three offline attachment/transport scenarios passed. Human file-selection and live-inbox UAT remain outstanding, along with non-native transition visual tests, full accessibility/performance tests, approved programme/privacy content, CMS/admin and deployment.

See qa-report.md for current evidence. Earlier records below are historical and do not describe the current branding, form or media state.

---

# Round 2 current status — 7 December 2026

AHABA Awards and ahabawards.com are user-confirmed. The old identity, review strip and public generation labels were replaced. The current interface uses the AHABA art direction and motion.js. The current QA report is qa-report.md; first-round results are preserved separately. No observed blocking front-end defect remains in the executed round-2 checks.

Resolved in this round: cramped mixed-font hero word spacing; excessively long mobile kicker; floating mobile motion control crossing body copy (moved to a 44px header control); static-without-JavaScript loops (now paused until controls are ready). Pause/resume, keyboard gallery/nav and truthful enquiry behaviour were retested.

Open production dependencies remain approved programme/contact content, final artwork/wordmark acceptance, secure CMS/admin and enquiry delivery, privacy review, human UAT and authorised deployment. The confirmed domain is prepared in metadata but staging remains non-indexable. No DNS or live website was changed.

---

The following records describe first-round implementation history and do not override current identity or QA.

# Defect and dependency register

## Resolved during implementation

| Item | Resolution | Verification |
| --- | --- | --- |
| Old font-service response supplied static TTF data instead of requested variable WOFF2 | Replaced with actual variable WOFF2 files under new local filenames; included licences | Binary signatures, browser rendering and local reference audit passed |
| Mobile hero text crossed the portrait | Separated mobile portrait and copy, retained desktop editorial composition | Final 390px screenshot and responsive matrix passed |
| Tablet showcase cropped part of the face | Adjusted landscape source object position | Final 768px screenshot inspected |
| Native dialog could let Tab reach browser chrome | Added explicit visible-enabled-button wrapping | Browser Nextâ†’Tabâ†’Close and Closeâ†’Shift+Tabâ†’Next passed |
| Small regular navigation/control text | Increased main navigation, action and field-label sizes; moved mobile breakpoint to 1100px | Responsive matrix and screenshots reviewed |
| Form boundary contrast | Darkened boundary colour to #867C6B | 3.74:1 against ivory |
| CSS select chevron would be blocked by restrictive image CSP | Replaced data URI with a local SVG | Local reference audit passed |
| Central brand replacement omitted metadata/monogram letters | Metadata now derives from brand name, monogram letters from site.json | Regeneration/source audit passed; favicon remains artwork requiring replacement |
| Resizing into mobile could leave focus inside collapsed links | Return focus to visible toggle before hiding mobile navigation | Source review and syntax check passed |

## Open release dependencies

No observed blocking public-front-end defect remains from the executed checks. The following are intentionally unresolved production dependencies, not completed features:

- Approved brand/legal identity, final copy, verified public contacts/social profiles and client-approved imagery.
- Confirmed events, award categories/nominees/winners, educators, sessions and competition rules/entries.
- Secure operational CMS/admin and verified enquiry backend.
- Final privacy/POPIA review, domain/hosting, analytics permissions if wanted, human UAT, training and release authorisation.
- Production social metadata/sitemap and actual hosting security headers.
- Broader browser/device, screen-reader, physical touch, Lighthouse and full accessibility verification.

See qa-report.md for actual pass/blocked/not-run results. No paid services, accounts, payments, uploads or voting were introduced.

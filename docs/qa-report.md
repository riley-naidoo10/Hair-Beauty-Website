# AHABA Awards — round 3 verification

Date: 8 December 2026. Earlier reports remain in `qa-report-round-1.md` and `qa-report-round-2.md` as historical records.

## Result

The complete static website has been rebuilt around the supplied AHABA logo and photographs. All nine core pages plus draft Privacy remain interconnected, with distinct compositions. The Web3Forms integration is configured and tested against mocked responses; no live enquiry or image was sent, and recipient inbox delivery is not claimed.

## Executed checks

| Check | Result | Evidence |
| --- | --- | --- |
| Structural integrity | PASS | `python tests/check-site.py`: all ten pages, local links/assets/srcset, fragments, IDs/ARIA references, one H1, metadata, central schemas, privacy boundary, client identity and Web3Forms markup/CSP. Final count: 6,745 structural checks; zero failures. One intentional warning says that service/inbox delivery remains unverified. |
| Media preparation | PASS | All 72 curated photographs have full and 640px WebP derivatives: 144 image references/dimensions verified and EXIF removed. Full supplied logo preserved at 1600×676 in lossless WebP/PNG. All 75 supplied JPG originals, totalling 1,058,621,266 bytes, preserved outside public/ in assets/client-originals/. Two product-focused alcohol photographs omitted from public curation without deletion. |
| Public media source | PASS | Rendered pages use client-media.json and client photographs. Prior generated image derivatives were moved to assets/generated/round-2-web/ outside the web root. No reference-site photography used. |
| Responsive matrix | PASS | Ten pages at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920px: 90 final combinations with actual viewport width verified, one H1 per page and no horizontal overflow. The Showcase angled filmstrip overflow found during development was clipped intentionally and the final matrix passed. |
| Browser test timing | RESOLVED | Early rapid navigation/viewport measurements lagged native transitions and one navigation command timed out. Those incomplete measurements were discarded. Final checks waited for the native transition to finish and confirmed viewport width after rendering; all 90 final measurements passed. |
| Visual review | PASS | Inspected the real-photo Home composition, About collage, mobile Workshops/contact presentation, Showcase cover, official header logo and logo splash. Final gallery uses masonry columns; mobile 320px showed two columns and desktop 1440px three columns, without overflow. |
| Logo intro | PASS | Explicit Replay brand intro activated the real supplied logo; intro-active and visible splash observed and screenshot inspected. The splash then became hidden, with no scroll lock or trapped focus. Source deadline is 1100ms; repeat first-visit display is limited per tab. |
| Page transitions | PASS — native browser | Clicking Home→About showed the outgoing/incoming page transition and resolved to the correct page with splash/curtain hidden. The fallback path was tested in VM scenarios; it was not visually tested in a non-native browser. |
| Intro/transition logic | PASS | `node tests/check-transitions.cjs`: 17 VM cases covering first visit, blocked/repeat storage, reduced motion, dismissal, native bypass, excluded/modified links, bounded 180ms fallback, animation failure, repeated selection, recovery, bfcache, pause guard and explicit replay. |
| Motion and preference | PASS | Source smoke tests cover pause/resume, reduced motion, pointer cap, reading progress, hidden-tab pause and entrance cancellation, plus two preference scenarios. Browser Pause persisted to another page and disabled Replay; Resume restored motion. No personal details are stored. |
| Mobile navigation | PASS | Menu and Features expanded; first Escape closed Features, second closed Menu and restored focus to its toggle. Official logo and controls fit the narrow header in the responsive checks. |
| Client photo gallery | PASS | Query filter craft showed 7 images. Dialog opened at 1 of 7; ArrowRight showed 2 of 7. Tab from Next wrapped to Close; Escape closed and returned focus to the original thumbnail. Film showed a meaningful zero-image state. All 72 photos are available in the unfiltered collection. |
| Contact browser validation | PASS | Enquiry context preselected exhibitor. Empty submission showed four errors and focused Full name. Endpoint/form attributes and service notice observed. No network request was made by invalid submission. |
| Form transport and attachment logic | PASS — mocked | `node tests/check-form-behaviour.cjs`: 23 offline scenarios, including exact 5,000,000-byte acceptance/5,000,001 rejection; JPEG/PNG/WebP signatures and MIME/extension checks; invalid/unreadable/multiple files; removal; multipart payload with no forced Content-Type; pending locks; duplicate guard; strict HTTP+success response; reset only after success; preserved inputs on rejection; 429/network errors and timeout uncertainty. No HTTP/email performed. |
| Browser attachment picker | BLOCKED — automation | The documented file-chooser test stalled and the browser-control session expired before any file was selected. Tab recovery showed “No image selected.” No browser upload success is claimed. File validation and transport cases passed offline. Physical/browser file selection remains in human UAT. |
| JavaScript | PASS | Syntax checks passed for navigation, motion, transitions, gallery and forms. Normal preview browser logs returned no warnings/errors in the inspected session. |
| Script-blocked fallback | PASS | QA server with CSP script-src none at 320px: Features opened natively without overflow; splash stayed hidden; hero motion stayed paused; motion control hidden. Contact submission stayed disabled until script-based validation is available. |
| Contrast tokens | PASS | Ink/white 18.81:1; dark gold text/white 5.91:1; ink/gold 10.60:1; bright gold/ink 15.58:1; muted/white 5.89:1; input boundary/dark field 4.88:1. Token calculations and keyboard checks are not a complete WCAG audit. |
| Deployment boundary | PASS | Serve/package only public/. Supplied JPG originals, SOW, internal records, tests and authoring scripts are outside the deployment directory. Review ZIP integrity and exclusion checks are run during packaging. |

## Outstanding production verification

- Submit a client-approved test enquiry and image, verify service acceptance and the actual recipient inbox; confirm quota, domain restriction/spam settings, processor terms and retention. The user confirmed that attachments are enabled. The access key is intentionally public according to Web3Forms documentation, not a privileged server credential.
- Complete client/privacy/POPIA review, programme content, dates, categories, contacts and final stakeholder UAT. Photographs do not establish names, historical award outcomes or partnerships; none were inferred.
- Secure CMS/admin, analytics/Search Console and production hosting remain unconnected. No live publication or DNS change occurred. Staging robots/meta/headers remain non-indexable.
- Non-native browser visual transition tests, physical touch/file-picker tests, screen-reader assessment, full accessibility audit and Lighthouse measurements remain not run. No scores or certifications are claimed.

## Sources consulted for integration

- Web3Forms API: https://docs.web3forms.com/getting-started/api-reference
- Attachment/multipart and 5 MB guidance: https://docs.web3forms.com/getting-started/pro-features/file-attachments
- Public access keys and processor FAQ: https://docs.web3forms.com/getting-started/faq
- Provider privacy policy: https://web3forms.com/privacy
- Native cross-document transition guidance: https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using

Provider documentation and privacy terms can change. The public draft describes processing without claiming provider retention, legal compliance or independently verified inbox delivery.

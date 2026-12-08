# QA report — 2 December 2026

## Delivery assessment

Ready for initial client review as a complete static public website. Production launch remains dependent on approved identity/content, contacts, privacy review, secure CMS/admin, verified enquiry delivery, domain/hosting access and client acceptance. No deployment or sign-off occurred.

## Discovery and reference

The supplied 10-page `references/SOW_Website.pdf` was extracted in full and its rendered pages inspected. No approved event name, public contacts or event assets were supplied. Supplier and commissioning service-provider information was excluded from the public website. The live `https://aihbf.com/` reference was opened and visually inspected in the in-app browser. Its image-led beauty presentation and event/education structure informed an original editorial direction. None of its code, photography, branding or copy was reused.

## Executed checks

| Check | Result | Evidence and limits |
| --- | --- | --- |
| Static site integrity | PASS | `python tests/check-site.py`: 10 HTML pages; 3,092 structural checks; zero failures. Covers required pages, local HTML/CSS/srcset/data-full references, fragments, IDs/ARIA targets, metadata, headings, schemas, privacy boundary, staging SEO and form truthfulness. One expected social-preview warning below. |
| JavaScript syntax | PASS | `node --check` on navigation.js, gallery.js, forms.js and animations.js. |
| Form source behaviour | PASS | Four smoke-test scenarios exercised the actual forms.js using a minimal DOM: category preselection/button enabling; required/invalid errors and focus; valid-but-unsent result; optional phone validation. This was separate from real browser checks. |
| Responsive browser matrix | PASS | All 10 pages loaded at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920px in the in-app browser: 90 final combinations, correct viewport widths, no horizontal overflow and one H1 per page. A homepage landscape check at 844 × 390 also showed no overflow. This is a layout smoke check, not proof that every pixel is correct at every width. |
| Visual inspection | PASS | Inspected desktop hero, introduction and experience imagery; mobile hero and contact result; tablet showcase composition; desktop gallery dialog. Fixed incorrect cached/static font variants, mobile copy over the portrait, and a tablet portrait crop. Full-page screenshot capture timed out; viewport screenshots were used successfully. |
| Global navigation | PASS | Mobile open/close and expanded states, Features disclosure, nested Escape behaviour, summary/toggle focus restoration and scroll lock. Tab at the last mobile item wraps to Menu; Shift+Tab at Menu wraps to the last item. Desktop Features opens with Enter and closes with Escape. |
| Gallery | PASS | Hair filter showed 2 items; Film showed a 0-item announcement. Opening a filtered image showed 1 of 2; ArrowRight and Previous changed the displayed item. Native modal, body scroll lock, Escape close, Close button and return to the original thumbnail verified. Final explicit Tab/Shift+Tab wrap verified: Next to Close and Close to Next. |
| Contact form in browser | PASS | Contextual link preselected competition. Empty check produced four field errors and focused Full name. Valid synthetic review details produced: “Your details are valid. Nothing has been sent: the enquiry service is not connected yet.” Focus moved to the status. No delivery or persistence implemented. |
| Competition FAQ | PASS | Native disclosure opened with Enter; open state observed. |
| Script-blocked fallback | PASS | Separate loopback QA server sent CSP `script-src 'none'`. At 320px, content remained visible; native Features opened and all 10 navigation links were visible without overflow; navigation enhancement class remained absent. Contact submit stayed disabled. This tests blocked-script fallback, not a browser-wide JavaScript setting; noscript content is also present in source. |
| Browser runtime logs | PASS | No JavaScript warnings/errors returned by the browser log reader on the final QA preview. Expected CSP script-block messages belong only to the deliberate fallback test. |
| Local assets | PASS | All assets referenced locally. Three original generated concepts with six responsive WebP exports total 488,784 bytes. Three actual WOFF2 signatures verified; font binaries total 101,740 bytes. SIL OFL notices included. No runtime font/image service required. |
| Contrast token calculations | PASS | WCAG relative luminance ratios: ink/ivory 17.93:1; dark gold/ivory 5.13:1; muted/ivory 5.75:1; ink/gold button 8.57:1; control border/ivory 3.74:1. Image overlays visually inspected and darkened. This is not an exhaustive accessibility audit. |
| Reduced motion | PASS — source review | CSS reduces transitions/animations and disables smooth scrolling; JS checks the preference and cancels reveals when it changes. Actual OS preference switching was not run. |
| Headers and web root | PASS — local configuration | QA server returned HTTP 200 with configured headers. Public root contains only deliverable assets/content. The basic Python preview command does not apply `_headers`; actual production host application remains unverified. |
| Review archive | PASS | `output/crown-culture-review.zip` contains the 34 public files with index.html at archive root. No PDF, references/, docs/, scripts/ or tests/ included. Public output totals 745,758 bytes at packaging time; archive approximately 641KB. |

## Known warning

The staging social-image metadata uses a relative local URL because the approved production origin is unknown. No fictional canonical domain was inserted. The sitemap intentionally contains no domain URLs. Pages and robots discourage indexing. Configure the verified production origin and regenerate, then verify social previews and remove the staging response header only for the approved release.

## Blocked or not run

| Check | Status | Dependency |
| --- | --- | --- |
| CMS authentication, persistence, publishing and administrator UI | BLOCKED | No approved CMS service/account/credentials; integration contract and steps supplied. |
| Real enquiry delivery, server validation, spam/rate limits and failure handling | BLOCKED | No authorised backend or approved recipient contact. Current UI truthfully validates only. |
| Real event registrations, entry uploads, voting or payments | NOT IN THIS BUILD | No secure approved architecture or published programme; no false functionality provided. |
| Approved video playback | BLOCKED | No approved video assets supplied; Film has a meaningful empty state and content schema supports video metadata. |
| Lighthouse scores / complete automated WCAG audit | NOT RUN | No measured score is claimed. Source, contrast, keyboard and responsive checks are recorded above. |
| Screen reader and real touch swipe/device tests | NOT RUN | Keyboard and modal states verified; swipe handler implemented but not tested on physical touch hardware. |
| Safari, Firefox, Edge and real device coverage | NOT RUN | Actual browser QA used the Codex in-app Chromium browser only. |
| Production HTTPS/DNS/headers/social previews | BLOCKED | No production host/domain authorised or connected. |
| Analytics and Search Console | BLOCKED | No account access or approved measurement plan; no tracking loaded. |
| Legal/POPIA approval, client UAT, training and go-live | NOT RUN | Requires client/appropriate human participation. Use uat-checklist.md and the release guide. |

The structural audit is repeatable with the standard library only. Development tools and internal test output are outside the web root.

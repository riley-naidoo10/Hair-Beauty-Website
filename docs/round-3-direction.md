# Round 3 - client media, intro, transitions and enquiries

## Authorised changes

The user authorises supplied client images/logo, an animated brand splash, page transitions, Web3Forms enquiry delivery with an optional image attachment up to 5MB, and a more distinctive creative treatment for each page. AHABA Awards and ahabawards.com remain the confirmed identity/domain. No live deployment or DNS change is implied.

The earlier prohibition on uploads/external enquiry submission is superseded only for this expressly requested Web3Forms form and optional image. Payments, public voting, insecure authentication and a competition-entry backend remain outside this change. Real form delivery must use the actual authorised endpoint/configuration, validate safely and show success only after service acceptance. Privacy copy and CSP must match actual third-party processing. Do not transmit a test enquiry to a real recipient unless that test has been authorised.

## Client media

Use the supplied client logo and photographs where verified, retaining originals outside the public root and serving optimised exports. Record filename, provenance, rights/approval status, dimensions and intended use in the internal asset register. Photograph subjects, event dates, awards, nominees and winners must not be inferred from appearance alone. Media selection and optimisation are being handled separately; this document does not claim uninspected assets are approved or integrated.

Public generation labels remain removed per the earlier user request. Preserve accurate internal provenance for any retained generated editorial assets and do not relabel them as actual event coverage.

## Intro and transition implementation contract

`public/js/transitions.js` owns the optional brand intro and page-navigation fallback. It is included with `defer` after `motion.js`; it does not require a framework. Root owns generator markup and CSS.

Expected decorative markup:

```html
<div id="brand-splash" aria-hidden="true" hidden>
  <img class="splash-logo" src="assets/logos/APPROVED-LOGO" alt="">
  <span class="splash-word">AHABA Awards</span>
  <span class="splash-progress"></span>
</div>
<div id="page-curtain" aria-hidden="true" hidden></div>
```

The logo path above is a markup contract placeholder in internal documentation, not a public asset URL. Use the actual processed client-logo filename in templates. Both decorative layers should be fixed, pointer-transparent and hidden by default. Keep interactive controls outside an `aria-hidden` region. A separate skip button is unnecessary because the intro lasts at most about 1.1 seconds and normal keyboard, focus or pointer interaction dismisses it without preventing that interaction or taking focus.

The script sets `transitions-ready`, `intro-active` and `page-leaving` on the document element. Splash animation targets `.splash-logo`, `.splash-word` and `.splash-progress`. The first-tab-visit flag is `sessionStorage.brand_intro_seen`; it contains only `1`, no personal data. If storage is unavailable, the intro is skipped. Reduced motion, the site's motion-pause state, missing positioning/styles, a failed logo, unavailable animation API or animation errors leave the intro hidden. A fail-open deadline is armed before the layer is shown. Neither intro nor transition locks scrolling, hides semantic content, makes the page inert or traps focus.

Root CSS opts into native cross-document transitions with `@view-transition { navigation: auto; }`, limited to the normal-motion media query and accompanied by reduced-motion/paused-state styling. Native cross-document transition support is detected through `onpagereveal` on `window`; such browsers retain normal browser navigation rather than JavaScript interception. The source page can skip its native transition when motion is paused.

Other browsers receive a bounded 180ms Web Animations fade/lift on `main` and an optional decorative curtain wipe before navigation. The fallback only handles unmodified primary clicks on same-origin, same-directory `.html` destinations. Downloads, other targets, external protocols/hosts, dialogs, opt-out elements, editable regions and same-document/query/anchor actions remain native. Cross-page enquiry links keep their query and section anchor. A second link choice supersedes an in-flight fallback without waiting. The script never waits for an animation promise before navigating; errors preserve native navigation.

`pagehide` and `pageshow` clean up exit animations/curtain state for back-forward cache restoration. A short recovery timer restores a page if navigation is rejected, cancelled or unusually slow. Motion preference changes cancel the visual effect and continue an already requested navigation immediately. No-JavaScript navigation and reading remain ordinary static HTML.

The native feature detection follows [Chrome's cross-document transition guidance](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/cross-document-transitions); native navigation opt-in and source-page events follow [the platform documentation](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document). No source-specific claims beyond these technical contracts are imported into public content.

## Verification before handover

The motion pause control now retains a deliberate visitor choice across page navigation in the same tab using the non-personal `sessionStorage` key `ahaba_motion_paused`. Only the literal strings `true` and `false` are accepted when reading it, and it is written only when the visitor presses the motion control. Missing, malformed or blocked storage leaves the system reduced-motion setting as the initial default; a blocked write does not stop the control working on the current page. Visibility changes do not overwrite the saved choice. Form details and attachments are never stored in browser storage.

- Confirm actual logo/photo exports load and retain accurate dimensions/alt text.
- Check first-visit intro, subsequent same-tab navigation, blocked session storage, reduced motion, site pause, early interaction and failed JavaScript.
- Verify default hidden layers do not block links, focus, scrolling or screen readers; no controls belong inside `aria-hidden` markup.
- Test native and fallback transitions, modified/external/download/hash/dialog links, contextual enquiry URLs, rapid second clicks and bfcache restoration.
- Check all nine core pages and Privacy after page-specific design changes.
- Validate optional image type/size and all enquiry fields, including honest pending/error/service acceptance states.
- Confirm actual Web3Forms delivery, privacy/CSP configuration and production dependencies separately; do not fabricate successful external delivery.

Actual test outcomes belong in the current QA/defect reports. This direction document records scope and implementation contracts, not client UAT, live deployment or verified backend delivery.

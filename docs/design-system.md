# AHABA Awards design system

## Current identity and direction

Round 3 follows the supplied **AHABA — Afrika Hair and Beauty Awards** full logo and client photography. The intended domain is `https://ahabawards.com`. The logo now establishes the expanded brand name; earlier notes saying no official logo/expanded name was available are historical. The Crown & Culture concept and round-2 vermilion/acid direction are superseded.

The current direction is black, white and gold, with strong Manrope headlines, Playfair italic accents and immersive client photography. Each page has a distinct editorial composition within the same identity. Keep content confident and specific without inventing history, programme dates, named subjects, award categories or results. The contact form has an actual configured external submission pathway; its privacy notice remains a draft.

## Palette and typography

| Colour | Value | Role |
| --- | --- | --- |
| Brand black | `#060709` | Primary dark canvas and high-contrast text |
| Soft white | `#F7F7F7` | Light canvas and readable text on dark |
| Gold | `#E1B73E` | Main brand highlight |
| Light gold | `#F6E54F` | Bright accent and graphic emphasis |

Use gold selectively alongside readable black/white combinations. Do not carry over the prior vermilion/acid tokens or presume light gold is suitable for body text on white. Check contrast after changes. Body copy uses Manrope with system sans-serif fallbacks; strong display text uses Manrope and expressive italic accents use Playfair Display with a serif fallback. Fluid type, generous line-height and readable controls remain priorities.

Local font files are `manrope-variable.woff2`, `playfair-variable.woff2` and `playfair-italic-variable.woff2` in `public/assets/fonts/`. SIL OFL notices are included. No external font request is required.

## Stylesheet and authoring architecture

Pages load `style.css`, then `responsive.css`, then **`ahaba.css`**. The first two retain shared structural/component foundations. The final layer owns the current client-brand theme, distinctive page compositions, motion styling and responsive refinements. Preserve load order and edit active brand tokens deliberately rather than scattering conflicting overrides across base files.

`scripts/render_site.py` owns all ten page bodies, shared header/footer, metadata and image helper. `scripts/generate-pages.py` is a small wrapper that calls the generator. Central settings live in `public/data/site.json`; client-photo metadata lives in `public/data/client-media.json`. Run `python scripts/generate-pages.py` after source/settings changes. Generated HTML needs no runtime build; direct HTML edits will be overwritten.

## Client logo and imagery

The complete client logo is exported as `public/assets/images/ahaba-logo.webp`, 1600×676. Header, splash and shared brand placements use this artwork. Preserve its full aspect ratio and brand text. Do not crop the logo to a guessed symbol or restore the previous project monogram. Favicon treatment must remain consistent with approved identity.

The active catalogue contains **72 client photographs** in six descriptive groupings: Creative showcase, Artistry in practice, People and conversations, Portraits and arrivals, Ceremony moments, and Event details. Each has a full and 640px-responsive WebP version, for **144 photo exports**. Use the manifest's actual dimensions, source paths and alt text. The renderer supplies `srcset`, layout sizes, lazy loading below the fold and eager loading for selected above-the-fold images.

The 75 supplied JPEG originals total about 1.06 GB and remain protected in `assets/client-originals/`, outside `public/`. The development-only `prepare-client-media.py` helper uses Pillow for EXIF orientation correction, resizing and format compression; it is not a production dependency. Inspect its source/selection rules before rerunning it and preserve curated metadata. Original rights/provenance and client approvals remain in the internal asset register.

Earlier generated editorial images are not used by the current renderer/catalogue. Their historical provenance remains internal. Public generation labels are absent per user direction. Describe actual visuals without inventing identities, dates, winners or event facts.

## Page compositions and shared components

- Home establishes the full client identity and a photographic entry into the programme.
- About explains purpose/community through a distinct editorial narrative rather than repeating the home hero.
- Awards gives recognition and ceremony imagery a focused stage; unconfirmed categories/results remain announcement states.
- Workshops foregrounds craft, practical learning and exchanges without inventing educators or schedules.
- Showcase uses an immersive photographic composition for hair/beauty expression.
- Networking centres people and conversation with its own community-led arrangement.
- Competition brings entry information, rules/status and FAQs into a separate action-oriented structure; enquiries do not count as entries.
- Gallery presents the curated client archive with categories, responsive imagery and an accessible lightbox.
- Contact combines client photography with the working-configured enquiry/optional-image form.
- Privacy remains a readable draft describing actual enquiry processing and outstanding organisational details.

Shared navigation uses a Features disclosure, visible active-page indication and responsive keyboard/touch controls. Footer navigation is complete without invented social/contact destinations. Preserve visible labels, descriptive errors, native FAQ semantics, skip navigation and focus styles through all visual changes.

## Motion, intro and page transitions

`motion.js` controls ambient photo/type strips, decorative loops, reveals and reading progress. Preserve the site's Pause/Resume control, system reduced-motion default, offscreen/hidden-document pausing and static no-JavaScript presentation. Any pointer-depth enhancement remains small, touch-safe and capped at eight pixels. Essential content must be readable before an animation finishes.

`transitions.js` is loaded after `motion.js`. The decorative full-logo intro is hidden in HTML, runs once per tab for at most about 1.1 seconds, and uses only the non-personal `sessionStorage` flag `brand_intro_seen`. Reduced motion, site pause, unavailable storage/styles/animation APIs or failures skip it. Normal focus, key or pointer activity dismisses it without preventing the user's action. It must not trap focus, make background content inert or lock scrolling.

Supporting browsers use same-origin native cross-document view transitions via CSS opt-in. Other browsers get a bounded 180ms `main` fade/lift and decorative curtain before same-directory HTML navigation. Modified, external, download, dialog and same-document actions retain native behaviour; cross-page enquiry query/anchors are preserved. Back/forward cache and timeout recovery remove old exit layers. Both intro and curtain are pointer-transparent, `aria-hidden` and hidden by default; without JavaScript normal navigation/content stays available.

## Enquiry component and accessibility

The form sends multipart data to Web3Forms using the client-provided public routing key. It requires name, email, enquiry type, message and consent; phone, organisation and one JPEG/PNG/WebP image are optional. The file limit is exactly **5,000,000 bytes**. Preserve extension/MIME/header checks, attachment removal, pending controls, duplicate-send prevention, strict confirmed-success handling and honest uncertain/error messages. No actual submission/inbox receipt has been verified by this delivery; refer to QA for offline results.

Keep logical headings, semantic landmarks, meaningful alt text, visible focus, keyboard navigation and accessible status announcements. Preserve modal focus containment/restoration, Escape handling and background scroll locking in the gallery. Use native semantics before ARIA. Targeting WCAG 2.2 AA does not establish certification or replace actual checks across widths/devices, zoom, keyboard and reduced motion.

The confirmed domain and supplied assets do not authorise live publication. Staging noindex, draft privacy, programme verification, actual delivery verification and client release approval remain part of handover.

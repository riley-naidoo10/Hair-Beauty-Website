# AHABA Awards - website review build

A static website for **AHABA — Afrika Hair and Beauty Awards**, using HTML5, CSS3 and vanilla JavaScript. The current round-3 design uses the supplied full logo, a black/white/gold palette, 72 curated client photographs, distinct page compositions, a short animated brand introduction and page transitions. The confirmed intended domain is **https://ahabawards.com**. Final programme content, public contacts, CMS administration, live delivery verification and client release approval remain outstanding.

## Preview

From this project directory, run:

```powershell
python scripts/preview.py --port 4173
```

Open [the local website](http://127.0.0.1:4173/). Stop the server with Ctrl+C. The optional preview helper serves only `public/` and applies the proposed response headers. A basic server also works: `python -m http.server 4173 --bind 127.0.0.1 --directory public`, though it does not apply `_headers`. No install, compilation, account or runtime framework is needed. Never serve the project root: it contains confidential references and internal documentation.

## Pages and functions

Home, About Us, Awards Ceremonies, Workshops & Masterclasses, Hair & Beauty Showcasing, Networking Events, Competition, Gallery, Contact Us and a draft Privacy page. Each page has its own composition within the shared brand. Features include responsive/keyboard navigation, contextual enquiry links, filtered gallery/lightbox, competition FAQs, moving photographic strips/type, reveals and reading progress. Ambient motion has Pause/Resume and system reduced-motion support. The decorative logo introduction appears once per tab for at most about 1.1 seconds; navigation uses native page transitions or a short fallback. Core reading/navigation remains usable without JavaScript.

The contact form is configured to send multipart enquiries through Web3Forms using the client-provided public access key. One optional JPEG, PNG or WebP image is accepted up to **5,000,000 bytes**. Validation, consent, pending state and explicit service acceptance/error states are implemented. Checks so far have used offline/mocked responses: no actual enquiry was sent and recipient inbox delivery is unverified. This form is for enquiries, not competition entries. No secure CMS/admin, payments, voting, analytics or production hosting has been activated.

## Editing

- `public/data/site.json`: central brand/domain, staging and Web3Forms settings. The Web3Forms access key is a public form routing key; keep unrelated account/CMS credentials private.
- `scripts/render_site.py`: source for all ten page bodies, shared components and metadata. `scripts/generate-pages.py` is the small entry-point wrapper. Run `python scripts/generate-pages.py` after approved content/settings edits. This optional authoring step regenerates HTML, robots and sitemap; preview needs no build.
- `public/data/client-media.json`: curated 72-photo catalogue, responsive paths/dimensions, alt text and categories. `scripts/prepare-client-media.py` is the development-only Pillow asset helper; it is not needed to view the site.
- `public/data/content.json`: CMS schema contract and empty approved-content collections. These are not yet a dynamic feed; adding a record does not automatically insert it into pages.
- `public/css/style.css` and `responsive.css`: shared component/responsive foundations. `ahaba.css` loads last and owns the current AHABA brand layer and redesigned compositions.
- `public/js/`: navigation, gallery, `forms.js` Web3Forms handling, `motion.js` ambient motion and `transitions.js` intro/page transitions.
- `public/assets/`: 144 responsive client-photo WebPs, full client logo, local fonts and favicon. Supplied originals are protected outside the public root in `assets/client-originals/` (75 JPEG files, about 1.06 GB). Earlier generated imagery is unused and remains outside the current media source.

Use the renderer and data files as the source of truth. Direct edits to generated HTML are overwritten on regeneration. Public email/phone/address/social details still require approval; do not substitute confidential supplier contacts. Adding entries to the future CMS schema does not automatically publish content.

## Handover

Read `docs/requirements.md`, `content-register.md`, `asset-register.md`, `design-system.md`, `cms-integration.md`, `deployment-guide.md`, `maintenance-guide.md`, `uat-checklist.md`, `qa-report.md` and `defect-register.md`. The QA report records checks actually performed; the UAT checklist requires client participation.

`output/ahaba-awards-review.zip` is the intended review package containing the public web files only. Internal documentation, original assets and supplied references remain outside the deployment root.

Canonical URLs and the sitemap use the user-confirmed `https://ahabawards.com` origin. Staging remains blocked from indexing (`indexable: false`, robots/meta directives and the response header). No deployment, DNS change, client UAT/sign-off, administrator training or secure CMS is claimed. Web3Forms is configured, but actual service acceptance and inbox delivery still need a controlled live check. Earlier QA records are historical; use the current round-3 report for this client-media implementation.

## Repeatable checks

```powershell
python tests/check-site.py
node tests/check-form-behaviour.cjs
node tests/check-transitions.cjs
node tests/check-motion.cjs
```

These checks do not send live enquiries or upload client images to Web3Forms. Complete the inbox and physical file-picker checks in the UAT checklist before release.

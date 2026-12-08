# Content editing and maintenance

Current delivery is the round-3 client-media AHABA redesign. The supplied logo establishes **Afrika Hair and Beauty Awards**; 72 curated photographs replace the former generated collection. The domain is `https://ahabawards.com`. Web3Forms is configured with optional image submission, while actual service/inbox delivery, deployment, public contacts and secure CMS administration remain unverified. Earlier records describe historical work.

## Source of truth

The shipped HTML works without a build. Edit page bodies, shared components and metadata in **`scripts/render_site.py`**; `scripts/generate-pages.py` is its entry-point wrapper. Brand/domain/form settings live in `public/data/site.json`; curated photographs live in `public/data/client-media.json`. Run `python scripts/generate-pages.py` after approved source/data changes, then preview and verify. Manual HTML-only changes will be lost on regeneration.

`public/data/content.json` defines the planned CMS collections and publication workflow. It is not consumed to populate programme listings automatically. An editor must currently update the matching templates; a future approved CMS publishing adapter should map those collections into the same public structures. See `cms-integration.md`.

## Brand and contact updates

The central name is AHABA Awards, descriptor Afrika Hair and Beauty Awards and origin `https://ahabawards.com`. The header and intro use the complete supplied logo export at `assets/images/ahaba-logo.webp`, with intrinsic size 1600×676. Preserve its aspect ratio and full artwork; do not substitute the earlier project wordmark or crop off the brand text. Keep logo, favicon, copy, titles and social metadata consistent.

Edit active colour/type/composition tokens in `public/css/ahaba.css`, which loads after `style.css` and `responsive.css`. The first two remain shared foundations. Preserve stylesheet order. Regenerate and inspect all pages after brand/copy changes. Keep `seo.indexable` false until a public release is authorised; a confirmed domain alone does not authorise publication.

Public email/phone/address/social settings remain unapproved. Add only verified client destinations to templates/footer; never use confidential supplier SOW contacts. Web3Forms endpoint/public routing key and attachment settings are configured. If the service/key/recipient changes, update settings, generated hidden field, `forms.js` endpoint constraints, CSP and privacy text together. Verify actual service acceptance and inbox delivery through a controlled live check; do not treat mocked success as delivered email.

## Events, awards, education and competitions

Keep publication status separate from registration/event status. Publish only client-approved facts. Confirm time zone, dates, venue, titles, rules, permissions and links before replacing announcement states. Do not infer a confirmed event from a proposed concept.

Use the structures in `content.json` when preparing new records. For awards, associate categories, nominees and winners with the correct award/event/year. For workshops/masterclasses, include confirmed educator, start/end time, duration, venue and participation details. Keep biographies and photographs approved. Competition updates require approved eligibility, categories, deadlines, entry instructions, judging/prize information and rules. The optional Web3Forms image is for enquiries only; it does not open competition entries, payments or public voting.

After each programme change, update the relevant page and homepage preview, contextual enquiry links and metadata. Verify past information is clearly archived rather than shown as upcoming. Retain useful empty states when no records are published.

## Images and gallery

The active catalogue contains 72 client-supplied photographs with two WebP sizes each (144 files). Original JPEGs are protected in `assets/client-originals/`: 75 files totalling 1,058,621,266 bytes. Keep originals outside deployment. `scripts/prepare-client-media.py` is a development-only Pillow helper for orientation correction, responsive exports and manifest preparation; inspect its selection/source rules before rerunning it. Do not overwrite curated metadata blindly. Record rights/consent and approvals in the asset register; captions must not invent names, awards or dates. Earlier generated imagery is unused by the current renderer and should not be reintroduced accidentally.

Gallery data/categories live in `client-media.json`; page selections/compositions live in `render_site.py`. Keep item IDs, category keys, paths, dimensions, `srcset`, descriptive alt text and filter labels consistent. Verify filtered counts, modal order and image loading after edits. For approved films, add native controls, a poster, accessible name and captions/transcript where needed; never autoplay sound.

## Routine checks

`motion.js` controls ambient motion/reveals/progress. `transitions.js`, loaded afterwards, controls the bounded decorative logo intro and native/fallback page navigation. Preserve Pause/Resume, reduced-motion handling, offscreen/hidden-document pausing, static no-JavaScript fallback, eight-pixel depth limit, pointer-transparent layers and bfcache cleanup. The only intro storage is the non-personal tab flag `brand_intro_seen`; never store enquiries/images there. New continuous motion must join the same control system.

Preserve the form's 5,000,000-byte limit and JPEG/PNG/WebP extension/MIME/signature checks. Keep consent required, the image optional, duplicate-send blocking, 30-second timeout, strict acceptance response handling and retained inputs on errors. Recheck attachment removal, no-image sends, unsupported/oversize images and uncertain network outcomes after changes. The public access key is not an account password; manage provider account security separately.

| Frequency / trigger | Action |
| --- | --- |
| Every content release | Review facts/rights, regenerate, check links/images and mobile layouts, verify relevant interactions and preserve rollback copy |
| Monthly after production launch | Check enquiry delivery and inbox access, broken links, public contacts, TLS, domain/host renewal dates and account access |
| After browser/host/service changes | Check navigation, dialog/focus behaviour, forms, response headers, redirects and caching |
| Before each event/competition | Verify dates, time zones, status, rules, registration destination and published permissions |
| After each event | Archive status accurately and publish only approved imagery/results |
| At least quarterly | Review privacy/processor records, administrator permissions, backups and restoration process |

The public site has no framework or runtime package dependencies to patch. Keep the actual web host, CMS, endpoint, email service, administrator accounts and local development tools updated according to their vendors' guidance when those services are selected. No recurring monitoring/support service has been activated by this delivery.

## Backups and recovery

Use private version control or equivalent dated backups for source, generated output and configuration. Keep asset originals and rights records. Once connected, export CMS content/media and store backups away from the production account; keep personal enquiries subject to approved access and retention limits. Protect secrets separately and do not back them up into public archives.

Before a release, save a known-good complete public output and host configuration. Test restoration in a private preview. Restore the complete prior version rather than mixing old HTML with new assets. Record the incident, restored version, affected functionality and corrective check in the defect/QA registers.

## Administration training

No operational CMS or administration credentials exist in this review build. Once the CMS is selected and verified, train the designated administrators on editing, approvals, media rights, preview, publishing, rollback, privacy and access management. Record attendance and exercise a real draft-to-published-to-rollback workflow. Client training and UAT have not been performed.

## Header and no-JavaScript QA

`python scripts/preview.py --port 4174 --disable-javascript` serves only public/ with the proposed deployment headers and blocks scripts using CSP. Use it to check progressive fallback. Omit the last flag for ordinary header QA. This loopback-only development server is not a production host.

Ordinary local preview uses `python scripts/preview.py --port 4173` and opens `http://127.0.0.1:4173/`. The basic `python -m http.server 4173 --bind 127.0.0.1 --directory public` alternative serves the same static pages without applying `_headers`. Stop either process with Ctrl+C. The intended distributable is `output/ahaba-awards-review.zip`; package only public web files and keep internal documentation/references private.

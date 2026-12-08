# Content management integration

## Current delivery

The round-3 public website is static HTML, CSS and vanilla JavaScript. It has no production CMS, administrator account, publishing service, authenticated admin interface or public content persistence. Web3Forms enquiry submission is configured separately; it is not a CMS or competition-entry service. No browser-only dashboard or client-side password mechanism is presented as an administration system.

`public/data/site.json` contains central brand/domain and Web3Forms settings. `public/data/client-media.json` is the active curated client-photo catalogue. `scripts/render_site.py` owns all ten distinct page bodies, shared components and metadata; `generate-pages.py` calls its generator. `public/data/content.json` defines future CMS schemas and empty programme collections for events, awards/categories, nominees/winners, workshops/masterclasses, speakers and competitions. These are an integration contract; adding a record does not automatically publish content. Edit the renderer/active data and regenerate as documented in the README.

The client-supplied logo establishes the expanded name Afrika Hair and Beauty Awards; brand/domain and supplied-media use are authorised. Programme details, named subjects, nominees/winners, dates and public contact destinations still need verified approval. Do not infer facts from the 72 active client photos. A draft item must never be shown as confirmed. Former generated imagery is no longer used by the renderer; historical provenance remains internal.

## Proposed secure architecture

Use a client-approved lightweight headless CMS or equivalent authenticated content service. A server-side publishing adapter can export approved content into the same static templates. The resulting public website continues to use only HTML, CSS and vanilla JavaScript. The administrative interface belongs to the secured CMS/service and is not shipped as unauthenticated public JavaScript.

Choose the service, hosting and costs with the client before installing or connecting a paid product. Configure role-based access with separate editor and publisher permissions, multifactor authentication where supported, encrypted transport, audit history, media rights/consent records and versioned backups. Store management tokens in the host's protected secrets, never public files or source control.

The publishing adapter must validate schemas and allowed enums; escape text; allowlist any rich-text markup and URLs; export only approved/published records; reject confirmed events without verified times, time zones and venues; verify media rights; regenerate HTML and sitemaps; and trigger preview checks before a production release. An approved announcement can use the explicit details-to-be-announced status without inventing missing dates or venues. Use exact domain verification before adding canonical URLs or structured event data. A webhook receiver must validate signatures and avoid publishing on unauthorised requests.

## Enquiry integration

The user supplied a Web3Forms public access key and confirmed image attachments are enabled. The form is configured for HTTPS multipart POST to `https://api.web3forms.com/submit`. Required fields are name, email, enquiry category, message and consent; phone, organisation and one JPEG/PNG/WebP image are optional. The image must be non-empty, no larger than 5,000,000 bytes and pass extension, MIME and file-header checks. No enquiry or image is written to browser storage.

`forms.js` blocks duplicate sends while pending and shows success only for an HTTP success response with JSON `success === true`. It handles rejected images/account restrictions, rate limits, malformed/uncertain responses and connection/30-second timeouts. Inputs are retained on failure and uncertain requests are not retried automatically. A honeypot is included; the service controls backend acceptance/spam filtering. Native submit is disabled until JavaScript enables validated handling. Contact attachments do not constitute competition entries, and no autoresponder is enabled by the site code.

The CSP allows the exact Web3Forms host in `connect-src` and `form-action`. The [official FAQ](https://docs.web3forms.com/getting-started/faq) identifies the access key as public routing configuration and describes US-East servers. Keep account credentials and future CMS tokens private. The [current privacy policy](https://web3forms.com/privacy) describes provider retention and subprocessors; confirm the client's actual processing/retention arrangements rather than claiming that external submissions are never stored. The public privacy notice is still a draft awaiting the responsible organisation's review.

All verification so far is offline/mocked. No actual enquiry has been submitted, no attachment has been accepted by the live account, and no recipient inbox route has been verified. A controlled live acceptance/delivery check remains outstanding. Confirm account routing, attachment entitlement, spam settings, recipient access and deletion procedures with the account owner. Do not write personal enquiries into the static programme feed.

## Outstanding and acceptance checks

- Select and approve a secure CMS service and hosting arrangement, including costs. Web3Forms has already been selected for enquiries.
- Obtain authorised admin access and store secrets in the deployment environment.
- Confirm final programme, public contact details, photo captions/rights and policies; brand/domain and supplied-media use are established.
- Map the schemas and migrate approved content. Distinguish content publication status from event registration status.
- Verify login, roles, session expiry, publishing, persistence, audit records, backups and restoration.
- Verify preview/review workflow and production rollback.
- Exercise real enquiry delivery, failure, validation, abuse handling and deletion.
- Train the designated administrator and obtain client UAT/sign-off.

Secure CMS acceptance, actual Web3Forms delivery/inbox verification, client UAT and administrator training remain outstanding. Configuration and offline checks must not be represented as a completed live administrative or delivery service.
